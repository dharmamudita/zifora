import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  Coins,
  Landmark,
  HeartHandshake,
  MapPin,
  FileText,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  LogOut,
} from 'lucide-react';
import { getCurrentUser, logout, UserProfile } from '../../services/authStore';
import { ZiforaLogo } from '../common/ZiforaLogo';
import { GeometricBackdrop } from '../common/GeometricBackdrop';

const NAV_LINKS = [
  { name: 'Beranda', mobileLabel: 'Beranda', path: '/', icon: Compass },
  { name: 'Zakat', mobileLabel: 'Zakat', path: '/zakat', icon: Coins },
  { name: 'Wakaf', mobileLabel: 'Wakaf', path: '/wakaf', icon: Landmark },
  { name: 'Infak', mobileLabel: 'Infak', path: '/infak-sedekah', icon: HeartHandshake },
  { name: 'Peta GIS', mobileLabel: 'Peta', path: '/peta', icon: MapPin },
  { name: 'Transparansi', mobileLabel: 'Laporan', path: '/transparansi', icon: FileText },
];

interface PillGeometry {
  left: number;
  width: number;
}

export const Navbar: React.FC = () => {
  const [accountDropdownPath, setAccountDropdownPath] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(getCurrentUser());
  const [isScrolled, setIsScrolled] = useState(false);
  const [spotlightVisible, setSpotlightVisible] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [activePill, setActivePill] = useState<PillGeometry | null>(null);
  const [hoverPill, setHoverPill] = useState<PillGeometry | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const desktopCapsuleRef = useRef<HTMLDivElement>(null);
  const desktopNavRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const location = useLocation();
  const navigate = useNavigate();

  const accountDropdownOpen = accountDropdownPath === location.pathname;
  const isCheckoutPage = location.pathname === '/checkout';

  const activeIdx = NAV_LINKS.findIndex((link) =>
    link.path === '/' ? location.pathname === '/' : location.pathname.startsWith(link.path)
  );

  const readPillGeometry = useCallback((idx: number): PillGeometry | null => {
    const el = linkRefs.current[idx];
    if (!el || el.offsetWidth === 0) return null;
    return { left: el.offsetLeft, width: el.offsetWidth };
  }, []);

  // Keep desktop sliding white active pill synced smoothly with route & font/resize metrics
  useLayoutEffect(() => {
    const updateActive = () => {
      if (activeIdx < 0) {
        setActivePill(null);
        return;
      }
      setActivePill(readPillGeometry(activeIdx));
    };

    updateActive();
    const navEl = desktopNavRef.current;
    if (!navEl) return;

    const ro = new ResizeObserver(() => {
      updateActive();
    });
    ro.observe(navEl);

    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(updateActive);
    }

    return () => ro.disconnect();
  }, [activeIdx, readPillGeometry]);

  // Listen for auth updates & subtle scroll morph
  useEffect(() => {
    const handleAuthChange = () => setCurrentUser(getCurrentUser());
    const handleScroll = () => setIsScrolled(window.scrollY > 24);

    handleScroll();
    window.addEventListener('zifora_auth_change', handleAuthChange);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('zifora_auth_change', handleAuthChange);
      window.removeEventListener('scroll', handleScroll);
    };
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
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleCapsuleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const box = desktopCapsuleRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    box.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    box.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    if (!spotlightVisible) setSpotlightVisible(true);
  };

  const handleCapsuleMouseLeave = () => {
    setSpotlightVisible(false);
    setHoveredIdx(null);
  };

  const handleNavHover = (idx: number) => {
    setHoveredIdx(idx);
    const geom = readPillGeometry(idx);
    if (geom) setHoverPill(geom);
  };

  const handleLogout = () => {
    logout();
    setAccountDropdownPath(null);
    navigate('/');
  };

  return (
    <>
      {/* DESKTOP / LAPTOP TOP NAVBAR */}
      <header className="no-print hidden lg:block fixed top-4 inset-x-0 z-50 px-6 pointer-events-none">
        <div
          className={`max-w-6xl mx-auto pointer-events-auto transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isScrolled ? 'scale-[0.985]' : 'scale-100'
          }`}
        >
          <div
            ref={desktopCapsuleRef}
            onMouseMove={handleCapsuleMouseMove}
            onMouseEnter={() => setSpotlightVisible(true)}
            onMouseLeave={handleCapsuleMouseLeave}
            className={`relative rounded-full px-5 py-2 transition-all duration-300 border backdrop-blur-xl ${
              isScrolled
                ? 'border-[#D2E3FF]/40 shadow-2xl shadow-[#0D1B44]/35'
                : 'border-[#D2E3FF]/30 shadow-lg shadow-[#13265E]/25'
            }`}
            style={{ backgroundColor: 'rgba(19, 38, 94, 0.94)' }}
          >
            {/* Geometric Chevron Wings + Dot Matrix Ornament */}
            <GeometricBackdrop variant="navbar" />

            {/* Cursor-Tracking Glass Spotlight & Top Specular Rim */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 rounded-full nav-cursor-glow transition-opacity duration-300 ${
                spotlightVisible ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 inset-x-8 h-[1.5px] rounded-full nav-top-sheen transition-opacity duration-300 ${
                spotlightVisible ? 'opacity-100' : 'opacity-0'
              }`}
            />

            <div className="relative z-10 flex items-center justify-between gap-3">
              {/* Official ZIFORA Brand Emblem */}
              <Link to="/" className="flex items-center space-x-2.5 group flex-shrink-0">
                <ZiforaLogo
                  variant="dark"
                  className="w-9 h-9 flex-shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:-rotate-6"
                />
                <span className="text-lg font-extrabold tracking-tight text-white font-display transition-colors duration-200 group-hover:text-[#E8F0FC]">
                  ZIFORA
                </span>
              </Link>

              {/* Desktop Center Navigation with Spring Sliding Pill + Cursor Ghost Pill */}
              <nav
                ref={desktopNavRef}
                aria-label="Navigasi utama"
                onMouseLeave={() => setHoveredIdx(null)}
                className="relative flex items-center space-x-1 p-1 rounded-full bg-[#1F3A8B]/75 border border-white/15 backdrop-blur-sm"
              >
                {/* Cursor-Following Frosted Glass Hover Pill */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-white/15 border border-white/25 backdrop-blur-md transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    hoveredIdx !== null && hoveredIdx !== activeIdx && hoverPill
                      ? 'opacity-100'
                      : 'opacity-0'
                  }`}
                  style={{
                    width: hoverPill?.width ?? 0,
                    transform: `translateX(${hoverPill?.left ?? 0}px)`,
                  }}
                />

                {/* Active Route Spring Capsule */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-white shadow-[0_6px_18px_-4px_rgba(255,255,255,0.45)] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    activePill ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{
                    width: activePill?.width ?? 0,
                    transform: `translateX(${activePill?.left ?? 0}px)`,
                  }}
                />

                {NAV_LINKS.map((link, idx) => {
                  const Icon = link.icon;
                  const active = idx === activeIdx;
                  const isHovered = hoveredIdx === idx;
                  return (
                    <Link
                      key={link.path}
                      ref={(el) => {
                        linkRefs.current[idx] = el;
                      }}
                      to={link.path}
                      onMouseEnter={() => handleNavHover(idx)}
                      onFocus={() => handleNavHover(idx)}
                      className={`group/nav relative z-10 flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors duration-200 ${
                        active
                          ? 'text-[#13265E]'
                          : isHovered
                            ? 'text-white'
                            : 'text-[#DCE7F9] hover:text-white'
                      }`}
                    >
                      <Icon
                        className={`w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/nav:-translate-y-0.5 group-hover/nav:scale-110 ${
                          active
                            ? 'text-[#1F3A8B]'
                            : isHovered
                              ? 'text-white'
                              : 'text-[#A8C3EE]'
                        }`}
                      />
                      <span>{link.name}</span>
                    </Link>
                  );
                })}
              </nav>

              {/* Right Action (Public CTA; Admin Dropdown ONLY when Admin is authenticated) */}
              <div className="flex items-center space-x-2 flex-shrink-0">
                {!isCheckoutPage && (
                  <Link
                    to="/zakat"
                    className="btn-specular group/cta relative overflow-hidden inline-flex items-center space-x-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-white text-[#13265E] hover:bg-[#E8F0FC] shadow-sm hover:shadow-[0_6px_18px_-3px_rgba(210,227,255,0.45)] active:scale-95 transition-all duration-200"
                  >
                    <span>Donasi</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#1F3A8B] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:translate-x-1" />
                  </Link>
                )}

                {currentUser && currentUser.role === 'admin' && (
                  <div className="relative" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() =>
                        setAccountDropdownPath((prev) =>
                          prev === location.pathname ? null : location.pathname
                        )
                      }
                      aria-expanded={accountDropdownOpen}
                      className="flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#2749A3] text-white border border-[#D2E3FF]/45 hover:brightness-110 active:scale-95 transition-all"
                    >
                      <div className="w-5 h-5 rounded-full bg-[#13265E] flex items-center justify-center text-white border border-[#D2E3FF]/40 flex-shrink-0">
                        <ShieldCheck className="w-3 h-3 text-[#D2E3FF]" />
                      </div>
                      <span className="text-[11px] font-bold text-white">Admin</span>
                      <ChevronDown
                        className={`w-3 h-3 text-[#B5C9EC] transition-transform duration-200 ${
                          accountDropdownOpen ? 'rotate-180' : 'rotate-0'
                        }`}
                      />
                    </button>

                    {accountDropdownOpen && (
                      <div
                        className="absolute right-0 mt-3 w-64 border border-[#3B5FA8] shadow-2xl rounded-2xl p-4 text-white space-y-3 z-50 animate-fadeIn backdrop-blur-2xl"
                        style={{ backgroundColor: '#13265E' }}
                      >
                        <div className="flex items-center space-x-3 pb-3 border-b border-white/15">
                          <div className="w-9 h-9 rounded-full bg-[#2749A3] flex items-center justify-center text-white border border-[#D2E3FF]/35 font-bold flex-shrink-0 text-xs">
                            A
                          </div>
                          <div className="flex-1 overflow-hidden">
                            <h4 className="text-xs font-bold text-white truncate">{currentUser.name}</h4>
                            <p className="text-[11px] text-[#B5C9EC] truncate">{currentUser.email}</p>
                          </div>
                        </div>

                        <Link
                          to="/admin"
                          onClick={() => setAccountDropdownPath(null)}
                          className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#2749A3] hover:bg-[#3B5FA8] transition text-white text-xs font-semibold"
                        >
                          <span className="flex items-center space-x-2">
                            <ShieldCheck className="w-4 h-4 text-[#D2E3FF]" />
                            <span>Dashboard Admin</span>
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center space-x-2 px-3 py-2 rounded-xl text-rose-200 hover:bg-rose-950/50 border border-rose-400/30 text-left text-xs transition"
                        >
                          <LogOut className="w-3.5 h-3.5 text-rose-300" />
                          <span>Keluar</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE BOTTOM APP NAVIGATION BAR (App-Style Sliding Spring Dock, iPhone Safe-Area) */}
      <nav
        aria-label="Navigasi aplikasi mobile"
        className="no-print lg:hidden fixed inset-x-3 z-50 pointer-events-none"
        style={{
          bottom: 'max(0.75rem, calc(env(safe-area-inset-bottom, 0px) + 0.35rem))',
          transform: 'translate3d(0, 0, 0)',
        }}
      >
        <div
          className="relative max-w-lg mx-auto rounded-2xl p-1.5 border border-[#D2E3FF]/30 shadow-2xl shadow-[#0D1B44]/40 backdrop-blur-xl pointer-events-auto"
          style={{ backgroundColor: 'rgba(19, 38, 94, 0.96)' }}
        >
          <GeometricBackdrop variant="navbar" />

          <div className="relative z-10 grid grid-cols-6 gap-0">
            {/* Fluid Sliding Active Pill across 6 App Tabs */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 left-0 w-1/6 p-0.5 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                activeIdx >= 0 ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                transform: `translateX(${Math.max(activeIdx, 0) * 100}%)`,
              }}
            >
              <div className="w-full h-full rounded-xl bg-white shadow-[0_4px_14px_rgba(255,255,255,0.28)]" />
            </div>

            {NAV_LINKS.map((link, idx) => {
              const Icon = link.icon;
              const active = idx === activeIdx;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative z-10 flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all duration-200 active:scale-95 ${
                    active ? 'text-[#13265E]' : 'text-[#DCE7F9] hover:text-white'
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] mb-0.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      active ? 'text-[#1F3A8B] -translate-y-0.5 scale-110' : 'text-[#A8C3EE]'
                    }`}
                  />
                  <span className="text-[10px] font-semibold leading-tight tracking-tight truncate max-w-full">
                    {link.mobileLabel}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
};
