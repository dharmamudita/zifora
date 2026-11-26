import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LogIn, ArrowRight } from 'lucide-react';
import { getCurrentUser, UserProfile } from '../services/authStore';
import { UserDashboardPage } from './UserDashboardPage';
import { AdminDashboard } from './admin/AdminDashboard';

export const PortalPage: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(getCurrentUser());

  useEffect(() => {
    const handleAuthChange = () => {
      setCurrentUser(getCurrentUser());
    };
    window.addEventListener('zifora_auth_change', handleAuthChange);
    return () => window.removeEventListener('zifora_auth_change', handleAuthChange);
  }, []);

  if (!currentUser) {
    return (
      <div className="pt-28 sm:pt-36 pb-20 min-h-screen bg-[#F7F9F8] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-zifora-lg border border-[#1B5E4B]/15 text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-[#E8F3EE] flex items-center justify-center mx-auto text-[#1B5E4B]">
            <LogIn className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#092820] font-serif">
              Akses Portal Diperlukan
            </h1>
            <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
              Silakan masuk menggunakan akun Muzaki atau Pengelola untuk melihat riwayat transaksi maupun panel administrasi ZIFORA.
            </p>
          </div>

          <Link
            to="/login"
            className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-[#1B5E4B] hover:bg-[#0F3E32] text-white shadow-sm transition flex items-center justify-center space-x-2"
          >
            <span>Masuk ke Akun</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 sm:pt-24 min-h-screen bg-[#F7F9F8]">
      {currentUser.role === 'admin' ? (
        <AdminDashboard currentUser={currentUser} />
      ) : (
        <UserDashboardPage currentUser={currentUser} />
      )}
    </div>
  );
};
