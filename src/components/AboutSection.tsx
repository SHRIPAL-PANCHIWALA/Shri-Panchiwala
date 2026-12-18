import React, { useRef } from 'react';
import { ArrowUpRight, Check, MapPin } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  DEFAULT_CLIENT_SITE_SETTINGS,
  DEFAULT_EXTENDED_SITE_CONTENT,
  ExtendedSiteContent,
  getEditorialImageAlt,
} from '../data/portfolioData';
import type { SiteSettingsRecord } from '../db/repository';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';
import {
  BorderBeam,
  MagneticAnchor,
  PortfolioBackdrop,
  TextBlurReveal,
  Tilted3DCard,
} from './MotionWrappers';
import { ResponsiveImage } from './ResponsiveImage';
import { Globe } from '@/components/ui/globe';
import type { COBEOptions } from 'cobe';
import { CursorText, type CursorActor } from './CursorText';

const ABOUT_CURSORS: CursorActor[] = [
  {
    id: 'about-shripal',
    name: 'Shripal',
    color: '#7DE917',
    comment: 'UX systems',
    startX: -36,
    startY: -22,
    anchor: 'top-left',
    delay: 0.2,
  },
  {
    id: 'about-ux',
    name: 'Product',
    color: '#38BDF8',
    comment: 'IST sync',
    startX: 38,
    startY: 22,
    anchor: 'bottom-right',
    delay: 0.7,
  },
];

const STUDIO_GLOBE_CONFIG: COBEOptions = {
  width: 720,
  height: 720,
  devicePixelRatio: 1.5,
  phi: 3.45,
  theta: 0.28,
  dark: 1,
  diffuse: 1.1,
  mapSamples: 12000,
  mapBrightness: 3.2,
  baseColor: [0.16, 0.18, 0.22],
  markerColor: [125 / 255, 233 / 255, 23 / 255],
  glowColor: [0.18, 0.34, 0.08],
  arcColor: [125 / 255, 233 / 255, 23 / 255],
  arcWidth: 0.55,
  arcHeight: 0.22,
  markers: [
    { location: [23.0225, 72.5714], size: 0.11 }, // Ahmedabad (Home Studio)
    { location: [19.076, 72.8777], size: 0.08 },  // Mumbai
    { location: [12.9716, 77.5946], size: 0.09 }, // Bengaluru
    { location: [28.6139, 77.209], size: 0.08 },  // Delhi NCR
    { location: [17.385, 78.4867], size: 0.06 },  // Hyderabad
    { location: [18.5204, 73.8567], size: 0.06 }, // Pune
  ],
  arcs: [
    { from: [23.0225, 72.5714], to: [19.076, 72.8777] },
    { from: [23.0225, 72.5714], to: [12.9716, 77.5946] },
    { from: [23.0225, 72.5714], to: [28.6139, 77.209] },
    { from: [23.0225, 72.5714], to: [17.385, 78.4867] },
    { from: [23.0225, 72.5714], to: [18.5204, 73.8567] },
  ],
};

interface AboutSectionProps {
  settings?: SiteSettingsRecord;
  siteContent?: ExtendedSiteContent;
  onOpenContact: () => void;
  onOpenAboutModal: () => void;
}

