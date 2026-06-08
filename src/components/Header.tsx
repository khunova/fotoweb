import React, { useState } from 'react';
import { Sun, Moon, Menu, X, ShieldAlert, LogOut } from 'lucide-react';
import { isAuthenticated, logout } from '../services/authService';

interface HeaderProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  setCurrentPage,
  darkMode,
  setDarkMode,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isAdminLoggedIn = isAuthenticated();

  const handleNavClick = (page: string) => {
    window.location.hash = page;
    setCurrentPage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    logout();
    handleNavClick('home');
  };

  const navItems = [
    { id: 'home', label: 'Úvod' },
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'services', label: 'Služby & Ceník' },
    { id: 'booking', label: 'Rezervace' },
    { id: 'about', label: 'O mně' },
    { id: 'contact', label: 'Kontakt' },
  ];

  return (
    <header className="navbar">
      <div className="container">
        {/* Logo */}
        <a href="#home" className="logo" onClick={() => handleNavClick('home')}>
          LUCIE<span>KHUNOVÁ</span>
        </a>

        {/* Desktop Nav Links */}
        <nav className={`nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`nav-link ${currentPage === item.id ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(item.id);
              }}
            >
              {item.label}
            </a>
          ))}
          {/* Admin link inside mobile nav */}
          {mobileMenuOpen && (
            <a
              href="#admin"
              className={`nav-link ${currentPage === 'admin' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('admin');
              }}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <ShieldAlert size={16} /> Administrace
            </a>
          )}
        </nav>

        {/* Actions (Theme toggle, Admin panel, Hamburger) */}
        <div className="nav-actions">
          {/* Dark Mode Toggle */}
          <button
            className="theme-toggle-btn"
            onClick={() => setDarkMode(!darkMode)}
            title={darkMode ? 'Přepnout do světlého režimu' : 'Přepnout do tmavého režimu'}
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Admin shortcut */}
          {isAdminLoggedIn ? (
            <button
              className="admin-btn active"
              onClick={handleLogout}
              title="Odhlásit se z administrace"
              aria-label="Logout from admin"
            >
              <LogOut size={18} />
            </button>
          ) : (
            <button
              className={`admin-btn ${currentPage === 'admin' ? 'active' : ''}`}
              onClick={() => handleNavClick('admin')}
              title="Vstup do administrace"
              aria-label="Admin panel"
            >
              <ShieldAlert size={18} />
            </button>
          )}

          {/* Hamburger Menu Toggle */}
          <button
            className="menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </header>
  );
};
