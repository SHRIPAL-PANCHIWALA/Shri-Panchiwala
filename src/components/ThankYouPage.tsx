import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { DEFAULT_CLIENT_SITE_SETTINGS } from '../data/portfolioData';
import type { SiteSettingsRecord } from '../db/repository';
import {
  LeadSubmissionSummary,
  readPendingLeadSummary,
  trackThankYouKeyEvent,
} from '../lib/analytics';
import { BreadcrumbNav } from './BreadcrumbNav';
import {
  BorderBeam,
  MagneticAnchor,
  PortfolioBackdrop,
} from './MotionWrappers';
import SplitText from './SplitText';

interface ThankYouPageProps {
  settings?: SiteSettingsRecord;
  onNavigateHome: () => void;
  onOpenWork: () => void;
  onOpenServices: () => void;
  onOpenContact: () => void;
}

export function ThankYouPage({
  settings = DEFAULT_CLIENT_SITE_SETTINGS,
  onNavigateHome,
  onOpenWork,
  onOpenServices,
  onOpenContact,
}: ThankYouPageProps) {
  const [summary] = useState<LeadSubmissionSummary | null>(() =>
    readPendingLeadSummary()
  );

  useEffect(() => {
    trackThankYouKeyEvent(summary);
  }, [summary]);

  return (
    <section className="relative overflow-hidden pt-12 sm:pt-20 pb-24 bg-[#0B0C0F]">
      <PortfolioBackdrop variant="aurora" />
      <div className="relative z-10 mx-auto max-w-[760px] px-5 sm:px-8">
        <BreadcrumbNav
          centered
          items={[
            { label: 'Home', onClick: onNavigateHome },
            { label: 'Contact', onClick: onOpenContact },
            { label: 'Thank You' },
          ]}
        />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden mt-4 rounded-[28px] border border-white/[0.08] bg-[#14161B] p-8 sm:p-12 text-center shadow-[0_24px_65px_rgba(0,0,0,0.5)]"
        >
          <BorderBeam durationSec={10} />
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
            className="relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#7DE917]/40 bg-[#7DE917]/15 text-[#7DE917]"
          >
            <CheckCircle2 className="h-8 w-8" />
          </motion.div>

          <p className="relative z-10 mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#7DE917]">
            Enquiry Confirmed
          </p>

          <SplitText
            text={`Thank you${summary?.name ? `, ${summary.name}` : ''}!`}
            delay={60}
            duration={0.55}
            splitType="words"
            from={{ opacity: 0, y: 20 }}
            to={{ opacity: 1, y: 0 }}
            textAlign="center"
            tag="h1"
            trigger="load"
            className="relative z-10 mt-2 font-display text-3xl sm:text-[46px] font-medium leading-[1.1] tracking-[-0.03em] text-white"
          />

          {summary?.enquiryId && (
            <div className="relative z-10 mt-4 inline-block rounded-full border border-white/[0.1] bg-[#1B1E25] px-4 py-1 text-xs font-semibold text-[#7DE917] tabular-nums">
              Reference #INQ-{summary.enquiryId}
            </div>
          )}

          <p className="relative z-10 mx-auto mt-4 max-w-[490px] text-[15px] sm:text-base leading-[1.7] text-[#9CA2AF]">
            Your project brief
            {summary?.service ? (
              <>
                {' '}
                for <span className="font-semibold text-white">{summary.service}</span>
              </>
            ) : (
              ''
            )}{' '}
            has been safely received by {settings.fullName}. Expect a direct reply
            {summary?.email ? (
              <>
                {' '}
                at <span className="font-semibold text-white">{summary.email}</span>
              </>
            ) : (
              ''
            )}{' '}
            within one business day.
          </p>

          <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-4">
            <MagneticAnchor
              href="/work"
              onClick={(e) => {
                e.preventDefault();
                onOpenWork();
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#7DE917] py-2.5 pl-6 pr-3 text-sm font-semibold text-[#0B0C0F] shadow-[0_12px_30px_rgba(125,233,23,0.28)] transition-colors hover:bg-[#93F334]"
            >
              <span>Explore Selected Case Studies</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </MagneticAnchor>

            <MagneticAnchor
              href="/"
              strength={0.18}
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-[#1B1E25] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#7DE917]"
            >
              <ArrowLeft className="h-4 w-4 text-[#7DE917]" />
              <span>Return Home</span>
            </MagneticAnchor>
          </div>

          <div className="relative z-10 mt-10 border-t border-white/[0.08] pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-white/60">
            <a
              href="/services"
              onClick={(e) => {
                e.preventDefault();
                onOpenServices();
              }}
              className="hover:text-[#7DE917] transition-colors"
            >
              View Design Services
            </a>
            <span aria-hidden="true" className="text-white/20">·</span>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onOpenContact();
              }}
              className="hover:text-[#7DE917] transition-colors"
            >
              Submit Another Enquiry
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
