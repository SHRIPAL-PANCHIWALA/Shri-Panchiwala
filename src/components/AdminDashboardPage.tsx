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
  BarChart3,
  Briefcase,
  Check,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  FolderPlus,
  Globe,
  Globe2,
  Image as ImageIcon,
  Inbox,
  Layers,
  LogOut,
  MessageSquareQuote,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  BlogPost,
  CaseStudyMediaItem,
  CommunityPlatformItem,
  DEFAULT_EXTENDED_SITE_CONTENT,
  DEFAULT_FIGMA_COMMUNITY,
  ExtendedSiteContent,
  FigmaCommunityConfig,
  FigmaCommunityResource,
  ProjectItem,
} from '../data/portfolioData';
import type { SiteSettingsRecord, TrustedCompanyRecord } from '../db/repository';
import { OWNER_ADMIN_EMAIL, auth, googleAuthProvider } from '../lib/firebase';
import {
  formatFileSize,
  uploadLargeCaseImage,
  UploadProgressInfo,
} from '../lib/mediaUpload';
import {
  OwnerMemorySession,
  clearOwnerMemorySession,
  getOwnerMemorySession,
  setOwnerMemorySession,
  subscribeOwnerMemorySession,
} from '../lib/ownerSession';
import { UpworkTestimonialsCard } from './UpworkTestimonialsCard';
import { AdminAnalyticsTab } from './AdminAnalyticsTab';
import { GeoTrackerPage } from './geo/GeoTrackerPage';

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

