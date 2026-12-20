import type { SiteSettingsRecord } from '../db/repository';

export interface ShowcasePreview {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  theme: 'light' | 'dark' | 'violet' | 'lime';
  metrics: string[];
  description: string;
}

export interface CaseStudyMediaItem {
  url: string;
  caption?: string;
  width?: number;
  height?: number;
  sizeBytes?: number;
}

export interface ProjectItem {
  id: string;
  title: string;
  quarter: string;
  category: 'Fintech' | 'SaaS' | 'Agency' | 'Mobile';
  summary: string;
  tagline: string;
  headlineMockup: string;
  sublineMockup: string;
  backdropType:
    | 'invstor'
    | 'creativflow'
    | 'bnkify'
    | 'techbeta'
    | 'advertising'
    | 'cryptotech'
    | 'editortech'
    | 'pulseflow';
  featured: boolean;
  icon: string;
  accentColor: string;
  fontName: string;
  client: string;
  role: string;
  deliverables: string[];
  outcomes: { label: string; value: string }[];
  challenge: string;
  solution: string;
  overviewPoints: string[];
  executionNotes: string[];
  resultsSummary: string;
  resultHighlights: string[];
  coverImage?: string;
  caseStudyImages?: CaseStudyMediaItem[];
  liveUrl?: string;
}

export interface ServiceDetail {
  name: string;
  summary: string;
  timeline: string;
}

export interface ServiceCategory {
  id: 'design' | 'development' | 'research';
  title: string;
  accentBg: string;
  accentColor: string;
  items: ServiceDetail[];
}

export interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  role: string;
  avatar: string;
  location?: string;
  lat?: number;
  lng?: number;
}

export interface ProductItem {
  id: string;
  title: string;
  price: number;
  category: string;
  specs: string[];
  description: string;
  deviceType: 'iphone' | 'watch' | 'macbook' | 'ipad' | 'studio' | 'scene';
  featured: boolean;
}

export const ASSETS = {
  johnPortrait: '/assets/aistudio/shripal_portrait-960w.webp',
  deskWorkspace: '/src/assets/images/designer_desk_workspace_1796313607412.jpg',
  avatarSophie: '/src/assets/images/client_avatar_sophie_1796313607623.jpg',
  avatarDavid: '/src/assets/images/client_avatar_david_1796313607879.jpg',
  avatarElena: '/src/assets/images/client_avatar_elena_1796313608538.jpg',
  blogToolStudio: '/src/assets/images/blog_design_tool_studio_1796320182393.jpg',
  blogFigmaFlatlay: '/src/assets/images/blog_figma_wireframes_flatlay_1796320182144.jpg',
  blogTypographyDesk: '/src/assets/images/blog_typography_desk_flatlay_1796320182341.jpg',
  blogUxSketching: '/src/assets/images/blog_ux_wireframe_sketching_1796320182906.jpg',
  blogSprintReview: '/src/assets/images/blog_sprint_team_review_1796320183683.jpg',
  blogFontNotebook: '/src/assets/images/blog_font_pairing_notebook_1796320184060.jpg',
};

const EDITORIAL_IMAGE_ALTS: Record<string, string> = {
  '/assets/aistudio/shripal_portrait-960w.webp':
    'Illustrated portrait of Shripal Panchiwala wearing sunglasses with arms crossed in front of two off-road jeeps',
  '/assets/aistudio/a318bf11-4270-4b57-a820-72b84f3c4f7f_86801301.JPG':
    'Illustrated portrait of Shripal Panchiwala wearing sunglasses with arms crossed in front of two off-road jeeps',
  '/src/assets/images/designer_desk_workspace_1796313607412.jpg':
    'Designer wearing headphones working at a dual-monitor wooden desk with mobile UI wireframes on screen',
  '/src/assets/images/blog_design_tool_studio_1796320182393.jpg':
    'Designer smiling while sketching geometric UI blocks on a tablet at a wooden desk facing a studio monitor',
  '/src/assets/images/blog_figma_wireframes_flatlay_1796320182144.jpg':
    'Overhead view of a designer arranging printed UI wireframe cards, color swatches, and a laptop on a white desk',
  '/src/assets/images/blog_typography_desk_flatlay_1796320182341.jpg':
    'Overhead view of a designer sketching typography grids in a graph notebook next to color swatches and a laptop',
  '/src/assets/images/blog_ux_wireframe_sketching_1796320182906.jpg':
    'Designer in a sunlit studio holding hand-drawn mobile app flow wireframe sketches and a pencil',
  '/src/assets/images/blog_sprint_team_review_1796320183683.jpg':
    'Three product team members reviewing mobile interface screens on a studio monitor around a wooden table',
  '/src/assets/images/blog_font_pairing_notebook_1796320184060.jpg':
    'Overhead close-up of a hand lettering in an open notebook beside brand identity sticky notes and a cup of matcha',
  '/src/assets/images/john_carter_portrait_1796313607221.jpg':
    'Studio headshot of a bearded designer wearing glasses and a dark sweater resting his arms on a wooden desk',
};

export function getEditorialImageAlt(src: string | undefined, fallback: string): string {
  if (!src) return fallback;
  const clean = src.trim();
  return EDITORIAL_IMAGE_ALTS[clean] || fallback;
}

export function safeExternalUrl(url: string | undefined, fallback = '#'): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

export const CONTACT_FAQ_ITEMS = [
  {
    question: 'What is product design with Shripal Panchiwala?',
    answer:
      'Product design with Shripal Panchiwala is a clear, end-to-end process that turns complex software ideas into simple web and mobile apps. Every project pairs UX research, clean interface systems, and fast handoff so founders ship products users trust and love.',
  },
  {
    question: 'Are you open for new product design projects?',
    answer:
      'Yes, I am open for focused 2 to 8 week product design sprints, full UX/UI redesigns, brand identity systems, and Framer website builds. Teams can reach out anytime to book a free intro call and review scope.',
  },
  {
    question: 'What core UX/UI and brand design services do you offer?',
    answer:
      'My four core services are Product Design, UX/UI Design, Brand Design, and No-Code Framer Development. Whether you need a new SaaS dashboard, a crisp design system, or a launch-ready marketing site, every build is made to convert and scale cleanly.',
  },
  {
    question: 'Do you work with product teams across India?',
    answer:
      'Yes — based in Ahmedabad, I collaborate with founders, startups, and product teams across India using Figma, async Loom walkthroughs, and regular sprint reviews.',
  },
];

export interface SocialLinkItem {
  name: 'Dribbble' | 'Behance' | 'LinkedIn';
  url: string;
  short: string;
}

export const SOCIAL_LINKS: SocialLinkItem[] = [
  { name: 'Dribbble', url: 'https://dribbble.com/shri2', short: 'Dr' },
  {
    name: 'Behance',
    url: 'https://www.behance.net/shrimanojpanchiwala',
    short: 'Bē',
  },
  {
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/in/shripal-panchiwala/',
    short: 'in',
  },
];

export const CONTACT_INFO = {
  fullName: 'Shripal Panchiwala',
  roleTitle: 'Shripal Panchiwala - Product Designer',
  email: 'modishri6@gmail.com',
  phone: '',
  location: 'Ahmedabad, India',
};

