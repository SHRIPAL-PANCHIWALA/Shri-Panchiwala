import React from 'react';
import { ArrowLeft, ArrowUpRight, Compass } from 'lucide-react';
import { motion } from 'motion/react';
import {
  BorderBeam,
  MagneticAnchor,
  PortfolioBackdrop,
} from './MotionWrappers';
import SplitText from './SplitText';

interface NotFoundPageProps {
  onNavigateHome: () => void;
  onOpenWork: () => void;
  onOpenServices: () => void;
  onOpenBlog: () => void;
  onOpenContact: () => void;
}

export function NotFoundPage({
  onNavigateHome,
  onOpenWork,
  onOpenServices,
  onOpenBlog,
  onOpenContact,
}: NotFoundPageProps) {
  return (
    <section className="relative overflow-hidden pt-14 sm:pt-24 pb-24 bg-[#0B0C0F]">
      <PortfolioBackdrop variant="aurora" />
      <div className="relative z-10 mx-auto max-w-[760px] px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#14161B] p-8 sm:p-12 text-center shadow-[0_24px_65px_rgba(0,0,0,0.5)]"
        >
          <BorderBeam durationSec={10} />
          <motion.div
            whileHover={{ rotate: 45, scale: 1.08 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
            className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#7DE917]/35 bg-[#7DE917]/15 text-[#7DE917]"
          >
            <Compass className="h-7 w-7" />
          </motion.div>

          <p className="relative z-10 mt-6 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#7DE917]">
            404 · Page Not Found
          </p>

          <SplitText
            text="This page isn't available."
            delay={60}
            duration={0.55}
            splitType="words"
            from={{ opacity: 0, y: 20 }}
            to={{ opacity: 1, y: 0 }}
            textAlign="center"
            tag="h1"
            trigger="load"
            accentColor="#7DE917"
            className="relative z-10 mt-3 font-display text-3xl sm:text-[46px] font-medium leading-[1.1] tracking-[-0.03em] text-white"
          />

          <p className="relative z-10 mx-auto mt-4 max-w-[460px] text-[15px] sm:text-base leading-[1.7] text-[#9CA2AF]">
            The link you followed may be outdated or mistyped. You can head back to the portfolio homepage or jump directly to case studies, design services, or contact.
          </p>

          <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-4">
            <MagneticAnchor
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#7DE917] px-6 py-3 text-sm font-semibold text-[#0B0C0F] shadow-[0_12px_30px_rgba(125,233,23,0.28)] transition-colors hover:bg-[#93F334]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Portfolio Home</span>
            </MagneticAnchor>

            <MagneticAnchor
              href="/work"
              strength={0.18}
              onClick={(e) => {
                e.preventDefault();
                onOpenWork();
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-[#1B1E25] px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-[#7DE917]"
            >
              <span>Browse Case Studies</span>
              <ArrowUpRight className="h-4 w-4 text-[#7DE917]" />
            </MagneticAnchor>
          </div>

          <nav
            aria-label="Helpful portfolio links"
            className="relative z-10 mt-10 border-t border-white/[0.08] pt-6 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-white/65"
          >
            <a
              href="/services"
              onClick={(e) => {
                e.preventDefault();
                onOpenServices();
              }}
              className="hover:text-[#7DE917] transition-colors"
            >
              Product &amp; UX Services
            </a>
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                onOpenBlog();
              }}
              className="hover:text-[#7DE917] transition-colors"
            >
              Read Design Blog
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onOpenContact();
              }}
              className="hover:text-[#7DE917] transition-colors"
            >
              Start a Project
            </a>
          </nav>
        </motion.div>
      </div>
    </section>
  );
}
