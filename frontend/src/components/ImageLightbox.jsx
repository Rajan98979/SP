import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export default function ImageLightbox({ images = [], currentIndex = 0, onClose, onNavigate }) {
  useEffect(() => {
    if (!images.length) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate((currentIndex + 1) % images.length);
      if (e.key === 'ArrowLeft') onNavigate((currentIndex - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [images.length, currentIndex, onClose, onNavigate]);

  if (!images.length) return null;
  const current = images[currentIndex] || images[0];
  const src = typeof current === 'string' ? current : current.src;
  const caption = typeof current === 'string' ? '' : current.caption;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/95 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close image viewer"
        className="absolute top-4 right-4 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/25"
      >
        <X className="h-6 w-6" />
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate((currentIndex - 1 + images.length) % images.length);
            }}
            aria-label="Previous image"
            className="absolute left-4 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/25"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate((currentIndex + 1) % images.length);
            }}
            aria-label="Next image"
            className="absolute right-4 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/25"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      <div className="max-w-5xl w-full text-center" onClick={(e) => e.stopPropagation()}>
        <img
          src={src}
          alt={caption || 'SP INDUSTRIES Industrial Gallery'}
          className="mx-auto max-h-[82vh] w-auto rounded-lg border border-white/15 object-contain shadow-2xl"
        />
        {caption && <p className="mt-3 text-sm text-steel-200">{caption}</p>}
        <p className="mt-1 text-xs text-steel-400">
          {currentIndex + 1} / {images.length}
        </p>
      </div>
    </div>
  );
}
