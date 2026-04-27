import axios from 'axios';
import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { useAuthStore } from './store/authStore';
import type { TranslationKey } from './i18n/translations';
import { useLocaleStore } from './store/localeStore';

type User = {
  id: number;
  name: string;
  email: string;
  email_verified_at?: string | null;
};

type ApiResponse = {
  data?: {
    access_token?: string;
    token_type?: string;
    user?: User;
  };
  message?: string;
  errors?: Record<string, string[]>;
};

type NoticeTone = 'success' | 'danger' | 'info';
type Notice =
  | { tone: NoticeTone; key: TranslationKey; params?: Record<string, string | number> }
  | { tone: NoticeTone; text: string };

type Product = {
  id: number;
  name: string;
  price: string | null;
  quantity: number;
  category: string | null;
  manufacturer: string | null;
  barcode: string | null;
  weight: string | null;
  in_stock: boolean;
  availability: string | null;
  created_at: string;
};

type ApiErrorShape = {
  response?: {
    data?: ApiResponse;
    status?: number;
  };
};

type AppRoute = '/register' | '/login' | '/products';

const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:8080')
  .replace(/\/api\/?$/, '')
  .replace(/\/$/, '');

function getApiError(caughtError: unknown): ApiErrorShape {
  if (typeof caughtError !== 'object' || caughtError === null) {
    return {};
  }

  return caughtError as ApiErrorShape;
}

