import React, { useState, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { ProfileDrawer } from './components/profile/ProfileDrawer';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

// Dynamic lazy imports to reduce main bundle size (Performance Win)
const HomePage = React.lazy(() => import('./pages/Home').then(m => ({ default: m.HomePage })));
const SchemeDetailPage = React.lazy(() => import('./pages/SchemeDetailPage').then(m => ({ default: m.SchemeDetailPage })));
const TasksPage = React.lazy(() => import('./pages/TasksPage').then(m => ({ default: m.TasksPage })));
const SavedSchemesPage = React.lazy(() => import('./pages/SavedSchemesPage').then(m => ({ default: m.SavedSchemesPage })));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function AppShell() {
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:rounded focus:ring-2 focus:ring-primary">
        Skip to main content
      </a>

      <Navbar onProfileOpen={() => setProfileOpen(true)} />

      <ErrorBoundary>
        <Suspense fallback={<div className="flex-1 flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>}>
          <div className="flex-1 pb-16 md:pb-0">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/scheme/:id" element={<SchemeDetailPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/saved" element={<SavedSchemesPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>
        </Suspense>
      </ErrorBoundary>

      <BottomNav />

      <ProfileDrawer isOpen={profileOpen} onClose={() => setProfileOpen(false)} />

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1A1917',
            color: '#fff',
            fontSize: '14px',
          },
        }}
      />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
