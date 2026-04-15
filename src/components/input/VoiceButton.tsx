import React from 'react';
import { Mic, MicOff } from 'lucide-react';
import { cn } from '../../utils';
import { useI18n } from '../../hooks/useI18n';

/** Props for the VoiceButton component. */
interface VoiceButtonProps {
  /** Whether the microphone is currently recording. */
  isListening: boolean;
  /** Called when the user wants to start recording. */
  onStart: () => void;
  /** Called when the user wants to stop recording. */
  onStop: () => void;
  className?: string;
}

/**
 * Accessible toggle button for voice input.
 *
 * Uses Google Cloud Speech-to-Text for high-accuracy Hindi/English transcription.
 * Visually indicates active recording with a pulsing red ring animation.
 *
 * Accessibility:
 *  - `type="button"` prevents accidental form submission
 *  - `aria-label` switches between start/stop descriptions
 *  - `aria-pressed` exposes toggle state to screen readers
 *  - `role="switch"` semantically marks this as an on/off control
 *  - `title` provides a tooltip for sighted users explaining the Google service
 */
export const VoiceButton: React.FC<VoiceButtonProps> = ({
  isListening,
  onStart,
  onStop,
  className,
}) => {
  const { t } = useI18n();

  return (
    <button
      type="button"
      role="switch"
      onClick={isListening ? onStop : onStart}
      aria-label={
        isListening
          ? 'Stop voice input — currently recording'
          : t('input.voiceBtn', 'Start voice input — speak in Hindi or English')
      }
      aria-pressed={isListening}
      aria-checked={isListening}
      title={
        isListening
          ? 'Recording… click to stop (Google Cloud Speech-to-Text)'
          : 'Click to speak — powered by Google Cloud Speech-to-Text'
      }
      className={cn(
        'relative flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        isListening
          ? 'bg-red-100 text-error hover:bg-red-200'
          : 'hover:bg-brand-bg text-brand-text-hint hover:text-brand-text',
        className,
      )}
    >
      {isListening ? (
        <>
          <MicOff size={18} aria-hidden="true" />
          {/* Pulsing ring: visible affordance that recording is active */}
          <span
            className="absolute inset-0 rounded-full animate-ping bg-red-400 opacity-30"
            aria-hidden="true"
          />
        </>
      ) : (
        <Mic size={18} aria-hidden="true" />
      )}
    </button>
  );
};
