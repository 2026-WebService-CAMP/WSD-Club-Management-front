import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { isJustSignedIn, markJustSignedIn } from '../api/auth.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { ROLE_KEYS, ROLES } from '../auth/roles.js';
import Splash from '../auth/Splash.jsx';
import GoogleMark from '../components/GoogleMark.jsx';

const WELCOME_MS = 1100; // 환영 문구를 보여 주는 시간

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * 검은 패널이 화면 전체로 펼쳐졌다가(환영) 대시보드의 왼쪽 메뉴 자리로 줄어드는 전환.
 * 두 요소에 같은 view-transition-name(camp-rail)을 주어 브라우저가 크기·위치를 이어 준다.
 * View Transition을 지원하지 않는 브라우저는 대시보드 쪽 CSS 등장 애니메이션만 보인다.
 */
function enterDashboard(navigate, to) {
  const go = () => navigate(to, { replace: true, state: { entered: true } });
  if (!document.startViewTransition || reducedMotion()) {
    go();
    return;
  }
  document.startViewTransition(() => flushSync(go));
}

export default function LoginPage() {
  const { status, user, role: signedRole, signIn, demo } = useAuth();
  const [role, setRole] = useState('member'); // 베타: 로그인 전에 들어갈 화면을 고른다.
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  // Google에서 돌아온 직후라면 로그인 폼 대신 바로 환영 단계로 시작한다.
  const returning = status === 'authenticated' && isJustSignedIn();
  const [stage, setStage] = useState(returning ? 'welcome' : 'idle'); // idle → pending → welcome
  const [error, setError] = useState(params.has('error') ? 'LOGIN_FAILED' : null);
  const timer = useRef(null);
  const played = useRef(false);
  const target = location.state?.from && location.state.from !== '/login' ? location.state.from : '/';

  // 로그인이 확인되면 환영 → 대시보드 순서로 넘어간다.
  const playWelcome = () => {
    if (played.current) return;
    played.current = true;
    markJustSignedIn(false);
    setStage('welcome');
    timer.current = setTimeout(() => enterDashboard(navigate, target), reducedMotion() ? 0 : WELCOME_MS);
  };

  // Google에서 돌아온 직후(실제 모드)에는 이미 로그인된 상태로 이 화면에 온다.
  useEffect(() => {
    if (status === 'authenticated' && isJustSignedIn()) playWelcome();
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // 로그인 실패(?error)로 돌아왔으면 환영 표시를 지운다.
    if (params.has('error')) markJustSignedIn(false);
    // Google 화면에서 뒤로 가기로 돌아오면 버튼을 다시 누를 수 있게 한다.
    const onShow = (event) => { if (event.persisted) { markJustSignedIn(false); setStage('idle'); } };
    window.addEventListener('pageshow', onShow);
    return () => { clearTimeout(timer.current); window.removeEventListener('pageshow', onShow); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLogin = async () => {
    setError(null);
    setStage('pending');
    try {
      const signedIn = await signIn(role);
      if (signedIn) playWelcome(); // 데모 모드. 실제 모드는 Google 페이지로 이동한다.
    } catch {
      markJustSignedIn(false);
      setStage('idle');
      setError('NETWORK');
    }
  };

  if (status === 'loading' && stage === 'idle') return <Splash />;
  // 이미 로그인한 사용자가 /login을 직접 열면 바로 보낸다.
  if (status === 'authenticated' && stage === 'idle' && !played.current && !isJustSignedIn()) return <Navigate to={target} replace />;

  const displayName = user?.name ?? '';
  const busy = stage !== 'idle';

  return (
    <div className={`login is-${stage}`}>
      <section className="login-stage" aria-hidden={stage !== 'welcome'}>
        <span className="brand">CAMP<span className="brand-dot" /></span>

        <div className="login-plates" aria-hidden="true">
          <div className="login-plate plate-signal"><span>Members</span><b>회원</b></div>
          <div className="login-plate plate-paper-on-ink"><span>Activities</span><b>활동</b></div>
          <div className="login-plate plate-stone"><span>Reports</span><b>보고서</b></div>
        </div>

        <p className="login-slogan">
          모이고,<br />기록하고,<br />남깁니다<span className="brand-dot" />
        </p>

        <div className="login-welcome" role="status" aria-live="polite">
          {stage === 'welcome' && (
            <>
              <span className="login-welcome-eyebrow">Welcome · {ROLES[signedRole].label}</span>
              <strong className="login-welcome-name">반가워요,<br />{displayName} 님</strong>
            </>
          )}
        </div>
      </section>

      <main className="login-panel">
        <div className="login-box">
          <p className="eyebrow">Sign in</p>
          <h1 className="login-title">CAMP에<br />로그인</h1>
          <p className="login-lead">한동대학교 Google 계정으로 동아리 회원과 활동을 관리하세요.</p>

          <fieldset className="role-picker" disabled={busy}>
            <legend>
              들어갈 화면 <span className="beta-tag">Beta</span>
            </legend>
            {ROLE_KEYS.map((key) => (
              <label key={key} className="role-option" data-role={key}>
                <input type="radio" name="role" value={key} checked={role === key} onChange={() => setRole(key)} />
                <span className="role-option-head">
                  <b>{ROLES[key].label}</b>
                  <span>{ROLES[key].en}</span>
                </span>
                <span className="role-option-text">{ROLES[key].summary}</span>
              </label>
            ))}
            <p className="hint role-note">정식 버전에서는 Google 계정에 부여된 권한으로 자동 결정됩니다.</p>
          </fieldset>

          <button type="button" className="google-btn" onClick={handleLogin} disabled={busy} aria-busy={stage === 'pending'}>
            <span className="google-btn-mark"><GoogleMark /></span>
            <span>{stage === 'pending' ? 'Google에 연결하는 중…' : `${ROLES[role].label}으로 Google 로그인`}</span>
          </button>

          {error && (
            <p className="form-error login-error" role="alert">
              {error === 'NETWORK'
                ? '서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.'
                : '로그인하지 못했습니다. @handong.ac.kr Google 계정인지 확인해 주세요.'}
            </p>
          )}

          <p className="hint login-hint">@handong.ac.kr 계정만 이용할 수 있습니다.</p>
          {demo && (
            <p className="mock-note">데모 모드 · 실제 Google 인증 없이 데모 사용자로 들어갑니다</p>
          )}
        </div>
        <p className="login-foot">Club Activity Management Platform</p>
      </main>
    </div>
  );
}
