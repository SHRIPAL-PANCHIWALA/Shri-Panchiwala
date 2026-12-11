import React, { useCallback, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Edit3,
  ExternalLink,
  FileText,
  FolderPlus,
  Globe,
  Image as ImageIcon,
  Inbox,
  LogOut,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { BlogPost, CaseStudyMediaItem, ProjectItem } from '../data/portfolioData';
import type { SiteSettingsRecord } from '../db/repository';
import { auth, googleAuthProvider } from '../lib/firebase';
import {
  formatFileSize,
  uploadLargeCaseImage,
  UploadProgressInfo,
} from '../lib/mediaUpload';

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

type AdminTab = 'enquiries' | 'profile' | 'projects' | 'blog' | 'trusted' | 'seo' | 'security';

interface ProjectFormState {
  title: string;
  quarter: string;
  category: 'Fintech' | 'SaaS' | 'Agency' | 'Mobile';
  tagline: string;
  client: string;
  role: string;
  liveUrl: string;
  icon: string;
  accentColor: string;
  fontName: string;
  featured: boolean;
  summary: string;
  headlineMockup: string;
  sublineMockup: string;
  deliverablesText: string;
  outcomes: { label: string; value: string }[];
  challenge: string;
  solution: string;
  overviewPointsText: string;
  executionNotesText: string;
  resultsSummary: string;
  resultHighlightsText: string;
  coverImage: string;
  caseStudyImages: CaseStudyMediaItem[];
}

function createEmptyProjectForm(): ProjectFormState {
  return {
    title: '',
    quarter: 'Q1 2026',
    category: 'SaaS',
    tagline: '',
    client: '',
    role: 'Product Designer',
    liveUrl: '',
    icon: '🚀',
    accentColor: '#7DE917',
    fontName: 'Plus Jakarta Sans',
    featured: true,
    summary: '',
    headlineMockup: '',
    sublineMockup: '',
    deliverablesText: 'Product Design\nUX Research\nDesign System',
    outcomes: [
      { value: '+34%', label: 'Conversion Lift' },
      { value: '2.1x', label: 'Task Completion Speed' },
      { value: '98%', label: 'Usability Score' },
    ],
    challenge: '',
    solution: '',
    overviewPointsText: '',
    executionNotesText: '',
    resultsSummary: '',
    resultHighlightsText: '',
    coverImage: '',
    caseStudyImages: [],
  };
}

function projectToFormState(p: ProjectItem): ProjectFormState {
  return {
    title: p.title || '',
    quarter: p.quarter || 'Q1 2026',
    category: p.category || 'SaaS',
    tagline: p.tagline || '',
    client: p.client || '',
    role: p.role || 'Product Designer',
    liveUrl: p.liveUrl || '',
    icon: p.icon || '🚀',
    accentColor: /^#[0-9A-Fa-f]{6}$/.test(p.accentColor || '') ? p.accentColor : '#7DE917',
    fontName: p.fontName || 'Plus Jakarta Sans',
    featured: p.featured !== false,
    summary: p.summary || '',
    headlineMockup: p.headlineMockup || '',
    sublineMockup: p.sublineMockup || '',
    deliverablesText: (p.deliverables || []).join('\n'),
    outcomes:
      p.outcomes && p.outcomes.length > 0
        ? p.outcomes.map((o) => ({ label: o.label, value: o.value }))
        : [{ value: '', label: '' }],
    challenge: p.challenge || '',
    solution: p.solution || '',
    overviewPointsText: (p.overviewPoints || []).join('\n'),
    executionNotesText: (p.executionNotes || []).join('\n'),
    resultsSummary: p.resultsSummary || '',
    resultHighlightsText: (p.resultHighlights || []).join('\n'),
    coverImage: p.coverImage || '',
    caseStudyImages: Array.isArray(p.caseStudyImages)
      ? p.caseStudyImages.map((m) => ({ ...m }))
      : [],
  };
}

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
  const [storageInfo, setStorageInfo] = useState<{
    provider: 'vercel-blob' | 'supabase-storage' | 'local-disk';
    database: 'supabase-postgres' | 'vercel-postgres' | 'cloud-sql';
    runtime: 'vercel' | 'node';
  } | null>(null);
  const [syncingDb, setSyncingDb] = useState(false);

  // Full project / case study form state (create & edit)
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [projectForm, setProjectForm] = useState<ProjectFormState>(createEmptyProjectForm);
  const [savingProject, setSavingProject] = useState(false);
  const [confirmDeleteProjectId, setConfirmDeleteProjectId] = useState<number | null>(null);
  const [coverUploadProgress, setCoverUploadProgress] = useState<UploadProgressInfo | null>(null);
  const [caseUploadState, setCaseUploadState] = useState<{
    filename: string;
    currentIndex: number;
    totalFiles: number;
    progress: UploadProgressInfo;
  } | null>(null);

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
  const [blogUploadProgress, setBlogUploadProgress] = useState<UploadProgressInfo | null>(null);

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
      setStorageInfo(data.storageInfo || null);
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

  const handleSyncDatabase = async () => {
    setSyncingDb(true);
    setAuthError(null);
    try {
      const res = (await authorizedFetch('/api/admin/system/sync-db', {
        method: 'POST',
      })) as {
        synced?: boolean;
        provider?: 'vercel-blob' | 'supabase-storage' | 'local-disk';
        database?: 'supabase-postgres' | 'vercel-postgres' | 'cloud-sql';
        runtime?: 'vercel' | 'node';
      };
      if (res.provider && res.database && res.runtime) {
        setStorageInfo({
          provider: res.provider,
          database: res.database,
          runtime: res.runtime,
        });
      }
      await onRefreshPublicData();
      notifySaved('PostgreSQL schema & initial data verified.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Database sync failed.');
    } finally {
      setSyncingDb(false);
    }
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

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAuthError(null);
    setCoverUploadProgress({ uploadedBytes: 0, totalBytes: file.size, percent: 0 });
    try {
      const uploaded = await uploadLargeCaseImage(file, (info) =>
        setCoverUploadProgress(info)
      );
      setProjectForm((prev) => ({ ...prev, coverImage: uploaded.url }));
      notifySaved(
        `Cover image uploaded (${formatFileSize(uploaded.sizeBytes)})`
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Cover image upload failed.');
    } finally {
      setCoverUploadProgress(null);
    }
  };

  const handleCaseImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files || []);
    e.target.value = '';
    if (fileList.length === 0) return;

    setAuthError(null);
    const remainingSlots = Math.max(0, 40 - projectForm.caseStudyImages.length);
    const filesToUpload = fileList.slice(0, remainingSlots);
    if (filesToUpload.length === 0) {
      setAuthError('Maximum 40 full case study images reached for one project.');
      return;
    }

    try {
      const uploadedSlides: CaseStudyMediaItem[] = [];
      for (let i = 0; i < filesToUpload.length; i += 1) {
        const file = filesToUpload[i];
        setCaseUploadState({
          filename: file.name,
          currentIndex: i + 1,
          totalFiles: filesToUpload.length,
          progress: { uploadedBytes: 0, totalBytes: file.size, percent: 0 },
        });
        const uploaded = await uploadLargeCaseImage(file, (progress) => {
          setCaseUploadState({
            filename: file.name,
            currentIndex: i + 1,
            totalFiles: filesToUpload.length,
            progress,
          });
        });
        uploadedSlides.push({
          url: uploaded.url,
          caption: '',
          width: uploaded.width,
          height: uploaded.height,
          sizeBytes: uploaded.sizeBytes,
        });
      }
      setProjectForm((prev) => ({
        ...prev,
        caseStudyImages: [...prev.caseStudyImages, ...uploadedSlides],
      }));
      notifySaved(
        `Uploaded ${uploadedSlides.length} full-resolution case study board${
          uploadedSlides.length > 1 ? 's' : ''
        }.`
      );
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Case study image upload failed.'
      );
    } finally {
      setCaseUploadState(null);
    }
  };

  const moveCaseImage = (index: number, direction: -1 | 1) => {
    setProjectForm((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.caseStudyImages.length) return prev;
      const next = [...prev.caseStudyImages];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, caseStudyImages: next };
    });
  };

  const updateCaseImageCaption = (index: number, caption: string) => {
    setProjectForm((prev) => {
      const next = prev.caseStudyImages.map((item, idx) =>
        idx === index ? { ...item, caption } : item
      );
      return { ...prev, caseStudyImages: next };
    });
  };

  const removeCaseImage = (index: number) => {
    setProjectForm((prev) => ({
      ...prev,
      caseStudyImages: prev.caseStudyImages.filter((_, idx) => idx !== index),
    }));
  };

  const handleEditProject = (project: ProjectItem & { dbId?: number }) => {
    if (!project.dbId) return;
    setEditingProjectId(project.dbId);
    setProjectForm(projectToFormState(project));
    setConfirmDeleteProjectId(null);
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  const handleCancelEditProject = () => {
    setEditingProjectId(null);
    setProjectForm(createEmptyProjectForm());
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const deliverables = projectForm.deliverablesText
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
    const overviewPoints = projectForm.overviewPointsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
    const executionNotes = projectForm.executionNotesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
    const resultHighlights = projectForm.resultHighlightsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
    const outcomes = projectForm.outcomes
      .map((o) => ({ label: o.label.trim(), value: o.value.trim() }))
      .filter((o) => o.label && o.value)
      .slice(0, 8);

    const payload = {
      title: projectForm.title.trim(),
      quarter: projectForm.quarter.trim(),
      category: projectForm.category,
      tagline: projectForm.tagline.trim(),
      client: projectForm.client.trim(),
      role: projectForm.role.trim(),
      liveUrl: projectForm.liveUrl.trim(),
      icon: projectForm.icon.trim() || '🚀',
      accentColor: /^#[0-9A-Fa-f]{6}$/.test(projectForm.accentColor.trim())
        ? projectForm.accentColor.trim()
        : '#7DE917',
      fontName: projectForm.fontName.trim() || 'Plus Jakarta Sans',
      featured: projectForm.featured,
      summary: projectForm.summary.trim(),
      headlineMockup: projectForm.headlineMockup.trim() || undefined,
      sublineMockup: projectForm.sublineMockup.trim() || undefined,
      deliverables,
      outcomes,
      challenge: projectForm.challenge.trim(),
      solution: projectForm.solution.trim(),
      overviewPoints,
      executionNotes,
      resultsSummary: projectForm.resultsSummary.trim(),
      resultHighlights,
      coverImage: projectForm.coverImage.trim(),
      caseStudyImages: projectForm.caseStudyImages,
    };

    setSavingProject(true);
    try {
      if (editingProjectId) {
        const updated = await authorizedFetch(`/api/admin/projects/${editingProjectId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setProjects((prev) =>
          prev.map((p) => (p.dbId === editingProjectId ? updated : p))
        );
        setEditingProjectId(null);
        setProjectForm(createEmptyProjectForm());
        await onRefreshPublicData();
        notifySaved('Project & full case study saved to database.');
      } else {
        const created = await authorizedFetch('/api/admin/projects', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setProjects((prev) => [...prev, created]);
        setProjectForm(createEmptyProjectForm());
        await onRefreshPublicData();
        notifySaved('New portfolio project & case study published.');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to save project.');
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (dbId?: number) => {
    if (!dbId) return;
    try {
      await authorizedFetch(`/api/admin/projects/${dbId}`, { method: 'DELETE' });
      setProjects((prev) => prev.filter((p) => p.dbId !== dbId));
      if (editingProjectId === dbId) {
        handleCancelEditProject();
      }
      setConfirmDeleteProjectId(null);
      await onRefreshPublicData();
      notifySaved('Project removed.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to delete project.');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingImage(true);
    setAuthError(null);
    setBlogUploadProgress({ uploadedBytes: 0, totalBytes: file.size, percent: 0 });
    try {
      const uploaded = await uploadLargeCaseImage(file, (info) =>
        setBlogUploadProgress(info)
      );
      setNewPost((prev) => ({ ...prev, image: uploaded.url }));
      notifySaved(`Verified image uploaded (${formatFileSize(uploaded.sizeBytes)})`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
      setBlogUploadProgress(null);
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

      {/* Tab 3: My Recent Work & Full Case Study Studio */}
      {activeTab === 'projects' && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSaveProject}
            className="lg:col-span-7 rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 sm:p-7 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div>
                <h2 className="font-display text-xl font-medium text-white">
                  {editingProjectId
                    ? `Editing Case Study: ${projectForm.title || 'Project'}`
                    : 'Add Work & Full Case Study'}
                </h2>
                <p className="mt-1 text-xs text-[#9CA2AF]">
                  Upload full case study details and Behance-style high-res boards up to 100 MB each.
                </p>
              </div>
              {editingProjectId && (
                <button
                  type="button"
                  onClick={handleCancelEditProject}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#1B1E25] px-3.5 py-1.5 text-xs font-semibold text-white hover:border-[#7DE917]/50 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Cancel Edit</span>
                </button>
              )}
            </div>

            {/* Section 1: Core Identity */}
            <div className="space-y-3.5">
              <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7DE917]">
                1. Project Identity &amp; Role
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    placeholder="e.g. FinFlow X"
                    value={projectForm.title}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, title: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Tagline *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={140}
                    placeholder="e.g. Enterprise AI Financial Workspace"
                    value={projectForm.tagline}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, tagline: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Category *
                  </label>
                  <select
                    value={projectForm.category}
                    onChange={(e) =>
                      setProjectForm({
                        ...projectForm,
                        category: e.target.value as 'Fintech' | 'SaaS' | 'Agency' | 'Mobile',
                      })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                  >
                    <option value="SaaS" className="bg-[#14161B]">SaaS</option>
                    <option value="Fintech" className="bg-[#14161B]">Fintech</option>
                    <option value="Agency" className="bg-[#14161B]">Agency</option>
                    <option value="Mobile" className="bg-[#14161B]">Mobile</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Timeline *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={40}
                    placeholder="Q1 2026"
                    value={projectForm.quarter}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, quarter: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Client *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    placeholder="Client / Company"
                    value={projectForm.client}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, client: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Role *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    placeholder="Lead Product Designer"
                    value={projectForm.role}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, role: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-6">
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Live / Behance URL (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://www.behance.net/gallery/..."
                    value={projectForm.liveUrl}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, liveUrl: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Badge Icon
                  </label>
                  <input
                    type="text"
                    maxLength={8}
                    value={projectForm.icon}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, icon: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2.5 text-center text-sm text-white focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Accent Hex
                  </label>
                  <input
                    type="text"
                    maxLength={7}
                    value={projectForm.accentColor}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, accentColor: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-2.5 py-2.5 font-mono text-xs text-white focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="flex h-[42px] items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 text-xs font-semibold text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={projectForm.featured}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, featured: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#7DE917]"
                    />
                    <span>Featured</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Section 2: Cover Image Upload (up to 100MB) */}
            <div className="space-y-3 border-t border-white/[0.08] pt-5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7DE917]">
                  2. Cover / Card Thumbnail (Max 100 MB)
                </div>
                {projectForm.coverImage && (
                  <button
                    type="button"
                    onClick={() => setProjectForm({ ...projectForm, coverImage: '' })}
                    className="text-xs font-semibold text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    Remove cover
                  </button>
                )}
              </div>

              <div className="rounded-2xl border border-dashed border-white/[0.18] bg-[#1B1E25] p-4">
                <label className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-white/90 cursor-pointer">
                  <span className="inline-flex items-center gap-2">
                    <Upload className="h-4 w-4 text-[#7DE917]" />
                    <span>
                      {coverUploadProgress
                        ? `Uploading cover... ${coverUploadProgress.percent}% (${formatFileSize(
                            coverUploadProgress.uploadedBytes
                          )} / ${formatFileSize(coverUploadProgress.totalBytes)})`
                        : 'Select Cover Image (PNG, JPG, WEBP, GIF — up to 100 MB)'}
                    </span>
                  </span>
                  <span className="rounded-full bg-[#7DE917]/15 px-3 py-1 text-[11px] font-semibold text-[#7DE917]">
                    Browse file
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleCoverUpload}
                    disabled={Boolean(coverUploadProgress) || Boolean(caseUploadState)}
                    className="hidden"
                  />
                </label>

                {coverUploadProgress && (
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full bg-[#7DE917] transition-all duration-150"
                      style={{ width: `${coverUploadProgress.percent}%` }}
                    />
                  </div>
                )}

                {projectForm.coverImage && (
                  <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#14161B] p-2.5">
                    <img
                      src={projectForm.coverImage}
                      alt="Cover preview"
                      className="h-14 w-20 rounded-lg object-cover bg-black"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-white truncate">
                        Cover image active
                      </div>
                      <div className="text-[11px] text-white/45 truncate">
                        {projectForm.coverImage}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Section 3: Full Behance Case Study Boards (Multiple up to 100MB each) */}
            <div className="space-y-3 border-t border-white/[0.08] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7DE917]">
                  3. Full Case Study Images — Behance Long Boards (Up to 100 MB / file)
                </div>
                <span className="text-[11px] font-medium text-white/50 tabular-nums">
                  {projectForm.caseStudyImages.length} / 40 boards
                </span>
              </div>

              <div className="rounded-2xl border border-dashed border-[#7DE917]/35 bg-[#1B1E25] p-4">
                <label className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-white cursor-pointer">
                  <span className="inline-flex items-center gap-2.5">
                    <ImageIcon className="h-4 w-4 text-[#7DE917]" />
                    <span>
                      {caseUploadState
                        ? `Uploading (${caseUploadState.currentIndex}/${caseUploadState.totalFiles}): ${caseUploadState.filename}`
                        : 'Upload 1 or multiple full-resolution case study images (100 MB max per image)'}
                    </span>
                  </span>
                  <span className="rounded-full bg-[#7DE917] px-3.5 py-1 text-[11px] font-semibold text-[#0B0C0F]">
                    + Add Case Images
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleCaseImagesUpload}
                    disabled={Boolean(coverUploadProgress) || Boolean(caseUploadState)}
                    className="hidden"
                  />
                </label>

                {caseUploadState && (
                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-white/75 tabular-nums">
                      <span>
                        {formatFileSize(caseUploadState.progress.uploadedBytes)} /{' '}
                        {formatFileSize(caseUploadState.progress.totalBytes)}
                      </span>
                      <span className="font-semibold text-[#7DE917]">
                        {caseUploadState.progress.percent}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full bg-[#7DE917] transition-all duration-150"
                        style={{ width: `${caseUploadState.progress.percent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {projectForm.caseStudyImages.length > 0 && (
                <div className="space-y-2.5">
                  {projectForm.caseStudyImages.map((media, idx) => (
                    <div
                      key={`${media.url}-${idx}`}
                      className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-white/[0.08] bg-[#1B1E25] p-3"
                    >
                      <img
                        src={media.url}
                        alt={`Slide ${idx + 1}`}
                        className="h-16 w-24 shrink-0 rounded-lg object-cover object-top bg-black border border-white/[0.08]"
                      />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/55 tabular-nums">
                          <span className="font-semibold text-[#7DE917]">Board 0{idx + 1}</span>
                          {media.width && media.height ? (
                            <span>
                              · {media.width} × {media.height} px
                            </span>
                          ) : null}
                          {media.sizeBytes ? (
                            <span>· {formatFileSize(media.sizeBytes)}</span>
                          ) : null}
                        </div>
                        <input
                          type="text"
                          placeholder="Optional slide caption (leave empty for seamless Behance stack)"
                          value={media.caption || ''}
                          onChange={(e) => updateCaseImageCaption(idx, e.target.value)}
                          maxLength={240}
                          className="w-full rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-1.5 text-xs text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => moveCaseImage(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move slide up"
                          className="rounded-lg border border-white/[0.08] bg-[#14161B] p-1.5 text-white/70 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveCaseImage(idx, 1)}
                          disabled={idx === projectForm.caseStudyImages.length - 1}
                          aria-label="Move slide down"
                          className="rounded-lg border border-white/[0.08] bg-[#14161B] p-1.5 text-white/70 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCaseImage(idx)}
                          aria-label="Remove slide"
                          className="rounded-lg border border-white/[0.08] bg-[#14161B] p-1.5 text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Section 4: Full Case Study Narrative & Outcomes */}
            <div className="space-y-3.5 border-t border-white/[0.08] pt-5">
              <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7DE917]">
                4. Case Study Narrative, Deliverables &amp; Outcomes
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-white/75 mb-1">
                  Executive Summary * (shown on project cards &amp; top of case study)
                </label>
                <textarea
                  rows={2}
                  required
                  minLength={10}
                  maxLength={800}
                  placeholder="Concise project overview and design outcome..."
                  value={projectForm.summary}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, summary: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    The Brief / Challenge
                  </label>
                  <textarea
                    rows={3}
                    maxLength={2000}
                    placeholder="What problem, friction, or goal did the client face?"
                    value={projectForm.challenge}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, challenge: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Approach / Solution
                  </label>
                  <textarea
                    rows={3}
                    maxLength={2000}
                    placeholder="How did you research, architect, and design the solution?"
                    value={projectForm.solution}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, solution: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Deliverables (one per line or comma separated)
                  </label>
                  <textarea
                    rows={3}
                    placeholder={'UX Research\nProduct Design\nDesign System'}
                    value={projectForm.deliverablesText}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, deliverablesText: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2 text-xs text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Key Craft / Overview Points (one per line)
                  </label>
                  <textarea
                    rows={3}
                    placeholder={'Mapped full onboarding funnel\nBuilt modular Figma token library'}
                    value={projectForm.overviewPointsText}
                    onChange={(e) =>
                      setProjectForm({
                        ...projectForm,
                        overviewPointsText: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2 text-xs text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-white/75 mb-1">
                  Execution Notes (one paragraph per line)
                </label>
                <textarea
                  rows={2}
                  placeholder="Detailed craft, prototyping, or collaboration notes..."
                  value={projectForm.executionNotesText}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      executionNotesText: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2 text-xs text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Results Summary
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1500}
                    placeholder="High-level impact after launch..."
                    value={projectForm.resultsSummary}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, resultsSummary: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2 text-xs text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Result Highlights (one bullet per line)
                  </label>
                  <textarea
                    rows={3}
                    placeholder={'+42% faster task completion\nShipped across iOS, Android & Web'}
                    value={projectForm.resultHighlightsText}
                    onChange={(e) =>
                      setProjectForm({
                        ...projectForm,
                        resultHighlightsText: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2 text-xs text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
              </div>

              {/* Outcome KPIs */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-white/75">
                    Headline Outcome Metrics (KPIs)
                  </label>
                  {projectForm.outcomes.length < 6 && (
                    <button
                      type="button"
                      onClick={() =>
                        setProjectForm({
                          ...projectForm,
                          outcomes: [...projectForm.outcomes, { value: '', label: '' }],
                        })
                      }
                      className="text-[11px] font-semibold text-[#7DE917] hover:underline cursor-pointer"
                    >
                      + Add Metric
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {projectForm.outcomes.map((outcome, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-white/[0.08] bg-[#1B1E25] p-2.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          placeholder="+42%"
                          maxLength={40}
                          value={outcome.value}
                          onChange={(e) => {
                            const next = [...projectForm.outcomes];
                            next[idx] = { ...next[idx], value: e.target.value };
                            setProjectForm({ ...projectForm, outcomes: next });
                          }}
                          className="w-full rounded-lg border border-white/[0.08] bg-[#14161B] px-2.5 py-1 text-xs font-bold text-[#7DE917] focus:border-[#7DE917] focus:outline-none"
                        />
                        {projectForm.outcomes.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setProjectForm({
                                ...projectForm,
                                outcomes: projectForm.outcomes.filter((_, i) => i !== idx),
                              })
                            }
                            aria-label="Remove KPI"
                            className="text-white/40 hover:text-rose-400 cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="Metric label"
                        maxLength={60}
                        value={outcome.label}
                        onChange={(e) => {
                          const next = [...projectForm.outcomes];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setProjectForm({ ...projectForm, outcomes: next });
                        }}
                        className="w-full rounded-lg border border-white/[0.08] bg-[#14161B] px-2.5 py-1 text-[11px] text-white focus:border-[#7DE917] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Primary Font Name
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={projectForm.fontName}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, fontName: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Quote / Pull Headline (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    placeholder="Short launch headline..."
                    value={projectForm.headlineMockup}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, headlineMockup: e.target.value })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2 text-xs text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={
                  savingProject ||
                  Boolean(coverUploadProgress) ||
                  Boolean(caseUploadState)
                }
                className="flex-1 rounded-full bg-[#7DE917] py-3 px-6 text-sm font-semibold text-[#0B0C0F] transition-colors hover:bg-[#93F334] disabled:opacity-50 cursor-pointer"
              >
                {savingProject
                  ? 'Saving Case Study...'
                  : editingProjectId
                  ? 'Save Changes to Work'
                  : 'Publish Work & Case Study'}
              </button>
              {editingProjectId && (
                <button
                  type="button"
                  onClick={handleCancelEditProject}
                  className="rounded-full border border-white/15 bg-[#1B1E25] px-5 py-3 text-sm font-semibold text-white hover:border-white/35 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Right Column: Published Projects List */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-medium text-white">
                My Recent Work ({projects.length})
              </h3>
              <span className="text-[11px] text-[#9CA2AF]">
                Click Edit to upload full details or 100 MB images
              </span>
            </div>

            {projects.map((p) => {
              const previewImg = p.coverImage || p.caseStudyImages?.[0]?.url;
              const boardCount = p.caseStudyImages?.length || 0;
              const isEditing = editingProjectId === p.dbId;
              const isConfirmingDelete = confirmDeleteProjectId === p.dbId;
              return (
                <div
                  key={p.id}
                  className={`rounded-2xl border p-4 transition-colors ${
                    isEditing
                      ? 'border-[#7DE917] bg-[#1B1E25]'
                      : 'border-white/[0.08] bg-[#14161B]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      {previewImg ? (
                        <img
                          src={previewImg}
                          alt={p.title}
                          className="h-12 w-16 shrink-0 rounded-xl object-cover object-top border border-white/10 bg-black"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#1B1E25] text-lg">
                          {p.icon}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-display text-sm font-semibold text-white truncate">
                          {p.title}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#9CA2AF]">
                          {p.category} · {p.quarter}
                          {boardCount > 0 ? ` · ${boardCount} full image${boardCount > 1 ? 's' : ''}` : ''}
                        </div>
                        <p className="mt-1 text-xs text-white/55 line-clamp-1">
                          {p.summary}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditProject(p)}
                        className="inline-flex items-center gap-1 rounded-full border border-white/[0.12] bg-[#1B1E25] px-3 py-1.5 text-[11px] font-semibold text-white hover:border-[#7DE917] hover:text-[#7DE917] cursor-pointer"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>Edit</span>
                      </button>

                      {isConfirmingDelete ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(p.dbId)}
                          className="rounded-full bg-rose-500 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-rose-400 cursor-pointer"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteProjectId(p.dbId ?? null)}
                          aria-label={`Delete ${p.title}`}
                          className="rounded-full p-1.5 text-white/45 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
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
                  {uploadingImage && blogUploadProgress
                    ? `Uploading cover... ${blogUploadProgress.percent}%`
                    : 'Upload approved PNG/JPG/WEBP/GIF cover (max 100MB)'}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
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
        <div className="mt-8 space-y-6">
          {storageInfo && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-white/45">
                  Media Storage
                </div>
                <div className="mt-1 font-display text-base font-medium text-white">
                  {storageInfo.provider === 'vercel-blob'
                    ? 'Vercel Blob Storage (100 MB Direct)'
                    : storageInfo.provider === 'supabase-storage'
                    ? 'Supabase Storage CDN (100 MB Direct)'
                    : 'Local Studio Disk (Chunked 100 MB)'}
                </div>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-white/45">
                  PostgreSQL Database
                </div>
                <div className="mt-1 font-display text-base font-medium text-white">
                  {storageInfo.database === 'supabase-postgres'
                    ? 'Supabase PostgreSQL'
                    : storageInfo.database === 'vercel-postgres'
                    ? 'Vercel Postgres / Neon'
                    : 'Cloud SQL PostgreSQL'}
                </div>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-white/45">
                  Firebase Owner Auth
                </div>
                <div className="mt-1 font-display text-base font-medium text-white">
                  shripal-portfolio-cms
                </div>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-white/45">
                  Server Runtime
                </div>
                <div className="mt-1 font-display text-base font-medium text-[#7DE917]">
                  {storageInfo.runtime === 'vercel'
                    ? 'Vercel Serverless Edge + API'
                    : 'Node.js Express Server'}
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-medium text-white">
              Security Activity & Audit Trail
            </h2>
            <button
              type="button"
              onClick={handleSyncDatabase}
              disabled={syncingDb}
              className="inline-flex items-center gap-2 rounded-full border border-[#7DE917]/40 bg-[#1B1E25] px-4 py-2 text-xs font-semibold text-[#7DE917] transition-colors hover:bg-[#7DE917] hover:text-[#0B0C0F] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncingDb ? 'animate-spin' : ''}`} />
              <span>{syncingDb ? 'Syncing Schema...' : 'Verify & Sync Database'}</span>
            </button>
          </div>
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