export const HERO_SHOWCASES: ShowcasePreview[] = [
  {
    id: 'analytics-flow',
    title: 'Pulse Metrics UI',
    subtitle: 'Real-time revenue cockpit',
    category: 'SaaS Dashboard',
    theme: 'light',
    metrics: ['$148.2K MRR', '+24.8% QoQ'],
    description:
      'Modular analytics workspace built for SaaS finance teams to inspect subscription retention, cohort expansion, and runway forecasts in one glance.',
  },
  {
    id: 'editortech-x',
    title: 'Editortech X',
    subtitle: 'Webflow & code IDE interface',
    category: 'Developer Tool',
    theme: 'dark',
    metrics: ['42ms Render', '99.4% Adoption'],
    description:
      'A sleek browser-native code editor pairing semantic syntax highlighting with live split-pane UI previews and zero-latency keyboard navigation.',
  },
  {
    id: 'cryptotech-x',
    title: 'Cryptotech X',
    subtitle: 'Digital asset vault & exchange',
    category: 'Web3 & Fintech',
    theme: 'violet',
    metrics: ['$2.4B Volume', 'Sub-2s Swaps'],
    description:
      'High-trust consumer crypto landing experience featuring tactile 3D glass visuals, institutional security messaging, and streamlined onboarding.',
  },
  {
    id: 'techbeta-x',
    title: 'Techbeta X',
    subtitle: 'Task management mobile suite',
    category: 'iOS Product',
    theme: 'lime',
    metrics: ['4.9★ Rating', '180K Users'],
    description:
      'Playful yet disciplined mobile productivity interface designed to keep distributed product teams aligned on daily sprints without notification fatigue.',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'invstor-x',
    title: 'Invstor X',
    quarter: 'Q4 2025',
    category: 'Fintech',
    featured: true,
    icon: '💎',
    accentColor: '#3F68FB',
    fontName: 'Onest Display',
    summary:
      'Redesigned the flagship digital presence and deal-flow portal for a New York venture firm backing early-stage climate and AI founders.',
    tagline: 'Investment Firm Website',
    headlineMockup: 'We invest in the companies of the future, today',
    sublineMockup: 'Backing seed-stage technical founders across North America and Europe.',
    backdropType: 'invstor',
    client: 'Invstor Capital Partners',
    role: 'Lead Product Designer & Webflow Architect',
    deliverables: ['Brand Refresh', 'UX Architecture', 'Interactive Portfolio Grid', 'Webflow CMS'],
    outcomes: [
      { label: 'Founder Inbound', value: '+58%' },
      { label: 'Avg. Session Time', value: '3m 42s' },
      { label: 'Lighthouse Score', value: '99 / 100' },
    ],
    challenge:
      'Invstor Partners needed a credible digital home that balanced institutional trust with founder-friendly warmth, replacing an outdated static brochure site.',
    solution:
      'Built a clean editorial grid anchored by an interactive portfolio filter, crisp thesis cards, and custom micro-interactions optimized for fast mobile review.',
    overviewPoints: [
      'Audited 18 institutional venture sites and interviewed 12 seed founders to simplify pitch submission.',
      'Rebuilt the investment thesis architecture into scannable vertical tracks covering AI, Climate, and Bio.',
      'Engineered an interactive portfolio company directory filterable by stage, sector, and partner lead.',
      'Delivered a modular Webflow CMS setup allowing partners to publish memos and founder stories independently.',
    ],
    executionNotes: [
      'We paired luminous ultramarine gradient ribbons with crisp architectural gridlines and restrained editorial typography so complex fund data feels immediately approachable.',
      'Every component was prototyped interactively in Figma with real company datasets before transferring into clean Client-First Webflow classes for sub-second initial page loads.',
    ],
    resultsSummary:
      'Within 60 days of launch, founder inbound pitch quality improved noticeably while partner publishing speed dropped from days to minutes.',
    resultHighlights: [
      '+58% increase in qualified seed-stage pitch submissions across climate and AI verticals.',
      '3m 42s average session duration across thesis and portfolio company deep-dives.',
      '99 / 100 desktop Lighthouse performance score with fluid 60fps scroll choreography.',
    ],
  },
  {
    id: 'creativflow-x',
    title: 'Creativflow X',
    quarter: 'Q3 2025',
    category: 'Agency',
    featured: true,
    icon: '🎨',
    accentColor: '#EC4899',
    fontName: 'Plus Jakarta',
    summary:
      'Crafted a vibrant brand identity, motion system, and conversion-focused agency website tailored for fast-growing consumer startups.',
    tagline: 'Marketing Agency Website',
    headlineMockup: 'We help you to grow your business to the next level',
    sublineMockup: 'Full-funnel creative strategy, paid social sprints, and conversion design.',
    backdropType: 'creativflow',
    client: 'Creativflow Studio NYC',
    role: 'Product & Brand Designer',
    deliverables: ['Visual Identity', '3D Art Direction', 'Case Study Templates', 'Custom Animations'],
    outcomes: [
      { label: 'Qualified Leads', value: '+74%' },
      { label: 'Bounce Reduction', value: '-36%' },
      { label: 'Proposal Velocity', value: '2.1x' },
    ],
    challenge:
      'Creativflow struggled to differentiate their multidisciplinary growth sprints from traditional slow-moving creative agencies.',
    solution:
      'Paired luminous gradient art direction with scannable ROI case studies and an interactive scope estimator directly inside the landing flow.',
    overviewPoints: [
      'Positioned Creativflow around transparent 14-day growth sprints rather than vague retainer tiers.',
      'Created signature 3D gradient spheres and high-contrast dark surfaces to anchor campaign previews.',
      'Structured case study pages around clear before-and-after ROAS metrics and creative hooks.',
      'Integrated a frictionless sprint-booking flow tied directly to Calendly and CRM lead scoring.',
    ],
    executionNotes: [
      'Instead of hiding deliverables behind sales calls, the landing experience opens directly with visual campaign proof and real client performance multipliers.',
      'Responsive grid choreography ensures interactive motion loops remain silky smooth on mobile devices without heavy video payload overhead.',
    ],
    resultsSummary:
      'The relaunch elevated Creativflow into larger Series A/B growth retainers while cutting qualification calls in half.',
    resultHighlights: [
      '+74% lift in qualified inbound sprint bookings within the first quarter.',
      '36% reduction in homepage bounce rate driven by clear above-the-fold positioning.',
      '2.1x faster proposal sign-off using interactive scope breakdowns.',
    ],
  },
  {
    id: 'bnkify-x',
    title: 'Bnkify X',
    quarter: 'Q2 2025',
    category: 'Fintech',
    featured: true,
    icon: '🏦',
    accentColor: '#FF9D66',
    fontName: 'Inter Tight',
    summary:
      'Designed an end-to-end banking dashboard and multi-currency card system that simplifies treasury workflows for modern remote teams.',
    tagline: 'Banking App Website',
    headlineMockup: 'Smarter business treasury in real time',
    sublineMockup: 'Instant virtual cards, automated expense rules, and transparent FX.',
    backdropType: 'bnkify',
    client: 'Bnkify Financial',
    role: 'Principal Product Designer',
    deliverables: ['Design System', 'iPad & Web App UI', 'Card Management Flow', 'Marketing Site'],
    outcomes: [
      { label: 'Onboarding Completion', value: '92%' },
      { label: 'Support Tickets', value: '-41%' },
      { label: 'Design Tokens', value: '240+' },
    ],
    challenge:
      'Finance operators felt overwhelmed switching between spreadsheets, wire portals, and legacy card portals during month-end close.',
    solution:
      'Unified balances, card limits, and real-time transaction feeds into one tactile iPad-first cockpit with clear visual hierarchy.',
    overviewPoints: [
      'Conducted workflow shadowing with 14 startup controllers managing multi-currency vendor payouts.',
      'Consolidated wire approvals, virtual card limits, and FX spreads into a single overview cockpit.',
      'Architected 240+ semantic Figma tokens supporting crisp light tables and obsidian executive cards.',
      'Shipped an accompanying marketing website showcasing interactive product previews.',
    ],
    executionNotes: [
      'Financial clarity begins with tabular numeral discipline and zero decorative noise. Every card container surfaces balance, spend cap, and pending status in two glances.',
      'Close engineering collaboration ensured responsive drawer transitions and keyboard shortcuts shipped cleanly in production React.',
    ],
    resultsSummary:
      'Bnkify achieved industry-leading self-serve business onboarding completion and sharply reduced treasury support escalations.',
    resultHighlights: [
      '92% self-serve KYB and corporate card issuance completion rate.',
      '41% reduction in card limit and FX support tickets post-redesign.',
      '240+ documented Figma & CSS tokens powering web, iPad, and marketing surfaces.',
    ],
  },
  {
    id: 'techbeta-case',
    title: 'Techbeta X',
    quarter: 'Q1 2025',
    category: 'Mobile',
    featured: false,
    icon: '📱',
    accentColor: '#DDFB38',
    fontName: 'General Sans',
    summary:
      'Designed a crisp iOS and Android sprint companion that helps fast-moving product squads triage notes, reviews, and shipped milestones.',
    tagline: 'Tech App Website',
    headlineMockup: 'Keep every sprint focused and visible',
    sublineMockup: 'Lightweight daily check-ins, design review notes, and clean releases.',
    backdropType: 'techbeta',
    client: 'Techbeta Software',
    role: 'Product Designer',
    deliverables: ['iOS & Android UI', 'Motion Prototypes', 'Design System'],
    outcomes: [
      { label: 'Daily Active Rate', value: '79%' },
      { label: 'Triage Speed', value: '3.2x' },
      { label: 'Retention D30', value: '68%' },
    ],
    challenge:
      'Existing project management mobile apps felt cramped and forced desktop tables onto 6-inch screens.',
    solution:
      'Created thumb-friendly priority cards with high-contrast lime highlights and gesture-driven issue updates.',
    overviewPoints: [
      'Reimagined team notes and sprint checklists specifically around one-handed mobile ergonomics.',
      'Introduced color-coded category chips and quick-add sheets replacing nested folder trees.',
      'Paired tactile lime brand highlights with pure white cards for unmistakable readability outdoors.',
      'Built an interactive Webflow product launch showcase with App Store & Android download flows.',
    ],
    executionNotes: [
      'By stripping away spreadsheet columns, team members can review design feedback and reorganize afternoon tasks in under 20 seconds.',
      'Custom spring gesture prototypes guided iOS and Android engineers on swipe-to-resolve thresholds and haptic confirmation feedback.',
    ],
    resultsSummary:
      'Techbeta X crossed 180K active mobile users with sustained 30-day retention outpacing legacy workspace companions.',
    resultHighlights: [
      '79% daily active usage among invited product and engineering squads.',
      '3.2x faster note categorization and sprint triage compared to v1.',
      '68% Day-30 retention alongside a 4.9-star iOS App Store rating.',
    ],
  },
  {
    id: 'advertising-x',
    title: 'Advertising X',
    quarter: 'Q4 2024',
    category: 'SaaS',
    featured: false,
    icon: '📣',
    accentColor: '#FF3B30',
    fontName: 'General Sans',
    summary:
      'Built a bold coral-red SaaS marketing flagship and attribution analytics workspace helping growth teams measure ad spend lift in real time.',
    tagline: 'Modern SaaS Website',
    headlineMockup: 'Take your website analytics to the next level',
    sublineMockup: 'Real-time ROAS attribution, cohort funnels, and automated campaign alerts.',
    backdropType: 'advertising',
    client: 'Advertising X Inc.',
    role: 'UX / UI & Brand Designer',
    deliverables: ['Figma Screens & Design System', 'Analytics Dashboard UI', 'Webflow Marketing Site'],
    outcomes: [
      { label: 'Trial Conversions', value: '+64%' },
      { label: 'ROAS Lift Visibility', value: '+24%' },
      { label: 'Page Speed', value: '98 / 100' },
    ],
    challenge:
      'Growth marketers struggled to communicate multi-channel campaign attribution to executives cleanly before demos.',
    solution:
      'Designed a punchy coral-red brand system anchored by scannable KPI callouts and clean light-mode MacBook product previews.',
    overviewPoints: [
      'Defined core attribution metrics and simplified funnel visualization cards for non-technical executives.',
      'Built a clean typographic hierarchy anchored by General Sans display scales and crisp tabular numbers.',
      'Designed interactive product preview modules demonstrating live ROAS deltas directly on the marketing page.',
      'Packaged reusable Figma UI screens and responsive breakpoints for rapid engineering handoff.',
    ],
    executionNotes: [
      'Using bold vermilion surfaces sparingly as focal anchors allowed complex analytics charts and campaign tables to remain calm, structured, and crisp.',
      'We crafted bespoke category cards, annotation callouts, and multi-device spreads so marketing and product experiences feel unmistakably unified.',
    ],
    resultsSummary:
      'The unified brand and product overhaul drove immediate increases in self-serve workspace trials and demo bookings.',
    resultHighlights: [
      '+64% lift in qualified self-serve workspace trial activations.',
      '+24% faster executive insight discovery across multi-touch campaign cohorts.',
      '98 / 100 Google Lighthouse score across desktop and mobile viewports.',
    ],
  },
  {
    id: 'cryptotech-case',
    title: 'Cryptotech X',
    quarter: 'Q3 2024',
    category: 'Fintech',
    featured: false,
    icon: '🪙',
    accentColor: '#8B5CF6',
    fontName: 'Onest Display',
    summary:
      'Created an approachable multi-chain wallet interface and product launch site eliminating jargon for first-time self-custody users.',
    tagline: 'Crypto Website',
    headlineMockup: 'Crypto buying and trading, supercharged',
    sublineMockup: 'Human-readable transaction previews and hardware-grade protection.',
    backdropType: 'cryptotech',
    client: 'Cryptotech Global',
    role: 'Product Design Lead',
    deliverables: ['Mobile Wallet UI', '3D Visual System', 'Security Flow Audit'],
    outcomes: [
      { label: 'First Swap Time', value: '38 sec' },
      { label: 'App Store Score', value: '4.8 / 5' },
      { label: 'Active Wallets', value: '310K+' },
    ],
    challenge:
      'Complex hex addresses and unpredictable gas dialogs caused over half of new users to abandon their first wallet transfer.',
    solution:
      'Introduced plain-English simulation cards and unified asset rows paired with a distinctive deep-violet visual language.',
    overviewPoints: [
      'Audited every step of seed-phrase backup and token approval to eliminate anxiety-inducing friction.',
      'Replaced raw contract hashes with human-readable balance delta previews before signing.',
      'Art-directed deep cosmic violet 3D visuals paired with frosted glass dashboard elements.',
      'Unified desktop browser extension and iOS mobile wallet interaction patterns.',
    ],
    executionNotes: [
      'Security and approachability do not have to conflict. By giving every swap a clear visual simulation summary, new users understand risk and outcome instantaneously.',
      'All dark-mode elevation levels were carefully calibrated for OLED readability and strict WCAG contrast compliance.',
    ],
    resultsSummary:
      'Cryptotech X scaled past 310K active wallets while cutting onboarding drop-off to an all-time low.',
    resultHighlights: [
      '38-second median time from install to verified first cross-chain swap.',
      '4.8 / 5 App Store review average across more than 12,000 customer ratings.',
      '310K+ active self-custody wallets onboarded within six months of launch.',
    ],
  },
  {
    id: 'editortech-case',
    title: 'Editortech X',
    quarter: 'Q2 2024',
    category: 'SaaS',
    featured: false,
    icon: '💻',
    accentColor: '#38BDF8',
    fontName: 'JetBrains Mono',
    summary:
      'Built a developer-first cloud IDE marketing site and interactive live code playground showcasing zero-config deployment workflows.',
    tagline: 'Developer IDE Website',
    headlineMockup: 'Write clean code from browser to production',
    sublineMockup: 'Instant cloud sandboxes, collaborative cursors, and native Git workflows.',
    backdropType: 'editortech',
    client: 'Editortech Labs',
    role: 'Senior UI/UX Designer',
    deliverables: ['Interactive Playground UI', 'Iconography Pack', 'Webflow Launch'],
    outcomes: [
      { label: 'Sandbox Signups', value: '+88%' },
      { label: 'Docs Engagement', value: '4m 15s' },
      { label: 'Component Reuse', value: '94%' },
    ],
    challenge:
      'Developers ignored static feature bullets and wanted to experience the editor responsiveness immediately on the homepage.',
    solution:
      'Designed a high-contrast dark workspace hero with clickable file tabs and instant visual previews that communicate speed within 3 seconds.',
    overviewPoints: [
      'Placed an interactive zero-latency browser IDE sandbox front-and-center above the fold.',
      'Crafted a custom 48-icon technical glyph library tailored for Git diffs, branches, and runtime logs.',
      'Designed dark and high-contrast syntax color themes tuned for 8-hour coding sessions.',
      'Built streamlined keyboard-first command palette flows across both editor and documentation.',
    ],
    executionNotes: [
      'Developers judge tooling precision in seconds. Every border pixel, monospace baseline, and keyboard shortcut badge was refined for authentic engineering craft.',
      'Documentation pages and marketing modules share one unified dark design system so transitioning into the app feels seamless.',
    ],
    resultsSummary:
      'Editortech X dramatically improved developer activation directly from organic search and launch campaigns.',
    resultHighlights: [
      '+88% surge in instant cloud sandbox activations from homepage visitors.',
      '4m 15s average time spent exploring interactive API docs and live playgrounds.',
      '94% UI component reuse shared between docs, marketing site, and web IDE.',
    ],
  },
  {
    id: 'pulseflow-x',
    title: 'Pulseflow X',
    quarter: 'Q1 2024',
    category: 'SaaS',
    featured: false,
    icon: '📊',
    accentColor: '#10B981',
    fontName: 'DM Sans',
    summary:
      'Designed an AI-assisted revenue intelligence platform giving B2B finance teams real-time retention cohorts, ARR forecasting, and churn alerts.',
    tagline: 'AI Analytics Platform',
    headlineMockup: 'Forecast every revenue cohort with confidence',
    sublineMockup: 'Automated MRR breakdowns, net retention heatmaps, and board-ready exports.',
    backdropType: 'pulseflow',
    client: 'Pulseflow Metrics',
    role: 'Principal Product Designer',
    deliverables: ['Product UI Architecture', 'Chart System', 'Design Tokens', 'Marketing Flagship'],
    outcomes: [
      { label: 'Board Report Prep', value: '-70%' },
      { label: 'MRR Forecast Accuracy', value: '98.4%' },
      { label: 'Enterprise Pilots', value: '3.0x' },
    ],
    challenge:
      'Finance leaders spent days reconciling Stripe exports with spreadsheet cohort models before every investor update.',
    solution:
      'Crafted an editorial emerald-and-obsidian cockpit surfacing net dollar retention, expansion triggers, and scenario sliders on one screen.',
    overviewPoints: [
      'Interviewed 18 SaaS CFOs and RevOps leads to standardize net dollar retention definitions.',
      'Designed interactive ARR waterfall and churn cohort heatmap components with instant CSV/PDF export.',
      'Introduced real-time scenario sliders letting operators model hiring and pricing changes live.',
      'Launched an editorial emerald marketing site demonstrating live revenue telemetry visually.',
    ],
    executionNotes: [
      'Dense financial tables fail when every number competes for attention. We established a strict three-tier typographic scale using tabular numerals.',
      'Subtle emerald delta pills highlight positive expansion anomalies while neutral slates keep baseline metrics effortless to scan.',
    ],
    resultsSummary:
      'Pulseflow X tripled enterprise pilot velocity and became the daily financial cockpit for over 400 B2B startups.',
    resultHighlights: [
      '70% reduction in monthly board deck preparation time for finance teams.',
      '98.4% forecasting confidence across automated Stripe and billing integrations.',
      '3.0x increase in enterprise annual contract pilots following the v2 launch.',
    ],
  },
];

