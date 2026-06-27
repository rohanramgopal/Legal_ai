import { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import {
  LayoutDashboard, Upload, FileText, MessageSquare, User, LogOut,
  Menu, X, Sun, Moon, Scale, ChevronLeft, Search, Bell
} from 'lucide-react';

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/upload', icon: Upload, label: 'Upload' },
  { path: '/documents', icon: FileText, label: 'Documents' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/dashboard')) return 'Dashboard';
    if (path.includes('/upload')) return 'Upload Document';
    if (path.includes('/documents/')) return 'Document Analysis';
    if (path.includes('/documents')) return 'My Documents';
    if (path.includes('/chat/')) return 'AI Chat';
    if (path.includes('/profile')) return 'Profile';
    return 'LexiAI';
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 40,
        width: sidebarOpen ? 'var(--sidebar-width)' : 'var(--sidebar-collapsed-width)',
        background: 'var(--color-surface)',
        borderRight: '1px solid var(--color-border)',
        display: 'flex', flexDirection: 'column',
        transition: 'width var(--transition-base)',
        overflow: 'hidden',
      }}>
        {/* Logo */}
        <div style={{
          padding: '20px 16px', display: 'flex', alignItems: 'center', gap: 12,
          borderBottom: '1px solid var(--color-border)',
          minHeight: 72,
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: 'var(--radius-md)',
            background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent) 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Scale size={22} color="white" />
          </div>
          {sidebarOpen && (
            <div style={{ overflow: 'hidden' }}>
              <h1 style={{
                fontSize: '1.2rem', fontWeight: 800, fontFamily: 'var(--font-display)',
                lineHeight: 1.2
              }}>
                <span className="gradient-text">LexiAI</span>
              </h1>
              <p style={{ fontSize: '0.65rem', color: 'var(--color-text-tertiary)', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Legal Intelligence
              </p>
            </div>
          )}
        </div>

        {/* Nav Links */}
        <nav style={{ flex: 1, padding: '16px 8px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navItems.map(({ path, icon: Icon, label }) => (
            <NavLink
              key={path}
              to={path}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 12,
                padding: sidebarOpen ? '10px 14px' : '10px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem', fontWeight: isActive ? 600 : 500,
                color: isActive ? 'white' : 'var(--color-text-secondary)',
                background: isActive
                  ? 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-light) 100%)'
                  : 'transparent',
                transition: 'all var(--transition-fast)',
                justifyContent: sidebarOpen ? 'flex-start' : 'center',
                textDecoration: 'none',
                boxShadow: isActive ? '0 2px 8px rgba(30, 58, 95, 0.25)' : 'none',
              })}
            >
              <Icon size={20} style={{ flexShrink: 0 }} />
              {sidebarOpen && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div style={{ padding: '16px 8px', borderTop: '1px solid var(--color-border)' }}>
          <button
            onClick={toggleTheme}
            style={{
              display: 'flex', alignItems: 'center', gap: 12, width: '100%',
              padding: sidebarOpen ? '10px 14px' : '10px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem', fontWeight: 500,
              color: 'var(--color-text-secondary)',
              justifyContent: sidebarOpen ? 'flex-start' : 'center',
              transition: 'all var(--transition-fast)',
            }}
            onMouseEnter={e => e.target.style.background = 'var(--color-surface-hover)'}
            onMouseLeave={e => e.target.style.background = 'transparent'}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            {sidebarOpen && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
          <button
            onClick={logout}
            style={{
              display: 'flex', alignItems: 'center', gap: 12, width: '100%',
              padding: sidebarOpen ? '10px 14px' : '10px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem', fontWeight: 500,
              color: 'var(--color-danger)',
              justifyContent: sidebarOpen ? 'flex-start' : 'center',
              transition: 'all var(--transition-fast)',
            }}
            onMouseEnter={e => e.target.style.background = 'var(--color-surface-hover)'}
            onMouseLeave={e => e.target.style.background = 'transparent'}
          >
            <LogOut size={20} />
            {sidebarOpen && <span>Logout</span>}
          </button>

          {/* Collapse button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{
              display: 'flex', alignItems: 'center', gap: 12, width: '100%',
              padding: sidebarOpen ? '10px 14px' : '10px',
              borderRadius: 'var(--radius-md)', marginTop: 4,
              fontSize: '0.875rem', fontWeight: 500,
              color: 'var(--color-text-tertiary)',
              justifyContent: sidebarOpen ? 'flex-start' : 'center',
              transition: 'all var(--transition-fast)',
            }}
          >
            <ChevronLeft size={20} style={{
              transform: sidebarOpen ? 'rotate(0deg)' : 'rotate(180deg)',
              transition: 'transform var(--transition-fast)'
            }} />
            {sidebarOpen && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div style={{
        flex: 1,
        marginLeft: sidebarOpen ? 'var(--sidebar-width)' : 'var(--sidebar-collapsed-width)',
        transition: 'margin-left var(--transition-base)',
        display: 'flex', flexDirection: 'column', minHeight: '100vh',
      }}>
        {/* Top Bar */}
        <header style={{
          height: 72, padding: '0 32px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
          position: 'sticky', top: 0, zIndex: 30,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{ display: 'none' }}
              className="mobile-menu-btn"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h2 style={{
              fontSize: '1.25rem', fontWeight: 700, fontFamily: 'var(--font-display)',
              color: 'var(--color-text)'
            }}>
              {getPageTitle()}
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* User Info */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '6px 12px', borderRadius: 'var(--radius-full)',
              background: 'var(--color-surface-hover)',
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontSize: '0.75rem', fontWeight: 700,
              }}>
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text)' }}>
                {user?.name || 'User'}
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main style={{ flex: 1, padding: 32, overflow: 'auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
