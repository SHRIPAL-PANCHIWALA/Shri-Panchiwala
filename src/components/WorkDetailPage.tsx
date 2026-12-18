import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  CaseStudyMediaItem,
  PROJECTS,
  ProjectItem,
  safeExternalUrl,
} from '../data/portfolioData';
import {
  GalleryAccentShowcase,
  GalleryWideWebSpread,
  LatestProjectThumbVisual,
  WorkCardBannerVisual,
  WorkDetailHeroVisual,
} from './MockupVisuals';
import { BreadcrumbNav } from './BreadcrumbNav';
import {
  BorderBeam,
  MagneticButton,
  NumberTicker,
  PortfolioBackdrop,
} from './MotionWrappers';
import SplitText from './SplitText';
import { formatFileSize } from '../lib/mediaUpload';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';

interface WorkDetailPageProps {
  project: ProjectItem;
  projects?: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
  onOpenAllWork: () => void;
  onOpenContact: (preselectedService?: string) => void;
  onNavigateHome?: () => void;
}

interface SwatchSpec {
  name: string;
  hex: string;
  role: string;
  lightText?: boolean;
}

function getProjectPalette(project: ProjectItem): SwatchSpec[] {
  switch (project.backdropType) {
    case 'invstor':
      return [
        { name: 'Cobalt Blue', hex: '#3F68FB', role: 'Primary brand & CTAs', lightText: true },
        { name: 'Sky Ribbon', hex: '#9DB8FF', role: 'Hero radial accents', lightText: false },
        { name: 'Paper White', hex: '#FAF9F6', role: 'Canvas & card ground', lightText: false },
        { name: 'Obsidian Ink', hex: '#141416', role: 'Typography & borders', lightText: true },
      ];
    case 'creativflow':
      return [
        { name: 'Magenta Rose', hex: '#EC4899', role: 'Campaign highlight', lightText: true },
        { name: 'Electric Violet', hex: '#7C3AED', role: 'Depth & gradients', lightText: true },
        { name: 'Peach Glow', hex: '#FDBA74', role: 'Warm editorial tint', lightText: false },
        { name: 'Studio Ink', hex: '#141416', role: 'Display headlines', lightText: true },
      ];
    case 'bnkify':
      return [
        { name: 'Coral Ember', hex: '#FF9D66', role: 'Card limits & actions', lightText: false },
        { name: 'Emerald Gain', hex: '#10B981', role: 'Settled inflows', lightText: true },
        { name: 'Warm Alabaster', hex: '#F7F7F8', role: 'Ledger surfaces', lightText: false },
        { name: 'Treasury Slate', hex: '#141416', role: 'Executive dark UI', lightText: true },
      ];
    case 'techbeta':
      return [
        { name: 'Acid Lime', hex: '#DDFB38', role: 'Sprint focus field', lightText: false },
        { name: 'Mint Note', hex: '#DCFCE7', role: 'Task card surface', lightText: false },
        { name: 'Pure White', hex: '#FFFFFF', role: 'Checklist cards', lightText: false },
        { name: 'Graphite Ink', hex: '#141416', role: 'Text & device trim', lightText: true },
      ];
    case 'advertising':
      return [
        { name: 'Signal Red', hex: '#FF3B30', role: 'Primary brand & lift', lightText: true },
        { name: 'Crimson Deep', hex: '#C71910', role: 'Backdrop contrast', lightText: true },
        { name: 'Crisp Snow', hex: '#FAFAFB', role: 'Analytics canvas', lightText: false },
        { name: 'Carbon Ink', hex: '#141416', role: 'Tabular KPIs', lightText: true },
      ];
    case 'cryptotech':
      return [
        { name: 'Cosmic Violet', hex: '#8B5CF6', role: 'Primary vault glow', lightText: true },
        { name: 'Azure Chain', hex: '#2563EB', role: 'Cross-chain routes', lightText: true },
        { name: 'Frost Surface', hex: '#F4F5F7', role: 'Simulation cards', lightText: false },
        { name: 'Midnight Vault', hex: '#130C2E', role: 'Dark mode shell', lightText: true },
      ];
    case 'editortech':
      return [
        { name: 'Sky Syntax', hex: '#38BDF8', role: 'Active cursors & tabs', lightText: false },
        { name: 'Runtime Mint', hex: '#34D399', role: 'Deploy confirmation', lightText: false },
        { name: 'Clean Slate', hex: '#F8FAFC', role: 'Docs & marketing', lightText: false },
        { name: 'Editor Void', hex: '#0F1016', role: 'IDE workspace dark', lightText: true },
      ];
    case 'pulseflow':
      return [
        { name: 'Growth Emerald', hex: '#10B981', role: 'Retention & ARR', lightText: true },
        { name: 'Mint Wash', hex: '#D1FAE5', role: 'Cohort heatmaps', lightText: false },
        { name: 'Editorial Cream', hex: '#FAF9F6', role: 'Report canvas', lightText: false },
        { name: 'Pine Obsidian', hex: '#0B221D', role: 'Executive framing', lightText: true },
      ];
    default:
      return [
        { name: 'Signal Lime', hex: '#7DE917', role: 'Primary brand & CTAs', lightText: false },
        { name: 'Luminous Lime', hex: '#A8F65E', role: 'Interactive highlights', lightText: false },
        { name: 'Obsidian Surface', hex: '#14161B', role: 'Card & panel layer', lightText: true },
        { name: 'Midnight Ground', hex: '#0B0C0F', role: 'Primary canvas', lightText: true },
      ];
  }
}

