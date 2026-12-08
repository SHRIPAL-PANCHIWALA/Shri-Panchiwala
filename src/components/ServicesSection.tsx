import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Layers,
  Mail,
  Palette,
  SquareCode,
} from 'lucide-react';
import { motion, useMotionTemplate, useMotionValue } from 'motion/react';
import { CONTACT_INFO, FEATURED_BRANDS, ServiceDetail } from '../data/portfolioData';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';

interface ServicesSectionProps {
  onOpenContact: (preselectedService?: string) => void;
  onBrowseAllServices: () => void;
  onSelectService: (categoryTitle: string, item: ServiceDetail) => void;
}

interface HomeServiceColumn {
  id: string;
  number: string;
  titleTop: string;
  titleBottom: string;
  categoryLabel: string;
  description: string;
  timeline: string;
  bullets: string[];
  icon: 'brand' | 'product' | 'graphic' | 'nocode';
}

const ORANGE_ACCENT = '#FF7A1A';

const HOME_SERVICES_GRID: HomeServiceColumn[] = [
  {
    id: 'branding-design',
    number: '01',
    titleTop: 'Branding',
    titleBottom: 'Design.',
    categoryLabel: 'Brand design',
    description:
      'Distinctive visual identities, scalable brand books, and expressive typography built to earn immediate trust.',
    timeline: '3 – 5 weeks',
    bullets: [
      'Strategy & Research',
      'Logo Design',
      'Company Materials Design',
      'Motion Design',
    ],
    icon: 'brand',
  },
  {
    id: 'product-design',
    number: '02',
    titleTop: 'Product',
    titleBottom: 'Design.',
    categoryLabel: 'Product & UX design',
    description:
      'User-centered SaaS web apps, mobile flows, and token-backed component systems validated through UX research.',
    timeline: '4 – 8 weeks',
    bullets: [
      'UX Research & Audits',
      'UI / App Interfaces',
      'Design Systems & Tokens',
      'Interactive Prototypes',
    ],
    icon: 'product',
  },
  {
    id: 'graphic-design',
    number: '03',
    titleTop: 'Graphic',
    titleBottom: 'Design.',
    categoryLabel: 'Graphic design',
    description:
      'Cohesive launch visuals, campaign art direction, investor pitch decks, and crisp editorial iconography.',
    timeline: '1 – 2 weeks',
    bullets: [
      'Campaign Art Direction',
      'Social & Launch Kits',
      'Pitch Decks & Print',
      'Custom Iconography',
    ],
    icon: 'graphic',
  },
  {
    id: 'nocode-develop',
    number: '04',
    titleTop: 'No-Code',
    titleBottom: 'Develop.',
    categoryLabel: 'Webflow development',
    description:
      'Pixel-accurate Client-First Webflow builds featuring structured CMS collections, fluid motion, and crisp SEO.',
    timeline: '2 – 5 weeks',
    bullets: [
      'Webflow Development',
      'Scalable CMS Setup',
      'Fluid Micro-Interactions',
      'Technical SEO & Speed',
    ],
    icon: 'nocode',
  },
];

