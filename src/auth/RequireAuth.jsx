import { Navigate, useLocation } from 'react-router-dom';
import { isJustSignedIn } from '../api/auth.js';
import { useAuth } from './AuthContext.jsx';
import Splash from './Splash.jsx';

/** 로그인하지 않은 사용자를 /login으로 보낸다. */
export default function RequireAuth({ children }) {
  const { status, error, reload, club } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <Splash />;
  if (status === 'error') return <Splash error={error} onRetry={reload} />;
  if (status === 'anonymous') {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  // Google에서 막 돌아왔다면 로그인 화면에서 환영 전환을 보여 준 뒤 들어온다.
  if (isJustSignedIn()) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!club && location.pathname !== '/clubs' && location.pathname !== '/clubs/') return <Navigate to="/clubs" replace />;
  return children;
}
