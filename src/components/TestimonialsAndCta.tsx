import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import type { COBEOptions } from 'cobe';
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
import { CursorText, type CursorActor } from './CursorText';
import { Globe } from '@/components/ui/globe';

const STUDIO_COORDS: [number, number] = [23.0225, 72.5714]; // Ahmedabad, India

const CTA_CURSORS: CursorActor[] = [
  {
    id: 'cta-shripal',
    name: 'Shripal',
    color: '#7DE917',
    comment: 'Available now',
    startX: -36,
    startY: -22,
    anchor: 'top-left',
    delay: 0.2,
  },
  {
    id: 'cta-client',
    name: 'You',
    color: '#38BDF8',
    comment: 'Book sprint',
    startX: 38,
    startY: 20,
    anchor: 'bottom-right',
    delay: 0.7,
  },
];

interface ReviewCardItem {
  id: string;
  quote: string;
  name: string;
  role: string;
  avatar?: string;
  initials: string;
  location?: string;
  lat?: number;
  lng?: number;
  isPlaceholder?: boolean;
}

const PLACEHOLDER_REVIEWS: ReviewCardItem[] = [
  {
    id: 'placeholder-01',
    quote:
      'Client feedback placeholder — verified reviews from completed product design, UX/UI, or Upwork engagements will appear here once published.',
    name: 'Client Name Pending',
    role: 'Role & Company · Review slot 01',
    initials: '01',
    isPlaceholder: true,
  },
  {
    id: 'placeholder-02',
    quote:
      'Client feedback placeholder — only genuine client testimonials with written permission are added to this portfolio section.',
    name: 'Client Name Pending',
    role: 'Role & Company · Review slot 02',
    initials: '02',
    isPlaceholder: true,
  },
  {
    id: 'placeholder-03',
    quote:
      'Client feedback placeholder — share a quick note on product outcomes, handoff clarity, or sprint speed after project delivery.',
    name: 'Client Name Pending',
    role: 'Role & Company · Review slot 03',
    initials: '03',
    isPlaceholder: true,
  },
  {
    id: 'placeholder-04',
    quote:
      'Client feedback placeholder — reserved for an upcoming verified review from a SaaS, fintech, or startup collaboration.',
    name: 'Client Name Pending',
    role: 'Role & Company · Review slot 04',
    initials: '04',
    isPlaceholder: true,
  },
];

