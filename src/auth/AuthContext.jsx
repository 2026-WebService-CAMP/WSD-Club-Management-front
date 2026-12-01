import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/auth.js';
import { UNAUTHORIZED_EVENT } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // status: loading → authenticated | anonymous | error
  const [state, setState] = useState({ status: 'loading', user: null, error: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, status: 'loading', error: null }));
    try {
      const user = await authApi.fetchMe();
      setState({ status: user ? 'authenticated' : 'anonymous', user, error: null });
    } catch (error) {
      setState({ status: 'error', user: null, error });
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // 다른 API가 401을 받으면 로그인 상태를 해제한다.
  useEffect(() => {
    const onUnauthorized = () => setState({ status: 'anonymous', user: null, error: null });
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const signIn = useCallback(async (role) => {
    const user = await authApi.startGoogleLogin(role);
    if (user) setState({ status: 'authenticated', user, error: null });
    return user;
  }, []);

  const signOut = useCallback(async () => {
    await authApi.logout();
    setState({ status: 'anonymous', user: null, error: null });
  }, []);

  const value = useMemo(() => {
    const role = state.user?.role ?? 'member';
    return { ...state, role, isAdmin: role === 'admin', signIn, signOut, reload: load, demo: authApi.isDemoAuth() };
  }, [state, signIn, signOut, load]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth는 AuthProvider 안에서 사용해야 합니다.');
  return context;
}
