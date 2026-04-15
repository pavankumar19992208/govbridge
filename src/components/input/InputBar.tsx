import React, { useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { useI18n } from '../../hooks/useI18n';
import { VoiceButton } from './VoiceButton';
import { ImageUpload } from './ImageUpload';
import { QuickPrompts } from './QuickPrompts';
import { Spinner } from '../ui/Spinner';
import { cn } from '../../utils';

interface InputBarProps {
  onSearch: (query: string, imageFile?: File) => void;
  isLoading?: boolean;
}

export const InputBar: React.FC<InputBarProps> = ({ onSearch, isLoading = false }) => {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { isListening, startListening, stopListening } = useVoiceInput((text) => {
    setQuery(text);
    inputRef.current?.focus();
  });

  const handleFile = (file: File) => {
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim() && !imageFile) return;
    onSearch(query.trim(), imageFile ?? undefined);
  };

  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleQuick = (prompt: string) => {
    setQuery(prompt);
    onSearch(prompt);
  };

  return (
    <div className="w-full space-y-3">
      <form onSubmit={handleSubmit} role="search" aria-label="Search government schemes">
        <div
          className={cn(
            'flex items-end gap-2 p-2 rounded-pill border border-brand-border bg-brand-surface',
            'shadow-input transition-all duration-200',
            'focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30'
          )}
        >
          {/* Voice button */}
          <VoiceButton
            isListening={isListening}
            onStart={startListening}
            onStop={stopListening}
          />

          {/* Text input */}
          <div className="flex-1 min-w-0">
            {isListening && (
              <p
                id="voice-status"
                className="text-xs text-error mb-1 px-1 animate-pulse"
                aria-live="polite"
                role="status"
              >
                {t('input.listening', 'Listening...')}
              </p>
            )}
            <label htmlFor="main-search-input" className="sr-only">
              {t('input.placeholder')}
            </label>
            <textarea
              id="main-search-input"
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKey}
              placeholder={isListening ? t('input.listening') : t('input.placeholder')}
              rows={1}
              aria-label={t('input.placeholder')}
              aria-describedby={isListening ? 'voice-status' : undefined}
              className={cn(
                'w-full resize-none bg-transparent text-brand-text placeholder-brand-text-hint',
                'focus:outline-none text-sm leading-relaxed py-1.5 px-1',
                'min-h-[40px] max-h-[120px]'
              )}
              style={{ scrollbarWidth: 'none' }}
            />
            {query.length > 100 && (
              <p className="text-xs text-brand-text-hint text-right px-1">
                {query.length} {t('input.chars')}
              </p>
            )}
          </div>

          {/* Image upload + preview */}
          {imagePreview ? (
            <ImageUpload onFile={handleFile} onClear={clearImage} preview={imagePreview} />
          ) : (
            <ImageUpload onFile={handleFile} onClear={clearImage} />
          )}

          {/* Send button */}
          <button
            type="submit"
            disabled={isLoading || (!query.trim() && !imageFile)}
            aria-label={t('input.sendBtn')}
            className={cn(
              'flex items-center justify-center w-10 h-10 rounded-full bg-accent text-white',
              'hover:bg-accent-hover transition-all duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            {isLoading ? <Spinner size="sm" /> : <Send size={16} aria-hidden="true" />}
          </button>
        </div>
      </form>

      <QuickPrompts onSelect={handleQuick} />
    </div>
  );
};