function AsteriskMark({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 2.5C13.1 2.5 13.7 5.2 13.5 8.1C15.9 6.5 18.6 5.6 19.2 6.6C19.8 7.6 17.7 9.6 15.1 10.9C17.9 11.4 20.6 12.6 20.2 13.7C19.8 14.8 16.9 14.6 14.2 13.4C15.2 16.1 15.4 18.9 14.3 19.3C13.2 19.7 12.1 17.2 11.8 14.3C10.1 16.8 8 18.7 7.1 18C6.2 17.3 7.5 14.6 9.6 12.5C6.8 12.9 4 12.4 3.9 11.2C3.8 10 6.5 9.3 9.4 9.6C7.5 7.5 6.4 4.8 7.4 4.1C8.4 3.4 10.5 5.2 11.7 7.9C11.4 5 10.9 2.5 12 2.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function getInitials(name: string, index: number): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return String(index + 1).padStart(2, '0');
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function splitHeadlineLines(raw: string): [string, string] {
  const clean = (raw || 'Feedback From Our Valued Clients').replace(/\.$/, '').trim();
  const words = clean.split(/\s+/);
  if (words.length <= 2) return [clean, ''];
  if (words.length === 3) return [words.slice(0, 2).join(' '), words[2]];
  const splitAt = Math.ceil(words.length / 2);
  return [words.slice(0, splitAt).join(' '), words.slice(splitAt).join(' ')];
}

interface TestimonialsAndCtaProps {
  siteContent?: ExtendedSiteContent;
  onOpenContact: () => void;
}

export function TestimonialsAndCta({
  siteContent = DEFAULT_EXTENDED_SITE_CONTENT,
  onOpenContact,
}: TestimonialsAndCtaProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const isDesktopMotion = useIsDesktopMotion();

  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ['start end', 'end start'],
  });

  const collageYLeft = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const collageYRight = useTransform(scrollYProgress, [0, 1], [-20, 22]);
  const collageYBottom = useTransform(scrollYProgress, [0, 1], [12, -14]);

  const hasRealTestimonials = siteContent.testimonials.length > 0;

  const reviewCards: ReviewCardItem[] = useMemo(() => {
    if (hasRealTestimonials) {
      return siteContent.testimonials.map((item, idx) => ({
        id: item.id,
        quote: item.quote,
        name: item.name,
        role: item.role,
        avatar: item.avatar,
        initials: getInitials(item.name, idx),
        location: item.location,
        lat: typeof item.lat === 'number' && Number.isFinite(item.lat) ? item.lat : undefined,
        lng: typeof item.lng === 'number' && Number.isFinite(item.lng) ? item.lng : undefined,
        isPlaceholder: false,
      }));
    }
    return PLACEHOLDER_REVIEWS;
  }, [hasRealTestimonials, siteContent.testimonials]);

  const safeIndex = activeIndex >= reviewCards.length ? 0 : activeIndex;
  const activeReview = reviewCards[safeIndex];

  const clientGeoReviews = useMemo(
    () =>
      reviewCards.filter(
        (r): r is ReviewCardItem & { lat: number; lng: number } =>
          !r.isPlaceholder && typeof r.lat === 'number' && typeof r.lng === 'number'
      ),
    [reviewCards]
  );

  const activeFocusLocation: [number, number] | null =
    activeReview &&
    !activeReview.isPlaceholder &&
    typeof activeReview.lat === 'number' &&
    typeof activeReview.lng === 'number'
      ? [activeReview.lat, activeReview.lng]
      : null;

  const activeGeoId =
    activeReview &&
    !activeReview.isPlaceholder &&
    typeof activeReview.lat === 'number' &&
    typeof activeReview.lng === 'number'
      ? activeReview.id
      : null;

  const testimonialsGlobeConfig: COBEOptions = useMemo(() => {
    const markers: NonNullable<COBEOptions['markers']> = [
      { location: STUDIO_COORDS, size: 0.09 },
      ...clientGeoReviews.map((item) => ({
        location: [item.lat, item.lng] as [number, number],
        size: item.id === activeGeoId ? 0.12 : 0.08,
      })),
    ];

    const arcs: NonNullable<COBEOptions['arcs']> = clientGeoReviews.map((item) => ({
      from: STUDIO_COORDS,
      to: [item.lat, item.lng] as [number, number],
    }));

    return {
      width: 720,
      height: 720,
      devicePixelRatio: 1.5,
      phi: 3.45,
      theta: 0.28,
      dark: 1,
      diffuse: 1.15,
      mapSamples: 12000,
      mapBrightness: 3.4,
      baseColor: [0.16, 0.18, 0.22],
      markerColor: [125 / 255, 233 / 255, 23 / 255],
      glowColor: [0.18, 0.34, 0.08],
      arcColor: [125 / 255, 233 / 255, 23 / 255],
      arcWidth: 0.6,
      arcHeight: 0.26,
      markers,
      arcs,
    };
  }, [clientGeoReviews, activeGeoId]);

  const faqs =
    siteContent.faqs.length > 0 ? siteContent.faqs : CONTACT_FAQ_ITEMS;

  const [headlineLine1, headlineLine2] = splitHeadlineLines(
    siteContent.testimonialsHeading
  );

  const handlePrev = () => {
    setActiveIndex(safeIndex === 0 ? reviewCards.length - 1 : safeIndex - 1);
  };

  const handleNext = () => {
    setActiveIndex(safeIndex === reviewCards.length - 1 ? 0 : safeIndex + 1);
  };

  return (
    <>
      {/* Client Reviews Section — Dotted World Map + Peeking Horizontal Card Carousel */}
      {siteContent.sectionVisibility.testimonials && (
        <section
          id="testimonials"
          className="relative py-16 sm:py-24 overflow-x-clip bg-[#0B0C0F]"
        >
          <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
            {/* Top-left kicker + two-line gradient heading matching reference */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOBILE_SAFE_VIEWPORT}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-[600px]"
            >
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#7DE917]">
                <AsteriskMark className="h-4 w-4 shrink-0" />
                <span>
                  {hasRealTestimonials
                    ? 'Client Reviews'
                    : 'Client Reviews · Placeholders Only'}
                </span>
              </div>

              <h2
                id="testimonials-heading"
                className="mt-4 font-display text-[36px] sm:text-[48px] lg:text-[54px] font-semibold leading-[1.08] tracking-[-0.03em] text-white"
              >
                <span className="block">{headlineLine1}</span>
                {headlineLine2 && (
                  <span className="block bg-gradient-to-r from-[#A8F65E] via-[#7DE917] to-[#34D399] bg-clip-text text-transparent">
                    {headlineLine2}
                    <span className="text-[#7DE917]">.</span>
                  </span>
                )}
              </h2>
            </motion.div>

            {/* Split stage: Dotted World Map (Left) + Peeking Testimonial Strip (Right) */}
            <div className="mt-10 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Left: Rotating 3D Globe plotting client locations from fetched API reviews */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={MOBILE_SAFE_VIEWPORT}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6 flex flex-col items-center lg:items-start"
              >
                <div className="relative h-[300px] sm:h-[360px] lg:h-[400px] w-full max-w-[440px] overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-[0.14] blur-3xl"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 55%, #7DE917 0%, transparent 66%)',
                    }}
                  />
                  <Globe
                    className="top-1 max-w-[440px]"
                    config={testimonialsGlobeConfig}
                    focusLocation={activeFocusLocation}
                    autoRotate={!activeFocusLocation}
                    ariaLabel="Interactive 3D globe displaying client review locations"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B0C0F] to-transparent"
                  />
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-1 text-xs text-[#9CA2AF]">
                  <span className="inline-flex items-center gap-1.5 text-white/80 font-medium">
                    <MapPin className="h-3.5 w-3.5 text-[#7DE917]" aria-hidden="true" />
                    <span>
                      {activeReview?.location
                        ? activeReview.location
                        : clientGeoReviews.length > 0
                        ? `${clientGeoReviews.length} client locations synced`
                        : 'Studio hub: Ahmedabad, India'}
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-white/25">
                    ·
                  </span>
                  <span>
                    {clientGeoReviews.length > 0
                      ? 'Drag to rotate or switch reviews'
                      : 'Client pins appear when API reviews include locations'}
                  </span>
                </div>
              </motion.div>

              {/* Right: Horizontal Peeking Card Carousel */}
              <div className="lg:col-span-6 min-w-0">
                <div className="relative overflow-hidden lg:-mr-24 xl:-mr-36 lg:pr-4">
                  <div
                    style={{
                      transform: `translate3d(calc(-${safeIndex} * (var(--t-card-w) + var(--t-card-gap))), 0, 0)`,
                    }}
                    className="flex [--t-card-w:88%] sm:[--t-card-w:440px] lg:[--t-card-w:460px] [--t-card-gap:20px] gap-[var(--t-card-gap)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                  >
                    {reviewCards.map((card, idx) => {
                      const isActive = idx === safeIndex;
                      return (
                        <article
                          key={card.id}
                          onClick={() => setActiveIndex(idx)}
                          className={`w-[var(--t-card-w)] shrink-0 rounded-[18px] border bg-[#14161B] p-7 sm:p-8 transition-colors duration-200 cursor-pointer flex flex-col justify-between min-h-[268px] ${
                            isActive
                              ? 'border-[#7DE917]/55 shadow-[0_20px_55px_rgba(0,0,0,0.55)]'
                              : 'border-[#7DE917]/20 opacity-65 hover:opacity-90 hover:border-[#7DE917]/40'
                          }`}
                        >
                          <p className="text-[15px] sm:text-[16px] leading-[1.72] text-white/85">
                            {card.isPlaceholder ? `“${card.quote}”` : card.quote}
                          </p>

                          <div className="mt-8 flex items-center gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#7DE917]/40 bg-[#1B1E25]">
                              {card.avatar ? (
                                <ResponsiveImage
                                  src={card.avatar}
                                  alt={card.name}
                                  width={48}
                                  height={48}
                                  sizes="48px"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <span className="font-mono text-xs font-semibold text-[#7DE917] tabular-nums">
                                  {card.initials}
                                </span>
                              )}
                            </div>

                            <div className="min-w-0">
                              <div className="font-display text-sm sm:text-[15px] font-bold uppercase tracking-[0.04em] text-white truncate">
                                {card.name}
                              </div>
                              <div className="mt-0.5 text-xs font-medium text-[#9CA2AF] truncate">
                                {card.role}
                                {card.location ? ` · ${card.location}` : ''}
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>

                {/* Controls + quiet counter / authenticity note */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <motion.button
                      type="button"
                      whileHover={isDesktopMotion ? { scale: 1.06 } : undefined}
                      whileTap={{ scale: 0.94 }}
                      onClick={handlePrev}
                      aria-label="Previous testimonial"
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.12] bg-[#14161B] text-white transition-colors hover:border-[#7DE917] hover:bg-[#7DE917] hover:text-[#0B0C0F] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7DE917]"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={isDesktopMotion ? { scale: 1.06 } : undefined}
                      whileTap={{ scale: 0.94 }}
                      onClick={handleNext}
                      aria-label="Next testimonial"
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.12] bg-[#14161B] text-white transition-colors hover:border-[#7DE917] hover:bg-[#7DE917] hover:text-[#0B0C0F] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7DE917]"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </motion.button>
                    <span className="ml-1 font-mono text-xs font-medium text-white/55 tabular-nums">
                      {String(safeIndex + 1).padStart(2, '0')} /{' '}
                      {String(reviewCards.length).padStart(2, '0')}
                    </span>
                  </div>

                  {!hasRealTestimonials && (
                    <p className="text-xs text-[#9CA2AF]">
                      Verified reviews only — placeholders shown until published.
                    </p>
                  )}
                </div>
              </div>
            </div>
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
                  <div className="mb-6 pt-3">
                    <CursorText
                      text="Let’s build together"
                      highlightColor="#7DE917"
                      cursors={CTA_CURSORS}
                      textClassName="text-xs font-semibold uppercase tracking-[0.14em] text-[#7DE917]"
                    />
                  </div>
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
