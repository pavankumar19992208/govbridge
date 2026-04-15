import React from 'react';
import { Mic, MicOff } from 'lucide-react';
import { cn } from '../../utils';
import { useI18n } from '../../hooks/useI18n';

interface VoiceButtonProps {
  isListening: boolean;
  onStart: () => void;
  onStop: () => void;
  className?: string;
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({ isListening, onStart, onStop, className }) => {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={isListening ? onStop : onStart}
      aria-label={isListening ? 'Stop voice input' : t('input.voiceBtn')}
      aria-pressed={isListening}
      className={cn(
        'relative flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        isListening
          ? 'bg-red-100 text-error hover:bg-red-200'
          : 'hover:bg-brand-bg text-brand-text-hint hover:text-brand-text',
        className
      )}
    >
      {isListening ? (
        <>
          <MicOff size={18} aria-hidden="true" />
          <span className="absolute inset-0 rounded-full animate-ping bg-red-400 opacity-30" aria-hidden="true" />
        </>
      ) : (
        <Mic size={18} aria-hidden="true" />
      )}
    </button>
  );
};
