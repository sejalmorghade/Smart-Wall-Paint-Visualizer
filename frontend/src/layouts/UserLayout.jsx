import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';

export function UserLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="user-shell">
      <header className="topbar">
        <div className="container topbar-inner">
          <NavLink to="/dashboard" style={{ textDecoration: 'none' }}>
            <Logo />
          </NavLink>

          <nav className="nav-links" aria-label="User navigation">
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Dashboard
            </NavLink>
            <NavLink to="/upload" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Upload Room
            </NavLink>
            <NavLink to="/saved-designs" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Saved Designs
            </NavLink>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="form-hint">{user?.name}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="user-main">
        <div className="container">{children}</div>
      </main>

      <footer className="user-footer">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <span>WallPalette — Visualize Your Space. Choose Your Shade.</span>
          <span>Approximate digital previews; actual paint results may vary.</span>
        </div>
      </footer>
    </div>
  );
}
