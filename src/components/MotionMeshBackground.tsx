import React from 'react';
import { motion } from 'motion/react';
import { useIsDesktopMotion } from '../lib/useMotionTier';

export function MotionMeshBackground({ className = '' }: { className?: string }) {
  const isDesktop = useIsDesktopMotion();

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#07080A] ${className}`}
    >
      {/* 1. Deep Radial Ambient Glow Orbs */}
      <motion.div
        animate={
          isDesktop
            ? {
                x: [0, 60, -40, 0],
                y: [0, -50, 40, 0],
                scale: [1, 1.15, 0.95, 1],
              }
            : undefined
        }
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-[20%] left-[15%] h-[600px] w-[600px] rounded-full opacity-[0.15] blur-[120px]"
        style={{
          background: 'radial-gradient(circle, rgba(125,233,23,0.85) 0%, rgba(125,233,23,0.15) 55%, transparent 80%)',
        }}
      />

      <motion.div
        animate={
          isDesktop
            ? {
                x: [0, -70, 50, 0],
                y: [0, 60, -30, 0],
                scale: [1, 1.1, 0.9, 1],
              }
            : undefined
        }
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute top-[35%] right-[10%] h-[650px] w-[650px] rounded-full opacity-[0.12] blur-[140px]"
        style={{
          background: 'radial-gradient(circle, rgba(56,189,248,0.8) 0%, rgba(56,189,248,0.12) 50%, transparent 78%)',
        }}
      />

      <motion.div
        animate={
          isDesktop
            ? {
                x: [0, 50, -60, 0],
                y: [0, 40, -50, 0],
              }
            : undefined
        }
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        className="absolute -bottom-[15%] left-[30%] h-[700px] w-[700px] rounded-full opacity-[0.09] blur-[160px]"
        style={{
          background: 'radial-gradient(circle, rgba(192,132,252,0.75) 0%, rgba(192,132,252,0.1) 50%, transparent 75%)',
        }}
      />

      {/* 2. Precision Animated Grid Lines */}
      <div
        className="absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)
          `,
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse 80% 70% at 50% 30%, #000 35%, transparent 90%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 30%, #000 35%, transparent 90%)',
        }}
      />

      {/* 3. Floating Geometric Motion Particles */}
      {isDesktop && (
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <motion.div
            animate={{
              y: [-20, 20, -20],
              rotate: [0, 180, 360],
            }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-[22%] left-[12%] h-2 w-2 rounded-full bg-[#7DE917] shadow-[0_0_12px_#7DE917]"
          />
          <motion.div
            animate={{
              y: [25, -25, 25],
              rotate: [360, 180, 0],
            }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
            className="absolute top-[58%] right-[15%] h-3 w-3 rounded-full bg-[#38BDF8] shadow-[0_0_12px_#38BDF8]"
          />
          <motion.div
            animate={{
              x: [-15, 15, -15],
              y: [-15, 15, -15],
            }}
            transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
            className="absolute bottom-[25%] left-[25%] h-2.5 w-2.5 rounded-full bg-[#C084FC] shadow-[0_0_12px_#C084FC]"
          />
        </div>
      )}
    </div>
  );
}
