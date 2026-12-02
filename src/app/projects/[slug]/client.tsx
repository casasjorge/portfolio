'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useCallback, useMemo, useState } from 'react';
import { AnimatedSection } from '@/components/AnimatedSection';
import { ArticleFigureLightbox } from '@/components/ArticleFigureTrigger';
import { ProjectContentShell } from '@/components/ProjectContentShell';
import { ProjectSectionList } from '@/components/ProjectSectionList';
import { Lightbox, type LightboxImageDetails } from '@/components/Lightbox';
import { BlurImage } from '@/components/BlurImage';
import { layoutClassNames } from '@/components/LayoutPrimitives';
import { PageShell } from '@/components/PageShell';
import { ProjectHeroMedia } from '@/components/ProjectHeroMedia';
import { ProjectOpeningSummary } from '@/components/ProjectOpeningSummary';
import { MarkdownText } from '@/components/MarkdownText';
import { fadeInUp, standardDuration, standardEase } from '@/lib/animations';
import { isVideoMedia, isYouTubeUrl } from '@/lib/media';
import { getProjectImageMode, shouldUseWhiteImageBg } from '@/lib/imagePresentation';
import { getProjectTagLabels } from '@/lib/canonicalTags';
import { Project } from '@/lib/projects';
import { Writing } from '@/lib/writing';
import { formatDate, getDuration, accentVars } from '@/lib/utils';
import { useLightbox } from '@/lib/useLightbox';
import { uiButtonStyles, uiLinkStyles, uiTextStyles } from '@/lib/ui';

interface ProjectDetailClientProps {
  project: Project;
  relatedWritings?: Writing[];
  children?: React.ReactNode;
}

