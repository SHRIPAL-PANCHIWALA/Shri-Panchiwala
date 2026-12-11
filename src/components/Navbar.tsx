import React, { useEffect, useRef, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { ArrowUpRight, ChevronDown, Lock, LogOut, ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SOCIAL_LINKS } from '../data/portfolioData';
import { OWNER_ADMIN_EMAIL, auth, googleAuthProvider } from '../lib/firebase';

interface NavbarProps {
  onOpenContact: () => void;
  onOpenServices: () => void;
  onOpenProjects: () => void;
  onOpenAbout: () => void;
  onOpenBlog: () => void;
  onOpenAdmin: () => void;
  onNavigate: (sectionId: string) => void;
}

export function Navbar({
  onOpenContact,
  onOpenServices,
  onOpenProjects,
  onOpenAbout,
  onOpenBlog,
  onOpenAdmin,
  onNavigate,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [pagesExpanded, setPagesExpanded] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(auth.currentUser);
  const [connectingOwner, setConnectingOwner] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const isOwnerConnected =
    currentUser?.email?.toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsub();
  }, []);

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

  const handleOwnerDirectConnect = async () => {
    setMenuOpen(false);
    if (isOwnerConnected) {
      onOpenAdmin();
      return;
    }

    setConnectingOwner(true);
    try {
      await signInWithPopup(auth, googleAuthProvider);
      onOpenAdmin();
    } catch {
      // Fall back cleanly to /admin where inline sign-in button and diagnostics are shown
      onOpenAdmin();
    } finally {
      setConnectingOwner(false);
    }
  };

  const handleOwnerSignOut = async () => {
    await signOut(auth).catch(() => {});
    setMenuOpen(false);
  };

  const pageLinks = [
    { label: 'Home', action: () => handleNavClick('top') },
    {
      label: 'About me',
      action: () => {
        setMenuOpen(false);
        onOpenAbout();
      },
    },
    {
      label: 'Work',
      action: () => {
        setMenuOpen(false);
        onOpenProjects();
      },
    },
    {
      label: 'Blog',
      action: () => {
        setMenuOpen(false);
        onOpenBlog();
      },
    },
  ];

  return (
    <header className="sticky top-4 z-40 px-4 sm:px-6">
      <div ref={wrapperRef} className="relative mx-auto max-w-[940px]">
        {/* Floating Frosted Obsidian Header Bar */}
        <div className="flex items-center justify-between rounded-[20px] border border-white/[0.09] bg-[#14161B]/90 px-4 py-2.5 shadow-[0_14px_38px_rgba(0,0,0,0.45)] backdrop-blur-md">
          <button
            type="button"
            onClick={() => handleNavClick('top')}
            aria-label="Go to home"
            className="flex items-center rounded-xl p-1 transition-opacity hover:opacity-90 shrink-0 cursor-pointer"
          >
            <img
              src="/assets/aistudio/image_59957de9.png"
              alt="Brand Logo"
              width={512}
              height={475}
              className="h-8 sm:h-9 w-auto object-contain"
            />
          </button>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={handleOwnerDirectConnect}
              disabled={connectingOwner}
              title={`Direct Owner Connect (${OWNER_ADMIN_EMAIL})`}
              className={`inline-flex h-9 items-center gap-2 rounded-[10px] border px-3 text-xs font-semibold transition-all cursor-pointer disabled:opacity-60 ${
                isOwnerConnected
                  ? 'border-[#7DE917]/40 bg-[#7DE917]/15 text-[#7DE917] hover:bg-[#7DE917]/25'
                  : 'border-white/[0.12] bg-[#1B1E25] text-white/85 hover:border-[#7DE917]/50 hover:text-white'
              }`}
            >
              {isOwnerConnected ? (
                <>
                  <span
                    className="h-2 w-2 rounded-full bg-[#7DE917] shadow-[0_0_8px_rgba(125,233,23,0.8)]"
                    aria-hidden="true"
                  />
                  <ShieldCheck className="h-3.5 w-3.5 text-[#7DE917]" />
                  <span>Owner CMS</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5 text-[#7DE917]" />
                  <span>{connectingOwner ? 'Connecting...' : 'Admin'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label="Toggle navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#7DE917] text-[#0B0C0F] shadow-[0_6px_18px_rgba(125,233,23,0.3)] transition-all hover:bg-[#93F334] hover:scale-[1.04] active:scale-[0.97] cursor-pointer"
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
        </div>

        {/* Floating Obsidian Dropdown Menu Panel */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Primary navigation"
              className="absolute right-0 top-[calc(100%+12px)] z-50 w-full max-w-[370px] origin-top-right rounded-[26px] border border-white/[0.1] bg-[#14161B] p-7 sm:p-8 text-white shadow-[0_32px_80px_rgba(0,0,0,0.6)]"
            >
              {/* Availability status & close icon */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-white">
                  <span
                    className="h-3.5 w-3.5 rounded-full bg-gradient-to-br from-[#6EE7B7] via-[#22C55E] to-[#15803D] shadow-[0_0_8px_rgba(34,197,94,0.45)]"
                    aria-hidden="true"
                  />
                  <span>Available for new projects</span>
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
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenContact();
                  }}
                  className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-white transition-colors hover:text-[#7DE917] cursor-pointer"
                >
                  <ArrowUpRight className="h-4 w-4 text-[#7DE917]" />
                  <span>Contact</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenServices();
                  }}
                  className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-white transition-colors hover:text-[#7DE917] cursor-pointer"
                >
                  <ArrowUpRight className="h-4 w-4 text-[#7DE917]" />
                  <span>Services</span>
                </button>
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
                      {pageLinks.map((link) => (
                        <button
                          key={link.label}
                          type="button"
                          onClick={link.action}
                          className="text-left text-[15px] font-medium text-white/80 transition-transform duration-150 hover:translate-x-1 hover:text-[#7DE917] cursor-pointer"
                        >
                          {link.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Direct Owner CMS Connect */}
              <div className="mt-6 rounded-2xl border border-white/[0.08] bg-[#1B1E25] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <ShieldCheck
                      className={`h-4 w-4 shrink-0 ${
                        isOwnerConnected ? 'text-[#7DE917]' : 'text-white/60'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {isOwnerConnected ? 'Owner CMS Connected' : 'Owner CMS Connect'}
                      </div>
                      <div className="text-[11px] text-white/50 truncate">
                        {OWNER_ADMIN_EMAIL}
                      </div>
                    </div>
                  </div>
                  {currentUser && (
                    <button
                      type="button"
                      onClick={handleOwnerSignOut}
                      title="Sign out"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 text-white/65 hover:border-rose-400/40 hover:text-rose-300 cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleOwnerDirectConnect}
                  disabled={connectingOwner}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#7DE917] py-2 px-3 text-xs font-semibold text-[#0B0C0F] transition-colors hover:bg-[#93F334] cursor-pointer disabled:opacity-60"
                >
                  <span>
                    {connectingOwner
                      ? 'Connecting Google Account...'
                      : isOwnerConnected
                      ? 'Open Admin Dashboard'
                      : 'Connect Owner CMS'}
                  </span>
                </button>
              </div>

              {/* Follow me links */}
              <div className="mt-5 border-t border-white/[0.1] pt-5">
                <div className="text-xs font-medium text-white/50">Follow me:</div>
                <div className="mt-3 flex flex-wrap items-center gap-4">
                  {SOCIAL_LINKS.map((social) => (
                    <a
                      key={social.name}
                      href={social.url}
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
