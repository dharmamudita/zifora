import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone } from 'lucide-react';
import { CURRENT_YEAR } from '../../utils/format';

export const Footer: React.FC = () => {
  return (
    <footer className="no-print bg-[#092820] text-[#A3C9BC] border-t border-[#1B5E4B]/50 pt-14 pb-9">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-[#1B5E4B]/40">
          {/* Brand */}
          <div className="space-y-3.5">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#1B5E4B] flex items-center justify-center border border-[#D4AF37]/40">
                <span className="text-lg font-extrabold text-[#FAF5E8] font-display">Z</span>
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight font-display">
                ZIFORA
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#CDE1D9]/80 leading-relaxed max-w-sm">
              Platform manajemen Zakat, Infak, Sedekah, dan Wakaf produktif dengan pelaporan terbuka dan pemetaan distribusi geospasial.
            </p>
          </div>

          {/* Layanan */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-4">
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

          {/* Transparansi & Akun */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-4">
              Akuntabilitas
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/transparansi" className="hover:text-white transition">
                  Laporan &amp; Lacak Invoice
                </Link>
              </li>
              <li>
                <Link to="/portal" className="hover:text-white transition">
                  Portal Muzaki &amp; Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Kontak */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-4">
              Kontak Resmi
            </h3>
            <div className="flex items-start space-x-2.5 text-xs">
              <MapPin className="w-4 h-4 text-[#87B7A5] flex-shrink-0 mt-0.5" />
              <span>ZIFORA Center, Jakarta &amp; Bandung, Indonesia</span>
            </div>
            <a
              href="mailto:layanan@zifora.org"
              className="flex items-center space-x-2.5 text-xs hover:text-white transition"
            >
              <Mail className="w-4 h-4 text-[#87B7A5] flex-shrink-0" />
              <span>layanan@zifora.org</span>
            </a>
            <a
              href="tel:+6281299009436"
              className="flex items-center space-x-2.5 text-xs hover:text-white transition tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#87B7A5] flex-shrink-0" />
              <span>+62 812-9900-9436</span>
            </a>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between text-xs text-[#87B7A5] gap-3">
          <p>© {CURRENT_YEAR} ZIFORA. Hak Cipta Dilindungi.</p>
          <a href="mailto:layanan@zifora.org" className="hover:text-white transition">
            layanan@zifora.org
          </a>
        </div>
      </div>
    </footer>
  );
};
