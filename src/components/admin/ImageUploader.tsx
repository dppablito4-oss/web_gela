import { useEffect, useRef, useState } from 'react';
import { uploadProductImage } from '../../services/imageStorageService';
import {
  compressImage,
  formatBytes,
  type CompressionResult,
} from '../../utils/compressImage';
import { AdminIcon } from './AdminIcon';
import { StoreIcon } from '../StoreIcon';

interface ImageUploaderProps {
  /** Se llama con la URL pública cuando la imagen quedó subida. */
  onUploaded?: (url: string) => void;
  disabled?: boolean;
  /** `standalone` muestra la vista previa grande y la URL con botón para copiarla. */
  variant?: 'inline' | 'standalone';
  inputId: string;
}

type Phase = 'idle' | 'compressing' | 'uploading' | 'done' | 'error';

export function ImageUploader({
  onUploaded,
  disabled = false,
  variant = 'inline',
  inputId,
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const isMountedRef = useRef(true);
  const [phase, setPhase] = useState<Phase>('idle');
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [publicUrl, setPublicUrl] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  const busy = phase === 'compressing' || phase === 'uploading';

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setMessage('');
    setPublicUrl('');
    setCopied(false);
    setResult(null);
    setPhase('compressing');
    try {
      const compressed = await compressImage(file);
      if (!isMountedRef.current) return;
      setResult(compressed);
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      const nextPreview = URL.createObjectURL(compressed.file);
      previewUrlRef.current = nextPreview;
      setPreviewUrl(nextPreview);

      setPhase('uploading');
      const url = await uploadProductImage(compressed.file);
      if (!isMountedRef.current) return;
      setPublicUrl(url);
      setPhase('done');
      onUploaded?.(url);
    } catch (error) {
      if (!isMountedRef.current) return;
      setPhase('error');
      setMessage(error instanceof Error ? error.message : 'No se pudo procesar la imagen.');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
    } catch {
      setMessage('No se pudo copiar automáticamente. Selecciona la URL y cópiala.');
    }
  };

  return (
    <div className={`cms-uploader cms-uploader--${variant}`}>
      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        tabIndex={-1}
        aria-hidden="true"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        className="sr-only"
        disabled={disabled || busy}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          void handleFile(file);
        }}
      />
      <button
        type="button"
        className="button button-ghost"
        disabled={disabled || busy}
        onClick={() => fileInputRef.current?.click()}
      >
        <AdminIcon name="upload" size={18} />
        <span>
          {phase === 'compressing'
            ? 'Optimizando…'
            : phase === 'uploading'
              ? 'Subiendo…'
              : variant === 'standalone'
                ? 'Elegir imagen'
                : 'Subir foto'}
        </span>
      </button>
      <p className="cms-uploader-hint">
        JPG, PNG o WebP (máx. 5 MB al subir). Se reduce a 1600 px y se convierte a WebP.
      </p>

      {result && (
        <p className="cms-uploader-stats" role="status">
          <strong>
            {formatBytes(result.originalBytes)} → {formatBytes(result.finalBytes)}
          </strong>{' '}
          · {result.width}×{result.height} px
          {result.optimized ? ` · ${result.savedPercent}% menos` : ''}
          {result.note ? ` · ${result.note}` : ''}
        </p>
      )}
      {message && (
        <p className="cms-uploader-error" role="alert">
          {message}
        </p>
      )}

      {variant === 'standalone' && previewUrl && (
        <div className="cms-uploader-preview">
          <img src={previewUrl} alt="Vista previa de la imagen optimizada" />
        </div>
      )}

      {variant === 'standalone' && publicUrl && (
        <div className="cms-uploader-url">
          <input
            type="text"
            readOnly
            className="field-input"
            value={publicUrl}
            aria-label="URL pública de la imagen"
            onFocus={(event) => event.currentTarget.select()}
          />
          <button type="button" className="button button-primary" onClick={() => void handleCopy()}>
            <StoreIcon name={copied ? 'check' : 'copy'} size={18} />
            <span>{copied ? 'URL copiada' : 'Copiar URL'}</span>
          </button>
        </div>
      )}
      {variant === 'inline' && phase === 'done' && (
        <p className="cms-uploader-ok" role="status">
          Imagen subida y asignada al producto.
        </p>
      )}
    </div>
  );
}
