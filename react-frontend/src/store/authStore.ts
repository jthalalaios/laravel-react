import { createContext, createElement, ReactNode, useContext, useEffect, useMemo, useReducer } from 'react';

type User = {
  id: number;
  name: string;
  email: string;
  email_verified_at?: string | null;
};

type AuthState = {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  error: string | null;
};

type AuthGetters = {
  isAuthenticated: boolean;
};

type AuthActions = {
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setSession: (token: string | null, user: User | null) => void;
  clearSession: () => void;
};

type AuthStore = {
  state: AuthState;
  getters: AuthGetters;
  actions: AuthActions;
};

type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'LOGIN_SUCCESS'; payload: { token: string | null; user: User | null } }
  | { type: 'LOGOUT' };

const STORAGE_KEY = 'client-panel-auth';

function getInitialState(): AuthState {
  const fallback: AuthState = {
    token: null,
    user: null,
    isLoading: false,
    error: null,
  };

  const raw = localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<AuthState>;

    return {
      ...fallback,
      token: typeof parsed.token === 'string' ? parsed.token : null,
      user: parsed.user ?? null,
    };
  } catch {
    return fallback;
  }
}

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        token: action.payload.token,
        user: action.payload.user,
        error: null,
      };
    case 'LOGOUT':
      return {
        ...state,
        token: null,
        user: null,
        error: null,
      };
    default:
      return state;
  }
}

const AuthContext = createContext<AuthStore | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, undefined, getInitialState);

  const getters = useMemo<AuthGetters>(
    () => ({
      isAuthenticated: Boolean(state.token),
    }),
    [state.token]
  );

  const actions = useMemo<AuthActions>(
    () => ({
      setLoading: (isLoading: boolean) => dispatch({ type: 'SET_LOADING', payload: isLoading }),
      setError: (error: string | null) => dispatch({ type: 'SET_ERROR', payload: error }),
      setSession: (token: string | null, user: User | null) =>
        dispatch({ type: 'LOGIN_SUCCESS', payload: { token, user } }),
      clearSession: () => dispatch({ type: 'LOGOUT' }),
    }),
    []
  );

  const value = useMemo<AuthStore>(
    () => ({
      state,
      getters,
      actions,
    }),
    [actions, getters, state]
  );

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        token: state.token,
        user: state.user,
      })
    );
  }, [state.token, state.user]);

  return createElement(AuthContext.Provider, { value }, children);
}

export function useAuthStore(): AuthStore {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuthStore must be used inside AuthProvider.');
  }

  return context;
}