export interface CoreServiceSpec {
  id: 'product-design' | 'ux-ui-design' | 'graphic-brand-design' | 'nocode-development';
  number: string;
  title: string;
  titleTop: string;
  titleBottom: string;
  description: string;
  timeline: string;
  idealFor: string;
  icon: 'product' | 'uxui' | 'brand' | 'nocode';
  deliverables: ServiceDetail[];
}

export const CORE_SERVICES: CoreServiceSpec[] = [
  {
    id: 'product-design',
    number: '01',
    title: 'Product Design',
    titleTop: 'Product',
    titleBottom: 'Design',
    description:
      'End-to-end product thinking, from the first uncertain brief to a shipped interface people can use without a manual.',
    timeline: '4 – 8 weeks',
    idealFor: 'SaaS teams, 0-to-1 founders & product rebuilds',
    icon: 'product',
    deliverables: [
      {
        name: 'Product strategy',
        summary: 'Product framing, prioritization, and roadmap alignment around clear customer and business outcomes.',
        timeline: '1 – 2 weeks',
      },
      {
        name: 'User experience',
        summary: 'Friction-free end-to-end journeys that remove guesswork from complex multi-step software tasks.',
        timeline: '2 – 4 weeks',
      },
      {
        name: 'Interface design',
        summary: 'Crisp, accessible desktop and mobile screens built with disciplined visual hierarchy and typography.',
        timeline: '2 – 5 weeks',
      },
      {
        name: 'Product workflows',
        summary: 'Edge cases, empty states, permissions, and onboarding paths mapped cleanly before code begins.',
        timeline: '1 – 3 weeks',
      },
      {
        name: 'Prototyping',
        summary: 'Interactive Figma prototypes stakeholders and customers can click through and validate early.',
        timeline: '1 – 2 weeks',
      },
    ],
  },
  {
    id: 'ux-ui-design',
    number: '02',
    title: 'UX/UI Design',
    titleTop: 'UX/UI',
    titleBottom: 'Design',
    description:
      'Research-led interface work: understanding how people actually behave, then designing the shortest honest path.',
    timeline: '3 – 6 weeks',
    idealFor: 'Growing apps seeking higher activation & retention',
    icon: 'uxui',
    deliverables: [
      {
        name: 'UX research',
        summary: 'Moderated user interviews, usability teardowns, and behavioral synthesis grounded in real sessions.',
        timeline: '1 – 2 weeks',
      },
      {
        name: 'Wireframing',
        summary: 'Fast structural layouts that validate information architecture before visual polish.',
        timeline: '1 – 2 weeks',
      },
      {
        name: 'User flows',
        summary: 'Task-by-task screen mapping covering happy paths, error recovery, and decision branches.',
        timeline: '1 week',
      },
      {
        name: 'Interface systems',
        summary: 'Scalable Figma variables, reusable components, and state libraries engineered for team speed.',
        timeline: '2 – 4 weeks',
      },
      {
        name: 'Usability improvements',
        summary: 'Targeted UX audits that simplify clunky flows and lift conversion without a full rewrite.',
        timeline: '1 – 2 weeks',
      },
    ],
  },
  {
    id: 'graphic-brand-design',
    number: '03',
    title: 'Graphic & Brand Design',
    titleTop: 'Graphic &',
    titleBottom: 'Brand Design',
    description:
      'Identity, editorial layout and digital assets with the restraint of print and the flexibility of a system.',
    timeline: '2 – 5 weeks',
    idealFor: 'Startups launching, rebranding & raising capital',
    icon: 'brand',
    deliverables: [
      {
        name: 'Brand identity',
        summary: 'Distinctive wordmarks, symbols, color systems, and typographic guidelines built to stand apart.',
        timeline: '3 – 5 weeks',
      },
      {
        name: 'Visual communication',
        summary: 'Clear editorial layouts, investor pitch decks, and storytelling visuals that explain value fast.',
        timeline: '1 – 3 weeks',
      },
      {
        name: 'Digital assets',
        summary: 'Social launch kits, product illustrations, and cohesive web graphics ready for immediate shipping.',
        timeline: '1 – 2 weeks',
      },
      {
        name: 'Marketing design',
        summary: 'Campaign landing visuals, ad creative systems, and high-craft promotional collateral.',
        timeline: '1 – 3 weeks',
      },
      {
        name: 'Creative direction',
        summary: 'Unified visual oversight across product UI, photography, motion, and launch storytelling.',
        timeline: '2 – 4 weeks',
      },
    ],
  },
  {
    id: 'nocode-development',
    number: '04',
    title: 'No-Code Development',
    titleTop: 'No-Code',
    titleBottom: 'Development',
    description:
      'Design that ships. Responsive, fast, accessible websites built and handed over without an engineering queue.',
    timeline: '2 – 5 weeks',
    idealFor: 'Marketing teams wanting fast, self-editable launches',
    icon: 'nocode',
    deliverables: [
      {
        name: 'Website design',
        summary: 'Custom marketing flagships engineered for clarity, strong storytelling, and high conversion.',
        timeline: '2 – 4 weeks',
      },
      {
        name: 'Framer development',
        summary: 'Interactive, motion-rich Framer sites built cleanly with CMS collections and fast load speeds.',
        timeline: '2 – 4 weeks',
      },
      {
        name: 'Responsive websites',
        summary: 'Pixel-tested layouts calibrated across phones, tablets, laptops, and wide desktop displays.',
        timeline: '2 – 3 weeks',
      },
      {
        name: 'Landing pages',
        summary: 'Focused campaign and product launch pages structured to turn qualified traffic into leads.',
        timeline: '1 – 2 weeks',
      },
      {
        name: 'Design-to-development handoff',
        summary: 'Clean class architecture, CMS training, SEO setup, and documentation for effortless ownership.',
        timeline: '1 week',
      },
    ],
  },
];

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'design',
    title: 'Design',
    accentBg: '#FFE8D9',
    accentColor: '#EA6B2D',
    items: [
      {
        name: 'Web design',
        summary: 'High-converting marketing websites, editorial layouts, and responsive design systems tailored to your brand.',
        timeline: '2 – 4 weeks',
      },
      {
        name: 'Graphic design',
        summary: 'Campaign art direction, custom iconography, pitch decks, and crisp launch visuals.',
        timeline: '1 – 2 weeks',
      },
      {
        name: 'Brand design',
        summary: 'Distinctive logos, typographic hierarchies, color systems, and comprehensive brand books.',
        timeline: '3 – 5 weeks',
      },
      {
        name: 'App design',
        summary: 'End-to-end iOS, Android, and SaaS product interfaces backed by interactive Figma prototypes.',
        timeline: '4 – 8 weeks',
      },
    ],
  },
  {
    id: 'development',
    title: 'Development',
    accentBg: '#EAE8FF',
    accentColor: '#6652E6',
    items: [
      {
        name: 'HTML / CSS / Webflow',
        summary: 'Pixel-accurate semantic frontend builds with clean class naming and accessible keyboard navigation.',
        timeline: '2 – 3 weeks',
      },
      {
        name: 'Webflow development',
        summary: 'Scalable CMS architectures, Client-First builds, and fluid interactive motion your marketing team can edit.',
        timeline: '2 – 5 weeks',
      },
      {
        name: 'Custom development',
        summary: 'Production React, TypeScript, and Tailwind CSS web applications engineered for speed and clarity.',
        timeline: '3 – 6 weeks',
      },
      {
        name: 'APIs and integrations',
        summary: 'Seamless connections to Stripe, HubSpot, analytics pipelines, and headless content platforms.',
        timeline: '1 – 3 weeks',
      },
    ],
  },
  {
    id: 'research',
    title: 'Research',
    accentBg: '#DCF0FF',
    accentColor: '#2579D9',
    items: [
      {
        name: 'Market research',
        summary: 'Qualitative user interviews and buyer journey mapping that uncover unmet product opportunities.',
        timeline: '1 – 2 weeks',
      },
      {
        name: 'Brand evolution',
        summary: 'Positioning audits and messaging frameworks to transition startups smoothly into enterprise readiness.',
        timeline: '2 – 3 weeks',
      },
      {
        name: 'Competitors analysis',
        summary: 'Deep teardown of category UX patterns, pricing pages, and onboarding flows to carve clear whitespace.',
        timeline: '1 week',
      },
      {
        name: 'AI consultation',
        summary: 'Pragmatic UX patterns for copilot interfaces, trust calibration, and human-in-the-loop workflows.',
        timeline: '1 – 2 weeks',
      },
    ],
  },
];

