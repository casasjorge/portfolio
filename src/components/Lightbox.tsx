'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from 'react';
import Image from 'next/image';
import { createPortal } from 'react-dom';
import { shouldUseWhiteImageBg } from '@/lib/imagePresentation';

export interface LightboxImageDetails {
  alt?: string;
  caption: string;
  figureNumber: number;
  source?: { href: string; label: string };
}

interface LightboxProps {
  images: string[];
  index: number;
  isOpen: boolean;
  onClose: () => void;
  onIndexChange: (nextIndex: number) => void;
  enableZoom?: boolean;
  imageDetails?: Record<string, LightboxImageDetails>;
}

const viewerButton = 'min-h-10 min-w-9 rounded-lg px-2 text-white hover:bg-white/[0.15] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-200 aria-disabled:opacity-40';

interface ZoomableViewerProps {
  src: string;
  alt: string;
  details?: LightboxImageDetails;
  position: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  closeRef: RefObject<HTMLButtonElement>;
}

function ZoomableViewer({ src, alt, details, position, total, onPrev, onNext, onClose, closeRef }: ZoomableViewerProps) {
  const [view, setView] = useState({ src, zoom: 1 });
  // Keep the toolbar mounted when browsing, while fitting each newly selected image.
  if (view.src !== src) setView({ src, zoom: 1 });

  const { zoom } = view;
  const viewportRef = useRef<HTMLDivElement>(null);
  const center = useRef({ x: 0.5, y: 0.5 });
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const zoomed = zoom > 1;

  const changeZoom = (nextZoom: number) => {
    const viewport = viewportRef.current;
    if (viewport) {
      center.current = {
        x: (viewport.scrollLeft + viewport.clientWidth / 2) / viewport.scrollWidth,
        y: (viewport.scrollTop + viewport.clientHeight / 2) / viewport.scrollHeight,
      };
    }
    setView({ src, zoom: Math.max(1, Math.min(3, nextZoom)) });
  };

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    viewport.scrollLeft = viewport.scrollWidth * center.current.x - viewport.clientWidth / 2;
    viewport.scrollTop = viewport.scrollHeight * center.current.y - viewport.clientHeight / 2;
  }, [src, zoom]);

  return (
    <div className="pointer-events-none relative mx-auto grid h-dvh max-w-7xl grid-rows-[auto_minmax(0,1fr)] gap-2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] sm:gap-3 sm:px-6">
      <div className="pointer-events-auto flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/90 px-1.5 py-1 text-white shadow-xl sm:px-3">
        <div role="group" aria-label="Zoom controls" className="flex items-center rounded-lg bg-white/5">
          <button type="button" aria-label="Zoom out" aria-disabled={zoom === 1} onClick={() => changeZoom(zoom - 0.5)} className={viewerButton}>−</button>
          <button type="button" aria-label={`Reset zoom to fit (${zoom * 100} percent)`} onClick={() => changeZoom(1)} className={`${viewerButton} text-sm tabular-nums`}>
            {zoom * 100}%
          </button>
          <button type="button" aria-label="Zoom in" aria-disabled={zoom === 3} onClick={() => changeZoom(zoom + 0.5)} className={viewerButton}>+</button>
        </div>

        {total > 1 && (
          <span className="hidden text-sm tabular-nums text-slate-300 sm:block" aria-label={`Image ${position} of ${total}`}>
            {position} / {total}
          </span>
        )}

        <div className="flex items-center gap-0.5 sm:gap-1">
          {total > 1 && (
            <>
              <button type="button" onClick={onPrev} className={viewerButton} aria-label="Previous image">←</button>
              <button type="button" onClick={onNext} className={viewerButton} aria-label="Next image">→</button>
            </>
          )}
          <button ref={closeRef} type="button" onClick={onClose} className={`${viewerButton} bg-white/10 px-3 text-sm font-medium`}>
            Close
          </button>
        </div>
      </div>

      <figure className="pointer-events-auto grid min-h-0 grid-rows-[minmax(0,1fr)_auto] overflow-hidden rounded-xl border border-white/10 bg-slate-950/85 shadow-xl">
        <div
          ref={viewportRef}
          role="region"
          aria-label={zoomed ? 'Zoomed image. Scroll to pan.' : 'Image preview'}
          tabIndex={zoomed ? 0 : -1}
          className={`relative min-h-0 overflow-auto overscroll-contain focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-orange-200 ${zoomed ? 'cursor-grab active:cursor-grabbing' : ''}`}
          onKeyDown={(event) => {
            if (zoomed && event.key.startsWith('Arrow')) event.stopPropagation();
          }}
          onPointerDown={(event) => {
            if (!zoomed || event.pointerType !== 'mouse' || event.button !== 0) return;
            const viewport = event.currentTarget;
            drag.current = { x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
            viewport.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (!drag.current) return;
            const viewport = event.currentTarget;
            viewport.scrollLeft = drag.current.left - (event.clientX - drag.current.x);
            viewport.scrollTop = drag.current.top - (event.clientY - drag.current.y);
          }}
          onLostPointerCapture={() => { drag.current = null; }}
        >
          <div
            className={`relative ${shouldUseWhiteImageBg(src) ? 'bg-white' : ''}`}
            style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }}
          >
            <Image src={src} alt={alt} fill draggable={false} className="select-none object-contain" sizes="100vw" />
          </div>
        </div>

        {details && (
          <figcaption
            aria-live="polite"
            className="max-h-[28dvh] overflow-y-auto overscroll-contain border-t border-white/10 px-4 py-3 text-left text-sm leading-relaxed text-slate-200 sm:px-6"
          >
            <div className="mx-auto w-full max-w-4xl">
              <strong className="font-semibold text-white">Figure {details.figureNumber}.</strong>{' '}
              {details.caption}
              {details.source && (
                <>
                  {' '}<a href={details.source.href} className="text-orange-200 underline underline-offset-4">{details.source.label}</a>
                </>
              )}
            </div>
          </figcaption>
        )}
      </figure>
    </div>
  );
}

