import React, { useRef } from 'react';
import {
  ensureGsapRegistered,
  gsap,
  prefersReducedMotion,
  useGSAP,
} from '../lib/gsapSetup';

export function GsapDrawUnderline({
  className = '',
  delay = 0.35,
  trigger = 'load',
}: {
  className?: string;
  delay?: number;
  trigger?: 'load' | 'view';
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      const path = pathRef.current;
      const svg = svgRef.current;
      if (!path || !svg || prefersReducedMotion()) return;

      gsap.fromTo(
        path,
        { drawSVG: '0% 0%', opacity: 0.25 },
        {
          drawSVG: '0% 100%',
          opacity: 1,
          duration: 0.95,
          delay: trigger === 'load' ? delay : 0,
          ease: 'shriOut',
          scrollTrigger:
            trigger === 'view'
              ? {
                  trigger: svg,
                  start: 'top 88%',
                  once: true,
                }
              : undefined,
        }
      );
    },
    { scope: svgRef, dependencies: [delay, trigger] }
  );

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 260 14"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        ref={pathRef}
        d="M3 10.5C68 3.2 174 2.4 257 8.8"
        stroke="#7DE917"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ScrambleLabel({
  text,
  className = '',
  chars = 'upperCase',
}: {
  text: string;
  className?: string;
  chars?: string;
}) {
  const spanRef = useRef<HTMLSpanElement | null>(null);

  const handleMouseEnter = () => {
    const el = spanRef.current;
    if (!el || prefersReducedMotion()) return;
    ensureGsapRegistered();
    gsap.killTweensOf(el);
    gsap.to(el, {
      duration: 0.45,
      ease: 'none',
      scrambleText: {
        text,
        chars,
        speed: 0.55,
      },
    });
  };

  return (
    <span
      ref={spanRef}
      aria-label={text}
      onMouseEnter={handleMouseEnter}
      className={className}
    >
      {text}
    </span>
  );
}
