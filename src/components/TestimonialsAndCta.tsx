import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  CONTACT_FAQ_ITEMS,
  DEFAULT_EXTENDED_SITE_CONTENT,
  ExtendedSiteContent,
} from '../data/portfolioData';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';
import {
  BorderBeam,
  FuturisticCard,
  MagneticAnchor,
  PortfolioBackdrop,
} from './MotionWrappers';
import { ResponsiveImage } from './ResponsiveImage';
import SplitText from './SplitText';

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

  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ['start end', 'end start'],
  });

  const collageYLeft = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const collageYRight = useTransform(scrollYProgress, [0, 1], [-20, 22]);
  const collageYBottom = useTransform(scrollYProgress, [0, 1], [12, -14]);

  const testimonials =
    siteContent.testimonials.length > 0
      ? siteContent.testimonials
      : DEFAULT_EXTENDED_SITE_CONTENT.testimonials;
  const safeIndex = activeIndex >= testimonials.length ? 0 : activeIndex;

  const faqs =
    siteContent.faqs.length > 0 ? siteContent.faqs : CONTACT_FAQ_ITEMS;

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
      {/* Client Reviews Section (Real verified reviews, or transparent placeholders only) */}
      {siteContent.sectionVisibility.testimonials && (
        <section id="testimonials" className="py-16 sm:py-24 overflow-x-clip bg-[#0B0C0F]">
          <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
            {current ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={MOBILE_SAFE_VIEWPORT}
                  transition={{ duration: 0.4 }}
                  className="lg:col-span-5"
                >
                  <h2
                    id="testimonials-heading"
                    className="font-display text-3xl sm:text-[42px] font-bold leading-[1.15] tracking-[-0.025em] text-white"
                  >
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
                      className="relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#14161B] p-8 sm:p-11 shadow-[0_24px_55px_rgba(0,0,0,0.5)]"
                    >
                      <BorderBeam durationSec={10} />
                      <p className="text-base sm:text-lg leading-[1.7] text-white/85">
                        {current.quote}
                      </p>
                      <div className="mt-7 flex items-center gap-4">
                        <ResponsiveImage
                          src={current.avatar}
                          alt=""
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
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                <div className="lg:col-span-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7DE917]">
                    Client Reviews · Placeholders Only
                  </p>
                  <h2
                    id="testimonials-heading"
                    className="mt-3 font-display text-3xl sm:text-[42px] font-bold leading-[1.15] tracking-[-0.025em] text-white"
                  >
                    {siteContent.testimonialsHeading.replace(/\.$/, '')}
                    <span className="text-[#7DE917]">.</span>
                  </h2>
                  <p className="mt-4 text-sm leading-[1.7] text-[#9CA2AF]">
                    Only genuine client feedback with written permission is published here. Placeholder slots are shown below until real project reviews are added.
                  </p>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {[1, 2].map((slot) => (
                    <div
                      key={slot}
                      className="rounded-[24px] border border-dashed border-white/[0.16] bg-[#14161B] p-6 sm:p-7"
                    >
                      <span className="inline-block rounded-full border border-white/[0.1] bg-[#1B1E25] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white/60">
                        Review Placeholder 0{slot}
                      </span>
                      <p className="mt-4 text-sm leading-[1.7] text-[#9CA2AF]">
                        &ldquo;[Client quote placeholder — awaiting verified feedback from a completed engagement.]&rdquo;
                      </p>
                      <div className="mt-6 flex items-center gap-3 border-t border-white/[0.06] pt-4">
                        <div
                          aria-hidden="true"
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.12] bg-[#1B1E25] text-xs font-semibold text-white/40"
                        >
                          0{slot}
                        </div>
                        <div>
                          <div className="font-display text-xs font-semibold text-white/80">
                            Client Name Placeholder
                          </div>
                          <div className="text-[11px] text-white/45">
                            Role &amp; Company (Pending)
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Editorial FAQ & Design Process Section for AEO / Voice / Direct Clarity */}
      <section id="faq" className="py-12 sm:py-16 bg-[#0B0C0F]">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7DE917]">
                Design Clarity &amp; Answers
              </p>
              <h2
                id="faq-heading"
                className="mt-3 font-display text-3xl sm:text-[38px] font-bold leading-[1.15] tracking-[-0.025em] text-white"
              >
                How does Product Design with Shripal work<span className="text-[#7DE917]">?</span>
              </h2>
              <p className="mt-4 text-[15px] leading-[1.7] text-[#9CA2AF]">
                Product design with Shripal Panchiwala is a focused UX/UI and brand design service for SaaS teams and startups. Every sprint pairs clear user research, clean Figma design systems, and responsive web handoff so teams launch products faster with confidence.
              </p>

              <div className="mt-6 rounded-[22px] border border-white/[0.08] bg-[#14161B] p-6">
                <h3
                  id="faq-how-to-start"
                  className="font-display text-base font-semibold text-white"
                >
                  How to start a UX/UI or brand design project?
                </h3>
                <ol className="mt-3.5 list-decimal pl-5 space-y-2 text-sm leading-[1.6] text-[#9CA2AF]">
                  <li>Share your product goals, timeline, and scope on the contact page.</li>
                  <li>Review a clear sprint plan covering UX research, UI design, and deliverables.</li>
                  <li>Kick off weekly Figma reviews through to final dev handoff or Framer launch.</li>
                </ol>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {faqs.map((faq, idx) => (
                <FuturisticCard
                  key={`${faq.question}-${idx}`}
                  className="p-6"
                >
                  <h3
                    id={`faq-q-${idx}`}
                    className="font-display text-base font-semibold leading-snug text-white"
                  >
                    {faq.question}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.7] text-[#9CA2AF]">
                    {faq.answer}
                  </p>
                </FuturisticCard>
              ))}
            </div>
          </div>
        </div>
      </section>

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
              <PortfolioBackdrop variant="aurora" />
              <BorderBeam durationSec={9} />

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                {/* Left Tilted Portfolio Collage with scroll parallax (desktop only) */}
                <div className="lg:col-span-6 relative flex items-center justify-center min-h-[210px] sm:min-h-[250px]">
                  <div className="relative w-full max-w-[380px] h-[220px]">
                    <motion.div
                      style={isDesktopMotion ? { y: collageYLeft } : undefined}
                      whileHover={isDesktopMotion ? { rotate: -2, scale: 1.04 } : undefined}
                      className="absolute left-0 top-6 w-[180px] -rotate-6 rounded-2xl border border-white/10 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] p-3.5 shadow-2xl"
                    >
                      <div className="text-[10px] font-semibold text-white/75">Venture Portal</div>
                      <div className="mt-1 font-display text-xs font-bold leading-snug">
                        Product Deal Flow UI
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
                        Agency Brand Design UI
                      </div>
                      <div className="mt-3 flex gap-1.5">
                        <div className="h-8 flex-1 rounded bg-white/20" />
                        <div className="h-8 flex-1 rounded bg-white/20" />
                      </div>
                    </motion.div>

                    <motion.div
                      style={isDesktopMotion ? { y: collageYBottom } : undefined}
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
                  <SplitText
                    id="cta-heading"
                    text={siteContent.ctaTitle}
                    delay={100}
                    duration={0.6}
                    ease="power3.out"
                    splitType="words"
                    from={{ opacity: 0, y: 24 }}
                    to={{ opacity: 1, y: 0 }}
                    threshold={0.1}
                    rootMargin="-40px"
                    textAlign="left"
                    tag="h2"
                    trigger="view"
                    accentColor="#7DE917"
                    className="font-display text-3xl sm:text-[42px] font-bold leading-[1.15] tracking-[-0.025em] text-white pb-1"
                  />
                  <p className="mt-4 max-w-[440px] text-[15px] leading-[1.7] text-[#9CA2AF]">
                    {siteContent.ctaDescription}
                  </p>
                  <div className="mt-8">
                    <MagneticAnchor
                      href="/contact"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenContact();
                      }}
                      className="inline-flex items-center gap-2.5 rounded-full bg-[#7DE917] py-2 pl-6 pr-2 text-sm font-semibold text-[#0B0C0F] shadow-[0_12px_32px_rgba(125,233,23,0.3)] transition-colors hover:bg-[#93F334]"
                    >
                      <span>{siteContent.ctaButtonText}</span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </MagneticAnchor>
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
