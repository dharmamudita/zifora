import React, { useLayoutEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { GeometricBackdrop } from './components/common/GeometricBackdrop';
import { ZiforaIntroSplash } from './components/common/ZiforaIntroSplash';

// Pages
import { HomePage } from './pages/HomePage';
import { ZakatPage } from './pages/ZakatPage';
import { WakafPage } from './pages/WakafPage';
import { InfakSedekahPage } from './pages/InfakSedekahPage';
import { PetaZiswafPage } from './pages/PetaZiswafPage';
import { TransparansiPage } from './pages/TransparansiPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { PortalPage } from './pages/PortalPage';
import { LoginPage } from './pages/LoginPage';

const ADMIN_PATHS = new Set(['/admin', '/portal', '/login', '/admin-login']);

const ScrollToTop: React.FC = () => {
  const { pathname, search, hash } = useLocation();

  useLayoutEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    const html = document.documentElement;
    const prevBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    html.scrollTop = 0;
    document.body.scrollTop = 0;
    html.style.scrollBehavior = prevBehavior;
  }, [pathname, search, hash]);

  return null;
};

const AppLayout: React.FC = () => {
  const location = useLocation();
  const normalizedPath = location.pathname.replace(/\/+$/, '') || '/';
  const isAdminRoute = ADMIN_PATHS.has(normalizedPath);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FE] text-[#111827] relative overflow-x-clip">
      <ScrollToTop />
      <ZiforaIntroSplash isAdminRoute={isAdminRoute} />
      {!isAdminRoute && <GeometricBackdrop variant="light-canvas" />}
      {!isAdminRoute && <Navbar />}
      {/* Main body with smooth route transition */}
      <main className="flex-grow flex flex-col relative z-10">
        <div key={normalizedPath} className="flex-grow flex flex-col animate-pageEnter">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/zakat" element={<ZakatPage />} />
            <Route path="/wakaf" element={<WakafPage />} />
            <Route path="/infak-sedekah" element={<InfakSedekahPage />} />
            <Route path="/peta" element={<PetaZiswafPage />} />
            <Route path="/transparansi" element={<TransparansiPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            {/* Hidden Admin Portal */}
            <Route path="/admin" element={<PortalPage />} />
            <Route path="/portal" element={<PortalPage />} />
            <Route path="/admin-login" element={<LoginPage />} />
            <Route path="/login" element={<LoginPage />} />
            {/* Fallback route */}
            <Route path="*" element={<HomePage />} />
          </Routes>
        </div>
      </main>
      {!isAdminRoute && <Footer />}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
};

export default App;
