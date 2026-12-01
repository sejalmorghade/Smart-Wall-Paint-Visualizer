import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Palette,
  Layers,
  Activity,
  FolderKanban,
  Settings,
  LogOut,
  Users,
  MessageSquareText,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';

export function AdminLayout({ title, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <NavLink to="/admin" style={{ textDecoration: 'none' }}>
          <Logo />
        </NavLink>

        <nav className="admin-nav" aria-label="Admin navigation">
          <NavLink to="/admin" end className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={17} /> Dashboard
          </NavLink>
          <NavLink to="/admin/colours" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <Palette size={17} /> Colour Management
          </NavLink>
          <NavLink to="/admin/designs" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <Layers size={17} /> Design Management
          </NavLink>
          <NavLink to="/admin/activity" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <Activity size={17} /> User Activity
          </NavLink>
          <NavLink to="/admin/saved-designs" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <FolderKanban size={17} /> Saved Designs Overview
          </NavLink>
          <NavLink to="/admin/configurations" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <Settings size={17} /> System Configurations
          </NavLink>
          <NavLink to="/admin/users" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <Users size={17} /> User Management
          </NavLink>
          <NavLink to="/admin/feedback" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <MessageSquareText size={17} /> User Feedback
          </NavLink>
        </nav>

        <div style={{ marginTop: 'auto' }}>
          <button type="button" className="btn btn-outline" style={{ width: '100%' }} onClick={handleLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      <div className="admin-content-wrap">
        <header className="admin-header">
          <div>
            <h1 style={{ fontSize: 22 }}>{title || 'Admin Portal'}</h1>
            <span className="form-hint">WallPalette Administration</span>
          </div>
          <span className="badge badge-accent">Admin: {user?.name}</span>
        </header>

        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}
