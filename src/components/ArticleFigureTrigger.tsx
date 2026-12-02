'use client';

import { createContext, useContext, useEffect, type ReactNode } from 'react';
import type { LightboxImageDetails } from '@/components/Lightbox';

const FigureCaptionContext = createContext<Omit<LightboxImageDetails, 'alt'> | null>(null);
export const ArticleFigureLightbox = createContext<{
  open: (src: string) => void;
  register: (src: string, details: LightboxImageDetails) => () => void;
} | null>(null);

export function ArticleFigureCaption({ details, children }: {
  details: Omit<LightboxImageDetails, 'alt'>;
  children: ReactNode;
}) {
  return <FigureCaptionContext.Provider value={details}>{children}</FigureCaptionContext.Provider>;
}

export function ArticleFigureTrigger({ src, alt, children }: {
  src: string;
  alt?: string;
  children: ReactNode;
}) {
  const lightbox = useContext(ArticleFigureLightbox);
  const caption = useContext(FigureCaptionContext);

  useEffect(() => {
    if (lightbox && caption) return lightbox.register(src, { ...caption, alt });
  }, [alt, caption, lightbox, src]);

  if (!lightbox) return children;

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={alt ? `Enlarge figure: ${alt}` : 'Enlarge figure'}
      className="block w-full cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent-copper)] [&>img]:!my-0 [&>img]:!rounded-none [&>img]:w-full"
      onClick={(event) => {
        event.currentTarget.focus({ preventScroll: true });
        lightbox.open(src);
      }}
    >
      {children}
    </button>
  );
}
