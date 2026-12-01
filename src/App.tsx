import React, { useState, useEffect, Suspense, lazy } from 'react';
import { SiteDataProvider } from './context/SiteDataContext';
import { LandingPage } from './pages/LandingPage';

const AdminPortal = lazy(() =>
  import('./pages/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);
const MobileRemote = lazy(() =>
  import('./pages/MobileRemote').then((m) => ({ default: m.MobileRemote }))
);

export const App: React.FC = () => {
  const [currentRoute, setCurrentRoute] = useState<'site' | 'admin' | 'remote'>(() => {
    const p = window.location.pathname;
    const h = window.location.hash;
    if (p === '/remote' || h === '#remote') return 'remote';
    if (p === '/admin' || h === '#admin') return 'admin';
    return 'site';
  });

  useEffect(() => {
    const handleLocationChange = () => {
      const p = window.location.pathname;
      const h = window.location.hash;
      if (p === '/remote' || h === '#remote') {
        setCurrentRoute('remote');
      } else if (p === '/admin' || h === '#admin') {
        setCurrentRoute('admin');
      } else {
        setCurrentRoute('site');
      }
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);

    // Secret keyboard shortcut to toggle admin portal: Ctrl + Shift + Alt + A
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        setCurrentRoute((prev) => (prev === 'admin' ? 'site' : 'admin'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleBackToSite = () => {
    if (window.location.hash) {
      window.location.hash = '';
    }
    if (window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
    }
    setCurrentRoute('site');
  };

  return (
    <SiteDataProvider>
      {currentRoute === 'remote' ? (
        <Suspense fallback={<div className="min-h-screen bg-[#020617]" />}>
          <MobileRemote />
        </Suspense>
      ) : currentRoute === 'admin' ? (
        <Suspense fallback={<div className="min-h-screen bg-[#020617]" />}>
          <AdminPortal onBackToSite={handleBackToSite} />
        </Suspense>
      ) : (
        <LandingPage />
      )}
    </SiteDataProvider>
  );
};

export default App;
