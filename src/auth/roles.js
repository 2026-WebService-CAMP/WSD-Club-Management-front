/**
 * 사용자 역할
 * - admin(운영진): 회원 관리, 활동 등록·수정·삭제, 출석 체크, 보고서 작성, 파일 업로드
 * - member(일반 회원): 읽기 전용 (활동·보고서·출석 현황 열람, 파일 다운로드)
 *
 * 베타 버전에서는 로그인 화면에서 역할을 고른다.
 * 정식 버전에서는 백엔드 /api/auth/me 응답의 role로 정해지며, 권한 검사는 반드시 백엔드에서 한다.
 * (프론트엔드의 역할 구분은 화면 표시용이다.)
 */
export const ROLES = {
  admin: { label: '전체 관리자', en: 'Manager', summary: '회원·활동·출석을 관리하고 보고서를 작성합니다.' },
  club_admin: { label: '동아리 관리자', en: 'Club Manager', summary: '담당 동아리의 회원과 활동을 관리합니다.' },
  member: { label: '동아리 회원', en: 'Member', summary: '활동 일정과 보고서, 출석 현황을 확인합니다.' },
};

export const ROLE_KEYS = Object.keys(ROLES);

/** 백엔드 표기(ADMIN, ROLE_MEMBER 등)를 admin / member로 맞춘다. 알 수 없으면 null */
export function normalizeRole(value) {
  if (!value) return null;
  const text = String(value).toLowerCase().replace(/^role_/, '');
  if (text === 'club_admin') return 'club_admin';
  if (text === 'admin' || text === 'manager') return 'admin';
  if (text === 'member' || text === 'user') return 'member';
  return null;
}