export interface ExtendedServiceCategory {
  id: 'design' | 'development' | 'research' | 'animation' | 'creative' | 'management';
  title: string;
  gradient: string;
  border: string;
  items: ServiceDetail[];
}

export const ALL_SERVICE_CATEGORIES: ExtendedServiceCategory[] = [
  {
    id: 'design',
    title: 'Design',
    gradient: 'linear-gradient(135deg, #FFC39E 0%, #FF8E53 100%)',
    border: '#FFAC7D',
    items: SERVICE_CATEGORIES[0].items,
  },
  {
    id: 'development',
    title: 'Development',
    gradient: 'linear-gradient(135deg, #E7DEFF 0%, #C7B3FF 100%)',
    border: '#D4C3FF',
    items: SERVICE_CATEGORIES[1].items,
  },
  {
    id: 'research',
    title: 'Research',
    gradient: 'linear-gradient(135deg, #8EC5FF 0%, #4495FF 100%)',
    border: '#7EB9FF',
    items: SERVICE_CATEGORIES[2].items,
  },
  {
    id: 'animation',
    title: 'Animation',
    gradient: 'linear-gradient(135deg, #8BB8FF 0%, #4A8BFF 100%)',
    border: '#7DB0FF',
    items: [
      {
        name: '2D animation',
        summary: 'Crisp UI micro-interactions, Lottie product loops, and lightweight web state transitions.',
        timeline: '1 – 2 weeks',
      },
      {
        name: '3D animation',
        summary: 'Rendered hardware turntables, glass material loops, and tactile product launch visuals.',
        timeline: '2 – 4 weeks',
      },
      {
        name: 'Motion graphics',
        summary: 'Launch trailers, social announcement reels, and kinetic typographic storytelling.',
        timeline: '2 – 3 weeks',
      },
      {
        name: 'Explainer videos',
        summary: 'Concise 60-second product walkthroughs turning complex SaaS workflows into instant clarity.',
        timeline: '3 – 4 weeks',
      },
    ],
  },
  {
    id: 'creative',
    title: 'Creative direction',
    gradient: 'linear-gradient(135deg, #FFC39E 0%, #FF8E53 100%)',
    border: '#FFAC7D',
    items: [
      {
        name: 'Visual storytelling',
        summary: 'Cohesive campaign narratives spanning web flagships, keynote decks, and product photography.',
        timeline: '2 – 3 weeks',
      },
      {
        name: 'Brand identity',
        summary: 'Distinctive visual worlds, color palettes, bespoke illustration styles, and typography systems.',
        timeline: '3 – 5 weeks',
      },
      {
        name: 'Content strategy',
        summary: 'Clear messaging architecture, feature hierarchy, and conversion-focused editorial copywriting.',
        timeline: '1 – 2 weeks',
      },
      {
        name: 'Art direction',
        summary: 'Hands-on visual oversight for 3D renders, editorial shoots, and multi-channel launches.',
        timeline: '2 – 4 weeks',
      },
    ],
  },
  {
    id: 'management',
    title: 'Project management',
    gradient: 'linear-gradient(135deg, #E7DEFF 0%, #C7B3FF 100%)',
    border: '#D4C3FF',
    items: [
      {
        name: 'Task coordination',
        summary: 'Structured Linear/Figma sprint rituals keeping design, engineering, and stakeholders aligned.',
        timeline: 'Ongoing',
      },
      {
        name: 'Resource allocation',
        summary: 'Scoping specialist design, motion, and Webflow engineering bandwidth around launch milestones.',
        timeline: '1 week',
      },
      {
        name: 'Timeline management',
        summary: 'Realistic milestone roadmaps with weekly async video Loom check-ins and predictable delivery.',
        timeline: 'Ongoing',
      },
      {
        name: 'Risk management',
        summary: 'Proactive technical feasibility checks and design QA preventing costly late-stage rework.',
        timeline: 'Ongoing',
      },
    ],
  },
];

export const TESTIMONIALS: TestimonialItem[] = [];

export const PRODUCTS: ProductItem[] = [
  {
    id: 'iphone-16-mockups',
    title: 'iPhone 16 Pro Max mockups',
    price: 99,
    category: 'Device Mockups',
    featured: true,
    deviceType: 'iphone',
    specs: ['24 Studio Angles', 'Figma + PSD (6K)', 'Titanium Finishes', 'Smart Layer Ready'],
    description:
      'Ultra-crisp angled and frontal iPhone 16 Pro Max hardware scenes crafted with soft architectural lighting and customizable screen reflections.',
  },
  {
    id: 'apple-watch-mockups',
    title: 'Apple Watch Series 8 mockups',
    price: 15,
    category: 'Wearable Mockups',
    featured: true,
    deviceType: 'watch',
    specs: ['14 Minimal Views', 'Figma + PSD (5K)', 'Midnight & Starlight', 'Transparent BG'],
    description:
      'Clean wearable UI presentation frames ideal for fitness apps, notification concepts, and micro-interaction case studies.',
  },
  {
    id: 'macbook-m3-mockups',
    title: 'MacBook M3 mockups',
    price: 35,
    category: 'Laptop Mockups',
    featured: true,
    deviceType: 'macbook',
    specs: ['18 Desktop Angles', 'Figma + Blender + PSD', 'Space Black & Silver', '6000 × 4500 px'],
    description:
      'High-resolution MacBook Pro M3 studio renders engineered specifically for SaaS dashboards, dark-mode developer tools, and hero visuals.',
  },
  {
    id: 'ipad-pro-mockups',
    title: 'iPad Pro M4 studio mockups',
    price: 45,
    category: 'Tablet Mockups',
    featured: false,
    deviceType: 'ipad',
    specs: ['16 Isometric Views', 'Figma + PSD (6K)', 'Apple Pencil Pro Prop', 'Clean Shadows'],
    description:
      'Minimalist floating and tabletop iPad Pro scenes tailored for fintech cockpits, creative canvases, and editorial readers.',
  },
  {
    id: 'studio-display-pack',
    title: 'Studio Display desk kit',
    price: 59,
    category: 'Desktop Scenes',
    featured: false,
    deviceType: 'studio',
    specs: ['12 Desk Compositions', 'Editable Lighting', 'Figma Components', 'Commercial License'],
    description:
      'Architectural workstation mockups featuring anodized aluminum displays to showcase web apps in warm daylight environments.',
  },
  {
    id: 'minimal-clay-bundle',
    title: 'All-device clay bundle',
    price: 129,
    category: 'Complete Bundle',
    featured: false,
    deviceType: 'scene',
    specs: ['65+ Clay & Metal Assets', 'Multi-Device Grids', 'Lifetime Updates', 'Unlimited Projects'],
    description:
      'Complete multi-device library combining phones, laptops, tablets, and watches in matching soft-clay and realistic aluminum finishes.',
  },
];

