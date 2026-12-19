import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { normalizeRole } from './roles.js';
import * as authApi from '../api/auth.js';
import { setClubId, UNAUTHORIZED_EVENT } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // status: loading → authenticated | anonymous | error
  const [state, setState] = useState({ status: 'loading', user: null, error: null });

  const [club, setClub] = useState(null);
  const selectClub = useCallback((next) => {
    setClubId(next?.id);
    setClub(next);
    try {
      if (next) sessionStorage.setItem('camp:club', JSON.stringify([state.user.email, next.id]));
      else sessionStorage.removeItem('camp:club');
    } catch { /* 탭 저장소 없이도 현재 화면에서는 선택 유지 */ }
  }, [state.user]);

  const load = useCallback(async () => {
    setState((s) => ({ ...s, status: 'loading', error: null }));
    try {
      const user = await authApi.fetchMe();
      let saved = null;
      try { saved = JSON.parse(sessionStorage.getItem('camp:club')); } catch { /* 선택 화면으로 */ }
      const current = user && !authApi.isJustSignedIn() && saved?.[0] === user.email
        ? user.clubs?.find(item => item.id === saved[1]) : null;
      setClubId(current?.id);
      setClub(current ?? null);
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
    selectClub(null);
    const user = await authApi.startGoogleLogin(role);
    if (user) setState({ status: 'authenticated', user, error: null });
    return user;
  }, [selectClub]);

  const signOut = useCallback(async () => {
    selectClub(null);
    await authApi.logout();
    setState({ status: 'anonymous', user: null, error: null });
  }, [selectClub]);

  const value = useMemo(() => {
    const isGlobalAdmin = state.user?.role === 'admin';
    const role = isGlobalAdmin ? 'admin' : normalizeRole(club?.role) ?? 'member';
    return { ...state, club, selectClub, role, isGlobalAdmin, isAdmin: isGlobalAdmin || role === 'club_admin', signIn, signOut, reload: load, demo: authApi.isDemoAuth() };
  }, [state, club, selectClub, signIn, signOut, load]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth는 AuthProvider 안에서 사용해야 합니다.');
  return context;
}
