import { NavLink, useLocation } from 'react-router-dom';

export default function BottomNav() {
  const location = useLocation();
  
  const navItems = [
    { to: '/', icon: '🏠', label: 'Trang chủ' },
    { to: '/book-exam', icon: '🩺', label: 'Đặt khám' },
    { to: '/book-vax', icon: '💉', label: 'Tiêm chủng' },
    { to: '/tracking', icon: '📍', label: 'Theo dõi' },
    { to: '/profile', icon: '👤', label: 'Hồ sơ' },
  ];

  return (
    <nav className="bottom-nav">
      {navItems.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <span className="nav-icon">{item.icon}</span>
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
