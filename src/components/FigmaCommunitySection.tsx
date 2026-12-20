import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Bookmark,
  Copy,
  Eye,
  Heart,
  MessageSquare,
  TrendingUp,
} from 'lucide-react';
import {
  CommunityPlatformItem,
  DEFAULT_BEHANCE_ITEMS,
  DEFAULT_CLIENT_SITE_SETTINGS,
  DEFAULT_DRIBBBLE_ITEMS,
  DEFAULT_FIGMA_COMMUNITY,
  FigmaCommunityConfig,
  FigmaCommunityResource,
  ProjectItem,
  safeExternalUrl,
} from '../data/portfolioData';
import type { SiteSettingsRecord } from '../db/repository';
import { MOBILE_SAFE_VIEWPORT } from '../lib/useMotionTier';

type CommunityPlatform = 'figma' | 'behance' | 'dribbble';

interface FigmaCommunitySectionProps {
  figmaCommunity?: FigmaCommunityConfig;
  settings?: SiteSettingsRecord;
  projects?: ProjectItem[];
}

function FigmaMark({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 38 57"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 28.5A9.5 9.5 0 1 1 28.5 19 9.5 9.5 0 0 1 19 28.5Z" fill="#1ABCFE" />
      <path
        d="M9.5 47.5A9.5 9.5 0 0 1 19 38v9.5a9.5 9.5 0 0 1-9.5 0Z"
        fill="#0ACF83"
      />
      <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19Z" fill="#FF7262" />
      <path
        d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5Z"
        fill="#F24E1E"
      />
      <path
        d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5Z"
        fill="#A259FF"
      />
    </svg>
  );
}

function BehanceMark({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M22 7h-7v-2h7v2zm1.726 10c-.442 1.297-2.029 3-5.101 3-3.074 0-5.564-1.729-5.564-5.675 0-3.91 2.325-5.92 5.466-5.92 3.082 0 4.964 1.782 5.375 4.426.078.506.109 1.188.095 2.14H15.97c.13 3.211 3.483 3.312 4.588 2.029h3.168zm-7.686-4h4.965c-.105-1.547-1.136-2.219-2.477-2.219-1.466 0-2.277.768-2.488 2.219zm-9.574 6.988H0V5.021h6.953c5.476.081 5.58 5.444 2.72 6.906 3.461 1.26 3.577 8.061-3.207 8.061zM3 11h3.584c2.508 0 2.906-3-.312-3H3v3zm3.391 3H3v3.016h3.341c3.055 0 2.868-3.016.05-3.016z" />
    </svg>
  );
}

function DribbbleMark({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M19.13 5.09C15.22 9.14 10 10.44 2.25 10.94" />
      <path d="M21.75 12.84c-6.62-1.41-12.14 1-16.38 6.32" />
      <path d="M8.56 2.75c4.37 6 6 9.42 8 17.72" />
    </svg>
  );
}

function formatStat(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.max(0, Math.round(value || 0)));
}

const DEFAULT_IMAGE_BY_ID: Record<string, string> = {
  'hotel-booking-app': '/assets/community/hotel-booking-app.jpg',
  'genious-e-learning-web-app': '/assets/community/genious-elearning.jpg',
  'sms-marketing-dashboard': '/assets/community/sms-marketing-dashboard.jpg',
  'money-laundering-website': '/assets/community/aml-monitoring-website.jpg',
  'courier-delivery-app': '/assets/community/courier-delivery-app.jpg',
};

const BACKDROP_GRADIENTS = [
  'from-[#1E293B] via-[#0F172A] to-[#111827]',
  'from-[#2E1065] via-[#1E1B4B] to-[#0F172A]',
  'from-[#134E4A] via-[#0F172A] to-[#111827]',
  'from-[#3B0764] via-[#1E1B4B] to-[#0B0C0F]',
];