type AdminTab =
  | 'enquiries'
  | 'analytics'
  | 'geo'
  | 'profile'
  | 'projects'
  | 'services'
  | 'testimonials'
  | 'blog'
  | 'seo'
  | 'security';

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
  const [ownerSession, setOwnerSession] = useState<OwnerMemorySession | null>(
    getOwnerMemorySession()
  );
  const [authChecking, setAuthChecking] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'loading' | 'setup-required' | 'password' | 'env-passcode'>('loading');
  const [ownerEmailInput, setOwnerEmailInput] = useState(OWNER_ADMIN_EMAIL);
  const [ownerPasswordInput, setOwnerPasswordInput] = useState('');
  const [ownerConfirmInput, setOwnerConfirmInput] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);
  const [newSecurityPassword, setNewSecurityPassword] = useState('');
  const [confirmSecurityPassword, setConfirmSecurityPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('enquiries');
  const [loadingData, setLoadingData] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [settingsForm, setSettingsForm] = useState<SiteSettingsRecord | null>(null);
  const [siteContentForm, setSiteContentForm] = useState<ExtendedSiteContent>(
    DEFAULT_EXTENDED_SITE_CONTENT
  );
  const [savingSiteContent, setSavingSiteContent] = useState(false);
  const [syncingCommunity, setSyncingCommunity] = useState(false);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [projects, setProjects] = useState<(ProjectItem & { dbId?: number })[]>([]);
  const [posts, setPosts] = useState<(BlogPost & { dbId?: number; published?: boolean })[]>([]);
  const [trustedCompanies, setTrustedCompanies] = useState<TrustedCompanyRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [storageInfo, setStorageInfo] = useState<{
    provider: 'vercel-blob' | 'supabase-storage' | 'local-disk';
    database: 'supabase-postgres' | 'vercel-postgres' | 'cloud-sql';
    runtime: 'vercel' | 'node';
  } | null>(null);
  const [syncingDb, setSyncingDb] = useState(false);
  const [uploadingAssetField, setUploadingAssetField] = useState<string | null>(null);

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

  // Blog article state (create & edit)
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [confirmDeletePostId, setConfirmDeletePostId] = useState<number | null>(null);
  const [savingPost, setSavingPost] = useState(false);
  const [newPost, setNewPost] = useState({
    title: '',
    category: 'Articles' as 'Articles' | 'Resources' | 'News',
    readTime: '5 min read',
    image: '/src/assets/images/blog_design_tool_studio_1796320182393.jpg',
    excerpt: '',
    bodyParagraph: '',
    pullQuote: '',
    takeawaysText: '',
    seoTitle: '',
    seoDescription: '',
    published: true,
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [blogUploadProgress, setBlogUploadProgress] = useState<UploadProgressInfo | null>(null);

  // Trusted company add form state
  const [newTrustedCompany, setNewTrustedCompany] = useState({
    name: '',
    logoUrl: '',
    websiteUrl: '',
    category: 'Partner',
  });
  const [savingTrusted, setSavingTrusted] = useState(false);

  const authorizedFetch = useCallback(
    async <T = any>(url: string, options: RequestInit = {}): Promise<T> => {
      const memoryToken = getOwnerMemorySession()?.token;
      const current = auth.currentUser;
      if (!memoryToken && !current) {
        throw new Error('Please sign in first.');
      }
      const idToken = memoryToken || (await current!.getIdToken());
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
          Authorization: `Bearer ${idToken}`,
        },
      });
      const rawText = await response.text().catch(() => '');
      let data: Record<string, unknown> = {};
      if (rawText) {
        try {
          data = JSON.parse(rawText) as Record<string, unknown>;
        } catch {
          data = {};
        }
      }
      if (!response.ok) {
        const serverError = typeof data.error === 'string' && data.error.trim() ? data.error : '';
        const err = new Error(
          serverError || `Server error (${response.status}) while calling ${url}.`
        ) as Error & { status?: number };
        err.status = response.status;
        throw err;
      }
      return data as T;
    },
    []
  );

  const loadAuthOptions = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/options');
      if (!res.ok) {
        setAuthMode('password');
        return;
      }
      const json = (await res.json()) as {
        mode?: 'setup-required' | 'password' | 'env-passcode';
      };
      setAuthMode(json.mode || 'password');
    } catch {
      setAuthMode('password');
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoadingData(true);
    setAuthError(null);
    try {
      const me = (await authorizedFetch('/api/auth/me')) as { role?: string };
      setUserRole(me.role || null);
      if (me.role !== 'admin') {
        clearOwnerMemorySession();
        await signOut(auth).catch(() => {});
        setUserRole(null);
        setAuthError(
          'Access denied. This private CMS is restricted exclusively to the site owner.'
        );
        return;
      }

      const data = (await authorizedFetch('/api/admin/overview')) as {
        settings: SiteSettingsRecord;
        extendedContent?: ExtendedSiteContent;
        enquiries?: EnquiryRecord[];
        subscribers?: SubscriberRecord[];
        projects?: (ProjectItem & { dbId?: number })[];
        posts?: (BlogPost & { dbId?: number; published?: boolean })[];
        trustedCompanies?: TrustedCompanyRecord[];
        auditLogs?: AuditLogRecord[];
        storageInfo?: {
          provider: 'vercel-blob' | 'supabase-storage' | 'local-disk';
          database: 'supabase-postgres' | 'vercel-postgres' | 'cloud-sql';
          runtime: 'vercel' | 'node';
        } | null;
      };
      setSettingsForm(data.settings);
      if (data.extendedContent) {
        const fc = data.extendedContent.figmaCommunity;
        setSiteContentForm({
          ...data.extendedContent,
          figmaCommunity: fc
            ? {
                ...DEFAULT_FIGMA_COMMUNITY,
                ...fc,
                secondaryProfileUrl:
                  fc.secondaryProfileUrl ||
                  DEFAULT_FIGMA_COMMUNITY.secondaryProfileUrl,
                secondaryProfileHandle:
                  fc.secondaryProfileHandle ||
                  DEFAULT_FIGMA_COMMUNITY.secondaryProfileHandle,
                resources: Array.isArray(fc.resources)
                  ? fc.resources
                  : DEFAULT_FIGMA_COMMUNITY.resources,
                behanceHandle:
                  fc.behanceHandle || DEFAULT_FIGMA_COMMUNITY.behanceHandle,
                behanceItems: Array.isArray(fc.behanceItems) ? fc.behanceItems : [],
                dribbbleHandle:
                  fc.dribbbleHandle || DEFAULT_FIGMA_COMMUNITY.dribbbleHandle,
                dribbbleItems: Array.isArray(fc.dribbbleItems)
                  ? fc.dribbbleItems
                  : [],
              }
            : DEFAULT_FIGMA_COMMUNITY,
        });
      }
      setEnquiries(data.enquiries || []);
      setSubscribers(data.subscribers || []);
      setProjects(data.projects || []);
      setPosts(data.posts || []);
      setTrustedCompanies(data.trustedCompanies || []);
      setAuditLogs(data.auditLogs || []);
      setStorageInfo(data.storageInfo || null);
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 401 || status === 403) {
        clearOwnerMemorySession();
        await signOut(auth).catch(() => {});
      }
      setUserRole(null);
      setSettingsForm(null);
      setAuthError(err instanceof Error ? err.message : 'Unable to verify owner session.');
    } finally {
      setLoadingData(false);
    }
  }, [authorizedFetch]);

  useEffect(() => {
    void loadAuthOptions();
    const unsubOwner = subscribeOwnerMemorySession((session) => {
      setOwnerSession(session);
      if (session?.token) {
        setAuthChecking(false);
        void loadDashboard();
      }
    });
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthChecking(false);
      if (user || getOwnerMemorySession()?.token) {
        void loadDashboard();
      } else {
        setUserRole(null);
      }
    });
    return () => {
      unsubOwner();
      unsub();
    };
  }, [loadAuthOptions, loadDashboard]);

  const handlePasswordAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmittingAuth(true);
    const endpoint = authMode === 'setup-required' ? '/api/auth/setup' : '/api/auth/login';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          authMode === 'setup-required'
            ? {
                email: ownerEmailInput.trim(),
                password: ownerPasswordInput,
                confirmPassword: ownerConfirmInput,
              }
            : {
                email: ownerEmailInput.trim(),
                password: ownerPasswordInput,
              }
        ),
      });
      const rawText = await res.text().catch(() => '');
      let json: { token?: string; email?: string; error?: string } = {};
      if (rawText) {
        try {
          json = JSON.parse(rawText) as { token?: string; email?: string; error?: string };
        } catch {
          json = {};
        }
      }
      if (!res.ok || !json.token) {
        const fallbackHint = rawText && !rawText.trim().startsWith('<') ? `: ${rawText.slice(0, 120)}` : '';
        throw new Error(json.error || `Login failed (${res.status})${fallbackHint}.`);
      }
      setOwnerPasswordInput('');
      setOwnerConfirmInput('');
      setAuthMode(authMode === 'setup-required' ? 'password' : authMode);
      setOwnerMemorySession({
        token: json.token,
        email: json.email || ownerEmailInput.trim().toLowerCase(),
      });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleUpdateOwnerPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setUpdatingPassword(true);
    try {
      await authorizedFetch('/api/admin/security/password', {
        method: 'POST',
        body: JSON.stringify({
          newPassword: newSecurityPassword,
          confirmPassword: confirmSecurityPassword,
        }),
      });
      setNewSecurityPassword('');
      setConfirmSecurityPassword('');
      notifySaved('Owner dashboard password updated.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `Google Sign-In needs "${window.location.hostname}" added in Firebase Authorized Domains — or sign in directly above using your Owner Email & Password.`
        );
        return;
      }
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In was cancelled or blocked. Use Owner Email & Password above.'
      );
    }
  };

  const handleSignOut = async () => {
    clearOwnerMemorySession();
    await signOut(auth).catch(() => {});
    setSettingsForm(null);
    setUserRole(null);
    void loadAuthOptions();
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
    setAuthError(null);
    setSavingSiteContent(true);
    try {
      const [updatedSettings, updatedContent] = await Promise.all([
        authorizedFetch<SiteSettingsRecord>('/api/admin/settings', {
          method: 'PUT',
          body: JSON.stringify(settingsForm),
        }),
        authorizedFetch<ExtendedSiteContent>('/api/admin/site-content', {
          method: 'PUT',
          body: JSON.stringify(siteContentForm),
        }),
      ]);
      setSettingsForm(updatedSettings);
      setSiteContentForm(updatedContent);
      await onRefreshPublicData();
      notifySaved('All website settings, layout, copy & SEO saved to PostgreSQL.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Failed to save website configuration.');
    } finally {
      setSavingSiteContent(false);
    }
  };

  const handleSaveExtendedOnly = async (
    overrideContent?: ExtendedSiteContent,
    successLabel = 'Website section updated live.'
  ) => {
    setAuthError(null);
    setSavingSiteContent(true);
    try {
      const payload = overrideContent || siteContentForm;
      const updatedContent = await authorizedFetch<ExtendedSiteContent>(
        '/api/admin/site-content',
        {
          method: 'PUT',
          body: JSON.stringify(payload),
        }
      );
      setSiteContentForm(updatedContent);
      await onRefreshPublicData();
      notifySaved(successLabel);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Failed to update section.');
    } finally {
      setSavingSiteContent(false);
    }
  };

  const handleSiteMediaUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    targetField: 'logoUrl' | 'heroPortraitUrl' | 'deskWorkspaceUrl'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAuthError(null);
    setUploadingAssetField(targetField);
    try {
      const uploaded = await uploadLargeCaseImage(file);
      setSiteContentForm((prev) => ({ ...prev, [targetField]: uploaded.url }));
      notifySaved(`Uploaded image (${formatFileSize(uploaded.sizeBytes)}). Click Save to publish.`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Asset upload failed.');
    } finally {
      setUploadingAssetField(null);
    }
  };

  const handleTestimonialAvatarUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    idx: number
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAuthError(null);
    setUploadingAssetField(`testimonial-${idx}`);
    try {
      const uploaded = await uploadLargeCaseImage(file);
      setSiteContentForm((prev) => ({
        ...prev,
        testimonials: prev.testimonials.map((t, i) =>
          i === idx ? { ...t, avatar: uploaded.url } : t
        ),
      }));
      notifySaved('Avatar uploaded. Click Save Testimonials to publish.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Avatar upload failed.');
    } finally {
      setUploadingAssetField(null);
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

  const handleDeleteSubscriber = async (id: number) => {
    try {
      await authorizedFetch(`/api/admin/subscribers/${id}`, { method: 'DELETE' });
      setSubscribers((prev) => prev.filter((s) => s.id !== id));
      notifySaved('Subscriber removed.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to remove subscriber.');
    }
  };

  const exportCsvFile = (filename: string, headers: string[], rows: string[][]) => {
    const escapeCell = (val: string) =>
      `"${String(val ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;
    const csv = [
      headers.map(escapeCell).join(','),
      ...rows.map((r) => r.map(escapeCell).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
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

    const trimmedTitle = projectForm.title.trim();
    const trimmedQuarter = projectForm.quarter.trim();
    const trimmedTagline = projectForm.tagline.trim();
    const trimmedClient = projectForm.client.trim();
    const trimmedRole = projectForm.role.trim();
    const trimmedSummary = projectForm.summary.trim();

    if (
      trimmedTitle.length < 2 ||
      trimmedQuarter.length < 2 ||
      trimmedTagline.length < 2 ||
      trimmedClient.length < 2 ||
      trimmedRole.length < 2
    ) {
      setAuthError('Title, tagline, timeline, client, and role must each be at least 2 characters.');
      return;
    }
    if (trimmedSummary.length < 10) {
      setAuthError('Executive summary must be at least 10 characters.');
      return;
    }

    const sanitizedCaseStudyImages = projectForm.caseStudyImages
      .filter((media) => typeof media.url === 'string' && media.url.trim().length > 0)
      .slice(0, 40)
      .map((media) => {
        const clean: CaseStudyMediaItem = {
          url: media.url.trim(),
          caption: (media.caption || '').trim().slice(0, 240),
        };
        if (typeof media.width === 'number' && Number.isFinite(media.width) && media.width >= 0) {
          clean.width = Math.round(media.width);
        }
        if (typeof media.height === 'number' && Number.isFinite(media.height) && media.height >= 0) {
          clean.height = Math.round(media.height);
        }
        if (
          typeof media.sizeBytes === 'number' &&
          Number.isFinite(media.sizeBytes) &&
          media.sizeBytes >= 0
        ) {
          clean.sizeBytes = Math.round(media.sizeBytes);
        }
        return clean;
      });

    const payload = {
      title: trimmedTitle,
      quarter: trimmedQuarter,
      category: projectForm.category,
      tagline: trimmedTagline,
      client: trimmedClient,
      role: trimmedRole,
      liveUrl: projectForm.liveUrl.trim(),
      icon: projectForm.icon.trim() || '🚀',
      accentColor: /^#[0-9A-Fa-f]{6}$/.test(projectForm.accentColor.trim())
        ? projectForm.accentColor.trim()
        : '#7DE917',
      fontName: projectForm.fontName.trim() || 'Plus Jakarta Sans',
      featured: projectForm.featured,
      summary: trimmedSummary,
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
      caseStudyImages: sanitizedCaseStudyImages,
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

  const resetBlogForm = () => {
    setEditingPostId(null);
    setNewPost({
      title: '',
      category: 'Articles',
      readTime: '5 min read',
      image: '/src/assets/images/blog_design_tool_studio_1796320182393.jpg',
      excerpt: '',
      bodyParagraph: '',
      pullQuote: '',
      takeawaysText: '',
      seoTitle: '',
      seoDescription: '',
      published: true,
    });
  };

  const handleEditBlogPost = (post: BlogPost & { dbId?: number; published?: boolean }) => {
    if (!post.dbId) return;
    setEditingPostId(post.dbId);
    setConfirmDeletePostId(null);
    setNewPost({
      title: post.title || '',
      category: post.category || 'Articles',
      readTime: post.readTime || '5 min read',
      image: post.image || '/src/assets/images/blog_design_tool_studio_1796320182393.jpg',
      excerpt: post.excerpt || '',
      bodyParagraph: post.paragraphs?.[0] || post.excerpt || '',
      pullQuote: post.pullQuote || '',
      takeawaysText: (post.takeaways || []).join('\n'),
      seoTitle: '',
      seoDescription: '',
      published: post.published !== false,
    });
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  const handleCreateOrUpdateBlogPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSavingPost(true);
    const takeaways = newPost.takeawaysText
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 12);
    const payload = {
      title: newPost.title.trim(),
      category: newPost.category,
      readTime: newPost.readTime.trim(),
      image: newPost.image.trim(),
      excerpt: newPost.excerpt.trim(),
      bodyParagraph: newPost.bodyParagraph.trim(),
      pullQuote: newPost.pullQuote.trim(),
      takeaways: takeaways.length > 0 ? takeaways : undefined,
      seoTitle: newPost.seoTitle.trim() || undefined,
      seoDescription: newPost.seoDescription.trim() || undefined,
      published: newPost.published,
    };

    try {
      if (editingPostId) {
        const updated = await authorizedFetch<BlogPost & { dbId?: number; published?: boolean }>(
          `/api/admin/posts/${editingPostId}`,
          {
            method: 'PUT',
            body: JSON.stringify(payload),
          }
        );
        setPosts((prev) => prev.map((p) => (p.dbId === editingPostId ? updated : p)));
        resetBlogForm();
        await onRefreshPublicData();
        notifySaved('Blog article updated & sitemap synced.');
      } else {
        const created = await authorizedFetch<BlogPost & { dbId?: number; published?: boolean }>(
          '/api/admin/posts',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          }
        );
        setPosts((prev) => [created, ...prev]);
        resetBlogForm();
        await onRefreshPublicData();
        notifySaved('Blog article published & added to sitemap.');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to save article.');
    } finally {
      setSavingPost(false);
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

  const handleDeleteBlogPost = async (dbId?: number) => {
    if (!dbId) return;
    try {
      await authorizedFetch(`/api/admin/posts/${dbId}`, { method: 'DELETE' });
      setPosts((prev) => prev.filter((p) => p.dbId !== dbId));
      if (editingPostId === dbId) resetBlogForm();
      setConfirmDeletePostId(null);
      await onRefreshPublicData();
      notifySaved('Blog article deleted.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to delete article.');
    }
  };

  const handleAddTrustedCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrustedCompany.name.trim() || !newTrustedCompany.logoUrl.trim()) {
      setAuthError('Enter company name and upload a logo first.');
      return;
    }
    setSavingTrusted(true);
    try {
      const created = await authorizedFetch<TrustedCompanyRecord>(
        '/api/admin/trusted-companies',
        {
          method: 'POST',
          body: JSON.stringify({
            name: newTrustedCompany.name.trim(),
            logoUrl: newTrustedCompany.logoUrl.trim(),
            websiteUrl: newTrustedCompany.websiteUrl.trim(),
            category: newTrustedCompany.category.trim() || 'Partner',
            sortOrder: trustedCompanies.length,
          }),
        }
      );
      setTrustedCompanies((prev) => [...prev, created]);
      setNewTrustedCompany({ name: '', logoUrl: '', websiteUrl: '', category: 'Partner' });
      await onRefreshPublicData();
      notifySaved('Trusted company added.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to add trusted company.');
    } finally {
      setSavingTrusted(false);
    }
  };

  const handleDeleteTrustedCompany = async (id: number) => {
    try {
      await authorizedFetch(`/api/admin/trusted-companies/${id}`, { method: 'DELETE' });
      setTrustedCompanies((prev) => prev.filter((c) => c.id !== id));
      await onRefreshPublicData();
      notifySaved('Trusted company removed.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to remove company.');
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

  const hasActiveAuth = Boolean(ownerSession?.token || firebaseUser);
  const authenticatedEmail = ownerSession?.email || firebaseUser?.email || OWNER_ADMIN_EMAIL;

  if (!hasActiveAuth || userRole !== 'admin') {
    return (
      <div className="mx-auto max-w-[540px] px-5 py-16 sm:py-24">
        <div className="rounded-[28px] border border-white/[0.08] bg-[#14161B] p-8 sm:p-10 shadow-[0_24px_65px_rgba(0,0,0,0.45)]">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#7DE917]/25 bg-[#1B1E25] text-[#7DE917]">
              <Shield className="h-6 w-6" />
            </div>
            <h1 className="mt-5 font-display text-2xl sm:text-3xl font-medium tracking-tight text-white">
              Private Owner Workspace
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#9CA2AF]">
              Restricted solely to Shripal Panchiwala. Sign in with your owner password or Google account.
            </p>
          </div>

          {authError && (
            <div className="mt-5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300 text-center">
              {authError}
            </div>
          )}

          {!hasActiveAuth ? (
            <div className="mt-6 space-y-5">
              <form onSubmit={handlePasswordAuthSubmit} className="space-y-3.5 text-left">
                <div className="rounded-xl border border-[#7DE917]/20 bg-[#1B1E25]/80 px-3.5 py-2.5 text-xs text-[#9CA2AF]">
                  {authMode === 'setup-required' ? (
                    <span>
                      <strong className="text-[#7DE917]">First-Time Setup:</strong> Choose a password (min 8 characters) for{' '}
                      <span className="text-white">{OWNER_ADMIN_EMAIL}</span> to unlock your CMS immediately.
                    </span>
                  ) : authMode === 'env-passcode' ? (
                    <span>
                      Enter your owner email and configured <strong className="text-white">ADMIN_PASSCODE</strong>.
                    </span>
                  ) : (
                    <span>
                      Sign in directly using your owner email &amp; password (works even when popups are blocked).
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    Owner Email
                  </label>
                  <input
                    type="email"
                    required
                    value={ownerEmailInput}
                    onChange={(e) => setOwnerEmailInput(e.target.value)}
                    placeholder={OWNER_ADMIN_EMAIL}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-white/75 mb-1">
                    {authMode === 'setup-required'
                      ? 'Create Owner Password (min 8 chars)'
                      : authMode === 'env-passcode'
                      ? 'Owner Passcode'
                      : 'Owner Password'}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={authMode === 'setup-required' ? 8 : 1}
                    value={ownerPasswordInput}
                    onChange={(e) => setOwnerPasswordInput(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                  />
                </div>

                {authMode === 'setup-required' && (
                  <div>
                    <label className="block text-[11px] font-semibold text-white/75 mb-1">
                      Confirm Owner Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={ownerConfirmInput}
                      onChange={(e) => setOwnerConfirmInput(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submittingAuth || authMode === 'loading'}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#7DE917] px-6 py-3 text-sm font-semibold text-[#0B0C0F] transition-all hover:bg-[#93F334] disabled:opacity-50 cursor-pointer"
                >
                  <span>
                    {submittingAuth
                      ? 'Verifying...'
                      : authMode === 'setup-required'
                      ? 'Set Owner Password & Enter CMS'
                      : 'Sign In to Owner CMS'}
                  </span>
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-white/[0.08]" />
                <span className="mx-3 text-[11px] font-medium uppercase tracking-wider text-white/40">
                  or
                </span>
                <div className="flex-grow border-t border-white/[0.08]" />
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-white/[0.14] bg-[#1B1E25] px-6 py-3 text-sm font-semibold text-white transition-all hover:border-[#7DE917]/60 hover:bg-[#222630] cursor-pointer"
              >
                <span>Owner Sign-In with Google</span>
              </button>
            </div>
          ) : (
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={loadDashboard}
                disabled={loadingData}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#7DE917] px-5 py-2.5 text-xs font-semibold text-[#0B0C0F] hover:bg-[#93F334] disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                <span>{loadingData ? 'Connecting...' : 'Retry Connection'}</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-[#1B1E25] px-5 py-2.5 text-xs font-semibold text-white hover:border-[#7DE917]/50 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onNavigateHome}
            className="mt-6 block w-full text-center text-xs font-semibold text-[#9CA2AF] hover:text-[#7DE917] cursor-pointer"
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
            Admin Authenticated ({authenticatedEmail})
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
          { id: 'analytics' as const, label: 'Analytics', icon: BarChart3 },
          { id: 'geo' as const, label: 'GEO & AEO', icon: Globe2 },
          { id: 'profile' as const, label: 'Full Site Control', icon: FileText },
          { id: 'projects' as const, label: `Projects (${projects.length})`, icon: FolderPlus },
          { id: 'services' as const, label: 'Services & Brands', icon: Briefcase },
          {
            id: 'testimonials' as const,
            label: `Reviews & FAQs (${siteContentForm.testimonials.length})`,
            icon: MessageSquareQuote,
          },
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-medium text-white">
                Contact Enquiries
              </h2>
              {enquiries.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    exportCsvFile(
                      'enquiries.csv',
                      ['ID', 'Name', 'Email', 'Phone', 'Company', 'Service', 'Subject', 'Message', 'Status', 'Created'],
                      enquiries.map((e) => [
                        String(e.id),
                        e.fullName,
                        e.email,
                        e.phone,
                        e.company,
                        e.service,
                        e.subject,
                        e.message,
                        e.status,
                        e.createdAt,
                      ])
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#14161B] px-3.5 py-1.5 text-xs font-semibold text-white hover:border-[#7DE917]/50 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-[#7DE917]" />
                  <span>Export CSV</span>
                </button>
              )}
            </div>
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
                        {item.company ? ` · ${item.company}` : ''}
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
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-medium text-white">
                Subscribers ({subscribers.length})
              </h2>
              {subscribers.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    exportCsvFile(
                      'subscribers.csv',
                      ['ID', 'Email', 'Subscribed At'],
                      subscribers.map((s) => [String(s.id), s.email, s.createdAt])
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#14161B] px-3 py-1 text-[11px] font-semibold text-white hover:border-[#7DE917]/50 cursor-pointer"
                >
                  <Download className="h-3 w-3 text-[#7DE917]" />
                  <span>CSV</span>
                </button>
              )}
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-5 space-y-2.5">
              {subscribers.length === 0 ? (
                <p className="text-xs text-[#9CA2AF]">No subscribers yet.</p>
              ) : (
                subscribers.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between gap-2 text-xs border-b border-white/[0.06] pb-2 last:border-none last:pb-0"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-white truncate">{sub.email}</div>
                      <div className="text-[10px] text-white/45">
                        {new Date(sub.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSubscriber(sub.id)}
                      aria-label={`Remove ${sub.email}`}
                      className="rounded-full p-1 text-white/40 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Full Website Control (Identity, Hero, Media, About, Career, Visibility, CTA & Footer) */}
      {activeTab === 'profile' && settingsForm && (
        <form onSubmit={handleSaveSettings} className="mt-8 space-y-6">
          {/* Top Save Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[#7DE917]/30 bg-[#14161B] px-6 py-4">
            <div>
              <h2 className="font-display text-lg font-medium text-white">
                Complete Website Control
              </h2>
              <p className="text-xs text-[#9CA2AF]">
                Edit branding, photos, hero showcases, about timeline, visibility toggles, CTA banner &amp; footer copy in real time.
              </p>
            </div>
            <button
              type="submit"
              disabled={savingSiteContent}
              className="rounded-full bg-[#7DE917] px-6 py-2.5 text-sm font-semibold text-[#0B0C0F] transition-colors hover:bg-[#93F334] disabled:opacity-50 cursor-pointer"
            >
              {savingSiteContent ? 'Saving...' : 'Save All Website Changes'}
            </button>
          </div>

          {/* 1. Brand Identity, Contact & Socials */}
          <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 sm:p-8 space-y-4">
            <h3 className="font-display text-base font-semibold text-[#7DE917]">
              1. Brand Identity, Contact &amp; Social Profiles
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Brand / Studio Name
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.brandName}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, brandName: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.fullName}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, fullName: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Role Title
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.roleTitle}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, roleTitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Contact Email
                </label>
                <input
                  type="email"
                  required
                  value={settingsForm.email}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, email: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={settingsForm.phone}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, phone: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.location}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, location: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Dribbble URL
                </label>
                <input
                  type="url"
                  required
                  value={settingsForm.dribbbleUrl}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, dribbbleUrl: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Behance URL
                </label>
                <input
                  type="url"
                  required
                  value={settingsForm.behanceUrl}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, behanceUrl: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  LinkedIn URL
                </label>
                <input
                  type="url"
                  required
                  value={settingsForm.linkedinUrl}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, linkedinUrl: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 2. Photos & Studio Media Assets */}
          <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 sm:p-8 space-y-4">
            <h3 className="font-display text-base font-semibold text-[#7DE917]">
              2. Website Photos &amp; Brand Logo
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {(
                [
                  { key: 'logoUrl', label: 'Brand Logo Image' },
                  { key: 'heroPortraitUrl', label: 'Hero Portrait Photo' },
                  { key: 'deskWorkspaceUrl', label: 'Workspace Desk Photo' },
                ] as const
              ).map((asset) => (
                <div
                  key={asset.key}
                  className="rounded-2xl border border-white/[0.08] bg-[#1B1E25] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">{asset.label}</span>
                    {uploadingAssetField === asset.key && (
                      <span className="text-[11px] text-[#7DE917]">Uploading...</span>
                    )}
                  </div>
                  {siteContentForm[asset.key] && (
                    <img
                      src={siteContentForm[asset.key]}
                      alt={asset.label}
                      className="h-28 w-full rounded-xl object-cover border border-white/10 bg-[#0B0C0F]"
                    />
                  )}
                  <label className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#7DE917]/40 bg-[#14161B] px-3 py-2 text-xs font-semibold text-[#7DE917] hover:bg-[#7DE917]/10 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload / Replace</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(e) => handleSiteMediaUpload(e, asset.key)}
                      className="hidden"
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Homepage Section Visibility Switches */}
          <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-[#7DE917]" />
              <h3 className="font-display text-base font-semibold text-[#7DE917]">
                3. Homepage Section Visibility Controls
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {(
                [
                  ['heroShowcases', 'Hero Showcase Strip'],
                  ['about', 'About & Story Section'],
                  ['projects', 'Recent Work Portfolio'],
                  ['featuredBrands', 'Featured Brands Bar'],
                  ['services', 'Services Capabilities Grid'],
                  ['testimonials', 'Client Testimonials'],
                  ['ctaBanner', 'Bottom Collaboration CTA'],
                ] as const
              ).map(([visKey, visLabel]) => (
                <label
                  key={visKey}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#1B1E25] px-4 py-3 text-xs font-semibold text-white cursor-pointer"
                >
                  <span>{visLabel}</span>
                  <input
                    type="checkbox"
                    checked={siteContentForm.sectionVisibility[visKey]}
                    onChange={(e) =>
                      setSiteContentForm({
                        ...siteContentForm,
                        sectionVisibility: {
                          ...siteContentForm.sectionVisibility,
                          [visKey]: e.target.checked,
                        },
                      })
                    }
                    className="h-4 w-4 accent-[#7DE917]"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* 4. Hero Section, Availability & Showcase Strip */}
          <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 sm:p-8 space-y-4">
            <h3 className="font-display text-base font-semibold text-[#7DE917]">
              4. Hero Section, Availability Badge &amp; Showcase Strip
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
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
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Availability Status Badge
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={siteContentForm.availabilityText}
                    onChange={(e) =>
                      setSiteContentForm({
                        ...siteContentForm,
                        availabilityText: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                  />
                  <label className="flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2.5 text-xs text-white cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={siteContentForm.showAvailabilityDot}
                      onChange={(e) =>
                        setSiteContentForm({
                          ...siteContentForm,
                          showAvailabilityDot: e.target.checked,
                        })
                      }
                      className="accent-[#7DE917]"
                    />
                    <span>Dot</span>
                  </label>
                </div>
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
                className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/85 mb-1.5">
                Hero Floating Stickers (comma separated, up to 4)
              </label>
              <input
                type="text"
                value={siteContentForm.heroStickers.join(', ')}
                onChange={(e) =>
                  setSiteContentForm({
                    ...siteContentForm,
                    heroStickers: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .slice(0, 4),
                  })
                }
                className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
              />
            </div>

            {/* Hero Showcase Cards */}
            <div className="pt-2 space-y-3">
              <div className="text-xs font-semibold text-white/80">
                Hero Interactive Showcase Cards
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {siteContentForm.heroShowcases.map((card, idx) => (
                  <div
                    key={`${card.id}-${idx}`}
                    className="rounded-xl border border-white/[0.08] bg-[#1B1E25] p-3.5 space-y-2"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Title"
                        value={card.title}
                        onChange={(e) => {
                          const next = [...siteContentForm.heroShowcases];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setSiteContentForm({ ...siteContentForm, heroShowcases: next });
                        }}
                        className="rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-1.5 text-xs font-semibold text-white focus:border-[#7DE917] focus:outline-none"
                      />
                      <select
                        value={card.theme}
                        onChange={(e) => {
                          const next = [...siteContentForm.heroShowcases];
                          next[idx] = {
                            ...next[idx],
                            theme: e.target.value as 'light' | 'dark' | 'violet' | 'lime',
                          };
                          setSiteContentForm({ ...siteContentForm, heroShowcases: next });
                        }}
                        className="rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-1.5 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                      >
                        <option value="light">Light Theme</option>
                        <option value="dark">Dark Theme</option>
                        <option value="violet">Violet Theme</option>
                        <option value="lime">Lime Theme</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Subtitle"
                        value={card.subtitle}
                        onChange={(e) => {
                          const next = [...siteContentForm.heroShowcases];
                          next[idx] = { ...next[idx], subtitle: e.target.value };
                          setSiteContentForm({ ...siteContentForm, heroShowcases: next });
                        }}
                        className="rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-1.5 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Category"
                        value={card.category}
                        onChange={(e) => {
                          const next = [...siteContentForm.heroShowcases];
                          next[idx] = { ...next[idx], category: e.target.value };
                          setSiteContentForm({ ...siteContentForm, heroShowcases: next });
                        }}
                        className="rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-1.5 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Metrics (comma separated)"
                      value={card.metrics.join(', ')}
                      onChange={(e) => {
                        const next = [...siteContentForm.heroShowcases];
                        next[idx] = {
                          ...next[idx],
                          metrics: e.target.value
                            .split(',')
                            .map((m) => m.trim())
                            .filter(Boolean)
                            .slice(0, 6),
                        };
                        setSiteContentForm({ ...siteContentForm, heroShowcases: next });
                      }}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-1.5 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                    />
                    <textarea
                      rows={2}
                      placeholder="Description"
                      value={card.description}
                      onChange={(e) => {
                        const next = [...siteContentForm.heroShowcases];
                        next[idx] = { ...next[idx], description: e.target.value };
                        setSiteContentForm({ ...siteContentForm, heroShowcases: next });
                      }}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-1.5 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 5. About Content, Skills & Career Timeline */}
          <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 sm:p-8 space-y-4">
            <h3 className="font-display text-base font-semibold text-[#7DE917]">
              5. About Copy, Skills &amp; Career Timeline
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  About Headline
                </label>
                <input
                  type="text"
                  value={settingsForm.aboutHeadline}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, aboutHeadline: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Years Experience
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={siteContentForm.yearsExperience}
                  onChange={(e) =>
                    setSiteContentForm({
                      ...siteContentForm,
                      yearsExperience: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/85 mb-1.5">
                Biography / Story
              </label>
              <textarea
                rows={2}
                value={settingsForm.aboutStory}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, aboutStory: e.target.value })
                }
                className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Homepage About Intro Paragraph
                </label>
                <textarea
                  rows={2}
                  value={siteContentForm.aboutIntro}
                  onChange={(e) =>
                    setSiteContentForm({ ...siteContentForm, aboutIntro: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Homepage About Outro Paragraph
                </label>
                <textarea
                  rows={2}
                  value={siteContentForm.aboutOutro}
                  onChange={(e) =>
                    setSiteContentForm({ ...siteContentForm, aboutOutro: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/85 mb-1.5">
                Homepage About Highlight Pills (comma separated)
              </label>
              <input
                type="text"
                value={siteContentForm.aboutHighlights.join(', ')}
                onChange={(e) =>
                  setSiteContentForm({
                    ...siteContentForm,
                    aboutHighlights: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .slice(0, 12),
                  })
                }
                className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
              />
            </div>

            {/* About Skills Cards */}
            <div className="pt-2 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white/85">
                  About Page Skill Cards ({siteContentForm.aboutSkills.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSiteContentForm({
                      ...siteContentForm,
                      aboutSkills: [
                        ...siteContentForm.aboutSkills,
                        { title: 'New Skill', description: 'Describe capability and deliverable.' },
                      ],
                    })
                  }
                  className="text-xs font-semibold text-[#7DE917] hover:underline cursor-pointer"
                >
                  + Add Skill Card
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {siteContentForm.aboutSkills.map((sk, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-white/[0.08] bg-[#1B1E25] p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={sk.title}
                        onChange={(e) => {
                          const next = [...siteContentForm.aboutSkills];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setSiteContentForm({ ...siteContentForm, aboutSkills: next });
                        }}
                        className="w-full rounded-lg border border-white/[0.08] bg-[#14161B] px-2.5 py-1.5 text-xs font-semibold text-white focus:border-[#7DE917] focus:outline-none"
                      />
                      {siteContentForm.aboutSkills.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setSiteContentForm({
                              ...siteContentForm,
                              aboutSkills: siteContentForm.aboutSkills.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-white/40 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <textarea
                      rows={2}
                      value={sk.description}
                      onChange={(e) => {
                        const next = [...siteContentForm.aboutSkills];
                        next[idx] = { ...next[idx], description: e.target.value };
                        setSiteContentForm({ ...siteContentForm, aboutSkills: next });
                      }}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#14161B] px-2.5 py-1.5 text-[11px] text-white focus:border-[#7DE917] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Career Timeline */}
            <div className="pt-2 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white/85">
                  Career Timeline ({siteContentForm.careerTracks.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSiteContentForm({
                      ...siteContentForm,
                      careerTracks: [
                        ...siteContentForm.careerTracks,
                        {
                          org: 'Company Name',
                          role: 'Product Designer',
                          period: '2025 – Present',
                          badgeType: 'studio',
                          summary: 'Key responsibilities and shipped product impact.',
                          focusAreas: ['Product Design', 'UX Research'],
                        },
                      ],
                    })
                  }
                  className="text-xs font-semibold text-[#7DE917] hover:underline cursor-pointer"
                >
                  + Add Role
                </button>
              </div>
              <div className="space-y-3">
                {siteContentForm.careerTracks.map((track, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-white/[0.08] bg-[#1B1E25] p-4 space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input
                        type="text"
                        placeholder="Organization"
                        value={track.org}
                        onChange={(e) => {
                          const next = [...siteContentForm.careerTracks];
                          next[idx] = { ...next[idx], org: e.target.value };
                          setSiteContentForm({ ...siteContentForm, careerTracks: next });
                        }}
                        className="rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-1.5 text-xs font-semibold text-white focus:border-[#7DE917] focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Role Title"
                        value={track.role}
                        onChange={(e) => {
                          const next = [...siteContentForm.careerTracks];
                          next[idx] = { ...next[idx], role: e.target.value };
                          setSiteContentForm({ ...siteContentForm, careerTracks: next });
                        }}
                        className="rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-1.5 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Period & Location"
                        value={track.period}
                        onChange={(e) => {
                          const next = [...siteContentForm.careerTracks];
                          next[idx] = { ...next[idx], period: e.target.value };
                          setSiteContentForm({ ...siteContentForm, careerTracks: next });
                        }}
                        className="rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-1.5 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                      />
                      <div className="flex items-center gap-2">
                        <select
                          value={track.badgeType}
                          onChange={(e) => {
                            const next = [...siteContentForm.careerTracks];
                            next[idx] = {
                              ...next[idx],
                              badgeType: e.target.value as 'studio' | 'brand' | 'research',
                            };
                            setSiteContentForm({ ...siteContentForm, careerTracks: next });
                          }}
                          className="w-full rounded-lg border border-white/[0.08] bg-[#14161B] px-2.5 py-1.5 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                        >
                          <option value="studio">Studio Icon</option>
                          <option value="brand">Brand Icon</option>
                          <option value="research">Research Icon</option>
                        </select>
                        {siteContentForm.careerTracks.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setSiteContentForm({
                                ...siteContentForm,
                                careerTracks: siteContentForm.careerTracks.filter((_, i) => i !== idx),
                              })
                            }
                            className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      value={track.summary}
                      onChange={(e) => {
                        const next = [...siteContentForm.careerTracks];
                        next[idx] = { ...next[idx], summary: e.target.value };
                        setSiteContentForm({ ...siteContentForm, careerTracks: next });
                      }}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-1.5 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Focus areas (comma separated)"
                      value={track.focusAreas.join(', ')}
                      onChange={(e) => {
                        const next = [...siteContentForm.careerTracks];
                        next[idx] = {
                          ...next[idx],
                          focusAreas: e.target.value
                            .split(',')
                            .map((f) => f.trim())
                            .filter(Boolean)
                            .slice(0, 12),
                        };
                        setSiteContentForm({ ...siteContentForm, careerTracks: next });
                      }}
                      className="w-full rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-1.5 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 6. CTA Banner & Footer Copy */}
          <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 sm:p-8 space-y-4">
            <h3 className="font-display text-base font-semibold text-[#7DE917]">
              6. Collaboration CTA Banner &amp; Footer Copy
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  CTA Headline
                </label>
                <input
                  type="text"
                  value={siteContentForm.ctaTitle}
                  onChange={(e) =>
                    setSiteContentForm({ ...siteContentForm, ctaTitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  CTA Button Label
                </label>
                <input
                  type="text"
                  value={siteContentForm.ctaButtonText}
                  onChange={(e) =>
                    setSiteContentForm({ ...siteContentForm, ctaButtonText: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/85 mb-1.5">
                CTA Description
              </label>
              <textarea
                rows={2}
                value={siteContentForm.ctaDescription}
                onChange={(e) =>
                  setSiteContentForm({ ...siteContentForm, ctaDescription: e.target.value })
                }
                className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Footer Headline
                </label>
                <input
                  type="text"
                  value={siteContentForm.footerInviteTitle}
                  onChange={(e) =>
                    setSiteContentForm({
                      ...siteContentForm,
                      footerInviteTitle: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Footer Top Services Strip
                </label>
                <input
                  type="text"
                  value={siteContentForm.footerServicesLine}
                  onChange={(e) =>
                    setSiteContentForm({
                      ...siteContentForm,
                      footerServicesLine: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/85 mb-1.5">
                Footer Brand Bio
              </label>
              <textarea
                rows={2}
                value={siteContentForm.footerBio}
                onChange={(e) =>
                  setSiteContentForm({ ...siteContentForm, footerBio: e.target.value })
                }
                className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
              />
            </div>
          </div>

          {/* Design Communities: Figma (@shri3354 + @shri29), Behance & Dribbble */}
          {(() => {
            const figma: FigmaCommunityConfig = {
              ...DEFAULT_FIGMA_COMMUNITY,
              ...(siteContentForm.figmaCommunity ?? {}),
              resources: Array.isArray(siteContentForm.figmaCommunity?.resources)
                ? siteContentForm.figmaCommunity!.resources
                : DEFAULT_FIGMA_COMMUNITY.resources,
              behanceItems: Array.isArray(siteContentForm.figmaCommunity?.behanceItems)
                ? siteContentForm.figmaCommunity!.behanceItems
                : [],
              dribbbleItems: Array.isArray(siteContentForm.figmaCommunity?.dribbbleItems)
                ? siteContentForm.figmaCommunity!.dribbbleItems
                : [],
            };
            const updateFigma = (patch: Partial<FigmaCommunityConfig>) => {
              setSiteContentForm({
                ...siteContentForm,
                figmaCommunity: { ...figma, ...patch },
              });
            };
            const updateResource = (
              idx: number,
              patch: Partial<FigmaCommunityResource>
            ) => {
              const next = figma.resources.map((item, i) =>
                i === idx ? { ...item, ...patch } : item
              );
              updateFigma({ resources: next });
            };
            const removeResource = (idx: number) => {
              updateFigma({
                resources: figma.resources.filter((_, i) => i !== idx),
              });
            };
            const addResource = (handle?: string) => {
              const slug = `resource-${Date.now()}`;
              const useHandle = handle || figma.profileHandle || '@shri3354';
              const targetUrl =
                useHandle === (figma.secondaryProfileHandle || '@shri29')
                  ? figma.secondaryProfileUrl || DEFAULT_FIGMA_COMMUNITY.secondaryProfileUrl
                  : figma.profileUrl || DEFAULT_FIGMA_COMMUNITY.profileUrl;
              updateFigma({
                resources: [
                  ...figma.resources,
                  {
                    id: slug,
                    title: 'New Community Resource',
                    views: 0,
                    viewsDelta: 0,
                    usages: 0,
                    usagesDelta: 0,
                    saves: 0,
                    comments: 0,
                    url: targetUrl,
                    imageUrl: '',
                    profileHandle: useHandle,
                  },
                ],
              });
            };

            const updatePlatformItem = (
              platform: 'behanceItems' | 'dribbbleItems',
              idx: number,
              patch: Partial<CommunityPlatformItem>
            ) => {
              const list = figma[platform] || [];
              updateFigma({
                [platform]: list.map((item, i) =>
                  i === idx ? { ...item, ...patch } : item
                ),
              });
            };
            const addPlatformItem = (platform: 'behanceItems' | 'dribbbleItems') => {
              const list = figma[platform] || [];
              const defaultUrl =
                platform === 'behanceItems'
                  ? settingsForm.behanceUrl || 'https://www.behance.net/shrimanojpanchiwala'
                  : settingsForm.dribbbleUrl || 'https://dribbble.com/shri2';
              updateFigma({
                [platform]: [
                  ...list,
                  {
                    id: `${platform}-${Date.now()}`,
                    title:
                      platform === 'behanceItems'
                        ? 'New Behance Case Study'
                        : 'New Dribbble Shot',
                    category: platform === 'behanceItems' ? 'Case Study' : 'UI Shot',
                    url: defaultUrl,
                    imageUrl: '',
                    views: 0,
                    likes: 0,
                  },
                ],
              });
            };
            const removePlatformItem = (
              platform: 'behanceItems' | 'dribbbleItems',
              idx: number
            ) => {
              const list = figma[platform] || [];
              updateFigma({
                [platform]: list.filter((_, i) => i !== idx),
              });
            };

            return (
              <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 sm:p-7 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
                  <div>
                    <h2 className="font-display text-xl font-medium text-white">
                      Community Showcase (Figma · Behance · Dribbble)
                    </h2>
                    <p className="mt-1 text-xs text-[#9CA2AF]">
                      Controls the tabbed 4-column visual grid on your About page. Includes
                      both Figma Community profiles ({figma.profileHandle || '@shri3354'} and{' '}
                      {figma.secondaryProfileHandle || '@shri29'}), plus Behance and Dribbble.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={syncingCommunity}
                      onClick={async () => {
                        setSyncingCommunity(true);
                        try {
                          const synced = (await authorizedFetch(
                            '/api/admin/community/sync',
                            { method: 'POST' }
                          )) as {
                            behanceItems?: CommunityPlatformItem[];
                            dribbbleItems?: CommunityPlatformItem[];
                          };
                          updateFigma({
                            behanceItems: Array.isArray(synced.behanceItems)
                              ? synced.behanceItems
                              : figma.behanceItems,
                            dribbbleItems: Array.isArray(synced.dribbbleItems)
                              ? synced.dribbbleItems
                              : figma.dribbbleItems,
                          });
                          setStatusMessage(
                            `Synced ${synced.behanceItems?.length || 0} Behance projects and ${synced.dribbbleItems?.length || 0} Dribbble shots. Click Save All Website Changes to store.`
                          );
                        } catch (err) {
                          setStatusMessage(
                            err instanceof Error
                              ? err.message
                              : 'Unable to sync Behance and Dribbble feeds.'
                          );
                        } finally {
                          setSyncingCommunity(false);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#7DE917]/40 bg-[#7DE917]/10 px-3.5 py-2 text-xs font-semibold text-[#7DE917] transition-colors hover:bg-[#7DE917] hover:text-[#0B0C0F] disabled:opacity-50 cursor-pointer"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${syncingCommunity ? 'animate-spin' : ''}`}
                      />
                      {syncingCommunity ? 'Syncing...' : 'Sync Behance & Dribbble'}
                    </button>
                    <button
                      type="button"
                      onClick={() => addResource(figma.profileHandle || '@shri3354')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#1B1E25] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-[#7DE917] hover:text-[#7DE917] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Figma ({figma.profileHandle || '@shri3354'})
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        addResource(figma.secondaryProfileHandle || '@shri29')
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#1B1E25] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-[#7DE917] hover:text-[#7DE917] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Figma ({figma.secondaryProfileHandle || '@shri29'})
                    </button>
                  </div>
                </div>

                {/* Profiles & Weekly Digest */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-white/85 mb-1.5">
                      Primary Figma URL
                    </label>
                    <input
                      type="url"
                      value={figma.profileUrl}
                      onChange={(e) => updateFigma({ profileUrl: e.target.value })}
                      placeholder="https://www.figma.com/@shri3354"
                      className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-white/85 mb-1.5">
                      Primary Figma Handle
                    </label>
                    <input
                      type="text"
                      value={figma.profileHandle}
                      onChange={(e) => updateFigma({ profileHandle: e.target.value })}
                      placeholder="@shri3354"
                      className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-white/85 mb-1.5">
                      Digest Period Label
                    </label>
                    <input
                      type="text"
                      value={figma.lastUpdated}
                      onChange={(e) => updateFigma({ lastUpdated: e.target.value })}
                      placeholder="Dec 11 – Dec 17, 2026"
                      className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-white/85 mb-1.5">
                      Second Figma URL (@shri29)
                    </label>
                    <input
                      type="url"
                      value={figma.secondaryProfileUrl || ''}
                      onChange={(e) =>
                        updateFigma({ secondaryProfileUrl: e.target.value })
                      }
                      placeholder="https://www.figma.com/@shri29"
                      className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-white/85 mb-1.5">
                      Second Figma Handle
                    </label>
                    <input
                      type="text"
                      value={figma.secondaryProfileHandle || ''}
                      onChange={(e) =>
                        updateFigma({ secondaryProfileHandle: e.target.value })
                      }
                      placeholder="@shri29"
                      className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-white/85 mb-1.5">
                        Weekly Views
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={figma.weeklyViews}
                        onChange={(e) =>
                          updateFigma({
                            weeklyViews: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2.5 text-sm text-white tabular-nums focus:border-[#7DE917] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-white/85 mb-1.5">
                        Weekly Usages
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={figma.weeklyUsages}
                        onChange={(e) =>
                          updateFigma({
                            weeklyUsages: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2.5 text-sm text-white tabular-nums focus:border-[#7DE917] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Figma Resources */}
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-white/60">
                    Figma Community Cards ({figma.resources.length})
                  </h3>
                  {figma.resources.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="rounded-2xl border border-white/[0.08] bg-[#0B0C0F]/60 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-white/60">
                          Figma Card #{idx + 1} · {item.profileHandle || figma.profileHandle}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeResource(idx)}
                          aria-label={`Remove ${item.title}`}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-[11px] font-medium text-white/60 mb-1">
                            Resource Title
                          </label>
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) =>
                              updateResource(idx, { title: e.target.value })
                            }
                            className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-white/60 mb-1">
                            Profile Handle
                          </label>
                          <select
                            value={item.profileHandle || figma.profileHandle || '@shri3354'}
                            onChange={(e) =>
                              updateResource(idx, { profileHandle: e.target.value })
                            }
                            className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                          >
                            <option value={figma.profileHandle || '@shri3354'}>
                              {figma.profileHandle || '@shri3354'}
                            </option>
                            <option value={figma.secondaryProfileHandle || '@shri29'}>
                              {figma.secondaryProfileHandle || '@shri29'}
                            </option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-white/60 mb-1">
                            Resource Link
                          </label>
                          <input
                            type="url"
                            value={item.url || ''}
                            onChange={(e) =>
                              updateResource(idx, { url: e.target.value })
                            }
                            placeholder="https://www.figma.com/community/file/..."
                            className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-white/60 mb-1">
                            Preview Image URL
                          </label>
                          <input
                            type="text"
                            value={item.imageUrl || ''}
                            onChange={(e) =>
                              updateResource(idx, { imageUrl: e.target.value })
                            }
                            placeholder="/assets/community/..."
                            className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                        <div>
                          <label className="block text-[11px] font-medium text-white/60 mb-1">
                            Views
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={item.views}
                            onChange={(e) =>
                              updateResource(idx, {
                                views: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2 text-sm text-white tabular-nums focus:border-[#7DE917] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-white/60 mb-1">
                            Views +Δ
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={item.viewsDelta || 0}
                            onChange={(e) =>
                              updateResource(idx, {
                                viewsDelta: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2 text-sm text-white tabular-nums focus:border-[#7DE917] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-white/60 mb-1">
                            Usages
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={item.usages}
                            onChange={(e) =>
                              updateResource(idx, {
                                usages: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2 text-sm text-white tabular-nums focus:border-[#7DE917] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-white/60 mb-1">
                            Usages +Δ
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={item.usagesDelta || 0}
                            onChange={(e) =>
                              updateResource(idx, {
                                usagesDelta: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2 text-sm text-white tabular-nums focus:border-[#7DE917] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-white/60 mb-1">
                            Saves
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={item.saves}
                            onChange={(e) =>
                              updateResource(idx, {
                                saves: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2 text-sm text-white tabular-nums focus:border-[#7DE917] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-white/60 mb-1">
                            Comments
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={item.comments}
                            onChange={(e) =>
                              updateResource(idx, {
                                comments: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3 py-2 text-sm text-white tabular-nums focus:border-[#7DE917] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Behance & Dribbble Custom Cards (optional) */}
                {(
                  [
                    {
                      key: 'behanceItems' as const,
                      label: 'Behance Cards',
                      handleKey: 'behanceHandle' as const,
                      handlePlaceholder: '@shrimanojpanchiwala',
                    },
                    {
                      key: 'dribbbleItems' as const,
                      label: 'Dribbble Cards',
                      handleKey: 'dribbbleHandle' as const,
                      handlePlaceholder: '@shri2',
                    },
                  ] as const
                ).map((platform) => {
                  const items = figma[platform.key] || [];
                  return (
                    <div
                      key={platform.key}
                      className="border-t border-white/[0.08] pt-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-white/60">
                            {platform.label} ({items.length})
                          </h3>
                          <input
                            type="text"
                            value={figma[platform.handleKey] || ''}
                            onChange={(e) =>
                              updateFigma({ [platform.handleKey]: e.target.value })
                            }
                            placeholder={platform.handlePlaceholder}
                            className="rounded-lg border border-white/[0.1] bg-[#1B1E25] px-2.5 py-1 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => addPlatformItem(platform.key)}
                          className="inline-flex items-center gap-1 rounded-full border border-white/[0.12] bg-[#1B1E25] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#7DE917] hover:text-[#7DE917] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add Card
                        </button>
                      </div>

                      {items.length === 0 ? (
                        <p className="text-xs text-white/40">
                          Empty — automatically showcasing your live portfolio projects on
                          this tab until you add custom cards.
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          {items.map((card, idx) => (
                            <div
                              key={card.id || idx}
                              className="rounded-xl border border-white/[0.08] bg-[#0B0C0F]/55 p-3.5 space-y-2.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-medium text-white/50">
                                  Card #{idx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removePlatformItem(platform.key, idx)}
                                  className="text-xs text-rose-400 hover:underline cursor-pointer"
                                >
                                  Remove
                                </button>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                                <input
                                  type="text"
                                  value={card.title}
                                  onChange={(e) =>
                                    updatePlatformItem(platform.key, idx, {
                                      title: e.target.value,
                                    })
                                  }
                                  placeholder="Title"
                                  className="rounded-lg border border-white/[0.1] bg-[#1B1E25] px-3 py-1.5 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                                />
                                <input
                                  type="url"
                                  value={card.url || ''}
                                  onChange={(e) =>
                                    updatePlatformItem(platform.key, idx, {
                                      url: e.target.value,
                                    })
                                  }
                                  placeholder="External Link"
                                  className="rounded-lg border border-white/[0.1] bg-[#1B1E25] px-3 py-1.5 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                                />
                                <input
                                  type="text"
                                  value={card.imageUrl || ''}
                                  onChange={(e) =>
                                    updatePlatformItem(platform.key, idx, {
                                      imageUrl: e.target.value,
                                    })
                                  }
                                  placeholder="Preview Image URL"
                                  className="rounded-lg border border-white/[0.1] bg-[#1B1E25] px-3 py-1.5 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                                />
                                <input
                                  type="number"
                                  min={0}
                                  value={card.views || 0}
                                  onChange={(e) =>
                                    updatePlatformItem(platform.key, idx, {
                                      views: Math.max(0, Number(e.target.value) || 0),
                                    })
                                  }
                                  placeholder="Views"
                                  className="rounded-lg border border-white/[0.1] bg-[#1B1E25] px-3 py-1.5 text-xs text-white tabular-nums focus:border-[#7DE917] focus:outline-none"
                                />
                                <input
                                  type="number"
                                  min={0}
                                  value={card.likes || 0}
                                  onChange={(e) =>
                                    updatePlatformItem(platform.key, idx, {
                                      likes: Math.max(0, Number(e.target.value) || 0),
                                    })
                                  }
                                  placeholder="Likes"
                                  className="rounded-lg border border-white/[0.1] bg-[#1B1E25] px-3 py-1.5 text-xs text-white tabular-nums focus:border-[#7DE917] focus:outline-none"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })()}

          <button
            type="submit"
            disabled={savingSiteContent}
            className="rounded-full bg-[#7DE917] px-8 py-3 text-sm font-semibold text-[#0B0C0F] transition-colors hover:bg-[#93F334] disabled:opacity-50 cursor-pointer"
          >
            {savingSiteContent ? 'Saving Changes...' : 'Save All Website Changes'}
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
                  maxLength={1200}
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
                    maxLength={4000}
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
                    maxLength={4000}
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
                    maxLength={2500}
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

            {authError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-200"
              >
                {authError}
              </div>
            )}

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

      {/* Tab 4: Services, Capabilities & Brands */}
      {activeTab === 'services' && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[#7DE917]/30 bg-[#14161B] px-6 py-4">
            <div>
              <h2 className="font-display text-lg font-medium text-white">
                Services, Deliverables &amp; Featured Brands
              </h2>
              <p className="text-xs text-[#9CA2AF]">
                Customize your homepage &amp; services page capabilities, timelines, and deliverables.
              </p>
            </div>
            <button
              type="button"
              disabled={savingSiteContent}
              onClick={() =>
                handleSaveExtendedOnly(
                  siteContentForm,
                  'Services & featured brands saved to PostgreSQL.'
                )
              }
              className="rounded-full bg-[#7DE917] px-6 py-2.5 text-sm font-semibold text-[#0B0C0F] hover:bg-[#93F334] disabled:opacity-50 cursor-pointer"
            >
              {savingSiteContent ? 'Saving...' : 'Save Services & Brands'}
            </button>
          </div>

          <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Section Badge
                </label>
                <input
                  type="text"
                  value={siteContentForm.servicesBadge}
                  onChange={(e) =>
                    setSiteContentForm({ ...siteContentForm, servicesBadge: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/85 mb-1.5">
                  Section Headline (use newline for line break)
                </label>
                <textarea
                  rows={2}
                  value={siteContentForm.servicesHeadline}
                  onChange={(e) =>
                    setSiteContentForm({
                      ...siteContentForm,
                      servicesHeadline: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/85 mb-1.5">
                Services Intro Summary
              </label>
              <textarea
                rows={2}
                value={siteContentForm.servicesSummary}
                onChange={(e) =>
                  setSiteContentForm({ ...siteContentForm, servicesSummary: e.target.value })
                }
                className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2 text-sm text-white focus:border-[#7DE917] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/85 mb-1.5">
                Featured On Strip Labels (comma separated)
              </label>
              <input
                type="text"
                value={siteContentForm.featuredBrands.join(', ')}
                onChange={(e) =>
                  setSiteContentForm({
                    ...siteContentForm,
                    featuredBrands: e.target.value
                      .split(',')
                      .map((b) => b.trim())
                      .filter(Boolean)
                      .slice(0, 12),
                  })
                }
                className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white focus:border-[#7DE917] focus:outline-none"
              />
            </div>
          </div>

          {/* Core Services Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {siteContentForm.coreServices.map((svc, sIdx) => (
              <div
                key={svc.id}
                className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-[#7DE917]" />
                    <span className="font-display text-base font-semibold text-white">
                      {svc.number} — {svc.title}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-white/45">{svc.id}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Service Title"
                    value={svc.title}
                    onChange={(e) => {
                      const next = [...siteContentForm.coreServices];
                      next[sIdx] = { ...next[sIdx], title: e.target.value };
                      setSiteContentForm({ ...siteContentForm, coreServices: next });
                    }}
                    className="rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2 text-xs font-semibold text-white focus:border-[#7DE917] focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Timeline (e.g. 2 – 6 weeks)"
                    value={svc.timeline}
                    onChange={(e) => {
                      const next = [...siteContentForm.coreServices];
                      next[sIdx] = { ...next[sIdx], timeline: e.target.value };
                      setSiteContentForm({ ...siteContentForm, coreServices: next });
                    }}
                    className="rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                  />
                </div>

                <input
                  type="text"
                  placeholder="Ideal For note"
                  value={svc.idealFor}
                  onChange={(e) => {
                    const next = [...siteContentForm.coreServices];
                    next[sIdx] = { ...next[sIdx], idealFor: e.target.value };
                    setSiteContentForm({ ...siteContentForm, coreServices: next });
                  }}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                />

                <textarea
                  rows={2}
                  value={svc.description}
                  onChange={(e) => {
                    const next = [...siteContentForm.coreServices];
                    next[sIdx] = { ...next[sIdx], description: e.target.value };
                    setSiteContentForm({ ...siteContentForm, coreServices: next });
                  }}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                />

                {/* Deliverables list */}
                <div className="space-y-2 pt-2 border-t border-white/[0.06]">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7DE917]">
                      Deliverables ({svc.deliverables.length})
                    </span>
                    {svc.deliverables.length < 12 && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...siteContentForm.coreServices];
                          next[sIdx] = {
                            ...next[sIdx],
                            deliverables: [
                              ...next[sIdx].deliverables,
                              {
                                name: 'New deliverable',
                                timeline: '1 – 2 weeks',
                                summary: 'Deliverable scope and outcome.',
                              },
                            ],
                          };
                          setSiteContentForm({ ...siteContentForm, coreServices: next });
                        }}
                        className="text-[11px] font-semibold text-[#7DE917] hover:underline cursor-pointer"
                      >
                        + Add Deliverable
                      </button>
                    )}
                  </div>
                  {svc.deliverables.map((del, dIdx) => (
                    <div
                      key={dIdx}
                      className="rounded-xl border border-white/[0.06] bg-[#1B1E25] p-3 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={del.name}
                          onChange={(e) => {
                            const next = [...siteContentForm.coreServices];
                            const nextDels = [...next[sIdx].deliverables];
                            nextDels[dIdx] = { ...nextDels[dIdx], name: e.target.value };
                            next[sIdx] = { ...next[sIdx], deliverables: nextDels };
                            setSiteContentForm({ ...siteContentForm, coreServices: next });
                          }}
                          className="flex-1 rounded-lg border border-white/[0.08] bg-[#14161B] px-2.5 py-1.5 text-xs font-medium text-white focus:border-[#7DE917] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={del.timeline}
                          onChange={(e) => {
                            const next = [...siteContentForm.coreServices];
                            const nextDels = [...next[sIdx].deliverables];
                            nextDels[dIdx] = { ...nextDels[dIdx], timeline: e.target.value };
                            next[sIdx] = { ...next[sIdx], deliverables: nextDels };
                            setSiteContentForm({ ...siteContentForm, coreServices: next });
                          }}
                          className="w-28 rounded-lg border border-white/[0.08] bg-[#14161B] px-2.5 py-1.5 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                        />
                        {svc.deliverables.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...siteContentForm.coreServices];
                              next[sIdx] = {
                                ...next[sIdx],
                                deliverables: next[sIdx].deliverables.filter((_, i) => i !== dIdx),
                              };
                              setSiteContentForm({ ...siteContentForm, coreServices: next });
                            }}
                            className="text-white/40 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={del.summary}
                        onChange={(e) => {
                          const next = [...siteContentForm.coreServices];
                          const nextDels = [...next[sIdx].deliverables];
                          nextDels[dIdx] = { ...nextDels[dIdx], summary: e.target.value };
                          next[sIdx] = { ...next[sIdx], deliverables: nextDels };
                          setSiteContentForm({ ...siteContentForm, coreServices: next });
                        }}
                        className="w-full rounded-lg border border-white/[0.08] bg-[#14161B] px-2.5 py-1.5 text-[11px] text-white/80 focus:border-[#7DE917] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Trusted Companies DB Records */}
          <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 space-y-4">
            <h3 className="font-display text-base font-medium text-white">
              Trusted Companies &amp; Partner Logos ({trustedCompanies.length})
            </h3>
            <form onSubmit={handleAddTrustedCompany} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
              <input
                type="text"
                placeholder="Company name"
                value={newTrustedCompany.name}
                onChange={(e) =>
                  setNewTrustedCompany({ ...newTrustedCompany, name: e.target.value })
                }
                className="rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2 text-xs text-white focus:border-[#7DE917] focus:outline-none"
              />
              <input
                type="url"
                placeholder="Website URL (optional)"
                value={newTrustedCompany.websiteUrl}
                onChange={(e) =>
                  setNewTrustedCompany({ ...newTrustedCompany, websiteUrl: e.target.value })
                }
                className="rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2 text-xs text-white focus:border-[#7DE917] focus:outline-none"
              />
              <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-white/[0.2] bg-[#1B1E25] px-3.5 py-2 text-xs text-white cursor-pointer">
                <Upload className="h-3.5 w-3.5 text-[#7DE917]" />
                <span>{newTrustedCompany.logoUrl ? 'Logo Uploaded ✓' : 'Upload Logo'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (!file) return;
                    try {
                      const uploaded = await uploadLargeCaseImage(file);
                      setNewTrustedCompany((prev) => ({ ...prev, logoUrl: uploaded.url }));
                    } catch (err) {
                      setAuthError(err instanceof Error ? err.message : 'Logo upload failed.');
                    }
                  }}
                  className="hidden"
                />
              </label>
              <button
                type="submit"
                disabled={savingTrusted}
                className="rounded-full bg-[#7DE917] px-4 py-2 text-xs font-semibold text-[#0B0C0F] hover:bg-[#93F334] cursor-pointer"
              >
                {savingTrusted ? 'Adding...' : '+ Add Company'}
              </button>
            </form>
            {trustedCompanies.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {trustedCompanies.map((comp) => (
                  <div
                    key={comp.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#1B1E25] px-3 py-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={comp.logoUrl}
                        alt={comp.name}
                        className="h-6 w-6 rounded object-contain bg-black"
                      />
                      <span className="text-xs font-medium text-white truncate">
                        {comp.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteTrustedCompany(comp.id)}
                      className="text-white/40 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 5: Client Testimonials & Contact Page FAQs */}
      {activeTab === 'testimonials' && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[#7DE917]/30 bg-[#14161B] px-6 py-4">
            <div>
              <h2 className="font-display text-lg font-medium text-white">
                Client Testimonials &amp; Contact FAQs
              </h2>
              <p className="text-xs text-[#9CA2AF]">
                Only publish verified client reviews with real attribution. The testimonials block automatically hides if none are added.
              </p>
            </div>
            <button
              type="button"
              disabled={savingSiteContent}
              onClick={() =>
                handleSaveExtendedOnly(
                  siteContentForm,
                  'Testimonials & FAQs saved to PostgreSQL.'
                )
              }
              className="rounded-full bg-[#7DE917] px-6 py-2.5 text-sm font-semibold text-[#0B0C0F] hover:bg-[#93F334] disabled:opacity-50 cursor-pointer"
            >
              {savingSiteContent ? 'Saving...' : 'Save Reviews & FAQs'}
            </button>
          </div>

          <UpworkTestimonialsCard
            authorizedFetch={authorizedFetch}
            onSynced={async () => {
              await loadDashboard();
              await onRefreshPublicData();
            }}
          />

          <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex-1 min-w-[240px]">
                <label className="block text-xs font-semibold text-white/85 mb-1">
                  Testimonials Section Heading
                </label>
                <input
                  type="text"
                  value={siteContentForm.testimonialsHeading}
                  onChange={(e) =>
                    setSiteContentForm({
                      ...siteContentForm,
                      testimonialsHeading: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2 text-sm text-white focus:border-[#7DE917] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  setSiteContentForm({
                    ...siteContentForm,
                    testimonials: [
                      ...siteContentForm.testimonials,
                      {
                        id: `client-${Date.now()}`,
                        quote: '"Paste verified client quote here"',
                        name: 'Client Name',
                        role: 'Role, Company',
                        avatar:
                          siteContentForm.testimonials[0]?.avatar ||
                          '/assets/aistudio/shripal_portrait-960w.webp',
                      },
                    ],
                  })
                }
                className="rounded-full border border-[#7DE917]/40 bg-[#7DE917]/10 px-4 py-2 text-xs font-semibold text-[#7DE917] hover:bg-[#7DE917] hover:text-[#0B0C0F] cursor-pointer"
              >
                + Add Testimonial
              </button>
            </div>

            <div className="space-y-3">
              {siteContentForm.testimonials.map((t, idx) => (
                <div
                  key={`${t.id}-${idx}`}
                  className="rounded-2xl border border-white/[0.08] bg-[#1B1E25] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {t.avatar ? (
                        <img
                          src={t.avatar}
                          alt={t.name}
                          className="h-10 w-10 rounded-full object-cover border border-white/10"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#7DE917]/35 bg-[#14161B] text-xs font-mono font-semibold text-[#7DE917]">
                          {(t.name || 'CL').slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <label className="rounded-full border border-white/[0.12] bg-[#14161B] px-3 py-1 text-[11px] font-semibold text-[#7DE917] cursor-pointer hover:border-[#7DE917]">
                        {uploadingAssetField === `testimonial-${idx}`
                          ? 'Uploading...'
                          : 'Change Avatar'}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={(e) => handleTestimonialAvatarUpload(e, idx)}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSiteContentForm({
                          ...siteContentForm,
                          testimonials: siteContentForm.testimonials.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label={`Remove testimonial ${t.name}`}
                      className="text-white/40 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Client Name"
                      value={t.name}
                      onChange={(e) => {
                        const next = [...siteContentForm.testimonials];
                        next[idx] = { ...next[idx], name: e.target.value };
                        setSiteContentForm({ ...siteContentForm, testimonials: next });
                      }}
                      className="rounded-xl border border-white/[0.08] bg-[#14161B] px-3.5 py-2 text-xs font-semibold text-white focus:border-[#7DE917] focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Client Role & Company"
                      value={t.role}
                      onChange={(e) => {
                        const next = [...siteContentForm.testimonials];
                        next[idx] = { ...next[idx], role: e.target.value };
                        setSiteContentForm({ ...siteContentForm, testimonials: next });
                      }}
                      className="rounded-xl border border-white/[0.08] bg-[#14161B] px-3.5 py-2 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Client location (optional, e.g. London, UK)"
                    value={t.location || ''}
                    onChange={(e) => {
                      const next = [...siteContentForm.testimonials];
                      next[idx] = { ...next[idx], location: e.target.value || undefined };
                      setSiteContentForm({ ...siteContentForm, testimonials: next });
                    }}
                    className="w-full rounded-xl border border-white/[0.08] bg-[#14161B] px-3.5 py-2 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    placeholder="Client quote"
                    value={t.quote}
                    onChange={(e) => {
                      const next = [...siteContentForm.testimonials];
                      next[idx] = { ...next[idx], quote: e.target.value };
                      setSiteContentForm({ ...siteContentForm, testimonials: next });
                    }}
                    className="w-full rounded-xl border border-white/[0.08] bg-[#14161B] px-3.5 py-2 text-xs text-white focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Contact Page FAQs */}
          <div className="rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-base font-medium text-white">
                Contact Page FAQs ({siteContentForm.faqs.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setSiteContentForm({
                    ...siteContentForm,
                    faqs: [
                      ...siteContentForm.faqs,
                      {
                        question: 'New FAQ Question?',
                        answer: 'Provide clear helpful details about process, pricing, or timelines.',
                      },
                    ],
                  })
                }
                className="rounded-full border border-[#7DE917]/40 bg-[#7DE917]/10 px-4 py-1.5 text-xs font-semibold text-[#7DE917] hover:bg-[#7DE917] hover:text-[#0B0C0F] cursor-pointer"
              >
                + Add FAQ
              </button>
            </div>
            <div className="space-y-3">
              {siteContentForm.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/[0.08] bg-[#1B1E25] p-4 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => {
                        const next = [...siteContentForm.faqs];
                        next[idx] = { ...next[idx], question: e.target.value };
                        setSiteContentForm({ ...siteContentForm, faqs: next });
                      }}
                      className="flex-1 rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-1.5 text-xs font-semibold text-white focus:border-[#7DE917] focus:outline-none"
                    />
                    {siteContentForm.faqs.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setSiteContentForm({
                            ...siteContentForm,
                            faqs: siteContentForm.faqs.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-white/40 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => {
                      const next = [...siteContentForm.faqs];
                      next[idx] = { ...next[idx], answer: e.target.value };
                      setSiteContentForm({ ...siteContentForm, faqs: next });
                    }}
                    className="w-full rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-1.5 text-xs text-white/85 focus:border-[#7DE917] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: Blog Publisher & Full Article CRUD */}
      {activeTab === 'blog' && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleCreateOrUpdateBlogPost}
            className="lg:col-span-6 rounded-[24px] border border-white/[0.08] bg-[#14161B] p-6 space-y-4 h-fit"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-medium text-white">
                {editingPostId ? 'Edit Blog Article' : 'Publish Blog Article'}
              </h2>
              {editingPostId && (
                <button
                  type="button"
                  onClick={resetBlogForm}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#1B1E25] px-3 py-1 text-xs font-semibold text-white hover:border-[#7DE917] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                  <span>Cancel Edit</span>
                </button>
              )}
            </div>
            <input
              type="text"
              required
              minLength={5}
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
                minLength={3}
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
              minLength={15}
              placeholder="Short summary / excerpt (min 15 chars)..."
              value={newPost.excerpt}
              onChange={(e) => setNewPost({ ...newPost, excerpt: e.target.value })}
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
            <textarea
              rows={4}
              required
              minLength={20}
              placeholder="Main editorial body (min 20 chars)..."
              value={newPost.bodyParagraph}
              onChange={(e) => setNewPost({ ...newPost, bodyParagraph: e.target.value })}
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
            <input
              type="text"
              required
              minLength={5}
              placeholder="Featured pull quote"
              value={newPost.pullQuote}
              onChange={(e) => setNewPost({ ...newPost, pullQuote: e.target.value })}
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
            <textarea
              rows={2}
              placeholder="Key Takeaways (one bullet per line, optional)"
              value={newPost.takeawaysText}
              onChange={(e) => setNewPost({ ...newPost, takeawaysText: e.target.value })}
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2 text-xs text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="SEO Title override (optional)"
                value={newPost.seoTitle}
                onChange={(e) => setNewPost({ ...newPost, seoTitle: e.target.value })}
                className="rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2 text-xs text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
              />
              <input
                type="text"
                placeholder="SEO Meta Description (optional)"
                value={newPost.seoDescription}
                onChange={(e) => setNewPost({ ...newPost, seoDescription: e.target.value })}
                className="rounded-xl border border-white/[0.1] bg-[#1B1E25] px-3.5 py-2 text-xs text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingPost || uploadingImage}
              className="w-full rounded-full bg-[#7DE917] py-2.5 text-sm font-semibold text-[#0B0C0F] transition-colors hover:bg-[#93F334] disabled:opacity-50 cursor-pointer"
            >
              {savingPost
                ? 'Saving Article...'
                : editingPostId
                ? 'Save Article Changes'
                : 'Publish Article'}
            </button>
          </form>

          <div className="lg:col-span-6 space-y-3">
            {posts.map((post) => {
              const isEditing = editingPostId === post.dbId;
              const isConfirming = confirmDeletePostId === post.dbId;
              return (
                <div
                  key={post.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 transition-colors ${
                    isEditing
                      ? 'border-[#7DE917] bg-[#1B1E25]'
                      : 'border-white/[0.08] bg-[#14161B]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-sm font-semibold text-white truncate">
                      {post.title}
                    </div>
                    <div className="mt-0.5 text-xs text-[#9CA2AF]">
                      {post.category} · {post.date}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTogglePostVisibility(post.dbId, post.published)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                        post.published !== false
                          ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                          : 'border border-white/10 bg-[#1B1E25] text-white/60'
                      }`}
                    >
                      {post.published !== false ? 'Published' : 'Draft'}
                    </button>
                    {post.dbId && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleEditBlogPost(post)}
                          className="inline-flex items-center gap-1 rounded-full border border-white/[0.12] bg-[#1B1E25] px-2.5 py-1 text-[11px] font-semibold text-white hover:border-[#7DE917] hover:text-[#7DE917] cursor-pointer"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        {isConfirming ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteBlogPost(post.dbId)}
                            className="rounded-full bg-rose-500 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-400 cursor-pointer"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePostId(post.dbId ?? null)}
                            aria-label={`Delete ${post.title}`}
                            className="rounded-full p-1 text-white/45 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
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
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="block text-xs font-semibold text-white/85">
                Target Keywords
              </label>
              <span className="text-[11px] font-mono text-[#9CA2AF] tabular-nums">
                {settingsForm.seoKeywords.length} / 1200
              </span>
            </div>
            <textarea
              rows={4}
              maxLength={1200}
              value={settingsForm.seoKeywords}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, seoKeywords: e.target.value })
              }
              className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
            />
            <p className="mt-1.5 text-[11px] text-[#9CA2AF]">
              Comma-separated keywords applied to meta keywords on every page.
            </p>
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

          {authMode !== 'env-passcode' && (
            <form
              onSubmit={handleUpdateOwnerPassword}
              className="rounded-2xl border border-white/[0.08] bg-[#14161B] p-5 space-y-4"
            >
              <div>
                <h3 className="font-display text-base font-medium text-white">
                  Owner Dashboard Password
                </h3>
                <p className="mt-1 text-xs text-[#9CA2AF]">
                  Set or rotate your direct CMS password for {OWNER_ADMIN_EMAIL} (stored securely with scrypt hashing).
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="New password (min 8 chars)"
                  value={newSecurityPassword}
                  onChange={(e) => setNewSecurityPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Confirm new password"
                  value={confirmSecurityPassword}
                  onChange={(e) => setConfirmSecurityPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#1B1E25] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#7DE917] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={updatingPassword}
                className="rounded-full bg-[#7DE917] px-5 py-2 text-xs font-semibold text-[#0B0C0F] hover:bg-[#93F334] disabled:opacity-50 cursor-pointer"
              >
                {updatingPassword ? 'Updating...' : 'Save Owner Password'}
              </button>
            </form>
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

      {activeTab === 'analytics' && (
        <AdminAnalyticsTab
          authorizedFetch={authorizedFetch}
          onOpenGeoTab={() => setActiveTab('geo')}
        />
      )}

      {activeTab === 'geo' && (
        <GeoTrackerPage embedded onNavigatePortfolio={onNavigateHome} />
      )}
    </div>
  );
}
