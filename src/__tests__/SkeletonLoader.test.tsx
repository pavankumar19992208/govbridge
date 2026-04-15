import { describe, it, expect } from 'vitest';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { SkeletonSchemeCard, SkeletonGrid } from '../components/ui/SkeletonLoader';

describe('SkeletonSchemeCard', () => {
  it('renders with role="status" for screen reader announcements', () => {
    render(<SkeletonSchemeCard />);
    const card = screen.getByRole('status');
    expect(card).toBeInTheDocument();
  });

  it('has aria-busy="true" to signal loading state', () => {
    render(<SkeletonSchemeCard />);
    const card = screen.getByRole('status');
    expect(card).toHaveAttribute('aria-busy', 'true');
  });

  it('has aria-label describing the loading state', () => {
    render(<SkeletonSchemeCard />);
    const card = screen.getByLabelText('Loading scheme');
    expect(card).toBeInTheDocument();
  });

  it('has data-testid="skeleton-card" for test targeting', () => {
    render(<SkeletonSchemeCard />);
    expect(screen.getByTestId('skeleton-card')).toBeInTheDocument();
  });

  it('renders with sr-only text for screen reader users', () => {
    render(<SkeletonSchemeCard />);
    expect(screen.getByText(/Loading scheme card, please wait/i)).toBeInTheDocument();
  });
});

describe('SkeletonGrid', () => {
  it('renders 6 skeleton cards by default', () => {
    render(<SkeletonGrid />);
    const cards = screen.getAllByTestId('skeleton-card');
    expect(cards).toHaveLength(6);
  });

  it('renders the specified number of skeleton cards', () => {
    render(<SkeletonGrid count={3} />);
    const cards = screen.getAllByTestId('skeleton-card');
    expect(cards).toHaveLength(3);
  });

  it('has aria-live="polite" on the grid container', () => {
    render(<SkeletonGrid />);
    // The container with aria-live
    const container = screen.getByLabelText('Loading government schemes');
    expect(container).toHaveAttribute('aria-live', 'polite');
  });
});
