import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  DEFAULT_CLIENT_SITE_SETTINGS,
  DEFAULT_EXTENDED_SITE_CONTENT,
  ExtendedSiteContent,
  SOCIAL_LINKS,
  safeExternalUrl,
} from '../data/portfolioData';
import type { SiteSettingsRecord } from '../db/repository';
import { toOptimizedAssetSrc } from './ResponsiveImage';

interface NavbarProps {
  settings?: SiteSettingsRecord;
  siteContent?: ExtendedSiteContent;
  onOpenContact: () => void;
  onOpenServices: () => void;
  onOpenProjects: () => void;
  onOpenAbout: () => void;
  onOpenBlog: () => void;
  onNavigate: (sectionId: string) => void;
}

export function Navbar({
  settings = DEFAULT_CLIENT_SITE_SETTINGS,
  siteContent = DEFAULT_EXTENDED_SITE_CONTENT,
  onOpenContact,
  onOpenServices,
  onOpenProjects,
  onOpenAbout,
  onOpenBlog,
  onNavigate,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [pagesExpanded, setPagesExpanded] = useState(true);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleNavClick = (id: string) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  const primaryLinks = [
    { href: '/', label: 'Home', action: () => handleNavClick('top') },
    {
      href: '/about',
      label: 'About',
      action: () => {
        setMenuOpen(false);
        onOpenAbout();
      },
    },
    {
      href: '/work',
      label: 'Work',
      action: () => {
        setMenuOpen(false);
        onOpenProjects();
      },
    },
    {
      href: '/services',
      label: 'Services',
      action: () => {
        setMenuOpen(false);
        onOpenServices();
      },
    },
    {
      href: '/blog',
      label: 'Blog',
      action: () => {
        setMenuOpen(false);
        onOpenBlog();
      },
    },
    {
      href: '/contact',
      label: 'Contact',
      action: () => {
        setMenuOpen(false);
        onOpenContact();
      },
    },
  ];

  const socialItems = [
    { name: 'Dribbble', url: settings.dribbbleUrl || SOCIAL_LINKS[0].url },
    { name: 'Behance', url: settings.behanceUrl || SOCIAL_LINKS[1].url },
    { name: 'LinkedIn', url: settings.linkedinUrl || SOCIAL_LINKS[2].url },
  ];

  const logoSrc = toOptimizedAssetSrc(
    siteContent.logoUrl || '/assets/aistudio/logo_shri.webp'
  );

  return (
    <header className="sticky top-4 z-40 px-4 sm:px-6">
      <div ref={wrapperRef} className="relative mx-auto max-w-[940px]">
        {/* Floating Frosted Obsidian Header Bar with persistent semantic nav */}
        <div className="flex items-center justify-between gap-4 rounded-[20px] border border-white/[0.09] bg-[#14161B]/90 px-4 py-2.5 shadow-[0_14px_38px_rgba(0,0,0,0.45)] backdrop-blur-md">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('top');
            }}
            aria-label={`${settings.brandName} home`}
            className="flex items-center rounded-xl p-1 transition-opacity hover:opacity-90 shrink-0 cursor-pointer"
          >
            <img
              src={logoSrc}
              alt=""
              width={512}
              height={475}
              loading="eager"
              decoding="async"
              className="h-8 sm:h-9 w-auto object-contain"
            />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-5"
          >
            {primaryLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  link.action();
                }}
                className="group relative text-sm font-medium whitespace-nowrap text-white/75 transition-colors hover:text-[#7DE917]"
              >
                <span>{link.label}</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-1 left-0 h-[1.5px] w-full origin-left scale-x-0 bg-[#7DE917] transition-transform duration-300 group-hover:scale-x-100"
                />
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#7DE917] text-[#0B0C0F] shadow-[0_6px_18px_rgba(125,233,23,0.3)] transition-all hover:bg-[#93F334] hover:scale-[1.04] active:scale-[0.97] cursor-pointer shrink-0"
          >
            {menuOpen ? (
              <X className="h-4 w-4" strokeWidth={2.5} />
            ) : (
              <span className="flex flex-col gap-[4.5px]" aria-hidden="true">
                <span className="h-[2px] w-4 rounded-full bg-[#0B0C0F]" />
                <span className="h-[2px] w-4 rounded-full bg-[#0B0C0F]" />
              </span>
            )}
          </button>
        </div>

        {/* Floating Obsidian Dropdown Menu Panel */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Extended navigation menu"
              className="absolute right-0 top-[calc(100%+12px)] z-50 w-full max-w-[370px] origin-top-right rounded-[26px] border border-white/[0.1] bg-[#14161B] p-7 sm:p-8 text-white shadow-[0_32px_80px_rgba(0,0,0,0.6)]"
            >
              {/* Availability status & close icon */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-white">
                  {siteContent.showAvailabilityDot && (
                    <span
                      className="h-3.5 w-3.5 rounded-full bg-gradient-to-br from-[#6EE7B7] via-[#22C55E] to-[#15803D] shadow-[0_0_8px_rgba(34,197,94,0.45)]"
                      aria-hidden="true"
                    />
                  )}
                  <span>{siteContent.availabilityText}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Quick action links */}
              <div className="mt-6 flex items-center gap-6">
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    setMenuOpen(false);
                    onOpenContact();
                  }}
                  className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-white transition-colors hover:text-[#7DE917]"
                >
                  <ArrowUpRight className="h-4 w-4 text-[#7DE917]" />
                  <span>Contact</span>
                </a>
                <a
                  href="/services"
                  onClick={(e) => {
                    e.preventDefault();
                    setMenuOpen(false);
                    onOpenServices();
                  }}
                  className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-white transition-colors hover:text-[#7DE917]"
                >
                  <ArrowUpRight className="h-4 w-4 text-[#7DE917]" />
                  <span>Services</span>
                </a>
              </div>

              {/* Pages Accordion (CSS Grid 0fr -> 1fr) */}
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => setPagesExpanded((prev) => !prev)}
                  className="flex items-center gap-1.5 text-[15px] font-semibold text-white/95 hover:text-white cursor-pointer"
                >
                  <span>Pages</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${
                      pagesExpanded ? 'rotate-0' : '-rotate-90'
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                    pagesExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="mt-3.5 flex flex-col gap-3">
                      {primaryLinks.slice(0, 6).map((link) => (
                        <a
                          key={link.label}
                          href={link.href}
                          onClick={(e) => {
                            e.preventDefault();
                            link.action();
                          }}
                          className="text-left text-[15px] font-medium text-white/80 transition-transform duration-150 hover:translate-x-1 hover:text-[#7DE917]"
                        >
                          {link.label === 'About' ? 'About me' : link.label}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Follow me links */}
              <div className="mt-6 border-t border-white/[0.1] pt-5">
                <div className="text-xs font-medium text-white/50">Follow me:</div>
                <div className="mt-3 flex flex-wrap items-center gap-4">
                  {socialItems.map((social) => (
                    <a
                      key={social.name}
                      href={safeExternalUrl(social.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className="text-xs font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#7DE917] hover:decoration-[#7DE917]"
                    >
                      {social.name}
                    </a>
                  ))}
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