export function Lightbox({ images, index, isOpen, onClose, onIndexChange, enableZoom = false, imageDetails }: LightboxProps) {
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const hasImages = images.length > 0;
  const safeIndex = hasImages ? Math.max(0, Math.min(index, images.length - 1)) : 0;

  const showNext = useCallback(() => {
    if (!hasImages) return;
    onIndexChange((safeIndex + 1) % images.length);
  }, [hasImages, images.length, onIndexChange, safeIndex]);

  const showPrev = useCallback(() => {
    if (!hasImages) return;
    onIndexChange((safeIndex - 1 + images.length) % images.length);
  }, [hasImages, images.length, onIndexChange, safeIndex]);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') showNext();
      if (event.key === 'ArrowLeft') showPrev();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, showNext, showPrev]);

  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!mounted || !isOpen || !hasImages) return;
    const trigger = document.activeElement;
    closeRef.current?.focus();

    return () => {
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, [hasImages, isOpen, mounted]);

  if (!mounted || !isOpen || !hasImages) return null;

  const src = images[safeIndex];
  const details = imageDetails?.[src];
  const alt = details?.alt || `Gallery image ${safeIndex + 1}`;
  const keepFocusInViewer = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;
    const controls = event.currentTarget.querySelectorAll<HTMLElement>('button:not([tabindex="-1"]), a[href], [tabindex="0"]');
    const first = controls[0];
    const last = controls[controls.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md"
      onKeyDown={keepFocusInViewer}
    >
      <button
        type="button"
        onClick={onClose}
        tabIndex={-1}
        className="absolute inset-0 cursor-zoom-out"
        aria-label="Close gallery"
      />

      {enableZoom ? (
        <ZoomableViewer
          src={src}
          alt={alt}
          details={details}
          position={safeIndex + 1}
          total={images.length}
          onPrev={showPrev}
          onNext={showNext}
          onClose={onClose}
          closeRef={closeRef}
        />
      ) : (
        <>
          <div className="relative z-10 flex h-full w-full items-center justify-center px-4 py-16 md:px-10 md:py-10">
            <div className="relative h-full w-full max-w-6xl">
              <Image src={src} alt={alt} fill className="object-contain" sizes="100vw" />
            </div>
          </div>
          <div className="absolute top-4 right-4 z-20 flex gap-2 md:top-6 md:right-6">
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm uppercase tracking-[0.2em] bg-white/10 text-white rounded-full hover:bg-white/20 transition"
            >
              Close
            </button>
          </div>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={showPrev}
                className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-20 px-4 py-3 bg-white/10 text-white rounded-full hover:bg-white/20 transition"
                aria-label="Previous image"
              >
                {'<'}
              </button>
              <button
                type="button"
                onClick={showNext}
                className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-20 px-4 py-3 bg-white/10 text-white rounded-full hover:bg-white/20 transition"
                aria-label="Next image"
              >
                {'>'}
              </button>
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 text-sm text-white/80">
                {safeIndex + 1} / {images.length}
              </div>
            </>
          )}
        </>
      )}
    </div>,
    document.body
  );
}
