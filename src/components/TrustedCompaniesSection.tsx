import React from 'react';
import { motion } from 'motion/react';
import { TrustedCompanyRecord } from '../db/repository';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';
import {
  BorderBeam,
  NumberTicker,
  PortfolioBackdrop,
  Tilted3DCard,
} from './MotionWrappers';

interface TrustedCompaniesSectionProps {
  companies: TrustedCompanyRecord[];
}

const DEFAULT_FALLBACK_COMPANIES: TrustedCompanyRecord[] = [
  { id: 1, name: 'Logoipsum', logoUrl: '/src/assets/images/blog_design_tool_studio_1796320182393.jpg', websiteUrl: '#', category: 'SaaS', sortOrder: 1 },
  { id: 2, name: 'FinScale', logoUrl: '/src/assets/images/blog_figma_wireframes_flatlay_1796320182144.jpg', websiteUrl: '#', category: 'Fintech', sortOrder: 2 },
  { id: 3, name: 'CloudFlow University', logoUrl: '/src/assets/images/blog_typography_desk_flatlay_1796320182341.jpg', websiteUrl: '#', category: 'EdTech', sortOrder: 3 },
  { id: 4, name: 'ApexLabs', logoUrl: '/src/assets/images/blog_ux_wireframe_sketching_1796320182906.jpg', websiteUrl: '#', category: 'AI', sortOrder: 4 },
  { id: 5, name: 'Synapse', logoUrl: '/src/assets/images/blog_sprint_team_review_1796320183683.jpg', websiteUrl: '#', category: 'Mobile', sortOrder: 5 },
];

export function TrustedCompaniesSection({ companies }: TrustedCompaniesSectionProps) {
  const isDesktopMotion = useIsDesktopMotion();
  const list = companies.length > 0 ? companies : DEFAULT_FALLBACK_COMPANIES;

  return (
    <section aria-label="Trusted Companies and Brand Partners" className="relative overflow-hidden py-16 sm:py-20 border-y border-white/[0.08] bg-[#0E1015]">
      <PortfolioBackdrop variant="dot-grid" className="opacity-40" />
      <div className="relative z-10 mx-auto max-w-[1160px] px-5 sm:px-8 text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.4 }}
          className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-[#9CA2AF]"
        >
          Loved by <NumberTicker valueStr="1000+" className="text-[#7DE917]" /> big and small brands around the world
        </motion.p>

        {/* Brand Logos Grid */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5 items-center justify-center"
        >
          {list.map((co, idx) => (
            <Tilted3DCard key={co.id} maxTilt={6} className="group">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={MOBILE_SAFE_VIEWPORT}
                transition={{ duration: 0.35, delay: isDesktopMotion ? idx * 0.05 : 0 }}
                whileHover={isDesktopMotion ? { y: -4, scale: 1.02 } : undefined}
                className="relative overflow-hidden flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#14161B] p-5 shadow-[0_10px_30px_rgba(0,0,0,0.35)] transition-colors hover:border-[#7DE917]/45"
              >
                <BorderBeam
                  durationSec={10}
                  className="opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
                <div className="flex h-12 w-16 sm:h-14 sm:w-20 items-center justify-center overflow-hidden rounded-xl bg-[#1B1E25] p-2">
                  <img
                    src={co.logoUrl}
                    alt={`${co.name} logo`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="max-h-full max-w-full object-contain opacity-85 transition-opacity group-hover:opacity-100"
                  />
                </div>
                <div className="mt-3 font-display text-sm font-bold text-white tracking-tight">
                  {co.name}
                </div>
                <div className="mt-0.5 text-[10px] font-medium text-[#7DE917]">
                  {co.category}
                </div>
              </motion.div>
            </Tilted3DCard>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
