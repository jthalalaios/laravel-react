import { createContext, createElement, ReactNode, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { createTranslator, Locale, TranslationKey } from '../i18n/translations';

type LocaleState = {
  locale: Locale;
};

type LocaleActions = {
  setLocale: (locale: Locale) => void;
  toggle: () => void;
};

export type TranslationFn = (key: TranslationKey, params?: Record<string, string | number>) => string;

type LocaleStore = {
  state: LocaleState;
  t: TranslationFn;
  actions: LocaleActions;
};

type LocaleAction = { type: 'SET_LOCALE'; payload: Locale };

const STORAGE_KEY = 'app-locale';

function getInitialState(): LocaleState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === 'en' || raw === 'el') return { locale: raw };
  } catch {
    // localStorage unavailable
  }
  return { locale: 'en' };
}

function localeReducer(state: LocaleState, action: LocaleAction): LocaleState {
  switch (action.type) {
    case 'SET_LOCALE':
      return { locale: action.payload };
    default:
      return state;
  }
}

const LocaleContext = createContext<LocaleStore | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(localeReducer, undefined, getInitialState);

  // useRef so toggle doesn't go stale when memoised
  const localeRef = useRef<Locale>(state.locale);
  localeRef.current = state.locale;

  const t = useMemo(() => createTranslator(state.locale), [state.locale]);

  const actions = useMemo<LocaleActions>(
    () => ({
      setLocale: (locale: Locale) => dispatch({ type: 'SET_LOCALE', payload: locale }),
      toggle: () =>
        dispatch({ type: 'SET_LOCALE', payload: localeRef.current === 'en' ? 'el' : 'en' }),
    }),
    [],
  );

  const value = useMemo<LocaleStore>(() => ({ state, t, actions }), [state, t, actions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, state.locale);
    } catch {
      // localStorage unavailable
    }
  }, [state.locale]);

  return createElement(LocaleContext.Provider, { value }, children);
}

export function useLocaleStore(): LocaleStore {
  const context = useContext(LocaleContext);
  if (!context) throw new Error('useLocaleStore must be used inside LocaleProvider.');
  return context;
}
