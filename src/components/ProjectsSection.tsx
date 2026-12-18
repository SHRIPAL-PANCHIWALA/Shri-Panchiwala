import React, { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useTransform,
} from 'motion/react';
import { PROJECTS, ProjectItem } from '../data/portfolioData';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';
import {
  BorderBeam,
  MagneticAnchor,
  PortfolioBackdrop,
} from './MotionWrappers';
import { ProjectMockupCanvas } from './MockupVisuals';
import { CursorText, type CursorActor } from './CursorText';

const PROJECTS_CURSORS: CursorActor[] = [
  {
    id: 'proj-design',
    name: 'Design',
    color: '#7DE917',
    comment: 'Case study',
    startX: -36,
    startY: -24,
    anchor: 'top-left',
    delay: 0.25,
  },
  {
    id: 'proj-qa',
    name: 'QA',
    color: '#FBBF24',
    comment: 'Approved',
    startX: 34,
    startY: 24,
    anchor: 'bottom-right',
    delay: 0.8,
  },
];

interface ProjectsSectionProps {
  projects?: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
  onBrowseAllProjects: () => void;
}

function quarterToIsoDate(quarter: string): string {
  const match = quarter.match(/Q([1-4])\s*(\d{4})/i);
  if (!match) return '2025-01';
  const monthMap: Record<string, string> = {
    '1': '01',
    '2': '04',
    '3': '07',
    '4': '10',
  };
  return `${match[2]}-${monthMap[match[1]] || '01'}`;
}

function ProjectCard({
  project,
  index,
  total,
  isDesktopMotion,
  onSelectProject,
}: {
  project: ProjectItem;
  index: number;
  total: number;
  isDesktopMotion: boolean;
  onSelectProject: (project: ProjectItem) => void;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const mouseX = useMotionValue(-220);
  const mouseY = useMotionValue(-220);
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${mouseX}px ${mouseY}px, rgba(125,233,23,0.12), transparent 72%)`;

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });

  // Parallax motion for the tilted laptop/tablet inside each project frame (desktop only)
  const deviceY = useTransform(scrollYProgress, [0, 0.5, 1], [30, 0, -24]);
  const deviceRotate = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    index === 1 ? [5, 2, -1.5] : [-7, -3.5, -0.5]
  );
  // Subtle depth scale when scrolling past sticky stacked cards (desktop only)
  const cardScale = useTransform(
    scrollYProgress,
    [0, 0.25, 0.78, 1],
    [0.97, 1, 1, index === total - 1 ? 1 : 0.96]
  );

  const stickyOffsets = ['lg:top-24', 'lg:top-28', 'lg:top-32'];
  const stickyClass = stickyOffsets[index] ?? 'lg:top-28';
  const projectHref = `/work/${encodeURIComponent(project.id)}`;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!isDesktopMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <motion.article
      ref={cardRef}
      style={isDesktopMotion ? { scale: cardScale, zIndex: index + 1 } : { zIndex: index + 1 }}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={MOBILE_SAFE_VIEWPORT}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onClick={() => onSelectProject(project)}
      className={`group relative overflow-hidden ${stickyClass} lg:sticky grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch rounded-[32px] border border-white/[0.08] bg-[#14161B] p-6 sm:p-8 lg:p-10 shadow-[0_24px_65px_rgba(0,0,0,0.5)] transition-all duration-300 hover:border-[#7DE917]/45 hover:bg-[#171920] hover:shadow-[0_28px_75px_rgba(0,0,0,0.7)] cursor-pointer`}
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
      {/* Left column: Top title+quarter, Bottom description+CTA */}
      <div className="relative z-10 lg:col-span-5 flex flex-col justify-between py-2 sm:py-3">
        <div>
          <h3
            id={`project-${project.id}`}
            className="font-display text-3xl sm:text-[36px] font-bold tracking-[-0.02em] text-white group-hover:text-white transition-colors"
          >
            {project.title}
          </h3>
          <div className="mt-2 text-[15px] font-medium text-white/50 tabular-nums">
            <time dateTime={quarterToIsoDate(project.quarter)}>{project.quarter}</time>
          </div>
        </div>

        <div className="mt-10 lg:mt-0">
          <p className="max-w-[380px] text-[15px] sm:text-base leading-[1.68] text-[#9CA2AF]">
            {project.summary}
          </p>

          <div className="mt-6">
            <a
              href={projectHref}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onSelectProject(project);
              }}
              className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-white transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#7DE917]"
            >
              <ArrowUpRight className="h-4 w-4 text-[#7DE917]" />
              <span>View {project.title} case study</span>
            </a>
          </div>
        </div>
      </div>

      {/* Right column: Vibrant Showcase Container with Scroll Parallax Device */}
      <div className="relative z-10 lg:col-span-7">
        <ProjectMockupCanvas
          project={project}
          deviceY={isDesktopMotion ? deviceY : undefined}
          deviceRotate={isDesktopMotion ? deviceRotate : undefined}
        />
      </div>
    </motion.article>
  );
}

export function ProjectsSection({
  projects = PROJECTS,
  onSelectProject,
  onBrowseAllProjects,
}: ProjectsSectionProps) {
  const isDesktopMotion = useIsDesktopMotion();
  const activeProjects = projects.length > 0 ? projects : PROJECTS;
  const featuredProjects = activeProjects.filter((p) => p.featured);

  return (
    <section id="projects" className="relative py-12 sm:py-20 bg-[#0B0C0F] overflow-x-clip">
      <PortfolioBackdrop variant="dot-grid" className="opacity-55" />
      <div className="relative z-10 mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* Header row */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-10 sm:mb-12"
        >
          <h2
            id="projects-heading"
            className="pt-4 sm:pt-5 font-display text-3xl sm:text-[42px] font-bold leading-[1.25] tracking-[-0.025em] text-white"
          >
            Selected{' '}
            <CursorText
              text="Product Design"
              highlightColor="#7DE917"
              cursors={PROJECTS_CURSORS}
              textClassName="text-white"
            />{' '}
            Projects<span className="text-[#7DE917]">.</span>
          </h2>
          <MagneticAnchor
            href="/work"
            strength={0.2}
            onClick={(e) => {
              e.preventDefault();
              onBrowseAllProjects();
            }}
            className="inline-flex w-fit items-center gap-2.5 rounded-full border border-white/[0.12] bg-[#14161B] py-2 pl-6 pr-2 text-sm font-semibold text-white shadow-sm transition-colors hover:border-[#7DE917]/50"
          >
            <span>Browse all projects</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#7DE917] text-[#0B0C0F]">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </MagneticAnchor>
        </motion.div>

        {/* Stacked obsidian split cards with sticky scroll deck + internal device parallax */}
        <div className="space-y-8 lg:space-y-12">
          {featuredProjects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              total={featuredProjects.length}
              isDesktopMotion={isDesktopMotion}
              onSelectProject={onSelectProject}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
