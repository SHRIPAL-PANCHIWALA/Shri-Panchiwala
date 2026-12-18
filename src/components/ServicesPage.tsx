import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  Palette,
  PenTool,
  SquareCode,
} from 'lucide-react';
import { motion, useMotionTemplate, useMotionValue } from 'motion/react';
import {
  CORE_SERVICES,
  CoreServiceSpec,
  DEFAULT_EXTENDED_SITE_CONTENT,
  ExtendedSiteContent,
  ServiceDetail,
} from '../data/portfolioData';
import { BreadcrumbNav } from './BreadcrumbNav';
import {
  BorderBeam,
  MagneticButton,
  PortfolioBackdrop,
  TextBlurReveal,
} from './MotionWrappers';
import SplitText from './SplitText';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';

interface ServicesPageProps {
  siteContent?: ExtendedSiteContent;
  onOpenContact: (preselectedService?: string) => void;
  onNavigateHome?: () => void;
}

function CoreServiceGlyph({ icon }: { icon: CoreServiceSpec['icon'] }) {
  const cls = 'h-5 w-5 text-[#7DE917] transition-colors duration-300 group-hover/card:text-[#0B0C0F]';
  if (icon === 'product') return <Layers className={cls} strokeWidth={2.1} />;
  if (icon === 'uxui') return <PenTool className={cls} strokeWidth={2.1} />;
  if (icon === 'brand') return <Palette className={cls} strokeWidth={2.1} />;
  return <SquareCode className={cls} strokeWidth={2.1} />;
}

