import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  DEFAULT_EXTENDED_SITE_CONTENT,
  ExtendedSiteContent,
} from '../data/portfolioData';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';
import { ResponsiveImage } from './ResponsiveImage';

interface TestimonialsAndCtaProps {
  siteContent?: ExtendedSiteContent;
  onOpenContact: () => void;
}

export function TestimonialsAndCta({
  siteContent = DEFAULT_EXTENDED_SITE_CONTENT,
  onOpenContact,
}: TestimonialsAndCtaProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const isDesktopMotion = useIsDesktopMotion();

  const { scrollYProgress } = useScroll();

  const collageYLeft = useTransform(scrollYProgress, [0, 1], [20, -20]);
  const collageYRight = useTransform(scrollYProgress, [0, 1], [-16, 18]);

  const testimonials =
    siteContent.testimonials.length > 0
      ? siteContent.testimonials
      : DEFAULT_EXTENDED_SITE_CONTENT.testimonials;
  const safeIndex = activeIndex >= testimonials.length ? 0 : activeIndex;

  const handlePrev = () => {
    setDirection(-1);
    setActiveIndex(safeIndex === 0 ? testimonials.length - 1 : safeIndex - 1);
  };

  const handleNext = () => {
    setDirection(1);
    setActiveIndex(safeIndex === testimonials.length - 1 ? 0 : safeIndex + 1);
  };

  const current = testimonials[safeIndex];

  return (
    <>
      {/* Client Testimonials Slider */}
      {siteContent.sectionVisibility.testimonials && current && (
        <section id="testimonials" className="py-16 sm:py-24 overflow-x-clip bg-[#0B0C0F]">
          <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={MOBILE_SAFE_VIEWPORT}
                transition={{ duration: 0.4 }}
                className="lg:col-span-5"
              >
                <h2 className="font-display text-3xl sm:text-[42px] font-bold leading-[1.15] tracking-[-0.025em] text-white">
                  {siteContent.testimonialsHeading.replace(/\.$/, '')}
                  <span className="text-[#7DE917]">.</span>
                </h2>
                <div className="mt-8 flex items-center gap-3">
                  <motion.button
                    type="button"
                    whileHover={isDesktopMotion ? { scale: 1.06 } : undefined}
                    whileTap={{ scale: 0.94 }}
                    onClick={handlePrev}
                    aria-label="Previous testimonial"
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.12] bg-[#14161B] text-white shadow-xs transition-colors hover:border-[#7DE917] hover:bg-[#7DE917] hover:text-[#0B0C0F] cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={isDesktopMotion ? { scale: 1.06 } : undefined}
                    whileTap={{ scale: 0.94 }}
                    onClick={handleNext}
                    aria-label="Next testimonial"
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.12] bg-[#14161B] text-white shadow-xs transition-colors hover:border-[#7DE917] hover:bg-[#7DE917] hover:text-[#0B0C0F] cursor-pointer"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </motion.button>
                  <span className="ml-2 text-xs font-medium text-white/50 tabular-nums">
                    {String(safeIndex + 1).padStart(2, '0')} /{' '}
                    {String(testimonials.length).padStart(2, '0')}
                  </span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={MOBILE_SAFE_VIEWPORT}
                transition={{ duration: 0.4, delay: isDesktopMotion ? 0.08 : 0 }}
                className="lg:col-span-7 overflow-hidden"
              >
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={current.id}
                    custom={direction}
                    initial={{ opacity: 0, x: direction * 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -14 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-[28px] border border-white/[0.08] bg-[#14161B] p-8 sm:p-11 shadow-[0_24px_55px_rgba(0,0,0,0.5)]"
                  >
                    <p className="text-base sm:text-lg leading-[1.7] text-white/85">
                      {current.quote}
                    </p>
                    <div className="mt-7 flex items-center gap-4">
                      <ResponsiveImage
                        src={current.avatar}
                        alt={current.name}
                        width={48}
                        height={48}
                        sizes="48px"
                        className="h-12 w-12 rounded-full object-cover border border-white/[0.12]"
                      />
                      <div>
                        <div className="font-display text-sm font-bold text-white">
                          {current.name}
                        </div>
                        <div className="text-xs font-medium text-white/50">
                          {current.role}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* Dark Rounded CTA Banner */}
      {siteContent.sectionVisibility.ctaBanner && (
        <section ref={bannerRef} className="py-6 sm:py-10 bg-[#0B0C0F]">
          <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOBILE_SAFE_VIEWPORT}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative overflow-hidden rounded-[36px] border border-white/[0.09] bg-[#14161B] px-7 py-12 sm:px-14 sm:py-16 text-white shadow-[0_28px_75px_rgba(0,0,0,0.55)]"
            >
              {/* Subtle glow accent */}
              <div
                aria-hidden="true"
                className="hidden sm:block pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-[0.16] blur-3xl"
                style={{
                  background: 'radial-gradient(circle, #7DE917 0%, transparent 70%)',
                }}
              />

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                {/* Left Tilted Portfolio Collage with scroll parallax (desktop only) */}
                <div className="lg:col-span-6 relative flex items-center justify-center min-h-[210px] sm:min-h-[250px]">
                  <div className="relative w-full max-w-[380px] h-[220px]">
                    <motion.div
                      style={isDesktopMotion ? { y: collageYLeft } : undefined}
                      whileHover={isDesktopMotion ? { rotate: -2, scale: 1.04 } : undefined}
                      className="absolute left-0 top-6 w-[180px] -rotate-6 rounded-2xl border border-white/10 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] p-3.5 shadow-2xl"
                    >
                      <div className="text-[10px] font-semibold text-white/75">Invstor X</div>
                      <div className="mt-1 font-display text-xs font-bold leading-snug">
                        Venture Deal Portal
                      </div>
                      <div className="mt-3 h-10 rounded-lg bg-white/15" />
                    </motion.div>

                    <motion.div
                      style={isDesktopMotion ? { y: collageYRight } : undefined}
                      whileHover={isDesktopMotion ? { rotate: 2, scale: 1.04 } : undefined}
                      className="absolute right-2 top-0 w-[185px] rotate-6 rounded-2xl border border-white/10 bg-gradient-to-br from-[#EC4899] to-[#7C3AED] p-3.5 shadow-2xl"
                    >
                      <div className="text-[10px] font-semibold text-white/75">Creativflow X</div>
                      <div className="mt-1 font-display text-xs font-bold leading-snug">
                        Agency Conversion UI
                      </div>
                      <div className="mt-3 flex gap-1.5">
                        <div className="h-8 flex-1 rounded bg-white/20" />
                        <div className="h-8 flex-1 rounded bg-white/20" />
                      </div>
                    </motion.div>

                    <motion.div
                      whileHover={isDesktopMotion ? { y: -4, rotate: 0 } : undefined}
                      className="absolute left-16 bottom-0 w-[205px] rotate-1 rounded-2xl border border-white/15 bg-[#1F222A] p-3.5 shadow-2xl"
                    >
                      <div className="flex items-center justify-between text-[10px] text-white/70">
                        <span>Bnkify Treasury</span>
                        <span className="text-[#7DE917] font-semibold">$46,226</span>
                      </div>
                      <div className="mt-2 h-2 w-full rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full w-2/3 rounded-full bg-[#7DE917]" />
                      </div>
                    </motion.div>
                  </div>
                </div>

                {/* Right CTA Copy */}
                <div className="lg:col-span-6 text-left">
                  <motion.div
                    animate={isDesktopMotion ? { y: [0, -3, 0] } : undefined}
                    transition={
                      isDesktopMotion
                        ? { repeat: Infinity, duration: 3, ease: 'easeInOut' }
                        : undefined
                    }
                    className="inline-block text-3xl mb-3"
                    aria-hidden="true"
                  >
                    👀
                  </motion.div>
                  <h2 className="font-display text-3xl sm:text-[42px] font-bold tracking-[-0.025em] text-white">
                    {siteContent.ctaTitle.replace(/!$/, '')}
                    <span className="text-[#7DE917]">!</span>
                  </h2>
                  <p className="mt-4 max-w-[440px] text-[15px] leading-[1.7] text-[#9CA2AF]">
                    {siteContent.ctaDescription}
                  </p>
                  <div className="mt-8">
                    <motion.button
                      type="button"
                      whileHover={isDesktopMotion ? { scale: 1.03 } : undefined}
                      whileTap={{ scale: 0.98 }}
                      onClick={onOpenContact}
                      className="inline-flex items-center gap-2.5 rounded-full bg-[#7DE917] py-2 pl-6 pr-2 text-sm font-semibold text-[#0B0C0F] shadow-[0_12px_32px_rgba(125,233,23,0.3)] transition-colors hover:bg-[#93F334] cursor-pointer"
                    >
                      <span>{siteContent.ctaButtonText}</span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      )}
    </>
  );
}
