import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Code2,
  Compass,
  Layers,
  Palette,
  PenTool,
  Smartphone,
} from 'lucide-react';
import {
  animate,
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ASSETS,
  DEFAULT_CLIENT_SITE_SETTINGS,
  DEFAULT_EXTENDED_SITE_CONTENT,
  ExtendedSiteContent,
  FEATURED_BRANDS,
  PROJECTS,
  ProjectItem,
  getEditorialImageAlt,
  safeExternalUrl,
} from '../data/portfolioData';
import type { SiteSettingsRecord } from '../db/repository';
import { BreadcrumbNav } from './BreadcrumbNav';
import {
  BorderBeam,
  MagneticButton,
  PortfolioBackdrop,
  Tilted3DCard,
} from './MotionWrappers';
import { ResponsiveImage } from './ResponsiveImage';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';
import { FigmaCommunitySection } from './FigmaCommunitySection';

interface AboutPageProps {
  settings?: SiteSettingsRecord;
  siteContent?: ExtendedSiteContent;
  projects?: ProjectItem[];
  onOpenContact: (preselectedService?: string) => void;
  onSelectProject: (project: ProjectItem) => void;
  onOpenAllProjects: () => void;
  onNavigateHome?: () => void;
}

const SKILL_ICONS = [Palette, PenTool, Code2, Smartphone, Layers, Compass];

const SKILLS_LIST = [
  {
    title: 'Graphic design',
    description:
      'Editorial typography, crisp campaign art direction, and launch-ready visual assets crafted for high recall.',
    icon: Palette,
  },
  {
    title: 'Brand design',
    description:
      'Distinctive visual identities, scalable logo systems, and cohesive brand books built for modern tech companies.',
    icon: PenTool,
  },
  {
    title: 'Webflow development',
    description:
      'Semantic HTML, CSS, and Client-First Webflow builds engineered for responsive clarity and smooth interactions.',
    icon: Code2,
  },
  {
    title: 'UX Research & Product UI',
    description:
      'End-to-end user discovery, SaaS workflows, interactive Figma prototypes, and component token systems.',
    icon: Smartphone,
  },
  {
    title: '3D & motion systems',
    description:
      'Custom product hardware scenes, kinetic scroll choreography, and lightweight web micro-interactions.',
    icon: Layers,
  },
  {
    title: 'Product strategy',
    description:
      'User interviews, funnel audits, and rapid validation prototypes aligned with measurable product outcomes.',
    icon: Compass,
  },
];

const EXPERIENCE_TRACKS = [
  {
    org: 'ThynkCraft',
    role: 'Co-Founder & Head of Product Design',
    period: 'May 2025 – Present · Remote (Ahmedabad, India)',
    badgeType: 'studio' as const,
    summary:
      'Leading product strategy, UX research, brand identity, UI design, and interactive prototyping for early-stage products and client engagements. Run UX audits, backward analysis, and usability testing to spot friction and guide product direction. Partner with founders to move concepts from discovery through design systems and handoff-ready prototypes.',
    focusAreas: ['Product Strategy', 'UX Research', 'Design Systems', 'Prototyping'],
  },
  {
    org: 'Naapbooks Limited (VizMan)',
    role: 'Associate Designer',
    period: 'Jul 2024 – Jun 2026 · Ahmedabad, India',
    badgeType: 'brand' as const,
    summary:
      'Drove end-to-end web and mobile UX/UI across enterprise, SaaS, POS, and legal-tech products while mentoring junior designers. Built Jalpaan POS (restaurant operations, ordering, KDS/KOT, inventory), E-Notary/Notarease (digital notarization flows, signing, portals), VizMan Suite (check-in, OCR, face verification, pass generation for enterprise & defence), plus Calorify and Valuation Management concepts. Maintained shared Figma component library and guided junior designers.',
    focusAreas: ['Jalpaan POS', 'E-Notary / Notarease', 'VizMan Suite', 'Design Systems', 'Mentorship'],
  },
  {
    org: 'ARV Companies',
    role: 'Jr. UI/UX Designer',
    period: 'Nov 2023 – Jun 2024 · Hybrid (Ahmedabad, India)',
    badgeType: 'research' as const,
    summary:
      'Designed user flows, wireframes, and high-fidelity Figma prototypes for mobile banking and e-commerce products. Partnered with PMs and developers to align interfaces with business goals, brand guidelines, and accessibility standards.',
    focusAreas: ['Mobile Banking', 'E-Commerce', 'Wireframes', 'Figma Prototyping'],
  },
  {
    org: 'Upwork (Freelance)',
    role: 'User Experience Designer',
    period: 'Jan 2023 – Jan 2024 · Remote',
    badgeType: 'studio' as const,
    summary:
      'Delivered end-to-end UX work for independent clients across discovery, research, wireframing, and interactive prototyping. Conducted user interviews, surveys, usability tests, and competitor analysis to build personas, journey maps, and user flows.',
    focusAreas: ['UX Discovery', 'User Interviews', 'Usability Testing', 'Journey Mapping'],
  },
];

