import { isReal } from './config.js';
import { csrfHeaders, request } from './client.js';

/*
 * 인증 API
 * - 실제 모드(VITE_REAL_API에 auth 포함): Spring Security OAuth2 Login + OpenID Connect(Google)과 연결한다.
 *     name·email·picture는 Google ID 토큰(OidcUser)의 표준 claim 이름과 같다.
 *     로그인 시작  GET  /oauth2/authorization/google   (브라우저 이동)
 *     로그인 사용자 GET  /api/auth/me   → 200 { name, email, picture } / 401
 *     로그아웃     POST /logout
 * - 데모 모드: Google 인증 없이 데모 사용자로 로그인한다. (화면 확인용)
 */

const DEMO_KEY = 'camp:demo-user';
const DEMO_USER = { name: '데모 사용자', email: 'demo@handong.ac.kr', picture: null };

export const isDemoAuth = () => !isReal('auth');

// 브라우저 저장소는 막혀 있을 수 있으므로 실패해도 동작이 멈추지 않게 한다.
function readSession(key) {
  try { return sessionStorage.getItem(key); } catch { return null; }
}
function writeSession(key, value) {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch { /* 저장 실패는 무시 */ }
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** 현재 로그인 사용자. 로그인하지 않았으면 null */
export async function fetchMe() {
  if (isDemoAuth()) {
    const saved = readSession(DEMO_KEY);
    return saved ? JSON.parse(saved) : null;
  }
  try {
    return await request('/auth/me');
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

/** Google 로그인 시작. 데모 모드는 사용자 정보를, 실제 모드는 페이지 이동 후 아무것도 반환하지 않는다. */
export async function startGoogleLogin() {
  markJustSignedIn(true);
  if (isDemoAuth()) {
    await wait(650); // 실제 이동과 비슷한 대기 시간을 준다.
    writeSession(DEMO_KEY, JSON.stringify(DEMO_USER));
    return DEMO_USER;
  }
  window.location.assign('/oauth2/authorization/google');
  return null;
}

export async function logout() {
  markJustSignedIn(false);
  if (isDemoAuth()) {
    writeSession(DEMO_KEY, null);
    return;
  }
  // 세션 종료에 실패해도 화면은 로그인 페이지로 돌아간다.
  await fetch('/logout', { method: 'POST', credentials: 'same-origin', headers: csrfHeaders() }).catch(() => null);
}

/* Google에서 돌아온 직후에만 환영 전환을 보여 주기 위한 표시 */
const JUST_KEY = 'camp:just-signed-in';
export function markJustSignedIn(on) { writeSession(JUST_KEY, on ? '1' : null); }
export function isJustSignedIn() { return readSession(JUST_KEY) === '1'; }
