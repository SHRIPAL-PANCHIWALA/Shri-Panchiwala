import React, { useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react';
import { motion } from 'motion/react';
import {
  DEFAULT_CLIENT_SITE_SETTINGS,
  DEFAULT_EXTENDED_SITE_CONTENT,
  ExtendedSiteContent,
  safeExternalUrl,
} from '../data/portfolioData';
import type { SiteSettingsRecord } from '../db/repository';
import { MOBILE_SAFE_VIEWPORT } from '../lib/useMotionTier';
import { BorderBeam, MagneticAnchor } from './MotionWrappers';
import { toOptimizedAssetSrc } from './ResponsiveImage';

interface FooterProps {
  settings?: SiteSettingsRecord;
  siteContent?: ExtendedSiteContent;
  onOpenContact: () => void;
  onNavigate: (id: string) => void;
  onOpenProjects: () => void;
  onOpenServices: () => void;
  onOpenAbout: () => void;
  onOpenBlog: () => void;
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
  onOpenConsentSettings?: () => void;
  onOpenAdmin?: () => void;
  onOpenGeo?: () => void;
}

export function Footer({
  settings = DEFAULT_CLIENT_SITE_SETTINGS,
  siteContent = DEFAULT_EXTENDED_SITE_CONTENT,
  onOpenContact,
  onNavigate,
  onOpenProjects,
  onOpenServices,
  onOpenAbout,
  onOpenBlog,
  onOpenPrivacy,
  onOpenTerms,
  onOpenConsentSettings,
  onOpenAdmin,
  onOpenGeo,
}: FooterProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(settings.email).catch(() => {});
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const socialItems = [
    { name: 'Dribbble', handle: '@shri2', url: settings.dribbbleUrl },
    { name: 'Behance', handle: 'Portfolio Archive', url: settings.behanceUrl },
    { name: 'LinkedIn', handle: 'Connect', url: settings.linkedinUrl },
  ];

  const navigationIndex = [
    { num: '01', href: '/', label: 'Home', action: () => onNavigate('top') },
    { num: '02', href: '/about', label: 'About', action: onOpenAbout },
    { num: '03', href: '/work', label: 'Portfolio', action: onOpenProjects },
    {
      num: '04',
      href: '#projects',
      label: 'Featured Work',
      action: () => onNavigate('projects'),
    },
    { num: '05', href: '/services', label: 'Services', action: onOpenServices },
    { num: '06', href: '/blog', label: 'Blog', action: onOpenBlog },
    {
      num: '07',
      href: '#faq',
      label: 'Design FAQ',
      action: () => onNavigate('faq'),
    },
    { num: '08', href: '/contact', label: 'Contact', action: onOpenContact },
    ...(onOpenGeo
      ? [{ num: '09', href: '/geo', label: 'GEO Tracker', action: onOpenGeo }]
      : []),
  ];

  const logoSrc = toOptimizedAssetSrc(
    siteContent.logoUrl || '/assets/aistudio/logo_shri.webp'
  );

  return (
    <footer className="relative bg-[#07080A] border-t border-white/[0.08] text-white pt-14 sm:pt-20 pb-10 overflow-x-clip">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* 1. Architectural Top Invitation Stage */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#111318] p-7 sm:p-11 lg:p-12 shadow-[0_26px_70px_rgba(0,0,0,0.55)]"
        >
          <BorderBeam durationSec={11} />
          {/* Subtle atmospheric lime sheen at top-right corner */}
          <div
            aria-hidden="true"
            className="pointer-events-none -top-24 -right-24 absolute h-[280px] w-[280px] rounded-full opacity-[0.14] blur-3xl"
            style={{
              background: 'radial-gradient(circle, #7DE917 0%, transparent 70%)',
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <div className="lg:col-span-7">
              <p className="text-xs sm:text-[13px] font-medium text-[#9CA2AF] tracking-wide">
                {siteContent.footerServicesLine}
              </p>

              <h2
                id="footer-invite-heading"
                className="mt-4 max-w-[600px] text-balance font-display text-[34px] sm:text-[48px] lg:text-[56px] font-medium leading-[1.06] tracking-[-0.032em] text-white"
              >
                {siteContent.footerInviteTitle}
                <span className="text-[#7DE917]">.</span>
              </h2>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  title="Copy email address"
                  className="group inline-flex min-h-[44px] items-center gap-3 border-b border-white/25 pb-1.5 text-left font-display text-base sm:text-xl font-medium text-white transition-colors hover:border-[#7DE917] hover:text-[#7DE917] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7DE917] cursor-pointer"
                >
                  <span>{settings.email}</span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/55 transition-colors group-hover:text-[#7DE917]">
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#7DE917]" />
                        <span className="text-[#7DE917]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-5">
              <div className="text-left lg:text-right">
                <div className="text-xs font-medium text-white/45">
                  Collaborating across India from
                </div>
                <div className="mt-1 font-display text-sm sm:text-[15px] font-medium text-white/90">
                  {settings.location}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3.5">
                <a
                  href="/work"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenProjects();
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/[0.12] px-5 py-2.5 text-sm font-medium text-white/85 whitespace-nowrap shrink-0 transition-colors hover:border-white/35 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7DE917]"
                >
                  Explore work
                </a>

                <MagneticAnchor
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenContact();
                  }}
                  className="inline-flex min-h-[44px] items-center gap-3 rounded-full bg-[#7DE917] py-1.5 pl-5 pr-1.5 text-sm font-semibold text-[#0B0C0F] whitespace-nowrap shrink-0 shadow-[0_12px_30px_rgba(125,233,23,0.22)] transition-colors hover:bg-[#93F334] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7DE917]"
                >
                  <span>Start a project</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </MagneticAnchor>
              </div>
            </div>
          </div>
        </motion.div>

        {/* 2. Architectural Hairline Grid: Identity + Indexed Routes + Profiles */}
        <div className="mt-14 sm:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 sm:pb-14">
          {/* Practice Identity */}
          <div className="lg:col-span-5 lg:pr-6">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('top');
              }}
              aria-label={`${settings.brandName} home`}
              className="inline-flex items-center rounded-xl p-0.5 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7DE917]"
            >
              <img
                src={logoSrc}
                alt=""
                width={512}
                height={475}
                loading="lazy"
                decoding="async"
                className="h-9 w-auto object-contain"
              />
            </a>

            <h3 id="footer-identity-heading" className="mt-5 font-display text-base font-semibold text-white">
              {settings.fullName}
            </h3>
            <p className="mt-2 max-w-[360px] text-sm leading-[1.7] text-[#9CA2AF]">
              {siteContent.footerBio}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/55">
              <span>{settings.location}</span>
              <span aria-hidden="true">/</span>
              <a
                href={`mailto:${settings.email}`}
                className="text-white/80 transition-colors hover:text-[#7DE917]"
              >
                {settings.email}
              </a>
            </div>
          </div>

          {/* Editorial Indexed Navigation */}
          <nav
            aria-label="Footer navigation"
            className="lg:col-span-4 lg:border-l lg:border-white/[0.08] lg:pl-8"
          >
            <h3 id="footer-navigation-heading" className="font-display text-sm font-medium text-white/45">
              Navigation
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1">
              {navigationIndex.map((item) => (
                <a
                  key={item.num}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    item.action();
                  }}
                  className="group flex min-h-[40px] items-center gap-2.5 text-left text-sm text-white/80 transition-colors hover:text-[#7DE917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7DE917]"
                >
                  <span className="font-mono text-[11px] tabular-nums text-white/35 transition-colors group-hover:text-[#7DE917]">
                    {item.num}
                  </span>
                  <span className="whitespace-nowrap truncate transition-transform duration-150 group-hover:translate-x-0.5">
                    {item.label}
                  </span>
                </a>
              ))}
            </div>
          </nav>

          {/* Social Rows & Scroll to Top */}
          <div className="lg:col-span-3 lg:border-l lg:border-white/[0.08] lg:pl-8 flex flex-col justify-between gap-6">
            <div>
              <h3 id="footer-profiles-heading" className="font-display text-sm font-medium text-white/45">
                Profiles
              </h3>
              <div className="mt-3 divide-y divide-white/[0.08] border-b border-white/[0.08]">
                {socialItems.map((social) => (
                  <a
                    key={social.name}
                    href={safeExternalUrl(social.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-[44px] items-center justify-between py-2.5 text-sm font-medium text-white/85 transition-colors hover:text-[#7DE917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7DE917]"
                  >
                    <span>{social.name}</span>
                    <span className="inline-flex items-center gap-2 text-xs text-white/40 transition-colors group-hover:text-[#7DE917]">
                      <span>{social.handle}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('top');
              }}
              className="group inline-flex min-h-[40px] w-fit items-center gap-2 text-xs font-semibold text-white/60 transition-colors hover:text-[#7DE917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7DE917]"
            >
              <span>Back to top</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/[0.12] transition-colors group-hover:border-[#7DE917] group-hover:bg-[#7DE917] group-hover:text-[#0B0C0F]">
                <ArrowUp className="h-3.5 w-3.5" />
              </span>
            </a>
          </div>
        </div>

        {/* 3. Quiet Copyright Strip with Privacy, Terms, Recency <time> & discreet colophon entry */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-white/[0.08] pt-7 text-xs text-white/50">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              Copyright © {new Date().getFullYear()} {settings.fullName}
            </span>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <time dateTime="2026-12-12" className="text-white/45">
              Updated Dec 12, 2026
            </time>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span>{settings.roleTitle}</span>
            {onOpenPrivacy && (
              <a
                href="/privacy"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenPrivacy();
                }}
                className="text-white/55 transition-colors hover:text-[#7DE917]"
              >
                Privacy Policy
              </a>
            )}
            {onOpenTerms && (
              <a
                href="/terms"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenTerms();
                }}
                className="text-white/55 transition-colors hover:text-[#7DE917]"
              >
                Terms
              </a>
            )}
            {onOpenConsentSettings && (
              <button
                type="button"
                onClick={onOpenConsentSettings}
                className="text-white/55 transition-colors hover:text-[#7DE917] cursor-pointer"
              >
                Cookie Settings
              </button>
            )}
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                aria-label="Colophon and owner workspace"
                className="text-white/25 transition-colors hover:text-white/70 cursor-pointer"
              >
                Colophon
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
