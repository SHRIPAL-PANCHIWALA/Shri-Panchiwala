import React, { useState } from 'react';
import { ArrowUpRight, Check, Folder } from 'lucide-react';
import { motion } from 'motion/react';
import { ASSETS, DEFAULT_CLIENT_SITE_SETTINGS } from '../data/portfolioData';
import type { SiteSettingsRecord } from '../db/repository';
import { MOBILE_SAFE_VIEWPORT } from '../lib/useMotionTier';
import { ResponsiveImage } from './ResponsiveImage';

interface FooterProps {
  settings?: SiteSettingsRecord;
  onOpenContact: () => void;
  onNavigate: (id: string) => void;
  onOpenProjects: () => void;
  onOpenServices: () => void;
  onOpenAbout: () => void;
  onOpenBlog: () => void;
  onOpenUtility: (title: string) => void;
}

export function Footer({
  settings = DEFAULT_CLIENT_SITE_SETTINGS,
  onOpenContact,
  onNavigate,
  onOpenProjects,
  onOpenServices,
  onOpenAbout,
  onOpenBlog,
  onOpenUtility,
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
    { name: 'Dribbble', url: settings.dribbbleUrl },
    { name: 'Behance', url: settings.behanceUrl },
    { name: 'LinkedIn', url: settings.linkedinUrl },
  ];

  return (
    <footer className="bg-[#08090B] border-t border-white/[0.08] text-white pt-16 sm:pt-24 pb-10 overflow-x-clip">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* Top Footer CTA */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 border-b border-white/[0.08] pb-14 sm:pb-16"
        >
          <div>
            <h2 className="font-display text-3xl sm:text-[46px] font-medium tracking-[-0.028em] text-white leading-[1.12]">
              <motion.span
                whileHover={{ rotate: [0, -12, 12, 0] }}
                transition={{ duration: 0.5 }}
                className="mr-3 inline-block cursor-default"
                aria-hidden="true"
              >
                ✌️
              </motion.span>
              Let&apos;s work together<span className="text-[#FF7A1A]">!</span>
            </h2>
            <button
              type="button"
              onClick={handleCopyEmail}
              title="Click to copy email address"
              className="mt-4 inline-flex flex-wrap items-center gap-3 text-left font-display text-lg sm:text-[22px] font-medium tracking-tight text-white underline decoration-white/35 underline-offset-[6px] transition-colors hover:text-[#FF7A1A] hover:decoration-[#FF7A1A] cursor-pointer"
            >
              <span>{settings.email}</span>
              {copiedEmail && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FF7A1A]/15 px-3 py-1 text-xs font-medium text-[#FF7A1A] no-underline">
                  <Check className="h-3.5 w-3.5" />
                  Copied
                </span>
              )}
            </button>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenContact}
            className="inline-flex w-fit items-center gap-3 rounded-full border border-white/10 bg-[#14161B] py-1.5 pl-6 pr-1.5 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition-colors hover:border-[#FF7A1A]/50 cursor-pointer"
          >
            <span>Let&apos;s talk</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FF7A1A] text-[#0B0C0F]">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </motion.button>
        </motion.div>

        {/* Middle Footer Columns matching Screenshot 2 */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 py-14 sm:py-16"
        >
          {/* Left Bio & Contact Column with Avatar */}
          <div className="lg:col-span-5 lg:pr-8">
            <div className="relative w-fit">
              <ResponsiveImage
                src={ASSETS.johnPortrait}
                alt={`${settings.fullName} portrait`}
                width={48}
                height={48}
                sizes="48px"
                className="h-12 w-12 rounded-full object-cover border border-white/20"
              />
              <span
                aria-hidden="true"
                className="absolute -right-0.5 bottom-0 h-3.5 w-3.5 rounded-full border-2 border-[#08090B] bg-[#22C55E]"
              />
            </div>

            <h3 className="mt-4 font-display text-lg font-bold text-white">More about me</h3>
            <p className="mt-2.5 max-w-[360px] text-sm leading-[1.7] text-white/60">
              Independent product designer and Ux Research specialist crafting clean
              interfaces, scalable component systems, and digital toolkits from India.
            </p>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div>
                <div className="text-xs font-medium text-white/50">Visit my studio</div>
                <div className="mt-1.5 font-medium text-white/90 leading-relaxed">
                  {settings.location}
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-white/50">Give me a call</div>
                <a
                  href={`tel:${settings.phone}`}
                  className="mt-1.5 inline-block font-medium text-white/90 transition-colors hover:text-[#FF7A1A] tabular-nums"
                >
                  {settings.phone}
                </a>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-6">
              {socialItems.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-white underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#FF7A1A] hover:decoration-[#FF7A1A]"
                >
                  {social.name}
                </a>
              ))}
            </div>
          </div>

          {/* Vertical Divider matching Screenshot 2 */}
          <div className="hidden lg:flex lg:col-span-1 justify-center">
            <div className="h-full w-px bg-white/10" />
          </div>

          {/* Main pages 2-column & Utility pages */}
          <div className="lg:col-span-4">
            <h3 className="font-display text-base font-medium text-white/50">Main pages</h3>
            <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-3.5 text-sm text-white/85">
              <button
                type="button"
                onClick={() => onNavigate('top')}
                className="text-left hover:text-[#FF7A1A] transition-colors cursor-pointer"
              >
                Home
              </button>
              <button
                type="button"
                onClick={onOpenContact}
                className="text-left hover:text-[#FF7A1A] transition-colors cursor-pointer"
              >
                Contact
              </button>
              <button
                type="button"
                onClick={onOpenAbout}
                className="text-left hover:text-[#FF7A1A] transition-colors cursor-pointer"
              >
                About
              </button>
              <button
                type="button"
                onClick={onOpenProjects}
                className="text-left hover:text-[#FF7A1A] transition-colors cursor-pointer"
              >
                Portfolio
              </button>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="text-left hover:text-[#FF7A1A] transition-colors cursor-pointer"
              >
                Featured Work
              </button>
              <button
                type="button"
                onClick={onOpenServices}
                className="text-left hover:text-[#FF7A1A] transition-colors cursor-pointer"
              >
                Services
              </button>
              <button
                type="button"
                onClick={onOpenBlog}
                className="text-left hover:text-[#FF7A1A] transition-colors cursor-pointer"
              >
                Blog
              </button>
              <button
                type="button"
                onClick={() => onNavigate('testimonials')}
                className="text-left hover:text-[#FF7A1A] transition-colors cursor-pointer"
              >
                Testimonials
              </button>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-base font-medium text-white/50">Utility pages</h3>
            <div className="mt-5 flex flex-col gap-3.5 text-sm text-white/85">
              <button
                type="button"
                onClick={() => onOpenUtility('Design Style Guide')}
                className="text-left hover:text-[#FF7A1A] transition-colors cursor-pointer"
              >
                Style guide
              </button>
              <button
                type="button"
                onClick={() => onOpenUtility('Release Changelog')}
                className="text-left hover:text-[#FF7A1A] transition-colors cursor-pointer"
              >
                Changelog
              </button>
            </div>
          </div>
        </motion.div>

        {/* Copyright Bottom Bar matching Screenshot 2 */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/60">
          <button
            type="button"
            onClick={() => onNavigate('top')}
            className="inline-flex items-center gap-2.5 text-left font-display text-sm font-bold text-white hover:opacity-85 cursor-pointer"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#14161B] border border-white/10">
              <Folder className="h-3.5 w-3.5 fill-[#FF7A1A] text-[#FF7A1A]" />
            </span>
            <span>{settings.brandName}</span>
          </button>

          <div>
            Copyright © {new Date().getFullYear()} {settings.brandName} | {settings.roleTitle}
          </div>
        </div>
      </div>
    </footer>
  );
}