function CaseStudyBoardImage({
  slide,
  index,
  projectTitle,
  onOpenZoom,
}: {
  slide: CaseStudyMediaItem;
  index: number;
  projectTitle: string;
  onOpenZoom: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex min-h-[220px] flex-col items-center justify-center border-b border-white/[0.06] bg-[#14161B] px-6 py-12 text-center last:border-b-0">
        <div className="font-display text-sm font-semibold text-white">
          Case study board 0{index + 1} could not load
        </div>
        <p className="mt-1 text-xs text-[#9CA2AF]">
          Try reloading the page or inspecting the asset from the Admin workspace.
        </p>
      </div>
    );
  }

  return (
    <figure className="group relative bg-[#0F1116]">
      {!loaded && (
        <div
          aria-hidden="true"
          className="h-[340px] sm:h-[460px] w-full animate-pulse bg-[#14161B]"
        />
      )}
      <button
        type="button"
        onClick={onOpenZoom}
        aria-label={`Inspect ${projectTitle} slide ${index + 1} in fullscreen`}
        className="relative block w-full text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7DE917]"
      >
        <img
          src={slide.url}
          alt={
            slide.caption?.trim()
              ? slide.caption.trim()
              : `${projectTitle} case study board ${index + 1}`
          }
          width={slide.width}
          height={slide.height}
          loading={index === 0 ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => {
            setLoaded(true);
            setFailed(true);
          }}
          className={`block w-full h-auto transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0 absolute inset-0'
          }`}
        />
        <span className="pointer-events-none absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B0C0F]/85 px-3 py-1.5 text-[11px] font-semibold text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
          <Maximize2 className="h-3.5 w-3.5 text-[#7DE917]" />
          <span>Expand</span>
        </span>
      </button>

      {slide.caption?.trim() && (
        <figcaption className="border-y border-white/[0.06] bg-[#14161B] px-5 sm:px-7 py-3.5 text-xs sm:text-sm leading-relaxed text-[#9CA2AF]">
          {slide.caption.trim()}
        </figcaption>
      )}
    </figure>
  );
}

