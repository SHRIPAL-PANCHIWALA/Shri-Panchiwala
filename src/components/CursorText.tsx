import React, { useMemo, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { useIsDesktopMotion } from '../lib/useMotionTier';

export interface CursorActor {
  id: string;
  name: string;
  color: string;
  comment?: string;
  /** Starting offset relative to its anchor corner (in px) */
  startX: number;
  startY: number;
  /** Anchor position around the selected word */
  anchor: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  /** Delay before entering the gathering sequence (seconds) */
  delay?: number;
}

export interface CursorTextProps {
  text: string;
  highlightColor?: string;
  cursors?: CursorActor[];
  className?: string;
  textClassName?: string;
  showFrame?: boolean;
  showComments?: boolean;
  variant?: 'inline' | 'stage';
}

const DEFAULT_CURSORS: CursorActor[] = [
  {
    id: 'shripal',
    name: 'Shripal',
    color: '#7DE917',
    comment: 'Sharp hierarchy',
    startX: -46,
    startY: -28,
    anchor: 'top-left',
    delay: 0.1,
  },
  {
    id: 'maya',
    name: 'Maya',
    color: '#38BDF8',
    comment: 'Clean spacing!',
    startX: 48,
    startY: -24,
    anchor: 'top-right',
    delay: 0.55,
  },
  {
    id: 'aarav',
    name: 'Aarav',
    color: '#C084FC',
    comment: 'Ship it',
    startX: 38,
    startY: 30,
    anchor: 'bottom-right',
    delay: 1.0,
  },
];

function CursorPointer({ color }: { color: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      className="block shrink-0 drop-shadow-[0_3px_8px_rgba(0,0,0,0.65)]"
    >
      <path
        d="M2.2 1.8L15.4 7.4L9.2 9.4L7.1 15.6L2.2 1.8Z"
        fill={color}
        stroke="#0B0C0F"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function getAnchorClasses(anchor: CursorActor['anchor']) {
  switch (anchor) {
    case 'top-left':
      return '-top-4 -left-4';
    case 'top-right':
      return '-top-4 -right-4';
    case 'bottom-left':
      return '-bottom-4 -left-4';
    case 'bottom-right':
    default:
      return '-bottom-4 -right-4';
  }
}

function getBubbleOffset(anchor: CursorActor['anchor']) {
  switch (anchor) {
    case 'top-left':
      return 'left-3 -top-6 origin-bottom-left';
    case 'top-right':
      return 'right-3 -top-6 origin-bottom-right';
    case 'bottom-left':
      return 'left-3 top-4 origin-top-left';
    case 'bottom-right':
    default:
      return 'left-3 top-4 origin-top-left';
  }
}

function getDarkInk(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#0B0C0F';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.58 ? '#0B0C0F' : '#FFFFFF';
}

export function CursorText({
  text,
  highlightColor = '#7DE917',
  cursors = DEFAULT_CURSORS,
  className = '',
  textClassName = '',
  showFrame = false,
  showComments = true,
  variant = 'inline',
}: CursorTextProps) {
  const isDesktop = useIsDesktopMotion();
  const [pulseKey, setPulseKey] = useState(0);
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(containerRef, { amount: 0 });

  const frameBorderColor = useMemo(
    () => `${highlightColor}88`,
    [highlightColor]
  );
  const frameFillColor = useMemo(
    () => `${highlightColor}18`,
    [highlightColor]
  );

  const isStage = variant === 'stage';

  return (
    <span
      ref={containerRef}
      onMouseEnter={() => {
        if (isDesktop) setPulseKey((k) => k + 1);
      }}
      className={`group/ct relative inline-flex items-center justify-center select-text ${
        isStage
          ? 'px-4 py-2 sm:px-5 sm:py-2.5'
          : showFrame
          ? 'px-2 py-0.5 mx-1'
          : ''
      } ${className}`}
    >
      {/* Collaborative selection highlight box & corner handles */}
      {showFrame && (
        <motion.span
          aria-hidden="true"
          initial={isDesktop ? { opacity: 0.45, scale: 0.96 } : { opacity: 1 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-0 rounded-lg border"
          style={{
            borderColor: frameBorderColor,
            backgroundColor: frameFillColor,
          }}
        >
          {/* Selection corner handles */}
          <span
            className="absolute -top-1 -left-1 h-2 w-2 rounded-[2px] border border-[#0B0C0F]"
            style={{ backgroundColor: highlightColor }}
          />
          <span
            className="absolute -top-1 -right-1 h-2 w-2 rounded-[2px] border border-[#0B0C0F]"
            style={{ backgroundColor: highlightColor }}
          />
          <span
            className="absolute -bottom-1 -left-1 h-2 w-2 rounded-[2px] border border-[#0B0C0F]"
            style={{ backgroundColor: highlightColor }}
          />
          <span
            className="absolute -bottom-1 -right-1 h-2 w-2 rounded-[2px] border border-[#0B0C0F]"
            style={{ backgroundColor: highlightColor }}
          />
        </motion.span>
      )}

      {/* Main target text */}
      <span className={`relative z-10 ${textClassName}`}>{text}</span>

      {/* Gathering multiplayer cursors & comment badges (desktop only to keep mobile crisp & uncluttered) */}
      {isDesktop &&
        cursors.map((cursor, idx) => {
          const ink = getDarkInk(cursor.color);
          const d = cursor.delay ?? idx * 0.45;
          const isLeft = cursor.anchor.includes('left');
          const driftX = isLeft ? -4 : 4;
          const driftY = cursor.anchor.includes('top') ? -3 : 3;

          return (
            <motion.span
              key={`${cursor.id}-${pulseKey}`}
              aria-hidden="true"
              initial={{ opacity: 0, x: cursor.startX, y: cursor.startY, scale: 0.85 }}
              whileInView={{
                opacity: [0, 1, 1, 1],
                x: [cursor.startX, 0, driftX, 0],
                y: [cursor.startY, 0, driftY, 0],
                scale: [0.85, 1, 1, 1],
              }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 2.2,
                delay: d,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`pointer-events-none absolute z-30 ${getAnchorClasses(cursor.anchor)}`}
            >
              <motion.span
                animate={
                  inView
                    ? {
                        x: [0, driftX * 0.9, 0, -driftX * 0.6, 0],
                        y: [0, -driftY * 0.7, driftY * 0.6, 0, 0],
                      }
                    : undefined
                }
                transition={{
                  duration: 6 + idx * 1.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: d + 1.2,
                }}
                className="relative flex items-start"
              >
                <CursorPointer color={cursor.color} />

                {/* Name tag */}
                <span
                  className="ml-0.5 mt-2.5 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold leading-none tracking-[0.02em] shadow-[0_6px_16px_rgba(0,0,0,0.45)] whitespace-nowrap"
                  style={{ backgroundColor: cursor.color, color: ink }}
                >
                  {cursor.name}
                </span>

                {/* Collaborative comment bubble */}
                {showComments && cursor.comment && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.86, y: 4 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{
                      duration: 0.38,
                      delay: d + 0.75,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`absolute ${getBubbleOffset(
                      cursor.anchor
                    )} inline-flex items-center gap-1.5 rounded-xl border border-white/[0.14] bg-[#14161B]/95 px-2.5 py-1 text-[10px] font-medium leading-none text-white/90 shadow-[0_10px_28px_rgba(0,0,0,0.55)] whitespace-nowrap`}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: cursor.color }}
                    />
                    <span>{cursor.comment}</span>
                  </motion.span>
                )}
              </motion.span>
            </motion.span>
          );
        })}
    </span>
  );
}

export default CursorText;
