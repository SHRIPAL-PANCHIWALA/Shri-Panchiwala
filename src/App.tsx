import React, { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ServicesSection } from './components/ServicesSection';
import { TestimonialsAndCta } from './components/TestimonialsAndCta';
import { ActiveRoutePage, SeoHead } from './components/SeoHead';
import { Footer } from './components/Footer';
import {
  AboutModal,
  AllProjectsModal,
  CaseStudyModal,
  ContactModal,
  ServicesModal,
  ShowcasePreviewModal,
} from './components/Modals';
import {
  BLOG_POSTS,
  BlogPost,
  DEFAULT_CLIENT_SITE_SETTINGS,
  DEFAULT_EXTENDED_SITE_CONTENT,
  ExtendedSiteContent,
  PROJECTS,
  ProjectItem,
  ServiceDetail,
  ShowcasePreview,
} from './data/portfolioData';
import type { SiteSettingsRecord, TrustedCompanyRecord } from './db/repository';

const ContactPage = lazy(() =>
  import('./components/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const ServicesPage = lazy(() =>
  import('./components/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const AboutPage = lazy(() =>
  import('./components/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const WorkPage = lazy(() =>
  import('./components/WorkPage').then((m) => ({ default: m.WorkPage }))
);
const WorkDetailPage = lazy(() =>
  import('./components/WorkDetailPage').then((m) => ({ default: m.WorkDetailPage }))
);
const BlogPage = lazy(() =>
  import('./components/BlogPage').then((m) => ({ default: m.BlogPage }))
);
const BlogDetailPage = lazy(() =>
  import('./components/BlogDetailPage').then((m) => ({ default: m.BlogDetailPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./components/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);

function RouteSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading page content"
      className="mx-auto max-w-[1040px] px-5 sm:px-8 pt-12 pb-24 min-h-[75vh]"
    >
      <div className="h-4 w-32 rounded-full bg-[#14161B]" />
      <div className="mt-6 h-12 w-2/3 max-w-[440px] rounded-2xl bg-[#14161B]" />
      <div className="mt-4 h-5 w-1/2 max-w-[360px] rounded-xl bg-[#181A20]" />
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="h-[260px] rounded-[24px] bg-[#14161B] border border-white/[0.06]" />
        <div className="h-[260px] rounded-[24px] bg-[#14161B] border border-white/[0.06]" />
      </div>
    </div>
  );
}

interface RouteErrorBoundaryState {
  hasError: boolean;
}

class RouteErrorBoundary extends Component<
  { routeKey: string; onResetHome: () => void; children: React.ReactNode },
  RouteErrorBoundaryState
> {
  state: RouteErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): RouteErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: { routeKey: string }) {
    if (prevProps.routeKey !== this.props.routeKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-[640px] px-5 py-24 text-center">
          <div className="rounded-[28px] border border-white/[0.08] bg-[#14161B] p-8 sm:p-10 shadow-[0_24px_65px_rgba(0,0,0,0.45)]">
            <h2 className="font-display text-2xl font-medium text-white">
              Unable to render this view
            </h2>
            <p className="mt-2.5 text-sm text-[#9CA2AF]">
              Something interrupted loading this section. Return to the main portfolio or try opening the page again.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onResetHome();
              }}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-[#7DE917] px-6 py-2.5 text-sm font-semibold text-[#0B0C0F] hover:bg-[#93F334] cursor-pointer"
            >
              Return to portfolio
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function parseLocationRoute(
  pathname: string,
  hash: string
): { page: ActiveRoutePage; slug?: string } {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  if (cleanPath === '/admin') return { page: 'admin' };
  if (cleanPath === '/privacy') return { page: 'privacy' };
  if (cleanPath === '/terms') return { page: 'terms' };
  if (cleanPath === '/contact') return { page: 'contact' };
  if (cleanPath === '/services') return { page: 'services' };
  if (cleanPath === '/about') return { page: 'about' };
  if (cleanPath.startsWith('/blog/')) {
    const slug = decodeURIComponent(cleanPath.slice('/blog/'.length));
    return slug ? { page: 'blog-detail', slug } : { page: 'blog' };
  }
  if (cleanPath === '/blog') return { page: 'blog' };
  if (cleanPath.startsWith('/work/')) {
    const slug = decodeURIComponent(cleanPath.slice('/work/'.length));
    return slug ? { page: 'work-detail', slug } : { page: 'work' };
  }
  if (cleanPath === '/work') return { page: 'work' };

  // Backward-compatible fallback for legacy #hash links
  if (hash === '#admin') return { page: 'admin' };
  if (hash === '#privacy') return { page: 'privacy' };
  if (hash === '#terms') return { page: 'terms' };
  if (hash === '#contact') return { page: 'contact' };
  if (hash === '#services') return { page: 'services' };
  if (hash === '#about') return { page: 'about' };
  if (hash.startsWith('#blog/')) {
    const slug = decodeURIComponent(hash.slice('#blog/'.length));
    return slug ? { page: 'blog-detail', slug } : { page: 'blog' };
  }
  if (hash === '#blog') return { page: 'blog' };
  if (hash.startsWith('#work/')) {
    const slug = decodeURIComponent(hash.slice('#work/'.length));
    return slug ? { page: 'work-detail', slug } : { page: 'work' };
  }
  if (hash === '#work') return { page: 'work' };

  return { page: 'home' };
}

export default function App() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const [siteSettings, setSiteSettings] = useState<SiteSettingsRecord>(
    DEFAULT_CLIENT_SITE_SETTINGS
  );
  const [siteContent, setSiteContent] = useState<ExtendedSiteContent>(
    DEFAULT_EXTENDED_SITE_CONTENT
  );
  const [liveProjects, setLiveProjects] = useState<ProjectItem[]>(PROJECTS);
  const [livePosts, setLivePosts] = useState<BlogPost[]>(BLOG_POSTS);
  const [liveTrustedCompanies, setLiveTrustedCompanies] = useState<TrustedCompanyRecord[]>([]);
  const liveProjectsRef = useRef<ProjectItem[]>(PROJECTS);
  const livePostsRef = useRef<BlogPost[]>(BLOG_POSTS);

  const [activePage, setActivePage] = useState<ActiveRoutePage>(() => {
    return parseLocationRoute(window.location.pathname, window.location.hash).page;
  });

  const [detailProject, setDetailProject] = useState<ProjectItem>(() => {
    const parsed = parseLocationRoute(window.location.pathname, window.location.hash);
    if (parsed.page === 'work-detail' && parsed.slug) {
      const match = PROJECTS.find((p) => p.id === parsed.slug);
      if (match) return match;
    }
    return PROJECTS.find((p) => p.id === 'advertising-x') ?? PROJECTS[0];
  });

  const [detailPost, setDetailPost] = useState<BlogPost>(() => {
    const parsed = parseLocationRoute(window.location.pathname, window.location.hash);
    if (parsed.page === 'blog-detail' && parsed.slug) {
      const match = BLOG_POSTS.find((p) => p.id === parsed.slug);
      if (match) return match;
    }
    return BLOG_POSTS[0];
  });

  const [contactOpen, setContactOpen] = useState(false);
  const [contactService, setContactService] = useState<string | undefined>(undefined);

  const [selectedShowcase, setSelectedShowcase] = useState<ShowcasePreview | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [allProjectsOpen, setAllProjectsOpen] = useState(false);

  const [servicesModalOpen, setServicesModalOpen] = useState(false);
  const [highlightedService, setHighlightedService] = useState<{
    category: string;
    item: ServiceDetail;
  } | null>(null);

  const [aboutModalOpen, setAboutModalOpen] = useState(false);

  const refreshPublicData = useCallback(async () => {
    try {
      const res = await fetch('/api/public/content');
      if (!res.ok) return;
      const data = (await res.json()) as {
        settings?: SiteSettingsRecord;
        extendedContent?: ExtendedSiteContent;
        projects?: ProjectItem[];
        posts?: BlogPost[];
        trustedCompanies?: TrustedCompanyRecord[];
      };
      if (data.settings) setSiteSettings(data.settings);
      if (data.extendedContent) setSiteContent(data.extendedContent);
      if (Array.isArray(data.trustedCompanies)) {
        setLiveTrustedCompanies(data.trustedCompanies);
      }
      const parsed = parseLocationRoute(window.location.pathname, window.location.hash);
      if (Array.isArray(data.projects) && data.projects.length > 0) {
        liveProjectsRef.current = data.projects;
        setLiveProjects(data.projects);
        if (parsed.page === 'work-detail' && parsed.slug) {
          const matchedProject = data.projects.find((p) => p.id === parsed.slug);
          if (matchedProject) setDetailProject(matchedProject);
        }
      }
      if (Array.isArray(data.posts) && data.posts.length > 0) {
        livePostsRef.current = data.posts;
        setLivePosts(data.posts);
        if (parsed.page === 'blog-detail' && parsed.slug) {
          const matchedPost = data.posts.find((p) => p.id === parsed.slug);
          if (matchedPost) setDetailPost(matchedPost);
        }
      }
    } catch {
      // Retain instant client defaults if backend is warming up
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    const idleTimer = window.setTimeout(() => {
      void import('./components/WorkPage');
      void import('./components/WorkDetailPage');
      void import('./components/AboutPage');
      void import('./components/ServicesPage');
      void import('./components/BlogPage');
      void import('./components/BlogDetailPage');
      void import('./components/ContactPage');
    }, 600);
    return () => window.clearTimeout(idleTimer);
  }, []);

  useEffect(() => {
    const syncRouteFromLocation = () => {
      const parsed = parseLocationRoute(window.location.pathname, window.location.hash);
      if (parsed.page === 'blog-detail' && parsed.slug) {
        const match = livePostsRef.current.find((p) => p.id === parsed.slug);
        if (match) setDetailPost(match);
      } else if (parsed.page === 'work-detail' && parsed.slug) {
        const match = liveProjectsRef.current.find((p) => p.id === parsed.slug);
        if (match) setDetailProject(match);
      }
      setActivePage(parsed.page);
    };
    window.addEventListener('hashchange', syncRouteFromLocation);
    window.addEventListener('popstate', syncRouteFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncRouteFromLocation);
      window.removeEventListener('popstate', syncRouteFromLocation);
    };
  }, []);

  const pushCleanRoute = (targetPath: string) => {
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState(null, '', targetPath);
    }
  };

  const resetPageScroll = () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleNavigate = (sectionId: string) => {
    if (activePage !== 'home') {
      setActivePage('home');
      pushCleanRoute('/');
      if (sectionId === 'top') {
        resetPageScroll();
        return;
      }
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 90);
      return;
    }

    if (window.location.pathname !== '/' || window.location.hash) {
      pushCleanRoute('/');
    }

    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenContact = (preselected?: string) => {
    setContactService(preselected);
    setActivePage('contact');
    pushCleanRoute('/contact');
    resetPageScroll();
  };

  const handleOpenServicesPage = () => {
    setActivePage('services');
    pushCleanRoute('/services');
    resetPageScroll();
  };

  const handleOpenAboutPage = () => {
    setActivePage('about');
    pushCleanRoute('/about');
    resetPageScroll();
  };

  const handleOpenWorkPage = () => {
    setActivePage('work');
    pushCleanRoute('/work');
    resetPageScroll();
  };

  const handleOpenProjectDetail = (project: ProjectItem) => {
    setDetailProject(project);
    setActivePage('work-detail');
    pushCleanRoute(`/work/${encodeURIComponent(project.id)}`);
    resetPageScroll();
  };

  const handleOpenBlogPage = () => {
    setActivePage('blog');
    pushCleanRoute('/blog');
    resetPageScroll();
  };

  const handleOpenBlogDetail = (post: BlogPost) => {
    setDetailPost(post);
    setActivePage('blog-detail');
    pushCleanRoute(`/blog/${encodeURIComponent(post.id)}`);
    resetPageScroll();
  };

  const handleOpenAdminPage = () => {
    setActivePage('admin');
    pushCleanRoute('/admin');
    resetPageScroll();
  };

  const handleOpenPrivacyPage = () => {
    setActivePage('privacy');
    pushCleanRoute('/privacy');
    resetPageScroll();
  };

  const handleOpenTermsPage = () => {
    setActivePage('terms');
    pushCleanRoute('/terms');
    resetPageScroll();
  };

  const routeViewKey =
    activePage === 'work-detail'
      ? `work-detail-${detailProject.id}`
      : activePage === 'blog-detail'
      ? `blog-detail-${detailPost.id}`
      : activePage;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0B0C0F] text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-[#7DE917] focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[#0B0C0F] focus:shadow-lg"
        >
          Skip to main content
        </a>

        <SeoHead
          activePage={activePage}
          settings={siteSettings}
          faqs={siteContent.faqs}
          detailProject={detailProject}
          detailPost={detailPost}
        />

        <motion.div
          style={{ scaleX }}
          className="fixed top-0 left-0 right-0 z-50 h-[3px] origin-left bg-[#7DE917] will-change-transform"
        />
        <Navbar
          settings={siteSettings}
          siteContent={siteContent}
          onOpenContact={() => handleOpenContact()}
          onOpenServices={handleOpenServicesPage}
          onOpenProjects={handleOpenWorkPage}
          onOpenAbout={handleOpenAboutPage}
          onOpenBlog={handleOpenBlogPage}
          onNavigate={handleNavigate}
        />

        <main id="main-content" tabIndex={-1} className="min-h-[75vh] outline-none">
          <motion.div
            key={routeViewKey}
            initial={{ opacity: 0.92 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
              {activePage === 'home' ? (
                <>
                  <HeroSection
                    settings={siteSettings}
                    siteContent={siteContent}
                    onSelectShowcase={(item) => setSelectedShowcase(item)}
                    onOpenWork={handleOpenWorkPage}
                    onOpenContact={() => handleOpenContact()}
                    onNavigate={handleNavigate}
                  />

                  {siteContent.sectionVisibility.about && (
                    <AboutSection
                      settings={siteSettings}
                      siteContent={siteContent}
                      onOpenContact={() => handleOpenContact()}
                      onOpenAboutModal={handleOpenAboutPage}
                    />
                  )}

                  {siteContent.sectionVisibility.projects && (
                    <ProjectsSection
                      projects={liveProjects}
                      onSelectProject={handleOpenProjectDetail}
                      onBrowseAllProjects={handleOpenWorkPage}
                    />
                  )}

                  {siteContent.sectionVisibility.services && (
                    <ServicesSection
                      settings={siteSettings}
                      siteContent={siteContent}
                      onOpenContact={(service) => handleOpenContact(service)}
                      onBrowseAllServices={handleOpenServicesPage}
                      onSelectService={(category, item) => {
                        setHighlightedService({ category, item });
                        setServicesModalOpen(true);
                      }}
                    />
                  )}

                  <TestimonialsAndCta
                    siteContent={siteContent}
                    onOpenContact={() => handleOpenContact()}
                  />
                </>
              ) : (
                <RouteErrorBoundary
                  routeKey={routeViewKey}
                  onResetHome={() => handleNavigate('top')}
                >
                  <Suspense fallback={<RouteSkeleton />}>
                    {activePage === 'admin' ? (
                      <AdminDashboardPage
                        onRefreshPublicData={refreshPublicData}
                        onNavigateHome={() => handleNavigate('top')}
                      />
                    ) : activePage === 'contact' ? (
                      <ContactPage
                        initialService={contactService}
                        settings={siteSettings}
                        siteContent={siteContent}
                        onNavigateHome={() => handleNavigate('top')}
                      />
                    ) : activePage === 'services' ? (
                      <ServicesPage
                        siteContent={siteContent}
                        onOpenContact={(service) => handleOpenContact(service)}
                        onNavigateHome={() => handleNavigate('top')}
                      />
                    ) : activePage === 'about' ? (
                      <AboutPage
                        settings={siteSettings}
                        siteContent={siteContent}
                        projects={liveProjects}
                        onOpenContact={(service) => handleOpenContact(service)}
                        onSelectProject={handleOpenProjectDetail}
                        onOpenAllProjects={handleOpenWorkPage}
                        onNavigateHome={() => handleNavigate('top')}
                      />
                    ) : activePage === 'work' ? (
                      <WorkPage
                        projects={liveProjects}
                        onSelectProject={handleOpenProjectDetail}
                        onOpenAbout={handleOpenAboutPage}
                        onOpenContact={(service) => handleOpenContact(service)}
                        onNavigateHome={() => handleNavigate('top')}
                      />
                    ) : activePage === 'work-detail' ? (
                      <WorkDetailPage
                        key={detailProject.id}
                        project={detailProject}
                        projects={liveProjects}
                        onSelectProject={handleOpenProjectDetail}
                        onOpenAllWork={handleOpenWorkPage}
                        onOpenContact={(service) => handleOpenContact(service)}
                        onNavigateHome={() => handleNavigate('top')}
                      />
                    ) : activePage === 'privacy' || activePage === 'terms' ? (
                      <section className="mx-auto max-w-[820px] px-5 sm:px-8 pt-12 pb-24">
                        <div className="rounded-[28px] border border-white/[0.08] bg-[#14161B] p-8 sm:p-11">
                          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7DE917]">
                            {activePage === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
                          </p>
                          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-medium text-white">
                            {activePage === 'privacy'
                              ? 'Privacy Policy & Data Protection'
                              : 'Terms of Service & Portfolio Guidelines'}
                          </h1>
                          <p className="mt-4 text-sm text-white/55">
                            Last updated: <time dateTime="2026-12-12">December 12, 2026</time>
                          </p>
                          <div className="mt-6 space-y-4 text-[15px] leading-[1.7] text-[#9CA2AF]">
                            {activePage === 'privacy' ? (
                              <>
                                <p>
                                  This portfolio operated by {siteSettings.fullName} ({siteSettings.brandName}) collects only the information you voluntarily submit through the project enquiry or newsletter forms, such as your name, email address, and project brief.
                                </p>
                                <p>
                                  Submitted details are used solely to respond to design collaboration requests and are never sold or shared with third-party data brokers. To request updates or deletion of your enquiry data, email {siteSettings.email}.
                                </p>
                              </>
                            ) : (
                              <>
                                <p>
                                  All product design case studies, interface concepts, and written essays on this website are the intellectual property of {siteSettings.fullName} ({siteSettings.brandName}) unless noted otherwise for client engagements.
                                </p>
                                <p>
                                  Project timelines, deliverables, and ownership terms for Product Design, UX/UI Design, Brand Design, and Framer builds are agreed in writing prior to sprint kickoff.
                                </p>
                              </>
                            )}
                          </div>
                          <div className="mt-8 flex flex-wrap gap-4">
                            <a
                              href="/"
                              onClick={(e) => {
                                e.preventDefault();
                                handleNavigate('top');
                              }}
                              className="inline-flex items-center justify-center rounded-full bg-[#7DE917] px-6 py-2.5 text-sm font-semibold text-[#0B0C0F] hover:bg-[#93F334]"
                            >
                              Back to portfolio
                            </a>
                            <a
                              href="/contact"
                              onClick={(e) => {
                                e.preventDefault();
                                handleOpenContact();
                              }}
                              className="inline-flex items-center justify-center rounded-full border border-white/[0.14] px-6 py-2.5 text-sm font-medium text-white hover:border-[#7DE917]"
                            >
                              Contact {siteSettings.fullName}
                            </a>
                          </div>
                        </div>
                      </section>
                    ) : activePage === 'blog' ? (
                      <BlogPage
                        posts={livePosts}
                        onSelectPost={handleOpenBlogDetail}
                        onNavigateHome={() => handleNavigate('top')}
                      />
                    ) : (
                      <BlogDetailPage
                        key={detailPost.id}
                        post={detailPost}
                        posts={livePosts}
                        settings={siteSettings}
                        onSelectPost={handleOpenBlogDetail}
                        onBackToBlog={handleOpenBlogPage}
                        onNavigateHome={() => handleNavigate('top')}
                      />
                    )}
                  </Suspense>
                </RouteErrorBoundary>
              )}
            </motion.div>
        </main>

      <Footer
        settings={siteSettings}
        siteContent={siteContent}
        onOpenContact={() => handleOpenContact()}
        onNavigate={handleNavigate}
        onOpenProjects={handleOpenWorkPage}
        onOpenServices={handleOpenServicesPage}
        onOpenAbout={handleOpenAboutPage}
        onOpenBlog={handleOpenBlogPage}
        onOpenPrivacy={handleOpenPrivacyPage}
        onOpenTerms={handleOpenTermsPage}
        onOpenAdmin={handleOpenAdminPage}
      />

      {/* Interactive Modals & Drawers */}
      {selectedShowcase && (
        <ShowcasePreviewModal
          item={selectedShowcase}
          onClose={() => setSelectedShowcase(null)}
          onStartProject={() => handleOpenContact(selectedShowcase.title)}
        />
      )}

      {selectedProject && (
        <CaseStudyModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onOpenContact={(service) => handleOpenContact(service)}
        />
      )}

      {allProjectsOpen && (
        <AllProjectsModal
          projects={liveProjects}
          onClose={() => setAllProjectsOpen(false)}
          onSelectProject={(p) => {
            setAllProjectsOpen(false);
            handleOpenProjectDetail(p);
          }}
        />
      )}

      {servicesModalOpen && (
        <ServicesModal
          highlightedService={highlightedService}
          onClose={() => setServicesModalOpen(false)}
          onRequestQuote={(serviceName) => handleOpenContact(serviceName)}
          onBrowseAllServices={handleOpenServicesPage}
        />
      )}

      {aboutModalOpen && (
        <AboutModal
          onClose={() => setAboutModalOpen(false)}
          onOpenContact={() => handleOpenContact()}
        />
      )}

      <ContactModal
        isOpen={contactOpen}
        initialService={contactService}
        onClose={() => setContactOpen(false)}
      />
      </div>
    </MotionConfig>
  );
}
