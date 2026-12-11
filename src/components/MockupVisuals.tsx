import React from 'react';
import { motion, MotionValue } from 'motion/react';
import { ASSETS, ProjectItem, ProductItem, ShowcasePreview } from '../data/portfolioData';
import { ResponsiveImage } from './ResponsiveImage';
import { useIsDesktopMotion } from '../lib/useMotionTier';

export function ShowcaseCardVisual({ item }: { item: ShowcasePreview }) {
  if (item.id === 'analytics-flow') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-[22px] bg-gradient-to-br from-[#F3F6FA] to-[#E6ECF5] p-5 text-[#141416]">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-tight text-[#525866]">
            Pulse Metrics
          </span>
          <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-medium text-[#141416] shadow-xs">
            Q4 Live
          </span>
        </div>
        <div className="rounded-xl bg-white p-3.5 shadow-sm border border-black/[0.04]">
          <div className="text-[11px] text-[#6E717A]">Monthly Recurring</div>
          <div className="mt-0.5 flex items-baseline justify-between">
            <span className="font-display text-lg font-bold tabular-nums">$148,240</span>
            <span className="text-[11px] font-semibold text-emerald-600">+24.8%</span>
          </div>
          <div className="mt-3 flex items-end gap-1.5 h-16">
            {[42, 58, 48, 72, 65, 86, 94].map((h, idx) => (
              <div
                key={idx}
                className="flex-1 rounded-t-sm transition-all duration-300"
                style={{
                  height: `${h}%`,
                  backgroundColor: idx === 6 ? '#3B82F6' : '#DCE7FA',
                }}
              />
            ))}
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-white/90 p-2.5 border border-black/[0.04]">
            <div className="text-[10px] text-[#6E717A]">Retention</div>
            <div className="mt-0.5 font-display text-sm font-bold tabular-nums">97.2%</div>
          </div>
          <div className="rounded-xl bg-white/90 p-2.5 border border-black/[0.04]">
            <div className="text-[10px] text-[#6E717A]">Net NPS</div>
            <div className="mt-0.5 font-display text-sm font-bold tabular-nums">74</div>
          </div>
        </div>
      </div>
    );
  }

  if (item.id === 'editortech-x') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-[22px] bg-[#16171D] p-5 text-white">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
          </div>
          <span className="text-[11px] font-medium text-white/60">Editortech X</span>
        </div>
        <div className="text-center mb-3">
          <div className="font-display text-sm font-bold tracking-tight">
            The modern code editor
          </div>
          <div className="text-[11px] text-white/55">for high-velocity design engineers</div>
        </div>
        <div className="rounded-xl bg-[#0F1015] p-3.5 border border-white/10 font-mono text-[10px] leading-relaxed text-slate-300">
          <div>
            <span className="text-purple-400">export const</span>{' '}
            <span className="text-sky-300">MotionCard</span> = () =&gt; {'{'}
          </div>
          <div className="pl-3 text-slate-400">
            <span className="text-pink-400">return</span> &lt;
            <span className="text-emerald-300">Surface</span>{' '}
            <span className="text-amber-300">blur</span>=&#123;24&#125; /&gt;;
          </div>
          <div>{'}'};</div>
        </div>
        <div className="mt-3 flex items-center justify-between rounded-lg bg-white/[0.06] px-3 py-2 text-[10px]">
          <span className="text-white/70">Build time: 42ms</span>
          <span className="font-semibold text-[#FF9D66]">Deploy ready</span>
        </div>
      </div>
    );
  }

  if (item.id === 'cryptotech-x') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-[22px] bg-gradient-to-br from-[#2B125C] via-[#4C1D95] to-[#1E0B3B] p-5 text-white">
        <div className="flex items-center justify-between mb-3">
          <span className="font-display text-xs font-bold tracking-tight">Cryptotech X</span>
          <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-medium">
            Vault v3
          </span>
        </div>
        <div className="font-display text-base font-bold leading-snug max-w-[85%]">
          The crypto wallet built for clarity &amp; speed
        </div>
        <p className="mt-1 text-[11px] text-white/70">
          Instant cross-chain swaps with human-readable previews.
        </p>
        <div className="mt-4 flex items-center gap-3">
          <div className="flex-1 rounded-xl bg-white/10 backdrop-blur-md p-3 border border-white/15">
            <div className="text-[10px] text-purple-200">Total Vault</div>
            <div className="mt-0.5 font-display text-sm font-bold tabular-nums">$84,920.15</div>
          </div>
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-[#A855F7] to-[#EC4899] shadow-lg shadow-purple-900/50 flex items-center justify-center font-display text-lg font-extrabold">
            ₿
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[22px] bg-gradient-to-br from-[#141619] to-[#23272D] p-5 text-white">
      <div className="flex items-center justify-between mb-3">
        <span className="font-display text-xs font-bold text-[#C8F558]">Techbeta X</span>
        <span className="text-[10px] text-white/60">iOS Sprint App</span>
      </div>
      <div className="rounded-2xl bg-[#C8F558] p-3.5 text-[#141416]">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#141416]/70">
          Today&apos;s Focus
        </div>
        <div className="mt-0.5 font-display text-sm font-bold">
          Ship Mobile Design System v2.4
        </div>
        <div className="mt-2.5 flex items-center justify-between text-[11px] font-semibold">
          <span>6 / 8 tasks done</span>
          <span className="tabular-nums">75%</span>
        </div>
        <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#141416]/15 overflow-hidden">
          <div className="h-full w-3/4 rounded-full bg-[#141416]" />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px] text-white/75 px-1">
        <span>Next sync at 2:30 PM</span>
        <span className="font-semibold text-[#C8F558]">+4 squad active</span>
      </div>
    </div>
  );
}

function InvstorDiamondLogo() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8.5 3.5L12 7L8.5 10.5L5 7L8.5 3.5Z" />
      <path d="M15.5 7.5L19 11L15.5 14.5L12 11L15.5 7.5Z" opacity="0.9" />
      <path d="M8.5 12.5L12 16L8.5 19.5L5 16L8.5 12.5Z" opacity="0.85" />
    </svg>
  );
}

function MacBookKeyboardBase() {
  return (
    <div className="mx-auto w-[104%] -ml-[2%] rounded-b-[14px] bg-gradient-to-b from-[#ECEEF2] via-[#E1E4EB] to-[#CFD4DE] px-6 pt-2 pb-1.5 shadow-[0_14px_30px_rgba(15,23,42,0.2)] border-t border-white/80">
      <div className="grid grid-cols-12 gap-1 opacity-75">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={`r1-${i}`} className="h-2 rounded-[2px] bg-white/90 shadow-2xs" />
        ))}
      </div>
      <div className="mt-1 grid grid-cols-10 gap-1 opacity-75 px-2">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={`r2-${i}`} className="h-2 rounded-[2px] bg-white/90 shadow-2xs" />
        ))}
      </div>
    </div>
  );
}

