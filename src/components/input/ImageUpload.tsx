import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X } from 'lucide-react';
import { useI18n } from '../../hooks/useI18n';
import { cn } from '../../utils';

interface ImageUploadProps {
  onFile: (file: File) => void;
  onClear: () => void;
  preview?: string | null;
  className?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onFile, onClear, preview, className }) => {
  const { t } = useI18n();

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles[0]) onFile(acceptedFiles[0]);
    },
    [onFile]
  );

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'application/pdf': [] },
    maxFiles: 1,
    noClick: false,
  });

  if (preview) {
    return (
      <div className={cn('relative flex items-center gap-2', className)}>
        <img src={preview} alt={t('input.imageAdded')} className="h-9 w-9 rounded-input object-cover border border-brand-border" />
        <button
          onClick={onClear}
          aria-label={t('input.removeImage')}
          className="p-1 rounded-full bg-brand-bg border border-brand-border hover:bg-brand-border transition-colors"
        >
          <X size={12} />
        </button>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        'flex items-center justify-center p-2 rounded-input cursor-pointer',
        'hover:bg-brand-bg transition-colors',
        className
      )}
    >
      <label htmlFor="file-upload" className="sr-only">
        {t('input.uploadBtn', 'Upload document or image')}
      </label>
      <input id="file-upload" {...getInputProps()} aria-label={t('input.uploadBtn')} />
      <Upload size={18} className="text-brand-text-hint" aria-hidden="true" />
    </div>
  );
};
