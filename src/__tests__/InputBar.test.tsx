import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { InputBar } from '../components/input/InputBar';

// We mock the translations to avoid dealing with the i18n hook
vi.mock('../hooks/useI18n', () => ({
  useI18n: () => ({ t: (key: string, fallback: string) => fallback || key }),
}));

describe('InputBar', () => {
  it('renders voice and text inputs', () => {
    const handleSearch = vi.fn();
    render(<InputBar onSearch={handleSearch} />);

    const textarea = screen.getByRole('textbox', { name: 'input.placeholder' });
    expect(textarea).toBeInTheDocument();

    // VoiceButton aria-label uses t('input.voiceBtn', 'Start voice input — speak in Hindi or English')
    // Our mock returns the fallback string since it receives (key, fallback) => fallback || key
    const voiceBtn = screen.getByRole('switch', { name: /start voice input/i });
    expect(voiceBtn).toBeInTheDocument();
    expect(voiceBtn).toHaveAttribute('aria-pressed', 'false');
  });

  it('calls onSearch with query on submit', () => {
    const handleSearch = vi.fn();
    render(<InputBar onSearch={handleSearch} />);

    const textarea = screen.getByRole('textbox', { name: 'input.placeholder' });
    const sendBtn = screen.getByRole('button', { name: 'input.sendBtn' });

    fireEvent.change(textarea, { target: { value: 'farmer schemes' } });
    fireEvent.click(sendBtn);

    expect(handleSearch).toHaveBeenCalledWith('farmer schemes', undefined);
  });
});
