import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BorderBeam } from './MotionWrappers';

interface DesignLoaderScreenProps {
  onComplete: () => void;
  brandName?: string;
  fullName?: string;
}

export function DesignLoaderScreen({
  onComplete,
  brandName = 'Shri Design',
  fullName = 'Shripal Panchiwala',
}: DesignLoaderScreenProps) {
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState(0);

  const stages = [
    'Initializing design system & tokens...',
    'Calibrating typography & motion curves...',
    'Mounting high-end creative workspace...',
    'Ready — Welcome.',
  ];

  useEffect(() => {
    // Check if user prefers reduced motion or already loaded once this session
    const alreadyLoaded = sessionStorage.getItem('shri_loader_seen') === 'true';
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (alreadyLoaded || prefersReduced) {
      onComplete();
      return;
    }

    let current = 0;
    let completeTimer: number | undefined;
    const interval = window.setInterval(() => {
      current += 34;
      if (current >= 100) {
        current = 100;
        setProgress(100);
        setStage(3);
        window.clearInterval(interval);
        completeTimer = window.setTimeout(() => {
          sessionStorage.setItem('shri_loader_seen', 'true');
          onComplete();
        }, 120);
      } else {
        setProgress(current);
        if (current > 65) setStage(2);
        else if (current > 30) setStage(1);
        else setStage(0);
      }
    }, 90);

    return () => {
      window.clearInterval(interval);
      if (completeTimer !== undefined) window.clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.985 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#0B0C0F] px-6 py-12 text-white selection:bg-[#7DE917] selection:text-black"
    >
      <div className="w-full max-w-[1100px] flex items-center justify-between text-xs font-mono uppercase tracking-[0.18em] text-white/50">
        <div>{brandName}</div>
        <div className="text-[#7DE917]">Interactive Experience</div>
        <div>{fullName}</div>
      </div>

      <div className="w-full max-w-[560px] mx-auto text-center space-y-8">
        <div className="relative overflow-hidden rounded-[32px] border border-white/[0.09] bg-[#14161B] p-8 sm:p-12 shadow-[0_30px_90px_rgba(0,0,0,0.7)]">
          <BorderBeam durationSec={6} />
          <div className="absolute -top-20 -right-20 h-48 w-48 rounded-full bg-[#7DE917]/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-[#38BDF8]/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#7DE917]/35 bg-[#14260A] px-4 py-1.5 text-xs font-semibold tracking-wider text-[#7DE917] uppercase">
              <span className="h-2 w-2 rounded-full bg-[#7DE917] animate-ping" />
              <span>Changers Studio Aesthetic</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-tight text-white">
              {brandName}
            </h1>

            <p className="text-sm sm:text-base text-[#9CA2AF] min-h-[28px]">
              {stages[stage]}
            </p>

            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-xs font-mono text-white/60">
                <span>SYSTEM BOOT</span>
                <span className="text-[#7DE917] font-semibold">{progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#7DE917] to-[#38BDF8] rounded-full"
                  initial={{ width: '0%' }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                />
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            sessionStorage.setItem('shri_loader_seen', 'true');
            onComplete();
          }}
          className="inline-flex items-center justify-center rounded-full border border-white/[0.12] bg-[#1B1E25] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white/70 hover:border-[#7DE917] hover:text-white transition-colors cursor-pointer"
        >
          Skip Intro Loader &rarr;
        </button>
      </div>

      <div className="w-full max-w-[1100px] flex items-center justify-between text-xs text-white/40">
        <span>Product Design &amp; UX Systems</span>
        <span>Ahmedabad &amp; Remote</span>
      </div>
    </motion.div>
  );
}
