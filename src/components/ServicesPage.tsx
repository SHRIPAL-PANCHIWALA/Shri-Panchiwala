import React, { useState } from 'react';
import {
  ArrowUpRight,
  BarChart2,
  ClipboardCheck,
  Code2,
  Layers,
  Lightbulb,
  PenTool,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  ALL_SERVICE_CATEGORIES,
  ExtendedServiceCategory,
  ServiceDetail,
} from '../data/portfolioData';
import { BreadcrumbNav } from './BreadcrumbNav';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';

interface ServicesPageProps {
  onOpenContact: (preselectedService?: string) => void;
  onNavigateHome?: () => void;
}

function ServiceGlyph({ id }: { id: ExtendedServiceCategory['id'] }) {
  if (id === 'design') return <PenTool className="h-5 w-5 text-white" />;
  if (id === 'development') return <Code2 className="h-5 w-5 text-[#6652E6]" />;
  if (id === 'research') return <BarChart2 className="h-5 w-5 text-white" />;
  if (id === 'animation') return <Layers className="h-5 w-5 text-white" />;
  if (id === 'creative') return <Lightbulb className="h-5 w-5 text-white" />;
  return <ClipboardCheck className="h-5 w-5 text-[#6652E6]" />;
}

export function ServicesPage({ onOpenContact, onNavigateHome }: ServicesPageProps) {
  const [selectedDetail, setSelectedDetail] = useState<{
    category: string;
    item: ServiceDetail;
  } | null>(null);
  const isDesktopMotion = useIsDesktopMotion();

  return (
    <div className="pt-12 sm:pt-16 pb-20 sm:pb-28 overflow-x-clip bg-[#0B0C0F]">
      <div className="mx-auto max-w-[980px] px-5 sm:px-8">
        <BreadcrumbNav
          centered
          items={[
            { label: 'Home', onClick: onNavigateHome },
            { label: 'Services' },
          ]}
        />
        {/* Centered Title */}
        <div className="text-center">
          <h1 className="font-display text-[48px] sm:text-[60px] lg:text-[68px] font-medium leading-[1.06] tracking-[-0.036em] text-white">
            My services<span className="text-[#FF7A1A]">.</span>
          </h1>
        </div>

        {/* 6-Card Grid */}
        <div className="mt-12 sm:mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ALL_SERVICE_CATEGORIES.map((category, idx) => (
            <motion.article
              key={category.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOBILE_SAFE_VIEWPORT}
              whileHover={isDesktopMotion ? { y: -6 } : undefined}
              transition={{ duration: 0.42, delay: Math.min(idx, 2) * 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="group/card flex flex-col overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#14161B] shadow-[0_16px_42px_rgba(0,0,0,0.45)] transition-colors hover:border-[#FF7A1A]/50 hover:bg-[#171920]"
            >
              {/* Dark recessed top tab strip */}
              <div className="h-7 w-full bg-[#1B1E25] border-b border-white/[0.06]" />

              <div className="flex flex-1 flex-col justify-between p-7 sm:p-8">
                {/* Category Heading + Glossy 3D Square Icon */}
                <div className="flex items-start justify-between gap-4">
                  <h2 className="font-display text-2xl sm:text-[26px] font-medium leading-tight tracking-[-0.02em] text-white">
                    {category.title}
                  </h2>

                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border shadow-[0_8px_20px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.4)] transition-transform duration-300 group-hover/card:rotate-6 group-hover/card:scale-110"
                    style={{
                      background: category.gradient,
                      borderColor: category.border,
                    }}
                  >
                    <ServiceGlyph id={category.id} />
                  </span>
                </div>

                {/* Hairline-divided 4 Service Rows */}
                <div className="mt-14 divide-y divide-white/[0.07] border-t border-white/[0.07]">
                  {category.items.map((item) => {
                    const isActive =
                      selectedDetail?.category === category.title &&
                      selectedDetail?.item.name === item.name;
                    return (
                      <div key={item.name}>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedDetail(
                              isActive ? null : { category: category.title, item }
                            )
                          }
                          aria-expanded={isActive}
                          className="group flex w-full items-center justify-between py-3.5 text-left text-[15px] font-normal text-white/65 transition-all hover:translate-x-1 hover:text-[#FF7A1A] cursor-pointer"
                        >
                          <span className={isActive ? 'font-medium text-white' : ''}>
                            {item.name}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#FF7A1A] opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
                        </button>

                        <div
                          className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                            isActive ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                          }`}
                        >
                          <div className="overflow-hidden">
                            <div className="pb-4 pt-1 text-xs leading-relaxed text-[#9CA2AF]">
                              <p>{item.summary}</p>
                              <div className="mt-2.5 flex items-center justify-between">
                                <span className="font-medium text-white/85">
                                  Timeline: {item.timeline}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onOpenContact(item.name)}
                                  className="inline-flex items-center gap-1 font-semibold text-[#FF7A1A] hover:text-[#FF9547] hover:underline cursor-pointer"
                                >
                                  <span>Book</span>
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
            </motion.article>
          ))}
        </div>

        {/* Full-Width Bottom Obsidian Rounded CTA Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden mt-8 rounded-[32px] border border-white/[0.09] bg-[#14161B] px-6 py-12 sm:px-12 sm:py-16 text-center shadow-[0_24px_65px_rgba(0,0,0,0.55)]"
        >
          <div
            aria-hidden="true"
            className="hidden sm:block pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-60 w-60 rounded-full opacity-[0.14] blur-3xl"
            style={{
              background: 'radial-gradient(circle, #FF7A1A 0%, transparent 70%)',
            }}
          />

          <motion.div
            animate={isDesktopMotion ? { y: [0, -4, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
            className="relative z-10 inline-block text-4xl"
            aria-hidden="true"
          >
            🤝🏼
          </motion.div>
          <h2 className="relative z-10 mt-3 font-display text-3xl sm:text-[44px] font-medium tracking-[-0.03em] text-white">
            Let&apos;s work together<span className="text-[#FF7A1A]">!</span>
          </h2>
          <p className="relative z-10 mx-auto mt-3.5 max-w-[460px] text-sm sm:text-[15px] leading-[1.7] text-[#9CA2AF]">
            Have a specific project scope, redesign sprint, or product roadmap in mind?
            Reach out and let&apos;s craft something clear and enduring together.
          </p>
          <div className="relative z-10 mt-7 flex justify-center">
            <motion.button
              type="button"
              whileHover={isDesktopMotion ? { scale: 1.03 } : undefined}
              whileTap={{ scale: 0.98 }}
              onClick={() => onOpenContact()}
              className="inline-flex items-center gap-3 rounded-full bg-[#FF7A1A] py-1.5 pl-6 pr-1.5 text-sm font-semibold text-[#0B0C0F] shadow-[0_12px_32px_rgba(255,122,26,0.3)] transition-colors hover:bg-[#FF8C38] cursor-pointer"
            >
              <span>Contact me</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B0C0F] text-[#FF7A1A]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
