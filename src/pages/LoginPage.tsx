import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { login } from '../services/authStore';
import { CURRENT_YEAR } from '../utils/format';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [showDemoAccess, setShowDemoAccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');
    setIsLoading(true);

    setTimeout(() => {
      const res = login(email, password);
      setIsLoading(false);

      if (res.success && res.user) {
        setSuccessMessage('Autentikasi berhasil. Mengarahkan ke portal akun...');
        setTimeout(() => {
          navigate('/portal');
        }, 450);
      } else {
        setErrorMessage(res.error || 'Alamat email atau kata sandi tidak valid.');
      }
    }, 350);
  };

  const applyPresetAccount = (presetEmail: string, presetPassword: string) => {
    setEmail(presetEmail);
    setPassword(presetPassword);
    setErrorMessage('');
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center pt-28 sm:pt-32 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center justify-center">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#1B5E4B] to-[#D4AF37] p-[1.5px] shadow-md">
              <div className="w-full h-full bg-[#092820] rounded-[14px] flex items-center justify-center">
                <span className="text-lg font-bold text-[#D4AF37] font-serif">Z</span>
              </div>
            </div>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#092820] font-serif tracking-tight">
            Masuk Portal ZIFORA
          </h1>
          <p className="text-xs text-gray-500">
            Akses riwayat donasi muzaki atau panel pengelolaan admin
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora-lg border border-[#1B5E4B]/15 space-y-5">
          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-start space-x-2.5 animate-fadeIn">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-500" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-start space-x-2.5 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          {infoMessage && (
            <div className="p-3.5 bg-[#F3FAF6] border border-[#1B5E4B]/20 rounded-2xl text-xs text-[#0F3E32] flex items-start space-x-2.5 animate-fadeIn">
              <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#1B5E4B]" />
              <span>{infoMessage}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5"
              >
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-[#1B5E4B] focus:border-[#1B5E4B]"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold text-gray-700 uppercase tracking-wider"
                >
                  Kata Sandi
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setInfoMessage(
                      'Untuk pemulihan akses akun terdaftar, silakan hubungi layanan@zifora.org dengan menyertakan email akun Anda.'
                    )
                  }
                  className="text-[11px] text-[#1B5E4B] hover:underline font-semibold"
                >
                  Lupa kata sandi?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-[#1B5E4B] focus:border-[#1B5E4B]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-3 text-gray-400 hover:text-gray-600"
                  aria-label="Tampilkan atau sembunyikan kata sandi"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center space-x-2 text-xs text-gray-600 cursor-pointer pt-0.5">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded text-[#1B5E4B] focus:ring-[#1B5E4B]"
              />
              <span>Ingat sesi di perangkat ini</span>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-[#1B5E4B] hover:bg-[#0F3E32] text-white shadow-sm transition-all flex items-center justify-center space-x-2"
            >
              <span>{isLoading ? 'Memverifikasi...' : 'Masuk ke Portal'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Discreet Demo Evaluation Helper */}
          <div className="pt-4 border-t border-gray-100 text-center">
            <button
              type="button"
              onClick={() => setShowDemoAccess((prev) => !prev)}
              className="text-[11px] font-semibold text-gray-400 hover:text-[#1B5E4B] transition"
            >
              {showDemoAccess ? 'Tutup panduan akses uji coba' : 'Gunakan akun uji coba evaluasi?'}
            </button>

            {showDemoAccess && (
              <div className="mt-3 grid grid-cols-2 gap-2 text-left animate-fadeIn">
                <button
                  type="button"
                  onClick={() => applyPresetAccount('user@zifora.org', 'user123')}
                  className="p-2.5 rounded-xl bg-[#F8FAF9] hover:bg-[#E8F3EE] border border-gray-200 text-[11px] transition"
                >
                  <span className="font-bold text-[#092820] block">Muzaki / Donatur</span>
                  <span className="text-gray-500 font-mono">user@zifora.org</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyPresetAccount('admin@zifora.org', 'admin123')}
                  className="p-2.5 rounded-xl bg-[#F8FAF9] hover:bg-[#E8F3EE] border border-gray-200 text-[11px] transition"
                >
                  <span className="font-bold text-[#092820] block">Pengelola / Admin</span>
                  <span className="text-gray-500 font-mono">admin@zifora.org</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="text-center text-[11px] text-gray-400">
          © {CURRENT_YEAR} ZIFORA — ZISWAF for a Better Era
        </p>
      </div>
    </div>
  );
};
