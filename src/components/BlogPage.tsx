import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  X,
} from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  BLOG_POSTS,
  BlogPost,
  getEditorialImageAlt,
} from '../data/portfolioData';
import { BreadcrumbNav } from './BreadcrumbNav';
import { BorderBeam, PortfolioBackdrop } from './MotionWrappers';
import { ResponsiveImage } from './ResponsiveImage';
import SplitText from './SplitText';
import { MOBILE_SAFE_VIEWPORT, useIsDesktopMotion } from '../lib/useMotionTier';

const BLOG_CATEGORIES: Array<'All' | BlogPost['category']> = [
  'All',
  'Articles',
  'Resources',
  'News',
];

const PAGE_SIZE = 6;

interface BlogPageProps {
  posts?: BlogPost[];
  onSelectPost: (post: BlogPost) => void;
  onNavigateHome?: () => void;
}

export function BlogPage({
  posts = BLOG_POSTS,
  onSelectPost,
  onNavigateHome,
}: BlogPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<'All' | BlogPost['category']>('All');
  const [currentPage, setCurrentPage] = useState(1);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterWebsiteUrl, setNewsletterWebsiteUrl] = useState('');
  const [newsletterOpenedAt] = useState<number>(() => Date.now());
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [newsletterError, setNewsletterError] = useState<string | null>(null);

  const isDesktopMotion = useIsDesktopMotion();

  const featuredRef = useRef<HTMLElement | null>(null);
  const latestSectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress: featuredScroll } = useScroll({
    target: featuredRef,
    offset: ['start end', 'end start'],
  });
  const featuredImgScale = useTransform(featuredScroll, [0, 0.5, 1], [1.05, 1, 1.04]);

  const activePosts = posts.length > 0 ? posts : BLOG_POSTS;
  const featuredPost = activePosts.find((p) => p.featured) ?? activePosts[0];

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activePosts.filter((post) => {
      const matchesCat =
        selectedCategory === 'All' || post.category === selectedCategory;
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [activePosts, searchQuery, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const visiblePosts = filteredPosts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    latestSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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
        setNewsletterError(data.error || 'Could not subscribe right now.');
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

  return (
    <div className="relative pt-10 sm:pt-14 pb-20 sm:pb-24 overflow-x-clip bg-[#0B0C0F]">
      <PortfolioBackdrop variant="dot-grid" />
      <div className="relative z-10 mx-auto max-w-[1040px] px-5 sm:px-8">
        <BreadcrumbNav
          items={[
            { label: 'Home', onClick: onNavigateHome },
            { label: 'Blog' },
          ]}
        />

        {/* 1. Header Row: Emoji + "Our blog." + Pill Search Form */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-3">
            <motion.span
              animate={isDesktopMotion ? { rotate: [0, -8, 10, 0] } : undefined}
              transition={{ duration: 1.4, delay: 0.3 }}
              whileHover={isDesktopMotion ? { rotate: [0, -14, 14, 0], scale: 1.12 } : undefined}
              className="inline-block text-[44px] sm:text-[58px] lg:text-[64px] leading-none cursor-default"
              aria-hidden="true"
            >
              📝
            </motion.span>
            <SplitText
              text="Our blog."
              delay={70}
              duration={0.55}
              splitType="words"
              from={{ opacity: 0, y: 24 }}
              to={{ opacity: 1, y: 0 }}
              textAlign="left"
              tag="h1"
              trigger="load"
              accentColor="#7DE917"
              className="font-display text-[44px] sm:text-[58px] lg:text-[64px] font-medium leading-[1.06] tracking-[-0.036em] text-white"
            />
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex w-full md:w-auto md:min-w-[360px] items-center justify-between gap-2 rounded-full border border-white/[0.1] bg-[#14161B] p-1.5 pl-5 shadow-[0_12px_32px_rgba(0,0,0,0.4)] transition-colors focus-within:border-[#7DE917]"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search for articles"
              aria-label="Search for articles"
              className="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
                aria-label="Clear search"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/50 hover:bg-[#1B1E25] hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <motion.button
              type="submit"
              whileHover={isDesktopMotion ? { scale: 1.03 } : undefined}
              whileTap={{ scale: 0.97 }}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#7DE917] py-1.5 pl-5 pr-1.5 text-xs sm:text-sm font-semibold text-[#0B0C0F] shadow-sm transition-colors hover:bg-[#93F334] cursor-pointer"
            >
              <span>Search</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </motion.button>
          </form>
        </div>

        {/* 2. Featured Article Hero Split Card */}
        <motion.article
          ref={featuredRef}
          whileHover={isDesktopMotion ? { y: -5 } : undefined}
          onClick={() => onSelectPost(featuredPost)}
          className="group relative overflow-hidden mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-[28px] border border-white/[0.08] bg-[#14161B] p-5 sm:p-8 shadow-[0_18px_50px_rgba(0,0,0,0.45)] transition-colors duration-300 hover:border-[#7DE917]/50 hover:bg-[#171920] cursor-pointer"
        >
          <BorderBeam
            durationSec={9}
            className="opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
          <div className="relative z-10 lg:col-span-5 flex flex-col justify-between h-full py-1 sm:py-2">
            <div>
              <h2 className="font-display text-2xl sm:text-[32px] font-medium leading-[1.2] tracking-[-0.022em] text-white transition-colors group-hover:text-[#7DE917]">
                {featuredPost.title}
              </h2>
              <p className="mt-3.5 text-sm leading-[1.68] text-[#9CA2AF]">
                {featuredPost.excerpt}
              </p>
            </div>

            <div className="mt-8 lg:mt-14 flex items-center justify-between pt-2">
              <span className="rounded-full bg-[#7DE917]/15 border border-[#7DE917]/40 px-3.5 py-1 text-[11px] font-semibold text-[#7DE917]">
                {featuredPost.category}
              </span>
              <span className="text-xs font-medium text-white/45 tabular-nums">
                {featuredPost.date}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 overflow-hidden rounded-[20px] bg-[#1B1E25] border border-white/[0.06] aspect-[16/10] lg:aspect-auto lg:h-[300px]">
            <motion.div
              style={isDesktopMotion ? { scale: featuredImgScale } : undefined}
              className="h-full w-full"
            >
              <ResponsiveImage
                priority
                src={featuredPost.image}
                alt={getEditorialImageAlt(featuredPost.image, featuredPost.title)}
                width={1200}
                height={896}
                sizes="(max-width: 1024px) 92vw, 600px"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </motion.div>
          </div>
        </motion.article>

        {/* 3. Latest Posts Split Layout */}
        <section
          ref={latestSectionRef}
          className="mt-16 sm:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
        >
          {/* Left Sticky Sidebar: Title + Filter Pills + Newsletter Box */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOBILE_SAFE_VIEWPORT}
              transition={{ duration: 0.45 }}
            >
              <h2 className="font-display text-3xl sm:text-[42px] font-medium tracking-[-0.028em] text-white">
                Latest posts<span className="text-[#7DE917]">.</span>
              </h2>
              <p className="mt-2.5 text-sm leading-[1.65] text-[#9CA2AF]">
                Practical essays on interface craft, typography systems, and sprint execution.
              </p>

              {/* Interactive Category Filter Buttons */}
              <div className="mt-6 flex flex-wrap gap-2">
                {BLOG_CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(category);
                        setCurrentPage(1);
                      }}
                      className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'text-[#0B0C0F]'
                          : 'border border-white/[0.08] bg-[#14161B] text-white/65 hover:border-white/20 hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="blog-category-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                          className="absolute inset-0 rounded-full bg-[#7DE917] shadow-2xs"
                        />
                      )}
                      <span className="relative z-10">{category}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* Elevated Obsidian Newsletter Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MOBILE_SAFE_VIEWPORT}
              transition={{ duration: 0.45, delay: 0.06 }}
              className="relative overflow-hidden mt-8 rounded-[26px] border border-white/[0.09] bg-[#14161B] p-7 text-center text-white shadow-[0_24px_60px_rgba(0,0,0,0.5)]"
            >
              <BorderBeam durationSec={10} />
              <motion.div
                animate={isDesktopMotion ? { y: [0, -3, 0] } : undefined}
                transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
                className="relative z-10 text-3xl inline-block"
                aria-hidden="true"
              >
                ✉️
              </motion.div>

              <h3 className="relative z-10 mt-3 font-display text-[22px] sm:text-2xl font-medium leading-[1.2] tracking-[-0.02em] text-white">
                Subscribe to
                <br />
                our newsletter
              </h3>
              <p className="relative z-10 mt-2.5 text-xs leading-[1.65] text-[#9CA2AF]">
                Get bi-weekly UI breakdowns, Figma system resources, and design updates.
              </p>

              {newsletterSubscribed ? (
                <div className="mt-6 rounded-2xl border border-[#7DE917]/30 bg-[#1B1E25] p-4 text-xs text-white">
                  <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-[#7DE917] text-[#0B0C0F]">
                    <Check className="h-4 w-4" />
                  </div>
                  <div className="mt-2 font-display font-semibold">
                    You&apos;re subscribed!
                  </div>
                  <p className="mt-1 text-white/65">
                    Watch your inbox for our next issue.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="mt-6 space-y-3">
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
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email"
                    aria-label="Enter your email for newsletter"
                    className="w-full rounded-full border border-white/[0.1] bg-[#1B1E25] px-5 py-3 text-center text-xs font-medium text-white placeholder:text-white/40 focus:border-[#7DE917] focus:outline-none focus:ring-2 focus:ring-[#7DE917]/25"
                  />

                  {newsletterError && (
                    <div className="text-[11px] font-medium text-[#7DE917]">
                      {newsletterError}
                    </div>
                  )}

                  <motion.button
                    type="submit"
                    disabled={newsletterSubmitting}
                    whileHover={
                      isDesktopMotion && !newsletterSubmitting ? { scale: 1.02 } : undefined
                    }
                    whileTap={{ scale: newsletterSubmitting ? 1 : 0.98 }}
                    className="flex w-full items-center justify-between rounded-full bg-[#7DE917] py-1.5 pl-6 pr-1.5 text-xs font-semibold text-[#0B0C0F] transition-colors hover:bg-[#93F334] disabled:opacity-60 cursor-pointer"
                  >
                    <span>
                      {newsletterSubmitting ? 'Subscribing...' : 'Subscribe'}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0B0C0F] text-[#7DE917]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </motion.button>
                </form>
              )}
            </motion.div>
          </aside>

          {/* Right 2-Column Article Grid */}
          <div className="lg:col-span-8">
            {visiblePosts.length === 0 ? (
              <div className="rounded-[26px] border border-white/[0.08] bg-[#14161B] p-12 text-center shadow-2xs">
                <div className="font-display text-lg font-medium text-white">
                  No matching articles found
                </div>
                <p className="mt-1.5 text-sm text-[#9CA2AF]">
                  Try clearing your search query or switching categories.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setCurrentPage(1);
                  }}
                  className="mt-5 rounded-full bg-[#7DE917] px-5 py-2 text-xs font-semibold text-[#0B0C0F] cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {visiblePosts.map((post, idx) => (
                  <motion.article
                    key={post.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.34,
                      delay: Math.min(idx, 5) * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={isDesktopMotion ? { y: -6 } : undefined}
                    onClick={() => onSelectPost(post)}
                    className="group flex flex-col justify-between rounded-[24px] border border-white/[0.08] bg-[#14161B] p-4 shadow-[0_14px_38px_rgba(0,0,0,0.45)] transition-colors duration-300 hover:border-[#7DE917]/50 hover:bg-[#171920] cursor-pointer"
                  >
                    <div>
                      <div className="h-[175px] overflow-hidden rounded-[16px] bg-[#1B1E25]">
                        <ResponsiveImage
                          src={post.image}
                          alt={getEditorialImageAlt(post.image, post.title)}
                          width={1200}
                          height={896}
                          sizes="(max-width: 640px) 92vw, 340px"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                        />
                      </div>

                      <h3 className="mt-4 font-display text-[17px] font-medium leading-[1.35] text-white transition-colors group-hover:text-[#7DE917]">
                        {post.title}
                      </h3>
                    </div>

                    <div className="mt-5 flex items-center justify-between pt-2">
                      <span className="rounded-full border border-white/[0.08] bg-[#1B1E25] px-3 py-1 text-[11px] font-semibold text-white/85">
                        {post.category}
                      </span>
                      <span className="text-xs font-medium text-white/45 tabular-nums">
                        {post.date}
                      </span>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}

            {/* Pagination Arrow Row */}
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-end gap-3">
                {safePage > 1 && (
                  <motion.button
                    type="button"
                    whileHover={isDesktopMotion ? { scale: 1.07 } : undefined}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      latestSectionRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                    }}
                    aria-label="Previous posts page"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.12] bg-[#14161B] text-white shadow-2xs transition-colors hover:border-[#7DE917] hover:bg-[#7DE917] hover:text-[#0B0C0F] cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </motion.button>
                )}

                {safePage < totalPages && (
                  <motion.button
                    type="button"
                    whileHover={isDesktopMotion ? { scale: 1.07 } : undefined}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
                      latestSectionRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                    }}
                    aria-label="Next posts page"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.12] bg-[#14161B] text-white shadow-2xs transition-colors hover:border-[#7DE917] hover:bg-[#7DE917] hover:text-[#0B0C0F] cursor-pointer"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </motion.button>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