function BrandGlyph({ name }: { name: string }) {
  return (
    <div className="flex items-center justify-center gap-2 text-white/55 transition-colors hover:text-[#FF7A1A]">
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

function ServiceGlyph({ icon }: { icon: HomeServiceColumn['icon'] }) {
  const cls =
    'h-6 w-6 text-[#FF7A1A] transition-colors duration-300 group-hover:text-[#0B0C0F]';
  if (icon === 'brand') return <BookOpen className={cls} strokeWidth={2.1} />;
  if (icon === 'product') return <Layers className={cls} strokeWidth={2.1} />;
  if (icon === 'graphic') return <Palette className={cls} strokeWidth={2.1} />;
  return <SquareCode className={cls} strokeWidth={2.1} />;
}

function DarkServiceCard({
  col,
  index,
  isDesktopMotion,
  onSelect,
}: {
  col: HomeServiceColumn;
  index: number;
  isDesktopMotion: boolean;
  onSelect: (col: HomeServiceColumn, bullet?: string) => void;
}) {
  const mouseX = useMotionValue(-180);
  const mouseY = useMotionValue(-180);

  const spotlight = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, rgba(255, 122, 26, 0.14), transparent 72%)`;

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
      className="group relative overflow-hidden flex flex-col justify-between rounded-[24px] border border-white/[0.08] bg-[#14161B] p-7 sm:p-8 shadow-[0_18px_45px_rgba(0,0,0,0.35)] transition-colors duration-300 hover:border-[#FF7A1A]/50 hover:bg-[#181A20] cursor-pointer"
    >
      {/* Interactive cursor spotlight layer (desktop only) */}
      {isDesktopMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: spotlight }}
        />
      )}

      {/* Subtle top-edge orange accent shimmer on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#FF7A1A]/0 to-transparent transition-all duration-300 group-hover:via-[#FF7A1A]/80"
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.09] bg-[#1C1F26] transition-all duration-300 group-hover:border-[#FF7A1A] group-hover:bg-[#FF7A1A] group-hover:scale-105 group-hover:-rotate-3">
            <ServiceGlyph icon={col.icon} />
          </div>
          <span className="font-mono text-xs font-medium text-white/30 tabular-nums transition-colors duration-300 group-hover:text-[#FF7A1A]">
            {col.number}
          </span>
        </div>

        <h3 className="mt-7 font-display text-[28px] sm:text-[30px] font-medium leading-[1.06] tracking-[-0.03em] text-white">
          {col.titleTop}
          <br />
          {col.titleBottom}
        </h3>

        <p className="mt-4 text-[13.5px] leading-[1.66] text-white/60 tracking-[0.005em]">
          {col.description}
        </p>
      </div>

      <ul className="relative z-10 mt-8 space-y-2.5 border-t border-white/[0.08] pt-6">
        {col.bullets.map((bullet) => (
          <li key={bullet}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(col, bullet);
              }}
              className="group/item flex w-full items-center justify-between text-left text-[13.5px] font-medium text-white/85 transition-all hover:translate-x-1 hover:text-[#FF7A1A] cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-1 w-1 rounded-full bg-[#FF7A1A]/75 transition-transform duration-200 group-hover/item:scale-150 group-hover/item:bg-[#FF7A1A]"
                />
                <span>{bullet}</span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-0 -translate-x-1 text-[#FF7A1A] transition-all duration-200 group-hover/item:opacity-100 group-hover/item:translate-x-0" />
            </button>
          </li>
        ))}
      </ul>
    </motion.article>
  );
}

export function ServicesSection({
  onOpenContact,
  onBrowseAllServices,
  onSelectService,
}: ServicesSectionProps) {
  const isDesktopMotion = useIsDesktopMotion();

  const handleCardSelect = (col: HomeServiceColumn, bulletName?: string) => {
    onSelectService(col.categoryLabel, {
      name: bulletName ?? `${col.titleTop} ${col.titleBottom.replace('.', '')}`,
      summary: col.description,
      timeline: col.timeline,
    });
  };

  return (
    <section id="services" className="pt-12 sm:pt-16 bg-[#0B0C0F]">
      {/* Featured On Strip */}
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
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
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 items-center">
            {FEATURED_BRANDS.map((brand) => (
              <BrandGlyph key={brand} name={brand} />
            ))}
          </div>
        </motion.div>
      </div>

      {/* Obsidian Dark Premium Services Band with Vibrant Orange Accents */}
      <div className="relative overflow-hidden bg-[#0B0C0F] text-white border-y border-white/[0.06] py-20 sm:py-28">
        {/* Ambient architectural glow (desktop only) */}
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute -top-36 right-[10%] h-[420px] w-[420px] rounded-full opacity-[0.12] blur-3xl"
          style={{
            background: `radial-gradient(circle, ${ORANGE_ACCENT} 0%, transparent 70%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute -bottom-44 left-[4%] h-[360px] w-[360px] rounded-full opacity-[0.07] blur-3xl"
          style={{
            background: `radial-gradient(circle, ${ORANGE_ACCENT} 0%, transparent 70%)`,
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1160px] px-5 sm:px-8">
          {/* Top Split Header */}
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8 lg:gap-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOBILE_SAFE_VIEWPORT}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FF7A1A]">
                Capabilities &amp; Craft
              </p>
              <h2 className="mt-3 font-display text-[48px] sm:text-[62px] lg:text-[74px] font-medium leading-[0.98] tracking-[-0.04em] text-white">
                Services
                <br />
                That I Do<span className="text-[#FF7A1A]">.</span>
              </h2>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOBILE_SAFE_VIEWPORT}
              transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-[420px] lg:pt-8"
            >
              <p className="text-[15px] leading-[1.72] tracking-[0.005em] text-white/70">
                Independent product design, UX research, brand systems, and scalable
                Webflow execution tailored for high-growth digital teams.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-6">
                <motion.a
                  href={`mailto:${CONTACT_INFO.email}`}
                  whileHover={isDesktopMotion ? { x: 2 } : undefined}
                  className="inline-flex items-center gap-2 text-sm font-medium text-white/90 transition-colors hover:text-[#FF7A1A]"
                >
                  <Mail className="h-4 w-4 text-[#FF7A1A]" />
                  <span className="underline underline-offset-4 decoration-white/30 hover:decoration-[#FF7A1A]">
                    Write an Email
                  </span>
                </motion.a>

                <motion.button
                  type="button"
                  whileHover={isDesktopMotion ? { scale: 1.03 } : undefined}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onOpenContact()}
                  className="group/btn inline-flex items-center gap-2.5 rounded-full bg-[#FF7A1A] px-6 py-3 text-sm font-semibold text-[#0B0C0F] shadow-[0_12px_32px_rgba(255,122,26,0.34)] transition-colors hover:bg-[#FF8C38] cursor-pointer whitespace-nowrap"
                >
                  <span>Contact via Form</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
                </motion.button>
              </div>
            </motion.div>
          </div>

          {/* 4-Column Dark Service Cards with Orange Hover Accent */}
          <div className="mt-14 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {HOME_SERVICES_GRID.map((col, idx) => (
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
            <button
              type="button"
              onClick={() => onOpenContact()}
              className="font-semibold text-[#FF7A1A] underline underline-offset-4 decoration-[#FF7A1A]/50 hover:text-[#FF9547] hover:decoration-[#FF9547] transition-colors cursor-pointer"
            >
              Contact Me.
            </button>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <button
              type="button"
              onClick={onBrowseAllServices}
              className="inline-flex items-center gap-1 font-semibold text-white hover:text-[#FF7A1A] transition-colors cursor-pointer"
            >
              <span>Browse all services</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#FF7A1A]" />
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
