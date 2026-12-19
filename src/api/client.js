/** 백엔드의 ApiError { code, message } 를 그대로 담는 오류 */
export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** 로그인이 풀렸을 때(401) 알리는 브라우저 이벤트 이름. AuthProvider가 듣는다. */
export const UNAUTHORIZED_EVENT = 'camp:unauthorized';

function fallbackMessage(status) {
  if (status === 401) return '로그인이 필요합니다.';
  if (status >= 500) return '서버 오류가 발생했습니다. 백엔드가 실행 중인지 확인해 주세요.';
  if (status === 404) return '요청한 데이터를 찾을 수 없습니다.';
  if (status === 409) return '이미 존재하거나 연결된 데이터가 있습니다.';
  if (status === 413) return '파일 크기가 제한을 넘었습니다.';
  return `요청을 처리하지 못했습니다. (${status})`;
}

/**
 * Spring Security의 CSRF 토큰(CookieCsrfTokenRepository: XSRF-TOKEN 쿠키 → X-XSRF-TOKEN 헤더).
 * 백엔드가 쿠키를 보내지 않으면 빈 객체를 반환하므로 CSRF를 끈 경우에도 그대로 동작한다.
 */
export function csrfHeaders() {
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
  return match ? { 'X-XSRF-TOKEN': decodeURIComponent(match[1]) } : {};
}

let selectedClubId = null;
export function setClubId(id) {
  selectedClubId = id;
}

async function send(path, options = {}) {
  let response;
  const method = (options.method ?? 'GET').toUpperCase();
  const headers = method === 'GET' ? { ...options.headers } : { ...options.headers, ...csrfHeaders() };
  if (selectedClubId && path !== '/auth/me') headers['X-Club-Id'] = String(selectedClubId);
  try {
    response = await fetch(`/api${path}`, { ...options, headers, credentials: 'include' });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', '서버에 연결할 수 없습니다.');
  }
  if (!response.ok) {
    // 로그인 사용자 확인 요청의 401은 '로그인 안 됨'이라는 정상 응답이다.
    if (response.status === 401 && path !== '/auth/me') window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    // Spring 기본 오류 응답에는 message가 없을 수 있다.
    const body = await response.json().catch(() => null);
    throw new ApiError(response.status, body?.code ?? 'HTTP_ERROR', body?.message || fallbackMessage(response.status));
  }
  return response;
}

export async function request(path, { method = 'GET', body } = {}) {
  const options = { method, headers: {} };
  if (body instanceof FormData) {
    options.body = body; // boundary 때문에 Content-Type을 직접 지정하지 않는다.
  } else if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  const response = await send(path, options);
  return response.status === 204 ? null : response.json();
}

export async function requestBlob(path) {
  const response = await send(path);
  return response.blob();
}

export function query(params) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, value);
  });
  const text = search.toString();
  return text ? `?${text}` : '';
}

/** Spring Page의 두 가지 직렬화 형태를 하나로 맞춘다. */
export function toPage(data) {
  const meta = data.page ?? data;
  return {
    content: data.content,
    number: meta.number,
    totalPages: meta.totalPages,
    totalElements: meta.totalElements,
  };
}

/** 모든 페이지를 순서대로 읽는다. (출석 화면의 전체 회원 목록 등) */
export async function fetchAll(loadPage) {
  const items = [];
  let page = 0;
  let totalPages = 1;
  while (page < totalPages) {
    const result = await loadPage(page, 100);
    items.push(...result.content);
    totalPages = result.totalPages;
    page += 1;
  }
  return items;
}