function CardImage({
  imageUrl,
  alt,
  accentLabel,
  fallbackIndex,
  icon,
}: {
  imageUrl?: string;
  alt: string;
  accentLabel?: string;
  fallbackIndex: number;
  icon: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);

  if (imageUrl && !failed) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1B1E25]">
        <img
          src={imageUrl}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0C0F]/65 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-40"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex aspect-[4/3] w-full flex-col justify-between bg-gradient-to-br ${
        BACKDROP_GRADIENTS[fallbackIndex % BACKDROP_GRADIENTS.length]
      } p-5`}
    >
      <div className="flex items-center justify-between text-white/60">
        {icon}
        {accentLabel && (
          <span className="text-[10px] font-medium text-white/50">{accentLabel}</span>
        )}
      </div>
      <div className="font-display text-lg font-medium leading-snug text-white/95 line-clamp-2">
        {alt}
      </div>
    </div>
  );
}

export function FigmaCommunitySection({
  figmaCommunity,
  settings = DEFAULT_CLIENT_SITE_SETTINGS,
}: FigmaCommunitySectionProps) {
  const [activePlatform, setActivePlatform] = useState<CommunityPlatform>('figma');
  const [figmaProfileFilter, setFigmaProfileFilter] = useState<string>('all');
  const [liveFeed, setLiveFeed] = useState<{
    behanceItems?: CommunityPlatformItem[];
    dribbbleItems?: CommunityPlatformItem[];
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/public/community-feed')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || typeof data !== 'object') return;
        setLiveFeed({
          behanceItems: Array.isArray(data.behanceItems) ? data.behanceItems : undefined,
          dribbbleItems: Array.isArray(data.dribbbleItems)
            ? data.dribbbleItems
            : undefined,
        });
      })
      .catch(() => {
        // Silently fall back to seeded real items
      });
    return () => {
      active = false;
    };
  }, []);

  const config: FigmaCommunityConfig = useMemo(() => {
    const merged: FigmaCommunityConfig = {
      ...DEFAULT_FIGMA_COMMUNITY,
      ...(figmaCommunity || {}),
      resources: Array.isArray(figmaCommunity?.resources)
        ? figmaCommunity!.resources
        : DEFAULT_FIGMA_COMMUNITY.resources,
      behanceItems: Array.isArray(figmaCommunity?.behanceItems)
        ? figmaCommunity!.behanceItems
        : [],
      dribbbleItems: Array.isArray(figmaCommunity?.dribbbleItems)
        ? figmaCommunity!.dribbbleItems
        : [],
    };
    return merged;
  }, [figmaCommunity]);

  const primaryHandle = config.profileHandle || '@shri3354';
  const primaryUrl = safeExternalUrl(
    config.profileUrl || DEFAULT_FIGMA_COMMUNITY.profileUrl
  );
  const secondaryHandle = config.secondaryProfileHandle || '@shri29';
  const secondaryUrl = safeExternalUrl(
    config.secondaryProfileUrl || DEFAULT_FIGMA_COMMUNITY.secondaryProfileUrl
  );
  const behanceUrl = safeExternalUrl(
    settings.behanceUrl || 'https://www.behance.net/shrimanojpanchiwala'
  );
  const behanceHandle = config.behanceHandle || '@shrimanojpanchiwala';
  const dribbbleUrl = safeExternalUrl(
    settings.dribbbleUrl || 'https://dribbble.com/shri2'
  );
  const dribbbleHandle = config.dribbbleHandle || '@shri2';

  const normalizedFigmaResources: FigmaCommunityResource[] = useMemo(() => {
    return [...config.resources]
      .map((item) => ({
        ...item,
        imageUrl: item.imageUrl || DEFAULT_IMAGE_BY_ID[item.id] || '',
        profileHandle: item.profileHandle || primaryHandle,
      }))
      .sort((a, b) => (b.views || 0) - (a.views || 0));
  }, [config.resources, primaryHandle]);

  const filteredFigmaResources = useMemo(() => {
    if (figmaProfileFilter === 'all') return normalizedFigmaResources;
    return normalizedFigmaResources.filter(
      (item) => (item.profileHandle || primaryHandle) === figmaProfileFilter
    );
  }, [figmaProfileFilter, normalizedFigmaResources, primaryHandle]);

  const primaryCount = normalizedFigmaResources.filter(
    (r) => (r.profileHandle || primaryHandle) === primaryHandle
  ).length;
  const secondaryCount = normalizedFigmaResources.filter(
    (r) => r.profileHandle === secondaryHandle
  ).length;

  const totalViews = normalizedFigmaResources.reduce(
    (sum, item) => sum + (item.views || 0),
    0
  );
  const totalUsages = normalizedFigmaResources.reduce(
    (sum, item) => sum + (item.usages || 0),
    0
  );
  const totalSaves = normalizedFigmaResources.reduce(
    (sum, item) => sum + (item.saves || 0),
    0
  );
  const totalComments = normalizedFigmaResources.reduce(
    (sum, item) => sum + (item.comments || 0),
    0
  );

  // Merge live Behance/Dribbble feed items while keeping any admin-entered metrics (views/likes)
  const behanceDisplayItems: CommunityPlatformItem[] = useMemo(() => {
    const saved =
      config.behanceItems && config.behanceItems.length > 0
        ? config.behanceItems
        : DEFAULT_BEHANCE_ITEMS;
    if (!liveFeed?.behanceItems || liveFeed.behanceItems.length === 0) {
      return saved;
    }
    const savedById = new Map(saved.map((item) => [item.id, item]));
    return liveFeed.behanceItems.map((item) => {
      const existing = savedById.get(item.id);
      return existing
        ? {
            ...item,
            views: existing.views,
            likes: existing.likes,
          }
        : item;
    });
  }, [config.behanceItems, liveFeed]);

  const dribbbleDisplayItems: CommunityPlatformItem[] = useMemo(() => {
    const saved =
      config.dribbbleItems && config.dribbbleItems.length > 0
        ? config.dribbbleItems
        : DEFAULT_DRIBBBLE_ITEMS;
    if (!liveFeed?.dribbbleItems || liveFeed.dribbbleItems.length === 0) {
      return saved;
    }
    const savedById = new Map(saved.map((item) => [item.id, item]));
    return liveFeed.dribbbleItems.map((item) => {
      const existing = savedById.get(item.id);
      return existing
        ? {
            ...item,
            views: existing.views,
            likes: existing.likes,
          }
        : item;
    });
  }, [config.dribbbleItems, liveFeed]);

  const tabs: {
    id: CommunityPlatform;
    label: string;
    icon: React.ReactNode;
    accent: string;
    countLabel: string;
  }[] = [
    {
      id: 'figma',
      label: 'Figma',
      icon: <FigmaMark className="h-4 w-4" />,
      accent: 'text-[#7DE917]',
      countLabel: `${normalizedFigmaResources.length}`,
    },
    {
      id: 'behance',
      label: 'Behance',
      icon: <BehanceMark className="h-4 w-4 text-[#1769FF]" />,
      accent: 'text-[#60A5FA]',
      countLabel: `${behanceDisplayItems.length}`,
    },
    {
      id: 'dribbble',
      label: 'Dribbble',
      icon: <DribbbleMark className="h-4 w-4 text-[#EA4C89]" />,
      accent: 'text-[#F472B6]',
      countLabel: `${dribbbleDisplayItems.length}`,
    },
  ];

  return (
    <section
      aria-labelledby="community-showcase-heading"
      className="pt-14 sm:pt-20"
    >
      <div className="overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#14161B] p-6 sm:p-8 lg:p-10 shadow-[0_24px_64px_rgba(0,0,0,0.45)]">
        {/* Top Header + Tab Switcher (Figma -> Behance -> Dribbble) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.42 }}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between border-b border-white/[0.08] pb-7"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7DE917]">
              Design Communities
            </p>
            <h2
              id="community-showcase-heading"
              className="mt-2.5 font-display text-3xl sm:text-[40px] font-medium tracking-[-0.03em] leading-[1.08] text-white"
            >
              Published Work &amp; Impact<span className="text-[#7DE917]">.</span>
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#9CA2AF]">
              Switch between my Figma Community profiles, Behance case studies, and
              Dribbble shots to explore public UI kits, dashboards, and visual design work.
            </p>
          </div>

          {/* Platform Switcher: Figma -> Behance -> Dribbble */}
          <div
            role="tablist"
            aria-label="Community platforms"
            className="inline-flex shrink-0 items-center gap-1 self-start lg:self-auto rounded-full border border-white/[0.1] bg-[#0B0C0F] p-1.5"
          >
            {tabs.map((tab) => {
              const isActive = activePlatform === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActivePlatform(tab.id)}
                  className={`relative inline-flex items-center gap-2 rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#1B1E25] text-white shadow-sm ring-1 ring-[#7DE917]/40'
                      : 'text-white/55 hover:text-white'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  <span
                    className={`hidden sm:inline text-[11px] tabular-nums ${
                      isActive ? tab.accent : 'text-white/35'
                    }`}
                  >
                    {tab.countLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Active Platform Content */}
        <AnimatePresence mode="wait">
          {activePlatform === 'figma' && (
            <motion.div
              key="panel-figma"
              role="tabpanel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="mt-7 space-y-7"
            >
              {/* Unified Primary Figma Community Card (@shri3354 + @shri29) */}
              <div className="flex flex-col gap-5 rounded-2xl border border-white/[0.08] bg-[#0B0C0F]/65 p-5 sm:p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#1B1E25]">
                      <FigmaMark className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-lg font-medium text-white">
                          Figma Community
                        </span>
                        <span className="text-[11px] font-semibold text-[#7DE917]">
                          {primaryHandle} · {secondaryHandle}
                        </span>
                      </div>
                      <p className="text-xs text-[#9CA2AF]">
                        Verified digest snapshot ({config.lastUpdated}) on {primaryHandle}
                        {secondaryCount > 0
                          ? ` · ${secondaryCount} file${secondaryCount > 1 ? 's' : ''} added from ${secondaryHandle}`
                          : ` · Both profiles linked`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={primaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#7DE917]/40 bg-[#7DE917]/10 px-4 py-2 text-xs font-semibold text-[#7DE917] transition-all hover:bg-[#7DE917] hover:text-[#0B0C0F]"
                    >
                      <span>{primaryHandle}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={secondaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#1B1E25] px-4 py-2 text-xs font-semibold text-white transition-all hover:border-[#7DE917] hover:text-[#7DE917]"
                    >
                      <span>{secondaryHandle}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                {/* Verified KPI Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-white/[0.06] bg-[#14161B] px-4 py-3.5">
                    <div className="flex items-center justify-between text-[11px] text-[#9CA2AF]">
                      <span>Total Views</span>
                      <Eye className="h-3.5 w-3.5 text-white/35" />
                    </div>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="font-display text-2xl font-medium text-white tabular-nums">
                        {formatStat(totalViews)}
                      </span>
                      {config.weeklyViews > 0 && (
                        <span className="text-[11px] font-semibold text-[#7DE917] tabular-nums">
                          +{formatStat(config.weeklyViews)} wk
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/[0.06] bg-[#14161B] px-4 py-3.5">
                    <div className="flex items-center justify-between text-[11px] text-[#9CA2AF]">
                      <span>Total Usages</span>
                      <Copy className="h-3.5 w-3.5 text-white/35" />
                    </div>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="font-display text-2xl font-medium text-white tabular-nums">
                        {formatStat(totalUsages)}
                      </span>
                      {config.weeklyUsages > 0 && (
                        <span className="text-[11px] font-semibold text-[#7DE917] tabular-nums">
                          +{formatStat(config.weeklyUsages)} wk
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/[0.06] bg-[#14161B] px-4 py-3.5">
                    <div className="flex items-center justify-between text-[11px] text-[#9CA2AF]">
                      <span>Total Saves</span>
                      <Bookmark className="h-3.5 w-3.5 text-white/35" />
                    </div>
                    <div className="mt-1.5 font-display text-2xl font-medium text-white tabular-nums">
                      {formatStat(totalSaves)}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/[0.06] bg-[#14161B] px-4 py-3.5">
                    <div className="flex items-center justify-between text-[11px] text-[#9CA2AF]">
                      <span>Comments</span>
                      <MessageSquare className="h-3.5 w-3.5 text-white/35" />
                    </div>
                    <div className="mt-1.5 font-display text-2xl font-medium text-white tabular-nums">
                      {formatStat(totalComments)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Filter row when both profiles have items */}
              {secondaryCount > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'all', label: `All (${normalizedFigmaResources.length})` },
                    { id: primaryHandle, label: `${primaryHandle} (${primaryCount})` },
                    {
                      id: secondaryHandle,
                      label: `${secondaryHandle} (${secondaryCount})`,
                    },
                  ].map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setFigmaProfileFilter(chip.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        figmaProfileFilter === chip.id
                          ? 'bg-[#7DE917] text-[#0B0C0F]'
                          : 'border border-white/[0.1] bg-[#0B0C0F] text-white/65 hover:text-white'
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Horizontal 4-column Visual Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {filteredFigmaResources.map((item, idx) => {
                  const handle = item.profileHandle || primaryHandle;
                  const targetUrl = safeExternalUrl(
                    item.url || (handle === secondaryHandle ? secondaryUrl : primaryUrl)
                  );
                  const hasStats =
                    (item.views || 0) > 0 ||
                    (item.usages || 0) > 0 ||
                    (item.saves || 0) > 0 ||
                    (item.comments || 0) > 0;

                  return (
                    <motion.a
                      key={item.id || `${item.title}-${idx}`}
                      href={targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.04 }}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0C0F]/70 transition-all duration-300 hover:-translate-y-1 hover:border-[#7DE917]/50 hover:shadow-[0_18px_36px_rgba(0,0,0,0.45)]"
                    >
                      <CardImage
                        imageUrl={item.imageUrl}
                        alt={item.title}
                        accentLabel={handle}
                        fallbackIndex={idx}
                        icon={<FigmaMark className="h-4 w-4" />}
                      />

                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-white/45">
                            <span className="truncate">{handle}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/35 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#7DE917]" />
                          </div>
                          <h3 className="mt-1.5 font-display text-[15px] font-medium leading-snug text-white line-clamp-2 transition-colors group-hover:text-[#7DE917]">
                            {item.title}
                          </h3>
                        </div>

                        {hasStats ? (
                          <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3 text-[11px] tabular-nums">
                            <span className="inline-flex items-center gap-1 text-white/85 font-semibold">
                              <Eye className="h-3 w-3 text-white/40" />
                              {formatStat(item.views)}
                              {item.viewsDelta && item.viewsDelta > 0 ? (
                                <span className="text-[10px] text-[#7DE917]">
                                  ↑{formatStat(item.viewsDelta)}
                                </span>
                              ) : null}
                            </span>

                            <span className="inline-flex items-center gap-1 text-white/75">
                              <Copy className="h-3 w-3 text-white/40" />
                              {formatStat(item.usages)}
                            </span>

                            <span className="inline-flex items-center gap-1 text-white/60">
                              <Bookmark className="h-3 w-3 text-white/40" />
                              {formatStat(item.saves)}
                            </span>
                          </div>
                        ) : (
                          <div className="mt-4 border-t border-white/[0.07] pt-3 text-[11px] font-medium text-white/45">
                            View on Figma Community
                          </div>
                        )}
                      </div>
                    </motion.a>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-4 text-xs text-white/45">
                <span className="inline-flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5 text-[#7DE917]" />
                  Weekly digest ({config.lastUpdated}): +{formatStat(config.weeklyViews)}{' '}
                  views · +{formatStat(config.weeklyUsages)} usages on {primaryHandle}
                </span>
                <span>Both profiles linked · Editable in Admin CMS</span>
              </div>
            </motion.div>
          )}

          {activePlatform === 'behance' && (
            <motion.div
              key="panel-behance"
              role="tabpanel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="mt-7 space-y-7"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0B0C0F]/65 p-5">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#1769FF]/30 bg-[#1769FF]/15 text-[#60A5FA]">
                    <BehanceMark className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-medium text-white">
                      Behance · {behanceHandle}
                    </h3>
                    <p className="text-xs text-[#9CA2AF]">
                      Full UX case studies, product presentations, and brand identity
                      systems.
                    </p>
                  </div>
                </div>
                <a
                  href={behanceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-2 self-start sm:self-auto rounded-full bg-[#1769FF] px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-[#2563EB]"
                >
                  <BehanceMark className="h-3.5 w-3.5" />
                  <span>Visit Behance Profile</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {behanceDisplayItems.map((item, idx) => {
                  const hasMetrics = (item.views || 0) > 0 || (item.likes || 0) > 0;
                  return (
                    <motion.a
                      key={item.id || `${item.title}-${idx}`}
                      href={safeExternalUrl(item.url || behanceUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.04 }}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0C0F]/70 transition-all duration-300 hover:-translate-y-1 hover:border-[#1769FF]/60 hover:shadow-[0_18px_36px_rgba(0,0,0,0.45)]"
                    >
                      <CardImage
                        imageUrl={item.imageUrl}
                        alt={item.title}
                        accentLabel={item.category || 'Case Study'}
                        fallbackIndex={idx}
                        icon={<BehanceMark className="h-4 w-4 text-[#60A5FA]" />}
                      />

                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-white/45">
                            <span className="truncate">
                              {item.category || 'Behance Project'}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/35 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#60A5FA]" />
                          </div>
                          <h3 className="mt-1.5 font-display text-[15px] font-medium leading-snug text-white line-clamp-2 transition-colors group-hover:text-[#60A5FA]">
                            {item.title}
                          </h3>
                        </div>

                        {hasMetrics ? (
                          <div className="mt-4 flex items-center gap-4 border-t border-white/[0.07] pt-3 text-[11px] text-white/75 tabular-nums">
                            {item.views ? (
                              <span className="inline-flex items-center gap-1">
                                <Eye className="h-3 w-3 text-white/40" />
                                {formatStat(item.views)}
                              </span>
                            ) : null}
                            {item.likes ? (
                              <span className="inline-flex items-center gap-1">
                                <Heart className="h-3 w-3 text-white/40" />
                                {formatStat(item.likes)}
                              </span>
                            ) : null}
                          </div>
                        ) : (
                          <div className="mt-4 border-t border-white/[0.07] pt-3 text-[11px] font-medium text-white/45">
                            View presentation on Behance
                          </div>
                        )}
                      </div>
                    </motion.a>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-4 text-xs text-white/45">
                <span>
                  Synced live from behance.net/{behanceHandle.replace(/^@/, '')} ({behanceDisplayItems.length} projects).
                </span>
                <span>Public RSS omits view counts · Add stats anytime in Admin CMS</span>
              </div>
            </motion.div>
          )}

          {activePlatform === 'dribbble' && (
            <motion.div
              key="panel-dribbble"
              role="tabpanel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="mt-7 space-y-7"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0B0C0F]/65 p-5">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#EA4C89]/30 bg-[#EA4C89]/15 text-[#F472B6]">
                    <DribbbleMark className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-medium text-white">
                      Dribbble · {dribbbleHandle}
                    </h3>
                    <p className="text-xs text-[#9CA2AF]">
                      UI shots, interface details, mobile app concepts, and visual design
                      explorations.
                    </p>
                  </div>
                </div>
                <a
                  href={dribbbleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-2 self-start sm:self-auto rounded-full bg-[#EA4C89] px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-[#DB2777]"
                >
                  <DribbbleMark className="h-3.5 w-3.5" />
                  <span>Visit Dribbble Profile</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {dribbbleDisplayItems.map((item, idx) => {
                  const hasMetrics = (item.views || 0) > 0 || (item.likes || 0) > 0;
                  return (
                    <motion.a
                      key={item.id || `${item.title}-${idx}`}
                      href={safeExternalUrl(item.url || dribbbleUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.04 }}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0C0F]/70 transition-all duration-300 hover:-translate-y-1 hover:border-[#EA4C89]/60 hover:shadow-[0_18px_36px_rgba(0,0,0,0.45)]"
                    >
                      <CardImage
                        imageUrl={item.imageUrl}
                        alt={item.title}
                        accentLabel={item.category || 'UI Shot'}
                        fallbackIndex={idx + 1}
                        icon={<DribbbleMark className="h-4 w-4 text-[#F472B6]" />}
                      />

                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-white/45">
                            <span className="truncate">
                              {item.category || 'Dribbble Shot'}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/35 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F472B6]" />
                          </div>
                          <h3 className="mt-1.5 font-display text-[15px] font-medium leading-snug text-white line-clamp-2 transition-colors group-hover:text-[#F472B6]">
                            {item.title}
                          </h3>
                        </div>

                        {hasMetrics ? (
                          <div className="mt-4 flex items-center gap-4 border-t border-white/[0.07] pt-3 text-[11px] text-white/75 tabular-nums">
                            {item.views ? (
                              <span className="inline-flex items-center gap-1">
                                <Eye className="h-3 w-3 text-white/40" />
                                {formatStat(item.views)}
                              </span>
                            ) : null}
                            {item.likes ? (
                              <span className="inline-flex items-center gap-1">
                                <Heart className="h-3 w-3 text-white/40" />
                                {formatStat(item.likes)}
                              </span>
                            ) : null}
                          </div>
                        ) : (
                          <div className="mt-4 border-t border-white/[0.07] pt-3 text-[11px] font-medium text-white/45">
                            View shot on Dribbble
                          </div>
                        )}
                      </div>
                    </motion.a>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-4 text-xs text-white/45">
                <span>
                  Synced live from dribbble.com/{dribbbleHandle.replace(/^@/, '')} ({dribbbleDisplayItems.length} shots).
                </span>
                <span>Public page omits view counts · Add stats anytime in Admin CMS</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
