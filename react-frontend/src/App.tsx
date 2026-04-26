import axios from 'axios';
import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { useAuthStore } from './store/authStore';

type User = {
  id: number;
  name: string;
  email: string;
  email_verified_at?: string | null;
};

type ApiResponse = {
  access_token?: string;
  token_type?: string;
  message?: string;
  errors?: Record<string, string[]>;
  user?: User;
  stats?: {
    status: string;
    active_token: boolean;
  };
};

type NoticeTone = 'success' | 'danger' | 'info';

type DashboardState = {
  message: string;
  user: User;
  stats: {
    status: string;
    active_token: boolean;
  };
};

type ApiErrorShape = {
  response?: {
    data?: ApiResponse;
    status?: number;
  };
};

type AppRoute = '/register' | '/login' | '/dashboard';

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
  const [route, setRoute] = useState<AppRoute>('/register');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerPasswordConfirmation, setRegisterPasswordConfirmation] = useState('');
  const [resendEmail, setResendEmail] = useState('');
  const [notice, setNotice] = useState<{ tone: NoticeTone; text: string } | null>(null);
  const [dashboard, setDashboard] = useState<DashboardState | null>(null);
  const [isDashboardLoading, setIsDashboardLoading] = useState(false);

  function resolveRoute(pathname: string): AppRoute {
    if (pathname === '/login') {
      return '/login';
    }

    if (pathname === '/dashboard') {
      return '/dashboard';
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
    setRoute(resolveRoute(window.location.pathname));

    function onPopstate() {
      setRoute(resolveRoute(window.location.pathname));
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
    setNotice({
      tone: 'success',
      text: 'Your email was verified. You can log in with Passport now.',
    });

    searchParams.delete('verified');
    searchParams.delete('email');

    const query = searchParams.toString();
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}`;
    window.history.replaceState({}, document.title, nextUrl);

    return () => window.removeEventListener('popstate', onPopstate);
  }, []);

  useEffect(() => {
    if (!state.token) {
      setDashboard(null);
      return;
    }

    void loadDashboard(state.token);
  }, [state.token]);

  function onEmailChange(event: ChangeEvent<HTMLInputElement>) {
    setLoginEmail(event.target.value);
  }

  function onPasswordChange(event: ChangeEvent<HTMLInputElement>) {
    setLoginPassword(event.target.value);
  }

  async function loadDashboard(token: string) {
    setIsDashboardLoading(true);

    try {
      const response = await axios.get<ApiResponse>(`${apiBase}/api/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = response.data;

      if (data.user) {
        actions.setSession(token, data.user);
        setDashboard({
          message: data.message ?? 'Dashboard loaded successfully.',
          user: data.user,
          stats: data.stats ?? { status: 'Verified', active_token: true },
        });
      }
    } catch (caughtError: unknown) {
      const axiosError = getApiError(caughtError);
      const firstError =
        axiosError?.response?.data?.errors?.email?.[0] ??
        axiosError?.response?.data?.message ??
        'Cannot load the dashboard. Check VITE_API_URL, auth headers, and CORS.';

      setDashboard(null);
      actions.setError(firstError);

      if (axiosError?.response?.status === 401) {
        actions.clearSession();
        navigateTo('/login', true);
      }
    } finally {
      setIsDashboardLoading(false);
    }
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

      actions.setSession(data.access_token ?? null, data.user ?? null);
      setResendEmail(loginEmail);
      navigateTo('/dashboard');
      setNotice({
        tone: 'success',
        text: `${data.message ?? 'Login successful.'}${data.user?.name ? ` Welcome, ${data.user.name}.` : ''}`,
      });

      await Swal.fire({
        title: 'Welcome back',
        text: data.user?.name ? `Signed in as ${data.user.name}.` : 'Signed in successfully.',
        icon: 'success',
        confirmButtonText: 'Continue',
      });
    } catch (caughtError: unknown) {
      const axiosError = getApiError(caughtError);
      const firstError =
        axiosError?.response?.data?.errors?.email?.[0] ??
        axiosError?.response?.data?.message ??
        'Cannot reach API. Check VITE_API_URL and CORS.';

      actions.setError(firstError);
      setNotice({ tone: 'danger', text: firstError });

      await Swal.fire({
        title: 'Login failed',
        text: firstError,
        icon: 'error',
        confirmButtonText: 'Try again',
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
        title: 'Verify your email',
        text: successMessage,
        icon: 'success',
        confirmButtonText: 'OK',
      });
    } catch (caughtError: unknown) {
      const axiosError = getApiError(caughtError);
      const firstError =
        axiosError?.response?.data?.errors?.email?.[0] ??
        axiosError?.response?.data?.errors?.password?.[0] ??
        axiosError?.response?.data?.message ??
        'Registration failed. Review the form and try again.';

      actions.setError(firstError);
      setNotice({ tone: 'danger', text: firstError });

      await Swal.fire({
        title: 'Registration failed',
        text: firstError,
        icon: 'error',
        confirmButtonText: 'Try again',
      });
    } finally {
      actions.setLoading(false);
    }
  }

  async function resendVerificationEmail() {
    if (!resendEmail) {
      setNotice({ tone: 'info', text: 'Enter the email address you registered with first.' });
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
        title: 'Verification email sent',
        text: message,
        icon: 'success',
        confirmButtonText: 'OK',
      });
    } catch (caughtError: unknown) {
      const axiosError = getApiError(caughtError);
      const firstError =
        axiosError?.response?.data?.errors?.email?.[0] ??
        axiosError?.response?.data?.message ??
        'Could not send another verification email.';

      actions.setError(firstError);
      setNotice({ tone: 'danger', text: firstError });
    } finally {
      actions.setLoading(false);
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
    setDashboard(null);
    navigateTo('/login');
    setNotice({ tone: 'info', text: 'You are logged out.' });

    await Swal.fire({
      title: 'Logged out',
      text: 'Your Passport session was cleared.',
      icon: 'info',
      confirmButtonText: 'OK',
    });
  }

  const accountName = dashboard?.user.name ?? state.user?.name ?? 'Guest';

  const routeTabs: Array<{ path: AppRoute; label: string }> = [
    { path: '/register', label: 'Register' },
    { path: '/login', label: 'Login' },
    { path: '/dashboard', label: 'Dashboard' },
  ];

  return (
    <main className="page-shell py-5">
      <div className="container">
        <nav className="route-nav mb-4">
          {routeTabs.map((tab) => {
            const isActive = route === tab.path;

            return (
              <button
                key={tab.path}
                type="button"
                className={`route-nav-link ${isActive ? 'active' : ''}`}
                onClick={() => navigateTo(tab.path)}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="row g-4 align-items-stretch">
          <div className="col-12 col-xl-5">
            <section className="card hero-card shadow-lg border-0 h-100 overflow-hidden">
              <div className="card-body p-4 p-lg-5 d-flex flex-column">
                <span className="eyebrow mb-3">Laravel Passport + React</span>
                <h1 className="display-6 fw-bold mb-3">Register, verify, sign in, and land on a protected dashboard.</h1>
                <p className="lead-copy mb-4">
                  This flow creates the user in Laravel, sends an email verification link, blocks login until
                  verification, and then uses Passport bearer tokens to load the dashboard.
                </p>

                <div className="stack-grid mt-auto">
                  <div className="mini-panel">
                    <span className="step-pill">1</span>
                    <div>
                      <p className="mini-title mb-1">Create account</p>
                      <p className="mini-copy mb-0">Submit the register form to create the user and dispatch a verification email.</p>
                    </div>
                  </div>
                  <div className="mini-panel">
                    <span className="step-pill">2</span>
                    <div>
                      <p className="mini-title mb-1">Verify email</p>
                      <p className="mini-copy mb-0">Use the signed link from the email. The backend redirects back here when verification succeeds.</p>
                    </div>
                  </div>
                  <div className="mini-panel">
                    <span className="step-pill">3</span>
                    <div>
                      <p className="mini-title mb-1">Open dashboard</p>
                      <p className="mini-copy mb-0">Login returns a Passport access token which unlocks the protected dashboard endpoint.</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="col-12 col-xl-7">
            <section className="card auth-card shadow-lg border-0 mb-4">
              <div className="card-body p-4 p-lg-5">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
                  <div>
                    <p className="eyebrow mb-2">Auth center</p>
                    <h2 className="h3 mb-1">{getters.isAuthenticated ? `Welcome, ${accountName}` : 'Authentication'}</h2>
                    <p className="subtitle mb-0">API base: {apiBase}</p>
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    <span className={`badge rounded-pill ${getters.isAuthenticated ? 'text-bg-success' : 'text-bg-warning'}`}>
                      {getters.isAuthenticated ? 'Authenticated' : 'Verification required'}
                    </span>
                    {getters.isAuthenticated ? (
                      <button type="button" className="btn btn-outline-dark btn-sm" onClick={handleLogout}>
                        Logout
                      </button>
                    ) : null}
                  </div>
                </div>

                {!getters.isAuthenticated && route === '/register' ? (
                  <form onSubmit={submitRegister} className="row g-3">
                    <div className="col-12">
                      <label htmlFor="registerName" className="form-label">Full name</label>
                      <input
                        id="registerName"
                        type="text"
                        className="form-control"
                        value={registerName}
                        onChange={(event) => setRegisterName(event.target.value)}
                        required
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label htmlFor="registerEmail" className="form-label">Email</label>
                      <input
                        id="registerEmail"
                        type="email"
                        className="form-control"
                        value={registerEmail}
                        onChange={(event) => {
                          setRegisterEmail(event.target.value);
                          setResendEmail(event.target.value);
                        }}
                        required
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label htmlFor="resendEmail" className="form-label">Verification email target</label>
                      <input
                        id="resendEmail"
                        type="email"
                        className="form-control"
                        value={resendEmail}
                        onChange={(event) => setResendEmail(event.target.value)}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label htmlFor="registerPassword" className="form-label">Password</label>
                      <input
                        id="registerPassword"
                        type="password"
                        className="form-control"
                        value={registerPassword}
                        onChange={(event) => setRegisterPassword(event.target.value)}
                        minLength={8}
                        required
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label htmlFor="registerPasswordConfirmation" className="form-label">Confirm password</label>
                      <input
                        id="registerPasswordConfirmation"
                        type="password"
                        className="form-control"
                        value={registerPasswordConfirmation}
                        onChange={(event) => setRegisterPasswordConfirmation(event.target.value)}
                        minLength={8}
                        required
                      />
                    </div>
                    <div className="col-12 d-flex flex-wrap gap-2">
                      <button type="submit" className="btn btn-dark px-4" disabled={state.isLoading}>
                        {state.isLoading ? 'Creating account...' : 'Register'}
                      </button>
                      <button type="button" className="btn btn-outline-secondary" onClick={resendVerificationEmail} disabled={state.isLoading}>
                        Resend verification email
                      </button>
                    </div>
                  </form>
                ) : null}

                {!getters.isAuthenticated && route === '/login' ? (
                  <form onSubmit={submitLogin} className="row g-3">
                    <div className="col-12">
                      <label htmlFor="email" className="form-label">Email</label>
                      <input
                        id="email"
                        type="email"
                        className="form-control"
                        value={loginEmail}
                        onChange={onEmailChange}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label htmlFor="password" className="form-label">Password</label>
                      <input
                        id="password"
                        type="password"
                        className="form-control"
                        value={loginPassword}
                        onChange={onPasswordChange}
                        required
                      />
                    </div>
                    <div className="col-12 d-flex flex-wrap gap-2">
                      <button type="submit" className="btn btn-dark px-4" disabled={state.isLoading}>
                        {state.isLoading ? 'Signing in...' : 'Login with Passport'}
                      </button>
                      <button type="button" className="btn btn-outline-secondary" onClick={resendVerificationEmail} disabled={state.isLoading}>
                        Resend verification email
                      </button>
                    </div>
                  </form>
                ) : null}

                {!getters.isAuthenticated && route === '/dashboard' ? (
                  <>
                    <div className="empty-state">
                      <p className="empty-title">Login required</p>
                      <p className="empty-copy mb-3">
                        The dashboard page is protected. Sign in first to load your Passport-protected account data.
                      </p>
                      <button type="button" className="btn btn-dark" onClick={() => navigateTo('/login')}>
                        Go to Login
                      </button>
                    </div>
                  </>
                ) : null}

                {notice ? <div className={`alert alert-${notice.tone} mt-4 mb-0`}>{notice.text}</div> : null}
                {state.error && !notice ? <div className="alert alert-danger mt-4 mb-0">{state.error}</div> : null}
              </div>
            </section>

            <section className="card dashboard-card shadow-lg border-0">
              <div className="card-body p-4 p-lg-5">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
                  <div>
                    <p className="eyebrow mb-2">Protected area</p>
                    <h2 className="h3 mb-1">User dashboard</h2>
                    <p className="subtitle mb-0">GET {apiBase}/api/dashboard</p>
                  </div>
                  {state.token ? <span className="token-chip">Token ready</span> : <span className="token-chip muted">Locked</span>}
                </div>

                {route === '/dashboard' ? (
                  <>
                    {getters.isAuthenticated ? (
                      <>
                        {isDashboardLoading ? <div className="alert alert-info">Loading dashboard...</div> : null}

                        <div className="row g-3 mb-3">
                          <div className="col-12 col-md-6">
                            <div className="metric-card h-100">
                              <p className="metric-label">Account name</p>
                              <p className="metric-value">{dashboard?.user.name ?? state.user?.name}</p>
                              <p className="metric-copy mb-0">Email: {dashboard?.user.email ?? state.user?.email}</p>
                            </div>
                          </div>
                          <div className="col-12 col-md-6">
                            <div className="metric-card warm h-100">
                              <p className="metric-label">Verification status</p>
                              <p className="metric-value">{dashboard?.stats.status ?? 'Verified'}</p>
                              <p className="metric-copy mb-0">
                                Verified at: {dashboard?.user.email_verified_at ?? state.user?.email_verified_at ?? 'Pending'}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="token-box">
                          <p className="mb-1 fw-semibold">Passport session snapshot</p>
                          {dashboard?.message ? <p className="mb-2 small">{dashboard.message}</p> : null}
                          {state.token ? <p className="mb-1 small">Bearer token: {state.token.slice(0, 32)}...</p> : null}
                          <p className="mb-0 small">Verified email: {dashboard?.user.email ?? state.user?.email}</p>
                        </div>
                      </>
                    ) : (
                      <div className="empty-state">
                        <p className="empty-title">Dashboard is locked.</p>
                        <p className="empty-copy mb-0">
                          Register first, click the verification link from your inbox, then log in to load this card with
                          your Passport-protected user data.
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="empty-state">
                    <p className="empty-title">Select a page</p>
                    <p className="empty-copy mb-0">
                      Use the route tabs above to open Register, Login, or Dashboard.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
