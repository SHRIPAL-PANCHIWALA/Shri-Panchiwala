import React, { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useTransform,
} from 'motion/react';
import { PROJECTS, ProjectItem } from '../data/portfolioData';
import { WorkCardBannerVisual } from './MockupVisuals';
import { BreadcrumbNav } from './BreadcrumbNav';
import {
  BorderBeam,
  MagneticButton,
  PortfolioBackdrop,
} from './MotionWrappers';
import SplitText from './SplitText';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';

interface WorkPageProps {
  projects?: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
  onOpenAbout: () => void;
  onOpenContact: (preselectedService?: string) => void;
  onNavigateHome?: () => void;
}

const WORK_CATEGORIES: Array<'All' | ProjectItem['category']> = [
  'All',
  'Fintech',
  'SaaS',
  'Agency',
  'Mobile',
];

function WorkProjectCard({
  project,
  index,
  isDesktopMotion,
  onSelectProject,
}: {
  project: ProjectItem;
  index: number;
  isDesktopMotion: boolean;
  onSelectProject: (project: ProjectItem) => void;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const mouseX = useMotionValue(-220);
  const mouseY = useMotionValue(-220);
  const spotlight = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, rgba(125,233,23,0.12), transparent 70%)`;

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });
  const deviceY = useTransform(scrollYProgress, [0, 0.5, 1], [16, 0, -16]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!isDesktopMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <motion.article
      ref={cardRef}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.36,
        delay: Math.min(index, 5) * 0.04,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={isDesktopMotion ? { y: -6 } : undefined}
      onMouseMove={handleMouseMove}
      onClick={() => onSelectProject(project)}
      className="group relative overflow-hidden flex flex-col justify-between rounded-[28px] border border-white/[0.08] bg-[#14161B] p-5 sm:p-6 shadow-[0_14px_40px_rgba(0,0,0,0.45)] transition-all duration-300 hover:border-[#7DE917]/45 hover:bg-[#171920] hover:shadow-[0_24px_60px_rgba(0,0,0,0.65)] cursor-pointer"
    >
      {isDesktopMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: spotlight }}
        />
      )}
      <BorderBeam
        durationSec={9}
        hoverOnly
        className="opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      <div className="relative z-10">
        <WorkCardBannerVisual
          project={project}
          deviceY={isDesktopMotion ? deviceY : undefined}
        />

        <h2 className="mt-5 font-display text-2xl font-medium tracking-[-0.02em] text-white transition-colors group-hover:text-[#7DE917]">
          {project.title}
        </h2>

        <p className="mt-2 line-clamp-2 text-sm leading-[1.65] text-[#9CA2AF]">
          {project.summary}
        </p>
      </div>

      <div className="relative z-10 mt-6 flex items-center justify-between pt-2 text-xs font-medium">
        <span className="text-white/45 tabular-nums">{project.quarter}</span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-white transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#7DE917]">
          <ArrowUpRight className="h-3.5 w-3.5 text-[#7DE917]" />
          <span>View project</span>
        </span>
      </div>
    </motion.article>
  );
}

export function WorkPage({
  projects = PROJECTS,
  onSelectProject,
  onOpenAbout,
  onOpenContact,
  onNavigateHome,
}: WorkPageProps) {
  const [activeCategory, setActiveCategory] =
    useState<'All' | ProjectItem['category']>('All');
  const isDesktopMotion = useIsDesktopMotion();

  const activeProjects = projects.length > 0 ? projects : PROJECTS;
  const filteredProjects =
    activeCategory === 'All'
      ? activeProjects
      : activeProjects.filter((p) => p.category === activeCategory);

  return (
    <div className="relative pt-10 sm:pt-14 pb-20 sm:pb-24 overflow-x-clip bg-[#0B0C0F]">
      <PortfolioBackdrop variant="dot-grid" />
      <div className="relative z-10 mx-auto max-w-[1040px] px-5 sm:px-8">
        <BreadcrumbNav
          items={[
            { label: 'Home', onClick: onNavigateHome },
            { label: 'Work' },
          ]}
        />

        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <SplitText
            text="My recent work."
            delay={70}
            duration={0.55}
            splitType="words"
            from={{ opacity: 0, y: 24 }}
            to={{ opacity: 1, y: 0 }}
            textAlign="left"
            tag="h1"
            trigger="load"
            accentColor="#7DE917"
            className="font-display text-[44px] sm:text-[58px] lg:text-[64px] font-medium leading-[1.06] tracking-[-0.036em] text-white"
          />

          <MagneticButton
            onClick={onOpenAbout}
            className="inline-flex w-fit items-center gap-2.5 rounded-full border border-white/[0.12] bg-[#14161B] py-1.5 pl-6 pr-1.5 text-sm font-medium text-white shadow-[0_14px_32px_rgba(0,0,0,0.45)] transition-colors hover:border-[#7DE917]/50 shrink-0"
          >
            <span>More about me</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#7DE917] text-[#0B0C0F]">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </MagneticButton>
        </div>

        {/* Category Filter Bar */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
          <div className="flex flex-wrap items-center gap-2">
            {WORK_CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              const count =
                category === 'All'
                  ? activeProjects.length
                  : activeProjects.filter((p) => p.category === category).length;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'text-[#0B0C0F]'
                      : 'border border-white/[0.08] bg-[#14161B] text-white/65 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="work-category-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#7DE917] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">
                    {category} ({count})
                  </span>
                </button>
              );
            })}
          </div>
          <span className="text-xs font-medium text-white/45 tabular-nums">
            Showing {filteredProjects.length} case studies
          </span>
        </div>

        {/* 2-Column Portfolio Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-7">
          {filteredProjects.map((project, index) => (
            <WorkProjectCard
              key={project.id}
              project={project}
              index={index}
              isDesktopMotion={isDesktopMotion}
              onSelectProject={onSelectProject}
            />
          ))}
        </div>

        {/* Bottom Obsidian Rounded CTA Card */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden mt-14 sm:mt-16 rounded-[32px] border border-white/[0.09] bg-[#14161B] px-6 py-14 sm:py-16 text-center text-white shadow-[0_28px_70px_rgba(0,0,0,0.55)]"
        >
          <PortfolioBackdrop variant="aurora" />
          <BorderBeam durationSec={10} />

          <motion.div
            animate={isDesktopMotion ? { rotate: [0, -8, 8, 0] } : undefined}
            transition={{ repeat: Infinity, repeatDelay: 3.5, duration: 0.9 }}
            className="relative z-10 text-4xl inline-block"
            aria-hidden="true"
          >
            🤝🏼
          </motion.div>

          <h2 className="relative z-10 mt-4 font-display text-3xl sm:text-[42px] font-medium tracking-[-0.025em] text-white">
            Let&apos;s work together<span className="text-[#7DE917]">!</span>
          </h2>

          <p className="relative z-10 mx-auto mt-3 max-w-[440px] text-sm sm:text-[15px] leading-[1.65] text-[#9CA2AF]">
            Have an upcoming product launch, SaaS redesign, or brand flagship in mind?
            Let&apos;s craft something clear and unforgettable.
          </p>

          <div className="relative z-10 mt-8 flex justify-center">
            <MagneticButton
              onClick={() => onOpenContact()}
              className="inline-flex items-center gap-2.5 rounded-full bg-[#7DE917] py-1.5 pl-6 pr-1.5 text-sm font-semibold text-[#0B0C0F] shadow-[0_12px_32px_rgba(125,233,23,0.3)] transition-colors hover:bg-[#93F334]"
            >
              <span>Contact me</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </MagneticButton>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