export default function App() {
  const { state, getters, actions } = useAuthStore();
  const { state: localeState, t, actions: localeActions } = useLocaleStore();
  const [route, setRoute] = useState<AppRoute>('/register');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerPasswordConfirmation, setRegisterPasswordConfirmation] = useState('');
  const [resendEmail, setResendEmail] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);

  // Products state
  const [products, setProducts] = useState<Product[]>([]);
  const [isProductsLoading, setIsProductsLoading] = useState(false);
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productQuantity, setProductQuantity] = useState('');
  const [productCategory, setProductCategory] = useState('');
  const [productManufacturer, setProductManufacturer] = useState('');
  const [productBarcode, setProductBarcode] = useState('');
  const [productWeight, setProductWeight] = useState('');
  const [productInStock, setProductInStock] = useState(true);
  const [productAvailability, setProductAvailability] = useState('');
  const [productFormError, setProductFormError] = useState<string | null>(null);
  const [isProductSubmitting, setIsProductSubmitting] = useState(false);

  function resolveRoute(pathname: string, isAuth: boolean): AppRoute {
    if (isAuth) {
      return '/products';
    }

    if (pathname === '/login') {
      return '/login';
    }

    return '/register';
  }

  function navigateTo(nextRoute: AppRoute, replace = false) {
    const target = nextRoute === '/register' ? '/' : nextRoute;

    if (replace) {
      window.history.replaceState({}, document.title, target);
    } else {
      window.history.pushState({}, document.title, target);
    }

    setRoute(nextRoute);
  }

  useEffect(() => {
    axios.defaults.headers.common['Accept-Language'] = localeState.locale;
  }, [localeState.locale]);

  useEffect(() => {
    setRoute(resolveRoute(window.location.pathname, getters.isAuthenticated));
    function onPopstate() {
      setRoute(resolveRoute(window.location.pathname, getters.isAuthenticated));
    }

    window.addEventListener('popstate', onPopstate);

    const searchParams = new URLSearchParams(window.location.search);

    if (searchParams.get('verified') !== '1') {
      return () => window.removeEventListener('popstate', onPopstate);
    }

    const verifiedEmail = searchParams.get('email') ?? '';

    navigateTo('/login', true);
    setLoginEmail(verifiedEmail);
    setResendEmail(verifiedEmail);
    setNotice({ tone: 'success', key: 'alerts.emailVerified' });

    searchParams.delete('verified');
    searchParams.delete('email');

    const query = searchParams.toString();
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}`;
    window.history.replaceState({}, document.title, nextUrl);

    return () => window.removeEventListener('popstate', onPopstate);
  }, []);

  useEffect(() => {
    if (route === '/products' && getters.isAuthenticated) {
      void loadProducts();
    }
  }, [route, state.token]);

  function onEmailChange(event: ChangeEvent<HTMLInputElement>) {
    setLoginEmail(event.target.value);
  }

  function onPasswordChange(event: ChangeEvent<HTMLInputElement>) {
    setLoginPassword(event.target.value);
  }

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    actions.setLoading(true);
    actions.setError('');
    setNotice(null);

    try {
      const response = await axios.post<ApiResponse>(`${apiBase}/api/login`, {
        email: loginEmail,
        password: loginPassword,
      });

      const data = response.data;

      actions.setSession(data.data?.access_token ?? null, data.data?.user ?? null);
      setResendEmail(loginEmail);
      navigateTo('/products');
      setNotice(
        data.data?.user?.name
          ? { tone: 'success', key: 'swal.signedInAs', params: { name: data.data.user.name } }
          : { tone: 'success', key: 'swal.signedInSuccess' }
      );

      await Swal.fire({
        title: t('swal.welcomeBack'),
        text: data.data?.user?.name ? t('swal.signedInAs', { name: data.data.user.name }) : t('swal.signedInSuccess'),
        icon: 'success',
        confirmButtonText: t('swal.continue'),
      });
    } catch (caughtError: unknown) {
      const axiosError = getApiError(caughtError);
      const firstError =
        axiosError?.response?.data?.errors?.email?.[0] ??
        axiosError?.response?.data?.message ??
        t('alerts.apiError');

      actions.setError(firstError);
      setNotice({ tone: 'danger', text: firstError });

      await Swal.fire({
        title: t('swal.loginFailed'),
        text: firstError,
        icon: 'error',
        confirmButtonText: t('swal.tryAgain'),
      });
    } finally {
      actions.setLoading(false);
    }
  }

  async function submitRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    actions.setLoading(true);
    actions.setError('');
    setNotice(null);

    try {
      const response = await axios.post<ApiResponse>(`${apiBase}/api/register`, {
        name: registerName,
        email: registerEmail,
        password: registerPassword,
        password_confirmation: registerPasswordConfirmation,
      });

      const successMessage =
        response.data.message ?? 'Registration successful. Check your email to verify your account.';

      navigateTo('/login');
      setLoginEmail(registerEmail);
      setLoginPassword('');
      setResendEmail(registerEmail);
      setRegisterPassword('');
      setRegisterPasswordConfirmation('');
      setNotice({ tone: 'success', text: successMessage });

      await Swal.fire({
        title: t('swal.verifyEmail'),
        text: successMessage,
        icon: 'success',
        confirmButtonText: t('swal.ok'),
      });
    } catch (caughtError: unknown) {
      const axiosError = getApiError(caughtError);
      const firstError =
        axiosError?.response?.data?.errors?.email?.[0] ??
        axiosError?.response?.data?.errors?.password?.[0] ??
        axiosError?.response?.data?.message ??
        t('alerts.registrationFailed');

      actions.setError(firstError);
      setNotice({ tone: 'danger', text: firstError });

      await Swal.fire({
        title: t('swal.registrationFailed'),
        text: firstError,
        icon: 'error',
        confirmButtonText: t('swal.tryAgain'),
      });
    } finally {
      actions.setLoading(false);
    }
  }

  async function resendVerificationEmail() {
    if (!resendEmail) {
      setNotice({ tone: 'info', key: 'alerts.enterEmail' });
      return;
    }

    actions.setLoading(true);
    actions.setError('');

    try {
      const response = await axios.post<ApiResponse>(`${apiBase}/api/email/verification-notification`, {
        email: resendEmail,
      });

      const message = response.data.message ?? 'A new verification email has been sent.';

      setNotice({ tone: 'info', text: message });

      await Swal.fire({
        title: t('swal.verificationSent'),
        text: message,
        icon: 'success',
        confirmButtonText: t('swal.ok'),
      });
    } catch (caughtError: unknown) {
      const axiosError = getApiError(caughtError);
      const firstError =
        axiosError?.response?.data?.errors?.email?.[0] ??
        axiosError?.response?.data?.message ??
        t('alerts.couldNotResend');

      actions.setError(firstError);
      setNotice({ tone: 'danger', text: firstError });
    } finally {
      actions.setLoading(false);
    }
  }

  async function loadProducts() {
    if (!state.token) return;
    setIsProductsLoading(true);
    try {
      const response = await axios.get<{ data: { products: Product[] }; message: string }>(`${apiBase}/api/products`, {
        headers: { Authorization: `Bearer ${state.token}` },
      });
      setProducts(response.data.data.products);
    } catch {
      setProducts([]);
    } finally {
      setIsProductsLoading(false);
    }
  }

  async function submitProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProductFormError(null);
    setIsProductSubmitting(true);
    try {
      const response = await axios.post<{ data: { product: Product }; message: string }>(
        `${apiBase}/api/products`,
        {
          name: productName,
          price: productPrice !== '' ? productPrice : null,
          quantity: productQuantity !== '' ? Number(productQuantity) : 0,
          category: productCategory || null,
          manufacturer: productManufacturer || null,
          barcode: productBarcode || null,
          weight: productWeight || null,
          in_stock: productInStock,
          availability: productAvailability || null,
        },
        { headers: { Authorization: `Bearer ${state.token}` } }
      );
      setProducts((prev: Product[]) => [response.data.data.product, ...prev]);
      setProductName('');
      setProductPrice('');
      setProductQuantity('');
      setProductCategory('');
      setProductManufacturer('');
      setProductBarcode('');
      setProductWeight('');
      setProductInStock(true);
      setProductAvailability('');
      await Swal.fire({ title: t('swal.productAdded'), text: response.data.message, icon: 'success', confirmButtonText: t('swal.ok') });
    } catch (caughtError: unknown) {
      const axiosError = getApiError(caughtError);
      const firstError =
        axiosError?.response?.data?.errors?.name?.[0] ??
        axiosError?.response?.data?.message ??
        t('alerts.failedToAddProduct');
      setProductFormError(firstError);
    } finally {
      setIsProductSubmitting(false);
    }
  }

  async function handleLogout() {
    if (state.token) {
      try {
        await axios.post(
          `${apiBase}/api/logout`,
          {},
          {
            headers: {
              Authorization: `Bearer ${state.token}`,
            },
          }
        );
      } catch {
        // Always clear the local session, even if the API token is already gone.
      }
    }

    actions.clearSession();
    navigateTo('/register');
    setNotice({ tone: 'info', key: 'alerts.loggedOut' });

    await Swal.fire({
      title: t('swal.loggedOut'),
      text: t('swal.sessionCleared'),
      icon: 'info',
      confirmButtonText: t('swal.ok'),
    });
  }

  const accountName = state.user?.name ?? 'Guest';

  const routeTabs: Array<{ path: AppRoute; label: string }> = getters.isAuthenticated
    ? [{ path: '/products', label: t('tabs.products') }]
    : [
        { path: '/register', label: t('tabs.register') },
        { path: '/login', label: t('tabs.login') },
      ];

  return (
    <div className="app-bg">
      {/* ── Navbar ── */}
      <header className="app-navbar">
        <span className="app-brand">
          <span className="app-brand-dot" />
          Laravel + React
        </span>
        <div className="app-nav-actions">
          <div className="lang-toggle">
            <button
              type="button"
              className={`lang-btn${localeState.locale === 'en' ? ' active' : ''}`}
              onClick={() => localeActions.setLocale('en')}
            >
              EN
            </button>
            <button
              type="button"
              className={`lang-btn${localeState.locale === 'el' ? ' active' : ''}`}
              onClick={() => localeActions.setLocale('el')}
            >
              ΕΛ
            </button>
          </div>
          {getters.isAuthenticated ? (
            <>
              <span className="auth-badge authed">{t('nav.signedInAs', { name: accountName })}</span>
              <button type="button" className="btn-logout" onClick={handleLogout}>
                {t('nav.logout')}
              </button>
            </>
          ) : (
            <span className="auth-badge guest">{t('nav.notSignedIn')}</span>
          )}
        </div>
      </header>

      {/* ── Tab navigation ── */}
      <div className="d-flex justify-content-center">
        <nav className="page-tabs">
          {routeTabs.map((tab) => (
            <button
              key={tab.path}
              type="button"
              className={`page-tab-btn ${route === tab.path ? 'active' : ''}`}
              onClick={() => navigateTo(tab.path)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* ── Global alerts ── */}
      {notice || state.error ? (
        <div className="d-flex justify-content-center px-3 mb-3">
          <div style={{ width: '100%', maxWidth: 440 }}>
            {notice ? <div className={`alert alert-${notice.tone}`}>{'key' in notice ? t(notice.key, notice.params) : notice.text}</div> : null}
            {state.error && !notice ? <div className="alert alert-danger">{state.error}</div> : null}
          </div>
        </div>
      ) : null}

      {/* ── Register ── */}
      {route === '/register' ? (
        <div className="auth-card-wrap">
          <div className="auth-card">
            <div className="auth-card-header">
              <div className="auth-card-icon">👤</div>
              <h2 className="auth-card-title">{t('register.title')}</h2>
              <p className="auth-card-subtitle">{t('register.subtitle')}</p>
            </div>
            <div className="auth-card-body">
              <form onSubmit={submitRegister}>
                <div className="mb-3">
                  <label htmlFor="registerName" className="form-label">{t('register.fullName')}</label>
                  <input
                    id="registerName"
                    type="text"
                    className="form-control"
                    placeholder={t('register.fullNamePlaceholder')}
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="registerEmail" className="form-label">{t('register.email')}</label>
                  <input
                    id="registerEmail"
                    type="email"
                    className="form-control"
                    placeholder={t('register.emailPlaceholder')}
                    value={registerEmail}
                    onChange={(e) => { setRegisterEmail(e.target.value); setResendEmail(e.target.value); }}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="registerPassword" className="form-label">{t('register.password')}</label>
                  <input
                    id="registerPassword"
                    type="password"
                    className="form-control"
                    placeholder={t('register.passwordPlaceholder')}
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    minLength={8}
                    required
                  />
                </div>
                <div className="mb-4">
                  <label htmlFor="registerPasswordConfirmation" className="form-label">{t('register.confirmPassword')}</label>
                  <input
                    id="registerPasswordConfirmation"
                    type="password"
                    className="form-control"
                    placeholder={t('register.confirmPasswordPlaceholder')}
                    value={registerPasswordConfirmation}
                    onChange={(e) => setRegisterPasswordConfirmation(e.target.value)}
                    minLength={8}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100 mb-2" disabled={state.isLoading}>
                  {state.isLoading ? t('register.submitting') : t('register.submit')}
                </button>
                <div className="form-divider">{t('register.or')}</div>
                <button type="button" className="btn btn-outline-secondary w-100" onClick={resendVerificationEmail} disabled={state.isLoading}>
                  {t('register.resendVerification')}
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : null}

      {/* ── Login ── */}
      {route === '/login' ? (
        <div className="auth-card-wrap">
          <div className="auth-card">
            <div className="auth-card-header">
              <div className="auth-card-icon">🔑</div>
              <h2 className="auth-card-title">{t('login.title')}</h2>
              <p className="auth-card-subtitle">{t('login.subtitle')}</p>
            </div>
            <div className="auth-card-body">
              <form onSubmit={submitLogin}>
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">{t('login.email')}</label>
                  <input
                    id="email"
                    type="email"
                    className="form-control"
                    placeholder={t('register.emailPlaceholder')}
                    value={loginEmail}
                    onChange={onEmailChange}
                    required
                  />
                </div>
                <div className="mb-4">
                  <label htmlFor="password" className="form-label">{t('login.password')}</label>
                  <input
                    id="password"
                    type="password"
                    className="form-control"
                    placeholder={t('login.passwordPlaceholder')}
                    value={loginPassword}
                    onChange={onPasswordChange}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100 mb-2" disabled={state.isLoading}>
                  {state.isLoading ? t('login.submitting') : t('login.submit')}
                </button>
                <div className="form-divider">{t('register.or')}</div>
                <button type="button" className="btn btn-outline-secondary w-100" onClick={resendVerificationEmail} disabled={state.isLoading}>
                  {t('login.resendVerification')}
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : null}

      {/* ── Products ── */}
      {route === '/products' ? (
        <div className="products-page container-xl">
          {getters.isAuthenticated ? (
            <>
              {/* Page header */}
              <div className="products-header">
                <div>
                  <h1 className="products-header-title">{t('products.title')}</h1>
                  <p className="products-header-sub">{t('products.subtitle')}</p>
                </div>
                <span className="auth-badge authed">
                  {t(products.length === 1 ? 'products.itemCount' : 'products.itemCountPlural', { count: products.length })}
                </span>
              </div>

              <div className="products-grid">
                {/* Add product form */}
                <div className="form-card">
                  <div className="form-card-header">
                    <h2 className="form-card-title">{t('products.form.title')}</h2>
                  </div>
                  <div className="form-card-body">
                    <form onSubmit={submitProduct}>
                      <div className="mb-3">
                        <label htmlFor="productName" className="form-label">
                          {t('products.form.name')} <span style={{ color: '#ef4444' }}>*</span>
                        </label>
                        <input
                          id="productName"
                          type="text"
                          className="form-control"
                          placeholder={t('products.form.namePlaceholder')}
                          value={productName}
                          onChange={(e) => setProductName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="row g-2 mb-3">
                        <div className="col-6">
                          <label htmlFor="productPrice" className="form-label">{t('products.form.price')}</label>
                          <input
                            id="productPrice"
                            type="number"
                            step="0.01"
                            min="0"
                            className="form-control"
                            placeholder="0.00"
                            value={productPrice}
                            onChange={(e) => setProductPrice(e.target.value)}
                          />
                        </div>
                        <div className="col-6">
                          <label htmlFor="productQuantity" className="form-label">{t('products.form.quantity')}</label>
                          <input
                            id="productQuantity"
                            type="number"
                            min="0"
                            className="form-control"
                            placeholder="0"
                            value={productQuantity}
                            onChange={(e) => setProductQuantity(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="mb-3">
                        <label htmlFor="productCategory" className="form-label">{t('products.form.category')}</label>
                        <input
                          id="productCategory"
                          type="text"
                          className="form-control"
                          placeholder={t('products.form.categoryPlaceholder')}
                          value={productCategory}
                          onChange={(e) => setProductCategory(e.target.value)}
                        />
                      </div>
                      <div className="mb-3">
                        <label htmlFor="productManufacturer" className="form-label">{t('products.form.manufacturer')}</label>
                        <input
                          id="productManufacturer"
                          type="text"
                          className="form-control"
                          placeholder={t('products.form.manufacturerPlaceholder')}
                          value={productManufacturer}
                          onChange={(e) => setProductManufacturer(e.target.value)}
                        />
                      </div>
                      <div className="row g-2 mb-3">
                        <div className="col-6">
                          <label htmlFor="productBarcode" className="form-label">{t('products.form.barcode')}</label>
                          <input
                            id="productBarcode"
                            type="text"
                            className="form-control"
                            placeholder={t('products.form.barcodePlaceholder')}
                            value={productBarcode}
                            onChange={(e) => setProductBarcode(e.target.value)}
                          />
                        </div>
                        <div className="col-6">
                          <label htmlFor="productWeight" className="form-label">{t('products.form.weight')}</label>
                          <input
                            id="productWeight"
                            type="text"
                            className="form-control"
                            placeholder={t('products.form.weightPlaceholder')}
                            value={productWeight}
                            onChange={(e) => setProductWeight(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="mb-3">
                        <label htmlFor="productAvailability" className="form-label">{t('products.form.availability')}</label>
                        <input
                          id="productAvailability"
                          type="text"
                          className="form-control"
                          placeholder={t('products.form.availabilityPlaceholder')}
                          value={productAvailability}
                          onChange={(e) => setProductAvailability(e.target.value)}
                        />
                      </div>
                      <div className="mb-4">
                        <div className="form-check">
                          <input
                            id="productInStock"
                            type="checkbox"
                            className="form-check-input"
                            checked={productInStock}
                            onChange={(e) => setProductInStock(e.target.checked)}
                          />
                          <label htmlFor="productInStock" className="form-check-label" style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                            {t('products.form.inStock')}
                          </label>
                        </div>
                      </div>
                      {productFormError ? (
                        <div className="alert alert-danger mb-3">{productFormError}</div>
                      ) : null}
                      <button type="submit" className="btn btn-primary w-100" disabled={isProductSubmitting}>
                        {isProductSubmitting ? t('products.form.submitting') : t('products.form.submit')}
                      </button>
                    </form>
                  </div>
                </div>

                {/* Products table */}
                <div className="table-card">
                  <div className="table-card-header">
                    <h2 className="table-card-title">{t('products.table.title')}</h2>
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={loadProducts}
                      disabled={isProductsLoading}
                    >
                      {isProductsLoading ? t('products.table.loading') : t('products.table.refresh')}
                    </button>
                  </div>
                  {isProductsLoading ? (
                    <div className="alert alert-info m-3">{t('products.table.loadingProducts')}</div>
                  ) : products.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-state-icon">🗂️</div>
                      <p className="empty-title">{t('products.table.empty')}</p>
                      <p>{t('products.table.emptyDesc')}</p>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>{t('products.table.colName')}</th>
                            <th>{t('products.table.colPrice')}</th>
                            <th>{t('products.table.colQty')}</th>
                            <th>{t('products.table.colCategory')}</th>
                            <th>{t('products.table.colManufacturer')}</th>
                            <th>{t('products.table.colBarcode')}</th>
                            <th>{t('products.table.colWeight')}</th>
                            <th>{t('products.table.colStock')}</th>
                            <th>{t('products.table.colAvailability')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {products.map((p) => (
                            <tr key={p.id}>
                              <td style={{ color: 'var(--muted)', fontWeight: 600 }}>{p.id}</td>
                              <td style={{ fontWeight: 600 }}>{p.name}</td>
                              <td>{p.price !== null ? `€${p.price}` : '—'}</td>
                              <td>{p.quantity}</td>
                              <td>{p.category ?? '—'}</td>
                              <td>{p.manufacturer ?? '—'}</td>
                              <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{p.barcode ?? '—'}</td>
                              <td>{p.weight ?? '—'}</td>
                              <td>
                                <span className={p.in_stock ? 'badge-stock-yes' : 'badge-stock-no'}>
                                  {p.in_stock ? t('products.table.stockYes') : t('products.table.stockNo')}
                                </span>
                              </td>
                              <td>{p.availability ?? '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

