'use client';
import { useRef, useState } from 'react';
import { ImagePlus, LoaderCircle } from 'lucide-react';
export function UploadArea({
  adding,
  disabled,
  onFiles,
  onChoose,
}: {
  adding: boolean;
  disabled: boolean;
  onFiles: (files: File[]) => Promise<void>;
  onChoose: () => void;
}) {
  const [drag, setDrag] = useState(false);
  const depth = useRef(0);
  return (
    <div className="upload-wrap">
      <div
        className={`dropzone ${drag ? 'dragging' : ''}`}
        aria-busy={adding}
        onDragEnter={(e) => {
          e.preventDefault();
          if (disabled) return;
          depth.current++;
          setDrag(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          if (--depth.current <= 0) {
            depth.current = 0;
            setDrag(false);
          }
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          depth.current = 0;
          setDrag(false);
          if (!disabled) void onFiles(Array.from(e.dataTransfer.files));
        }}
      >
        <button
          className="upload-trigger"
          type="button"
          onClick={onChoose}
          disabled={disabled}
          aria-label="Görsel seç"
          title="Görsel yükle"
        >
          {adding ? (
            <LoaderCircle size={48} className="spin" aria-hidden="true" />
          ) : (
            <ImagePlus size={48} aria-hidden="true" />
          )}
          <span className="upload-action">{adding ? 'Görseller okunuyor…' : 'Görsel seç'}</span>
          <span className="upload-limit">Görsel başına en fazla 30 MB</span>
        </button>
      </div>
    </div>
  );
}
