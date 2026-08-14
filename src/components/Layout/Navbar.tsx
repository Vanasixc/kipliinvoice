import { NavLink } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import {
  FileText,
  FilePlus,
  Settings,
  Sun,
  Moon,
  Menu,
  X,
  Users,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { isSuperAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/', icon: <FilePlus size={18} />, label: 'Buat Invoice' },
    { to: '/history', icon: <FileText size={18} />, label: 'Riwayat' },
    { to: '/settings', icon: <Settings size={18} />, label: 'Settings' },
  ];

  if (isSuperAdmin) {
    navLinks.push({ to: '/manage-account', icon: <Users size={18} />, label: 'Manage Account' });
  }

  return (
    <nav
      className="no-print sticky top-0 z-50 border-b backdrop-blur-xl"
      style={{
        backgroundColor: theme === 'dark' ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.85)',
        borderColor: 'var(--border-color)',
      }}
    >
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 40px' }}>
        <div className="flex h-16 items-center justify-between">
          {/* Logo / Brand */}
          <NavLink to="/" className="flex items-center gap-3 group">
            <img 
              src="/logo.png" 
              alt="Logo" 
              className="h-9 w-9 object-contain"
            />
            <span
              className="text-lg font-bold hidden sm:block"
              style={{ color: 'var(--text-primary)' }}
            >
              KIPLI Official
            </span>
          </NavLink>

          {/* Desktop Nav Links */}
          <div className="desktop-only" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive ? 'nav-active' : 'nav-inactive'
                  }`
                }
                style={({ isActive }) => ({
                  backgroundColor: isActive
                    ? 'rgba(99, 102, 241, 0.12)'
                    : 'transparent',
                  color: isActive ? 'var(--color-primary)' : 'var(--text-secondary)',
                })}
              >
                {link.icon}
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="btn-icon"
              aria-label="Toggle dark mode"
              title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              onClick={logout}
              className="btn-icon"
              aria-label="Logout"
              title="Keluar"
              style={{ color: 'var(--color-danger)' }}
            >
              <LogOut size={18} />
            </button>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="btn-icon mobile-only"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="md:hidden pb-4 animate-fadeIn">
            <div className="flex flex-col gap-1 pt-2">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all"
                  style={({ isActive }) => ({
                    backgroundColor: isActive
                      ? 'rgba(99, 102, 241, 0.12)'
                      : 'transparent',
                    color: isActive ? 'var(--color-primary)' : 'var(--text-secondary)',
                  })}
                >
                  {link.icon}
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
