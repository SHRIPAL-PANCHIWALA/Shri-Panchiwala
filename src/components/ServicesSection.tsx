import React, { useRef } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  Mail,
  Palette,
  PenTool,
  SquareCode,
} from 'lucide-react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  CoreServiceSpec,
  DEFAULT_CLIENT_SITE_SETTINGS,
  DEFAULT_EXTENDED_SITE_CONTENT,
  ExtendedSiteContent,
  ServiceDetail,
} from '../data/portfolioData';
import type { SiteSettingsRecord } from '../db/repository';
import { CursorText, type CursorActor } from './CursorText';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';
import {
  BorderBeam,
  MagneticAnchor,
  PortfolioBackdrop,
  TextBlurReveal,
} from './MotionWrappers';

const SERVICES_CURSORS: CursorActor[] = [
  {
    id: 'srv-brand',
    name: 'Brand',
    color: '#C084FC',
    comment: 'Identity',
    startX: -34,
    startY: -22,
    anchor: 'top-left',
    delay: 0.25,
  },
  {
    id: 'srv-framer',
    name: 'Framer',
    color: '#38BDF8',
    comment: 'Live build',
    startX: 38,
    startY: 22,
    anchor: 'bottom-right',
    delay: 0.75,
  },
];

interface ServicesSectionProps {
  settings?: SiteSettingsRecord;
  siteContent?: ExtendedSiteContent;
  onOpenContact: (preselectedService?: string) => void;
  onBrowseAllServices: () => void;
  onSelectService: (categoryTitle: string, item: ServiceDetail) => void;
}

const BRAND_ACCENT = '#7DE917';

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
      <span className="font-display text-base font-bold tracking-tight">{name}</span>
    </div>
  );
}

function ServiceGlyph({ icon }: { icon: CoreServiceSpec['icon'] }) {
  const cls =
    'h-5 w-5 sm:h-6 sm:w-6 text-[#7DE917] transition-colors duration-300 group-hover:text-[#0B0C0F]';
  if (icon === 'product') return <Layers className={cls} strokeWidth={2.1} />;
  if (icon === 'uxui') return <PenTool className={cls} strokeWidth={2.1} />;
  if (icon === 'brand') return <Palette className={cls} strokeWidth={2.1} />;
  return <SquareCode className={cls} strokeWidth={2.1} />;
}

