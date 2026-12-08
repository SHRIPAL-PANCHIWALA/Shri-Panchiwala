import React, { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { PROJECTS, ProjectItem } from '../data/portfolioData';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';
import { ProjectMockupCanvas } from './MockupVisuals';

interface ProjectsSectionProps {
  projects?: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
  onBrowseAllProjects: () => void;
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

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });

  // Parallax motion for the tilted laptop/tablet inside each project frame (desktop only)
  const deviceY = useTransform(scrollYProgress, [0, 0.5, 1], [28, 0, -22]);
  const deviceRotate = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    index === 1 ? [5, 2, -1] : [-7, -3.5, -0.5]
  );
  // Subtle depth scale when scrolling past sticky stacked cards (desktop only)
  const cardScale = useTransform(
    scrollYProgress,
    [0, 0.25, 0.78, 1],
    [0.97, 1, 1, index === total - 1 ? 1 : 0.96]
  );

  const stickyOffsets = ['lg:top-24', 'lg:top-28', 'lg:top-32'];
  const stickyClass = stickyOffsets[index] ?? 'lg:top-28';

  return (
    <motion.article
      ref={cardRef}
      style={isDesktopMotion ? { scale: cardScale, zIndex: index + 1 } : { zIndex: index + 1 }}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={MOBILE_SAFE_VIEWPORT}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => onSelectProject(project)}
      className={`group ${stickyClass} lg:sticky grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch rounded-[32px] border border-white/[0.08] bg-[#14161B] p-6 sm:p-8 lg:p-10 shadow-[0_24px_65px_rgba(0,0,0,0.5)] transition-all duration-300 hover:border-[#FF7A1A]/45 hover:bg-[#171920] hover:shadow-[0_28px_75px_rgba(0,0,0,0.7)] cursor-pointer`}
    >
      {/* Left column: Top title+quarter, Bottom description+CTA */}
      <div className="lg:col-span-5 flex flex-col justify-between py-2 sm:py-3">
        <div>
          <h3 className="font-display text-3xl sm:text-[36px] font-bold tracking-[-0.02em] text-white group-hover:text-white transition-colors">
            {project.title}
          </h3>
          <div className="mt-2 text-[15px] font-medium text-white/50 tabular-nums">
            {project.quarter}
          </div>
        </div>

        <div className="mt-10 lg:mt-0">
          <p className="max-w-[380px] text-[15px] sm:text-base leading-[1.68] text-[#9CA2AF]">
            {project.summary}
          </p>

          <div className="mt-6">
            <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-white transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#FF7A1A]">
              <ArrowUpRight className="h-4 w-4 text-[#FF7A1A]" />
              <span>View project</span>
            </span>
          </div>
        </div>
      </div>

      {/* Right column: Vibrant Showcase Container with Scroll Parallax Device */}
      <div className="lg:col-span-7">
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
    <section id="projects" className="py-12 sm:py-20 bg-[#0B0C0F]">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* Header row */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-10 sm:mb-12"
        >
          <h2 className="font-display text-3xl sm:text-[42px] font-bold tracking-[-0.025em] text-white">
            My projects<span className="text-[#FF7A1A]">.</span>
          </h2>
          <button
            type="button"
            onClick={onBrowseAllProjects}
            className="inline-flex w-fit items-center gap-2.5 rounded-full border border-white/[0.12] bg-[#14161B] py-2 pl-6 pr-2 text-sm font-semibold text-white shadow-sm transition-all hover:border-[#FF7A1A]/50 hover:scale-[1.02] cursor-pointer"
          >
            <span>Browse all projects</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF7A1A] text-[#0B0C0F]">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </button>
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
