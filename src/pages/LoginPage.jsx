
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { isJustSignedIn, markJustSignedIn } from '../api/auth.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { ROLES } from '../auth/roles.js';
import Splash from '../auth/Splash.jsx';
import GoogleMark from '../components/GoogleMark.jsx';

const WELCOME_MS = 1100;

const reducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function enterClubs(navigate, to) {
  const go = () => navigate(to, { replace: true, state: { entered: true } });

  if (!document.startViewTransition || reducedMotion()) {
    go();
    return;
  }

  document.startViewTransition(() => flushSync(go));
}

export default function LoginPage() {
  const { status, user, role: signedRole, signIn } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();

  const returning = status === 'authenticated' && isJustSignedIn();

  const [stage, setStage] = useState(returning ? 'welcome' : 'idle');
  const [error, setError] = useState(
    params.has('error') ? 'LOGIN_FAILED' : null
  );

  const timer = useRef(null);
  const played = useRef(false);

  const target =
    location.state?.from && location.state.from !== '/login'
      ? location.state.from
      : '/';

  const playWelcome = () => {
    if (played.current) return;

    played.current = true;
    setStage('welcome');

    timer.current = setTimeout(() => {
      markJustSignedIn(false);
      enterClubs(navigate, '/clubs');
    }, reducedMotion() ? 0 : WELCOME_MS);
  };

  useEffect(() => {
    if (status === 'authenticated' && isJustSignedIn()) {
      playWelcome();
    }
  }, [status]);

  useEffect(() => {
    if (params.has('error')) {
      markJustSignedIn(false);
    }

    const onShow = (event) => {
      if (event.persisted) {
        markJustSignedIn(false);
        setStage('idle');
      }
    };

    window.addEventListener('pageshow', onShow);

    return () => {
      clearTimeout(timer.current);
      played.current = false;
      window.removeEventListener('pageshow', onShow);
    };
  }, []);

  const handleLogin = async () => {
    setError(null);
    setStage('pending');

    try {
      const signedIn = await signIn();

      if (signedIn) {
        playWelcome();
      }
    } catch {
      markJustSignedIn(false);
      setStage('idle');
      setError('NETWORK');
    }
  };

  if (status === 'loading' && stage === 'idle') {
    return <Splash />;
  }

  if (
    status === 'authenticated' &&
    stage === 'idle' &&
    !played.current &&
    !isJustSignedIn()
  ) {
    return <Navigate to={target} replace />;
  }

  const displayName = user?.name ?? '';
  const roleLabel = ROLES[signedRole]?.label ?? '회원';
  const busy = stage !== 'idle';

  return (
    <div className={`login is-${stage}`}>
      <section className="login-stage" aria-hidden={stage !== 'welcome'}>
        <span className="brand">
          CAMP<span className="brand-dot" />
        </span>

        <div className="login-plates" aria-hidden="true">
          <div className="login-plate plate-signal">
            <span>Members</span>
            <b>회원</b>
          </div>

          <div className="login-plate plate-paper-on-ink">
            <span>Activities</span>
            <b>활동</b>
          </div>

          <div className="login-plate plate-stone">
            <span>Reports</span>
            <b>보고서</b>
          </div>
        </div>

        <p className="login-slogan">
          모이고,<br />
          기록하고,<br />
          남깁니다<span className="brand-dot" />
        </p>

        <div className="login-welcome" role="status" aria-live="polite">
          {stage === 'welcome' && (
            <>
              <span className="login-welcome-eyebrow">
                Welcome · {signedRole === 'admin' ? roleLabel : 'CAMP'}
              </span>

              <strong className="login-welcome-name">
                반가워요,<br />
                {displayName} 님
              </strong>
            </>
          )}
        </div>
      </section>

      <main className="login-panel">
        <div className="login-box">
          <p className="eyebrow">Sign in</p>

          <h1 className="login-title">
            CAMP에<br />
            로그인
          </h1>

          <p className="login-lead">
            한동대학교 Google 계정으로 동아리 회원과 활동을 관리하세요.
          </p>

          <button
            type="button"
            className="google-btn"
            onClick={handleLogin}
            disabled={busy}
            aria-busy={stage === 'pending'}
          >
            <span className="google-btn-mark">
              <GoogleMark />
            </span>

            <span>
              {stage === 'pending'
                ? 'Google에 연결하는 중…'
                : 'Google 계정으로 로그인'}
            </span>
          </button>

          {error && (
            <p className="form-error login-error" role="alert">
              {error === 'NETWORK'
                ? '서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.'
                : '로그인하지 못했습니다. @handong.ac.kr Google 계정인지 확인해 주세요.'}
            </p>
          )}

          <p className="hint login-hint">
            @handong.ac.kr 계정만 이용할 수 있습니다.
          </p>
        </div>

        <p className="login-foot">
          Club Activity Management Platform
        </p>
      </main>
    </div>
  );
}
