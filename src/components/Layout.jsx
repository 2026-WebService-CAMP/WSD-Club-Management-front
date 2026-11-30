import { NavLink, Outlet } from 'react-router-dom';

const MENU = [
  { to: '/', label: '대시보드', en: 'Overview', end: true },
  { to: '/members', label: '회원', en: 'Members' },
  { to: '/activities', label: '활동', en: 'Activities' },
];

export default function Layout() {
  return (
    <div className="shell">
      <aside className="rail">
        <NavLink to="/" className="brand" aria-label="CAMP 홈">
          CAMP<span className="brand-dot" />
        </NavLink>
        <nav className="menu" aria-label="주 메뉴">
          {MENU.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="menu-item">
              <span className="menu-label">{item.label}</span>
              <span className="menu-en">{item.en}</span>
            </NavLink>
          ))}
        </nav>
        <p className="rail-foot">Club Activity<br />Management Platform</p>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
