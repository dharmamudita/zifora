import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone } from 'lucide-react';
import { CURRENT_YEAR } from '../../utils/format';
import { ZiforaLogo } from '../common/ZiforaLogo';
import { GeometricBackdrop } from '../common/GeometricBackdrop';

export const Footer: React.FC = () => {
  return (
    <footer className="no-print relative overflow-hidden z-10 bg-gradient-to-b from-[#13265E] to-[#0D1B44] text-[#B5C9EC] border-t border-[#2749A3]/50 pt-14 pb-28 lg:pb-9">
      <GeometricBackdrop variant="footer" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/15">
          {/* Brand */}
          <div className="space-y-3.5">
            <div className="flex items-center space-x-2.5">
              <ZiforaLogo variant="dark" className="w-11 h-11 flex-shrink-0" />
              <span className="text-xl font-extrabold text-white tracking-tight font-display">
                ZIFORA
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#DCE7F9]/85 leading-relaxed max-w-sm">
              Platform manajemen Zakat, Infak, Sedekah, dan Wakaf produktif dengan pelaporan terbuka dan pemetaan distribusi geospasial.
            </p>
          </div>

          {/* Layanan */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              Layanan
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/zakat" className="hover:text-white transition">
                  Kalkulator &amp; Zakat
                </Link>
              </li>
              <li>
                <Link to="/wakaf" className="hover:text-white transition">
                  Wakaf Aset Produktif
                </Link>
              </li>
              <li>
                <Link to="/infak-sedekah" className="hover:text-white transition">
                  Infak &amp; Sedekah
                </Link>
              </li>
              <li>
                <Link to="/peta" className="hover:text-white transition">
                  Peta Sebaran GIS
                </Link>
              </li>
            </ul>
          </div>

          {/* Akuntabilitas */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              Akuntabilitas
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/transparansi" className="hover:text-white transition">
                  Laporan &amp; Lacak Invoice
                </Link>
              </li>
              <li>
                <Link to="/transparansi" className="hover:text-white transition">
                  Berita Acara Lapangan
                </Link>
              </li>
              <li>
                <Link to="/wakaf" className="hover:text-white transition">
                  Audit Aset Wakaf
                </Link>
              </li>
            </ul>
          </div>

          {/* Kontak */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white mb-4">
              Kontak Resmi
            </h3>
            <div className="flex items-start space-x-2.5 text-xs">
              <MapPin className="w-4 h-4 text-[#8FAEE2] flex-shrink-0 mt-0.5" />
              <span>ZIFORA Center, Jakarta &amp; Bandung, Indonesia</span>
            </div>
            <a
              href="mailto:layanan@zifora.org"
              className="flex items-center space-x-2.5 text-xs hover:text-white transition"
            >
              <Mail className="w-4 h-4 text-[#8FAEE2] flex-shrink-0" />
              <span>layanan@zifora.org</span>
            </a>
            <a
              href="tel:+6281299009436"
              className="flex items-center space-x-2.5 text-xs hover:text-white transition tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#8FAEE2] flex-shrink-0" />
              <span>+62 812-9900-9436</span>
            </a>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between text-xs text-[#8FAEE2] gap-3">
          <p>© {CURRENT_YEAR} ZIFORA. Hak Cipta Dilindungi.</p>
          <a href="mailto:layanan@zifora.org" className="hover:text-white transition">
            layanan@zifora.org
          </a>
        </div>
      </div>
    </footer>
  );
};
