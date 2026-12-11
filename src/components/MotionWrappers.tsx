import React, { useRef, useState } from 'react';
import { motion, HTMLMotionProps } from 'motion/react';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';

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
  yOffset = 24,
  className = '',
  ...props
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={MOBILE_SAFE_VIEWPORT}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
  activeScale?: number;
}

export function MagneticButton({
  children,
  className = '',
  activeScale = 1.03,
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
    const distanceX = (e.clientX - centerX) * 0.25;
    const distanceY = (e.clientY - centerY) * 0.25;
    setPosition({ x: distanceX, y: distanceY });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <motion.button
      ref={btnRef}
      type="button"
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: 'spring', stiffness: 250, damping: 20 }}
      whileHover={isDesktop && !disabled ? { scale: activeScale } : undefined}
      whileTap={!disabled ? { scale: 0.97 } : undefined}
      className={`relative cursor-pointer transition-colors duration-300 ${className}`}
      {...(props as any)}
    >
      {children}
    </motion.button>
  );
}

interface FuturisticCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
}

export function FuturisticCard({
  children,
  className = '',
  glowColor = 'rgba(125, 233, 23, 0.2)',
  ...props
}: FuturisticCardProps) {
  const isDesktop = useIsDesktopMotion();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={MOBILE_SAFE_VIEWPORT}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      whileHover={isDesktop ? { y: -6, scale: 1.01 } : undefined}
      className={`relative overflow-hidden rounded-[26px] border border-white/[0.08] bg-[#14161B] shadow-[0_16px_40px_rgba(0,0,0,0.5)] transition-colors duration-500 hover:border-[#7DE917]/50 ${className}`}
      {...props}
    >
      {/* Interactive mouse radial spotlight */}
      {isDesktop && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px transition-opacity duration-300"
          style={{
            opacity: isHovered ? 1 : 0,
            background: `radial-gradient(400px circle at ${mousePos.x}px ${mousePos.y}px, ${glowColor}, transparent 70%)`,
          }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