const CORE_CAPABILITIES = [
  {
    title: 'Product & SaaS UI Architecture',
    detail: 'Desktop & mobile app workflows, design tokens, interactive Figma systems',
    tag: 'UX / UI',
  },
  {
    title: 'Webflow Client-First Development',
    detail: 'Responsive CMS architecture, clean class structure, accessibility',
    tag: 'Webflow',
  },
  {
    title: 'Brand & Graphic Design',
    detail: 'Visual language, typography scales, pitch & launch collateral',
    tag: 'Brand',
  },
  {
    title: 'UX Research & Heuristic Audits',
    detail: 'Qualitative insights, funnel simplification, usability validation',
    tag: 'Research',
  },
];

function AnimatedCounter({ target, suffix = '+' }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, target, {
      duration: 1.35,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setValue(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, target]);

  return (
    <div
      ref={ref}
      className="font-display text-4xl sm:text-[42px] font-medium tracking-tight text-white tabular-nums"
    >
      {value}
      {suffix}
    </div>
  );
}

function BrandGlyph({ name }: { name: string }) {
  return (
    <div className="flex items-center justify-center gap-2 text-white/55 transition-colors hover:text-[#7DE917]">
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        {name === 'Company' && <circle cx="12" cy="12" r="8" />}
        {name === 'Agency' && <rect x="4" y="4" width="16" height="16" rx="4" />}
        {name === 'Venture' && <path d="M12 3L21 19H3L12 3Z" />}
        {name === 'Startup' && (
          <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" />
        )}
        {name === 'Institute' && (
          <>
            <rect x="4" y="5" width="7" height="14" rx="2" />
            <rect x="13" y="5" width="7" height="14" rx="2" opacity="0.55" />
          </>
        )}
        {name === 'Enterprise' && (
          <>
            <circle cx="9" cy="12" r="5" />
            <circle cx="15" cy="12" r="5" opacity="0.5" />
          </>
        )}
      </svg>
      <span className="font-display text-base font-semibold tracking-tight">{name}</span>
    </div>
  );
}

function PracticeMark({ type }: { type: 'studio' | 'brand' | 'research' }) {
  if (type === 'studio') {
    return (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.1] bg-[#1B1E25] text-[#7DE917] shadow-xs transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
        <Layers className="h-5 w-5" />
      </span>
    );
  }
  if (type === 'brand') {
    return (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7DE917]/30 bg-[#7DE917]/15 text-[#7DE917] shadow-xs transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
        <PenTool className="h-5 w-5" />
      </span>
    );
  }
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/15 text-sky-400 shadow-xs transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
      <Compass className="h-5 w-5" />
    </span>
  );
}