export function WorkDetailPage({
  project,
  projects = PROJECTS,
  onSelectProject,
  onOpenAllWork,
  onOpenContact,
  onNavigateHome,
}: WorkDetailPageProps) {
  const isDesktopMotion = useIsDesktopMotion();
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxFullScale, setLightboxFullScale] = useState(false);

  const heroWrapRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroWrapRef,
    offset: ['start end', 'end start'],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 26]);

  const activeProjects = projects.length > 0 ? projects : PROJECTS;
  const currentIndex = activeProjects.findIndex((p) => p.id === project.id);
  const nextProject =
    activeProjects[(currentIndex >= 0 ? currentIndex + 1 : 0) % activeProjects.length] ??
    activeProjects[0];
  const siblingProjects = activeProjects.filter((p) => p.id !== project.id).slice(0, 3);

  const palette = getProjectPalette(project);
  const safeLiveUrl = safeExternalUrl(project.liveUrl, '');
  const coverImg = project.coverImage?.trim() || '';
  const caseBoards = Array.isArray(project.caseStudyImages)
    ? project.caseStudyImages.filter((item) => Boolean(item?.url?.trim()))
    : [];
  const hasUploadedMedia = Boolean(coverImg) || caseBoards.length > 0;

  const lightboxSlides: CaseStudyMediaItem[] = [
    ...(coverImg
      ? [{ url: coverImg, caption: `${project.title} — Cover Showcase` }]
      : []),
    ...caseBoards,
  ];
  const caseStartOffset = coverImg ? 1 : 0;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight' && lightboxSlides.length > 1) {
        setLightboxIndex((idx) =>
          idx === null ? null : (idx + 1) % lightboxSlides.length
        );
      } else if (e.key === 'ArrowLeft' && lightboxSlides.length > 1) {
        setLightboxIndex((idx) =>
          idx === null
            ? null
            : (idx - 1 + lightboxSlides.length) % lightboxSlides.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, lightboxSlides.length]);

  const specColumns = [
    { label: 'Role', value: project.role },
    { label: 'Timeline', value: project.quarter },
    {
      label: 'Scope',
      value:
        project.deliverables.length > 0
          ? project.deliverables.slice(0, 2).join(' · ')
          : project.tagline,
    },
    { label: 'Client & Sector', value: `${project.client} · ${project.category}` },
  ];

  const handleCopyHex = (hex: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => {});
    }
    setCopiedHex(hex);
    window.setTimeout(() => {
      setCopiedHex((prev) => (prev === hex ? null : prev));
    }, 1600);
  };

  const activeLightboxSlide =
    lightboxIndex !== null ? lightboxSlides[lightboxIndex] : null;

  return (
    <div className="relative pt-8 sm:pt-12 overflow-x-clip bg-[#0B0C0F] text-white">
      <PortfolioBackdrop variant="horizon-grid" className="opacity-70" />
      <div className="relative z-10 mx-auto max-w-[1080px] px-5 sm:px-8">
        {/* Top Breadcrumb + Pill Back Link */}
        <BreadcrumbNav
          items={[
            { label: 'Home', onClick: onNavigateHome },
            { label: 'Work', onClick: onOpenAllWork },
            { label: project.title },
          ]}
        />

        <motion.button
          type="button"
          whileHover={isDesktopMotion ? { x: -3 } : undefined}
          whileTap={{ scale: 0.97 }}
          onClick={onOpenAllWork}
          className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-[#14161B] px-4 py-1.5 text-xs font-semibold tracking-wide uppercase text-white transition-colors hover:border-[#7DE917] hover:bg-[#7DE917] hover:text-[#0B0C0F] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All projects</span>
        </motion.button>

        {/* Hero Title & Lead Summary */}
        <header className="mt-7">
          <div className="flex items-center gap-4 flex-wrap">
            <motion.span
              whileHover={isDesktopMotion ? { rotate: [0, -10, 10, 0], scale: 1.08 } : undefined}
              transition={{ duration: 0.45 }}
              className="inline-flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl border border-white/[0.1] bg-[#14161B] text-2xl sm:text-3xl shadow-md select-none"
              aria-hidden="true"
            >
              {project.icon}
            </motion.span>
            <SplitText
              text={project.title}
              delay={60}
              duration={0.55}
              splitType="words"
              from={{ opacity: 0, y: 24 }}
              to={{ opacity: 1, y: 0 }}
              textAlign="left"
              tag="h1"
              trigger="load"
              className="font-display text-[42px] sm:text-[60px] lg:text-[70px] font-bold leading-[1.03] tracking-[-0.036em] text-white text-balance"
            />
          </div>

          <p className="mt-5 max-w-[680px] text-lg sm:text-[22px] leading-[1.48] font-normal text-[#9CA2AF]">
            {project.summary}
          </p>

          {/* 4-Column Hairline Metadata Strip */}
          <div className="mt-9 border-y border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]">
            {specColumns.map((item) => (
              <div key={item.label} className="py-4 sm:px-5 first:sm:pl-0 last:sm:pr-0">
                <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-white/45">
                  {item.label}
                </div>
                <div className="mt-1.5 font-display text-sm font-semibold text-white leading-snug tabular-nums">
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          {/* Single-line outcome highlight & Actions */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-white/55">
            <p className="font-medium text-white/75">
              {project.resultHighlights[0] ?? project.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-5">
              {safeLiveUrl && (
                <a
                  href={safeLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-white/85 hover:text-[#7DE917] transition-colors whitespace-nowrap"
                >
                  <span>View live project</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#7DE917]" />
                </a>
              )}
              <button
                type="button"
                onClick={() => onOpenContact(`${project.title}-style Project`)}
                className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#7DE917] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Request similar build</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#7DE917]" />
              </button>
            </div>
          </div>
        </header>

        {/* Full-Width Hero Showcase Visual */}
        <div ref={heroWrapRef} className="mt-8">
          {coverImg ? (
            <div className="group relative overflow-hidden rounded-[26px] border border-white/[0.08] bg-[#14161B] shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
              <button
                type="button"
                onClick={() => {
                  setLightboxFullScale(false);
                  setLightboxIndex(0);
                }}
                aria-label={`Inspect ${project.title} cover in fullscreen`}
                className="block w-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7DE917]"
              >
                <img
                  src={coverImg}
                  alt={`${project.title} cover showcase`}
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto max-h-[680px] object-cover object-top block transition-transform duration-700 ease-out group-hover:scale-[1.015]"
                />
                <span className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B0C0F]/85 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors group-hover:border-[#7DE917]/60">
                  <Maximize2 className="h-3.5 w-3.5 text-[#7DE917]" />
                  <span>Full view</span>
                </span>
              </button>
            </div>
          ) : (
            <WorkDetailHeroVisual
              project={project}
              parallaxY={isDesktopMotion ? heroY : undefined}
            />
          )}
        </div>

        {/* FULL CASE STUDY PRESENTATION (BEHANCE-STYLE FULL-WIDTH STACK) */}
        {caseBoards.length > 0 && (
          <section
            aria-label="Full Case Study Visual Presentation"
            className="mt-16 sm:mt-20 pt-10 border-t border-white/[0.08]"
          >
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7DE917]">
                  Case study presentation
                </h2>
                <p className="mt-1.5 font-display text-xl sm:text-2xl font-medium tracking-tight text-white">
                  Full project breakdown ({caseBoards.length} high-resolution board
                  {caseBoards.length > 1 ? 's' : ''})
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLightboxFullScale(false);
                  setLightboxIndex(caseStartOffset);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-[#14161B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-[#7DE917] hover:text-[#7DE917] cursor-pointer whitespace-nowrap"
              >
                <Maximize2 className="h-3.5 w-3.5 text-[#7DE917]" />
                <span>Inspect fullscreen</span>
              </button>
            </div>

            <div className="overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#0F1116] shadow-[0_28px_72px_rgba(0,0,0,0.55)]">
              {caseBoards.map((slide, idx) => (
                <CaseStudyBoardImage
                  key={`${slide.url}-${idx}`}
                  slide={slide}
                  index={idx}
                  projectTitle={project.title}
                  onOpenZoom={() => {
                    setLightboxFullScale(false);
                    setLightboxIndex(caseStartOffset + idx);
                  }}
                />
              ))}
            </div>
          </section>
        )}

        {/* SECTION 1: THE BRIEF */}
        {(project.challenge.trim() || project.overviewPoints.length > 0 || !hasUploadedMedia) && (
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-20 sm:mt-24 pt-12 border-t border-white/[0.08]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <div className="lg:col-span-4">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7DE917]">
                The brief
              </h2>
            </div>

            <div className="lg:col-span-8 space-y-5">
              {project.challenge.trim() && (
                <p className="font-display text-xl sm:text-[26px] font-medium leading-[1.38] tracking-[-0.02em] text-white">
                  {project.challenge}
                </p>
              )}
              {project.overviewPoints.length > 0 && (
                <p className="text-[15px] sm:text-base leading-[1.75] text-[#9CA2AF]">
                  {project.overviewPoints.slice(0, 2).join(' ')}
                </p>
              )}
            </div>
          </div>

          {!hasUploadedMedia && (
            <>
              {/* 2-Column Visual Pair */}
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
                <motion.div
                  whileHover={isDesktopMotion ? { y: -4 } : undefined}
                  transition={{ duration: 0.2 }}
                  className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 sm:p-7 flex flex-col justify-between min-h-[260px]"
                >
                  <div className="flex items-center justify-between text-xs font-medium text-white/45">
                    <span>Close-range detail</span>
                    <span className="tabular-nums">{project.quarter}</span>
                  </div>
                  <div className="my-5 rounded-2xl border border-white/[0.08] bg-[#1B1E25] p-5 shadow-[0_12px_28px_rgba(0,0,0,0.4)]">
                    <div className="flex items-center gap-3">
                      <span
                        className="h-9 w-9 rounded-xl flex items-center justify-center font-display font-bold text-sm shrink-0"
                        style={{
                          backgroundColor: project.accentColor,
                          color: project.accentColor === '#DDFB38' ? '#0B0C0F' : '#FFFFFF',
                        }}
                      >
                        {project.title.charAt(0)}
                      </span>
                      <div>
                        <div className="font-display text-sm font-bold text-white">
                          {project.title} · Micro-components
                        </div>
                        <div className="text-xs text-white/55">{project.tagline}</div>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      {project.deliverables.slice(0, 2).map((deliv) => (
                        <div
                          key={deliv}
                          className="rounded-xl border border-white/[0.06] bg-[#14161B] px-3 py-2 text-xs font-medium text-white/85"
                        >
                          {deliv}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="text-xs text-white/50">
                    Built for zero-friction scannability on dense mobile screens.
                  </div>
                </motion.div>

                <motion.div
                  whileHover={isDesktopMotion ? { y: -4 } : undefined}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden rounded-[24px] border border-white/[0.08]"
                >
                  <WorkCardBannerVisual project={project} />
                </motion.div>
              </div>

              <p className="mt-3 text-xs text-white/45">
                Read effortlessly from a few inches away on mobile, and across large desktop screens.
              </p>
            </>
          )}
        </motion.section>
        )}

        {/* SECTION 2: APPROACH */}
        {(project.solution.trim() || project.executionNotes.length > 0 || !hasUploadedMedia) && (
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-20 sm:mt-24 pt-12 border-t border-white/[0.08]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <div className="lg:col-span-4">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7DE917]">
                Approach
              </h2>
            </div>

            <div className="lg:col-span-8">
              {project.solution.trim() && (
                <p className="font-display text-xl sm:text-[26px] font-medium leading-[1.38] tracking-[-0.02em] text-white">
                  {project.solution}
                </p>
              )}
            </div>
          </div>

          {!hasUploadedMedia && (
            <div className="mt-10">
              <GalleryWideWebSpread project={project} />
              <p className="mt-3 text-xs text-white/45">
                Core system architecture balancing brand personality with {project.fontName} clarity.
              </p>
            </div>
          )}

          {/* Right-Aligned Follow-Up Prose */}
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
            <div className="lg:col-start-5 lg:col-span-8 space-y-4">
              {project.executionNotes.map((note) => (
                <p
                  key={note}
                  className="text-[15px] sm:text-base leading-[1.75] text-[#9CA2AF]"
                >
                  {note}
                </p>
              ))}
            </div>
          </div>

          {!hasUploadedMedia && (
            <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
              {palette.map((swatch, idx) => {
                const isCopied = copiedHex === swatch.hex;
                return (
                  <motion.button
                    key={swatch.name}
                    type="button"
                    onClick={() => handleCopyHex(swatch.hex)}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={MOBILE_SAFE_VIEWPORT}
                    transition={{ duration: 0.35, delay: idx * 0.05 }}
                    whileHover={isDesktopMotion ? { y: -4 } : undefined}
                    aria-label={`Copy ${swatch.name} hex color ${swatch.hex}`}
                    className="group text-left rounded-2xl border border-white/[0.08] bg-[#14161B] overflow-hidden shadow-[0_10px_28px_rgba(0,0,0,0.4)] transition-colors hover:border-[#7DE917]/50 cursor-pointer"
                  >
                    <div
                      className="h-24 sm:h-28 w-full relative flex items-end justify-end p-3"
                      style={{ backgroundColor: swatch.hex }}
                    >
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-mono font-medium backdrop-blur-xs transition-opacity ${
                          swatch.lightText
                            ? 'bg-black/45 text-white'
                            : 'bg-white/85 text-[#0B0C0F]'
                        } ${isCopied ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>{swatch.hex}</span>
                          </>
                        )}
                      </span>
                    </div>
                    <div className="p-3.5 bg-[#14161B]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-semibold text-white">
                          {swatch.name}
                        </span>
                        <span className="font-mono text-[11px] text-white/45 tabular-nums">
                          {swatch.hex}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-white/55">{swatch.role}</div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}
        </motion.section>
        )}

        {/* SECTION 3: DETAILS */}
        {(project.deliverables.length > 0 || project.overviewPoints.length > 0 || !hasUploadedMedia) && (
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-20 sm:mt-24 pt-12 border-t border-white/[0.08]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <div className="lg:col-span-4">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7DE917]">
                Details
              </h2>
            </div>

            <div className="lg:col-span-8">
              {project.deliverables.length > 0 && (
                <p className="font-display text-xl sm:text-[26px] font-medium leading-[1.38] tracking-[-0.02em] text-white">
                  Carried consistently across {project.deliverables.join(', ').toLowerCase()}—keeping every interaction predictable and unmistakably on brand.
                </p>
              )}
            </div>
          </div>

          {!hasUploadedMedia && (
            <div className="mt-10">
              <GalleryAccentShowcase project={project} />
              <p className="mt-3 text-xs text-white/45">
                System execution across mobile, dashboard states, and marketing surfaces for {project.client}.
              </p>
            </div>
          )}

          {/* 2-Column Visual Grid Row 1: Typography Specimen + Architecture Checklist */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            <motion.div
              whileHover={isDesktopMotion ? { y: -4 } : undefined}
              transition={{ duration: 0.2 }}
              className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-7 text-white flex flex-col justify-between min-h-[265px]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7DE917]">
                    Typography
                  </div>
                  <div className="mt-1.5 font-display text-2xl font-semibold text-white">
                    {project.fontName}
                  </div>
                </div>
                <span className="text-xs font-mono text-white/55 tabular-nums">400 / 600 / 700</span>
              </div>

              <div className="my-5 font-display text-[72px] sm:text-[84px] font-bold leading-none tracking-tight select-none">
                <span>A</span>
                <span style={{ color: project.accentColor }}>a</span>
                <span className="ml-4 text-3xl sm:text-4xl font-normal text-white/35 tabular-nums">
                  0123456789
                </span>
              </div>

              <div className="text-xs text-white/60">
                Optical display tracking paired with tabular lining figures for crisp scanning.
              </div>
            </motion.div>

            <motion.div
              whileHover={isDesktopMotion ? { y: -4 } : undefined}
              transition={{ duration: 0.2 }}
              className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-7 flex flex-col justify-between min-h-[265px]"
            >
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/50">
                Key Deliverables &amp; Craft Notes
              </div>
              <ol className="my-4 divide-y divide-white/[0.06]">
                {project.overviewPoints.map((point, idx) => (
                  <li key={point} className="py-2.5 flex items-start gap-3 text-xs sm:text-[13px] leading-relaxed text-[#9CA2AF]">
                    <span className="font-display font-bold text-[#7DE917] tabular-nums shrink-0">
                      0{idx + 1}
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ol>
              <div className="text-xs font-medium text-white/45">
                Delivered end to end by {project.role}.
              </div>
            </motion.div>
          </div>

          {/* 2-Column Visual Grid Row 2: Component Collage + Pattern System */}
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
            <motion.div
              whileHover={isDesktopMotion ? { y: -4 } : undefined}
              transition={{ duration: 0.2 }}
              className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 flex flex-col justify-between min-h-[260px]"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold text-white">
                  Responsive Token Matrix
                </span>
                <span className="text-xs text-white/45">{project.category}</span>
              </div>
              <div className="my-4 grid grid-cols-2 gap-3">
                {project.deliverables.map((item, idx) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-white/[0.07] bg-[#1B1E25] p-4 flex flex-col justify-between min-h-[82px]"
                  >
                    <span className="text-[11px] font-mono text-[#7DE917] tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="font-display text-sm font-semibold text-white">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
              <div className="text-xs text-white/45">
                Shared spacing scale and interactive states across desktop and mobile.
              </div>
            </motion.div>

            <motion.div
              whileHover={isDesktopMotion ? { y: -4 } : undefined}
              transition={{ duration: 0.2 }}
              className="rounded-[24px] border border-white/[0.08] p-6 flex flex-col justify-between min-h-[260px] text-white"
              style={{
                background:
                  project.backdropType === 'techbeta'
                    ? '#DDFB38'
                    : `linear-gradient(135deg, ${project.accentColor} 0%, #14161B 100%)`,
                color: project.backdropType === 'techbeta' ? '#0B0C0F' : '#FFFFFF',
              }}
            >
              <div className="flex items-center justify-between text-xs font-semibold opacity-85">
                <span>{project.title} Pattern System</span>
                <span className="tabular-nums">{project.quarter}</span>
              </div>

              <div className="my-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-white/10 bg-[#14161B]/90 p-3 text-white shadow-xs">
                  <div className="text-[10px] font-medium text-white/55">Brand Mark</div>
                  <div className="mt-2 font-display text-lg font-bold">{project.icon}</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0B0C0F] p-3 text-white shadow-xs">
                  <div className="text-[10px] text-white/55">Primary KPI</div>
                  <div className="mt-2 font-display text-base font-bold text-[#7DE917] tabular-nums">
                    {project.outcomes[0]?.value}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#14161B]/90 p-3 text-white shadow-xs">
                  <div className="text-[10px] font-medium text-white/55">Typeface</div>
                  <div className="mt-2 font-display text-xs font-bold leading-tight">
                    {project.fontName}
                  </div>
                </div>
              </div>

              <div className="text-xs opacity-85">
                Modular templates ready for rapid product and marketing expansion.
              </div>
            </motion.div>
          </div>

          <p className="mt-3 text-xs text-white/45">
            Interface tiles, typographic hierarchy, and deliverable modules from one cohesive system.
          </p>
        </motion.section>
        )}

        {/* SECTION 4: RESULTS */}
        {(project.resultsSummary.trim() ||
          project.resultHighlights.length > 0 ||
          project.outcomes.length > 0 ||
          !hasUploadedMedia) && (
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-20 sm:mt-24 pt-12 border-t border-white/[0.08]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <div className="lg:col-span-4">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7DE917]">
                Results
              </h2>
            </div>

            <div className="lg:col-span-8 space-y-5">
              <p className="font-display text-xl sm:text-[26px] font-medium leading-[1.38] tracking-[-0.02em] text-white">
                {project.resultsSummary}
              </p>
              <ul className="space-y-2.5 text-[15px] leading-[1.7] text-[#9CA2AF]">
                {project.resultHighlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2.5">
                    <span
                      className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7DE917]"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 3 Giant Tabular Metric Counters */}
          {project.outcomes.length > 0 && (
            <div className="mt-12 pt-8 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-8">
              {project.outcomes.map((outcome, idx) => (
                <motion.div
                  key={outcome.label}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={MOBILE_SAFE_VIEWPORT}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                >
                  <div className="font-display text-[42px] sm:text-[52px] font-bold leading-none tracking-[-0.03em] text-white tabular-nums">
                    <NumberTicker valueStr={outcome.value} />
                  </div>
                  <div className="mt-2.5 text-sm font-medium text-white/55">
                    {outcome.label}
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* 2-Up Bottom Proof Visuals */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
            <motion.div
              whileHover={isDesktopMotion ? { y: -4 } : undefined}
              transition={{ duration: 0.2 }}
              className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 flex flex-col justify-between min-h-[225px]"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-white/45">
                <span>Production Launch Summary</span>
                <span>{project.client}</span>
              </div>
              <div className="my-4 font-display text-lg font-semibold leading-snug text-white">
                “{project.headlineMockup || project.tagline}”
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/[0.08] text-xs text-white/55">
                <span>{project.sublineMockup || `${project.role} · ${project.quarter}`}</span>
              </div>
            </motion.div>

            <motion.div
              whileHover={isDesktopMotion ? { y: -4 } : undefined}
              transition={{ duration: 0.2 }}
              className="relative overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 flex flex-col justify-between min-h-[225px]"
            >
              <BorderBeam durationSec={10} />
              <div className="relative z-10 text-xs font-semibold text-[#7DE917]">
                Ready to craft a similar outcome?
              </div>
              <div className="relative z-10 my-4">
                <div className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Let&apos;s build your next {project.category} flagship
                </div>
                <p className="mt-1.5 text-xs sm:text-sm text-[#9CA2AF]">
                  End-to-end UX research, product design, and high-craft execution.
                </p>
              </div>
              <div className="relative z-10">
                <MagneticButton
                  onClick={() => onOpenContact(`${project.title}-style Project`)}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#7DE917] py-1.5 pl-5 pr-1.5 text-xs sm:text-sm font-semibold text-[#0B0C0F] shadow-[0_12px_28px_rgba(125,233,23,0.28)] transition-colors hover:bg-[#93F334]"
                >
                  <span>Request similar build</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </MagneticButton>
              </div>
            </motion.div>
          </div>
          <p className="mt-3 text-xs text-white/45">
            Verified post-launch metrics across conversion, engagement, and team publishing speed.
          </p>
        </motion.section>
        )}

        {/* Bottom Case Study Footer Bar */}
        <nav
          aria-label="Case study pagination"
          className="mt-16 sm:mt-20 pt-8 pb-12 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-6"
        >
          <motion.button
            type="button"
            whileHover={isDesktopMotion ? { x: -3 } : undefined}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenAllWork}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/[0.14] bg-[#14161B] px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:border-[#7DE917] hover:bg-[#7DE917] hover:text-[#0B0C0F] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All projects</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={isDesktopMotion ? { x: 4 } : undefined}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectProject(nextProject)}
            className="group text-left sm:text-right cursor-pointer"
          >
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/45">
              Next project
            </div>
            <div className="mt-1 inline-flex items-center gap-2 font-display text-2xl sm:text-[28px] font-bold tracking-tight text-white transition-colors group-hover:text-[#7DE917]">
              <span>{nextProject.title}</span>
              <ArrowRight className="h-5 w-5 text-[#7DE917] transition-transform duration-200 group-hover:translate-x-1" />
            </div>
          </motion.button>
        </nav>
      </div>

      {/* Bottom Latest Projects Band */}
      <section className="mt-6 border-t border-white/[0.08] bg-[#111318] py-16 sm:py-20">
        <div className="mx-auto max-w-[1080px] px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-[40px] font-bold tracking-[-0.025em] text-white">
              More case studies<span className="text-[#7DE917]">.</span>
            </h2>

            <motion.button
              type="button"
              whileHover={isDesktopMotion ? { x: 4 } : undefined}
              onClick={onOpenAllWork}
              className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-white hover:text-[#7DE917] transition-colors cursor-pointer"
            >
              <ArrowUpRight className="h-4 w-4 text-[#7DE917]" />
              <span>View all projects</span>
            </motion.button>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {siblingProjects.map((sibling, idx) => (
              <motion.article
                key={sibling.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={MOBILE_SAFE_VIEWPORT}
                transition={{ duration: 0.42, delay: idx * 0.06 }}
                whileHover={isDesktopMotion ? { y: -5 } : undefined}
                onClick={() => onSelectProject(sibling)}
                className="group cursor-pointer rounded-[24px] border border-white/[0.08] bg-[#14161B] p-4 shadow-[0_12px_32px_rgba(0,0,0,0.45)] transition-colors hover:border-[#7DE917]/45"
              >
                <LatestProjectThumbVisual project={sibling} />

                <div className="mt-4 flex items-center justify-between gap-2 text-xs text-white/45">
                  <span>{sibling.category}</span>
                  <span className="tabular-nums">{sibling.quarter}</span>
                </div>
                <h3 className="mt-1 font-display text-xl font-semibold text-white group-hover:text-[#7DE917] transition-colors">
                  {sibling.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs sm:text-sm leading-relaxed text-[#9CA2AF]">
                  {sibling.summary}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Fullscreen Zoom Lightbox Modal for Case Study Images */}
      {lightboxIndex !== null && activeLightboxSlide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} Fullscreen Image Viewer`}
          className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-md"
          onClick={() => setLightboxIndex(null)}
        >
          {/* Sticky Top Bar */}
          <div
            className="flex items-center justify-between gap-4 border-b border-white/[0.1] bg-[#0B0C0F]/90 px-4 sm:px-6 py-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <span className="font-mono text-xs font-semibold text-[#7DE917] tabular-nums">
                {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                {String(lightboxSlides.length).padStart(2, '0')}
              </span>
              <span className="text-xs sm:text-sm font-medium text-white truncate">
                {activeLightboxSlide.caption?.trim() || project.title}
              </span>
              {activeLightboxSlide.width && activeLightboxSlide.height ? (
                <span className="hidden sm:inline text-[11px] text-white/50 tabular-nums">
                  {activeLightboxSlide.width} × {activeLightboxSlide.height} px
                  {activeLightboxSlide.sizeBytes
                    ? ` · ${formatFileSize(activeLightboxSlide.sizeBytes)}`
                    : ''}
                </span>
              ) : null}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setLightboxFullScale((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-[#14161B] px-3.5 py-1.5 text-xs font-semibold text-white hover:border-[#7DE917] hover:text-[#7DE917] cursor-pointer whitespace-nowrap"
              >
                {lightboxFullScale ? (
                  <>
                    <ZoomOut className="h-3.5 w-3.5 text-[#7DE917]" />
                    <span>Fit width</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-3.5 w-3.5 text-[#7DE917]" />
                    <span>100% Zoom</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close fullscreen viewer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.14] bg-[#14161B] text-white hover:border-[#7DE917] hover:bg-[#7DE917] hover:text-[#0B0C0F] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Scrollable High-Resolution Canvas */}
          <div className="relative flex-1 overflow-auto p-3 sm:p-6">
            <div
              className={
                lightboxFullScale
                  ? 'mx-auto w-max'
                  : 'mx-auto flex min-h-full max-w-[1280px] items-center justify-center'
              }
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={activeLightboxSlide.url}
                alt={activeLightboxSlide.caption?.trim() || `${project.title} showcase`}
                referrerPolicy="no-referrer"
                className={
                  lightboxFullScale
                    ? 'block w-auto max-w-none rounded-lg shadow-2xl'
                    : 'block w-full h-auto rounded-lg shadow-2xl'
                }
              />
            </div>

            {lightboxSlides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(
                      (lightboxIndex - 1 + lightboxSlides.length) %
                        lightboxSlides.length
                    );
                  }}
                  aria-label="Previous slide"
                  className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#0B0C0F]/85 text-white shadow-xl backdrop-blur-sm hover:border-[#7DE917] hover:text-[#7DE917] cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex((lightboxIndex + 1) % lightboxSlides.length);
                  }}
                  aria-label="Next slide"
                  className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#0B0C0F]/85 text-white shadow-xl backdrop-blur-sm hover:border-[#7DE917] hover:text-[#7DE917] cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
