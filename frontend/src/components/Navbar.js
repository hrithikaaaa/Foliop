import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { to: '/books', label: 'Browse Books' },
    { to: '/books/add', label: 'List a Book' },
    { to: '/transactions', label: 'My Rentals' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-cream-50/90 backdrop-blur-md border-b border-cream-200">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/books" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-ink-900 rounded-lg flex items-center justify-center">
              <svg className="w-4.5 h-4.5 text-amber-400" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <span className="font-display font-semibold text-xl text-ink-900 group-hover:text-amber-600 transition-colors">
              Folio
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`px-4 py-2 rounded-lg text-sm font-medium font-body transition-all duration-150 ${
                  isActive(to)
                    ? 'bg-ink-900 text-cream-50'
                    : 'text-ink-600 hover:bg-cream-200 hover:text-ink-900'
                }`}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* User + Logout */}
          <div className="hidden md:flex items-center gap-3">
            <div className="text-sm text-ink-500 font-body">
              <span className="text-ink-800 font-medium">{user?.name || user?.email || 'Reader'}</span>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm font-medium font-body text-ink-500 hover:text-rust-500 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-50"
            >
              Sign out
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-lg text-ink-600 hover:bg-cream-200"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 pt-2 border-t border-cream-200 mt-2 animate-fade-in">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
                className={`block px-4 py-2.5 rounded-lg text-sm font-medium font-body mb-1 transition-all ${
                  isActive(to)
                    ? 'bg-ink-900 text-cream-50'
                    : 'text-ink-700 hover:bg-cream-200'
                }`}
              >
                {label}
              </Link>
            ))}
            <div className="mt-3 pt-3 border-t border-cream-200 flex items-center justify-between px-4">
              <span className="text-sm text-ink-600 font-body">{user?.email}</span>
              <button onClick={handleLogout} className="text-sm text-rust-500 font-medium font-body">
                Sign out
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
