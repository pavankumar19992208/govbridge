import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import App from '../App';

// Mock matchMedia for jsdom environment
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock the API module to avoid real network requests
vi.mock('../api/schemes', () => ({
  searchSchemes: vi.fn().mockResolvedValue({ schemes: [] }),
}));

vi.mock('../api/upload', () => ({
  analyzeUpload: vi.fn().mockResolvedValue({ description: '' }),
}));

vi.mock('../api/profile', () => ({
  saveProfile: vi.fn().mockResolvedValue({}),
}));

describe('App Shell', () => {
  it('renders the main heading', async () => {
    render(<App />);
    const heading = await screen.findByRole('heading', { name: /Find Government Schemes/i }, { timeout: 3000 });
    expect(heading).toBeInTheDocument();
  });

  it('contains the skip to main content link for accessibility', () => {
    render(<App />);
    const skipLink = screen.getByText(/skip to main content/i);
    expect(skipLink).toBeInTheDocument();
    expect(skipLink.tagName.toLowerCase()).toBe('a');
    expect(skipLink).toHaveAttribute('href', '#main-content');
  });

  it('renders without crashing', () => {
    const { container } = render(<App />);
    expect(container).toBeTruthy();
  });
});
