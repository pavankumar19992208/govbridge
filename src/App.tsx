import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { ProfileDrawer } from './components/profile/ProfileDrawer';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

import { HomePage } from './pages/Home';
import { SchemeDetailPage } from './pages/SchemeDetailPage';
import { TasksPage } from './pages/TasksPage';
import { SavedSchemesPage } from './pages/SavedSchemesPage';
import { NotFoundPage } from './pages/NotFoundPage';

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
        <div className="flex-1 pb-16 md:pb-0">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/scheme/:id" element={<SchemeDetailPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/saved" element={<SavedSchemesPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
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
