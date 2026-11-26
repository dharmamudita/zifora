import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone, ExternalLink, ShieldCheck } from 'lucide-react';
import { CURRENT_YEAR } from '../../utils/format';

export const Footer: React.FC = () => {
  return (
    <footer className="no-print bg-[#092820] text-[#A3C9BC] border-t border-[#1B5E4B]/50 pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-[#1B5E4B]/40">
          {/* Brand & Positioning */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-[#1B5E4B] flex items-center justify-center border border-[#D4AF37]/40">
                <span className="text-lg font-bold text-[#FAF5E8] font-serif">Z</span>
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-xl font-extrabold text-white tracking-tight">ZIFORA</span>
                <span className="text-[10px] text-[#D4AF37] tracking-wider uppercase font-semibold mt-0.5">
                  ZISWAF for a Better Era
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#CDE1D9]/85 leading-relaxed max-w-sm">
              Platform manajemen ZISWAF digital yang menghubungkan muzaki, mustahik, transaksi terverifikasi, dan aset wakaf produktif secara akuntabel.
            </p>

            <div className="inline-flex items-center space-x-2 text-xs text-[#E8F3EE]">
              <ShieldCheck className="w-4 h-4 text-[#D4AF37] flex-shrink-0" />
              <span>Terintegrasi, Transparan, dan Terpercaya</span>
            </div>
          </div>

          {/* Program ZISWAF */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-4">
              Layanan ZISWAF
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/zakat" className="hover:text-white transition">
                  Kalkulator & Bayar Zakat
                </Link>
              </li>
              <li>
                <Link to="/wakaf" className="hover:text-white transition">
                  Wakaf Aset Produktif
                </Link>
              </li>
              <li>
                <Link to="/infak-sedekah" className="hover:text-white transition">
                  Infak & Sedekah Rutin
                </Link>
              </li>
              <li>
                <Link to="/peta" className="hover:text-white transition">
                  Peta Sebaran Geospasial
                </Link>
              </li>
            </ul>
          </div>

          {/* Tata Kelola & Akun */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-4">
              Transparansi & Portal
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/transparansi" className="hover:text-white transition">
                  Laporan & Lacak Invoice
                </Link>
              </li>
              <li>
                <Link to="/portal" className="hover:text-white transition">
                  Portal Muzaki & Admin
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition inline-flex items-center space-x-1">
                  <span>Masuk ke Akun</span>
                  <ExternalLink className="w-3 h-3 text-[#D4AF37]" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Kontak Layanan */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-4">
              Pusat Layanan
            </h3>
            <div className="flex items-start space-x-2.5 text-xs">
              <MapPin className="w-4 h-4 text-[#87B7A5] flex-shrink-0 mt-0.5" />
              <span>ZIFORA Center, Jakarta & Bandung, Indonesia</span>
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

        {/* Bottom Bar */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between text-xs text-[#87B7A5] gap-3">
          <p>© {CURRENT_YEAR} ZIFORA — ZISWAF for a Better Era. Hak Cipta Dilindungi.</p>
          <span>Indonesia • Sistem Filantropi Islam Digital</span>
        </div>
      </div>
    </footer>
  );
};
