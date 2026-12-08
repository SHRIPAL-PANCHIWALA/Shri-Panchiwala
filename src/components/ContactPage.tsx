import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import {
  DEFAULT_CLIENT_SITE_SETTINGS,
  SOCIAL_LINKS,
} from '../data/portfolioData';
import type { SiteSettingsRecord } from '../db/repository';
import { BreadcrumbNav } from './BreadcrumbNav';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';

interface ContactPageProps {
  initialService?: string;
  settings?: SiteSettingsRecord;
  onNavigateHome?: () => void;
}

const SERVICE_OPTIONS = [
  'Web design',
  'Graphic design',
  'Brand design',
  'App design',
  'HTML / CSS / Webflow',
  'Webflow development',
  'Custom development',
  'APIs and integrations',
  'Market research',
  'Brand evolution',
  'Competitors analysis',
  'AI consultation',
  '2D animation',
  '3D animation',
  'Motion graphics',
  'Explainer videos',
  'Visual storytelling',
  'Brand identity',
  'Content strategy',
  'Art direction',
  'Task coordination',
  'Resource allocation',
  'Timeline management',
  'Risk management',
];

const FAQ_ITEMS = [
  {
    question: 'Are you open for design collaborations?',
    answer:
      'Yes — I regularly partner with early-stage founders, internal product squads, and specialized Webflow engineers to ship flagship launches, design systems, and brand refreshes.',
  },
  {
    question: 'Are you open for new projects?',
    answer:
      'I currently have availability starting next month for 2–8 week product design sprints, marketing website overhauls, and advisory retainers.',
  },
  {
    question: 'How many years of experience do you have?',
    answer:
      'I have over 3 years of hands-on experience across SaaS product interfaces, fintech platforms, brand design, UX research, and Webflow builds based in Ahmedabad, India.',
  },
  {
    question: 'Are you currently looking for fulltime roles?',
    answer:
      'I focus primarily on independent studio partnerships and fractional product design engagements, though I am always happy to chat with teams building category-defining products.',
  },
];

function createChallengePair(): [number, number] {
  const a = Math.floor(Math.random() * 6) + 2;
  const b = Math.floor(Math.random() * 6) + 2;
  return [a, b];
}

