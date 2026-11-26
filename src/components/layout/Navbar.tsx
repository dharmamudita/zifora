import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  Coins,
  Landmark,
  HeartHandshake,
  MapPin,
  FileText,
  Menu,
  X,
  UserCircle,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  LogOut,
  LogIn,
} from 'lucide-react';
import { getCurrentUser, logout, UserProfile } from '../../services/authStore';

export const Navbar: React.FC = () => {
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const [accountDropdownPath, setAccountDropdownPath] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(getCurrentUser());
  const dropdownRef = useRef<HTMLDivElement>(null);

  const location = useLocation();
  const navigate = useNavigate();

  const mobileMenuOpen = mobileMenuPath === location.pathname;
  const accountDropdownOpen = accountDropdownPath === location.pathname;

  const isLoginPage = location.pathname === '/login';
  const isCheckoutPage = location.pathname === '/checkout';

  useEffect(() => {
    const handleAuthChange = () => {
      setCurrentUser(getCurrentUser());
    };
    window.addEventListener('zifora_auth_change', handleAuthChange);
    return () => window.removeEventListener('zifora_auth_change', handleAuthChange);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setAccountDropdownPath(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAccountDropdownPath(null);
        setMobileMenuPath(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const navLinks = [
    { name: 'Beranda', path: '/', icon: Compass },
    { name: 'Zakat', path: '/zakat', icon: Coins },
    { name: 'Wakaf', path: '/wakaf', icon: Landmark },
    { name: 'Infak', path: '/infak-sedekah', icon: HeartHandshake },
    { name: 'Peta GIS', path: '/peta', icon: MapPin },
    { name: 'Transparansi', path: '/transparansi', icon: FileText },
  ];

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const handleLogout = () => {
    logout();
    setAccountDropdownPath(null);
    navigate('/login');
  };

  return (
    <header className="no-print fixed top-3 sm:top-4 inset-x-0 z-50 px-4 sm:px-6 pointer-events-none">
      <div className="max-w-6xl mx-auto pointer-events-auto">
        <div
          className="relative rounded-full px-4 sm:px-5 py-2 transition-all duration-300 border border-[#D4AF37]/25 shadow-xl shadow-[#092820]/20 backdrop-blur-xl"
          style={{ backgroundColor: 'rgba(9, 40, 32, 0.94)' }}
        >
          <div className="flex items-center justify-between gap-3">
            {/* Brand Lockup */}
            <Link to="/" className="flex items-center space-x-2.5 group flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#1B5E4B] to-[#D4AF37] p-[1.5px] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <div className="w-full h-full bg-[#092820] rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-[#D4AF37] font-serif">Z</span>
                </div>
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  ZIFORA
                </span>
                <span className="text-[9px] text-[#D4AF37]/90 tracking-[0.14em] font-semibold uppercase mt-0.5">
                  ZISWAF Platform
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav
              aria-label="Navigasi utama"
              className="hidden lg:flex items-center space-x-1 p-1 rounded-full bg-[#0F3E32]/85 border border-white/10"
            >
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                      active
                        ? 'bg-[#1B5E4B] text-white shadow-sm border border-[#2D7D67]'
                        : 'text-[#CDE1D9] hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#D4AF37]' : 'text-[#87B7A5]'}`} />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Right Actions */}
            <div className="hidden sm:flex items-center space-x-2 flex-shrink-0">
              {!isCheckoutPage && (
                <Link
                  to="/zakat"
                  className="inline-flex items-center space-x-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#092820] hover:brightness-105 shadow-sm transition-all"
                >
                  <span>Donasi</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}

              {currentUser ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() =>
                      setAccountDropdownPath((prev) =>
                        prev === location.pathname ? null : location.pathname
                      )
                    }
                    aria-expanded={accountDropdownOpen}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      currentUser.role === 'admin'
                        ? 'bg-[#1B5E4B] text-[#FAF5E8] border-[#D4AF37]/60 hover:brightness-110'
                        : 'bg-[#0F3E32] text-[#E8F3EE] border-white/15 hover:border-[#D4AF37]/50'
                    }`}
                  >
                    <div className="w-5 h-5 rounded-full bg-[#092820] flex items-center justify-center text-white border border-[#D4AF37]/40 flex-shrink-0">
                      {currentUser.role === 'admin' ? (
                        <ShieldCheck className="w-3 h-3 text-[#D4AF37]" />
                      ) : (
                        <UserCircle className="w-3 h-3 text-[#E8F3EE]" />
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-white max-w-[92px] truncate">
                      {currentUser.name.split(' ')[0]}
                    </span>
                    <ChevronDown className="w-3 h-3 text-[#A3C9BC]" />
                  </button>

                  {accountDropdownOpen && (
                    <div
                      className="absolute right-0 mt-3 w-72 border border-[#1B5E4B] shadow-2xl rounded-2xl p-4 text-white space-y-3 z-50 animate-fadeIn backdrop-blur-2xl"
                      style={{ backgroundColor: '#092820' }}
                    >
                      <div className="flex items-center space-x-3 pb-3 border-b border-[#1B5E4B]/60">
                        <div className="w-9 h-9 rounded-full bg-[#1B5E4B] flex items-center justify-center text-[#D4AF37] border border-[#D4AF37]/30 font-bold flex-shrink-0 text-xs">
                          {currentUser.role === 'admin' ? 'A' : 'M'}
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <h4 className="text-xs font-bold text-white truncate">{currentUser.name}</h4>
                          <p className="text-[11px] text-[#A3C9BC] truncate">{currentUser.email}</p>
                          <span className="inline-block mt-1 text-[9px] font-bold uppercase px-2 py-0.5 rounded bg-[#1B5E4B] text-[#D4AF37]">
                            {currentUser.role === 'admin' ? 'Pengelola / Admin' : 'Portal Muzaki'}
                          </span>
                        </div>
                      </div>

                      <Link
                        to="/portal"
                        onClick={() => setAccountDropdownPath(null)}
                        className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#1B5E4B] hover:bg-[#2D7D67] transition text-white text-xs font-semibold"
                      >
                        <span className="flex items-center space-x-2">
                          <UserCircle className="w-4 h-4 text-[#D4AF37]" />
                          <span>Buka Portal {currentUser.role === 'admin' ? 'Admin' : 'Muzaki'}</span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>

                      <div className="pt-2 border-t border-[#1B5E4B]/50">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-rose-300 hover:bg-rose-950/50 border border-rose-900/50 text-left text-xs transition"
                        >
                          <span className="flex items-center space-x-2">
                            <LogOut className="w-3.5 h-3.5 text-rose-400" />
                            <span>Keluar Sesi</span>
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                !isLoginPage && (
                  <Link
                    to="/login"
                    className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#0F3E32] text-[#E8F3EE] hover:bg-[#1B5E4B] border border-white/15 transition-all"
                  >
                    <LogIn className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Masuk</span>
                  </Link>
                )
              )}
            </div>

            {/* Mobile Controls */}
            <div className="flex sm:hidden items-center space-x-2">
              {!isLoginPage && (
                <Link
                  to={currentUser ? '/portal' : '/login'}
                  className="p-1.5 rounded-full bg-[#1B5E4B] text-white"
                  aria-label={currentUser ? 'Portal Akun' : 'Masuk'}
                >
                  {currentUser ? (
                    <UserCircle className="w-5 h-5 text-[#D4AF37]" />
                  ) : (
                    <LogIn className="w-5 h-5 text-[#D4AF37]" />
                  )}
                </Link>
              )}
              <button
                type="button"
                onClick={() =>
                  setMobileMenuPath((prev) =>
                    prev === location.pathname ? null : location.pathname
                  )
                }
                className="p-1.5 rounded-full bg-[#1B5E4B] text-white hover:bg-[#2D7D67]"
                aria-label={mobileMenuOpen ? 'Tutup Menu' : 'Buka Menu'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className="sm:hidden mt-2 border border-[#1B5E4B] rounded-3xl p-4 shadow-2xl space-y-2 animate-fadeIn text-white backdrop-blur-2xl"
            style={{ backgroundColor: 'rgba(9, 40, 32, 0.98)' }}
          >
            {currentUser ? (
              <div className="flex items-center justify-between px-2 pb-2 border-b border-[#1B5E4B]/50">
                <span className="text-xs text-[#A3C9BC] truncate pr-2">
                  Akun: <strong className="text-white">{currentUser.name}</strong>
                </span>
                <span className="text-[10px] uppercase font-bold text-[#D4AF37] bg-[#1B5E4B] px-2 py-0.5 rounded-full">
                  {currentUser.role}
                </span>
              </div>
            ) : (
              !isLoginPage && (
                <div className="pb-2 border-b border-[#1B5E4B]/50">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuPath(null)}
                    className="w-full py-2 px-3 rounded-xl bg-[#1B5E4B] text-white text-xs font-bold flex items-center justify-center space-x-2"
                  >
                    <LogIn className="w-4 h-4 text-[#D4AF37]" />
                    <span>Masuk Portal ZIFORA</span>
                  </Link>
                </div>
              )
            )}

            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuPath(null)}
                  className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                    active ? 'bg-[#1B5E4B] text-white' : 'text-[#CDE1D9] hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-[#D4AF37]' : 'text-[#87B7A5]'}`} />
                  <span>{link.name}</span>
                </Link>
              );
            })}

            {currentUser && (
              <div className="pt-2 border-t border-[#1B5E4B]/60 space-y-2">
                <Link
                  to="/portal"
                  onClick={() => setMobileMenuPath(null)}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#1B5E4B] text-xs font-bold text-white"
                >
                  <span>Buka Portal ({currentUser.role})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    handleLogout();
                    setMobileMenuPath(null);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-rose-300 bg-rose-950/40 border border-rose-900/60"
                >
                  <span>Keluar Sesi</span>
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
