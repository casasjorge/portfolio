import type { ComponentPropsWithoutRef, ComponentType, ReactNode } from 'react';
import { ArticleFigureCaption, ArticleFigureTrigger } from '@/components/ArticleFigureTrigger';
import { ProjectArticleContents } from '@/components/ProjectArticleContents';
import { mdxComponents } from '@/components/mdx/MDXComponents';
import { slugify } from '@/lib/utils';
import { uiTextStyles } from '@/lib/ui';

interface FigureLabel {
  id: string;
  number: number;
  source?: { href: string; label: string };
}

const figureWidths = {
  50: 'lg:w-1/2',
  75: 'lg:w-3/4',
  100: 'lg:w-full',
} as const;

function ArticleParagraph(props: ComponentPropsWithoutRef<'p'>) {
  return <p {...props} className={uiTextStyles.bodyParagraph} />;
}

function ArticleHeading({ children, id, ...props }: ComponentPropsWithoutRef<'h2'>) {
  return (
    <h2
      {...props}
      id={id ?? (typeof children === 'string' ? slugify(children) : undefined)}
      className="mb-5 mt-14 scroll-mt-[calc(var(--nav-height)+1rem)] font-display text-2xl font-bold md:mt-20 md:text-3xl"
    >
      {children}
    </h2>
  );
}

function ArticleSubheading(props: ComponentPropsWithoutRef<'h3'>) {
  return <h3 {...props} className="mb-3 mt-10 font-display text-xl font-semibold" />;
}

function ArticleImage({ src, alt, ...props }: ComponentPropsWithoutRef<'img'>) {
  const Image = mdxComponents.img;
  const image = <Image {...props} src={src} alt={alt} />;
  if (!src) return image;

  return (
    <ArticleFigureTrigger src={src} alt={alt}>
      {image}
    </ArticleFigureTrigger>
  );
}

function FigureRef({ figure }: { figure: FigureLabel }) {
  return (
    <a href={`#${figure.id}`} className={`whitespace-nowrap ${uiTextStyles.link}`}>
      Figure {figure.number}
    </a>
  );
}

function ArticleFigure({ children, caption, aspectRatio, figure, width = 75 }: {
  children: ReactNode;
  caption: string;
  aspectRatio?: string;
  figure: FigureLabel;
  width?: keyof typeof figureWidths;
}) {
  return (
    <figure
      id={figure.id}
      className={`mx-auto mb-8 mt-4 w-full scroll-mt-[calc(var(--nav-height)+1rem)] text-left ${figureWidths[width]}`}
    >
      <ArticleFigureCaption details={{ caption, figureNumber: figure.number, source: figure.source }}>
        {aspectRatio ? (
          <div
            className="overflow-hidden rounded-xl bg-[var(--surface-paper)] ring-1 ring-[var(--border-subtle)] [&>p]:mb-0"
            style={{ aspectRatio }}
          >
            {children}
          </div>
        ) : children}
      </ArticleFigureCaption>
      <figcaption className="mt-3 text-left text-sm leading-relaxed text-[var(--text-secondary)]">
        <strong className="font-semibold text-[var(--text-primary)]">Figure {figure.number}.</strong>{' '}
        {caption}{figure.source && (
          <>
            {' '}<a className={uiTextStyles.link} href={figure.source.href}>{figure.source.label}</a>
          </>
        )}
      </figcaption>
    </figure>
  );
}

interface ProjectArticleProps {
  Content: ComponentType<Record<string, unknown>>;
  sectionTitles: string[];
  contentsLabels?: Record<string, string>;
}

export function ProjectArticle({ Content, sectionTitles, contentsLabels }: ProjectArticleProps) {
  const sections = sectionTitles.map((title) => {
    const id = slugify(title);
    return { id, label: contentsLabels?.[id] ?? title };
  });

  return (
    <article className={`mx-auto mb-20 w-full max-w-5xl [--article-measure:52.5rem] ${
      sections.length > 0
        ? 'lg:grid lg:max-w-none lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[12rem_minmax(0,1fr)] xl:gap-8'
        : ''
    }`}>
      {sections.length > 0 && <ProjectArticleContents sections={sections} />}
      <div className="mx-auto w-full min-w-0 max-w-[var(--article-measure)] [&>h2:first-child]:mt-0 [&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden [&_.katex-display]:py-1">
        <Content components={{
          ...mdxComponents,
          p: ArticleParagraph,
          h2: ArticleHeading,
          h3: ArticleSubheading,
          img: ArticleImage,
          ArticleFigure,
          FigureRef,
        }} />
      </div>
    </article>
  );
}
