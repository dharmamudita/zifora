import React, { useState, useEffect } from 'react';
import { getCurrentUser, isAuthSessionReady, UserProfile } from '../services/authStore';
import { AdminDashboard } from './admin/AdminDashboard';
import { LoginPage } from './LoginPage';

export const PortalPage: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(getCurrentUser());
  const [authReady, setAuthReady] = useState<boolean>(isAuthSessionReady());

  useEffect(() => {
    const handleAuthChange = () => {
      setCurrentUser(getCurrentUser());
      setAuthReady(isAuthSessionReady());
    };
    window.addEventListener('zifora_auth_change', handleAuthChange);
    return () => window.removeEventListener('zifora_auth_change', handleAuthChange);
  }, []);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F8FE] text-xs font-semibold text-[#1F3A8B]">
        Memeriksa sesi pengelola...
      </div>
    );
  }

  if (!currentUser || currentUser.role !== 'admin') {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen">
      <AdminDashboard currentUser={currentUser} />
    </div>
  );
};