export const FEATURED_BRANDS = [
  'Company',
  'Agency',
  'Venture',
  'Startup',
  'Institute',
  'Enterprise',
];

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  category: 'Articles' | 'Resources' | 'News';
  date: string;
  readTime: string;
  image: string;
  secondaryImage: string;
  featured: boolean;
  leadHeading: string;
  paragraphs: string[];
  speedHeading: string;
  speedIntro: string;
  speedPoints: string[];
  speedOutro: string;
  middleParagraph: string;
  featuresHeading: string;
  featuresParagraph: string;
  pullQuote: string;
  quoteFollowup: string;
  wrapUpHeading: string;
  wrapUpParagraph: string;
  takeaways: string[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'right-design-tool-2025',
    title: 'What is the right design tool to choose in 2025?',
    excerpt:
      'Comparing Figma, Framer, Webflow, and interactive prototyping stacks for agile product teams balancing craft speed with design-system rigor.',
    category: 'Resources',
    date: 'Jul 2, 2024',
    readTime: '6 min read',
    image: ASSETS.blogToolStudio,
    secondaryImage: ASSETS.blogFontNotebook,
    featured: true,
    leadHeading: 'A tool truly built for product design',
    paragraphs: [
      'Selecting a core design stack has less to do with marketing checklists and everything to do with how fast your product squad moves from rough concept to shipped interfaces without losing precision along the way.',
      'For component-heavy SaaS applications and cross-platform token systems, Figma remains unmatched thanks to semantic variables, Dev Mode inspections, and multiplayer branching across distributed engineering teams.',
    ],
    speedHeading: 'Working with this stack improves your design speed considerably',
    speedIntro:
      'When teams align around shared tokens and standardized layout primitives, daily handoff friction disappears and designers spend more energy solving user problems rather than nudging containers.',
    speedPoints: [
      'Centralized spacing, radius, and typography variables keep desktop and mobile screens consistent automatically.',
      'Interactive component states allow stakeholders to test real hover, empty, and error behaviors before engineering starts.',
      'Paired Webflow or React build pipelines let marketing teams iterate on launch pages decoupled from core app sprints.',
      'Shared component libraries cut duplicate screen reviews and shorten weekly design QA cycles in half.',
    ],
    speedOutro:
      'Instead of forcing one monolithic tool to do everything poorly, pairing a calm interface canvas with a clean production publishing layer gives startups both velocity and architectural longevity.',
    middleParagraph:
      'Whether you are launching a venture studio flagship or scaling a multi-product fintech suite, choosing tools with transparent export formats protects your team against messy redesigns twelve months later.',
    featuresHeading: 'Key features that elevate your process',
    featuresParagraph:
      'Modern design environments now bridge visual layout directly with production CSS variables, responsive breakpoints, and subtle spring physics prototypes that engineers can inspect accurately.',
    pullQuote:
      '"The strongest design tool is rarely the loudest one—it is the workspace that quietly removes friction between a product insight and a shipped customer experience."',
    quoteFollowup:
      'Teams that invest one afternoon structuring clean auto-layout frames and clear component naming recover dozens of hours across every subsequent feature release.',
    wrapUpHeading: 'Wrapping up: Choosing your core workflow in 2025',
    wrapUpParagraph:
      'Start lean with an adaptable vector and token hub, validate real interactive states early with customers, and avoid heavy plugins that slow file performance on complex product flows.',
    takeaways: [
      'Anchor design tokens cleanly in Figma Variables before committing to production libraries.',
      'Separate marketing flagships from core product repositories so growth teams iterate independently.',
      'Evaluate 3D and motion helpers strictly on runtime bundle impact and mobile battery cost.',
      'Document concise component usage notes alongside live prototypes for painless engineering handoff.',
    ],
  },
  {
    id: 'free-figma-design-systems',
    title: '8 Figma design systems you can download for free today',
    excerpt:
      'A curated breakdown of open-source UI kits featuring clean variable architecture, accessible color ramps, and responsive auto-layout.',
    category: 'News',
    date: 'Jul 4, 2024',
    readTime: '5 min read',
    image: ASSETS.blogFigmaFlatlay,
    secondaryImage: ASSETS.blogToolStudio,
    featured: false,
    leadHeading: 'Standing on the shoulders of proven systems',
    paragraphs: [
      'Starting a new SaaS dashboard or consumer mobile product from empty artboards slows early momentum unnecessarily. Studying well-structured open design systems teaches durable token architecture in hours.',
      'The best community UI kits prioritize restraint—clean baseline grids, honest contrast ratios, and minimal variant bloat—so teams can adapt brand character immediately.',
    ],
    speedHeading: 'How open design kits accelerate early product sprints',
    speedIntro:
      'Before importing every component page wholesale, review how spacing tokens, interactive input states, and focus rings are structured beneath the surface.',
    speedPoints: [
      'Semantic surface and border tokens make adding dark mode straightforward later.',
      'Auto-layout button and modal primitives adapt cleanly across localized copy lengths.',
      'Pre-tested WCAG AA text contrast saves manual color auditing during tight sprint weeks.',
      'Consistent 4px and 8px spacing scales align product UI cleanly with Tailwind utilities.',
    ],
    speedOutro:
      'Rather than treating an open kit as finished visual identity, use its technical plumbing as a springboard while tailoring display typography and brand surfaces deliberately.',
    middleParagraph:
      'Strong founding designers strip out bloated specimen pages early so only essential atoms, form inputs, navigation bars, and data cards stay active inside the team workspace.',
    featuresHeading: 'What separates great kits from messy templates',
    featuresParagraph:
      'Inspect layer naming discipline, nested component slot flexibility, and tabular numeral styling inside data tables before adopting any starter library across a multi-designer team.',
    pullQuote:
      '"Good design systems are not rigid rulebooks—they are reliable building blocks that free up creative focus for moments that truly differentiate your product."',
    quoteFollowup:
      'Spending two hours trimming unused icon sets and standardizing radius variables pays back on every screen shipped afterward.',
    wrapUpHeading: 'Wrapping up: Making an open UI kit truly yours',
    wrapUpParagraph:
      'Pair clean open system primitives with bespoke typography pairing, crisp micro-copy, and purposeful photography so your product feels unmistakable from day one.',
    takeaways: [
      'Audit variable naming conventions before importing library components into active team files.',
      'Verify minimum 4.5:1 contrast on muted form placeholders and table metadata rows.',
      'Strip unused icon packs early to keep team Figma memory usage lean.',
      'Replace default system display fonts with geometric faces tuned to your brand voice.',
    ],
  },
  {
    id: 'font-sizes-ui-design',
    title: 'Font sizes in UI design: The complete guide to follow',
    excerpt:
      'Practical optical type scales, body readability benchmarks, and tabular numeral rules across desktop dashboards and mobile apps.',
    category: 'Articles',
    date: 'Jul 2, 2024',
    readTime: '7 min read',
    image: ASSETS.blogTypographyDesk,
    secondaryImage: ASSETS.blogFontNotebook,
    featured: false,
    leadHeading: 'Optical hierarchy starts with disciplined scales',
    paragraphs: [
      'Great interface typography stays invisible until poor proportions break hierarchy. Setting crisp ratios between 15px–16px reading prose and disciplined display headings establishes instant calm.',
      'Across analytics dashboards and multi-pane editors, consistent line-height steps let operators scan dense numbers without eye fatigue or cramped borders.',
    ],
    speedHeading: 'Establishing predictable type steps across viewports',
    speedIntro:
      'Replacing ad-hoc pixel sizes with a focused six-step modular scale eliminates guesswork across marketing pages, product modals, and responsive cards.',
    speedPoints: [
      'Keep core long-form body copy between 15px and 16px with generous 1.65x line height.',
      'Tighten display tracking (-0.025em to -0.036em) as headlines scale past 40px.',
      'Enable tabular lining numerals on every currency amount, timer, and analytics column.',
      'Avoid dropping below 12px for essential interactive labels or table metadata.',
    ],
    speedOutro:
      'Testing type specimens at actual 100% browser zoom rather than zoomed-in canvas views prevents oversized headings and cramped mobile cards.',
    middleParagraph:
      'Contrast comes equally from weight jumps and spatial breathing room—a crisp Medium heading over a quiet Regular subtitle often reads cleaner than heavy bold stacks.',
    featuresHeading: 'Optical balancing in compact UI surfaces',
    featuresParagraph:
      'Caps-height alignment inside buttons, pills, and navigation headers often benefits from subtle 1px vertical optical padding adjustments so text feels genuinely centered.',
    pullQuote:
      '"Typography accounts for nearly eighty percent of interface clarity—when proportions feel effortless, users trust the software beneath them instinctively."',
    quoteFollowup:
      'Locking your desktop and mobile scale in shared CSS tokens guarantees designers and engineers speak the exact same visual language.',
    wrapUpHeading: 'Wrapping up: Your everyday UI typography checklist',
    wrapUpParagraph:
      'Stick to two complementary families, restrain weight variations cleanly, and measure every paragraph width between 58 and 72 characters for comfortable long-form reading.',
    takeaways: [
      'Anchor core web body copy between 15px and 16px with 1.6x–1.7x line height.',
      'Tighten display tracking cleanly as font sizes cross 40px on hero headers.',
      'Never mix more than two font families plus one monospace face for code or numbers.',
      'Use tabular-nums everywhere financial balances or live metrics update.',
    ],
  },
  {
    id: 'practical-exercises-pro-designer',
    title: '6 practical exercises to become a pro UI/UX designer',
    excerpt:
      'Daily deliberate craft drills—from layout teardown sprints to grayscale contrast passes—that accelerate visual taste faster than tutorials.',
    category: 'News',
    date: 'Jul 2, 2024',
    readTime: '6 min read',
    image: ASSETS.blogUxSketching,
    secondaryImage: ASSETS.blogFigmaFlatlay,
    featured: false,
    leadHeading: 'Deliberate craft beats passive inspiration',
    paragraphs: [
      'Passive portfolio scrolling rarely builds real product judgment. Rebuilding a checkout flow strictly in monochrome grayscale forces you to solve hierarchy with spacing, alignment, and clear affordances.',
      'Short, repeatable 45-minute drills sharpen both visual eye and structural product thinking far faster than watching multi-hour passive walkthroughs.',
    ],
    speedHeading: 'Six focused drills you can practice every week',
    speedIntro:
      'Set aside uninterrupted time twice a week to isolate specific interface muscles—from information density to persuasive empty states.',
    speedPoints: [
      'Redesign an everyday banking or transit screen strictly using black, white, and two grays.',
      'Sketch three distinct mobile navigation concepts on dot-grid paper before opening Figma.',
      'Rewrite vague placeholder micro-copy on a real signup flow for clarity and warmth.',
      'Recreate one favorite editorial layout pixel-for-pixel to train spatial proportion instincts.',
    ],
    speedOutro:
      'Reviewing your work side-by-side at real device dimensions exposes cramped touch targets and noisy borders within seconds.',
    middleParagraph:
      'Pair visual drills with short teardown notes explaining why a flow works—training articulation prepares you for real founder and stakeholder critiques.',
    featuresHeading: 'Turning craft habits into product confidence',
    featuresParagraph:
      'As visual fundamentals become second nature, design reviews shift from defending surface aesthetics toward measurable customer outcomes and speed.',
    pullQuote:
      '"Taste is simply the compound interest of studying great craft closely and rebuilding honest solutions with your own hands."',
    quoteFollowup:
      'Keep a quiet visual journal of clever micro-interactions, error recoveries, and calm spacing patterns you encounter across daily tools.',
    wrapUpHeading: 'Wrapping up: Building sustainable daily momentum',
    wrapUpParagraph:
      'Consistency outperforms marathon weekend sprints. Thirty focused minutes dissecting real usability friction three times a week transforms how you see every screen.',
    takeaways: [
      'Practice designing complete screens in grayscale before introducing brand accents.',
      'Sketch three distinct mobile navigation patterns on paper before opening Figma.',
      'Critique exported flows at 100% actual device scale rather than zoomed-in canvas views.',
      'Write plain-English rationales next to every design revision to sharpen stakeholder clarity.',
    ],
  },
  {
    id: 'lessons-from-50-design-sprints',
    title: 'What did I learn from doing 50+ design sprints?',
    excerpt:
      'Reflections on framing sharper kickoff workshops, keeping founders aligned asynchronously, and shipping testable prototypes in five days.',
    category: 'Articles',
    date: 'Jul 2, 2024',
    readTime: '8 min read',
    image: ASSETS.blogSprintReview,
    secondaryImage: ASSETS.deskWorkspace,
    featured: false,
    leadHeading: 'Clarity on Monday wins Friday releases',
    paragraphs: [
      'After guiding more than fifty product and flagship web sprints alongside seed-to-Series-C founders, one lesson stands out clearly: crisp problem framing on day one outweighs extra visual polish on day five.',
      'Replacing marathon alignment meetings with short Loom walkthroughs and interactive clickable prototypes surfaces architectural edge cases days before production engineering begins.',
    ],
    speedHeading: 'Patterns shared by our highest-leverage sprints',
    speedIntro:
      'High-trust remote collaboration thrives when expectations, decision owners, and concrete daily checkpoints stay unmistakably lightweight.',
    speedPoints: [
      'Anchor every five-day sprint around one primary customer conversion or activation question.',
      'Use authentic product copy and realistic customer datasets from the very first wireframe.',
      'Keep stakeholder feedback grouped in async Loom threads rather than scattered slide comments.',
      'Reserve final sprint hours strictly for responsive edge cases and engineering handoff notes.',
    ],
    speedOutro:
      'When teams treat prototypes as shared learning artifacts rather than ego tests, hard decisions happen calmly and quickly.',
    middleParagraph:
      'Even seasoned engineering squads benefit from seeing empty states, loading skeletons, and mobile drawers resolved cleanly alongside desktop hero views.',
    featuresHeading: 'Keeping momentum high without burnout',
    featuresParagraph:
      'Clear daily rhythm—morning exploration, midday synthesis, afternoon async check-in—preserves deep creative focus while keeping founders confidently informed.',
    pullQuote:
      '"A decisive five-day sprint does not rush craft; it strips away politics so teams test truth with real users weeks earlier."',
    quoteFollowup:
      'Documenting open engineering questions inside Figma directly adjacent to each frame eliminates late sprint surprises.',
    wrapUpHeading: 'Wrapping up: Running calmer, sharper sprints',
    wrapUpParagraph:
      'Define success upfront, test clickable paths early with real customers, and deliver tidy token-backed components engineers genuinely love implementing.',
    takeaways: [
      'Define one measurable conversion or usability hypothesis before sketching a single frame.',
      'Show clickable workflows with real domain copy rather than abstract placeholder copy.',
      'Record focused 3-minute async Loom reviews to protect uninterrupted studio focus.',
      'Ship a lightweight engineering handoff checklist alongside every final prototype.',
    ],
  },
  {
    id: 'choosing-great-font-pairs',
    title: 'Step-by-step guide for choosing great font pairs',
    excerpt:
      'How to match expressive geometric display headlines with neutral workhorse sans families that stay legible at every screen resolution.',
    category: 'Resources',
    date: 'Jul 2, 2024',
    readTime: '5 min read',
    image: ASSETS.blogFontNotebook,
    secondaryImage: ASSETS.blogTypographyDesk,
    featured: false,
    leadHeading: 'Harmony between voice and legibility',
    paragraphs: [
      'Successful font pairing balances subtle geometric personality with calm, effortless reading rhythm. Matching an expressive display family like Onest or Plus Jakarta with a neutral sans body anchors both warmth and authority.',
      'Always stress-test candidate combinations side by side inside realistic UI cards, long paragraphs, and dense numeric tables before locking brand typography.',
    ],
    speedHeading: 'Four reliable steps to test any pairing fast',
    speedIntro:
      'Rather than browsing hundreds of typefaces aimlessly, test structural proportions deliberately across three core interface contexts.',
    speedPoints: [
      'Compare lowercase x-height and stroke aperture widths between display and body candidates.',
      'Keep active font weight steps focused (400, 500, 600, 700) to avoid sluggish web loads.',
      'Verify sharp diacritics, currency glyphs, and tabular numbers early for international apps.',
      'Ensure bold headings feel distinct from subtitle weights without heavy visual crowding.',
    ],
    speedOutro:
      'Often a disciplined single super-family with wide optical weight range outperforms forced two-font mashups across responsive mobile screens.',
    middleParagraph:
      'Pair subtle tracking refinement on display titles with generous line spacing in body blocks so contrast emerges naturally from rhythm rather than decoration.',
    featuresHeading: 'Common pairing traps to steer clear of',
    featuresParagraph:
      'Avoid matching two overly stylized geometric display faces together—when every caption shouts for personality, long-form reading becomes tiring.',
    pullQuote:
      '"Pair fonts the way you pair architecture: let one material carry character while the supporting structure stays quietly dependable."',
    quoteFollowup:
      'Check how your pairing holds up inside dark-mode cards too—crisp letterforms can feel slightly heavier against obsidian backgrounds.',
    wrapUpHeading: 'Wrapping up: Locking a timeless typographic voice',
    wrapUpParagraph:
      'Choose two harmonious typefaces maximum, test them directly inside real mobile and desktop mockups, and document clear tracking rules from day one.',
    takeaways: [
      'Match x-heights closely whenever pairing two distinct sans-serif or serif families.',
      'Keep weight steps restrained (400, 500, 600, 700) to avoid heavy font file payloads.',
      'Verify non-Latin glyphs and currency symbols early for global SaaS products.',
      'Calibrate font smoothing and weight slightly lighter across dark-mode interfaces.',
    ],
  },
  {
    id: 'fintech-dashboards-from-scratch',
    title: 'Designing high-trust fintech dashboards from scratch',
    excerpt:
      'Structuring treasury workflows, card controls, and multi-currency balances so operators act decisively without spreadsheet anxiety.',
    category: 'Articles',
    date: 'Jun 24, 2024',
    readTime: '7 min read',
    image: ASSETS.deskWorkspace,
    secondaryImage: ASSETS.blogToolStudio,
    featured: false,
    leadHeading: 'Designing calm clarity for high-stakes money flows',
    paragraphs: [
      'Financial operators open treasury portals under genuine time pressure. Every vague status dot, buried wire fee, or inconsistent date format chips away at user trust.',
      'Great fintech design combines quiet surface elevation with explicit tabular figures, honest settlement timelines, and forgiving confirmation checkpoints.',
    ],
    speedHeading: 'Core principles behind high-trust treasury UX',
    speedIntro:
      'Structuring complex multi-currency workflows demands strict discipline around visual hierarchy, error prevention, and audit transparency.',
    speedPoints: [
      'Display settled versus pending balances explicitly so month-end reconciliation stays exact.',
      'Pair color status indicators with concise plain-text badges for instant accessibility.',
      'Put live spend caps, card freeze switches, and FX spreads in immediate operator reach.',
      'Show clear human-readable confirmation summaries prior to irreversible wire transfers.',
    ],
    speedOutro:
      'When controllers feel certain what a button will trigger before clicking it, support escalations and manual spreadsheet double-checks drop dramatically.',
    middleParagraph:
      'Neutral card borders paired with generous cell padding let dense transaction ledgers feel orderly rather than intimidating.',
    featuresHeading: 'Designing edge states first, happy paths second',
    featuresParagraph:
      'Insufficient balance warnings, expired KYB verification prompts, and dual-approval queues define true product quality far more than landing charts.',
    pullQuote:
      '"In financial software, restraint is a security feature—calm, unambiguous screens prevent costly operator mistakes before they ever happen."',
    quoteFollowup:
      'Shadowing real accounting teams during close week consistently reveals small friction points analytics alone never uncover.',
    wrapUpHeading: 'Wrapping up: Shipping fintech tools operators love',
    wrapUpParagraph:
      'Prioritize tabular precision, explicit state clarity, and reassuring micro-copy across every transfer, card rule, and export sheet.',
    takeaways: [
      'Always combine color status indicators with concise explicit text labels.',
      'Surface settled vs. pending amounts separately to prevent reconciliation errors.',
      'Keep destructive wire or limit actions behind clear human-readable confirmation sheets.',
      'Shadow finance operators during live close cycles before locking core table density.',
    ],
  },
  {
    id: 'webflow-client-first-saas',
    title: 'Client-First Webflow architecture for fast SaaS teams',
    excerpt:
      'Clean class naming, semantic breakpoints, and lightweight motion guidelines that keep Webflow marketing sites maintainable at scale.',
    category: 'Resources',
    date: 'Jun 18, 2024',
    readTime: '6 min read',
    image: ASSETS.johnPortrait,
    secondaryImage: ASSETS.blogSprintReview,
    featured: false,
    leadHeading: 'Clean architecture keeps marketing teams fast',
    paragraphs: [
      'A sleek Webflow launch breaks down six months later if content editors cannot duplicate a campaign section without fracturing mobile padding.',
      'Standardizing semantic container wrappers, fluid typography classes, and modular CMS slots empowers growth teams to ship new pages cleanly in hours.',
    ],
    speedHeading: 'Why Client-First discipline pays off post-launch',
    speedIntro:
      'Treating visual Webflow development with the same structural hygiene as production React code preserves speed as page counts multiply.',
    speedPoints: [
      'Global spacing and container classes eliminate conflicting one-off margin overrides.',
      'Clean semantic naming lets new designers understand page hierarchy in five minutes.',
      'Composable CMS templates power case studies, changelogs, and blog articles cleanly.',
      'Compositor-only transforms keep hero motion buttery on mid-range mobile devices.',
    ],
    speedOutro:
      'Pairs of clean utility tokens plus explicit component folders turn marketing flagships into durable growth engines rather than fragile prototypes.',
    middleParagraph:
      'Accessibility attributes, semantic landmark tags, and keyboard focus outlines belong directly inside base Webflow symbols from the earliest build.',
    featuresHeading: 'Performance habits that protect Lighthouse scores',
    featuresParagraph:
      'Compress editorial photography cleanly, defer non-critical embeds, and keep custom SVG assets lightweight so first-contentful-paint stays instant.',
    pullQuote:
      '"True Webflow craft is measured six months after launch—when your marketing team ships a campaign page cleanly without calling engineering."',
    quoteFollowup:
      'Including a brief recorded Loom tour of CMS fields and component variants ensures smooth ownership transfer every single time.',
    wrapUpHeading: 'Wrapping up: Building Webflow sites that scale gracefully',
    wrapUpParagraph:
      'Invest early in predictable class architecture, tidy CMS collections, and lightweight interactions so your site grows effortlessly alongside your company.',
    takeaways: [
      'Use disciplined semantic utility classes and avoid deeply nested custom combo stacks.',
      'Limit scroll-triggered animations strictly to compositor properties (transform & opacity).',
      'Provide a concise 1-page Loom CMS guide for marketing editors at handoff.',
      'Optimize hero media assets and lazy-load secondary imagery for crisp Core Web Vitals.',
    ],
  },
];

