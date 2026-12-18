import React, { useEffect, useRef, useState } from 'react';
import {
  animate,
  HTMLMotionProps,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'motion/react';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';

/* -------------------------------------------------------------------------- */
/* 1. Section & Text Reveal Primitives (Motion Primitives / BlurFade)         */
/* -------------------------------------------------------------------------- */

interface RevealProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  yOffset?: number;
  className?: string;
}

export function RevealSection({
  children,
  delay = 0,
  duration = 0.5,
  yOffset = 22,
  className = '',
  ...props
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={MOBILE_SAFE_VIEWPORT}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function TextBlurReveal({
  text,
  className = '',
  delay = 0,
  as: Tag = 'p',
}: {
  text: string;
  className?: string;
  delay?: number;
  as?: 'p' | 'span' | 'h2' | 'h3';
}) {
  const words = text.trim().split(/\s+/);
  const MotionTag = motion[Tag] as typeof motion.p;

  return (
    <MotionTag
      initial="hidden"
      whileInView="visible"
      viewport={MOBILE_SAFE_VIEWPORT}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.024,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          variants={{
            hidden: { opacity: 0, y: 10 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1] },
            },
          }}
          className="inline-block mr-[0.26em] last:mr-0"
        >
          {word}
        </motion.span>
      ))}
    </MotionTag>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Magnetic Interactive Controls (Motion Primitives)                       */
/* -------------------------------------------------------------------------- */

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
  activeScale?: number;
  strength?: number;
}

export function MagneticButton({
  children,
  className = '',
  activeScale = 1.03,
  strength = 0.24,
  onClick,
  disabled,
  ...props
}: MagneticButtonProps) {
  const isDesktop = useIsDesktopMotion();
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!isDesktop || !btnRef.current || disabled) return;
    const rect = btnRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    setPosition({
      x: (e.clientX - centerX) * strength,
      y: (e.clientY - centerY) * strength,
    });
  };

  return (
    <motion.button
      ref={btnRef}
      type="button"
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setPosition({ x: 0, y: 0 })}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, mass: 0.6 }}
      whileHover={isDesktop && !disabled ? { scale: activeScale } : undefined}
      whileTap={!disabled ? { scale: 0.97 } : undefined}
      className={`relative cursor-pointer transition-colors duration-300 ${className}`}
      {...(props as any)}
    >
      {children}
    </motion.button>
  );
}

interface MagneticAnchorProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  children: React.ReactNode;
  className?: string;
  activeScale?: number;
  strength?: number;
}

export function MagneticAnchor({
  children,
  className = '',
  activeScale = 1.03,
  strength = 0.22,
  ...props
}: MagneticAnchorProps) {
  const isDesktop = useIsDesktopMotion();
  const linkRef = useRef<HTMLAnchorElement | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isDesktop || !linkRef.current) return;
    const rect = linkRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    setPosition({
      x: (e.clientX - centerX) * strength,
      y: (e.clientY - centerY) * strength,
    });
  };

  return (
    <motion.a
      ref={linkRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setPosition({ x: 0, y: 0 })}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, mass: 0.6 }}
      whileHover={isDesktop ? { scale: activeScale } : undefined}
      whileTap={{ scale: 0.97 }}
      className={`relative transition-colors duration-300 ${className}`}
      {...(props as any)}
    >
      {children}
    </motion.a>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Magic UI BorderBeam + Spotlight + 3D Perspective Tilt Card              */
/* -------------------------------------------------------------------------- */

export function BorderBeam({
  className = '',
  color = '#7DE917',
  secondaryColor = '#38BDF8',
  durationSec = 8,
  hoverOnly = false,
}: {
  className?: string;
  color?: string;
  secondaryColor?: string;
  durationSec?: number;
  hoverOnly?: boolean;
}) {
  const isDesktop = useIsDesktopMotion();
  const beamRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(beamRef, { amount: 0 });
  if (!isDesktop) return null;

  const playStateClass = hoverOnly
    ? inView
      ? '[animation-play-state:paused] group-hover:[animation-play-state:running]'
      : '[animation-play-state:paused]'
    : inView
      ? '[animation-play-state:running]'
      : '[animation-play-state:paused]';

  return (
    <div
      ref={beamRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 rounded-[inherit] p-[1px] ${className}`}
      style={{
        WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
      }}
    >
      <div
        className={`animate-border-beam-spin absolute -inset-[100%] opacity-60 ${playStateClass}`}
        style={{
          animationDuration: `${durationSec}s`,
          background: `conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 270deg, ${secondaryColor} 310deg, ${color} 342deg, transparent 360deg)`,
        }}
      />
    </div>
  );
}

interface FuturisticCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  withBeam?: boolean;
}

export function FuturisticCard({
  children,
  className = '',
  glowColor = 'rgba(125, 233, 23, 0.16)',
  withBeam = false,
  ...props
}: FuturisticCardProps) {
  const isDesktop = useIsDesktopMotion();
  const mouseX = useMotionValue(-220);
  const mouseY = useMotionValue(-220);
  const spotlight = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, ${glowColor}, transparent 70%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktop) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={MOBILE_SAFE_VIEWPORT}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      whileHover={isDesktop ? { y: -5 } : undefined}
      className={`group relative overflow-hidden rounded-[26px] border border-white/[0.08] bg-[#14161B] shadow-[0_16px_40px_rgba(0,0,0,0.45)] transition-colors duration-300 hover:border-[#7DE917]/45 ${className}`}
      {...props}
    >
      {isDesktop && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: spotlight }}
        />
      )}
      {withBeam && <BorderBeam />}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}

