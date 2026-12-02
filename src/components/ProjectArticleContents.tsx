'use client';

import { LayoutGroup, motion, useMotionValue, useReducedMotion } from 'framer-motion';
import { useEffect, useId, useRef, useState } from 'react';

const dockHalfRange = 96;

interface ProjectArticleContentsProps {
  sections: { id: string; label: string }[];
}

export function ProjectArticleContents({ sections }: ProjectArticleContentsProps) {
  const [activeId, setActiveId] = useState<string>();
  const navRef = useRef<HTMLElement>(null);
  const layoutId = useId();
  const reduceMotion = useReducedMotion();
  const dockOffset = useMotionValue(0);

  useEffect(() => {
    const headings = sections
      .map(({ id }) => document.getElementById(id))
      .filter((heading): heading is HTMLElement => heading !== null);
    const firstHeading = headings[0];
    const nav = navRef.current;
    const article = nav?.closest('article');
    if (!firstHeading || !nav || !article) return;

    let frame: number | null = null;
    const update = () => {
      frame = null;
      const dockTop = parseFloat(getComputedStyle(nav).top);
      if (!reduceMotion && Number.isFinite(dockTop)) {
        // Round off the change in speed on both sides of the sticky threshold.
        const distance = Math.abs(article.getBoundingClientRect().top - dockTop);
        const remaining = Math.max(0, dockHalfRange - distance);
        dockOffset.set(remaining ** 2 / (4 * dockHalfRange));
      } else {
        dockOffset.set(0);
      }

      // Track just below the header and allow for rounding on native anchor jumps.
      const readingLine = parseFloat(getComputedStyle(firstHeading).scrollMarginTop) + 2;
      let current: string | undefined;

      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > readingLine) break;
        current = heading.id;
      }
      setActiveId(current);
    };
    const scheduleUpdate = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(article);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    scheduleUpdate();

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [dockOffset, reduceMotion, sections]);

  return (
    <motion.nav
      ref={navRef}
      aria-label="On this page"
      style={{ y: dockOffset }}
      className="mx-auto mb-9 w-full max-w-[var(--article-measure)] self-start border-y border-[var(--border-subtle)] py-4 lg:sticky lg:top-[calc(var(--nav-height)+3rem)] lg:mb-0 lg:max-h-[calc(100dvh-var(--nav-height)-5rem)] lg:overflow-y-auto lg:border-0 lg:py-1"
    >
      <p className="mb-3 text-sm font-semibold">On this page</p>
      <LayoutGroup id={layoutId}>
        <ul className="space-y-1 border-l border-[var(--border-subtle)] text-sm leading-snug lg:text-[0.8125rem]">
          {sections.map(({ id, label }) => {
            const active = activeId === id;

            return (
              <li key={id} className="relative">
                {active && (
                  <motion.span
                    aria-hidden="true"
                    layoutId={reduceMotion ? undefined : 'current-section'}
                    initial={false}
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="pointer-events-none absolute inset-y-1 left-0 z-10 w-0.5 rounded-full bg-[var(--accent-copper)]"
                  />
                )}
                <a
                  href={`#${id}`}
                  aria-current={active ? 'location' : undefined}
                  className="ml-1 block rounded-md px-3 py-2 font-medium text-[var(--text-secondary)] transition-colors hover:underline hover:underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent-copper)] motion-reduce:transition-none aria-[current=location]:bg-[var(--surface-muted)] aria-[current=location]:text-[var(--accent-copper)]"
                >
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
      </LayoutGroup>
    </motion.nav>
  );
}
