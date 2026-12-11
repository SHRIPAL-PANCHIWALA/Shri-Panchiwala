import React, { useCallback, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Check,
  ExternalLink,
  FileText,
  FolderPlus,
  Globe,
  Inbox,
  LogOut,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  Upload,
} from 'lucide-react';
import { BlogPost, ProjectItem } from '../data/portfolioData';
import type { SiteSettingsRecord } from '../db/repository';
import { auth, googleAuthProvider } from '../lib/firebase';

interface EnquiryRecord {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  subject: string;
  message: string;
  consentAccepted: boolean;
  status: string;
  createdAt: string;
}

interface SubscriberRecord {
  id: number;
  email: string;
  createdAt: string;
}

interface AuditLogRecord {
  id: number;
  actorEmail: string;
  action: string;
  targetResource: string;
  details: string;
  createdAt: string;
}

interface AdminDashboardPageProps {
  onRefreshPublicData: () => Promise<void>;
  onNavigateHome: () => void;
}

type AdminTab = 'enquiries' | 'profile' | 'projects' | 'blog' | 'seo' | 'security';

export function AdminDashboardPage({
  onRefreshPublicData,
  onNavigateHome,
}: AdminDashboardPageProps) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('enquiries');
  const [loadingData, setLoadingData] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [settingsForm, setSettingsForm] = useState<SiteSettingsRecord | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [projects, setProjects] = useState<(ProjectItem & { dbId?: number })[]>([]);
  const [posts, setPosts] = useState<(BlogPost & { dbId?: number; published?: boolean })[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  // New project form state
  const [newProject, setNewProject] = useState({
    title: '',
    quarter: 'Q1 2026',
    category: 'SaaS' as 'Fintech' | 'SaaS' | 'Agency' | 'Mobile',
    tagline: '',
    client: '',
    role: 'Product Designer',
    summary: '',
    accentColor: '#7DE917',
  });

  // New blog article state
  const [newPost, setNewPost] = useState({
    title: '',
    category: 'Articles' as 'Articles' | 'Resources' | 'News',
    readTime: '5 min read',
    image: '/src/assets/images/blog_design_tool_studio_1796320182393.jpg',
    excerpt: '',
    bodyParagraph: '',
    pullQuote: '',
    seoTitle: '',
    seoDescription: '',
  });
  const [uploadingImage, setUploadingImage] = useState(false);

  const authorizedFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const current = auth.currentUser;
      if (!current) {
        throw new Error('Please sign in first.');
      }
      const idToken = await current.getIdToken();
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
          Authorization: `Bearer ${idToken}`,
        },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Request failed.');
      }
      return data;
    },
    []
  );

  const loadDashboard = useCallback(async () => {
    setLoadingData(true);
    setAuthError(null);
    try {
      const me = await authorizedFetch('/api/auth/me');
      setUserRole(me.role);
      if (me.role !== 'admin') {
        await signOut(auth);
        setUserRole(null);
        setAuthError(
          'Access denied. This private CMS is restricted exclusively to the site owner.'
        );
        return;
      }

      const data = await authorizedFetch('/api/admin/overview');
      setSettingsForm(data.settings);
      setEnquiries(data.enquiries || []);
      setSubscribers(data.subscribers || []);
      setProjects(data.projects || []);
      setPosts(data.posts || []);
      setAuditLogs(data.auditLogs || []);
    } catch (err) {
      await signOut(auth).catch(() => {});
      setUserRole(null);
      setSettingsForm(null);
      setAuthError(err instanceof Error ? err.message : 'Access denied.');
    } finally {
      setLoadingData(false);
    }
  }, [authorizedFetch]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthChecking(false);
      if (user) {
        loadDashboard();
      } else {
        setUserRole(null);
      }
    });
    return () => unsub();
  }, [loadDashboard]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setSettingsForm(null);
    setUserRole(null);
  };

  const notifySaved = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage((prev) => (prev === msg ? null : prev)), 3000);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    try {
      const updated = await authorizedFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settingsForm),
      });
      setSettingsForm(updated);
      await onRefreshPublicData();
      notifySaved('Website content & SEO metadata saved to PostgreSQL.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Failed to save settings.');
    }
  };

  const handleEnquiryStatus = async (id: number, status: string) => {
    try {
      await authorizedFetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      notifySaved('Enquiry status updated.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to update enquiry.');
    }
  };

  const handleDeleteEnquiry = async (id: number) => {
    try {
      await authorizedFetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      notifySaved('Enquiry deleted.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to remove enquiry.');
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await authorizedFetch('/api/admin/projects', {
        method: 'POST',
        body: JSON.stringify(newProject),
      });
      setProjects((prev) => [...prev, created]);
      setNewProject({
        title: '',
        quarter: 'Q1 2026',
        category: 'SaaS',
        tagline: '',
        client: '',
        role: 'Product Designer',
        summary: '',
        accentColor: '#7DE917',
      });
      await onRefreshPublicData();
      notifySaved('New portfolio project published to database.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to add project.');
    }
  };

  const handleDeleteProject = async (dbId?: number) => {
    if (!dbId) return;
    try {
      await authorizedFetch(`/api/admin/projects/${dbId}`, { method: 'DELETE' });
      setProjects((prev) => prev.filter((p) => p.dbId !== dbId));
      await onRefreshPublicData();
      notifySaved('Project removed.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to delete project.');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setAuthError(null);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.readAsDataURL(file);
      });
      const uploaded = await authorizedFetch('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      setNewPost((prev) => ({ ...prev, image: uploaded.url }));
      notifySaved(`Verified image uploaded to ${uploaded.url}`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCreateBlogPost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await authorizedFetch('/api/admin/posts', {
        method: 'POST',
        body: JSON.stringify(newPost),
      });
      setPosts((prev) => [created, ...prev]);
      setNewPost({
        title: '',
        category: 'Articles',
        readTime: '5 min read',
        image: '/src/assets/images/blog_design_tool_studio_1796320182393.jpg',
        excerpt: '',
        bodyParagraph: '',
        pullQuote: '',
        seoTitle: '',
        seoDescription: '',
      });
      await onRefreshPublicData();
      notifySaved('Blog article published & added to sitemap.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to publish article.');
    }
  };

  const handleTogglePostVisibility = async (dbId?: number, currentPublished?: boolean) => {
    if (!dbId) return;
    try {
      const res = await authorizedFetch(`/api/admin/posts/${dbId}`, {
        method: 'PATCH',
        body: JSON.stringify({ published: !currentPublished }),
      });
      setPosts((prev) =>
        prev.map((p) => (p.dbId === dbId ? { ...p, published: res.published } : p))
      );
      await onRefreshPublicData();
      notifySaved(res.published ? 'Article published.' : 'Article moved to draft.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to update post visibility.');
    }
  };

  if (authChecking) {
    return (
      <div className="mx-auto max-w-[720px] px-5 py-24 text-center">
        <div className="text-sm font-medium text-[#9CA2AF]">
          Verifying secure session...
        </div>
      </div>
    );
  }

  if (!firebaseUser || userRole !== 'admin') {
    return (
      <div className="mx-auto max-w-[540px] px-5 py-16 sm:py-24">
        <div className="rounded-[28px] border border-white/[0.08] bg-[#14161B] p-8 sm:p-10 text-center shadow-[0_24px_65px_rgba(0,0,0,0.45)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#7DE917]/25 bg-[#1B1E25] text-[#7DE917]">
            <Shield className="h-6 w-6" />
          </div>
          <h1 className="mt-5 font-display text-2xl sm:text-3xl font-medium tracking-tight text-white">
            Private Owner Workspace
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#9CA2AF]">
            This CMS is private and restricted solely to Shripal Panchiwala. Unauthorized
            accounts are automatically blocked.
          </p>

          {authError && (
            <div className="mt-5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300">
              {authError}
            </div>
          )}

          {!firebaseUser ? (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="mt-7 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#7DE917] px-6 py-3.5 text-sm font-semibold text-[#0B0C0F] transition-all hover:bg-[#93F334] hover:scale-[1.01] cursor-pointer"
            >
              <span>Owner Sign-In with Google</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-[#1B1E25] px-5 py-2.5 text-xs font-semibold text-white hover:border-[#7DE917]/50 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNavigateHome}
            className="mt-5 block w-full text-xs font-semibold text-[#9CA2AF] hover:text-[#7DE917] cursor-pointer"
          >
            ← Return to public portfolio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1160px] px-5 sm:px-8 pt-10 pb-24 text-white">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7DE917]/30 bg-[#7DE917]/10 px-3 py-1 text-[11px] font-semibold text-[#7DE917]">
            <Shield className="h-3 w-3" />
            Admin Authenticated ({firebaseUser.email})
          </span>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-medium tracking-tight text-white">
            Shri Design Admin CMS
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={loadDashboard}
            disabled={loadingData}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#14161B] px-4 py-2 text-xs font-semibold text-white hover:border-[#7DE917]/50 hover:bg-[#1B1E25] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#7DE917] px-4 py-2 text-xs font-semibold text-[#0B0C0F] hover:bg-[#93F334] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-300">
          <Check className="h-4 w-4" />
          <span>{statusMessage}</span>
        </div>
      )}

      {authError && (
        <div className="mt-5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-300">
          {authError}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: 'enquiries' as const, label: `Enquiries (${enquiries.length})`, icon: Inbox },
          { id: 'profile' as const, label: 'Profile & Bio', icon: FileText },
          { id: 'projects' as const, label: `Projects (${projects.length})`, icon: FolderPlus },
          { id: 'blog' as const, label: `Blog (${posts.length})`, icon: Plus },
          { id: 'seo' as const, label: 'Google SEO', icon: Globe },
          { id: 'security' as const, label: 'Security & Audit', icon: Shield },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#7DE917] text-[#0B0C0F]'
                  : 'border border-white/[0.08] bg-[#14161B] text-white/65 hover:border-[#7DE917]/40 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Enquiries & Subscribers */}
      {activeTab === 'enquiries' && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            <h2 className="font-display text-xl font-medium text-white">
              Contact Enquiries
            </h2>
            {enquiries.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-8 text-center text-sm text-[#9CA2AF]">
                No enquiries submitted yet.
              </div>
            ) : (
              enquiries.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="font-display text-base font-semibold text-white">
                        {item.subject}
                      </div>
                      <div className="mt-0.5 text-xs text-[#9CA2AF]">
                        {item.fullName} · {item.email}
                        {item.phone ? ` · ${item.phone}` : ''}
                        {item.service ? ` · ${item.service}` : ''}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={item.status}
                        onChange={(e) => handleEnquiryStatus(item.id, e.target.value)}
                        aria-label="Enquiry status"
                        className="rounded-full border border-white/[0.1] bg-[#1B1E25] px-3 py-1 text-xs font-semibold text-white focus:border-[#7DE917] focus:outline-none"
                      >
                        <option value="new" className="bg-[#14161B]">New</option>
                        <option value="reviewed" className="bg-[#14161B]">Reviewed</option>
                        <option value="replied" className="bg-[#14161B]">Replied</option>
                        <option value="archived" className="bg-[#14161B]">Archived</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDeleteEnquiry(item.id)}
                        aria-label="Delete enquiry"
                        className="rounded-full p-1.5 text-white/50 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#A1A6B3]">
                    {item.message}
                  </p>
                  <div className="mt-3 text-[11px] text-white/45">
                    Consent confirmed · {new Date(item.createdAt).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="lg:col-span-4 space-y-4">
            <h2 className="font-display text-xl font-medium text-white">
              Newsletter Subscribers ({subscribers.length})
            </h2>
            <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-5 space-y-2.5">
              {subscribers.length === 0 ? (
                <p className="text-xs text-[#9CA2AF]">No subscribers yet.</p>
              ) : (
                subscribers.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between text-xs border-b border-white/[0.06] pb-2 last:border-none last:pb-0"
                  >
                    <span className="font-medium text-white">{sub.email}</span>
                    <span className="text-white/45">
                      {new Date(sub.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Profile & Biography Editor */}
      {activeTab === 'profile' && settingsForm && (
        <form
          onSubmit={handleSaveSettings}
          className="mt-8 rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 sm:p-8 space-y-5"
        >
          <h2 className="font-display text-xl font-medium text-white">
            Website Content, Biography & Contact Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-white/85 mb-1.5">
                Hero Greeting
              </label>
              <input
                type="text"
                value={settingsForm.heroGreeting}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, heroGreeting: e.target.value })
                }
                className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/85 mb-1.5">
                Hero Headline
              </label>
              <input
                type="text"
                value={settingsForm.heroHeadline}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, heroHeadline: e.target.value })
                }
                className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/85 mb-1.5">
              Hero Introduction Summary
            </label>
            <textarea
              rows={2}
              value={settingsForm.heroSummary}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, heroSummary: e.target.value })
              }
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/85 mb-1.5">
              About Headline
            </label>
            <input
              type="text"
              value={settingsForm.aboutHeadline}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, aboutHeadline: e.target.value })
              }
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/85 mb-1.5">
              Biography / Story
            </label>
            <textarea
              rows={3}
              value={settingsForm.aboutStory}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, aboutStory: e.target.value })
              }
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-white/85 mb-1.5">
                Contact Email
              </label>
              <input
                type="email"
                value={settingsForm.email}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, email: e.target.value })
                }
                className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/85 mb-1.5">
                Location
              </label>
              <input
                type="text"
                value={settingsForm.location}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, location: e.target.value })
                }
                className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-full bg-[#7DE917] px-6 py-2.5 text-sm font-semibold text-[#0B0C0F] transition-colors hover:bg-[#93F334] cursor-pointer"
          >
            Save Website Content
          </button>
        </form>
      )}

      {/* Tab 3: Projects Manager */}
      {activeTab === 'projects' && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleCreateProject}
            className="lg:col-span-5 rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 space-y-4 h-fit"
          >
            <h2 className="font-display text-lg font-medium text-white">
              Add Portfolio Project
            </h2>
            <input
              type="text"
              required
              placeholder="Project title (e.g. FinFlow X)"
              value={newProject.title}
              onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newProject.category}
                onChange={(e) =>
                  setNewProject({
                    ...newProject,
                    category: e.target.value as 'Fintech' | 'SaaS' | 'Agency' | 'Mobile',
                  })
                }
                className="rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
              >
                <option value="SaaS" className="bg-[#14161B]">SaaS</option>
                <option value="Fintech" className="bg-[#14161B]">Fintech</option>
                <option value="Agency" className="bg-[#14161B]">Agency</option>
                <option value="Mobile" className="bg-[#14161B]">Mobile</option>
              </select>
              <input
                type="text"
                required
                placeholder="Quarter (e.g. Q1 2026)"
                value={newProject.quarter}
                onChange={(e) => setNewProject({ ...newProject, quarter: e.target.value })}
                className="rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Tagline (e.g. SaaS Analytics Platform)"
              value={newProject.tagline}
              onChange={(e) => setNewProject({ ...newProject, tagline: e.target.value })}
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
            <input
              type="text"
              required
              placeholder="Client name"
              value={newProject.client}
              onChange={(e) => setNewProject({ ...newProject, client: e.target.value })}
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
            <textarea
              rows={3}
              required
              placeholder="Concise project summary..."
              value={newProject.summary}
              onChange={(e) => setNewProject({ ...newProject, summary: e.target.value })}
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#7DE917] py-2.5 text-sm font-semibold text-[#0B0C0F] transition-colors hover:bg-[#93F334] cursor-pointer"
            >
              Publish Project
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {projects.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#14161B] p-4"
              >
                <div>
                  <div className="font-display text-sm font-semibold text-white">
                    {p.title}{' '}
                    <span className="ml-1 text-xs font-normal text-[#9CA2AF]">
                      ({p.category} · {p.quarter})
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#9CA2AF] line-clamp-1">{p.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteProject(p.dbId)}
                  aria-label={`Delete ${p.title}`}
                  className="rounded-full p-2 text-white/50 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Blog Publisher + Validated Image Upload */}
      {activeTab === 'blog' && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleCreateBlogPost}
            className="lg:col-span-6 rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 space-y-4 h-fit"
          >
            <h2 className="font-display text-lg font-medium text-white">
              Publish Blog Article
            </h2>
            <input
              type="text"
              required
              placeholder="Article headline"
              value={newPost.title}
              onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newPost.category}
                onChange={(e) =>
                  setNewPost({
                    ...newPost,
                    category: e.target.value as 'Articles' | 'Resources' | 'News',
                  })
                }
                className="rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
              >
                <option value="Articles" className="bg-[#14161B]">Articles</option>
                <option value="Resources" className="bg-[#14161B]">Resources</option>
                <option value="News" className="bg-[#14161B]">News</option>
              </select>
              <input
                type="text"
                required
                placeholder="Read time (e.g. 6 min read)"
                value={newPost.readTime}
                onChange={(e) => setNewPost({ ...newPost, readTime: e.target.value })}
                className="rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
              />
            </div>

            <div className="rounded-xl border border-dashed border-white/[0.18] bg-[#1B1E25] p-3.5">
              <label className="flex items-center justify-between gap-3 text-xs font-medium text-white/85 cursor-pointer">
                <span className="inline-flex items-center gap-2">
                  <Upload className="h-4 w-4 text-[#7DE917]" />
                  {uploadingImage
                    ? 'Validating & storing image...'
                    : 'Upload approved PNG/JPG/WEBP cover (max 2MB)'}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              <div className="mt-1.5 text-[11px] text-white/45 truncate">
                Current cover: {newPost.image}
              </div>
            </div>

            <textarea
              rows={2}
              required
              placeholder="Short summary / excerpt..."
              value={newPost.excerpt}
              onChange={(e) => setNewPost({ ...newPost, excerpt: e.target.value })}
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
            <textarea
              rows={4}
              required
              placeholder="Main editorial body..."
              value={newPost.bodyParagraph}
              onChange={(e) => setNewPost({ ...newPost, bodyParagraph: e.target.value })}
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
            <input
              type="text"
              required
              placeholder="Featured pull quote"
              value={newPost.pullQuote}
              onChange={(e) => setNewPost({ ...newPost, pullQuote: e.target.value })}
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#7DE917] py-2.5 text-sm font-semibold text-[#0B0C0F] transition-colors hover:bg-[#93F334] cursor-pointer"
            >
              Publish Article
            </button>
          </form>

          <div className="lg:col-span-6 space-y-3">
            {posts.map((post) => (
              <div
                key={post.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#14161B] p-4"
              >
                <div className="min-w-0">
                  <div className="font-display text-sm font-semibold text-white truncate">
                    {post.title}
                  </div>
                  <div className="mt-0.5 text-xs text-[#9CA2AF]">
                    {post.category} · {post.date}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleTogglePostVisibility(post.dbId, post.published)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                    post.published !== false
                      ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                      : 'border border-white/10 bg-[#1B1E25] text-white/60'
                  }`}
                >
                  {post.published !== false ? 'Published' : 'Draft'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Google SEO & Indexing Settings */}
      {activeTab === 'seo' && settingsForm && (
        <form
          onSubmit={handleSaveSettings}
          className="mt-8 rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-medium text-white">
              Google SEO, GEO/AEO &amp; Analytics
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-white/85 hover:text-[#7DE917]"
              >
                <span>Inspect sitemap.xml</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href="/sitemap-index.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-white/85 hover:text-[#7DE917]"
              >
                <span>Inspect sitemap-index.xml</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href="/robots.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-white/85 hover:text-[#7DE917]"
              >
                <span>Inspect robots.txt</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href="/llms.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-white/85 hover:text-[#7DE917]"
              >
                <span>Inspect llms.txt</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/85 mb-1.5">
              Homepage SEO Title
            </label>
            <input
              type="text"
              value={settingsForm.seoTitle}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, seoTitle: e.target.value })
              }
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/85 mb-1.5">
              Homepage Meta Description
            </label>
            <textarea
              rows={2}
              value={settingsForm.seoDescription}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, seoDescription: e.target.value })
              }
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/85 mb-1.5">
              Target Keywords
            </label>
            <textarea
              rows={2}
              value={settingsForm.seoKeywords}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, seoKeywords: e.target.value })
              }
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-white/85 mb-1.5">
                Google Search Console Token
              </label>
              <input
                type="text"
                placeholder="Verification meta content"
                value={settingsForm.gscVerification}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, gscVerification: e.target.value })
                }
                className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/85 mb-1.5">
                GA4 Measurement ID
              </label>
              <input
                type="text"
                placeholder="G-XXXXXXXXXX"
                value={settingsForm.gaMeasurementId}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, gaMeasurementId: e.target.value })
                }
                className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/85 mb-1.5">
                Google Tag Manager ID
              </label>
              <input
                type="text"
                placeholder="GTM-XXXXXXX"
                value={settingsForm.gtmId}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, gtmId: e.target.value })
                }
                className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-full bg-[#7DE917] px-6 py-2.5 text-sm font-semibold text-[#0B0C0F] transition-colors hover:bg-[#93F334] cursor-pointer"
          >
            Update SEO Configuration
          </button>
        </form>
      )}

      {/* Tab 6: Security Audit Logs */}
      {activeTab === 'security' && (
        <div className="mt-8 space-y-4">
          <h2 className="font-display text-xl font-medium text-white">
            Security Activity & Audit Trail
          </h2>
          <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] divide-y divide-white/[0.06]">
            {auditLogs.length === 0 ? (
              <div className="p-6 text-sm text-[#9CA2AF]">No audit entries recorded yet.</div>
            ) : (
              auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs"
                >
                  <div>
                    <span className="font-semibold text-white">{log.action}</span>{' '}
                    <span className="text-[#9CA2AF]">on {log.targetResource}</span>
                    {log.details ? (
                      <span className="text-white/50"> — {log.details}</span>
                    ) : null}
                  </div>
                  <div className="text-white/45">
                    {log.actorEmail} · {new Date(log.createdAt).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
