import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Clock,
  Share2,
} from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  ASSETS,
  BLOG_POSTS,
  BlogPost,
  DEFAULT_CLIENT_SITE_SETTINGS,
  getEditorialImageAlt,
  safeExternalUrl,
} from '../data/portfolioData';
import type { SiteSettingsRecord } from '../db/repository';
import { BreadcrumbNav } from './BreadcrumbNav';
import { BorderBeam, PortfolioBackdrop } from './MotionWrappers';
import { ResponsiveImage } from './ResponsiveImage';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';

interface BlogDetailPageProps {
  post: BlogPost;
  posts?: BlogPost[];
  settings?: SiteSettingsRecord;
  onSelectPost: (post: BlogPost) => void;
  onBackToBlog: () => void;
  onNavigateHome?: () => void;
}

export function BlogDetailPage({
  post,
  posts = BLOG_POSTS,
  settings = DEFAULT_CLIENT_SITE_SETTINGS,
  onSelectPost,
  onBackToBlog,
  onNavigateHome,
}: BlogDetailPageProps) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterWebsiteUrl, setNewsletterWebsiteUrl] = useState('');
  const [newsletterOpenedAt] = useState<number>(() => Date.now());
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const isDesktopMotion = useIsDesktopMotion();

  const articleRef = useRef<HTMLElement | null>(null);
  const heroCoverRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: coverProgress } = useScroll({
    target: heroCoverRef,
    offset: ['start end', 'end start'],
  });
  const { scrollYProgress: articleProgress } = useScroll({
    target: articleRef,
    offset: ['start start', 'end end'],
  });
  const coverScale = useTransform(coverProgress, [0, 0.5, 1], [1.06, 1, 1.05]);
  const coverY = useTransform(coverProgress, [0, 1], [-12, 16]);

  const activePosts = posts.length > 0 ? posts : BLOG_POSTS;
  const relatedPosts = activePosts.filter((p) => p.id !== post.id).slice(0, 3);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    setNewsletterError(null);
    setNewsletterSubmitting(true);
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmed,
          websiteUrl: newsletterWebsiteUrl,
          formElapsedMs: Math.max(0, Date.now() - newsletterOpenedAt),
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setNewsletterError(data.error || 'Subscription failed.');
        return;
      }
      setNewsletterSubscribed(true);
      setNewsletterEmail('');
    } catch {
      setNewsletterError('Network error. Please try again.');
    } finally {
      setNewsletterSubmitting(false);
    }
  };

  const handleCopyArticleLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(`${window.location.origin}/blog/${encodeURIComponent(post.id)}`)
        .catch(() => {});
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <article ref={articleRef} className="relative pt-8 sm:pt-12 overflow-x-clip bg-[#0B0C0F]">
      {/* Subtle fixed reading progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: articleProgress }}
        className="fixed top-[69px] left-0 right-0 z-30 h-[2px] origin-left bg-gradient-to-r from-[#7DE917] to-[#38BDF8]"
      />
      <PortfolioBackdrop variant="aurora" />
      {/* 1. Article Hero & Wide Editorial Cover */}
      <div className="relative z-10 mx-auto max-w-[920px] px-5 sm:px-8">
        <BreadcrumbNav
          items={[
            { label: 'Home', onClick: onNavigateHome },
            { label: 'Blog', onClick: onBackToBlog },
            { label: post.title },
          ]}
        />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToBlog}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-white/70 transition-colors hover:text-[#7DE917] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#7DE917]" />
            <span>Back to blog</span>
          </button>

          <button
            type="button"
            onClick={handleCopyArticleLink}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#14161B] px-3.5 py-1.5 text-xs font-medium text-white/80 transition-colors hover:border-[#7DE917]/50 hover:text-white cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#7DE917]" />
                <span>Link copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-[#7DE917]" />
                <span>Share</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-6">
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-white/50">
            <span className="rounded-full border border-[#7DE917]/40 bg-[#7DE917]/15 px-3.5 py-1 text-[11px] font-semibold text-[#7DE917]">
              {post.category}
            </span>
            <span className="tabular-nums">{post.date}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {post.readTime}
            </span>
          </div>

          <h1 className="mt-4 max-w-[780px] font-display text-[36px] sm:text-[50px] lg:text-[56px] font-medium leading-[1.08] tracking-[-0.034em] text-white">
            {post.title}
          </h1>

          <p className="mt-4 max-w-[560px] text-[15px] sm:text-base leading-[1.68] text-[#9CA2AF]">
            {post.excerpt}
          </p>
        </div>

        {/* Full-Width Rounded Cover Photography */}
        <div
          ref={heroCoverRef}
          className="mt-8 sm:mt-10 h-[240px] sm:h-[390px] lg:h-[450px] overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#14161B] shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
        >
          <motion.div
            style={isDesktopMotion ? { scale: coverScale, y: coverY } : undefined}
            className="h-full w-full"
          >
            <ResponsiveImage
              priority
              src={post.image}
              alt={getEditorialImageAlt(post.image, post.title)}
              width={1200}
              height={896}
              sizes="(max-width: 640px) 92vw, 860px"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </motion.div>
        </div>
      </div>

      {/* 2. Centered Long-Form Editorial Prose Body */}
      <div className="mx-auto mt-14 sm:mt-16 max-w-[660px] px-5 sm:px-8">
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.45 }}
        >
          <h2 className="font-display text-2xl sm:text-[32px] font-medium leading-[1.2] tracking-[-0.022em] text-white">
            {post.leadHeading}
          </h2>
          <div className="mt-4 space-y-4 text-[15px] leading-[1.78] text-[#A1A6B3]">
            {post.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.45 }}
          className="mt-10"
        >
          <h3 className="font-display text-xl sm:text-[24px] font-medium leading-[1.26] tracking-[-0.018em] text-white">
            {post.speedHeading}
          </h3>
          <p className="mt-3.5 text-[15px] leading-[1.78] text-[#A1A6B3]">
            {post.speedIntro}
          </p>

          <ul className="mt-5 space-y-2.5 pl-4 text-[14.5px] leading-[1.7] text-white/80">
            {post.speedPoints.map((point, idx) => (
              <motion.li
                key={point}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={MOBILE_SAFE_VIEWPORT}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                className="flex items-start gap-3"
              >
                <span
                  aria-hidden="true"
                  className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#7DE917]"
                />
                <span>{point}</span>
              </motion.li>
            ))}
          </ul>

          <p className="mt-5 text-[15px] leading-[1.78] text-[#A1A6B3]">
            {post.speedOutro}
          </p>
        </motion.section>

        {/* Secondary Inline Photography */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="group my-10 h-[230px] sm:h-[320px] overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#14161B] shadow-[0_18px_48px_rgba(0,0,0,0.45)]"
        >
          <ResponsiveImage
            src={post.secondaryImage}
            alt={getEditorialImageAlt(post.secondaryImage, post.title)}
            width={1200}
            height={896}
            sizes="(max-width: 640px) 92vw, 660px"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.4 }}
          className="text-[15px] leading-[1.78] text-[#A1A6B3]"
        >
          {post.middleParagraph}
        </motion.p>

        <motion.section
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.45 }}
          className="mt-9"
        >
          <h3 className="font-display text-xl sm:text-[24px] font-medium leading-[1.26] tracking-[-0.018em] text-white">
            {post.featuresHeading}
          </h3>
          <p className="mt-3.5 text-[15px] leading-[1.78] text-[#A1A6B3]">
            {post.featuresParagraph}
          </p>
        </motion.section>

        {/* Elevated Blockquote Callout */}
        <motion.blockquote
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden my-10 rounded-[24px] border border-[#7DE917]/30 bg-[#14161B] px-7 py-10 sm:px-12 sm:py-12 text-center text-white shadow-[0_22px_55px_rgba(0,0,0,0.5)]"
        >
          <BorderBeam durationSec={11} />
          <p className="relative z-10 mx-auto max-w-[490px] font-display text-[17px] sm:text-[19px] font-normal leading-[1.58] tracking-[-0.01em] text-white/95">
            {post.pullQuote}
          </p>
        </motion.blockquote>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.4 }}
          className="text-[15px] leading-[1.78] text-[#A1A6B3]"
        >
          {post.quoteFollowup}
        </motion.p>

        {/* Wrap-up Section & Conclusion Bullets */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={MOBILE_SAFE_VIEWPORT}
          transition={{ duration: 0.45 }}
          className="mt-9"
        >
          <h3 className="font-display text-xl sm:text-[23px] font-medium leading-[1.28] tracking-[-0.016em] text-white">
            {post.wrapUpHeading}
          </h3>
          <p className="mt-3.5 text-[15px] leading-[1.78] text-[#A1A6B3]">
            {post.wrapUpParagraph}
          </p>

          <ul className="mt-5 space-y-2.5 pl-4 text-[14.5px] leading-[1.7] text-white/80">
            {post.takeaways.map((point, idx) => (
              <motion.li
                key={point}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={MOBILE_SAFE_VIEWPORT}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                className="flex items-start gap-3"
              >
                <span
                  aria-hidden="true"
                  className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#7DE917]"
                />
                <span>{point}</span>
              </motion.li>
            ))}
          </ul>
        </motion.section>
      </div>

      {/* 3. Two-Column Bottom Engagement Split */}
      <div className="mx-auto mt-16 sm:mt-20 max-w-[820px] px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Left Card: Obsidian Newsletter Signup */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOBILE_SAFE_VIEWPORT}
            transition={{ duration: 0.45 }}
            whileHover={isDesktopMotion ? { y: -4 } : undefined}
            className="relative overflow-hidden flex flex-col justify-between rounded-[26px] border border-white/[0.09] bg-[#14161B] p-7 sm:p-8 text-center text-white shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
          >
            <BorderBeam durationSec={10} />
            <div className="relative z-10">
              <motion.div
                animate={isDesktopMotion ? { y: [0, -3, 0] } : undefined}
                transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
                className="inline-block text-3xl"
                aria-hidden="true"
              >
                ✉️
              </motion.div>

              <h3 className="mt-3 font-display text-2xl sm:text-[26px] font-medium leading-[1.2] tracking-[-0.022em] text-white">
                Subscribe to our
                <br />
                newsletter
              </h3>
              <p className="mx-auto mt-2.5 max-w-[270px] text-xs leading-[1.65] text-[#9CA2AF]">
                Get bi-weekly UI breakdowns, Figma system templates, and design notes straight to your inbox.
              </p>
            </div>

            {newsletterSubscribed ? (
              <div className="mt-6 rounded-2xl border border-[#7DE917]/30 bg-[#1B1E25] p-4 text-xs text-white">
                <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-[#7DE917] text-[#0B0C0F]">
                  <Check className="h-4 w-4" />
                </div>
                <div className="mt-2 font-display font-semibold">
                  You&apos;re subscribed!
                </div>
                <p className="mt-1 text-white/65">
                  Thank you for joining the Shri Design dispatch.
                </p>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="mt-7">
                <div className="hidden" aria-hidden="true">
                  <input
                    name="company_website_hp"
                    type="text"
                    tabIndex={-1}
                    autoComplete="new-password"
                    value={newsletterWebsiteUrl}
                    onChange={(e) => setNewsletterWebsiteUrl(e.target.value)}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 rounded-full border border-white/[0.1] bg-[#1B1E25] p-1.5 pl-4 shadow-sm focus-within:border-[#7DE917]">
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email"
                    aria-label="Enter your email"
                    className="w-full min-w-0 bg-transparent text-xs font-medium text-white placeholder:text-white/40 focus:outline-none"
                  />
                  <motion.button
                    type="submit"
                    disabled={newsletterSubmitting}
                    whileHover={
                      isDesktopMotion && !newsletterSubmitting ? { scale: 1.03 } : undefined
                    }
                    whileTap={{ scale: newsletterSubmitting ? 1 : 0.97 }}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#7DE917] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-[#0B0C0F] disabled:opacity-60 cursor-pointer"
                  >
                    <span>{newsletterSubmitting ? 'Saving...' : 'Subscribe'}</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </motion.button>
                </div>
                {newsletterError && (
                  <div className="mt-2 text-[11px] font-medium text-[#7DE917]">
                    {newsletterError}
                  </div>
                )}
              </form>
            )}
          </motion.div>

          {/* Right Card: Dark Author Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOBILE_SAFE_VIEWPORT}
            transition={{ duration: 0.45, delay: 0.06 }}
            whileHover={isDesktopMotion ? { y: -4 } : undefined}
            className="flex flex-col items-center justify-center rounded-[26px] border border-white/[0.08] bg-[#14161B] p-7 sm:p-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
          >
            <ResponsiveImage
              src={ASSETS.johnPortrait}
              alt=""
              width={56}
              height={56}
              sizes="56px"
              referrerPolicy="no-referrer"
              className="h-14 w-14 rounded-full object-cover border border-white/[0.14] shadow-xs"
            />
            <h3 className="mt-3 font-display text-2xl sm:text-[26px] font-medium tracking-[-0.02em] text-white">
              {settings.fullName}
            </h3>
            <span className="mt-1.5 inline-block rounded-full border border-white/[0.09] bg-[#1B1E25] px-3 py-0.5 text-[11px] font-medium text-[#7DE917]">
              Product Designer
            </span>

            <p className="mx-auto mt-3 max-w-[280px] text-xs sm:text-[13px] leading-[1.65] text-[#9CA2AF]">
              Independent product designer and Ux Research specialist crafting clean interfaces, scalable component systems, and digital toolkits from India.
            </p>

            <div className="mt-5 flex items-center justify-center gap-2.5">
              {[
                { name: 'Dribbble', url: settings.dribbbleUrl, short: 'Dr' },
                { name: 'Behance', url: settings.behanceUrl, short: 'Bē' },
                { name: 'LinkedIn', url: settings.linkedinUrl, short: 'in' },
              ].map((social) => (
                <motion.a
                  key={social.name}
                  href={safeExternalUrl(social.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={isDesktopMotion ? { y: -2, scale: 1.08 } : undefined}
                  whileTap={{ scale: 0.94 }}
                  aria-label={`Follow ${settings.fullName} on ${social.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-[9px] border border-white/[0.1] bg-[#1B1E25] text-[11px] font-bold text-white shadow-xs transition-colors hover:border-[#7DE917] hover:bg-[#7DE917] hover:text-[#0B0C0F]"
                >
                  {social.short}
                </motion.a>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* 4. Related Articles Strip */}
      <section className="mt-20 sm:mt-24 border-t border-white/[0.08] bg-[#111318] py-16 sm:py-20">
        <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-[42px] font-medium tracking-[-0.028em] text-white">
              Related articles<span className="text-[#7DE917]">.</span>
            </h2>

            <button
              type="button"
              onClick={onBackToBlog}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-white transition-colors hover:text-[#7DE917] cursor-pointer w-fit"
            >
              <ArrowUpRight className="h-4 w-4 text-[#7DE917]" />
              <span>Browse all articles</span>
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedPosts.map((related, idx) => (
              <motion.article
                key={related.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={MOBILE_SAFE_VIEWPORT}
                transition={{
                  duration: 0.42,
                  delay: idx * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={isDesktopMotion ? { y: -6 } : undefined}
                onClick={() => onSelectPost(related)}
                className="group flex flex-col justify-between rounded-[24px] border border-white/[0.08] bg-[#14161B] p-4 shadow-[0_14px_38px_rgba(0,0,0,0.45)] transition-colors duration-300 hover:border-[#7DE917]/50 cursor-pointer"
              >
                <div>
                  <div className="h-[175px] overflow-hidden rounded-[16px] bg-[#1B1E25]">
                    <ResponsiveImage
                      src={related.image}
                      alt={getEditorialImageAlt(related.image, related.title)}
                      width={1200}
                      height={896}
                      sizes="(max-width: 768px) 92vw, 320px"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                    />
                  </div>
                  <h3 className="mt-4 font-display text-[17px] font-medium leading-[1.35] text-white transition-colors group-hover:text-[#7DE917]">
                    {related.title}
                  </h3>
                </div>

                <div className="mt-5 flex items-center justify-between pt-2">
                  <span className="rounded-full border border-white/[0.08] bg-[#1B1E25] px-3 py-1 text-[11px] font-semibold text-white/85">
                    {related.category}
                  </span>
                  <span className="text-xs font-medium text-white/45 tabular-nums">
                    {related.date}
                  </span>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}