export function AboutSection({
  settings = DEFAULT_CLIENT_SITE_SETTINGS,
  siteContent = DEFAULT_EXTENDED_SITE_CONTENT,
  onOpenContact,
  onOpenAboutModal,
}: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isDesktopMotion = useIsDesktopMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const photoRotate = useTransform(scrollYProgress, [0, 0.5, 1], [-5, -2.5, 0.5]);
  const photoY = useTransform(scrollYProgress, [0, 1], [24, -24]);

  const highlights = siteContent.aboutHighlights;
  const locationCountry = settings.location.split(',').pop()?.trim() || settings.location;

  return (
    <section ref={sectionRef} id="about" className="relative py-16 sm:py-24 overflow-x-clip bg-[#0B0C0F]">
      <PortfolioBackdrop variant="aurora" />

      <div className="relative z-10 mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Tilted Obsidian Lanyard Workspace Photo */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOBILE_SAFE_VIEWPORT}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex justify-center"
          >
            <Tilted3DCard maxTilt={5} className="group w-full max-w-[430px]">
              <motion.div
                style={isDesktopMotion ? { rotate: photoRotate, y: photoY } : undefined}
                whileHover={isDesktopMotion ? { rotate: 0, scale: 1.015 } : undefined}
                transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                className="relative overflow-hidden w-full -rotate-[2deg] lg:rotate-0 rounded-[28px] border border-white/[0.09] bg-[#14161B] p-3.5 shadow-[0_28px_70px_rgba(0,0,0,0.6)]"
              >
                <BorderBeam durationSec={9} />
                {/* Lanyard circular hole top-right */}
                <span
                  aria-hidden="true"
                  className="absolute right-6 top-6 z-20 h-3.5 w-3.5 rounded-full bg-[#0B0C0F] border border-white/[0.08] shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]"
                />
                <div className="aspect-[4/4.3] overflow-hidden rounded-[20px] bg-[#1B1E25]">
                  <ResponsiveImage
                    src={siteContent.deskWorkspaceUrl}
                    alt={getEditorialImageAlt(
                      siteContent.deskWorkspaceUrl,
                      'Designer working at a dual-monitor workspace desk'
                    )}
                    width={1024}
                    height={1024}
                    sizes="(max-width: 640px) 90vw, 430px"
                    className="h-full w-full object-cover"
                  />
                </div>
              </motion.div>
            </Tilted3DCard>
          </motion.div>

          {/* Right Bio Copy */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOBILE_SAFE_VIEWPORT}
            transition={{ duration: 0.45, delay: isDesktopMotion ? 0.08 : 0, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <h2
              id="about-heading"
              className="font-display text-2xl sm:text-[32px] font-medium leading-[1.32] tracking-[-0.025em] text-white"
            >
              {settings.aboutHeadline}{' '}
              <motion.span
                whileHover={isDesktopMotion ? { rotate: -4, scale: 1.08 } : undefined}
                transition={{ type: 'spring', stiffness: 280, damping: 16 }}
                className="ml-1 inline-flex rotate-[3deg] items-center gap-1 rounded-xl border border-white/[0.12] bg-[#1B1E25] px-2.5 py-1 align-middle font-display text-sm sm:text-base font-bold text-white shadow-[0_8px_22px_rgba(0,0,0,0.45)]"
              >
                <MapPin className="h-3.5 w-3.5 fill-[#7DE917] text-[#7DE917]" />
                <span>{locationCountry}</span>
              </motion.span>
            </h2>

            <TextBlurReveal
              text={siteContent.aboutIntro}
              delay={0.05}
              className="mt-5 text-[15px] sm:text-base leading-[1.7] text-[#9CA2AF]"
            />

            <ul className="mt-6 space-y-3.5">
              {highlights.map((item, idx) => (
                <motion.li
                  key={`${item}-${idx}`}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={MOBILE_SAFE_VIEWPORT}
                  transition={{ duration: 0.35, delay: isDesktopMotion ? 0.08 + idx * 0.05 : 0 }}
                  className="flex items-center gap-3.5 text-[15px] sm:text-base font-medium text-white/80"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#7DE917]/15 border border-[#7DE917]/45 text-[#7DE917] shadow-xs">
                    <Check className="h-3.5 w-3.5 stroke-[2.6]" />
                  </span>
                  <span className="text-white/95 font-semibold">{item}</span>
                </motion.li>
              ))}
            </ul>

            <p className="mt-6 text-[15px] sm:text-base leading-[1.7] text-[#9CA2AF]">
              {siteContent.aboutOutro}
            </p>

            <div className="mt-8 border-t border-white/[0.08] pt-7 flex flex-wrap items-center gap-6">
              <MagneticAnchor
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenContact();
                }}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#7DE917] py-2 pl-6 pr-2 text-sm font-semibold text-[#0B0C0F] shadow-[0_12px_30px_rgba(125,233,23,0.28)] transition-colors hover:bg-[#93F334]"
              >
                <span>Let&apos;s talk</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </MagneticAnchor>

              <a
                href="/about"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenAboutModal();
                }}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-white transition-colors hover:text-[#7DE917]"
              >
                <ArrowUpRight className="h-4 w-4 text-[#7DE917]" />
                <span>More about me</span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* Interactive 3D India Design Practice Footprint Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 sm:mt-16 relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#14161B] shadow-[0_24px_65px_rgba(0,0,0,0.45)]"
        >
          <BorderBeam durationSec={11} />
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 p-7 sm:p-10 relative z-10">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7DE917]">
                Design Practice · {settings.location}
              </p>
              <h3 className="mt-4 font-display text-2xl sm:text-[30px] font-medium leading-[1.35] tracking-[-0.025em] text-white">
                Collaborating with{' '}
                <CursorText
                  text="SaaS & tech teams"
                  highlightColor="#7DE917"
                  cursors={ABOUT_CURSORS}
                  textClassName="text-white"
                />{' '}
                across India.
              </h3>
              <p className="mt-3.5 max-w-[460px] text-[15px] leading-[1.68] text-[#9CA2AF]">
                Working remotely in IST (UTC+5:30) from Ahmedabad with forward-thinking startups and SaaS product teams.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-white/[0.08] pt-5 text-xs sm:text-sm text-white/75">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#7DE917] shadow-[0_0_8px_#7DE917]" aria-hidden="true" />
                  <span className="font-medium">IST · UTC+5:30</span>
                </div>
                <div className="text-white/55">Drag the globe to explore</div>
              </div>
            </div>

            <div className="lg:col-span-6 relative h-[270px] sm:h-[320px] w-full overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.12] blur-3xl"
                style={{
                  background: 'radial-gradient(circle at 55% 65%, #7DE917 0%, transparent 65%)',
                }}
              />
              <Globe
                className="top-3 sm:top-2 max-w-[440px]"
                config={STUDIO_GLOBE_CONFIG}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#14161B] to-transparent"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
