import { useNavigate } from 'react-router-dom';

export default function Header({ title, subtitle, showBack = true, rightAction }) {
  const navigate = useNavigate();

  return (
    <div className="header">
      <div className="header-inner">
        {showBack && (
          <button className="header-back" onClick={() => navigate(-1)}>
            ←
          </button>
        )}
        <div style={{ flex: 1 }}>
          <div className="header-title">{title}</div>
          {subtitle && <div className="header-subtitle">{subtitle}</div>}
        </div>
        {rightAction}
      </div>
    </div>
  );
}
