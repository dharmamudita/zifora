import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone, ChevronRight } from 'lucide-react';
import { CURRENT_YEAR } from '../../utils/format';
import { ZiforaLogo } from '../common/ZiforaLogo';
import { GeometricBackdrop } from '../common/GeometricBackdrop';

const LAYANAN_LINKS = [
  { label: 'Kalkulator & Zakat', to: '/zakat' },
  { label: 'Wakaf Aset Produktif', to: '/wakaf' },
  { label: 'Infak & Sedekah', to: '/infak-sedekah' },
  { label: 'Peta Sebaran GIS', to: '/peta' },
];

const AKUNTABILITAS_LINKS = [
  { label: 'Laporan & Lacak Invoice', to: '/transparansi' },
  { label: 'Berita Acara Lapangan', to: '/transparansi' },
  { label: 'Audit Aset Wakaf', to: '/wakaf' },
];

interface FooterLinkItemProps {
  label: string;
  to: string;
}

const FooterLinkItem: React.FC<FooterLinkItemProps> = ({ label, to }) => (
  <li>
    <Link
      to={to}
      className="group relative inline-flex items-center space-x-1 py-1 text-xs sm:text-sm text-[#C7D8F5] hover:text-white transition-all duration-200 ease-out"
    >
      <ChevronRight className="w-3.5 h-3.5 text-[#7CA2E8] opacity-0 -ml-3.5 group-hover:opacity-100 group-hover:ml-0 transition-all duration-200 flex-shrink-0" />
      <span className="relative">
        <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="absolute left-0 -bottom-0.5 h-[1.5px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#D2E3FF] to-[#5C8AE0] transition-transform duration-300 ease-out group-hover:scale-x-100"
        />
      </span>
    </Link>
  </li>
);

export const Footer: React.FC = () => {
  const footerRef = useRef<HTMLElement>(null);
  const [spotlightVisible, setSpotlightVisible] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = footerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    if (!spotlightVisible) setSpotlightVisible(true);
  };

  return (
    <footer
      ref={footerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setSpotlightVisible(true)}
      onMouseLeave={() => setSpotlightVisible(false)}
      className="no-print relative overflow-hidden z-10 bg-gradient-to-b from-[#13265E] to-[#0D1B44] text-[#B5C9EC] border-t border-[#2749A3]/50 pt-9 sm:pt-14 pb-[calc(7rem+env(safe-area-inset-bottom,0px))] lg:pb-9"
    >
      <GeometricBackdrop variant="footer" />

      {/* Interactive Cursor Glow following pointer across footer */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 nav-cursor-glow ${
          spotlightVisible ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-[1.5px] transition-opacity duration-300 nav-top-sheen ${
          spotlightVisible ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-5 gap-y-7 lg:gap-10 pb-8 lg:pb-10 border-b border-white/15">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-4 space-y-2.5 sm:space-y-3.5">
            <Link to="/" className="group inline-flex items-center space-x-2.5">
              <ZiforaLogo
                variant="dark"
                className="w-9 h-9 sm:w-11 sm:h-11 flex-shrink-0 transition-transform duration-300 group-hover:scale-105"
              />
              <span className="text-lg sm:text-xl font-extrabold text-white tracking-tight font-display transition-colors group-hover:text-[#D2E3FF]">
                ZIFORA
              </span>
            </Link>

            <p className="text-xs sm:text-sm text-[#DCE7F9]/85 leading-relaxed max-w-sm">
              Platform manajemen Zakat, Infak, Sedekah, dan Wakaf produktif dengan pelaporan terbuka dan pemetaan distribusi geospasial.
            </p>
          </div>

          {/* Layanan (Left column on mobile) */}
          <div className="col-span-1 lg:col-span-3">
            <h3 className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-white mb-2.5 sm:mb-4">
              Layanan
            </h3>
            <ul className="space-y-1.5 sm:space-y-2">
              {LAYANAN_LINKS.map((item) => (
                <FooterLinkItem key={item.label} label={item.label} to={item.to} />
              ))}
            </ul>
          </div>

          {/* Akuntabilitas (Right column on mobile, kiri-kanan with Layanan) */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-white mb-2.5 sm:mb-4">
              Akuntabilitas
            </h3>
            <ul className="space-y-1.5 sm:space-y-2">
              {AKUNTABILITAS_LINKS.map((item) => (
                <FooterLinkItem key={item.label} label={item.label} to={item.to} />
              ))}
            </ul>
          </div>

          {/* Kontak Resmi */}
          <div className="col-span-2 lg:col-span-3 space-y-2.5">
            <h3 className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-white mb-2.5 sm:mb-4">
              Kontak Resmi
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 sm:gap-2.5">
              <div className="sm:col-span-2 lg:col-span-1 group flex items-start space-x-2.5 text-xs text-[#C7D8F5] hover:text-white transition-colors">
                <MapPin className="w-4 h-4 text-[#8FAEE2] group-hover:text-[#D2E3FF] group-hover:scale-110 transition-all flex-shrink-0 mt-0.5" />
                <span>ZIFORA Center, Jakarta &amp; Bandung, Indonesia</span>
              </div>
              <a
                href="mailto:delfimeilindap@gmail.com"
                className="group inline-flex items-center space-x-2.5 text-xs text-[#C7D8F5] hover:text-white transition-all min-w-0"
              >
                <Mail className="w-4 h-4 text-[#8FAEE2] group-hover:text-[#D2E3FF] group-hover:scale-110 transition-all flex-shrink-0" />
                <span className="relative break-all">
                  delfimeilindap@gmail.com
                  <span
                    aria-hidden="true"
                    className="absolute left-0 -bottom-0.5 h-[1.5px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#D2E3FF] to-[#5C8AE0] transition-transform duration-300 group-hover:scale-x-100"
                  />
                </span>
              </a>
              <a
                href="tel:+6281632167931"
                className="group inline-flex items-center space-x-2.5 text-xs text-[#C7D8F5] hover:text-white transition-all tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#8FAEE2] group-hover:text-[#D2E3FF] group-hover:scale-110 transition-all flex-shrink-0" />
                <span className="relative">
                  081632167931
                  <span
                    aria-hidden="true"
                    className="absolute left-0 -bottom-0.5 h-[1.5px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#D2E3FF] to-[#5C8AE0] transition-transform duration-300 group-hover:scale-x-100"
                  />
                </span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-5 sm:pt-7 flex flex-col sm:flex-row items-center justify-between text-xs text-[#8FAEE2] gap-2.5">
          <p>© {CURRENT_YEAR} ZIFORA. Hak Cipta Dilindungi.</p>
          <a
            href="mailto:delfimeilindap@gmail.com"
            className="group relative text-[#C7D8F5] hover:text-white transition-colors"
          >
            <span>delfimeilindap@gmail.com</span>
            <span
              aria-hidden="true"
              className="absolute left-0 -bottom-0.5 h-[1.5px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#D2E3FF] to-[#5C8AE0] transition-transform duration-300 group-hover:scale-x-100"
            />
          </a>
        </div>
      </div>
    </footer>
  );
};