export function Tilted3DCard({
  children,
  className = '',
  maxTilt = 7,
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const isDesktop = useIsDesktopMotion();
  const rotateX = useSpring(0, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(0, { stiffness: 260, damping: 24 });
  const sheenX = useMotionValue(50);
  const sheenY = useMotionValue(50);
  const sheenBg = useMotionTemplate`radial-gradient(280px circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.12), transparent 65%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktop) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateX.set((0.5 - py) * 2 * maxTilt);
    rotateY.set((px - 0.5) * 2 * maxTilt);
    sheenX.set(px * 100);
    sheenY.set(py * 100);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        isDesktop
          ? {
              transformPerspective: 1000,
              rotateX,
              rotateY,
            }
          : undefined
      }
      className={`relative will-change-transform ${className}`}
    >
      {children}
      {isDesktop && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: sheenBg }}
        />
      )}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Atmospheric Architectural Backdrops (React Bits Aurora + Magic UI Grid) */
/* -------------------------------------------------------------------------- */

export function PortfolioBackdrop({
  variant = 'dot-grid',
  className = '',
}: {
  variant?: 'aurora' | 'dot-grid' | 'horizon-grid';
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {(variant === 'aurora' || variant === 'dot-grid') && (
        <>
          <div
            className="hidden sm:block animate-aurora-float absolute -top-24 right-[6%] h-[420px] w-[420px] rounded-full opacity-[0.11] blur-3xl will-change-transform"
            style={{
              background:
                'radial-gradient(circle, rgba(125,233,23,0.9) 0%, rgba(125,233,23,0.15) 45%, transparent 72%)',
            }}
          />
          <div
            className="hidden sm:block animate-aurora-float-alt absolute top-28 left-[4%] h-[340px] w-[340px] rounded-full opacity-[0.07] blur-3xl will-change-transform"
            style={{
              background:
                'radial-gradient(circle, rgba(56,189,248,0.85) 0%, rgba(56,189,248,0.12) 48%, transparent 74%)',
            }}
          />
        </>
      )}

      {variant === 'dot-grid' && (
        <div
          className="absolute inset-0 opacity-[0.28]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.14) 1px, transparent 0)',
            backgroundSize: '28px 28px',
            maskImage:
              'radial-gradient(ellipse 75% 65% at 50% 30%, #000 35%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 75% 65% at 50% 30%, #000 35%, transparent 100%)',
          }}
        />
      )}

      {variant === 'horizon-grid' && (
        <div
          className="absolute inset-0 opacity-[0.2]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage:
              'radial-gradient(ellipse 80% 70% at 50% 45%, #000 25%, transparent 95%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 80% 70% at 50% 45%, #000 25%, transparent 95%)',
          }}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Magic UI Tabular Number Ticker                                          */
/* -------------------------------------------------------------------------- */

export function NumberTicker({
  valueStr,
  className = '',
}: {
  valueStr: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const match = valueStr.match(/^([^0-9.-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  const prefix = match?.[1] ?? '';
  const num = match ? parseFloat(match[2]) : NaN;
  const decimals = match?.[2]?.includes('.') ? match[2].split('.')[1].length : 0;
  const suffix = match?.[3] ?? '';
  const [display, setDisplay] = useState<string>(valueStr);

  useEffect(() => {
    if (!inView || Number.isNaN(num)) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(valueStr);
      return;
    }
    const controls = animate(0, num, {
      duration: 1.15,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        const formatted = decimals > 0 ? latest.toFixed(decimals) : String(Math.round(latest));
        setDisplay(`${prefix}${formatted}${suffix}`);
      },
    });
    return () => controls.stop();
  }, [inView, num, decimals, prefix, suffix, valueStr]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display}
    </span>
  );
}
