import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { ROLES } from '../auth/roles.js';

const MENU = [
  { to: '/', label: '대시보드', en: 'Overview', end: true },
  { to: '/members', label: '회원', en: 'Members' },
  { to: '/activities', label: '활동', en: 'Activities' },
];

function Avatar({ user }) {
  if (user.picture) return <img className="avatar" src={user.picture} alt="" referrerPolicy="no-referrer" />;
  return <span className="avatar" aria-hidden="true">{user.name?.slice(0, 1) ?? '?'}</span>;
}

export default function Layout() {
  const { user, role, signOut, club } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  // 로그인 직후에만 메뉴와 본문이 차례로 나타나는 등장 효과를 준다.
  const [entering, setEntering] = useState(Boolean(location.state?.entered));

  useEffect(() => {
    if (!entering) return undefined;
    const timer = setTimeout(() => setEntering(false), 1200);
    return () => clearTimeout(timer);
  }, [entering]);

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className={`shell role-${role}${entering ? ' is-entering' : ''}`}>
      <aside className="rail">
        <NavLink to="/" className="brand" aria-label="CAMP 홈">
          CAMP<span className="brand-dot" />
        </NavLink>
        <span className="role-badge" data-role={role}>{ROLES[role].label} 화면</span>
        <NavLink to="/clubs" className="club-switch" aria-label={club.name + ' 동아리 변경'}>
          <strong>{club.name}</strong><span>동아리 변경 ⇄</span>
        </NavLink>
        <nav className="menu" aria-label="주 메뉴">
          {MENU.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="menu-item">
              <span className="menu-label">{item.label}</span>
              <span className="menu-en">{item.en}</span>
            </NavLink>
          ))}
        </nav>
        {user && (
          <div className="rail-user">
            <Avatar user={user} />
            <div className="rail-user-text">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
            <button type="button" className="rail-logout" onClick={handleLogout}>로그아웃</button>
          </div>
        )}
        <p className="rail-foot">Club Activity<br />Management Platform</p>
      </aside>
      <main className="main">
        {/* 주소가 바뀔 때마다 새 화면이 부드럽게 나타나도록 key를 준다. */}
        <div className="page" key={location.pathname}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
