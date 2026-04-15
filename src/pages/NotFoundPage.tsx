import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export const NotFoundPage: React.FC = () => (
  <main id="main-content" className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center gap-5">
    <div className="text-6xl" aria-hidden="true">🏛️</div>
    <div>
      <h1 className="text-3xl font-bold text-brand-text">Page Not Found</h1>
      <p className="text-brand-text-secondary mt-2 max-w-sm">
        The page you're looking for doesn't exist. Let's get you back to finding schemes.
      </p>
    </div>
    <Link
      to="/"
      className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-input font-medium hover:bg-primary-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      aria-label="Go to home page"
    >
      <Home size={16} aria-hidden="true" /> Go Home
    </Link>
  </main>
);
