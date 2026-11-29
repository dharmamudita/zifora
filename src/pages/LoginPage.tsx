import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Radio,
  Layers,
  MapPin,
} from 'lucide-react';
import { login } from '../services/authStore';
import { ZiforaLogo } from '../components/common/ZiforaLogo';
import { GeometricBackdrop } from '../components/common/GeometricBackdrop';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(true);

    try {
      const res = await login(email, password);
      if (res.success && res.user) {
        setSuccessMessage('Autentikasi berhasil. Membuka dashboard pengelola...');
        setTimeout(() => {
          navigate('/admin');
        }, 250);
      } else {
        setErrorMessage(res.error || 'Email atau kata sandi pengelola tidak sesuai.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F5F8FE]">
      {/* Left Executive Branding Panel (Desktop) */}
      <aside className="hidden lg:flex lg:w-[44%] xl:w-[42%] relative z-20 overflow-hidden bg-gradient-to-br from-[#0B1942] via-[#13265E] to-[#1F3A8B] text-white p-10 xl:p-14 flex-col justify-between">
        <GeometricBackdrop variant="hero" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <ZiforaLogo variant="dark" className="w-10 h-10 flex-shrink-0" />
            <div>
              <span className="font-display font-extrabold text-xl tracking-tight text-white block leading-none">
                ZIFORA
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[#9BB8EB]">
                Admin Console
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 space-y-6 my-auto py-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-[#DCE7F9]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#9BB8EB]" />
            <span>Akses Terbatas Pengelola &amp; Amil</span>
          </div>

          <h1 className="text-3xl xl:text-4xl font-extrabold font-display tracking-tight leading-tight text-white">
            Pusat Kendali Operasional ZISWAF Terintegrasi
          </h1>

          <p className="text-sm text-[#DCE7F9]/90 leading-relaxed max-w-md">
            Kelola penghimpunan dana, verifikasi QRIS, aset wakaf produktif, data mustahik GIS, serta publikasi berita acara dalam satu panel real-time.
          </p>

          <div className="space-y-3 pt-2">
            {[
              {
                icon: Radio,
                label: 'Sinkronisasi Real-Time Supabase ke seluruh halaman publik',
              },
              {
                icon: Layers,
                label: 'Kendali penuh program, transaksi, berita acara, dan nisab',
              },
              {
                icon: MapPin,
                label: 'Pemetaan geospasial aset wakaf dan penerima manfaat',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center space-x-3 text-xs text-[#E8F0FC] bg-white/[0.06] border border-white/10 rounded-xl px-4 py-3"
                >
                  <Icon className="w-4 h-4 text-[#9BB8EB] flex-shrink-0" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-[#9BB8EB]">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 hover:text-white transition font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Situs Publik</span>
          </Link>
          <span className="text-[11px] text-white/50">Supabase Auth</span>
        </div>
      </aside>

      {/* Right Standalone Login Form Panel */}
      <div className="flex-1 flex flex-col justify-center items-center p-5 sm:p-8 lg:p-12 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] lg:pb-12 relative overflow-hidden bg-[#F5F8FE]">
        <GeometricBackdrop variant="light-band" />

        <div className="max-w-md w-full space-y-6 relative z-10">
          {/* Mobile Brand Header */}
          <div className="lg:hidden text-center space-y-2">
            <div className="inline-flex items-center justify-center">
              <ZiforaLogo variant="light" className="w-14 h-14" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#13265E] font-display tracking-tight">
              Console Admin ZIFORA
            </h1>
            <p className="text-xs text-gray-500">
              Akses khusus administrator &amp; amil untuk manajemen program dan verifikasi dana.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-7 sm:p-9 shadow-zifora-lg border border-[#1F3A8B]/12 space-y-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-[#E8F0FC] text-[#1F3A8B] text-[11px] font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Autentikasi Pengelola</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#13265E] font-display tracking-tight pt-1">
                Masuk ke Dashboard
              </h2>
              <p className="text-xs text-gray-500">
                Masukkan akun administrator yang terdaftar pada Supabase Auth.
              </p>
            </div>

            {errorMessage && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-start space-x-2.5 animate-fadeIn">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-500" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3.5 bg-[#E8F0FC] border border-[#D2E3FF] rounded-2xl text-xs text-[#13265E] flex items-start space-x-2.5 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#1F3A8B]" />
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5"
                >
                  Email Pengelola
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@domain-lembaga.org"
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-[#1F3A8B] focus:border-[#1F3A8B]"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-[#1F3A8B] focus:border-[#1F3A8B]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    aria-label="Tampilkan atau sembunyikan kata sandi"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-[#1F3A8B] hover:bg-[#13265E] text-white shadow-sm transition-all flex items-center justify-center space-x-2 mt-2"
              >
                <span>{isLoading ? 'Memverifikasi...' : 'Masuk ke Dashboard'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-3 text-[11px] text-gray-500">
              <span>Pengelolaan akun melalui Supabase Auth.</span>
              <Link
                to="/"
                className="lg:hidden font-bold text-[#1F3A8B] hover:underline whitespace-nowrap"
              >
                Ke Situs Publik
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
