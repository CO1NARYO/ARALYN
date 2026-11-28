import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  ClipboardCheck,
  UploadCloud,
  BarChart3,
  UserCircle,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/courses', label: 'Courses', icon: BookOpen },
  { to: '/materials', label: 'Learning Materials', icon: FileText },
  { to: '/activities', label: 'Activities & Quizzes', icon: ClipboardCheck },
  { to: '/assignments', label: 'Assignments', icon: UploadCloud },
  { to: '/progress', label: 'Results & Progress', icon: BarChart3 },
  { to: '/profile', label: 'Student Profile', icon: UserCircle },
];

export const Layout: React.FC = () => {
  const { profile, user, signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Student';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <img src="/aralyn-logo.png" alt="ARALYN Logo" className="sidebar-logo" />
          <div>
            <div className="sidebar-brand-title">ARALYN</div>
            <div className="sidebar-brand-sub">Learning Management System</div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            style={{ marginLeft: 'auto' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            onClick={handleSignOut}
            className="btn btn-danger-outline"
            style={{ width: '100%' }}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Systems Integration &amp; Architecture 1
            </span>
          </div>

          <div className="topbar-user">
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{displayName}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {profile?.student_number || profile?.program || 'Student'}
              </div>
            </div>
            <div className="avatar-circle" aria-hidden="true">
              {initials || 'ST'}
            </div>
          </div>
        </header>

        <main className="page-content">
          {!isSupabaseConfigured && (
            <div className="alert alert-warning">
              <strong>Supabase Configuration Required:</strong> Set{' '}
              <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in your{' '}
              <code>.env</code> file to connect to your live Supabase database and storage.
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
};
