'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ProjectCardData } from '@/lib/projects';
import { staggerItem, hoverLift } from '@/lib/animations';
import { accentVars } from '@/lib/utils';
import { BlurImage } from '@/components/BlurImage';
import { TiltCard } from '@/components/TiltCard';
import { getCanonicalLabels, getProjectTagLabels } from '@/lib/canonicalTags';
import { MarkdownText } from '@/components/MarkdownText';

interface ProjectCardProps {
  project: ProjectCardData;
  variant?: 'compact' | 'featured';
  effect?: 'tilt' | 'none';
  activeCategory?: string | null;
}

export function ProjectCard({
  project,
  variant = 'compact',
  effect = 'tilt',
  activeCategory = null,
}: ProjectCardProps) {
  const isFeatured = variant === 'featured';
  const gridSpan = isFeatured ? 'md:col-span-2' : '';
  const canonicalLabels = getCanonicalLabels(project.tags);
  const tagLabels = getProjectTagLabels(project.tags);
  const primaryCategoryTag =
    (activeCategory && canonicalLabels.includes(activeCategory) ? activeCategory : canonicalLabels[0]) ||
    tagLabels[0] ||
    'project';
  const additionalTagCount = tagLabels.filter((tag) => tag !== primaryCategoryTag).length;

  const card = (
    <motion.div
      variants={staggerItem}
      whileHover="hover"
      whileTap="tap"
      style={accentVars(project.accentColor)}
      className={`group flex min-w-0 flex-1 flex-col glass-morphism ambient-panel overflow-hidden transition-all duration-300 accent-glow border border-white/10 hover:border-white/20 will-change-transform ${
        effect === 'none' ? gridSpan : ''
      }`}
    >
      <Link
        href={`/projects/${project.slug}`}
        className="flex flex-1 flex-col text-left focus-visible:-outline-offset-2"
      >
        <motion.div variants={hoverLift} className="relative shrink-0 overflow-hidden aspect-video">
          {project.heroImage ? (
            <BlurImage
              src={project.heroImage}
              alt={project.title}
              fill
              className={`transition-transform duration-300 group-hover:scale-[1.03] ${
                project.heroImageMode === 'technical-diagram' ||
                project.heroImageMode === 'portrait'
                  ? 'bg-[var(--surface-paper)] object-contain p-1'
                  : 'object-cover'
              }`}
              sizes={isFeatured ? '(max-width: 768px) 100vw, 66vw' : '(max-width: 768px) 100vw, 33vw'}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-white/[0.02] flex items-center justify-center">
              <span className="text-4xl opacity-20 font-display font-bold accent-text">
                {project.title.charAt(0)}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-black/12 group-hover:bg-black/20 transition-colors" />
        </motion.div>

        <div className="flex flex-1 flex-col p-7">
          <h3 className="mb-2 text-lg leading-6 font-bold group-hover:accent-text transition-colors font-display line-clamp-2 break-words">
            {project.title}
          </h3>
          <MarkdownText
            content={project.shortDescription}
            paragraphClassName="mb-4 text-sm leading-6 text-gray-300 line-clamp-2 break-words"
          />
          <div className="mt-auto">
            <div className="mb-5 flex min-w-0 items-center gap-1.5 whitespace-nowrap text-xs leading-tight">
              <span className="min-w-0 truncate rounded-full px-2.5 py-1 accent-tag" title={primaryCategoryTag}>
                {primaryCategoryTag}
              </span>
              {additionalTagCount > 0 && (
                <span className="shrink-0 accent-text font-semibold">
                  <span aria-hidden="true">+{additionalTagCount}</span>
                  <span className="sr-only">
                    {additionalTagCount} additional {additionalTagCount === 1 ? 'tag' : 'tags'}
                  </span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 accent-text transition-colors">
              <span className="text-xs font-semibold">View Project</span>
              <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );

  if (effect === 'none') {
    return card;
  }

  return <TiltCard className={`flex min-w-0 ${gridSpan}`}>{card}</TiltCard>;
}