export function ProjectMockupCanvas({
  project,
  deviceY,
  deviceRotate,
}: {
  project: ProjectItem;
  deviceY?: MotionValue<number>;
  deviceRotate?: MotionValue<number>;
}) {
  const customCover = project.coverImage?.trim() || project.caseStudyImages?.[0]?.url;
  if (customCover) {
    return (
      <div className="relative h-[380px] sm:h-[430px] w-full overflow-hidden rounded-[24px] bg-[#111318] border border-white/[0.06]">
        <motion.img
          style={deviceY ? { y: deviceY } : undefined}
          src={customCover}
          alt={`${project.title} — ${project.tagline}`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-5 sm:p-6">
          <div className="text-xs font-medium text-white/75">{project.tagline}</div>
        </div>
      </div>
    );
  }

  if (project.backdropType === 'invstor') {
    return (
      <div
        className="relative h-[380px] sm:h-[430px] w-full overflow-hidden rounded-[24px] px-5 pt-7 sm:px-8 sm:pt-9 flex flex-col items-center justify-between"
        style={{
          background:
            'radial-gradient(120% 95% at 15% 15%, #9DB8FF 0%, #3F68FB 42%, #244BFF 72%, #8A9EFF 100%)',
        }}
      >
        {/* Soft luminous corner blurs matching reference (desktop only for GPU efficiency) */}
        <div className="hidden sm:block pointer-events-none absolute -top-12 -left-10 h-48 w-48 rounded-full bg-[#DCE6FF]/45 blur-3xl" />
        <div className="hidden sm:block pointer-events-none absolute -bottom-10 -left-8 h-44 w-44 rounded-full bg-[#C084FC]/45 blur-3xl" />
        <div className="hidden sm:block pointer-events-none absolute top-0 right-0 h-44 w-44 rounded-full bg-[#E0E7FF]/35 blur-3xl" />

        {/* Centered Top Title inside the backdrop */}
        <div className="relative z-10 text-center text-white">
          <div className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold tracking-tight text-white/95">
            <InvstorDiamondLogo />
            <span className="font-display">Invstor X</span>
          </div>
          <div className="mt-2 font-display text-2xl sm:text-[32px] font-bold leading-[1.12] tracking-[-0.02em] text-white">
            Investment Firm
            <br />
            Website
          </div>
        </div>

        {/* Bottom-cropped tilted silver laptop matching screenshot */}
        <motion.div
          style={deviceY || deviceRotate ? { y: deviceY, rotate: deviceRotate } : undefined}
          className="relative z-10 mt-4 -mb-10 w-full max-w-[440px] -rotate-[5deg] transition-transform duration-500 ease-out group-hover:-rotate-[2deg] group-hover:-translate-y-2"
        >
          <div className="rounded-t-[18px] border-[6px] border-[#E5E8EF] bg-white shadow-[0_28px_65px_rgba(12,24,68,0.34)] overflow-hidden">
            {/* Webcam notch */}
            <div className="flex justify-center pt-1 pb-0.5 bg-[#F8FAFC]">
              <div className="h-1 w-1 rounded-full bg-slate-300" />
            </div>

            {/* Laptop Screen UI */}
            <div className="px-4 pt-2 pb-3 bg-white">
              <div className="flex items-center justify-between text-[8px] text-slate-600 pb-2.5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 font-display font-bold text-[#141416] text-[9px]">
                    <span className="text-[#2563EB]">
                      <InvstorDiamondLogo />
                    </span>
                    Invstor X
                  </span>
                  <div className="hidden sm:flex items-center gap-2.5 text-[7.5px] text-slate-500">
                    <span>Home</span>
                    <span>About</span>
                    <span>Blog</span>
                    <span>Pages ⌄</span>
                    <span>Cart (0)</span>
                  </div>
                </div>
                <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[7px] font-semibold text-[#141416] shadow-2xs">
                  Pitch your startup →
                </span>
              </div>

              <div className="grid grid-cols-12 gap-2.5 items-stretch">
                {/* Left editorial copy */}
                <div className="col-span-7 py-3 pr-1 flex flex-col justify-center">
                  <div className="text-[7px] font-semibold text-slate-400">01/</div>
                  <div className="mt-1 font-display text-[13px] sm:text-[15px] font-bold leading-[1.15] tracking-tight text-[#141416]">
                    We invest in the companies of the future, today
                  </div>
                  <p className="mt-1.5 text-[7px] leading-[1.45] text-slate-500">
                    Backing seed and Series A founders building enduring technology platforms
                    across North America and Europe.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[#1E4BFF] px-2.5 py-1 text-[7px] font-semibold text-white">
                      Pitch your startup →
                    </span>
                    <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[7px] font-medium text-slate-700">
                      Investment portfolio
                    </span>
                  </div>
                </div>

                {/* Right abstract flowing 3D blue ribbon art */}
                <div className="col-span-5 relative min-h-[145px] overflow-hidden rounded-lg bg-gradient-to-br from-[#EEF4FF] via-[#BFDBFE] to-[#3B82F6]">
                  <svg
                    viewBox="0 0 200 220"
                    className="absolute inset-0 h-full w-full"
                    preserveAspectRatio="xMidYMid slice"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="ribbon1" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                        <stop offset="45%" stopColor="#60A5FA" />
                        <stop offset="100%" stopColor="#1D4ED8" />
                      </linearGradient>
                      <linearGradient id="ribbon2" x1="100%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#93C5FD" />
                        <stop offset="55%" stopColor="#2563EB" />
                        <stop offset="100%" stopColor="#1E3A8A" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M-20,180 C40,120 70,20 155,-10 L210,30 C130,65 100,145 55,230 Z"
                      fill="url(#ribbon1)"
                    />
                    <path
                      d="M35,230 C85,155 110,75 215,35 L220,125 C140,150 115,195 95,235 Z"
                      fill="url(#ribbon2)"
                    />
                    <path
                      d="M80,220 C115,170 140,115 210,95"
                      stroke="white"
                      strokeWidth="5"
                      strokeOpacity="0.55"
                      fill="none"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <MacBookKeyboardBase />
        </motion.div>
      </div>
    );
  }

  if (project.backdropType === 'creativflow') {
    return (
      <div
        className="relative h-[380px] sm:h-[430px] w-full overflow-hidden rounded-[24px] px-5 pt-7 sm:px-8 sm:pt-9 flex flex-col items-center justify-between"
        style={{
          background:
            'radial-gradient(115% 95% at 15% 15%, #FDBA74 0%, #EC4899 48%, #7C3AED 100%)',
        }}
      >
        <div className="hidden sm:block pointer-events-none absolute -top-10 -right-10 h-44 w-44 rounded-full bg-[#FDE68A]/35 blur-3xl" />
        <div className="hidden sm:block pointer-events-none absolute -bottom-10 -left-8 h-44 w-44 rounded-full bg-[#A855F7]/45 blur-3xl" />

        <div className="relative z-10 text-center text-white">
          <div className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold tracking-tight text-white/95">
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white/25 text-[11px] font-bold">
              ✦
            </span>
            <span className="font-display">Creativflow X</span>
          </div>
          <div className="mt-2 font-display text-2xl sm:text-[32px] font-bold leading-[1.12] tracking-[-0.02em] text-white">
            Marketing Agency
            <br />
            Website
          </div>
        </div>

        <motion.div
          style={deviceY || deviceRotate ? { y: deviceY, rotate: deviceRotate } : undefined}
          className="relative z-10 mt-4 -mb-10 w-full max-w-[440px] rotate-[3deg] transition-transform duration-500 ease-out group-hover:rotate-[1deg] group-hover:-translate-y-2"
        >
          <div className="rounded-t-[18px] border-[6px] border-[#E5E8EF] bg-[#FAF9FC] shadow-[0_28px_65px_rgba(45,10,60,0.36)] overflow-hidden">
            <div className="flex justify-center pt-1 pb-0.5 bg-[#FAF9FC]">
              <div className="h-1 w-1 rounded-full bg-slate-300" />
            </div>

            <div className="px-4 pt-2 pb-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 text-[8px]">
                <span className="font-display font-bold text-[#141416] text-[9px]">
                  Creativflow X
                </span>
                <span className="rounded-full bg-[#141416] px-2.5 py-0.5 text-[7px] font-semibold text-white">
                  Book Growth Sprint
                </span>
              </div>

              <div className="mt-3 text-center">
                <div className="mx-auto max-w-[270px] font-display text-[14px] sm:text-[15px] font-extrabold leading-[1.18] text-[#141416]">
                  We help you to grow your business to the next level
                </div>
                <p className="mx-auto mt-1 max-w-[260px] text-[7px] text-slate-500">
                  Conversion-driven brand systems, paid social engines, and Webflow builds.
                </p>
              </div>

              <div className="mt-3.5 grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-gradient-to-br from-orange-100 to-rose-100 p-2.5 text-center">
                  <div className="font-display text-xs font-bold text-rose-900">3.4x</div>
                  <div className="text-[7px] text-rose-700">Avg. ROAS</div>
                </div>
                <div className="rounded-xl bg-gradient-to-br from-fuchsia-100 to-purple-100 p-2.5 text-center">
                  <div className="font-display text-xs font-bold text-purple-900">+74%</div>
                  <div className="text-[7px] text-purple-700">Demo Lift</div>
                </div>
                <div className="rounded-xl bg-[#141416] p-2.5 text-center text-white">
                  <div className="font-display text-xs font-bold">14d</div>
                  <div className="text-[7px] text-white/70">Turnaround</div>
                </div>
              </div>
            </div>
          </div>
          <MacBookKeyboardBase />
        </motion.div>
      </div>
    );
  }

  if (project.backdropType === 'bnkify') {
    return (
      <div
        className="relative h-[380px] sm:h-[430px] w-full overflow-hidden rounded-[24px] px-5 pt-7 sm:px-8 sm:pt-9 flex flex-col items-center justify-between"
        style={{
          background:
            'radial-gradient(120% 95% at 80% 10%, #374151 0%, #1F242D 50%, #111318 100%)',
        }}
      >
        <div className="hidden sm:block pointer-events-none absolute -top-10 left-10 h-40 w-40 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="hidden sm:block pointer-events-none absolute bottom-0 right-6 h-40 w-40 rounded-full bg-emerald-400/15 blur-3xl" />

        <div className="relative z-10 text-center text-white">
          <div className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold tracking-tight text-white/95">
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white text-[10px] font-extrabold text-[#141416]">
              B
            </span>
            <span className="font-display">Bnkify X</span>
          </div>
          <div className="mt-2 font-display text-2xl sm:text-[32px] font-bold leading-[1.12] tracking-[-0.02em] text-white">
            Banking App
            <br />
            Website
          </div>
        </div>

        <motion.div
          style={deviceY || deviceRotate ? { y: deviceY, rotate: deviceRotate } : undefined}
          className="relative z-10 mt-4 -mb-8 w-full max-w-[400px] -rotate-[2deg] transition-transform duration-500 ease-out group-hover:rotate-0 group-hover:-translate-y-2"
        >
          <div className="rounded-t-[24px] border-[7px] border-[#0A0B0E] bg-white p-4 pb-7 shadow-[0_28px_65px_rgba(0,0,0,0.55)]">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[8px] font-medium text-slate-400">
                  Treasury Account • USD
                </div>
                <div className="font-display text-xl font-extrabold tracking-tight text-[#141416] tabular-nums">
                  $46,226.32
                </div>
              </div>
              <span className="rounded-full bg-[#141416] px-3 py-1 text-[8px] font-semibold text-white">
                + Send Wire
              </span>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-gradient-to-br from-[#141416] to-[#2B2F3A] p-3 text-white">
                <div className="flex items-center justify-between text-[7.5px] text-white/60">
                  <span>Bnkify Corporate</span>
                  <span>VISA</span>
                </div>
                <div className="mt-4 font-mono text-[9.5px] tracking-wider">•••• 4829</div>
                <div className="mt-1 text-[8px] font-semibold text-[#FF9D66]">$18,400 limit</div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1.5">
                <div className="text-[8px] font-semibold text-slate-500">Recent Activity</div>
                <div className="flex items-center justify-between text-[8px]">
                  <span className="text-[#141416] font-medium">AWS Cloud</span>
                  <span className="font-semibold tabular-nums">-$412</span>
                </div>
                <div className="flex items-center justify-between text-[8px]">
                  <span className="text-[#141416] font-medium">Stripe Payout</span>
                  <span className="font-semibold text-emerald-600 tabular-nums">+$8,940</span>
                </div>
                <div className="flex items-center justify-between text-[8px]">
                  <span className="text-[#141416] font-medium">Figma Org</span>
                  <span className="font-semibold tabular-nums">-$180</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className={`relative h-[320px] sm:h-[360px] w-full overflow-hidden rounded-[24px] p-6 sm:p-8 flex items-center justify-center ${
        project.backdropType === 'techbeta'
          ? 'bg-[#DDFB38] text-[#141416]'
          : project.backdropType === 'advertising'
          ? 'bg-gradient-to-br from-[#FA362A] via-[#F2291E] to-[#C81B12] text-white'
          : project.backdropType === 'cryptotech'
          ? 'bg-gradient-to-br from-[#130C2E] via-[#4C1D95] to-[#2563EB] text-white'
          : project.backdropType === 'pulseflow'
          ? 'bg-gradient-to-br from-[#0B221D] via-[#0F3D34] to-[#065F46] text-white'
          : 'bg-gradient-to-br from-[#111318] via-[#1B2130] to-[#0F172A] text-white'
      }`}
    >
      <div
        className={`w-full max-w-[460px] rounded-2xl border p-6 shadow-2xl ${
          project.backdropType === 'techbeta'
            ? 'border-black/10 bg-white text-[#141416]'
            : 'border-white/15 bg-white/10 backdrop-blur-md text-white'
        }`}
      >
        <div className="flex items-center justify-between text-xs opacity-75">
          <span className="font-display font-bold">{project.title}</span>
          <span>{project.quarter}</span>
        </div>
        <div className="mt-3 font-display text-xl font-bold leading-snug">
          {project.headlineMockup}
        </div>
        <p className="mt-1.5 text-xs opacity-75">{project.sublineMockup}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {project.outcomes.slice(0, 3).map((o) => (
            <span
              key={o.label}
              className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold ${
                project.backdropType === 'techbeta'
                  ? 'bg-[#F4F5F7] text-[#141416]'
                  : 'bg-white/15 text-white'
              }`}
            >
              {o.value} · {o.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function WorkCardBannerVisual({
  project,
  deviceY,
}: {
  project: ProjectItem;
  deviceY?: MotionValue<number>;
}) {
  const customCover = project.coverImage?.trim() || project.caseStudyImages?.[0]?.url;
  if (customCover) {
    return (
      <div className="relative h-[240px] sm:h-[270px] w-full overflow-hidden rounded-[20px] bg-[#111318] border border-white/[0.06]">
        <motion.img
          style={deviceY ? { y: deviceY } : undefined}
          src={customCover}
          alt={`${project.title} — ${project.tagline}`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
      </div>
    );
  }

  if (project.backdropType === 'invstor') {
    return (
      <div
        className="relative h-[240px] sm:h-[270px] w-full overflow-hidden rounded-[20px] px-5 pt-5"
        style={{
          background:
            'radial-gradient(120% 95% at 15% 15%, #A5BEFF 0%, #3F68FB 45%, #2349F5 76%, #94A3FF 100%)',
        }}
      >
        <div className="hidden sm:block pointer-events-none absolute -top-10 -left-10 h-36 w-36 rounded-full bg-white/30 blur-2xl" />
        <div className="hidden sm:block pointer-events-none absolute -bottom-10 right-0 h-36 w-36 rounded-full bg-[#C084FC]/35 blur-2xl" />

        {/* Right Title Overlay */}
        <div className="relative z-20 ml-auto w-[46%] pt-6 text-left text-white">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/95">
            <InvstorDiamondLogo />
            <span className="font-display">Invstor X</span>
          </div>
          <div className="mt-1.5 font-display text-lg sm:text-[20px] font-bold leading-[1.15] tracking-tight">
            Investment
            <br />
            Firm Website
          </div>
        </div>

        {/* Left Tilted Silver Laptop */}
        <motion.div
          style={deviceY ? { y: deviceY } : undefined}
          className="absolute -bottom-8 -left-4 w-[66%] -rotate-[12deg] transition-transform duration-500 ease-out group-hover:-rotate-[7deg] group-hover:-translate-y-2 group-hover:scale-[1.03]"
        >
          <div className="rounded-t-[12px] border-[4px] border-[#E5E8EF] bg-white p-2.5 shadow-[0_20px_45px_rgba(12,24,68,0.34)]">
            <div className="flex items-center justify-between text-[6px] text-slate-400 pb-1.5 border-b border-slate-100">
              <span className="font-display font-bold text-[#141416]">Invstor X</span>
              <span className="rounded-full bg-[#1E4BFF] px-1.5 py-0.5 text-white">Pitch →</span>
            </div>
            <div className="mt-2 grid grid-cols-12 gap-1.5">
              <div className="col-span-7">
                <div className="font-display text-[9px] font-bold leading-tight text-[#141416]">
                  We invest in the companies of the future, today
                </div>
                <div className="mt-1.5 inline-block rounded-full bg-[#1E4BFF] px-2 py-0.5 text-[5.5px] font-semibold text-white">
                  Apply now
                </div>
              </div>
              <div className="col-span-5 h-20 rounded-md bg-gradient-to-br from-[#DBEAFE] via-[#60A5FA] to-[#1D4ED8]" />
            </div>
          </div>
          <div className="h-3 rounded-b-lg bg-gradient-to-b from-[#ECEEF2] to-[#CBD5E1]" />
        </motion.div>
      </div>
    );
  }

  if (project.backdropType === 'creativflow') {
    return (
      <div
        className="relative h-[240px] sm:h-[270px] w-full overflow-hidden rounded-[20px] px-5 pt-5"
        style={{
          background:
            'radial-gradient(115% 95% at 15% 15%, #FDBA74 0%, #EC4899 50%, #7C3AED 100%)',
        }}
      >
        <div className="pointer-events-none absolute -top-8 -right-8 h-32 w-32 rounded-full bg-[#FDE68A]/35 blur-2xl" />

        {/* Right Title */}
        <div className="relative z-20 ml-auto w-[46%] pt-6 text-left text-white">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/95">
            <span className="flex h-4 w-4 items-center justify-center rounded bg-white/25 text-[9px] font-bold">
              ✦
            </span>
            <span className="font-display">Creativflow X</span>
          </div>
          <div className="mt-1.5 font-display text-lg sm:text-[20px] font-bold leading-[1.15] tracking-tight">
            Marketing
            <br />
            Agency Website
          </div>
        </div>

        {/* Left Tilted Dark Laptop */}
        <motion.div
          style={deviceY ? { y: deviceY } : undefined}
          className="absolute -bottom-6 -left-3 w-[64%] -rotate-[6deg] transition-transform duration-500 ease-out group-hover:-rotate-[2deg] group-hover:-translate-y-2 group-hover:scale-[1.03]"
        >
          <div className="rounded-t-[12px] border-[4px] border-[#1F2128] bg-[#141416] p-3 text-white shadow-[0_22px_50px_rgba(40,10,55,0.45)]">
            <div className="flex items-center justify-between text-[6px] text-white/60">
              <span>Creativflow X</span>
              <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-white">Contact</span>
            </div>
            <div className="mt-2.5 text-center font-display text-[9.5px] font-bold leading-snug">
              We help you to grow your business to the next level
            </div>
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              <div className="h-12 rounded-md bg-gradient-to-br from-[#F97316] to-[#EC4899]" />
              <div className="h-12 rounded-md bg-gradient-to-br from-[#A855F7] to-[#6366F1]" />
              <div className="h-12 rounded-md bg-gradient-to-br from-[#FB7185] to-[#FBBF24]" />
            </div>
          </div>
          <div className="h-2.5 rounded-b-lg bg-[#27272A]" />
        </motion.div>
      </div>
    );
  }

  if (project.backdropType === 'bnkify') {
    return (
      <div
        className="relative h-[240px] sm:h-[270px] w-full overflow-hidden rounded-[20px] px-5 pt-5 flex flex-col items-center justify-between"
        style={{
          background:
            'radial-gradient(120% 95% at 80% 10%, #374151 0%, #1F242D 52%, #111318 100%)',
        }}
      >
        <div className="relative z-10 text-center text-white">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/90">
            <span className="flex h-4 w-4 items-center justify-center rounded bg-white text-[9px] font-extrabold text-[#141416]">
              B
            </span>
            <span className="font-display">Bnkify X</span>
          </div>
          <div className="mt-1 font-display text-lg sm:text-[21px] font-bold tracking-tight">
            Banking App Website
          </div>
        </div>

        <motion.div
          style={deviceY ? { y: deviceY } : undefined}
          className="relative z-10 mt-3 -mb-5 w-[88%] transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-[1.03]"
        >
          <div className="rounded-t-[16px] border-[5px] border-[#0A0B0E] bg-white p-3.5 pb-6 shadow-[0_22px_50px_rgba(0,0,0,0.55)]">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[7px] text-slate-400">Account balance</div>
                <div className="font-display text-sm font-extrabold text-[#141416] tabular-nums">
                  $46,226.32
                </div>
              </div>
              <span className="rounded-full bg-[#141416] px-2.5 py-0.5 text-[6.5px] font-semibold text-white">
                + Send
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-[#141416] p-2.5 text-white">
                <div className="text-[6px] text-white/60">VISA Corporate</div>
                <div className="mt-2 font-mono text-[8px]">•••• 7710 3507</div>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-2.5 space-y-1 text-[7px]">
                <div className="flex justify-between">
                  <span className="text-slate-500">AWS Cloud</span>
                  <span className="font-semibold text-[#141416]">-$412</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Stripe</span>
                  <span className="font-semibold text-emerald-600">+$8,940</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (project.backdropType === 'techbeta') {
    return (
      <div className="relative h-[240px] sm:h-[270px] w-full overflow-hidden rounded-[20px] bg-[#DDFB38] px-5 pt-5 flex flex-col items-center justify-between text-[#141416]">
        <div className="relative z-10 text-center">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#141416]/90">
            <span className="flex h-4 w-4 items-center justify-center rounded border border-[#141416]/40 text-[9px] font-bold">
              📱
            </span>
            <span className="font-display">Techbeta X</span>
          </div>
          <div className="mt-1.5 flex items-center justify-center gap-1.5 font-display text-lg sm:text-[21px] font-bold tracking-tight">
            <span className="rounded-md bg-[#141416] px-2 py-0.5 text-white text-sm sm:text-base">
              Tech App
            </span>
            <span>Website</span>
          </div>
        </div>

        <motion.div
          style={deviceY ? { y: deviceY } : undefined}
          className="relative z-10 mt-3 -mb-6 w-[62%] max-w-[235px] transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-[1.03]"
        >
          <div className="rounded-t-[24px] border-[5px] border-[#141416] bg-white p-3 pb-6 shadow-[0_20px_44px_rgba(20,20,22,0.22)]">
            <div className="mx-auto mb-2 h-2.5 w-14 rounded-full bg-[#141416]" />
            <div className="font-display text-xs font-bold text-[#141416]">My notes</div>
            <div className="mt-1.5 flex gap-1 text-[6px]">
              <span className="rounded-full bg-[#141416] px-2 py-0.5 text-white">All notes</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">Personal</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">Work</span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
              <div className="rounded-lg bg-[#DCFCE7] p-2">
                <div className="text-[7px] font-bold leading-tight text-[#141416]">
                  Upcoming design review meeting
                </div>
                <div className="mt-1 text-[5.5px] text-slate-600">Q1 sprint sync</div>
              </div>
              <div className="rounded-lg bg-[#FEF3C7] p-2">
                <div className="text-[7px] font-bold leading-tight text-[#141416]">
                  Code cleanup and optimization
                </div>
                <div className="mt-1.5 inline-block rounded bg-[#141416] px-1.5 py-0.5 text-[5px] font-semibold text-white">
                  Sophie Moore
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (project.backdropType === 'advertising') {
    return (
      <div
        className="relative h-[240px] sm:h-[270px] w-full overflow-hidden rounded-[20px] px-5 pt-5 text-white"
        style={{
          background:
            'linear-gradient(135deg, #FF3B30 0%, #EE261B 58%, #C71910 100%)',
        }}
      >
        <div className="pointer-events-none absolute -bottom-10 -left-8 h-36 w-36 rounded-full bg-white/15 blur-2xl" />

        {/* Left Headline */}
        <div className="relative z-20 max-w-[46%] pt-7">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/95">
            <span className="font-display font-bold">≈</span>
            <span className="font-display">Advertising X</span>
          </div>
          <div className="mt-1.5 font-display text-lg sm:text-[21px] font-bold leading-[1.14] tracking-tight">
            Modern SaaS
            <br />
            Website
          </div>
        </div>

        {/* Right Tilted White MacBook */}
        <motion.div
          style={deviceY ? { y: deviceY } : undefined}
          className="absolute -bottom-8 -right-4 w-[66%] rotate-[8deg] transition-transform duration-500 ease-out group-hover:rotate-[3deg] group-hover:-translate-y-2 group-hover:scale-[1.03]"
        >
          <div className="rounded-t-[12px] border-[4px] border-white bg-[#FAFAFB] p-2.5 text-[#141416] shadow-[0_24px_50px_rgba(60,5,5,0.35)]">
            <div className="flex items-center justify-between text-[6px] text-slate-400 pb-1.5 border-b border-slate-100">
              <span className="font-display font-bold text-[#EE261B]">Advertising X</span>
              <span className="rounded-full bg-[#EE261B] px-1.5 py-0.5 text-white">Start free</span>
            </div>
            <div className="mt-2 grid grid-cols-12 gap-2 items-center">
              <div className="col-span-6 rounded-lg bg-[#EE261B] p-2 text-white">
                <div className="font-display text-[8px] font-bold leading-tight">
                  Take your website analytics to the next level
                </div>
                <div className="mt-2 inline-block rounded-full bg-white px-2 py-0.5 text-[5px] font-bold text-[#EE261B]">
                  Get started
                </div>
              </div>
              <div className="col-span-6 space-y-1.5">
                <div className="rounded-lg bg-white border border-slate-100 p-1.5 shadow-2xs text-center">
                  <div className="font-display text-[10px] font-extrabold text-[#EE261B]">+24%</div>
                  <div className="text-[5.5px] text-slate-400">ROAS Growth</div>
                </div>
                <div className="rounded-lg bg-white border border-slate-100 p-1.5 shadow-2xs flex items-end gap-1 h-9">
                  {[35, 55, 45, 75, 95].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t-xs bg-[#FF3B30]"
                      style={{ height: `${h}%`, opacity: 0.4 + i * 0.15 }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="h-3 rounded-b-lg bg-[#E5E7EB]" />
        </motion.div>
      </div>
    );
  }

  if (project.backdropType === 'cryptotech') {
    return (
      <div
        className="relative h-[240px] sm:h-[270px] w-full overflow-hidden rounded-[20px] px-5 pt-5 text-white"
        style={{
          background:
            'radial-gradient(120% 95% at 20% 15%, #1E1B4B 0%, #4C1D95 52%, #2563EB 100%)',
        }}
      >
        <div className="pointer-events-none absolute -top-10 right-4 h-36 w-36 rounded-full bg-[#38BDF8]/25 blur-2xl" />

        {/* Right Title */}
        <div className="relative z-20 ml-auto w-[44%] pt-8 text-left">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/95">
            <InvstorDiamondLogo />
            <span className="font-display">Cryptotech X</span>
          </div>
          <div className="mt-1.5 font-display text-lg sm:text-[21px] font-bold leading-[1.15] tracking-tight">
            Crypto Website
          </div>
        </div>

        {/* Left Tilted Cosmic Laptop */}
        <motion.div
          style={deviceY ? { y: deviceY } : undefined}
          className="absolute -bottom-7 -left-4 w-[65%] -rotate-[10deg] transition-transform duration-500 ease-out group-hover:-rotate-[5deg] group-hover:-translate-y-2 group-hover:scale-[1.03]"
        >
          <div className="rounded-t-[12px] border-[4px] border-[#1F2437] bg-[#0B0D18] p-3 text-white shadow-[0_22px_50px_rgba(10,5,35,0.55)]">
            <div className="flex items-center justify-between text-[6px] text-white/60">
              <span>Cryptotech X</span>
              <span className="rounded-full bg-[#4F46E5] px-1.5 py-0.5 text-white">Launch App</span>
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <div className="flex-1">
                <div className="font-display text-[9px] font-bold leading-snug">
                  Crypto buying and trading, supercharged
                </div>
                <div className="mt-1.5 text-[5.5px] text-white/60">Sub-2s cross-chain swaps</div>
              </div>
              <div className="h-12 w-12 shrink-0 rounded-full bg-gradient-to-tr from-[#38BDF8] via-[#8B5CF6] to-[#EC4899] shadow-lg" />
            </div>
          </div>
          <div className="h-2.5 rounded-b-lg bg-[#1E293B]" />
        </motion.div>
      </div>
    );
  }

  if (project.backdropType === 'editortech') {
    return (
      <div
        className="relative h-[240px] sm:h-[270px] w-full overflow-hidden rounded-[20px] px-5 pt-5 text-white"
        style={{
          background:
            'radial-gradient(120% 95% at 85% 15%, #0EA5E9 0%, #1E293B 48%, #0F1016 100%)',
        }}
      >
        <div className="relative z-20 ml-auto w-[44%] pt-7 text-left">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/95">
            <span className="flex h-4 w-4 items-center justify-center rounded bg-sky-400/20 text-[9px] font-bold text-sky-300">
              &lt;/&gt;
            </span>
            <span className="font-display">Editortech X</span>
          </div>
          <div className="mt-1.5 font-display text-lg sm:text-[21px] font-bold leading-[1.15] tracking-tight">
            Developer
            <br />
            IDE Website
          </div>
        </div>

        <motion.div
          style={deviceY ? { y: deviceY } : undefined}
          className="absolute -bottom-7 -left-3 w-[65%] -rotate-[8deg] transition-transform duration-500 ease-out group-hover:-rotate-[3deg] group-hover:-translate-y-2 group-hover:scale-[1.03]"
        >
          <div className="rounded-t-[12px] border-[4px] border-[#272A35] bg-[#13151C] p-3 text-white shadow-[0_22px_50px_rgba(0,0,0,0.5)]">
            <div className="flex items-center gap-1 pb-2 border-b border-white/10">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5F56]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#FFBD2E]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#27C93F]" />
              <span className="ml-2 text-[6px] text-white/50">App.tsx</span>
            </div>
            <div className="mt-2 rounded-md bg-[#0B0D12] p-2 font-mono text-[6.5px] leading-relaxed text-slate-300">
              <div>
                <span className="text-purple-400">export</span>{' '}
                <span className="text-sky-300">function</span> Deploy() {'{'}
              </div>
              <div className="pl-2 text-emerald-300">return &lt;EdgePreview /&gt;;</div>
              <div>{'}'}</div>
            </div>
          </div>
          <div className="h-2.5 rounded-b-lg bg-[#27272A]" />
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className="relative h-[240px] sm:h-[270px] w-full overflow-hidden rounded-[20px] px-5 pt-5 text-white"
      style={{
        background:
          'radial-gradient(120% 95% at 15% 15%, #10B981 0%, #065F46 48%, #0F172A 100%)',
      }}
    >
      <div className="relative z-20 max-w-[46%] pt-7">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/95">
          <span className="h-2.5 w-2.5 rounded-full bg-[#6EE7B7]" />
          <span className="font-display">Pulseflow X</span>
        </div>
        <div className="mt-1.5 font-display text-lg sm:text-[21px] font-bold leading-[1.15] tracking-tight">
          AI Analytics
          <br />
          Platform
        </div>
      </div>

      <motion.div
        style={deviceY ? { y: deviceY } : undefined}
        className="absolute -bottom-8 -right-3 w-[65%] rotate-[7deg] transition-transform duration-500 ease-out group-hover:rotate-[2deg] group-hover:-translate-y-2 group-hover:scale-[1.03]"
      >
        <div className="rounded-t-[12px] border-[4px] border-[#E5E8EF] bg-white p-3 text-[#141416] shadow-[0_24px_50px_rgba(4,40,30,0.4)]">
          <div className="flex items-center justify-between text-[6px] text-slate-400">
            <span className="font-display font-bold text-[#141416]">Pulseflow X</span>
            <span className="font-semibold text-emerald-600">+24.8% QoQ</span>
          </div>
          <div className="mt-1.5 font-display text-sm font-extrabold text-[#141416] tabular-nums">
            $148,240
          </div>
          <div className="mt-2 flex items-end gap-1 h-12">
            {[38, 52, 48, 68, 80, 96].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-xs"
                style={{
                  height: `${h}%`,
                  backgroundColor: i === 5 ? '#10B981' : '#D1FAE5',
                }}
              />
            ))}
          </div>
        </div>
        <div className="h-3 rounded-b-lg bg-[#E5E7EB]" />
      </motion.div>
    </div>
  );
}

export function ProductMockupVisual({ type }: { type: ProductItem['deviceType'] }) {
  if (type === 'iphone') {
    return (
      <div className="relative flex h-full w-full items-center justify-center">
        <div className="relative h-[168px] w-[86px] -rotate-12 rounded-[20px] border-[4px] border-[#2C2D33] bg-gradient-to-b from-[#1A1C22] to-[#0D0E12] p-2 shadow-[18px_24px_38px_rgba(0,0,0,0.22)]">
          <div className="mx-auto h-2 w-7 rounded-full bg-black" />
          <div className="mt-2 h-[126px] rounded-[12px] bg-gradient-to-br from-[#FF9D66] via-[#FF7A45] to-[#141416] p-2 text-white flex flex-col justify-between">
            <div className="text-[7px] font-semibold uppercase tracking-wider opacity-85">
              iOS Kit
            </div>
            <div>
              <div className="font-display text-[10px] font-bold leading-tight">Pro UI</div>
              <div className="mt-0.5 text-[7px] opacity-80">6K Studio</div>
            </div>
          </div>
        </div>
        <div className="relative -ml-6 mt-6 h-[156px] w-[80px] rotate-12 rounded-[18px] border-[4px] border-[#D4D4D8] bg-white p-2 shadow-[10px_20px_30px_rgba(0,0,0,0.12)]">
          <div className="mx-auto h-1.5 w-6 rounded-full bg-[#141416]" />
          <div className="mt-2 h-[118px] rounded-[10px] bg-gradient-to-b from-[#F4F5F7] to-[#E5E7EB] p-2 flex flex-col justify-end">
            <div className="h-5 rounded bg-white shadow-xs mb-1" />
            <div className="h-3 w-3/4 rounded bg-[#141416]/15" />
          </div>
        </div>
      </div>
    );
  }

  if (type === 'watch') {
    return (
      <div className="relative flex h-full w-full items-center justify-center">
        <div className="relative flex flex-col items-center -rotate-6">
          <div className="h-10 w-12 rounded-t-xl bg-gradient-to-b from-[#3A3D45] to-[#24262C]" />
          <div className="relative h-24 w-20 rounded-[24px] border-[4px] border-[#2B2D33] bg-[#0F1014] p-2 shadow-[0_22px_36px_rgba(0,0,0,0.22)] flex flex-col justify-between">
            <div className="absolute -right-2 top-5 h-5 w-1.5 rounded-r bg-[#3F424A]" />
            <div className="text-[8px] font-semibold text-[#FF9D66]">10:09</div>
            <div className="mx-auto h-10 w-10 rounded-full border-[3px] border-[#FF9D66] border-t-[#38BDF8] flex items-center justify-center text-[8px] font-bold text-white">
              94%
            </div>
            <div className="text-[7px] text-white/60 text-center">Series 8</div>
          </div>
          <div className="h-10 w-12 rounded-b-xl bg-gradient-to-t from-[#3A3D45] to-[#24262C]" />
        </div>
      </div>
    );
  }

  if (type === 'macbook') {
    return (
      <div className="relative flex h-full w-full items-center justify-center">
        <div className="w-[215px] -rotate-3">
          <div className="rounded-t-[14px] border-[5px] border-[#1D1E24] bg-gradient-to-br from-[#16181F] to-[#262936] p-3 shadow-[0_24px_40px_rgba(0,0,0,0.2)]">
            <div className="h-[104px] rounded-md bg-gradient-to-tr from-[#1E293B] via-[#312E81] to-[#FF9D66]/80 p-3 flex flex-col justify-between text-white">
              <div className="flex justify-between items-center text-[8px] text-white/75">
                <span>MacBook Pro M3</span>
                <span>16&quot; Retina</span>
              </div>
              <div className="rounded-lg bg-white/10 backdrop-blur-xs p-2 border border-white/15">
                <div className="h-2 w-16 rounded bg-white/80" />
                <div className="mt-1.5 h-1.5 w-24 rounded bg-white/45" />
              </div>
            </div>
          </div>
          <div className="mx-auto h-2.5 w-[108%] -ml-[4%] rounded-b-xl bg-gradient-to-b from-[#D4D4D8] to-[#A1A1AA] shadow-md" />
        </div>
      </div>
    );
  }

  if (type === 'ipad') {
    return (
      <div className="relative flex h-full w-full items-center justify-center">
        <div className="w-[188px] rotate-2 rounded-[16px] border-[5px] border-[#1B1C20] bg-white p-3 shadow-[0_22px_38px_rgba(0,0,0,0.16)]">
          <div className="h-[112px] rounded-lg bg-gradient-to-br from-slate-100 to-blue-50 p-3 flex flex-col justify-between">
            <div className="flex justify-between text-[8px] font-semibold text-slate-500">
              <span>iPad Pro M4</span>
              <span>120Hz</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="h-12 rounded bg-white shadow-xs" />
              <div className="h-12 rounded bg-[#FF9D66]/25" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'studio') {
    return (
      <div className="relative flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-[205px] rounded-xl border-[5px] border-[#1D1E22] bg-[#141416] p-2.5 shadow-xl">
            <div className="h-[96px] rounded bg-gradient-to-br from-[#F4F4F5] to-[#E4E4E7] p-2.5 flex flex-col justify-between">
              <div className="h-2 w-20 rounded bg-[#141416]" />
              <div className="grid grid-cols-3 gap-1.5">
                <div className="h-12 rounded bg-white" />
                <div className="h-12 rounded bg-white" />
                <div className="h-12 rounded bg-[#FF9D66]/35" />
              </div>
            </div>
          </div>
          <div className="h-6 w-7 bg-gradient-to-b from-[#D4D4D8] to-[#A1A1AA]" />
          <div className="h-1.5 w-20 rounded-full bg-[#A1A1AA]" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center gap-3">
      <div className="h-[120px] w-[140px] -rotate-3 rounded-xl border-[4px] border-[#D4D4D8] bg-white p-2.5 shadow-lg">
        <div className="h-full rounded bg-[#F4F4F5] p-2 flex flex-col justify-between">
          <div className="h-2 w-12 rounded bg-[#141416]/25" />
          <div className="h-10 rounded bg-[#FF9D66]/30" />
        </div>
      </div>
      <div className="-ml-8 mt-6 h-[112px] w-[58px] rotate-6 rounded-[14px] border-[4px] border-[#D4D4D8] bg-white p-1.5 shadow-lg">
        <div className="h-full rounded-[8px] bg-[#141416]" />
      </div>
    </div>
  );
}

function getDetailBackdropStyle(backdropType: ProjectItem['backdropType']) {
  switch (backdropType) {
    case 'invstor':
      return 'radial-gradient(120% 95% at 15% 15%, #A5BEFF 0%, #3F68FB 45%, #2349F5 76%, #8A9EFF 100%)';
    case 'creativflow':
      return 'radial-gradient(115% 95% at 15% 15%, #FDBA74 0%, #EC4899 50%, #7C3AED 100%)';
    case 'bnkify':
      return 'radial-gradient(120% 95% at 80% 10%, #374151 0%, #1F242D 52%, #111318 100%)';
    case 'techbeta':
      return 'linear-gradient(135deg, #E4FF3F 0%, #D4F828 100%)';
    case 'advertising':
      return 'linear-gradient(135deg, #FF3B30 0%, #EE261B 58%, #C71910 100%)';
    case 'cryptotech':
      return 'radial-gradient(120% 95% at 20% 15%, #1E1B4B 0%, #4C1D95 52%, #2563EB 100%)';
    case 'editortech':
      return 'radial-gradient(120% 95% at 85% 15%, #0EA5E9 0%, #1E293B 48%, #0F1016 100%)';
    case 'pulseflow':
      return 'radial-gradient(120% 95% at 15% 15%, #10B981 0%, #065F46 48%, #0F172A 100%)';
    default:
      return 'radial-gradient(120% 95% at 15% 15%, #7DE917 0%, #2C5E08 48%, #0B0C0F 100%)';
  }
}

export function WorkDetailHeroVisual({
  project,
  parallaxY,
}: {
  project: ProjectItem;
  parallaxY?: MotionValue<number>;
}) {
  const isLightBackdrop = project.backdropType === 'techbeta';
  const isDesktopMotion = useIsDesktopMotion();

  return (
    <div
      className="relative min-h-[340px] sm:min-h-[430px] w-full overflow-hidden rounded-[26px] p-4 sm:p-8 flex items-end justify-center"
      style={{ background: getDetailBackdropStyle(project.backdropType) }}
    >
      {/* Floating Web UI Frame matching screenshot */}
      <motion.div
        style={parallaxY ? { y: parallaxY } : undefined}
        className="relative z-10 w-full max-w-[660px] rounded-t-[20px] rounded-b-[14px] bg-white p-4 sm:p-7 text-[#141416] shadow-[0_28px_70px_rgba(12,14,22,0.22)]"
      >
        {/* Top browser bar */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 text-[10px] sm:text-xs">
          <div className="flex items-center gap-2 font-display font-bold text-[#141416]">
            <span
              className="flex h-5 w-5 items-center justify-center rounded-md text-[10px]"
              style={{ backgroundColor: isLightBackdrop ? '#141416' : project.accentColor, color: '#fff' }}
            >
              {project.title.charAt(0)}
            </span>
            <span>{project.title}</span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-[10px] text-slate-400 font-medium">
            <span>Home</span>
            <span>About</span>
            <span>Pricing</span>
            <span>Blog</span>
            <span>Pages ⌄</span>
          </div>
          <span className="rounded-full bg-[#141416] px-3 py-1 text-[9px] font-semibold text-white">
            Get started
          </span>
        </div>

        {/* Hero inner headline + button split */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div className="sm:col-span-7">
            <div className="font-display text-lg sm:text-[23px] font-bold leading-[1.16] tracking-tight text-[#141416]">
              {project.headlineMockup}
            </div>
          </div>
          <div className="sm:col-span-5">
            <p className="text-[10px] leading-relaxed text-slate-500">
              {project.sublineMockup}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <span className="rounded-full bg-[#141416] px-2.5 py-1 text-[8px] font-semibold text-white">
                Explore product
              </span>
              <span className="rounded-full border border-slate-200 px-2.5 py-1 text-[8px] font-medium text-slate-600">
                View metrics
              </span>
            </div>
          </div>
        </div>

        {/* Central Phone / Tablet Interface Crop + Floating Avatar Callouts */}
        <div className="relative mt-6 flex items-end justify-center pt-2">
          {/* Left Floating User Callout */}
          <motion.div
            animate={isDesktopMotion ? { y: [0, -5, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
            className="hidden sm:flex absolute left-2 bottom-10 z-20 max-w-[185px] items-start gap-2 rounded-2xl border border-black/[0.06] bg-white p-2.5 shadow-[0_14px_34px_rgba(20,20,22,0.12)]"
          >
            <ResponsiveImage
              src={ASSETS.johnPortrait}
              alt="Team review"
              width={28}
              height={28}
              sizes="28px"
              className="h-7 w-7 rounded-full object-cover shrink-0"
            />
            <div>
              <div className="inline-flex items-center gap-1 rounded bg-[#141416] px-1.5 py-0.5 text-[7px] font-semibold text-white">
                Shripal Panchiwala
              </div>
              <div className="mt-1 text-[8px] font-semibold text-[#141416] leading-snug">
                {project.outcomes[0]?.value} {project.outcomes[0]?.label}
              </div>
            </div>
          </motion.div>

          {/* Phone Bezel Center */}
          <div className="w-[245px] sm:w-[270px] rounded-t-[26px] border-[6px] border-[#141416] bg-[#FAFAFB] p-3.5 pb-6 shadow-[0_20px_50px_rgba(20,20,22,0.18)]">
            <div className="mx-auto mb-2.5 h-2.5 w-16 rounded-full bg-[#141416]" />
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-bold text-[#141416]">
                {project.category} Overview
              </span>
              <ResponsiveImage
                src={ASSETS.avatarSophie}
                alt="User"
                width={20}
                height={20}
                sizes="20px"
                className="h-5 w-5 rounded-full object-cover"
              />
            </div>

            <div className="mt-3 space-y-2">
              {project.outcomes.slice(0, 3).map((outcome, i) => (
                <div
                  key={outcome.label}
                  className="flex items-center justify-between rounded-xl border border-black/[0.05] bg-white px-3 py-2 shadow-2xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor:
                          i === 0 ? project.accentColor : i === 1 ? '#60A5FA' : '#A855F7',
                      }}
                    />
                    <span className="text-[9px] font-medium text-slate-600">
                      {outcome.label}
                    </span>
                  </div>
                  <span className="font-display text-[10px] font-bold text-[#141416] tabular-nums">
                    {outcome.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Floating User Callout */}
          <motion.div
            animate={isDesktopMotion ? { y: [0, 5, 0] } : undefined}
            transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut', delay: 0.4 }}
            className="hidden sm:flex absolute right-3 bottom-6 z-20 items-center gap-2 rounded-xl border border-black/[0.06] bg-white px-3 py-2 shadow-[0_14px_34px_rgba(20,20,22,0.12)]"
          >
            <ResponsiveImage
              src={ASSETS.avatarSophie}
              alt="Sophie Moore"
              width={24}
              height={24}
              sizes="24px"
              className="h-6 w-6 rounded-full object-cover"
            />
            <div className="rounded-md bg-[#141416] px-2 py-0.5 text-[8px] font-semibold text-white">
              Sophie Moore
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

export function GalleryMobileCrop({ project }: { project: ProjectItem }) {
  return (
    <div className="relative h-[195px] w-full overflow-hidden rounded-[22px] bg-[#141416] p-4 flex items-end justify-center group">
      <div className="w-[82%] translate-y-2 rounded-t-[20px] border-[4px] border-[#272930] bg-white p-3 pb-5 shadow-xl transition-transform duration-500 ease-out group-hover:translate-y-0 group-hover:scale-[1.03]">
        <div className="mx-auto mb-2 h-2 w-12 rounded-full bg-[#141416]" />
        <div className="text-[10px] font-display font-bold text-[#141416]">
          Projects &amp; metrics
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <div className="rounded-lg bg-[#141416] p-2 text-white">
            <div className="text-[7px] text-white/60">Active</div>
            <div className="mt-0.5 font-display text-xs font-bold tabular-nums">24</div>
          </div>
          <div className="rounded-lg bg-[#F4F5F7] p-2 text-[#141416]">
            <div className="text-[7px] text-slate-500">Completed</div>
            <div className="mt-0.5 font-display text-xs font-bold tabular-nums">16</div>
          </div>
        </div>
        <div
          className="mt-2 h-2 rounded-full"
          style={{ backgroundColor: project.accentColor, opacity: 0.7 }}
        />
      </div>
    </div>
  );
}

export function GalleryAccentShowcase({ project }: { project: ProjectItem }) {
  return (
    <div
      className="group relative h-full min-h-[340px] w-full overflow-hidden rounded-[24px] p-6 sm:p-8 flex items-end justify-center"
      style={{ background: getDetailBackdropStyle(project.backdropType) }}
    >
      <div className="relative w-full max-w-[340px] rounded-t-[26px] border-[6px] border-[#141416] bg-white p-4 pb-8 text-[#141416] shadow-[0_24px_60px_rgba(0,0,0,0.28)] transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-[1.02]">
        <div className="mx-auto mb-3 h-2.5 w-16 rounded-full bg-[#141416]" />
        <div className="flex items-center justify-between">
          <span className="font-display text-sm font-bold">Categories</span>
          <ResponsiveImage
            src={ASSETS.avatarDavid}
            alt="Lead"
            width={24}
            height={24}
            sizes="24px"
            className="h-6 w-6 rounded-full object-cover"
          />
        </div>
        <div className="mt-3 space-y-2">
          {[
            { name: 'Product Core', dot: '#60A5FA' },
            { name: `${project.title} Sprint`, dot: project.accentColor },
            { name: 'Growth & KPIs', dot: '#F59E0B' },
          ].map((row) => (
            <div
              key={row.name}
              className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-[#FAFAFB] px-3 py-2 text-[10px] font-medium"
            >
              <span className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: row.dot }}
                />
                {row.name}
              </span>
              <span className="text-slate-400">›</span>
            </div>
          ))}
        </div>
      </div>

      {/* Floating review note card */}
      <div className="hidden sm:block absolute left-6 bottom-6 w-[180px] rounded-2xl border border-black/[0.06] bg-white p-3.5 text-[#141416] shadow-xl transition-transform duration-500 group-hover:-translate-y-1.5">
        <div className="text-[9px] font-semibold text-slate-400">Sprint milestone</div>
        <div className="mt-1 font-display text-xs font-bold leading-snug">
          {project.outcomes[0]?.value} {project.outcomes[0]?.label}
        </div>
      </div>

      <div className="hidden sm:flex absolute right-6 bottom-8 items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-xl transition-transform duration-500 group-hover:-translate-y-1.5">
        <ResponsiveImage
          src={ASSETS.avatarElena}
          alt="Elena Brooks"
          width={24}
          height={24}
          sizes="24px"
          className="h-6 w-6 rounded-full object-cover"
        />
        <span className="rounded bg-[#141416] px-2 py-0.5 text-[9px] font-semibold text-white">
          Sophie Moore
        </span>
      </div>
    </div>
  );
}

export function GalleryWideWebSpread({ project }: { project: ProjectItem }) {
  return (
    <div className="group relative w-full overflow-hidden rounded-[26px] bg-[#141416] p-4 sm:p-6 shadow-lg">
      <div className="overflow-hidden rounded-[18px] bg-white p-6 sm:p-10 text-[#141416] transition-transform duration-500 ease-out group-hover:scale-[1.01]">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 text-xs">
          <span className="font-display font-bold text-sm">{project.title}</span>
          <div className="hidden sm:flex gap-5 text-slate-500">
            <span>Overview</span>
            <span>Features</span>
            <span>Results</span>
          </div>
          <span className="rounded-full bg-[#141416] px-4 py-1.5 text-[11px] font-semibold text-white">
            Start trial
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6">
            <h4 className="font-display text-2xl sm:text-[32px] font-bold leading-[1.15] tracking-tight">
              {project.headlineMockup}
            </h4>
            <p className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-500">
              {project.sublineMockup}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <span className="rounded-full bg-[#141416] px-4 py-2 text-xs font-semibold text-white">
                Explore solution
              </span>
              <span className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-[#141416]">
                View pricing
              </span>
            </div>
          </div>

          <div className="md:col-span-6 flex justify-center">
            <div className="w-full max-w-[260px] rounded-[22px] border-[5px] border-[#141416] bg-[#FAFAFB] p-4 shadow-xl transition-transform duration-500 group-hover:-translate-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold">
                <span>Live Summary</span>
                <span style={{ color: project.accentColor === '#DDFB38' ? '#141416' : project.accentColor }}>
                  {project.quarter}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {project.outcomes.slice(0, 2).map((o) => (
                  <div
                    key={o.label}
                    className="rounded-xl bg-white p-2.5 border border-black/[0.05] shadow-2xs"
                  >
                    <div className="font-display text-sm font-bold text-[#141416] tabular-nums">
                      {o.value}
                    </div>
                    <div className="text-[8px] text-slate-500">{o.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LatestProjectThumbVisual({ project }: { project: ProjectItem }) {
  const customCover = project.coverImage?.trim() || project.caseStudyImages?.[0]?.url;
  if (customCover) {
    return (
      <div className="relative h-[205px] w-full overflow-hidden rounded-[20px] bg-[#111318] border border-white/[0.06]">
        <img
          src={customCover}
          alt={`${project.title} — ${project.tagline}`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent p-3.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-white/90">
            <span className="truncate">{project.tagline}</span>
            <span className="shrink-0 tabular-nums text-white/70">{project.quarter}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative h-[205px] w-full overflow-hidden rounded-[20px] p-4 flex flex-col justify-between text-white"
      style={{ background: getDetailBackdropStyle(project.backdropType) }}
    >
      <div
        className={`flex items-center gap-1.5 text-xs font-display font-semibold ${
          project.backdropType === 'techbeta' ? 'text-[#141416]' : 'text-white'
        }`}
      >
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-white/20 text-[10px]">
          {project.icon}
        </span>
        <span>{project.title}</span>
      </div>

      <div className="mt-2 translate-y-2 rounded-t-xl border-[3px] border-white/20 bg-white p-3 text-[#141416] shadow-lg transition-transform duration-500 ease-out group-hover:translate-y-0 group-hover:scale-[1.03]">
        <div className="flex items-center justify-between text-[8px] text-slate-400">
          <span className="font-bold text-[#141416]">{project.tagline}</span>
          <span>{project.quarter}</span>
        </div>
        <div className="mt-1.5 font-display text-[11px] font-bold leading-snug text-[#141416]">
          {project.headlineMockup}
        </div>
        <div className="mt-2 flex items-center gap-1.5">
          {project.outcomes.slice(0, 2).map((o) => (
            <span
              key={o.label}
              className="rounded-md bg-[#F4F5F7] px-2 py-0.5 text-[8px] font-semibold text-[#141416]"
            >
              {o.value}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
