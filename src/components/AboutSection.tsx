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
import { ResponsiveImage } from './ResponsiveImage';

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

  const { scrollYProgress } = useScroll();

  const photoRotate = useTransform(scrollYProgress, [0, 0.5, 1], [-5, -2.5, 0.5]);
  const photoY = useTransform(scrollYProgress, [0, 1], [20, -20]);

  const highlights = siteContent.aboutHighlights;
  const locationCountry = settings.location.split(',').pop()?.trim() || settings.location;

  return (
    <section ref={sectionRef} id="about" className="relative py-16 sm:py-24 overflow-x-clip bg-[#0B0C0F]">
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute top-1/2 left-[6%] -translate-y-1/2 h-[340px] w-[340px] rounded-full opacity-[0.07] blur-3xl"
        style={{
          background: 'radial-gradient(circle, #7DE917 0%, transparent 70%)',
        }}
      />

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
            <motion.div
              style={isDesktopMotion ? { rotate: photoRotate, y: photoY } : undefined}
              whileHover={isDesktopMotion ? { rotate: 0, scale: 1.015 } : undefined}
              transition={{ type: 'spring', stiffness: 220, damping: 22 }}
              className="relative w-full max-w-[430px] -rotate-[2deg] lg:rotate-0 rounded-[28px] border border-white/[0.09] bg-[#14161B] p-3.5 shadow-[0_28px_70px_rgba(0,0,0,0.6)]"
            >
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
                    'Designer working at a dual-monitor studio desk'
                  )}
                  width={1024}
                  height={1024}
                  sizes="(max-width: 640px) 90vw, 430px"
                  className="h-full w-full object-cover"
                />
              </div>
            </motion.div>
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

            <p className="mt-5 text-[15px] sm:text-base leading-[1.7] text-[#9CA2AF]">
              {siteContent.aboutIntro}
            </p>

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
              <motion.a
                href="/contact"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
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
              </motion.a>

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
      </div>
    </section>
  );
}