export function ContactPage({
  initialService,
  settings = DEFAULT_CLIENT_SITE_SETTINGS,
  onNavigateHome,
}: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [service, setService] = useState(initialService || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [challengePair, setChallengePair] = useState<[number, number]>(() =>
    createChallengePair()
  );
  const [challengeInput, setChallengeInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [enquiryRefId, setEnquiryRefId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const isDesktopMotion = useIsDesktopMotion();

  useEffect(() => {
    if (initialService) {
      setService(initialService);
      setSubject((prev) => prev || `Enquiry regarding ${initialService}`);
    }
  }, [initialService]);

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(settings.email).catch(() => {});
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError(
        'Please complete your name, email address, subject, and project message.'
      );
      return;
    }
    if (!consentAccepted) {
      setError('Please confirm consent so your enquiry can be stored and answered.');
      return;
    }
    const parsedChallenge = Number(challengeInput.trim());
    const expected = challengePair[0] + challengePair[1];
    if (!Number.isFinite(parsedChallenge) || parsedChallenge !== expected) {
      setError(`Please solve the quick check: ${challengePair[0]} + ${challengePair[1]}.`);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          company: company.trim(),
          service: service.trim(),
          subject: subject.trim(),
          message: message.trim(),
          consentAccepted: true,
          websiteUrl,
          challengeExpected: expected,
          challengeAnswer: parsedChallenge,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        enquiryId?: number;
      };
      if (!response.ok) {
        setError(payload.error || 'Could not submit your enquiry. Please try again.');
        return;
      }
      setEnquiryRefId(payload.enquiryId ?? null);
      setSubmitted(true);
    } catch {
      setError('Network error while submitting your enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setPhone('');
    setCompany('');
    setSubject('');
    setMessage('');
    setConsentAccepted(false);
    setChallengePair(createChallengePair());
    setChallengeInput('');
    setEnquiryRefId(null);
    setSubmitted(false);
  };

  const socialButtons = [
    {
      name: 'Dribbble',
      url: settings.dribbbleUrl || SOCIAL_LINKS[0].url,
      icon: (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 3.8c3.2 4.1 5.6 9.1 6.7 16.4" />
          <path d="M3.2 10.6c5.4.2 10.6-.8 15.8-3.6" />
          <path d="M5.4 18.2c3.8-4.2 8.7-6.1 15.4-5.4" />
        </svg>
      ),
    },
    {
      name: 'Behance',
      url: settings.behanceUrl || SOCIAL_LINKS[1].url,
      icon: (
        <span className="font-display text-[11px] font-bold tracking-tight" aria-hidden="true">
          Bē
        </span>
      ),
    },
    {
      name: 'LinkedIn',
      url: settings.linkedinUrl || SOCIAL_LINKS[2].url,
      icon: (
        <span className="font-display text-[11px] font-bold" aria-hidden="true">
          in
        </span>
      ),
    },
  ];

  return (
    <div className="pt-12 sm:pt-16 pb-20 sm:pb-28 overflow-x-clip bg-[#0B0C0F]">
      <div className="mx-auto max-w-[960px] px-5 sm:px-8">
        <BreadcrumbNav
          centered
          items={[
            { label: 'Home', onClick: onNavigateHome },
            { label: 'Contact' },
          ]}
        />

        {/* Centered Hero Heading */}
        <div className="text-center">
          <h1 className="font-display text-[44px] sm:text-[58px] lg:text-[64px] font-medium leading-[1.08] tracking-[-0.035em] text-white">
            Contact me{' '}
            <motion.span
              className="inline-block origin-bottom"
              animate={isDesktopMotion ? { rotate: [0, -10, 12, -4, 0] } : undefined}
              transition={{ duration: 1.4, delay: 0.35, ease: 'easeInOut' }}
              whileHover={isDesktopMotion ? { rotate: [0, -12, 14, 0], scale: 1.1 } : undefined}
              aria-hidden="true"
            >
              👍🏼
            </motion.span>
          </h1>
          <p className="mx-auto mt-4 max-w-[440px] text-[15px] sm:text-base leading-[1.68] text-[#9CA2AF]">
            Have a new product idea, redesign, or Webflow launch in mind? Send a quick
            note and I&apos;ll reply within one business day.
          </p>
        </div>

        {/* Main 2-Column Contact Form & Info Grid */}
        <div className="mt-12 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Floating Obsidian Contact Card */}
          <div className="lg:col-span-8 rounded-[28px] border border-white/[0.08] bg-[#14161B] p-7 sm:p-10 shadow-[0_24px_65px_rgba(0,0,0,0.5)]">
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="py-12 text-center"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#FF7A1A]/40 bg-[#FF7A1A]/15 text-[#FF7A1A]">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h2 className="mt-5 font-display text-2xl font-medium tracking-tight text-white">
                    Message received, {name}!
                  </h2>
                  {enquiryRefId && (
                    <div className="mt-2 inline-block rounded-full border border-white/[0.1] bg-[#1B1E25] px-3 py-1 text-xs font-semibold text-[#FF7A1A] tabular-nums">
                      Reference #INQ-{enquiryRefId}
                    </div>
                  )}
                  <p className="mx-auto mt-2.5 max-w-[390px] text-sm leading-relaxed text-[#9CA2AF]">
                    Thank you for reaching out{company ? ` from ${company}` : ''}. I&apos;ve
                    logged your inquiry for{' '}
                    <span className="font-semibold text-white">
                      {service || 'Design Collaboration'}
                    </span>{' '}
                    and will follow up at{' '}
                    <span className="font-semibold text-white">{email}</span>.
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#FF7A1A] px-6 py-2.5 text-sm font-semibold text-[#0B0C0F] transition-colors hover:bg-[#FF8C38] cursor-pointer"
                  >
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="space-y-5"
                >
                  {/* Honeypot field invisible to users */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-website-url">Website</label>
                    <input
                      id="contact-website-url"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-white/85 mb-2"
                      >
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full rounded-full border border-white/[0.1] bg-[#1B1E25] px-5 py-3 text-sm text-white placeholder:text-white/35 outline-none transition-all focus:border-[#FF7A1A] focus:ring-2 focus:ring-[#FF7A1A]/20"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-medium text-white/85 mb-2"
                      >
                        Email address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="example@youremail.com"
                        className="w-full rounded-full border border-white/[0.1] bg-[#1B1E25] px-5 py-3 text-sm text-white placeholder:text-white/35 outline-none transition-all focus:border-[#FF7A1A] focus:ring-2 focus:ring-[#FF7A1A]/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-sm font-medium text-white/85 mb-2"
                      >
                        Phone number
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-full border border-white/[0.1] bg-[#1B1E25] px-5 py-3 text-sm text-white placeholder:text-white/35 outline-none transition-all focus:border-[#FF7A1A] focus:ring-2 focus:ring-[#FF7A1A]/20"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-company"
                        className="block text-sm font-medium text-white/85 mb-2"
                      >
                        Company
                      </label>
                      <input
                        id="contact-company"
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="ex. Studio or Startup"
                        className="w-full rounded-full border border-white/[0.1] bg-[#1B1E25] px-5 py-3 text-sm text-white placeholder:text-white/35 outline-none transition-all focus:border-[#FF7A1A] focus:ring-2 focus:ring-[#FF7A1A]/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-service"
                        className="block text-sm font-medium text-white/85 mb-2"
                      >
                        Select service
                      </label>
                      <div className="relative">
                        <select
                          id="contact-service"
                          value={service}
                          onChange={(e) => setService(e.target.value)}
                          className={`w-full appearance-none rounded-full border border-white/[0.1] bg-[#1B1E25] px-5 py-3 pr-11 text-sm outline-none transition-all focus:border-[#FF7A1A] focus:ring-2 focus:ring-[#FF7A1A]/20 cursor-pointer ${
                            service ? 'text-white' : 'text-white/40'
                          }`}
                        >
                          <option value="" className="bg-[#14161B] text-white/60">
                            ex. Graphic design
                          </option>
                          {service && !SERVICE_OPTIONS.includes(service) && (
                            <option value={service} className="bg-[#14161B] text-white">
                              {service}
                            </option>
                          )}
                          {SERVICE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt} className="bg-[#14161B] text-white">
                              {opt}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-sm font-medium text-white/85 mb-2"
                      >
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Product redesign or sprint enquiry"
                        className="w-full rounded-full border border-white/[0.1] bg-[#1B1E25] px-5 py-3 text-sm text-white placeholder:text-white/35 outline-none transition-all focus:border-[#FF7A1A] focus:ring-2 focus:ring-[#FF7A1A]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-white/85 mb-2"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      minLength={10}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell me about your product goals, timeline, and scope..."
                      className="w-full rounded-[22px] border border-white/[0.1] bg-[#1B1E25] px-5 py-4 text-sm text-white placeholder:text-white/35 outline-none transition-all focus:border-[#FF7A1A] focus:ring-2 focus:ring-[#FF7A1A]/20"
                    />
                  </div>

                  {/* Verification & Consent */}
                  <div className="rounded-2xl border border-white/[0.08] bg-[#1B1E25] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label
                        htmlFor="contact-challenge"
                        className="inline-flex items-center gap-2 text-xs font-semibold text-white"
                      >
                        <ShieldCheck className="h-4 w-4 text-[#FF7A1A]" />
                        <span>
                          Quick verification: What is {challengePair[0]} +{' '}
                          {challengePair[1]}?
                        </span>
                      </label>
                      <input
                        id="contact-challenge"
                        type="number"
                        inputMode="numeric"
                        required
                        value={challengeInput}
                        onChange={(e) => setChallengeInput(e.target.value)}
                        placeholder="Answer"
                        className="w-24 rounded-full border border-white/[0.12] bg-[#14161B] px-3.5 py-1.5 text-center text-xs font-semibold text-white outline-none focus:border-[#FF7A1A]"
                      />
                    </div>

                    <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#9CA2AF] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={consentAccepted}
                        onChange={(e) => setConsentAccepted(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-white/25 accent-[#FF7A1A]"
                      />
                      <span>
                        I consent to {settings.brandName} storing my enquiry securely so{' '}
                        {settings.fullName} can respond to my request.
                      </span>
                    </label>
                  </div>

                  {error && (
                    <p className="text-xs font-medium text-rose-400">{error}</p>
                  )}

                  <div className="pt-1">
                    <motion.button
                      type="submit"
                      disabled={submitting}
                      whileHover={isDesktopMotion && !submitting ? { scale: 1.02 } : undefined}
                      whileTap={{ scale: submitting ? 1 : 0.98 }}
                      className="inline-flex items-center gap-3 rounded-full bg-[#FF7A1A] py-1.5 pl-6 pr-1.5 text-sm font-semibold text-[#0B0C0F] shadow-[0_12px_32px_rgba(255,122,26,0.3)] transition-colors hover:bg-[#FF8C38] disabled:opacity-60 cursor-pointer"
                    >
                      <span>{submitting ? 'Sending...' : 'Send message'}</span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B0C0F] text-[#FF7A1A]">
                        {submitting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </span>
                    </motion.button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          {/* Right Contact Details Sidebar */}
          <aside className="lg:col-span-4 space-y-6 pt-2">
            <div>
              <div className="text-xs font-medium text-white/45">Follow me on</div>
              <div className="mt-3 flex items-center gap-2.5">
                {socialButtons.map((btn) => (
                  <motion.a
                    key={btn.name}
                    href={btn.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={isDesktopMotion ? { y: -3, scale: 1.06 } : undefined}
                    whileTap={{ scale: 0.95 }}
                    aria-label={btn.name}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] bg-[#14161B] text-white shadow-xs transition-colors hover:border-[#FF7A1A] hover:bg-[#FF7A1A] hover:text-[#0B0C0F]"
                  >
                    {btn.icon}
                  </motion.a>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-white/45">Send me a message</div>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="mt-1.5 inline-flex items-center gap-2 text-left text-sm sm:text-[15px] font-medium text-white hover:text-[#FF7A1A] transition-colors cursor-pointer"
              >
                <span>{settings.email}</span>
                {copiedEmail && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FF7A1A]/15 border border-[#FF7A1A]/40 px-2 py-0.5 text-[11px] font-semibold text-[#FF7A1A]">
                    <Check className="h-3 w-3" />
                    Copied
                  </span>
                )}
              </button>
            </div>

            <div>
              <div className="text-xs font-medium text-white/45">Give me a call</div>
              <a
                href={`tel:${settings.phone}`}
                className="mt-1.5 inline-block text-sm sm:text-[15px] font-medium text-white hover:text-[#FF7A1A] transition-colors tabular-nums"
              >
                {settings.phone}
              </a>
            </div>

            <div>
              <div className="text-xs font-medium text-white/45">Location</div>
              <div className="mt-1.5 text-sm sm:text-[15px] font-medium leading-relaxed text-white">
                {settings.location}
              </div>
            </div>
          </aside>
        </div>

        {/* FAQs Section */}
        <section aria-label="Frequently Asked Questions" className="mt-24 sm:mt-32">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOBILE_SAFE_VIEWPORT}
              transition={{ duration: 0.45 }}
              className="lg:col-span-4"
            >
              <h2 className="font-display text-4xl sm:text-[46px] font-medium tracking-[-0.03em] text-white">
                FAQs<span className="text-[#FF7A1A]">.</span>
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] leading-[1.68] text-[#9CA2AF]">
                Answers to common questions around collaborations, design sprints, and studio
                availability.
              </p>
            </motion.div>

            <div className="lg:col-span-8 space-y-4">
              {FAQ_ITEMS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <motion.div
                    key={faq.question}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={MOBILE_SAFE_VIEWPORT}
                    transition={{ duration: 0.4, delay: idx * 0.04 }}
                    className={`rounded-[20px] border bg-[#14161B] shadow-[0_12px_32px_rgba(0,0,0,0.4)] transition-colors ${
                      isOpen ? 'border-[#FF7A1A]/45' : 'border-white/[0.08] hover:border-white/[0.16]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
                    >
                      <span className="font-display text-[15px] sm:text-base font-medium text-white">
                        {faq.question}
                      </span>
                      <span
                        className={`shrink-0 text-[#FF7A1A] transition-transform duration-200 ${
                          isOpen ? 'rotate-45' : 'rotate-0'
                        }`}
                      >
                        <Plus className="h-5 w-5" />
                      </span>
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-6 pb-5 text-sm leading-[1.7] text-[#9CA2AF]">
                          {faq.answer}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
