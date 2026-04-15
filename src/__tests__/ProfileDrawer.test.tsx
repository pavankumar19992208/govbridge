import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { ProfileDrawer } from '../components/profile/ProfileDrawer';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Mock i18n
vi.mock('../hooks/useI18n', () => ({
  useI18n: () => ({ t: (key: string, fallback?: string) => fallback || key }),
}));

// Mock the profile API
vi.mock('../api/profile', () => ({
  saveProfile: vi.fn().mockResolvedValue({}),
}));

/** Helper: wrap component in all required providers */
const renderWithProviders = (ui: React.ReactNode) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
};

describe('ProfileDrawer', () => {
  it('renders profile drawer title', () => {
    renderWithProviders(<ProfileDrawer isOpen={true} onClose={() => {}} />);
    // t('profile.title') returns the key as-is in our mock
    expect(screen.getByText('profile.title')).toBeInTheDocument();
  });

  it('renders close button with aria-label', () => {
    renderWithProviders(<ProfileDrawer isOpen={true} onClose={() => {}} />);
    const closeBtn = screen.getByRole('button', { name: /common.close/i });
    expect(closeBtn).toBeInTheDocument();
  });

  it('has role="dialog" and aria-modal for accessibility', () => {
    renderWithProviders(<ProfileDrawer isOpen={true} onClose={() => {}} />);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
  });

  it('renders all profile form fields', () => {
    renderWithProviders(<ProfileDrawer isOpen={true} onClose={() => {}} />);
    // Check labels exist for all fields
    expect(screen.getByLabelText(/profile\.name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/profile\.state/i)).toBeInTheDocument();
  });

  it('does not render when isOpen=false', () => {
    renderWithProviders(<ProfileDrawer isOpen={false} onClose={() => {}} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('profile completeness bar has proper ARIA attributes', () => {
    renderWithProviders(<ProfileDrawer isOpen={true} onClose={() => {}} />);
    const progressbar = screen.getByRole('progressbar');
    expect(progressbar).toHaveAttribute('aria-valuemin', '0');
    expect(progressbar).toHaveAttribute('aria-valuemax', '100');
  });
});