export default function ProjectDetailClient({
  project,
  relatedWritings = [],
  children,
}: ProjectDetailClientProps) {
  const hasSubpageNav = Boolean(project.subpages && project.subpages.length > 0);
  const tagLabels = getProjectTagLabels(project.tags);
  const narrativeMedia = useMemo(
    () =>
      new Set(
        (project.sections ?? []).flatMap((section) => {
          if (section.mediaItems && section.mediaItems.length > 0) {
            return section.mediaItems.map((item) => item.src);
          }
          return section.media ? [section.media] : [];
        })
      ),
    [project.sections]
  );
  const galleryMedia = useMemo(() => {
    const usedMedia = new Set([
      ...narrativeMedia,
      project.heroImage,
      project.videoDemo,
    ].filter((media): media is string => Boolean(media)));

    return Array.from(new Set(project.gallery)).filter((media) => !usedMedia.has(media));
  }, [narrativeMedia, project.gallery, project.heroImage, project.videoDemo]);
  const lightboxImages = useMemo(() => {
    const heroImages =
      project.heroImage &&
      !isVideoMedia(project.heroImage) &&
      !isYouTubeUrl(project.heroImage)
        ? [project.heroImage]
        : [];
    const sectionImages = (project.sections ?? [])
      .flatMap((section) => {
        if (section.mediaItems && section.mediaItems.length > 0) {
          return section.mediaItems.map((item) => item.src);
        }
        return section.media ? [section.media] : [];
      })
      .filter((media) => !isVideoMedia(media) && !isYouTubeUrl(media));
    const galleryImages = galleryMedia.filter(
      (media) => !isVideoMedia(media) && !isYouTubeUrl(media)
    );
    return Array.from(new Set([...heroImages, ...sectionImages, ...galleryImages]));
  }, [galleryMedia, project.heroImage, project.sections]);
  const {
    lightboxIndex,
    setLightboxIndex,
    isLightboxOpen,
    setIsLightboxOpen,
    openLightboxBySrc,
  } = useLightbox(lightboxImages);
  const [articleImageDetails, setArticleImageDetails] = useState<Record<string, LightboxImageDetails>>({});
  const registerArticleFigure = useCallback((src: string, details: LightboxImageDetails) => {
    setArticleImageDetails((current) => ({ ...current, [src]: details }));

    return () => {
      setArticleImageDetails((current) => {
        if (current[src] !== details) return current;
        const next = { ...current };
        delete next[src];
        return next;
      });
    };
  }, []);
  const articleLightbox = useMemo(
    () => ({ open: openLightboxBySrc, register: registerArticleFigure }),
    [openLightboxBySrc, registerArticleFigure]
  );

  const linkItems = [
    { key: 'github', label: 'View on GitHub', variant: 'solid' },
    { key: 'paper', label: 'Read Paper', variant: 'outline' },
    { key: 'demo', label: 'Live Demo', variant: 'outline' },
    { key: 'documentation', label: 'Documentation', variant: 'outline' },
    { key: 'videos', label: 'Videos', variant: 'outline' },
    { key: 'teamsite', label: 'Team Site', variant: 'outline' },
    { key: 'datarepo', label: 'Data Repo', variant: 'outline' },
    { key: 'competition', label: 'Competition', variant: 'outline' },
    { key: 'diagram', label: 'Diagram', variant: 'outline' },
    { key: 'postprocessor', label: 'Post-Processor', variant: 'outline' },
    { key: 'mpc', label: 'MPC Archive', variant: 'outline' },
    { key: 'notebooks', label: 'Notebooks', variant: 'outline' },
    { key: 'external', label: 'External Link', variant: 'outline' },
  ] as const;

  const getWritingPdf = (writing: Writing) =>
    typeof writing.links?.pdf === 'string' && writing.links.pdf.trim().length > 0
      ? writing.links.pdf
      : null;
  const channelHref =
    typeof project.links?.channel === 'string' && project.links.channel.trim().length > 0
      ? project.links.channel
      : null;
  const visibleLinkItems = linkItems.filter((item) => {
    const val = project.links?.[item.key];
    return typeof val === 'string' && val.trim().length > 0;
  });

  return (
    <PageShell 
      rootStyle={accentVars(project.accentColor)}
      heroSlot={
        project.heroImage ? (
          <ProjectHeroMedia
            media={project.heroImage}
            alt={project.title}
            priority
            withTopOffset={!hasSubpageNav}
            onOpen={openLightboxBySrc}
            mode={project.heroImageMode}
          />
        ) : (
          <div
            className={`relative w-full h-80 md:h-[430px] overflow-hidden ${
              hasSubpageNav ? '' : 'mt-[var(--nav-height)]'
            }`}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-white/[0.02]" />
          </div>
        )
      }
    >
        {/* Content */}
        <ProjectContentShell
          className={layoutClassNames.projectContentExtended}
        >
          {/* Breadcrumb and Back Link */}
          <AnimatedSection>
            <Link
              href="/projects"
              className={`${uiLinkStyles.accent} mb-8 inline-block`}
            >
              <span className="hidden sm:inline">{'<'} Back to Projects</span>
              <span className="inline sm:hidden">{'<'} Back</span>
            </Link>
          </AnimatedSection>

          {/* Overview Panel */}
          <motion.div variants={fadeInUp} className="mb-10">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 font-display">{project.title}</h1>
            <MarkdownText
              content={project.shortDescription}
              className="reading-width"
              paragraphClassName={`${uiTextStyles.lead} mb-0`}
            />

            <div className="mt-6 flex flex-wrap gap-2 font-mono text-[0.68rem] tracking-wide">
              <span className="px-3 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-paper)]">
                <span className="text-[var(--text-secondary)]">Duration:</span>{' '}
                <span className="font-semibold">{getDuration(project.dates.start, project.dates.end)}</span>
              </span>
              <span className="px-3 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-paper)]">
                <span className="text-[var(--text-secondary)]">Started:</span>{' '}
                <span className="font-semibold">{formatDate(project.dates.start)}</span>
              </span>
              <span className="px-3 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-paper)]">
                <span className="text-[var(--text-secondary)]">Completed:</span>{' '}
                <span className="font-semibold">{formatDate(project.dates.end)}</span>
              </span>
            </div>
            {tagLabels.length > 0 && (
              <ul aria-label="Project tags" className="mt-3 flex min-w-0 flex-wrap gap-2 text-xs">
                {tagLabels.map((tag) => (
                  <li key={tag} className="max-w-full break-words rounded-full px-2.5 py-1 accent-tag">
                    {tag}
                  </li>
                ))}
              </ul>
            )}
            {project.openingSummary && (
              <ProjectOpeningSummary summary={project.openingSummary} />
            )}
          </motion.div>

          {/* Full Description / Narrative Sections */}
          {project.narrativeLayout === 'article' && children ? (
            <ArticleFigureLightbox.Provider value={articleLightbox}>
              {children}
            </ArticleFigureLightbox.Provider>
          ) : project.sections && project.sections.length > 0 ? (
            // Scrollytelling Layout
            <div className="mb-24">
              <motion.div variants={fadeInUp} className="mb-12">
                <h2 className="text-3xl md:text-4xl font-bold mb-4">Project Narrative</h2>
                <div className="w-16 h-1 accent-bar mb-6" />
                {children || (
                  <MarkdownText
                    content={project.fullDescription}
                    paragraphClassName={uiTextStyles.bodyParagraph}
                  />
                )}
              </motion.div>

              <ProjectSectionList
                sections={project.sections}
                onOpenImage={openLightboxBySrc}
                mediaModes={project.mediaModes}
                className="space-y-16 mt-16"
              />
            </div>
          ) : (
            // Fallback: Original Layout
            <motion.div variants={fadeInUp} className="mb-12 max-w-3xl">
              <h2 className="text-2xl font-bold mb-4">Overview</h2>
              {children || (
                <MarkdownText
                  content={project.fullDescription}
                  paragraphClassName={uiTextStyles.bodyParagraph}
                />
              )}
            </motion.div>
          )}

          {/* Related Writings */}
          {(relatedWritings.length > 0 || channelHref) && (
            <motion.div variants={fadeInUp} className="mb-12 pt-4 border-t border-white/10">
              <p className="text-xs md:text-sm uppercase tracking-wider text-gray-400 mb-3">
                {relatedWritings.length > 0
                  ? channelHref
                    ? 'Related Writings & Resources'
                    : 'Related Writings'
                  : 'Related Resources'}
              </p>
              <div className="space-y-3">
                {relatedWritings.map((writing) => {
                  const pdfHref = getWritingPdf(writing);

                  return (
                    <div
                      key={writing.id}
                      className="rounded-lg border border-cyan-500/25 bg-white/[0.02] p-3 md:p-4"
                    >
                      <p className="font-semibold mb-2 text-sm md:text-base">{writing.title}</p>
                      <div className="flex flex-wrap gap-2">
                        {writing.links.article && (
                          <Link href={writing.links.article} className={uiButtonStyles.primarySm}>
                            Read Article
                          </Link>
                        )}
                        {pdfHref && (
                          <>
                            <a
                              href={pdfHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={uiButtonStyles.outlineSm}
                            >
                              View Writing
                            </a>
                            <a
                              href={pdfHref}
                              download
                              className={uiButtonStyles.primarySm}
                            >
                              Download Writing
                            </a>
                          </>
                        )}
                        <Link
                          href={`/writing#${writing.slug}`}
                          className={uiButtonStyles.outlineSm}
                        >
                          Writing Tab
                        </Link>
                      </div>
                    </div>
                  );
                })}
                {channelHref && (
                  <div className="rounded-lg border border-cyan-500/25 bg-white/[0.02] p-3 md:p-4">
                    <p className="font-semibold mb-2 text-sm md:text-base">Channel</p>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={channelHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={uiButtonStyles.outlineSm}
                      >
                        Visit Channel
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Technologies */}
          <motion.div variants={fadeInUp} className="mb-12">
            <h2 className="text-2xl font-bold mb-6 font-display">Technologies & Tools</h2>
            <div className="flex flex-wrap gap-3">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="px-4 py-2 accent-tag rounded-full text-sm font-medium transition-all"
                >
                  {tech}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Gallery */}
          {galleryMedia.length > 0 && (
            <motion.div variants={fadeInUp} className="mb-12">
              <h2 className="text-2xl font-bold mb-6">Gallery</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full">
                {galleryMedia.map((image, idx) => (
                  <motion.div
                    key={image}
                    className={`relative aspect-[4/3] rounded-lg overflow-hidden border border-[var(--border-subtle)] ${
                      shouldUseWhiteImageBg(image) ||
                      getProjectImageMode(image, project.mediaModes, 'gallery') === 'technical-diagram'
                        ? 'bg-[var(--surface-paper)]'
                        : 'bg-[var(--surface-muted)]'
                    }`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: standardDuration, ease: standardEase, delay: idx * 0.1 }}
                  >
                    {isVideoMedia(image) ? (
                      <video className="h-full w-full bg-black object-contain" controls playsInline>
                        <source src={image} />
                        Your browser does not support the video tag.
                      </video>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openLightboxBySrc(image)}
                        className="relative w-full h-full cursor-zoom-in"
                        aria-label="Open gallery image"
                      >
                        <BlurImage
                          src={image}
                          alt={`${project.title} image ${idx + 1}`}
                          fill
                          className={`p-2 transition-transform duration-300 hover:scale-[1.03] ${
                            ['detail-crop', 'video-still'].includes(
                              getProjectImageMode(image, project.mediaModes, 'gallery')
                            )
                              ? 'object-cover'
                              : 'object-contain'
                          }`}
                        />
                      </button>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Video Demo */}
          {project.videoDemo && (
            <motion.div variants={fadeInUp} className="mb-12">
              <h2 className="text-2xl font-bold mb-6">Demo Video</h2>
              <div className="relative aspect-video rounded-lg overflow-hidden bg-black/50">
                <video
                  controls
                  className="w-full h-full"
                  poster={
                    project.heroImage &&
                    !isVideoMedia(project.heroImage) &&
                    !isYouTubeUrl(project.heroImage)
                      ? project.heroImage
                      : undefined
                  }
                >
                  <source src={project.videoDemo} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
            </motion.div>
          )}

          {/* Links */}
          {visibleLinkItems.length > 0 && (
            <motion.div variants={fadeInUp} className="flex flex-wrap gap-4 mb-12">
              {visibleLinkItems.map((item) => (
                <a
                  key={item.key}
                  href={project.links[item.key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    item.variant === 'solid'
                      ? uiButtonStyles.primaryMd
                      : uiButtonStyles.outlineMd
                  }
                >
                  {item.label}
                </a>
              ))}
            </motion.div>
          )}
        </ProjectContentShell>

      <Lightbox
        images={lightboxImages}
        index={lightboxIndex}
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        onIndexChange={setLightboxIndex}
        enableZoom={project.narrativeLayout === 'article'}
        imageDetails={articleImageDetails}
      />
    </PageShell>
  );
}
