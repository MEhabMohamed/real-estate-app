import React, { useState } from 'react';
import { Building2, Menu, X, LogOut, Sun, Moon } from 'lucide-react';
import type { SiteInfo } from '../types/realEstateTypes';

interface HeaderProps {
  siteInfo: SiteInfo;
  currentPath: string;
  onNavigate: (path: string, hash?: string) => void;
  isAdmin: boolean;
  logout: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  siteInfo,
  currentPath,
  onNavigate,
  isAdmin,
  logout,
  theme,
  onToggleTheme
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Available Units', href: '#units' },
    { label: 'Videos', href: '#videos' },
    { label: 'About Agent', href: '#agent' },
    { label: 'Developer Benefits', href: '#developer' },
    { label: 'Contact', href: '#contact' }
  ];

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    onNavigate('/', href);
  };

  const isHome = currentPath === '/' || currentPath === '/home';
  const isAdminPage = currentPath === '/admin';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 py-4 border-b border-white/8 rounded-none glass-panel">
      <div className="max-w-[1280px] mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate('/')}>
          <Building2 size={28} className="text-[#10b981]" />
          <span 
            className="text-2xl font-extrabold tracking-widest bg-clip-text text-transparent"
            style={{
              backgroundImage: `linear-gradient(to right, ${siteInfo.logoGradientStart || (theme === 'light' ? 'var(--accent-primary)' : '#ffffff')}, ${siteInfo.logoGradientEnd || (theme === 'light' ? 'var(--accent-gold)' : '#94a3b8')})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {siteInfo.logoText}
          </span>
        </div>

        {/* Desktop Navigation */}
        {isHome && (
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className="text-sm font-medium text-slate-400 no-underline transition-colors hover:text-white outline-none"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-3">
          <button
            onClick={onToggleTheme}
            className="p-2.5 rounded-xl border border-white/8 hover:bg-white/5 transition-colors cursor-pointer text-[#f8fafc] flex items-center justify-center theme-toggle-btn"
            aria-label="Toggle Theme"
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {isAdminPage ? (
            <div className="flex items-center gap-3">
              <button
                onClick={() => onNavigate('/')}
                className="py-2 px-4 text-sm btn btn-secondary cursor-pointer"
              >
                View Website
              </button>
              {isAdmin && (
                <button
                  onClick={logout}
                  className="py-2 px-4 text-sm flex items-center gap-1.5 btn btn-danger cursor-pointer"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              )}
            </div>
          ) : (
            isHome && (
              <button
                className="block md:hidden bg-transparent border-none text-[#f8fafc] cursor-pointer"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            )
          )}
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {isHome && mobileMenuOpen && (
        <div className="absolute top-full left-0 right-0 flex flex-col p-6 gap-4 border-b border-white/8 rounded-none glass-panel">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(link.href);
              }}
              className="text-[#f8fafc] no-underline text-base font-medium py-2 border-b border-white/5"
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
};