export function AboutPage({
  settings = DEFAULT_CLIENT_SITE_SETTINGS,
  siteContent = DEFAULT_EXTENDED_SITE_CONTENT,
  projects = PROJECTS,
  onOpenContact,
  onSelectProject,
  onOpenAllProjects,
  onNavigateHome,
}: AboutPageProps) {
  const [skillOffset, setSkillOffset] = useState(0);
  const activeSkills = (
    siteContent.aboutSkills.length > 0 ? siteContent.aboutSkills : SKILLS_LIST
  ).map((skill, idx) => ({
    title: skill.title,
    description: skill.description,
    icon: SKILL_ICONS[idx % SKILL_ICONS.length],
  }));
  const activeCareerTracks =
    siteContent.careerTracks.length > 0
      ? siteContent.careerTracks
      : EXPERIENCE_TRACKS;
  const activeBrands =
    siteContent.featuredBrands.length > 0
      ? siteContent.featuredBrands
      : FEATURED_BRANDS;
  const portraitSrc = siteContent.heroPortraitUrl || ASSETS.johnPortrait;
  const workspaceSrc = siteContent.deskWorkspaceUrl || ASSETS.deskWorkspace;
  const maxSkillOffset = Math.max(0, activeSkills.length - 3);
  const activeProjects = projects.length > 0 ? projects : PROJECTS;
  const isDesktopMotion = useIsDesktopMotion();

  const heroRef = useRef<HTMLElement | null>(null);
  const storyRef = useRef<HTMLDivElement | null>(null);
  const skillsRef = useRef<HTMLElement | null>(null);
  const resumeListRef = useRef<HTMLDivElement | null>(null);
  const eduListRef = useRef<HTMLDivElement | null>(null);
  const bentoRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroPortraitY = useTransform(heroScroll, [0, 1], [0, 38]);
  const heroPortraitRotate = useTransform(heroScroll, [0, 1], [0, -2.8]);
  const heroTextY = useTransform(heroScroll, [0, 1], [0, -18]);

  const { scrollYProgress: storyScroll } = useScroll({
    target: storyRef,
    offset: ['start end', 'end start'],
  });
  const badgeRotate = useTransform(storyScroll, [0, 1], [7, -4]);
  const badgeY = useTransform(storyScroll, [0, 1], [30, -28]);
  const workspaceRotate = useTransform(storyScroll, [0, 1], [-6, 3]);
  const workspaceY = useTransform(storyScroll, [0, 1], [32, -26]);

  const { scrollYProgress: skillsScroll } = useScroll({
    target: skillsRef,
    offset: ['start end', 'end start'],
  });
  const skillsTrackX = useTransform(skillsScroll, [0, 0.5, 1], [16, 0, -12]);

  const { scrollYProgress: resumeScroll } = useScroll({
    target: resumeListRef,
    offset: ['start end', 'end start'],
  });
  const resumeOpacity = useTransform(resumeScroll, [0, 0.2], [0.88, 1]);

  const { scrollYProgress: eduScroll } = useScroll({
    target: eduListRef,
    offset: ['start end', 'end center'],
  });
  const eduLineScale = useSpring(eduScroll, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  const { scrollYProgress: bentoScroll } = useScroll({
    target: bentoRef,
    offset: ['start end', 'end start'],
  });
  const bentoLeftY = useTransform(bentoScroll, [0, 1], [28, -28]);
  const bentoCenterY = useTransform(bentoScroll, [0, 1], [-16, 18]);
  const bentoCenterScale = useTransform(bentoScroll, [0, 0.5, 1], [0.96, 1.02, 0.98]);
  const bentoRightY = useTransform(bentoScroll, [0, 1], [34, -22]);

  const getProjectById = (id: string) =>
    activeProjects.find((p) => p.id === id) || activeProjects[0];

  return (
    <div className="relative pt-10 sm:pt-14 pb-20 sm:pb-24 overflow-x-clip bg-[#0B0C0F]">
      <PortfolioBackdrop variant="dot-grid" />
      <div className="relative z-10 mx-auto max-w-[1040px] px-5 sm:px-8">
        <BreadcrumbNav
          items={[
            { label: 'Home', onClick: onNavigateHome },
            { label: 'About' },
          ]}
        />
        {/* 1. Hero Split (zero mount layout shift, desktop-only scroll parallax) */}
        <section
          ref={heroRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
        >
          <motion.div
            style={
              isDesktopMotion
                ? { y: heroPortraitY, rotate: heroPortraitRotate }
                : undefined
            }
            className="lg:col-span-5"
          >
            <Tilted3DCard maxTilt={5} className="group mx-auto w-full max-w-[390px]">
              <motion.div
                whileHover={isDesktopMotion ? { y: -8, scale: 1.025, rotate: 1.5 } : undefined}
                transition={{ type: 'spring', stiffness: 230, damping: 20 }}
                className="relative w-full overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#14161B] p-3.5 shadow-[0_28px_70px_rgba(0,0,0,0.65)] transition-colors duration-500 hover:border-[#7DE917]/45"
              >
                <BorderBeam durationSec={9} />
                <span
                  aria-hidden="true"
                  className="absolute right-5 top-5 z-20 h-3.5 w-3.5 rounded-full bg-[#0B0C0F] border border-white/[0.08] shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]"
                />
                {/* Subtle glass sheen sweep on hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full"
                />
                <div className="aspect-[4/4.6] overflow-hidden rounded-[20px] bg-[#1B1E25]">
                  <ResponsiveImage
                    priority
                    src={portraitSrc}
                    alt={getEditorialImageAlt(
                      portraitSrc,
                      `Illustrated portrait of ${settings.fullName}`
                    )}
                    width={1024}
                    height={1024}
                    sizes="(max-width: 640px) 90vw, 390px"
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                </div>
              </motion.div>
            </Tilted3DCard>
          </motion.div>

          <motion.div
            style={isDesktopMotion ? { y: heroTextY } : undefined}
            className="lg:col-span-7"
          >
            <h1 className="font-display text-[40px] sm:text-[54px] lg:text-[62px] font-medium leading-[1.06] tracking-[-0.036em] text-white">
              <motion.span
                className="mr-2.5 inline-block origin-bottom cursor-default"
                animate={isDesktopMotion ? { rotate: [0, -10, 12, -4, 0] } : undefined}
                transition={{ duration: 1.5, delay: 0.35 }}
                whileHover={
                  isDesktopMotion
                    ? { rotate: [0, -16, 16, -6, 0], scale: 1.15 }
                    : undefined
                }
                aria-hidden="true"
              >
                ✌🏼
              </motion.span>
              Hi, I&apos;m
              <br />
              {settings.fullName}
            </h1>
            <p className="mt-5 max-w-[490px] text-[15px] sm:text-base leading-[1.7] text-[#9CA2AF]">
              Product Designer based in {settings.location} helping ambitious teams turn
              complex software into crisp, joyful, and conversion-focused digital
              experiences.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <MagneticButton
                onClick={onOpenAllProjects}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#7DE917] py-1.5 pl-6 pr-1.5 text-sm font-semibold text-[#0B0C0F] shadow-[0_12px_30px_rgba(125,233,23,0.3)] transition-colors hover:bg-[#93F334]"
              >
                <span>View my work</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917] transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </MagneticButton>

              <motion.button
                type="button"
                whileHover={isDesktopMotion ? { x: 5 } : undefined}
                whileTap={{ scale: 0.97 }}
                onClick={() => onOpenContact()}
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-white transition-colors hover:text-[#7DE917] cursor-pointer"
              >
                <ArrowUpRight className="h-4 w-4 text-[#7DE917] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                <span>Contact me</span>
              </motion.button>
            </div>
          </motion.div>
        </section>

        {/* Featured On Bar */}
        <section className="mt-14 border-t border-b border-white/[0.08] py-8">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={MOBILE_SAFE_VIEWPORT}
            className="text-xs font-medium text-white/50"
          >
            My work has been featured on:
          </motion.p>
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 items-center">
            {activeBrands.map((brand, idx) => (
              <motion.div
                key={`${brand}-${idx}`}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={MOBILE_SAFE_VIEWPORT}
                transition={{ duration: 0.36, delay: idx * 0.04 }}
                whileHover={isDesktopMotion ? { y: -4, scale: 1.05 } : undefined}
                className="rounded-xl py-2.5 transition-colors hover:bg-[#14161B]"
              >
                <BrandGlyph name={brand} />
              </motion.div>
            ))}
          </div>
        </section>

        {/* 2. About me + My story Alternating Section */}
        <section ref={storyRef as React.RefObject<HTMLElement>} className="py-20 sm:py-24 space-y-20 sm:space-y-24">
          {/* Row 1: About me + 3D Toolkit Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOBILE_SAFE_VIEWPORT}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <h2 className="font-display text-3xl sm:text-[38px] font-medium tracking-[-0.025em] text-white">
                About me<span className="text-[#7DE917]">.</span>
              </h2>
              <p className="mt-4 max-w-[460px] text-[15px] leading-[1.7] text-[#9CA2AF]">
                {settings.aboutHeadline || siteContent.aboutIntro}
              </p>
              <motion.button
                type="button"
                whileHover={isDesktopMotion ? { x: 5 } : undefined}
                onClick={onOpenAllProjects}
                className="group mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-[#7DE917] transition-colors cursor-pointer"
              >
                <ArrowUpRight className="h-4 w-4 text-[#7DE917] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                <span>View my work</span>
              </motion.button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOBILE_SAFE_VIEWPORT}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 flex justify-center lg:justify-end"
            >
              <motion.div
                style={isDesktopMotion ? { rotate: badgeRotate, y: badgeY } : undefined}
                whileHover={isDesktopMotion ? { rotate: 0, scale: 1.04, y: -8 } : undefined}
                transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                className="group relative w-full max-w-[320px] aspect-square rounded-[28px] border border-white/[0.08] bg-[#14161B] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.55)] transition-colors duration-300 hover:border-[#7DE917]/50 flex items-center justify-center"
              >
                <span
                  aria-hidden="true"
                  className="absolute right-5 top-5 h-3.5 w-3.5 rounded-full bg-[#0B0C0F] border border-white/[0.08] shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]"
                />

                {/* Central Avatar + Tool Stickers Collage */}
                <div className="relative flex items-center justify-center">
                  <motion.div
                    animate={
                      isDesktopMotion
                        ? { y: [0, -6, 0], rotate: [-12, -7, -12] }
                        : undefined
                    }
                    transition={{ repeat: Infinity, duration: 4.2, ease: 'easeInOut' }}
                    className="-mr-4 z-10 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#1B1E25] -rotate-12 shadow-lg transition-transform duration-500 ease-out group-hover:-translate-x-3 group-hover:-translate-y-2 group-hover:-rotate-12 group-hover:scale-110"
                  >
                    <div className="grid grid-cols-2 gap-0.5">
                      <span className="h-2.5 w-2.5 rounded-l-full bg-[#F24E1E]" />
                      <span className="h-2.5 w-2.5 rounded-r-full bg-[#FF7262]" />
                      <span className="h-2.5 w-2.5 rounded-l-full bg-[#A259FF]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#1ABCFE]" />
                    </div>
                  </motion.div>

                  <div className="relative z-20 h-28 w-28 overflow-hidden rounded-[26px] border-4 border-[#1B1E25] bg-[#0B0C0F] shadow-xl transition-transform duration-500 ease-out group-hover:scale-110">
                    <ResponsiveImage
                      src={portraitSrc}
                      alt=""
                      width={112}
                      height={112}
                      sizes="112px"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>

                  <motion.div
                    animate={
                      isDesktopMotion
                        ? { y: [0, 6, 0], rotate: [12, 7, 12] }
                        : undefined
                    }
                    transition={{ repeat: Infinity, duration: 4.6, ease: 'easeInOut', delay: 0.4 }}
                    className="-ml-4 mt-8 z-30 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2563EB] rotate-12 font-display text-lg font-extrabold text-white shadow-lg transition-transform duration-500 ease-out group-hover:translate-x-3 group-hover:translate-y-2 group-hover:rotate-12 group-hover:scale-110"
                  >
                    W
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Row 2: Workspace Photo + My story + Animated Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOBILE_SAFE_VIEWPORT}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 flex justify-center lg:justify-start"
            >
              <motion.div
                style={isDesktopMotion ? { rotate: workspaceRotate, y: workspaceY } : undefined}
                whileHover={isDesktopMotion ? { rotate: 0, scale: 1.03, y: -6 } : undefined}
                transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                className="group relative w-full max-w-[320px] rounded-[28px] border border-white/[0.08] bg-[#14161B] p-3 shadow-[0_24px_60px_rgba(0,0,0,0.55)] transition-colors duration-300 hover:border-[#7DE917]/45"
              >
                <span
                  aria-hidden="true"
                  className="absolute right-5 top-5 z-20 h-3.5 w-3.5 rounded-full bg-[#0B0C0F] border border-white/[0.08] shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]"
                />
                <div className="relative aspect-square overflow-hidden rounded-[20px] bg-[#1B1E25]">
                  <ResponsiveImage
                    src={workspaceSrc}
                    alt={getEditorialImageAlt(
                      workspaceSrc,
                      'Designer working at a dual-monitor workspace desk'
                    )}
                    width={1024}
                    height={1024}
                    sizes="(max-width: 640px) 90vw, 320px"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl border border-white/10 bg-[#0B0C0F]/90 px-3 py-2 text-[11px] font-medium text-white opacity-0 translate-y-2 backdrop-blur-md transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                    <span>{settings.location}</span>
                    <span className="text-[#7DE917]">{settings.brandName}</span>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOBILE_SAFE_VIEWPORT}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <h2 className="font-display text-3xl sm:text-[38px] font-medium tracking-[-0.025em] text-white">
                My story<span className="text-[#7DE917]">.</span>
              </h2>
              <p className="mt-4 text-[15px] leading-[1.7] text-[#9CA2AF]">
                {settings.aboutStory}
              </p>

              <div className="mt-8 grid grid-cols-2 gap-5 max-w-[380px]">
                <motion.div
                  whileHover={isDesktopMotion ? { y: -4, scale: 1.02 } : undefined}
                  className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-4 shadow-2xs transition-colors hover:border-[#7DE917]/50"
                >
                  <AnimatedCounter target={activeProjects.length} suffix="+" />
                  <div className="mt-1 text-xs font-medium text-white/50">
                    Showcase case studies
                  </div>
                </motion.div>
                <motion.div
                  whileHover={isDesktopMotion ? { y: -4, scale: 1.02 } : undefined}
                  className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-4 shadow-2xs transition-colors hover:border-[#7DE917]/50"
                >
                  <AnimatedCounter target={siteContent.yearsExperience || 3} suffix="+" />
                  <div className="mt-1 text-xs font-medium text-white/50">
                    Years of experience
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 3. My skills Carousel */}
        <section ref={skillsRef} className="py-12 sm:py-16">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOBILE_SAFE_VIEWPORT}
            transition={{ duration: 0.45 }}
            className="flex items-center justify-between gap-4"
          >
            <h2 className="font-display text-3xl sm:text-[42px] font-medium tracking-[-0.028em] text-white">
              My skills{' '}
              <motion.span
                className="ml-1 inline-block"
                animate={isDesktopMotion ? { rotate: [0, -8, 8, 0] } : undefined}
                transition={{ repeat: Infinity, repeatDelay: 3.5, duration: 0.8 }}
                aria-hidden="true"
              >
                💪🏼
              </motion.span>
            </h2>

            <div className="hidden lg:flex items-center gap-2.5">
              <motion.button
                type="button"
                whileHover={isDesktopMotion ? { scale: 1.08 } : undefined}
                whileTap={{ scale: 0.92 }}
                onClick={() => setSkillOffset((prev) => Math.max(0, prev - 1))}
                disabled={skillOffset === 0}
                aria-label="Previous skills"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.12] bg-[#14161B] text-white shadow-2xs transition-colors hover:border-[#7DE917] hover:bg-[#7DE917] hover:text-[#0B0C0F] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={isDesktopMotion ? { scale: 1.08 } : undefined}
                whileTap={{ scale: 0.92 }}
                onClick={() =>
                  setSkillOffset((prev) => Math.min(maxSkillOffset, prev + 1))
                }
                disabled={skillOffset === maxSkillOffset}
                aria-label="Next skills"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.12] bg-[#14161B] text-white shadow-2xs transition-colors hover:border-[#7DE917] hover:bg-[#7DE917] hover:text-[#0B0C0F] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </div>
          </motion.div>

          <motion.div
            style={isDesktopMotion ? { x: skillsTrackX } : undefined}
            className="mt-8 overflow-x-auto lg:overflow-hidden py-3 snap-x snap-mandatory lg:snap-none"
          >
            <motion.div
              animate={isDesktopMotion ? { x: `-${skillOffset * 34}%` } : undefined}
              transition={{ type: 'spring', stiffness: 220, damping: 28 }}
              className="flex gap-5"
            >
              {activeSkills.map((skill, idx) => {
                const Icon = skill.icon;
                return (
                  <motion.div
                    key={`${skill.title}-${idx}`}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={MOBILE_SAFE_VIEWPORT}
                    transition={{ duration: 0.4, delay: Math.min(idx, 3) * 0.05 }}
                    whileHover={isDesktopMotion ? { y: -8, scale: 1.02 } : undefined}
                    className="group relative w-[82%] sm:w-[46%] lg:w-[31.8%] shrink-0 snap-start overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 shadow-[0_14px_38px_rgba(0,0,0,0.45)] transition-colors duration-300 hover:border-[#7DE917]/50 hover:bg-[#171920]"
                  >
                    <div className="flex items-start justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-[#1B1E25] text-[#7DE917] transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 group-hover:border-[#7DE917] group-hover:bg-[#7DE917] group-hover:text-[#0B0C0F]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1B1E25] text-[#7DE917] opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-lg font-medium text-white">
                      {skill.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#9CA2AF]">
                      {skill.description}
                    </p>
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>
        </section>

        {/* 4. My Career — Immersive Editorial Experience & Focus Matrix */}
        <motion.section
          ref={resumeListRef as React.RefObject<HTMLElement>}
          style={isDesktopMotion ? { opacity: resumeOpacity } : undefined}
          className="py-16 sm:py-24"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/[0.08] pb-10">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7DE917]/30 bg-[#7DE917]/10 px-3 py-1 text-xs font-semibold text-[#7DE917]">
                <span>🧠</span>
                <span>Professional Timeline &amp; Expertise</span>
              </span>
              <h2 className="mt-3 font-display text-4xl sm:text-[52px] font-medium tracking-[-0.03em] text-white">
                My career<span className="text-[#7DE917]">.</span>
              </h2>
            </div>
            <p className="max-w-[380px] text-sm sm:text-base leading-relaxed text-[#9CA2AF]">
              Hands-on leadership across SaaS product design, UX research, and enterprise design systems from {settings.location}.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {activeCareerTracks.map((item, idx) => (
              <motion.div
                key={`${item.org}-${idx}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={MOBILE_SAFE_VIEWPORT}
                transition={{ duration: 0.42, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                whileHover={isDesktopMotion ? { y: -5, scale: 1.01 } : undefined}
                className={`group relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#14161B] p-7 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all duration-300 hover:border-[#7DE917]/50 ${
                  idx === 0 ? 'lg:col-span-12 bg-gradient-to-r from-[#14161B] via-[#1B2118] to-[#14161B]' : 'lg:col-span-6'
                }`}
              >
                {idx === 0 && <BorderBeam durationSec={10} />}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#7DE917]/35 bg-[#7DE917]/15 text-[#7DE917] shadow-sm">
                      <PracticeMark type={item.badgeType} />
                    </div>
                    <div>
                      <div className="font-display text-lg sm:text-xl font-bold text-white group-hover:text-[#7DE917] transition-colors">
                        {item.org}
                      </div>
                      <div className="text-xs sm:text-sm font-semibold text-white/65">
                        {item.role}
                      </div>
                    </div>
                  </div>

                  <span className="rounded-full border border-white/[0.1] bg-[#1B1E25] px-4 py-1.5 text-xs font-semibold text-white/80 tabular-nums shadow-xs">
                    {item.period}
                  </span>
                </div>

                <p className="mt-5 text-sm sm:text-base leading-[1.75] text-[#A1A6B3]">
                  {item.summary}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-2 pt-4 border-t border-white/[0.06] text-xs font-medium text-white/55">
                  <span className="text-[#7DE917] font-semibold">Focus:</span>
                  {item.focusAreas?.map((tag) => (
                    <span key={tag} className="rounded-md bg-[#1B1E25] px-2.5 py-1 text-white/80">
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

          {/* Core Capabilities Block */}
        <section className="pb-16 sm:pb-24">
          <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOBILE_SAFE_VIEWPORT}
              transition={{ duration: 0.45 }}
              className="lg:col-span-4 lg:sticky lg:top-28"
            >
              <div className="text-2xl" aria-hidden="true">
                🎯
              </div>
              <h3 className="mt-2 font-display text-2xl font-medium text-white">
                Disciplines
              </h3>
              <p className="mt-2 max-w-[260px] text-sm leading-relaxed text-[#9CA2AF]">
                Specializing in SaaS products for mobile and desktop platforms across four key pillars.
              </p>
            </motion.div>

            <div ref={eduListRef} className="relative lg:col-span-8 pl-6 sm:pl-8 space-y-4">
              <div
                aria-hidden="true"
                className="absolute left-1.5 top-4 bottom-4 w-[2px] rounded-full bg-white/[0.08]"
              />
              <motion.div
                aria-hidden="true"
                style={{ scaleY: eduLineScale }}
                className="absolute left-1.5 top-4 bottom-4 w-[2px] origin-top rounded-full bg-gradient-to-b from-[#7DE917] to-white/40"
              />

              {CORE_CAPABILITIES.map((cap, idx) => (
                <motion.div
                  key={cap.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={MOBILE_SAFE_VIEWPORT}
                  transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={isDesktopMotion ? { x: 6, y: -2 } : undefined}
                  className="group relative flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-white/[0.08] bg-[#14161B] px-6 py-5 shadow-[0_12px_32px_rgba(0,0,0,0.4)] transition-colors duration-300 hover:border-[#7DE917]/50"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[25px] sm:-left-[33px] top-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-[#0B0C0F] bg-white/30 shadow-xs transition-all duration-300 group-hover:scale-125 group-hover:bg-[#7DE917]"
                  />

                  <div>
                    <div className="font-display text-base font-medium text-white">
                      {cap.title}
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-[#9CA2AF]">
                      {cap.detail}
                    </div>
                  </div>
                  <span className="rounded-full border border-white/[0.08] bg-[#1B1E25] px-3 py-1 text-[11px] font-medium text-white/65 tabular-nums transition-colors group-hover:border-[#7DE917]/40 group-hover:bg-[#7DE917]/15 group-hover:text-[#7DE917]">
                    {cap.tag}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* 4.5 Tabbed Community Showcase: Figma (@shri3354 & @shri29) -> Behance -> Dribbble */}
        <FigmaCommunitySection
          figmaCommunity={siteContent.figmaCommunity}
          settings={settings}
          projects={activeProjects}
        />

        {/* 5. Follow my work Bento Collage */}
        <section ref={bentoRef} className="pt-12 sm:pt-16">
          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOBILE_SAFE_VIEWPORT}
            transition={{ duration: 0.45 }}
            className="text-center font-display text-4xl sm:text-[48px] font-medium tracking-[-0.03em] text-white"
          >
            <motion.span
              animate={isDesktopMotion ? { rotate: [0, 8, -8, 0] } : undefined}
              transition={{ repeat: Infinity, repeatDelay: 4, duration: 1 }}
              className="mr-2.5 inline-block"
              aria-hidden="true"
            >
              😄
            </motion.span>
            Follow my work<span className="text-[#7DE917]">.</span>
          </motion.h2>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
            {/* Left stacked 2 tiles */}
            <motion.div
              style={isDesktopMotion ? { y: bentoLeftY } : undefined}
              className="md:col-span-3 flex flex-col gap-5"
            >
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={MOBILE_SAFE_VIEWPORT}
                transition={{ duration: 0.42 }}
                whileHover={isDesktopMotion ? { y: -8, scale: 1.03, rotate: -1 } : undefined}
                onClick={() => onSelectProject(getProjectById('techbeta-case'))}
                className="group relative flex-1 min-h-[175px] overflow-hidden rounded-[24px] bg-gradient-to-br from-[#F4FF7A] to-[#D4F842] p-4 text-left text-[#141416] shadow-sm transition-shadow hover:shadow-xl cursor-pointer flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Techbeta X</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0" />
                </div>
                <div className="mx-auto mt-2 w-[82%] rounded-t-2xl border-[3px] border-[#141416] bg-white p-2.5 pb-4 shadow-md transition-transform duration-500 group-hover:-translate-y-2.5 group-hover:scale-[1.04]">
                  <div className="text-[9px] font-bold">Projects &amp; tasks</div>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                    <div className="h-8 rounded bg-[#141416] text-white p-1.5 text-[10px] font-bold">
                      24
                    </div>
                    <div className="h-8 rounded bg-slate-100 p-1.5 text-[10px] font-bold">
                      16
                    </div>
                  </div>
                </div>
              </motion.button>

              <motion.button
                type="button"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={MOBILE_SAFE_VIEWPORT}
                transition={{ duration: 0.42, delay: 0.05 }}
                whileHover={isDesktopMotion ? { y: -8, scale: 1.03, rotate: 1 } : undefined}
                onClick={() => onSelectProject(getProjectById('cryptotech-case'))}
                className="group relative flex-1 min-h-[175px] overflow-hidden rounded-[24px] bg-gradient-to-br from-[#16102B] via-[#3B1773] to-[#1D0F3D] p-5 text-left text-white shadow-sm transition-shadow hover:shadow-xl cursor-pointer flex flex-col items-center justify-center"
              >
                <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-purple-400/20 blur-xl transition-transform duration-500 group-hover:scale-150" />
                <div className="relative flex items-center gap-2 font-display text-sm font-semibold transition-transform duration-300 group-hover:scale-105">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/15 text-xs transition-transform duration-500 group-hover:rotate-45">
                    ❖
                  </span>
                  <span>Cryptotech X</span>
                </div>
                <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-purple-200 opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                  Explore <ArrowUpRight className="h-3 w-3" />
                </span>
              </motion.button>
            </motion.div>

            {/* Center tall showcase */}
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOBILE_SAFE_VIEWPORT}
              transition={{ duration: 0.45, delay: 0.04 }}
              whileHover={isDesktopMotion ? { y: -8, scale: 1.02 } : undefined}
              onClick={() => onSelectProject(getProjectById('creativflow-x'))}
              className="group md:col-span-6 min-h-[370px] overflow-hidden rounded-[28px] px-6 pt-8 text-center text-white shadow-md transition-shadow hover:shadow-2xl cursor-pointer flex flex-col items-center justify-between"
              style={{
                ...(isDesktopMotion
                  ? { y: bentoCenterY, scale: bentoCenterScale }
                  : {}),
                background:
                  'radial-gradient(120% 95% at 20% 10%, #FCA5A5 0%, #C084FC 48%, #FB923C 100%)',
              }}
            >
              <div className="inline-flex items-center gap-2 font-display text-lg font-medium text-white">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/25 text-xs transition-transform duration-500 group-hover:rotate-90">
                  ✦
                </span>
                <span>Creativflow X</span>
                <ArrowUpRight className="h-4 w-4 opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0" />
              </div>

              <div className="mt-6 -mb-4 w-full max-w-[360px] rounded-t-[16px] border-[5px] border-[#1F2128] bg-[#141416] p-4 text-left shadow-2xl transition-transform duration-500 ease-out group-hover:-translate-y-3 group-hover:scale-[1.03] group-hover:-rotate-1">
                <div className="flex justify-between text-[8px] text-white/60">
                  <span>Creativflow X</span>
                  <span>Get started</span>
                </div>
                <div className="mt-4 text-center font-display text-sm font-bold leading-snug text-white">
                  We help you to grow your business to the next level
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div className="h-16 rounded-xl bg-gradient-to-br from-[#FB7185] to-[#7C3AED]" />
                  <div className="h-16 rounded-xl bg-gradient-to-br from-[#FBBF24] to-[#EC4899]" />
                </div>
              </div>
            </motion.button>

            {/* Right stacked 2 tiles */}
            <motion.div
              style={isDesktopMotion ? { y: bentoRightY } : undefined}
              className="md:col-span-3 flex flex-col gap-5"
            >
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={MOBILE_SAFE_VIEWPORT}
                transition={{ duration: 0.42, delay: 0.06 }}
                whileHover={isDesktopMotion ? { y: -8, scale: 1.03, rotate: 1 } : undefined}
                onClick={() => onSelectProject(getProjectById('bnkify-x'))}
                className="group flex-1 min-h-[175px] overflow-hidden rounded-[24px] bg-[#1A1C22] p-4 text-left text-white shadow-sm transition-shadow hover:shadow-xl cursor-pointer flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-[10px] font-semibold text-white/75">
                  <span>Bnkify X</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 text-[#7DE917]" />
                </div>
                <div className="rounded-xl bg-white p-3 text-[#141416] transition-transform duration-500 group-hover:-translate-y-2 group-hover:scale-[1.03]">
                  <div className="text-[8px] text-slate-400">My cards</div>
                  <div className="mt-1 font-display text-sm font-bold tabular-nums">
                    $46,226.32
                  </div>
                </div>
              </motion.button>

              <motion.button
                type="button"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={MOBILE_SAFE_VIEWPORT}
                transition={{ duration: 0.42, delay: 0.1 }}
                whileHover={isDesktopMotion ? { y: -8, scale: 1.03, rotate: -1 } : undefined}
                onClick={() => onSelectProject(getProjectById('invstor-x'))}
                className="group relative flex-1 min-h-[175px] overflow-hidden rounded-[24px] p-5 text-left text-white shadow-sm transition-shadow hover:shadow-xl cursor-pointer flex flex-col justify-between"
                style={{
                  background:
                    'radial-gradient(120% 95% at 15% 15%, #9DB8FF 0%, #3F68FB 50%, #1E40AF 100%)',
                }}
              >
                <span className="self-end text-[10px] font-semibold text-white/85 opacity-0 -translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 inline-flex items-center gap-1">
                  Case Study <ArrowUpRight className="h-3 w-3" />
                </span>
                <div className="flex items-center gap-1.5 font-display text-sm font-semibold transition-transform duration-300 group-hover:translate-x-1">
                  <span className="transition-transform duration-500 group-hover:rotate-45">❖</span>
                  <span>Invstor X</span>
                </div>
              </motion.button>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOBILE_SAFE_VIEWPORT}
            transition={{ duration: 0.4 }}
            className="mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-white/[0.08] pt-6"
          >
            <span className="text-xs font-medium text-white/50">Follow my work on:</span>
            <div className="flex flex-wrap items-center gap-6">
              {[
                {
                  name: 'Figma (@shri3354)',
                  url:
                    siteContent.figmaCommunity?.profileUrl ||
                    'https://www.figma.com/@shri3354',
                },
                {
                  name: 'Figma (@shri29)',
                  url:
                    siteContent.figmaCommunity?.secondaryProfileUrl ||
                    'https://www.figma.com/@shri29',
                },
                { name: 'Behance', url: settings.behanceUrl },
                { name: 'Dribbble', url: settings.dribbbleUrl },
                { name: 'LinkedIn', url: settings.linkedinUrl },
              ].map((social) => (
                <a
                  key={social.name}
                  href={safeExternalUrl(social.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-white underline decoration-[#7DE917]/50 underline-offset-4 transition-all hover:-translate-y-0.5 hover:text-[#7DE917] hover:decoration-[#7DE917]"
                >
                  {social.name}
                </a>
              ))}
            </div>
          </motion.div>
        </section>
      </div>
    </div>
  );
}