function ServiceDetailCard({
  category,
  idx,
  isDesktopMotion,
  selectedDetail,
  onToggleDetail,
  onOpenContact,
}: {
  category: CoreServiceSpec;
  idx: number;
  isDesktopMotion: boolean;
  selectedDetail: { category: string; item: ServiceDetail } | null;
  onToggleDetail: (next: { category: string; item: ServiceDetail } | null) => void;
  onOpenContact: (preselectedService?: string) => void;
}) {
  const mouseX = useMotionValue(-220);
  const mouseY = useMotionValue(-220);
  const spotlight = useMotionTemplate`radial-gradient(340px circle at ${mouseX}px ${mouseY}px, rgba(125,233,23,0.12), transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!isDesktopMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={MOBILE_SAFE_VIEWPORT}
      whileHover={isDesktopMotion ? { y: -4 } : undefined}
      onMouseMove={handleMouseMove}
      transition={{ duration: 0.42, delay: Math.min(idx, 3) * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="group/card relative flex flex-col overflow-hidden rounded-[24px] sm:rounded-[28px] border border-white/[0.08] bg-[#14161B] shadow-[0_16px_42px_rgba(0,0,0,0.45)] transition-colors hover:border-[#7DE917]/50 hover:bg-[#171920]"
    >
      {isDesktopMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
          style={{ background: spotlight }}
        />
      )}
      <BorderBeam
        durationSec={9}
        className="opacity-0 transition-opacity duration-500 group-hover/card:opacity-100"
      />

      {/* Recessed top bar */}
      <div className="relative z-10 flex items-center justify-between px-6 sm:px-8 py-3 bg-[#1B1E25] border-b border-white/[0.06]">
        <span className="font-mono text-xs font-semibold text-[#7DE917] tabular-nums">
          {category.number}
        </span>
        <span className="text-[11px] font-medium text-white/55">
          {category.timeline}
        </span>
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-between p-6 sm:p-8">
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-[19px] sm:text-[24px] lg:text-[26px] font-medium leading-tight tracking-[-0.025em] text-white whitespace-nowrap">
                {category.title}
              </h2>
              <p className="mt-2.5 text-sm leading-[1.65] text-[#9CA2AF]">
                {category.description}
              </p>
            </div>

            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/[0.09] bg-[#1C1F26] transition-all duration-300 group-hover/card:border-[#7DE917] group-hover/card:bg-[#7DE917] group-hover/card:scale-105">
              <CoreServiceGlyph icon={category.icon} />
            </span>
          </div>

          {/* Interactive Deliverable Rows */}
          <div className="mt-7 divide-y divide-white/[0.07] border-t border-white/[0.07]">
            {category.deliverables.map((item) => {
              const isActive =
                selectedDetail?.category === category.title &&
                selectedDetail?.item.name === item.name;
              return (
                <div key={item.name}>
                  <button
                    type="button"
                    onClick={() =>
                      onToggleDetail(
                        isActive ? null : { category: category.title, item }
                      )
                    }
                    aria-expanded={isActive}
                    className="group flex w-full items-center justify-between gap-3 py-3.5 text-left text-[14.5px] sm:text-[15px] font-normal text-white/75 transition-all hover:translate-x-1 hover:text-[#7DE917] cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                          isActive ? 'bg-[#7DE917]' : 'bg-[#7DE917]/60 group-hover:bg-[#7DE917]'
                        }`}
                      />
                      <span className={isActive ? 'font-medium text-white' : ''}>
                        {item.name}
                      </span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#7DE917] opacity-60 sm:opacity-0 sm:-translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                      isActive ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pb-4 pt-1 pl-4 text-xs leading-relaxed text-[#9CA2AF]">
                        <p>{item.summary}</p>
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-medium text-white/85">
                            Timeline: {item.timeline}
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenContact(item.name)}
                            className="inline-flex items-center gap-1 font-semibold text-[#7DE917] hover:text-[#A1F54C] hover:underline cursor-pointer"
                          >
                            <span>Book {item.name.toLowerCase()}</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card Footer CTA */}
        <div className="mt-6 pt-5 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs text-white/50">
            {category.idealFor}
          </span>
          <button
            type="button"
            onClick={() => onOpenContact(category.title)}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#7DE917]/40 bg-[#7DE917]/10 px-4 py-2 text-xs font-semibold text-[#7DE917] transition-colors hover:bg-[#7DE917] hover:text-[#0B0C0F] cursor-pointer shrink-0"
          >
            <span>Explore {category.title}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function ServicesPage({
  siteContent = DEFAULT_EXTENDED_SITE_CONTENT,
  onOpenContact,
  onNavigateHome,
}: ServicesPageProps) {
  const [selectedDetail, setSelectedDetail] = useState<{
    category: string;
    item: ServiceDetail;
  } | null>(null);
  const isDesktopMotion = useIsDesktopMotion();
  const activeServices =
    siteContent.coreServices.length > 0 ? siteContent.coreServices : CORE_SERVICES;

  return (
    <div className="relative pt-10 sm:pt-16 pb-20 sm:pb-28 overflow-x-clip bg-[#0B0C0F]">
      <PortfolioBackdrop variant="aurora" />
      <div className="relative z-10 mx-auto max-w-[1100px] px-5 sm:px-8">
        <BreadcrumbNav
          centered
          items={[
            { label: 'Home', onClick: onNavigateHome },
            { label: 'Services' },
          ]}
        />

        {/* Centered Title */}
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7DE917]">
            {siteContent.servicesBadge}
          </p>
          <SplitText
            text="My services."
            delay={70}
            duration={0.55}
            splitType="words"
            from={{ opacity: 0, y: 24 }}
            to={{ opacity: 1, y: 0 }}
            textAlign="center"
            tag="h1"
            trigger="load"
            accentColor="#7DE917"
            className="mt-3 font-display text-[40px] sm:text-[58px] lg:text-[68px] font-medium leading-[1.06] tracking-[-0.036em] text-white"
          />
          <TextBlurReveal
            text={siteContent.servicesSummary}
            delay={0.12}
            className="mx-auto mt-4 max-w-[560px] text-sm sm:text-[15px] leading-[1.7] text-[#9CA2AF]"
          />
        </div>

        {/* Responsive 4 Core Services Grid (1-col mobile, 2-col tablet/desktop) */}
        <div className="mt-10 sm:mt-14 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {activeServices.map((category, idx) => (
            <ServiceDetailCard
              key={category.id}
              category={category}
              idx={idx}
              isDesktopMotion={isDesktopMotion}
              selectedDetail={selectedDetail}
              onToggleDetail={setSelectedDetail}
              onOpenContact={onOpenContact}
            />
          ))}
        </div>

        {/* Full-Width Bottom Obsidian Rounded CTA Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden mt-8 rounded-[28px] sm:rounded-[32px] border border-white/[0.09] bg-[#14161B] px-6 py-12 sm:px-12 sm:py-16 text-center shadow-[0_24px_65px_rgba(0,0,0,0.55)]"
        >
          <PortfolioBackdrop variant="dot-grid" className="opacity-45" />
          <BorderBeam durationSec={10} />

          <motion.div
            animate={isDesktopMotion ? { y: [0, -4, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
            className="relative z-10 inline-block text-4xl"
            aria-hidden="true"
          >
            🤝🏼
          </motion.div>
          <h2 className="relative z-10 mt-3 font-display text-3xl sm:text-[44px] font-medium tracking-[-0.03em] text-white">
            {siteContent.ctaTitle}
            <span className="text-[#7DE917]">!</span>
          </h2>
          <p className="relative z-10 mx-auto mt-3.5 max-w-[460px] text-sm sm:text-[15px] leading-[1.7] text-[#9CA2AF]">
            {siteContent.ctaDescription}
          </p>
          <div className="relative z-10 mt-7 flex justify-center">
            <MagneticButton
              onClick={() => onOpenContact()}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-full bg-[#7DE917] py-2 pl-6 pr-2 text-sm font-semibold text-[#0B0C0F] shadow-[0_12px_32px_rgba(125,233,23,0.3)] transition-colors hover:bg-[#93F334]"
            >
              <span>{siteContent.ctaButtonText}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </MagneticButton>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
