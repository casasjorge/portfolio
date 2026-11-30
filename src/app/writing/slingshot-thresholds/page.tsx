import type { Metadata } from 'next';
import Link from 'next/link';
import { PageShell } from '@/components/PageShell';
import { mdxComponents } from '@/components/mdx/MDXComponents';
import Article from '@/content/articles/slingshot-thresholds.mdx';
import { getWritingBySlug } from '@/lib/writing';
import { uiLinkStyles, uiTextStyles } from '@/lib/ui';

const slug = 'slingshot-thresholds';

export async function generateMetadata(): Promise<Metadata> {
  const writing = await getWritingBySlug(slug);
  return {
    title: writing?.title,
    description: writing?.abstract,
  };
}

export default async function SlingshotThresholdsPage() {
  const writing = await getWritingBySlug(slug);

  return (
    <PageShell>
      <article className="container-max mx-auto mt-[var(--nav-height)] max-w-3xl py-12 sm:py-20">
        <Link href={`/writing/#${slug}`} className={uiLinkStyles.accent}>
          Back to Writing
        </Link>
        <h1 className="mb-5 mt-6 font-display text-4xl font-bold md:text-5xl">{writing?.title}</h1>
        <p className={uiTextStyles.lead}>{writing?.abstract}</p>
        <Article components={mdxComponents} />
        <Link href="/projects/three-body-gravitational-slingshots/" className={uiLinkStyles.accent}>
          View the slingshot research project
        </Link>
      </article>
    </PageShell>
  );
}