export const DEFAULT_CLIENT_SITE_SETTINGS: SiteSettingsRecord = {
  brandName: 'Shri Design',
  fullName: CONTACT_INFO.fullName,
  roleTitle: CONTACT_INFO.roleTitle,
  heroGreeting: "Hi, I'm Shripal Panchiwala",
  heroHeadline: 'Product Designer from India',
  heroSummary:
    'I am a Product Designer and UX/UI Designer from India helping SaaS and fintech teams craft simple digital products, clear brand systems, and fast Framer sites.',
  aboutHeadline:
    "Hello! I'm a passionate Product Designer, with over 3 years of experience, based in Ahmedabad",
  aboutStory:
    'Based in Ahmedabad, India, I lead design work across Product Design, UX/UI Design, Brand Design, UX research, and No-Code Framer builds for product teams across India.',
  email: CONTACT_INFO.email,
  phone: CONTACT_INFO.phone,
  location: CONTACT_INFO.location,
  dribbbleUrl: SOCIAL_LINKS[0].url,
  behanceUrl: SOCIAL_LINKS[1].url,
  linkedinUrl: SOCIAL_LINKS[2].url,
  seoTitle: 'Shripal Panchiwala — Product & UX/UI Designer | Shri Design',
  seoDescription:
    'Shripal Panchiwala is a Product Designer and UX/UI Designer in India. Explore SaaS, fintech, and brand design case studies or start a project.',
  seoKeywords:
    'Shripal Panchiwala, Shripal Panchiwala Product Designer, Shripal Panchiwala Portfolio, Shripal Panchiwala Official Website, Shripal Panchiwala Profile, Product Design, UX/UI Design, Graphic & Brand Design, No-Code Development, Framer Development, UX Research, SaaS Product Designer India, Ahmedabad Product Designer, Naapbooks, Naapbooks Limited, Nappbooks, VizMan, Vizman Visitor Management, Jalpaan, Jalpaan POS, InsiderQ, Ezeo',
  gaMeasurementId: '',
  gtmId: 'GTM-M3TC24SK',
  gscVerification: '',
};

