import React, { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  DEFAULT_CLIENT_SITE_SETTINGS,
  DEFAULT_EXTENDED_SITE_CONTENT,
  ExtendedSiteContent,
  ShowcasePreview,
  getEditorialImageAlt,
  safeExternalUrl,
} from '../data/portfolioData';
import type { SiteSettingsRecord } from '../db/repository';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';
import {
  BorderBeam,
  MagneticAnchor,
  TextBlurReveal,
  Tilted3DCard,
} from './MotionWrappers';
import { ShowcaseCardVisual } from './MockupVisuals';
import { ResponsiveImage } from './ResponsiveImage';
import SplitText from './SplitText';
import { ScrambleLabel } from './GsapAccents';
import Galaxy from './Galaxy';

const HERO_STAR_COLORS = ['#FFFFFF', '#E5F9CC', '#7DE917', '#7DD3FC'];

interface HeroSectionProps {
  settings?: SiteSettingsRecord;
  siteContent?: ExtendedSiteContent;
  onSelectShowcase: (item: ShowcasePreview) => void;
  onOpenWork?: () => void;
  onOpenContact?: () => void;
  onNavigate?: (sectionId: string) => void;
}

export function HeroSection({
  settings = DEFAULT_CLIENT_SITE_SETTINGS,
  siteContent = DEFAULT_EXTENDED_SITE_CONTENT,
  onSelectShowcase,
  onOpenWork,
  onOpenContact,
  onNavigate,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const isDesktopMotion = useIsDesktopMotion();

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const { scrollYProgress: stripScroll } = useScroll({
    target: stripRef,
    offset: ['start end', 'end start'],
  });

  const cardY = useTransform(heroScroll, [0, 1], [0, 38]);
  const cardRotate = useTransform(heroScroll, [0, 1], [2.5, -2.5]);
  const stripX = useTransform(stripScroll, [0, 1], [28, -36]);

  const stickers = siteContent.heroStickers;
  const showcases = siteContent.heroShowcases;

  const socialItems = [
    { name: 'Dribbble', url: settings.dribbbleUrl },
    { name: 'Behance', url: settings.behanceUrl },
    { name: 'LinkedIn', url: settings.linkedinUrl },
  ];

  const sectionAnchors = [
    { href: '#about', label: 'About', id: 'about' },
    { href: '#projects', label: 'Featured Projects', id: 'projects' },
    { href: '#services', label: 'Design Services', id: 'services' },
    { href: '#faq', label: 'FAQ', id: 'faq' },
  ];

  return (
    <section
      ref={heroRef}
      id="top"
      className="relative pt-10 sm:pt-16 pb-12 overflow-x-clip bg-[#07080A]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <Galaxy
          transparent
          starColors={HERO_STAR_COLORS}
          density={0.85}
          layers={3}
          dpr={1}
          glowIntensity={0.28}
          saturation={0.35}
          twinkleIntensity={0.42}
          starSpeed={0.38}
          speed={0.6}
          rotationSpeed={0.03}
          repulsionStrength={1.6}
          mouseInteraction
          mouseRepulsion
          clickWarp
          intro
          opacity={0.92}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 55% 60% at 24% 38%, rgba(7,8,10,0.62) 0%, rgba(7,8,10,0.18) 65%, transparent 100%)',
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0B0C0F] to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Hero Copy: zero vertical shift for crisp LCP & 0 CLS */}
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2 text-lg sm:text-[22px] font-normal tracking-[-0.015em] text-[#9CA2AF]">
              <motion.span
                className="inline-block origin-[70%_70%]"
                animate={isDesktopMotion ? { rotate: [0, 14, -8, 12, 0] } : undefined}
                transition={{ duration: 1.4, delay: 0.3, ease: 'easeInOut' }}
                whileHover={
                  isDesktopMotion
                    ? { rotate: [0, 18, -10, 14, 0], transition: { duration: 0.7 } }
                    : undefined
                }
                aria-hidden="true"
              >
                👋
              </motion.span>
              <SplitText
                text={settings.heroGreeting}
                delay={45}
                duration={0.6}
                ease="power3.out"
                splitType="chars"
                from={{ opacity: 0, y: 20 }}
                to={{ opacity: 1, y: 0 }}
                textAlign="left"
                tag="span"
                trigger="load"
                accentColor="#7DE917"
                className="leading-[1.4] pb-0.5"
              />
            </div>

            <SplitText
              id="hero-heading"
              text={settings.heroHeadline}
              delay={40}
              duration={0.75}
              ease="power3.out"
              splitType="chars"
              effect="slide-down"
              mask={true}
              textAlign="left"
              tag="h1"
              trigger="load"
              className="mt-3 font-display text-[44px] sm:text-[60px] lg:text-[68px] font-medium leading-[1.12] tracking-[-0.038em] text-white pb-1"
            />

            <TextBlurReveal
              text={settings.heroSummary}
              delay={0.18}
              className="speakable-summary mt-6 max-w-[520px] text-[15px] sm:text-[16px] font-normal leading-[1.68] text-[#9CA2AF]"
            />

            {/* Primary internal action links & in-page section anchors */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <MagneticAnchor
                href="/contact"
                onClick={(e) => {
                  if (onOpenContact) {
                    e.preventDefault();
                    onOpenContact();
                  }
                }}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#7DE917] py-2 pl-5 pr-2 text-sm font-semibold text-[#0B0C0F] shadow-[0_12px_30px_rgba(125,233,23,0.28)] transition-colors hover:bg-[#93F334]"
              >
                <span>Start a design project</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </MagneticAnchor>

              <MagneticAnchor
                href="/work"
                strength={0.18}
                onClick={(e) => {
                  if (onOpenWork) {
                    e.preventDefault();
                    onOpenWork();
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-[#14161B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#7DE917]/60 hover:text-[#7DE917]"
              >
                <span>Explore portfolio work</span>
                <ArrowUpRight className="h-4 w-4 text-[#7DE917]" />
              </MagneticAnchor>
            </div>
          </div>

          {/* Right Tilted Lanyard-Style Portrait Card + Glossy Dark-Tuned Sticker Tags */}
          <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
            <motion.div
              style={isDesktopMotion ? { y: cardY } : undefined}
              className="relative z-10 mx-auto w-full max-w-[360px] py-6 sm:px-4"
            >
              {/* 1. Sticker 1 — Top Left Sky-Blue Glass Sticker */}
              {stickers[0] && (
                <motion.div
                  animate={isDesktopMotion ? { y: [0, -5, 0] } : undefined}
                  transition={
                    isDesktopMotion
                      ? { y: { repeat: Infinity, duration: 4.5, ease: 'easeInOut' } }
                      : undefined
                  }
                  whileHover={isDesktopMotion ? { scale: 1.07, rotate: -6 } : undefined}
                  className="absolute -left-2 sm:-left-10 top-6 z-30 -rotate-[4deg] inline-flex items-center gap-2 rounded-xl border border-[#38BDF8]/40 bg-[#142030]/95 backdrop-blur-md px-4 py-2 text-sm sm:text-base font-medium tracking-[-0.02em] text-[#7DD3FC] shadow-[0_14px_30px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]" aria-hidden="true" />
                  <span>{stickers[0]}</span>
                </motion.div>
              )}

              {/* 2. Sticker 2 — Right Upper Signal-Lime Sticker */}
              {stickers[1] && (
                <motion.div
                  animate={isDesktopMotion ? { y: [0, 4, 0] } : undefined}
                  transition={
                    isDesktopMotion
                      ? { y: { repeat: Infinity, duration: 5.2, ease: 'easeInOut', delay: 0.4 } }
                      : undefined
                  }
                  whileHover={isDesktopMotion ? { scale: 1.07, rotate: -2 } : undefined}
                  className="hidden sm:inline-flex absolute -right-12 top-24 z-10 -rotate-[7deg] items-center gap-2 rounded-xl border border-[#7DE917]/50 bg-[#14260A]/95 backdrop-blur-md px-4 py-2 text-base font-medium tracking-[-0.02em] text-[#A8F65E] shadow-[0_14px_30px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#7DE917] shadow-[0_0_8px_#7DE917]" aria-hidden="true" />
                  <span>{stickers[1]}</span>
                </motion.div>
              )}

              {/* 3. Sticker 3 — Right Mid Amber Sticker */}
              {stickers[2] && (
                <motion.div
                  animate={isDesktopMotion ? { y: [0, -4, 0] } : undefined}
                  transition={
                    isDesktopMotion
                      ? { y: { repeat: Infinity, duration: 4.8, ease: 'easeInOut', delay: 0.8 } }
                      : undefined
                  }
                  whileHover={isDesktopMotion ? { scale: 1.07, rotate: 1 } : undefined}
                  className="hidden sm:inline-flex absolute -right-16 top-44 z-10 -rotate-[3deg] items-center gap-2 rounded-xl border border-[#FBBF24]/45 bg-[#292110]/95 backdrop-blur-md px-4 py-2 text-base font-medium tracking-[-0.02em] text-[#FDE047] shadow-[0_14px_30px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#FBBF24] shadow-[0_0_8px_#FBBF24]" aria-hidden="true" />
                  <span>{stickers[2]}</span>
                </motion.div>
              )}

              {/* 4. Sticker 4 — Bottom Right Violet Sticker */}
              {stickers[3] && (
                <motion.div
                  animate={isDesktopMotion ? { y: [0, 5, 0] } : undefined}
                  transition={
                    isDesktopMotion
                      ? { y: { repeat: Infinity, duration: 5.5, ease: 'easeInOut', delay: 0.2 } }
                      : undefined
                  }
                  whileHover={isDesktopMotion ? { scale: 1.07, rotate: 11 } : undefined}
                  className="absolute -right-2 sm:-right-12 bottom-10 z-30 rotate-[7deg] inline-flex items-center gap-2 rounded-xl border border-[#C084FC]/45 bg-[#221633]/95 backdrop-blur-md px-4 py-2 text-sm sm:text-base font-medium tracking-[-0.02em] text-[#D8B4FE] shadow-[0_14px_30px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#C084FC] shadow-[0_0_8px_#C084FC]" aria-hidden="true" />
                  <span>{stickers[3]}</span>
                </motion.div>
              )}

              {/* Tilted Obsidian Lanyard Card with Top-Right Punch Hole + 3D Perspective Tilt + BorderBeam */}
              <Tilted3DCard maxTilt={5} className="group z-20">
                <motion.div
                  style={isDesktopMotion ? { rotate: cardRotate } : undefined}
                  whileHover={isDesktopMotion ? { rotate: 0, scale: 1.015 } : undefined}
                  className="relative z-20 rotate-[2deg] lg:rotate-0 overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#14161B] p-3.5 shadow-[0_28px_75px_rgba(0,0,0,0.65)]"
                >
                  <BorderBeam durationSec={9} />
                  {/* Lanyard circular hole cutout top-right */}
                  <span
                    aria-hidden="true"
                    className="absolute right-5 top-5 z-20 h-3.5 w-3.5 rounded-full bg-[#0B0C0F] border border-white/[0.08] shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]"
                  />

                  <div className="aspect-square overflow-hidden rounded-[20px] bg-[#1B1E25]">
                    <ResponsiveImage
                      src={siteContent.heroPortraitUrl}
                      alt={getEditorialImageAlt(
                        siteContent.heroPortraitUrl,
                        `Illustrated portrait of ${settings.fullName}`
                      )}
                      width={1024}
                      height={1024}
                      priority
                      sizes="(max-width: 640px) 320px, 360px"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="flex items-center justify-center gap-2.5 pt-3.5 pb-1 text-sm font-normal tracking-[-0.01em] text-white/75">
                    {siteContent.showAvailabilityDot && (
                      <span
                        className="h-3.5 w-3.5 rounded-full bg-gradient-to-br from-[#6EE7B7] via-[#22C55E] to-[#15803D] shadow-[0_0_10px_rgba(34,197,94,0.6)] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>{siteContent.availabilityText}</span>
                  </div>
                </motion.div>
              </Tilted3DCard>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Horizontal Overlapping Showcase Strip with Scroll Parallax Drift (desktop only) */}
      {siteContent.sectionVisibility.heroShowcases && showcases.length > 0 && (
        <div ref={stripRef} className="relative z-10 mt-14 sm:mt-16 overflow-hidden py-3">
          <motion.div
            style={isDesktopMotion ? { x: stripX } : undefined}
            className="mx-auto max-w-[1380px] px-4 sm:px-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {showcases.map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={MOBILE_SAFE_VIEWPORT}
                  transition={{
                    duration: 0.38,
                    delay: isDesktopMotion ? idx * 0.06 : 0,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={isDesktopMotion ? { y: -8, scale: 1.015 } : undefined}
                  onClick={() => onSelectShowcase(item)}
                  className="group relative overflow-hidden h-[250px] w-full text-left rounded-[26px] bg-[#14161B] p-2 border border-white/[0.08] shadow-[0_14px_35px_rgba(0,0,0,0.45)] transition-colors hover:border-[#7DE917]/45 hover:shadow-[0_22px_50px_rgba(0,0,0,0.65)] cursor-pointer"
                >
                  <BorderBeam
                    durationSec={10}
                    hoverOnly
                    className="opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  />
                  <ShowcaseCardVisual item={item} />
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* Quick In-Page Jump Links + Social Links Bar */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={MOBILE_SAFE_VIEWPORT}
        transition={{ duration: 0.35 }}
        className="relative z-10 mx-auto mt-10 max-w-[1160px] px-5 sm:px-8"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-white/[0.08] pb-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-white/55">
            <span className="font-medium text-white/45">On this page:</span>
            {sectionAnchors.map((anchor) => (
              <a
                key={anchor.id}
                href={anchor.href}
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate(anchor.id);
                  }
                }}
                className="font-medium text-white/75 transition-colors hover:text-[#7DE917]"
              >
                <ScrambleLabel text={anchor.label} />
              </a>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-5 sm:gap-7">
            <span className="text-xs sm:text-sm font-medium text-white/45">
              Follow my work:
            </span>
            {socialItems.map((social) => (
              <a
                key={social.name}
                href={safeExternalUrl(social.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-white underline decoration-[#7DE917]/50 underline-offset-4 transition-all hover:-translate-y-0.5 hover:text-[#7DE917] hover:decoration-[#7DE917]"
              >
                {social.name}
              </a>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