function DarkServiceCard({
  col,
  index,
  isDesktopMotion,
  onSelect,
}: {
  col: CoreServiceSpec;
  index: number;
  isDesktopMotion: boolean;
  onSelect: (col: CoreServiceSpec, item?: ServiceDetail) => void;
}) {
  const mouseX = useMotionValue(-180);
  const mouseY = useMotionValue(-180);

  const spotlight = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, rgba(125,233,23, 0.14), transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!isDesktopMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={MOBILE_SAFE_VIEWPORT}
      whileHover={isDesktopMotion ? { y: -6 } : undefined}
      transition={{
        duration: 0.42,
        delay: index * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseMove={handleMouseMove}
      onClick={() => onSelect(col)}
      style={{ containerType: 'inline-size' }}
      className="group relative overflow-hidden flex h-full flex-col justify-between rounded-[24px] border border-white/[0.08] bg-[#14161B] p-5 sm:p-6 lg:p-5 xl:p-6 shadow-[0_18px_45px_rgba(0,0,0,0.35)] transition-colors duration-300 hover:border-[#7DE917]/50 hover:bg-[#181A20] cursor-pointer"
    >
      {/* Interactive cursor spotlight layer (desktop only) */}
      {isDesktopMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: spotlight }}
        />
      )}
      <BorderBeam
        durationSec={9}
        hoverOnly
        className="opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />

      {/* Subtle top-edge lime accent shimmer on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#7DE917]/0 to-transparent transition-all duration-300 group-hover:via-[#7DE917]/80"
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-2xl border border-white/[0.09] bg-[#1C1F26] transition-all duration-300 group-hover:border-[#7DE917] group-hover:bg-[#7DE917] group-hover:scale-105 group-hover:-rotate-3">
            <ServiceGlyph icon={col.icon} />
          </div>
          <span className="font-mono text-xs font-medium text-white/35 tabular-nums transition-colors duration-300 group-hover:text-[#7DE917]">
            {col.number}
          </span>
        </div>

        <h3
          id={`service-${col.id}`}
          className="mt-6 sm:mt-7 font-display text-[clamp(14.5px,6cqi,21px)] font-medium leading-[1.2] tracking-[-0.025em] text-white whitespace-nowrap"
        >
          {col.title}
        </h3>

        <p className="mt-3.5 text-[13.5px] lg:text-[13px] xl:text-[13.5px] leading-[1.65] text-white/60 tracking-[0.005em]">
          {col.description}
        </p>
      </div>

      <div className="relative z-10 mt-7 sm:mt-8 border-t border-white/[0.08] pt-5">
        <ul className="space-y-2">
          {col.deliverables.map((item) => (
            <li key={item.name}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(col, item);
                }}
                className="group/item flex w-full items-center justify-between gap-2 py-1 text-left text-[13.5px] lg:text-[13px] xl:text-[13.5px] font-medium text-white/85 transition-all hover:translate-x-1 hover:text-[#7DE917] cursor-pointer"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#7DE917]/75 transition-transform duration-200 group-hover/item:scale-125 group-hover/item:bg-[#7DE917]"
                  />
                  <span className="leading-snug">{item.name}</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-40 sm:opacity-0 sm:-translate-x-1 text-[#7DE917] transition-all duration-200 group-hover/item:opacity-100 group-hover/item:translate-x-0" />
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-5 pt-4 border-t border-white/[0.06]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(col);
            }}
            className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#1B1E25]/80 px-4 py-2.5 min-h-[42px] text-xs font-semibold uppercase tracking-[0.11em] text-[#7DE917] transition-all duration-200 hover:border-[#7DE917]/50 hover:bg-[#7DE917]/10 group-hover:border-[#7DE917]/40 active:scale-[0.98] cursor-pointer"
          >
            <span>Explore service</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function ServicesSection({
  settings = DEFAULT_CLIENT_SITE_SETTINGS,
  siteContent = DEFAULT_EXTENDED_SITE_CONTENT,
  onOpenContact,
  onBrowseAllServices,
  onSelectService,
}: ServicesSectionProps) {
  const isDesktopMotion = useIsDesktopMotion();
  const servicesBandRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: bandScroll } = useScroll({
    target: servicesBandRef,
    offset: ['start end', 'end start'],
  });
  const glowY = useTransform(bandScroll, [0, 1], [-40, 48]);

  const handleCardSelect = (col: CoreServiceSpec, item?: ServiceDetail) => {
    onSelectService(col.title, {
      name: item?.name ?? col.title,
      summary: item?.summary ?? col.description,
      timeline: item?.timeline ?? col.timeline,
    });
  };

  const headlineLines = (siteContent.servicesHeadline || 'Services\nThat I Do.').split('\n');

  return (
    <section id="services" className="pt-12 sm:pt-16 bg-[#0B0C0F]">
      {/* Featured On Strip — Smooth Masked Marquee */}
      {siteContent.sectionVisibility.featuredBrands && siteContent.featuredBrands.length > 0 && (
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOBILE_SAFE_VIEWPORT}
            transition={{ duration: 0.45 }}
            className="pb-14 sm:pb-16 text-center"
          >
            <p className="text-sm font-medium text-white/50">
              My work has been featured on:
            </p>
            <div
              className="mt-8 overflow-hidden"
              style={{
                maskImage: 'linear-gradient(to right, transparent, #000 10%, #000 90%, transparent)',
                WebkitMaskImage: 'linear-gradient(to right, transparent, #000 10%, #000 90%, transparent)',
              }}
            >
              <div className="flex w-max items-center gap-12 sm:gap-16 animate-portfolio-marquee hover:[animation-play-state:paused]">
                {siteContent.featuredBrands.map((brand, idx) => (
                  <div key={`${brand}-${idx}`} className="shrink-0 px-2">
                    <BrandGlyph name={brand} />
                  </div>
                ))}
                <div aria-hidden="true" className="flex items-center gap-12 sm:gap-16">
                  {siteContent.featuredBrands.map((brand, idx) => (
                    <div key={`dup-${brand}-${idx}`} className="shrink-0 px-2">
                      <BrandGlyph name={brand} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Obsidian Dark Premium Services Band with Horizon Grid & Parallax Aura */}
      <div
        ref={servicesBandRef}
        className="relative overflow-hidden bg-[#0B0C0F] text-white border-y border-white/[0.06] py-16 sm:py-24 lg:py-28"
      >
        <PortfolioBackdrop variant="horizon-grid" />
        {/* Scroll-linked atmospheric accent orb (desktop only) */}
        <motion.div
          aria-hidden="true"
          style={isDesktopMotion ? { y: glowY } : undefined}
          className="hidden sm:block pointer-events-none absolute -top-28 right-[10%] h-[420px] w-[420px] rounded-full opacity-[0.12] blur-3xl will-change-transform"
        >
          <div
            className="h-full w-full rounded-full"
            style={{
              background: `radial-gradient(circle, ${BRAND_ACCENT} 0%, transparent 70%)`,
            }}
          />
        </motion.div>
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute -bottom-44 left-[4%] h-[360px] w-[360px] rounded-full opacity-[0.07] blur-3xl"
          style={{
            background: `radial-gradient(circle, ${BRAND_ACCENT} 0%, transparent 70%)`,
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
          {/* Top Split Header */}
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8 lg:gap-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOBILE_SAFE_VIEWPORT}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7DE917]">
                {siteContent.servicesBadge}
              </p>
              <h2
                id="services-heading"
                className="mt-3 font-display text-[44px] sm:text-[60px] lg:text-[72px] font-medium leading-[0.98] tracking-[-0.04em] text-white"
              >
                {headlineLines.map((line, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <br />}
                    {i === headlineLines.length - 1 ? (
                      <>
                        <CursorText
                          text={line.replace(/\.$/, '')}
                          highlightColor="#7DE917"
                          cursors={SERVICES_CURSORS}
                          textClassName="text-white"
                          className="mt-2"
                        />
                        <span className="text-[#7DE917]">.</span>
                      </>
                    ) : (
                      line
                    )}
                  </React.Fragment>
                ))}
              </h2>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOBILE_SAFE_VIEWPORT}
              transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-[420px] lg:pt-8"
            >
              <TextBlurReveal
                text={siteContent.servicesSummary}
                delay={0.05}
                className="text-[15px] leading-[1.72] tracking-[0.005em] text-white/70"
              />

              <div className="mt-7 flex flex-wrap items-center gap-4 sm:gap-6">
                <motion.a
                  href={`mailto:${settings.email}`}
                  whileHover={isDesktopMotion ? { x: 2 } : undefined}
                  className="inline-flex items-center gap-2 text-sm font-medium text-white/90 transition-colors hover:text-[#7DE917]"
                >
                  <Mail className="h-4 w-4 text-[#7DE917]" />
                  <span className="underline underline-offset-4 decoration-white/30 hover:decoration-[#7DE917]">
                    Write an Email
                  </span>
                </motion.a>

                <MagneticAnchor
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenContact();
                  }}
                  className="group/btn inline-flex items-center gap-2.5 rounded-full bg-[#7DE917] px-6 py-3 text-sm font-semibold text-[#0B0C0F] shadow-[0_12px_32px_rgba(125,233,23,0.34)] transition-colors hover:bg-[#93F334] whitespace-nowrap"
                >
                  <span>Contact via Form</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
                </MagneticAnchor>
              </div>
            </motion.div>
          </div>

          {/* 4-Column Responsive Service Cards (1 col mobile, 2x2 tablet, 4 col desktop) */}
          <div className="mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-5 items-stretch">
            {siteContent.coreServices.map((col, idx) => (
              <DarkServiceCard
                key={col.id}
                col={col}
                index={idx}
                isDesktopMotion={isDesktopMotion}
                onSelect={handleCardSelect}
              />
            ))}
          </div>

          {/* Full-Width Dark Bottom Inquiry Strip */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOBILE_SAFE_VIEWPORT}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 rounded-[18px] border border-white/[0.08] bg-[#14161B] px-6 py-4 text-center text-[13.5px] text-white/65"
          >
            <span>Don&apos;t find what you are looking for?</span>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onOpenContact();
              }}
              className="font-semibold text-[#7DE917] underline underline-offset-4 decoration-[#7DE917]/50 hover:text-[#A1F54C] hover:decoration-[#A1F54C] transition-colors"
            >
              Contact Me.
            </a>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <a
              href="/services"
              onClick={(e) => {
                e.preventDefault();
                onBrowseAllServices();
              }}
              className="inline-flex items-center gap-1 font-semibold text-white hover:text-[#7DE917] transition-colors"
            >
              <span>Browse all services</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#7DE917]" />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