export interface CareerTrackItem {
  org: string;
  role: string;
  period: string;
  badgeType: 'studio' | 'brand' | 'research';
  summary: string;
  focusAreas: string[];
}

export interface AboutSkillItem {
  title: string;
  description: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SectionVisibilityConfig {
  heroShowcases: boolean;
  about: boolean;
  projects: boolean;
  featuredBrands: boolean;
  services: boolean;
  testimonials: boolean;
  ctaBanner: boolean;
}

export interface FigmaCommunityResource {
  id: string;
  title: string;
  views: number;
  viewsDelta?: number;
  usages: number;
  usagesDelta?: number;
  saves: number;
  comments: number;
  url?: string;
  imageUrl?: string;
  profileHandle?: string;
}

export interface CommunityPlatformItem {
  id: string;
  title: string;
  category?: string;
  url?: string;
  imageUrl?: string;
  views?: number;
  likes?: number;
}

export interface FigmaCommunityConfig {
  profileUrl: string;
  profileHandle: string;
  secondaryProfileUrl?: string;
  secondaryProfileHandle?: string;
  lastUpdated: string;
  weeklyViews: number;
  weeklyUsages: number;
  resources: FigmaCommunityResource[];
  behanceHandle?: string;
  behanceItems?: CommunityPlatformItem[];
  dribbbleHandle?: string;
  dribbbleItems?: CommunityPlatformItem[];
}

export interface ExtendedSiteContent {
  logoUrl: string;
  availabilityText: string;
  showAvailabilityDot: boolean;
  heroPortraitUrl: string;
  deskWorkspaceUrl: string;
  heroStickers: string[];
  heroShowcases: ShowcasePreview[];
  aboutIntro: string;
  aboutHighlights: string[];
  aboutOutro: string;
  yearsExperience: number;
  aboutSkills: AboutSkillItem[];
  careerTracks: CareerTrackItem[];
  servicesBadge: string;
  servicesHeadline: string;
  servicesSummary: string;
  featuredBrands: string[];
  coreServices: CoreServiceSpec[];
  testimonialsHeading: string;
  testimonials: TestimonialItem[];
  ctaTitle: string;
  ctaDescription: string;
  ctaButtonText: string;
  footerServicesLine: string;
  footerInviteTitle: string;
  footerBio: string;
  faqs: FaqItem[];
  sectionVisibility: SectionVisibilityConfig;
  figmaCommunity?: FigmaCommunityConfig;
}

export const DEFAULT_BEHANCE_ITEMS: CommunityPlatformItem[] = [
  {
    id: 'behance-259728763',
    title: 'SALON APP DESIGN',
    category: 'Behance Case Study',
    url: 'https://www.behance.net/gallery/259728763/SALON-APP-DESIGN',
    imageUrl: 'https://mir-s3-cdn-cf.behance.net/projects/808/add087259728763.Y3JvcCwyMDkxLDE2MzYsNjIsMjA.jpg',
  },
  {
    id: 'behance-259052107',
    title: 'Going Solo Travel App',
    category: 'Behance Case Study',
    url: 'https://www.behance.net/gallery/259052107/Going-Solo-Travel-App',
    imageUrl: 'https://mir-s3-cdn-cf.behance.net/projects/808/601974259052107.Y3JvcCwzMjAwLDI1MDIsMCww.jpg',
  },
  {
    id: 'behance-253105469',
    title: 'SHYN (Salon Booking App)',
    category: 'Behance Case Study',
    url: 'https://www.behance.net/gallery/253105469/SHYN-%28Salon-Booking-App%29',
    imageUrl: 'https://mir-s3-cdn-cf.behance.net/projects/808/33b3f7253105469.Y3JvcCwxMjAzLDk0MSw2OCww.png',
  },
  {
    id: 'behance-201437759',
    title: 'Meal Subscription App',
    category: 'Behance Case Study',
    url: 'https://www.behance.net/gallery/201437759/Meal-Subscription-App',
    imageUrl: 'https://mir-s3-cdn-cf.behance.net/projects/808/94342f201437759.Y3JvcCw1NjA0LDQzODQsMzAzOCww.png',
  },
  {
    id: 'behance-181984391',
    title: 'HomeStyle Hub App',
    category: 'Behance Case Study',
    url: 'https://www.behance.net/gallery/181984391/HomeStyle-Hub-App',
    imageUrl: 'https://mir-s3-cdn-cf.behance.net/projects/808/62d396181984391.Y3JvcCwxNDcyLDExNTIsMzIsMA.png',
  },
  {
    id: 'behance-172667689',
    title: 'SMS Marketing Software',
    category: 'Behance Case Study',
    url: 'https://www.behance.net/gallery/172667689/SMS-Marketing-Software',
    imageUrl: 'https://mir-s3-cdn-cf.behance.net/projects/808/491d6a172667689.Y3JvcCwzODA5LDI5ODAsMTgsMA.png',
  },
  {
    id: 'behance-171640277',
    title: 'Solo Travel Mobile App',
    category: 'Behance Case Study',
    url: 'https://www.behance.net/gallery/171640277/Solo-Travel-Mobile-App',
    imageUrl: 'https://mir-s3-cdn-cf.behance.net/projects/808/c60561171640277.Y3JvcCwzMDY4LDI0MDAsNjgsMA.png',
  },
  {
    id: 'behance-164381425',
    title: 'Food App',
    category: 'Behance Case Study',
    url: 'https://www.behance.net/gallery/164381425/Food-App',
    imageUrl: 'https://mir-s3-cdn-cf.behance.net/projects/808/a4a247164381425.Y3JvcCw0MjIwLDMzMDAsMCwxOTUwMQ.png',
  },
  {
    id: 'behance-164380931',
    title: 'Trave App Case Study',
    category: 'Behance Case Study',
    url: 'https://www.behance.net/gallery/164380931/Trave-App-Case-Study',
    imageUrl: 'https://mir-s3-cdn-cf.behance.net/projects/808/3de818164380931.Y3JvcCwxODQ5LDE0NDYsMCww.jpg',
  },
  {
    id: 'behance-164379527',
    title: 'Business Website',
    category: 'Behance Case Study',
    url: 'https://www.behance.net/gallery/164379527/Business-Website',
    imageUrl: 'https://mir-s3-cdn-cf.behance.net/projects/808/7cf609164379527.Y3JvcCwyODAyLDIxOTEsMCwzOTQ2.jpg',
  },
  {
    id: 'behance-146064239',
    title: 'Doctor App',
    category: 'Behance Case Study',
    url: 'https://www.behance.net/gallery/146064239/Doctor-App',
    imageUrl: 'https://mir-s3-cdn-cf.behance.net/projects/808/7b3952146064239.Y3JvcCw1ODExLDQ1NDUsMCw3ODk2.png',
  },
  {
    id: 'behance-146063331',
    title: 'Genious - e-learning Web App',
    category: 'Behance Case Study',
    url: 'https://www.behance.net/gallery/146063331/Genious-e-learning-Web-App',
    imageUrl: 'https://mir-s3-cdn-cf.behance.net/projects/808/1c51c5146063331.Y3JvcCwyNjE4LDIwNDgsMTI5LDA.png',
  },
];

export const DEFAULT_DRIBBBLE_ITEMS: CommunityPlatformItem[] = [
  {
    id: 'dribbble-27963644',
    title: 'SALON APP DESIGN',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/27963644-SALON-APP-DESIGN',
    imageUrl: 'https://cdn.dribbble.com/userupload/49892118/file/18731d0610000614da142818074333d2.png?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-24386201',
    title: 'Meal Subscription App',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/24386201-Meal-Subscription-App',
    imageUrl: 'https://cdn.dribbble.com/userupload/15198451/file/original-f7f4dfa31bae82f0507ad749181446c1.png?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-23144126',
    title: 'Car Rental Web',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/23144126-Car-Rental-Web',
    imageUrl: 'https://cdn.dribbble.com/userupload/11649380/file/original-aa0edba7f51136d5826685bdc387b97c.png?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-23057256',
    title: 'Food App',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/23057256-Food-App',
    imageUrl: 'https://cdn.dribbble.com/userupload/11409957/file/original-90116f4ab145505ac315f5e0c09c41bd.png?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-22790567',
    title: 'HomeStyle Hub App',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/22790567-HomeStyle-Hub-App',
    imageUrl: 'https://cdn.dribbble.com/userupload/10682435/file/original-4c70449529de10c00dbc8a2fdb324902.png?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-17959875',
    title: 'Real estate Web design',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/17959875-Real-estate-Web-design',
    imageUrl: 'https://cdn.dribbble.com/userupload/36456196/file/original-81c4085e59520c7c05af1ee375748631.jpg?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-17959678',
    title: 'Full ui ux kit',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/17959678-Full-ui-ux-kit',
    imageUrl: 'https://cdn.dribbble.com/userupload/36455784/file/original-7a10119cdde9bafb98e9c5f95e4b15c7.png?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-17959667',
    title: 'Web Design Homepage',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/17959667-Web-Design-Homepage',
    imageUrl: 'https://cdn.dribbble.com/userupload/36455673/file/original-e1cb2f09e0c44d2e96349d4320c3075b.jpg?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-17959210',
    title: 'Financial Management Web App Design',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/17959210-Financial-Management-Web-App-Design',
    imageUrl: 'https://cdn.dribbble.com/userupload/36454475/file/original-41abc0effad5512891a3a8bfcff4941b.png?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-17959145',
    title: 'Saas Dashboard',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/17959145-Saas-Dashboard',
    imageUrl: 'https://cdn.dribbble.com/userupload/36454281/file/original-aeefe77c8b4ce4c1c9c171c665621cb5.png?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-17959072',
    title: 'Dashboard',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/17959072-Dashboard',
    imageUrl: 'https://cdn.dribbble.com/userupload/36454187/file/original-2c3d568de70ec1299df2ca9181c520e2.png?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-17959004',
    title: 'Saas Dashboard',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/17959004-Saas-Dashboard',
    imageUrl: 'https://cdn.dribbble.com/userupload/36454046/file/original-08d45666807db71a57c9bba797b4748d.png?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-17958904',
    title: 'Figma SaaS Dashboard',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/17958904-Figma-SaaS-Dashboard',
    imageUrl: 'https://cdn.dribbble.com/userupload/36453627/file/original-51206cd917dff9b025965a0a064dace4.png?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-17904487',
    title: 'Web Design',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/17904487-Web-Design',
    imageUrl: 'https://cdn.dribbble.com/userupload/36343965/file/original-d3873ec1f45f1d322b0c46d1491b6ec2.png?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-17173056',
    title: 'E-gift shop',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/17173056-E-gift-shop',
    imageUrl: 'https://cdn.dribbble.com/userupload/34808792/file/original-0277dd6eb3cd778d6447ec361dacbf3e.png?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-17172613',
    title: 'Crypto-Wallet',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/17172613-Crypto-Wallet',
    imageUrl: 'https://cdn.dribbble.com/userupload/34807387/file/original-7de4c895f90ce3a74dc8ea6747ac62c5.png?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-17172603',
    title: 'Food Delivery App',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/17172603-Food-Delivery-App',
    imageUrl: 'https://cdn.dribbble.com/userupload/34807380/file/original-96b892dc6795126a698e7bbd5a2a9c66.png?format=webp&resize=800x600&vertical=center',
  },
  {
    id: 'dribbble-17133704',
    title: 'Sleep Analysis App',
    category: 'Dribbble Shot',
    url: 'https://dribbble.com/shots/17133704-Sleep-Analysis-App',
    imageUrl: 'https://cdn.dribbble.com/userupload/34733948/file/original-03f4726d5c5558e1e57ee52fe3e5bdd9.png?format=webp&resize=800x600&vertical=center',
  },
];

export const DEFAULT_FIGMA_COMMUNITY: FigmaCommunityConfig = {
  profileUrl: 'https://www.figma.com/@shri3354',
  profileHandle: '@shri3354',
  secondaryProfileUrl: 'https://www.figma.com/@shri29',
  secondaryProfileHandle: '@shri29',
  lastUpdated: 'Dec 11 – Dec 17, 2026',
  weeklyViews: 12,
  weeklyUsages: 3,
  resources: [
    {
      id: 'hotel-booking-app',
      title: 'Hotel Booking App',
      views: 19138,
      viewsDelta: 3,
      usages: 9316,
      saves: 65,
      comments: 3,
      url: 'https://www.figma.com/@shri3354',
      imageUrl: '/assets/community/hotel-booking-app.jpg',
      profileHandle: '@shri3354',
    },
    {
      id: 'genious-e-learning-web-app',
      title: 'Genious - e-learning Web App',
      views: 2571,
      viewsDelta: 1,
      usages: 1239,
      usagesDelta: 1,
      saves: 24,
      comments: 0,
      url: 'https://www.figma.com/@shri3354',
      imageUrl: '/assets/community/genious-elearning.jpg',
      profileHandle: '@shri3354',
    },
    {
      id: 'sms-marketing-dashboard',
      title: 'SMS Marketing Dashboard',
      views: 1069,
      viewsDelta: 2,
      usages: 393,
      saves: 1,
      comments: 1,
      url: 'https://www.figma.com/@shri3354',
      imageUrl: '/assets/community/sms-marketing-dashboard.jpg',
      profileHandle: '@shri3354',
    },
    {
      id: 'money-laundering-website',
      title: 'Money Laundering Website',
      views: 589,
      viewsDelta: 1,
      usages: 217,
      saves: 2,
      comments: 0,
      url: 'https://www.figma.com/@shri3354',
      imageUrl: '/assets/community/aml-monitoring-website.jpg',
      profileHandle: '@shri3354',
    },
    {
      id: 'courier-delivery-app',
      title: 'Courier Delivery App',
      views: 9,
      viewsDelta: 5,
      usages: 4,
      usagesDelta: 2,
      saves: 0,
      comments: 0,
      url: 'https://www.figma.com/@shri3354',
      imageUrl: '/assets/community/courier-delivery-app.jpg',
      profileHandle: '@shri3354',
    },
  ],
  behanceHandle: '@shrimanojpanchiwala',
  behanceItems: DEFAULT_BEHANCE_ITEMS,
  dribbbleHandle: '@shri2',
  dribbbleItems: DEFAULT_DRIBBBLE_ITEMS,
};

export const DEFAULT_CAREER_TRACKS: CareerTrackItem[] = [
  {
    org: 'ThynkCraft',
    role: 'Co-Founder & Head of Product Design',
    period: 'May 2025 – Present · Remote (Ahmedabad, India)',
    badgeType: 'studio',
    summary:
      'Leading product strategy, UX research, brand identity, UI design, and interactive prototyping for early-stage products and client engagements. Run UX audits, backward analysis, and usability testing to spot friction and guide product direction. Partner with founders to move concepts from discovery through design systems and handoff-ready prototypes.',
    focusAreas: ['Product Strategy', 'UX Research', 'Design Systems', 'Prototyping'],
  },
  {
    org: 'Naapbooks Limited (VizMan)',
    role: 'Associate Designer',
    period: 'Jul 2024 – Jun 2026 · Ahmedabad, India',
    badgeType: 'brand',
    summary:
      'Drove end-to-end web and mobile UX/UI across enterprise, SaaS, POS, and legal-tech products while mentoring junior designers. Built Jalpaan POS (restaurant operations, ordering, KDS/KOT, inventory), E-Notary/Notarease (digital notarization flows, signing, portals), VizMan Suite (check-in, OCR, face verification, pass generation for enterprise & defence), plus Calorify and Valuation Management concepts. Maintained shared Figma component library and guided junior designers.',
    focusAreas: ['Jalpaan POS', 'E-Notary / Notarease', 'VizMan Suite', 'Design Systems', 'Mentorship'],
  },
  {
    org: 'ARV Companies',
    role: 'Jr. UI/UX Designer',
    period: 'Nov 2023 – Jun 2024 · Hybrid (Ahmedabad, India)',
    badgeType: 'research',
    summary:
      'Designed user flows, wireframes, and high-fidelity Figma prototypes for mobile banking and e-commerce products. Partnered with PMs and developers to align interfaces with business goals, brand guidelines, and accessibility standards.',
    focusAreas: ['Mobile Banking', 'E-Commerce', 'Wireframes', 'Figma Prototyping'],
  },
  {
    org: 'Upwork (Freelance)',
    role: 'User Experience Designer',
    period: 'Jan 2023 – Jan 2024 · Remote',
    badgeType: 'studio',
    summary:
      'Delivered end-to-end UX work for independent clients across discovery, research, wireframing, and interactive prototyping. Conducted user interviews, surveys, usability tests, and competitor analysis to build personas, journey maps, and user flows.',
    focusAreas: ['UX Discovery', 'User Interviews', 'Usability Testing', 'Journey Mapping'],
  },
];

export const DEFAULT_ABOUT_SKILLS: AboutSkillItem[] = [
  {
    title: 'Graphic design',
    description:
      'Editorial typography, crisp campaign art direction, and launch-ready visual assets crafted for high recall.',
  },
  {
    title: 'Brand design',
    description:
      'Distinctive visual identities, scalable logo systems, and cohesive brand books built for modern tech companies.',
  },
  {
    title: 'Webflow development',
    description:
      'Semantic HTML, CSS, and Client-First Webflow builds engineered for responsive clarity and smooth interactions.',
  },
  {
    title: 'UX Research & Product UI',
    description:
      'End-to-end user discovery, SaaS workflows, interactive Figma prototypes, and component token systems.',
  },
  {
    title: '3D & motion systems',
    description:
      'Custom product hardware scenes, kinetic scroll choreography, and lightweight web micro-interactions.',
  },
  {
    title: 'Product strategy',
    description:
      'User interviews, funnel audits, and rapid validation prototypes aligned with measurable product outcomes.',
  },
];

export const DEFAULT_EXTENDED_SITE_CONTENT: ExtendedSiteContent = {
  logoUrl: '/assets/aistudio/logo_shri.webp',
  availabilityText: 'Available for new projects',
  showAvailabilityDot: true,
  heroPortraitUrl: ASSETS.johnPortrait,
  deskWorkspaceUrl: ASSETS.deskWorkspace,
  heroStickers: ['UX Design', 'Icons', 'Branding', 'Web Design'],
  heroShowcases: HERO_SHOWCASES,
  aboutIntro:
    'My design skills work together so every digital product solves real user needs with clarity and speed. My core focus areas include:',
  aboutHighlights: [
    'Graphic design',
    'Brand Design',
    'Webflow development',
    'Ux Research',
  ],
  aboutOutro:
    'I focus on designing SaaS web apps and mobile products that feel natural to learn, simple to use, and ready for real growth.',
  yearsExperience: 3,
  aboutSkills: DEFAULT_ABOUT_SKILLS,
  careerTracks: DEFAULT_CAREER_TRACKS,
  servicesBadge: 'Capabilities & Craft',
  servicesHeadline: 'Services\nThat I Do.',
  servicesSummary:
    'Focused product design, UX research, brand systems, and fast Webflow builds made for growing SaaS and startup teams.',
  featuredBrands: FEATURED_BRANDS,
  coreServices: CORE_SERVICES,
  testimonialsHeading: 'What my clients say about me',
  testimonials: TESTIMONIALS,
  ctaTitle: "Let's work together",
  ctaDescription:
    'Planning a product launch, UX redesign, or Framer website? Share your goals and timeline — I reply within one business day.',
  ctaButtonText: "Let's talk",
  footerServicesLine:
    'Product Design · UX/UI Design · Graphic & Brand Design · No-Code Development',
  footerInviteTitle: "Let's build something unmistakable",
  footerBio:
    'Independent Product Designer and UX Researcher crafting simple digital products, clear brand systems, and scalable interfaces from India.',
  faqs: CONTACT_FAQ_ITEMS,
  sectionVisibility: {
    heroShowcases: true,
    about: true,
    projects: true,
    featuredBrands: true,
    services: true,
    testimonials: true,
    ctaBanner: true,
  },
  figmaCommunity: DEFAULT_FIGMA_COMMUNITY,
};



