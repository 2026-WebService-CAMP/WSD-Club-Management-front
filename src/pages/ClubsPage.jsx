import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { ROLES, normalizeRole } from '../auth/roles.js';
import '../styles/clubs.css';

function ClubPortrait({ id }) {
  const type = Math.abs(id) % 3;
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" className="club-portrait">
      <rect width="160" height="160" fill={['#ff8960', '#d7ff3f', '#92baff'][type]} />
      {type === 1 && <>
        <path fill="#17231e" d="M-4 160 37 47Q42 34 55 46L72 64 98 24Q107 10 115 27L172 160Z"/>
        <path fill="#fffde7" d="M80 52 98 24Q107 10 115 27L129 60 109 51 99 65Z"/>
        <circle cx="30" cy="25" r="10" fill="#fffde7"/>
        <g fill="#d7ff3f"><ellipse cx="67" cy="97" rx="6" ry="10"/><ellipse cx="100" cy="97" rx="6" ry="10"/></g>
        <path d="M72 118Q84 131 96 118" fill="none" stroke="#d7ff3f" strokeWidth="5" strokeLinecap="round"/>
      </>}
      {type === 2 && <>
        <g transform="rotate(-9 80 80)">
          <rect x="48" y="27" width="64" height="36" rx="10" fill="#17234f"/>
          <rect x="15" y="44" width="130" height="92" rx="21" fill="#f6f5ff"/>
          <circle cx="69" cy="90" r="36" fill="#92baff"/>
          <circle cx="69" cy="90" r="28" fill="#17234f"/>
          <circle cx="79" cy="80" r="9" fill="white"/>
          <circle cx="121" cy="66" r="7" fill="#ff693a"/>
          <path d="M112 98q7 11 14 0" fill="none" stroke="#17234f" strokeWidth="4" strokeLinecap="round"/>
        </g>
      </>}
      {type === 0 && <>
        <circle cx="80" cy="88" r="57" fill="#351a35"/>
        <circle cx="80" cy="88" r="37" fill="#ffd6af"/>
        <g fill="#351a35"><ellipse cx="69" cy="85" rx="4" ry="7"/><ellipse cx="91" cy="85" rx="4" ry="7"/><circle cx="80" cy="104" r="6"/></g>
        <path d="M16 86V75a64 64 0 0 1 128 0v11" stroke="#ffefe4" strokeWidth="9" fill="none"/>
        <g fill="#ffefe4"><rect x="4" y="72" width="24" height="46" rx="11"/><rect x="132" y="72" width="24" height="46" rx="11"/></g>
      </>}
    </svg>
  );
}

export default function ClubsPage() {
  const { user, club, selectClub, signOut, reload, isGlobalAdmin } = useAuth();
  const navigate = useNavigate();
  const clubs = user.clubs ?? [];

  function enter(item) {
    selectClub(item);
    navigate('/', { replace: true, state: { entered: true } });
  }

  return (
    <div className="clubs-screen">
      <header>
        <span className="brand">CAMP<span className="brand-dot" /></span>
        <button className="rail-logout" onClick={signOut}>로그아웃</button>
      </header>
      <main>
        <p className="club-account">{user.name}님 {isGlobalAdmin && <b>전체 관리자</b>}</p>
        {user.demo && <p className="club-account"><b>DEMO</b> 모든 사용자에게 같은 두 동아리가 표시됩니다.</p>}
        <h1>어떤 동아리로 들어갈까요?</h1>
        {clubs.length ? (
          <div className="club-grid" aria-label="동아리 선택">
            {clubs.map(item => {
              const role = isGlobalAdmin ? 'admin' : normalizeRole(item.role) ?? 'member';
              return (
                <button className="club-card" key={item.id} onClick={() => enter(item)}
                  aria-current={item.id === club?.id ? 'true' : undefined}>
                  <ClubPortrait id={item.id} />
                  <strong>{item.name}</strong>
                  <span data-role={role}>{ROLES[role].label}</span>
                  {item.id === club?.id && <small>현재 선택됨</small>}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="club-empty" role="status">{user.clubs ? user.email + ' 계정으로 등록된 동아리가 없습니다. 동아리 관리자에게 회원 등록을 요청해 주세요.' : '동아리 목록을 불러올 수 없습니다. 서버 설정을 확인해 주세요.'}</p>
        )}
        <button className="club-refresh" onClick={reload}>목록 새로고침</button>
      </main>
    </div>
  );
}
