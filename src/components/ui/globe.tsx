'use client';

import { useEffect, useRef } from 'react';
import createGlobe, { type COBEOptions } from 'cobe';
import { useMotionValue, useSpring } from 'motion/react';

import { cn } from '@/lib/utils';

const MOVEMENT_DAMPING = 1400;

export const GLOBE_CONFIG: COBEOptions = {
  width: 800,
  height: 800,
  devicePixelRatio: 2,
  phi: 0,
  theta: 0.3,
  dark: 0,
  diffuse: 0.4,
  mapSamples: 16000,
  mapBrightness: 1.2,
  baseColor: [1, 1, 1],
  markerColor: [251 / 255, 100 / 255, 21 / 255],
  glowColor: [1, 1, 1],
  markers: [
    { location: [14.5995, 120.9842], size: 0.03 },
    { location: [19.076, 72.8777], size: 0.1 },
    { location: [23.8103, 90.4125], size: 0.05 },
    { location: [30.0444, 31.2357], size: 0.07 },
    { location: [39.9042, 116.4074], size: 0.08 },
    { location: [-23.5505, -46.6333], size: 0.1 },
    { location: [19.4326, -99.1332], size: 0.1 },
    { location: [40.7128, -74.006], size: 0.1 },
    { location: [34.6937, 135.5022], size: 0.05 },
    { location: [41.0082, 28.9784], size: 0.06 },
  ],
};

function locationToAngles(lat: number, lng: number): [number, number] {
  return [
    Math.PI - ((lng * Math.PI) / 180 - Math.PI / 2),
    (lat * Math.PI) / 180,
  ];
}

export function Globe({
  className,
  config = GLOBE_CONFIG,
  focusLocation,
  autoRotate = true,
  ariaLabel = 'Interactive 3D globe showing studio and client locations',
}: {
  className?: string;
  config?: COBEOptions;
  focusLocation?: [number, number] | null;
  autoRotate?: boolean;
  ariaLabel?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phiRef = useRef(config.phi ?? 0);
  const thetaRef = useRef(config.theta ?? 0.28);
  const targetAnglesRef = useRef<[number, number] | null>(
    focusLocation ? locationToAngles(focusLocation[0], focusLocation[1]) : null
  );
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  const widthRef = useRef(0);
  const pointerInteracting = useRef<number | null>(null);
  const pointerInteractionMovement = useRef(0);

  const r = useMotionValue(0);
  const rs = useSpring(r, {
    mass: 1,
    damping: 30,
    stiffness: 100,
  });

  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (focusLocation) {
      targetAnglesRef.current = locationToAngles(
        focusLocation[0],
        focusLocation[1]
      );
      r.set(0);
    } else {
      targetAnglesRef.current = null;
    }
    wakeRef.current?.();
  }, [focusLocation, r]);

  const updatePointerInteraction = (value: number | null) => {
    pointerInteracting.current = value;
    if (canvasRef.current) {
      canvasRef.current.style.cursor = value !== null ? 'grabbing' : 'grab';
    }
    wakeRef.current?.();
  };

  const updateMovement = (clientX: number) => {
    if (pointerInteracting.current !== null) {
      const delta = clientX - pointerInteracting.current;
      pointerInteractionMovement.current = delta;
      r.set(r.get() + delta / MOVEMENT_DAMPING);
      wakeRef.current?.();
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    phiRef.current = config.phi ?? 0;
    thetaRef.current = config.theta ?? 0.28;
    const reduceMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
    const dprScale = Math.min(window.devicePixelRatio || 1, 1.5);

    let globe: ReturnType<typeof createGlobe> | null = null;
    let rafId = 0;
    let isVisible = false;

    const drawFrame = () => {
      const size = Math.max(1, Math.round((widthRef.current || 400) * dprScale));
      globe?.update({
        phi: phiRef.current + rs.get(),
        theta: thetaRef.current,
        width: size,
        height: size,
      });
    };

    const animate = () => {
      rafId = 0;
      if (!isVisible || document.hidden) return;
      const target = targetAnglesRef.current;
      let settlingToTarget = false;

      if (!pointerInteracting.current) {
        if (target && !reduceMotion) {
          const [targetPhi, targetTheta] = target;
          const phiDelta = Math.atan2(
            Math.sin(targetPhi - phiRef.current),
            Math.cos(targetPhi - phiRef.current)
          );
          const thetaDelta = targetTheta - thetaRef.current;
          phiRef.current += phiDelta * 0.08;
          thetaRef.current += thetaDelta * 0.08;
          if (Math.abs(phiDelta) > 0.005 || Math.abs(thetaDelta) > 0.005) {
            settlingToTarget = true;
          }
        } else if (target && reduceMotion) {
          phiRef.current = target[0];
          thetaRef.current = target[1];
        } else if (autoRotateRef.current && !reduceMotion) {
          phiRef.current += 0.005;
        }
      }

      drawFrame();
      const stillDragging = pointerInteracting.current !== null;
      const springSettling = Math.abs(rs.getVelocity()) > 0.001;
      const shouldLoop =
        (!reduceMotion && (autoRotateRef.current && !target)) ||
        settlingToTarget ||
        stillDragging ||
        springSettling;

      if (shouldLoop) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const wake = () => {
      if (!rafId && isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(animate);
      }
    };
    wakeRef.current = wake;

    const onResize = () => {
      if (canvasRef.current) {
        widthRef.current = canvasRef.current.offsetWidth || 400;
        drawFrame();
      }
    };

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(canvas);
    widthRef.current = canvas.offsetWidth || 400;

    const intersection = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) {
          wake();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '120px' }
    );
    intersection.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        wake();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    try {
      const initialSize = Math.max(1, Math.round((widthRef.current || 400) * dprScale));
      globe = createGlobe(canvas, {
        ...config,
        devicePixelRatio: dprScale,
        width: initialSize,
        height: initialSize,
      });
      drawFrame();
      canvas.style.opacity = '1';
      wake();
    } catch {
      // Fallback safely in headless/no-WebGL environments
    }

    return () => {
      wakeRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      globe?.destroy();
    };
  }, [rs, config]);

  return (
    <div
      className={cn(
        'absolute inset-0 mx-auto aspect-square w-full max-w-[600px]',
        className
      )}
    >
      <canvas
        aria-label={ariaLabel}
        className={cn(
          'size-full cursor-grab opacity-0 transition-opacity duration-500 [contain:layout_paint_size]'
        )}
        ref={canvasRef}
        onPointerDown={(e) => {
          pointerInteracting.current = e.clientX;
          updatePointerInteraction(e.clientX);
        }}
        onPointerUp={() => updatePointerInteraction(null)}
        onPointerOut={() => updatePointerInteraction(null)}
        onMouseMove={(e) => updateMovement(e.clientX)}
        onTouchMove={(e) =>
          e.touches[0] && updateMovement(e.touches[0].clientX)
        }
      />
    </div>
  );
}
