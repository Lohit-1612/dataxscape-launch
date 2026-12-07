import React, { useState, useEffect, Suspense, lazy } from 'react';
import { LandingPage } from '@/pages/landing';
import { AdminLayout } from '@/templates/AdminLayout';
import { RemoteLayout } from '@/templates/RemoteLayout';
import { ProtectedRoute } from './ProtectedRoute';
import type { AppRoute } from './route.constants';

const AdminPortal = lazy(() =>
  import('@/pages/admin').then((m) => ({ default: m.AdminPortal }))
);
const MobileRemote = lazy(() =>
  import('@/pages/mobile-remote').then((m) => ({ default: m.MobileRemote }))
);
const TimerPage = lazy(() =>
  import('@/pages/timer').then((m) => ({ default: m.TimerPage }))
);

function resolveCurrentRoute(): AppRoute {
  const p = window.location.pathname.replace(/\/+$/, '') || '/';
  const h = window.location.hash;
  if (p === '/timer' || h === '#timer') return 'timer';
  if (p === '/remote' || h === '#remote') return 'remote';
  if (p === '/admin' || h === '#admin') return 'admin';
  return 'site';
}

export const AppRouter: React.FC = () => {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(resolveCurrentRoute);

  useEffect(() => {
    const handleLocationChange = () => setCurrentRoute(resolveCurrentRoute());

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);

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

  if (currentRoute === 'timer') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#020617]" />}>
        <TimerPage onBackToSite={handleBackToSite} />
      </Suspense>
    );
  }

  if (currentRoute === 'remote') {
    return (
      <RemoteLayout>
        <Suspense fallback={<div className="min-h-screen bg-[#020617]" />}>
          <MobileRemote />
        </Suspense>
      </RemoteLayout>
    );
  }

  if (currentRoute === 'admin') {
    return (
      <ProtectedRoute>
        <AdminLayout>
          <Suspense fallback={<div className="min-h-screen bg-[#020617]" />}>
            <AdminPortal onBackToSite={handleBackToSite} />
          </Suspense>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  return <LandingPage />;
};
