import axios from 'axios';
import { ChangeEvent, FormEvent, useState } from 'react';
import Swal from 'sweetalert2';

import { useAuthStore } from './store/authStore';

type ApiResponse = {
  access_token?: string;
  token_type?: string;
  message?: string;
  errors?: Record<string, string[]>;
  user?: {
    id: number;
    name: string;
    email: string;
  };
};

const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost')
  .replace(/\/api\/?$/, '')
  .replace(/\/$/, '');

export default function App() {
  const { state, getters, actions } = useAuthStore();
  const [email, setEmail] = useState('test@example.com');
  const [password, setPassword] = useState('password');
  const [result, setResult] = useState<string>('');

  function onEmailChange(event: ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value);
  }

  function onPasswordChange(event: ChangeEvent<HTMLInputElement>) {
    setPassword(event.target.value);
  }

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    actions.setLoading(true);
    actions.setError('');
    setResult('');

    try {
      const response = await axios.post<ApiResponse>(`${apiBase}/api/login`, {
        email,
        password,
      });

      const data = response.data;
      actions.setSession(data.access_token ?? null, data.user ?? null);

      const name = data.user?.name ? ` (${data.user.name})` : '';
      const successMessage = `${data.message ?? 'Login successful.'}${name}`;
      setResult(successMessage);

      await Swal.fire({
        title: 'Welcome',
        text: successMessage,
        icon: 'success',
        confirmButtonText: 'Continue',
      });
    } catch (caughtError: unknown) {
      const axiosError = axios.isAxiosError<ApiResponse>(caughtError) ? caughtError : null;
      const firstError =
        axiosError?.response?.data?.errors?.email?.[0] ??
        axiosError?.response?.data?.message ??
        'Cannot reach API. Check VITE_API_URL and CORS.';

      actions.setError(firstError);

      await Swal.fire({
        title: 'Login Failed',
        text: firstError,
        icon: 'error',
        confirmButtonText: 'Try again',
      });
    } finally {
      actions.setLoading(false);
    }
  }

  async function handleLogout() {
    actions.clearSession();
    setResult('You are logged out.');

    await Swal.fire({
      title: 'Logged Out',
      text: 'Your local auth state was cleared.',
      icon: 'info',
      confirmButtonText: 'OK',
    });
  }

  return (
    <main className="page py-4">
      <section className="card shadow-lg border-0">
        <div className="card-body p-4 p-md-5">
          <div className="d-flex justify-content-between align-items-start mb-3">
            <div>
              <h1 className="h3 mb-1">Login</h1>
              <p className="subtitle mb-0">POST to {apiBase}/api/login</p>
            </div>
            {getters.isAuthenticated ? <span className="badge text-bg-success">Authenticated</span> : null}
          </div>

          <form onSubmit={submitLogin} className="row g-3">
            <div className="col-12">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="form-control"
                value={email}
                onChange={onEmailChange}
                required
              />
            </div>

            <div className="col-12">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="form-control"
                value={password}
                onChange={onPasswordChange}
                required
              />
            </div>

            <div className="col-12 d-grid gap-2 d-md-flex">
              <button type="submit" className="btn btn-primary px-4" disabled={state.isLoading}>
                {state.isLoading ? 'Signing in...' : 'Sign in'}
              </button>
              <button type="button" className="btn btn-outline-secondary" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </form>

          {state.error ? <div className="alert alert-danger mt-3 mb-0">{state.error}</div> : null}
          {result ? <div className="alert alert-success mt-3 mb-0">{result}</div> : null}

          {(state.user || state.token) && (
            <div className="token-box mt-3">
              <p className="mb-1 fw-semibold">State Store Snapshot</p>
              {state.user ? <p className="mb-1 small">User: {state.user.name} ({state.user.email})</p> : null}
              {state.token ? <p className="mb-0 small">Token: {state.token.slice(0, 24)}...</p> : null}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
