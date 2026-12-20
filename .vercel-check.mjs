var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/serverApp.ts
import crypto5 from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { put } from "@vercel/blob";
import { handleUpload } from "@vercel/blob/client";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import nodemailer from "nodemailer";
import { z as z3 } from "zod";

// src/db/repository.ts
import crypto from "node:crypto";
import { asc, count, desc, eq as eq2 } from "drizzle-orm";

// src/db/index.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// src/db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  auditLogs: () => auditLogs,
  blogPosts: () => blogPosts,
  enquiries: () => enquiries,
  geoPrompts: () => geoPrompts,
  geoSroAudits: () => geoSroAudits,
  geoTrackingRuns: () => geoTrackingRuns,
  newsletterSubscribers: () => newsletterSubscribers,
  projects: () => projects,
  siteSettings: () => siteSettings,
  trustedCompanies: () => trustedCompanies,
  users: () => users
});
import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp
} from "drizzle-orm/pg-core";
var users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull(),
  role: text("role").notNull().default("viewer"),
  createdAt: timestamp("created_at").defaultNow()
});
var siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  brandName: text("brand_name").notNull(),
  fullName: text("full_name").notNull(),
  roleTitle: text("role_title").notNull(),
  heroGreeting: text("hero_greeting").notNull(),
  heroHeadline: text("hero_headline").notNull(),
  heroSummary: text("hero_summary").notNull(),
  aboutHeadline: text("about_headline").notNull(),
  aboutStory: text("about_story").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  location: text("location").notNull(),
  dribbbleUrl: text("dribbble_url").notNull(),
  behanceUrl: text("behance_url").notNull(),
  linkedinUrl: text("linkedin_url").notNull(),
  seoTitle: text("seo_title").notNull(),
  seoDescription: text("seo_description").notNull(),
  seoKeywords: text("seo_keywords").notNull(),
  gaMeasurementId: text("ga_measurement_id").notNull().default(""),
  gtmId: text("gtm_id").notNull().default(""),
  gscVerification: text("gsc_verification").notNull().default(""),
  updatedAt: timestamp("updated_at").defaultNow()
});
var projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  quarter: text("quarter").notNull(),
  category: text("category").notNull(),
  summary: text("summary").notNull(),
  tagline: text("tagline").notNull(),
  headlineMockup: text("headline_mockup").notNull(),
  sublineMockup: text("subline_mockup").notNull(),
  backdropType: text("backdrop_type").notNull(),
  featured: boolean("featured").notNull().default(false),
  icon: text("icon").notNull(),
  accentColor: text("accent_color").notNull(),
  fontName: text("font_name").notNull(),
  client: text("client").notNull(),
  role: text("role").notNull(),
  deliverablesJson: text("deliverables_json").notNull(),
  outcomesJson: text("outcomes_json").notNull(),
  challenge: text("challenge").notNull(),
  solution: text("solution").notNull(),
  overviewPointsJson: text("overview_points_json").notNull(),
  executionNotesJson: text("execution_notes_json").notNull(),
  resultsSummary: text("results_summary").notNull(),
  resultHighlightsJson: text("result_highlights_json").notNull(),
  coverImage: text("cover_image").notNull().default(""),
  caseStudyImagesJson: text("case_study_images_json").notNull().default("[]"),
  liveUrl: text("live_url").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow()
});
var blogPosts = pgTable("blog_posts", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  category: text("category").notNull(),
  date: text("date").notNull(),
  readTime: text("read_time").notNull(),
  image: text("image").notNull(),
  secondaryImage: text("secondary_image").notNull(),
  featured: boolean("featured").notNull().default(false),
  leadHeading: text("lead_heading").notNull(),
  paragraphsJson: text("paragraphs_json").notNull(),
  speedHeading: text("speed_heading").notNull(),
  speedIntro: text("speed_intro").notNull(),
  speedPointsJson: text("speed_points_json").notNull(),
  speedOutro: text("speed_outro").notNull(),
  middleParagraph: text("middle_paragraph").notNull(),
  featuresHeading: text("features_heading").notNull(),
  featuresParagraph: text("features_paragraph").notNull(),
  pullQuote: text("pull_quote").notNull(),
  quoteFollowup: text("quote_followup").notNull(),
  wrapUpHeading: text("wrap_up_heading").notNull(),
  wrapUpParagraph: text("wrap_up_paragraph").notNull(),
  takeawaysJson: text("takeaways_json").notNull(),
  seoTitle: text("seo_title").notNull().default(""),
  seoDescription: text("seo_description").notNull().default(""),
  published: boolean("published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow()
});
var enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull().default(""),
  company: text("company").notNull().default(""),
  service: text("service").notNull().default(""),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  consentAccepted: boolean("consent_accepted").notNull().default(true),
  status: text("status").notNull().default("new"),
  ipHash: text("ip_hash").notNull().default(""),
  userAgent: text("user_agent").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow()
});
var newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow()
});
var auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  actorUid: text("actor_uid").notNull().default(""),
  actorEmail: text("actor_email").notNull().default(""),
  action: text("action").notNull(),
  targetResource: text("target_resource").notNull(),
  ipHash: text("ip_hash").notNull().default(""),
  details: text("details").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow()
});
var trustedCompanies = pgTable("trusted_companies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  logoUrl: text("logo_url").notNull(),
  websiteUrl: text("website_url").notNull().default(""),
  category: text("category").notNull().default("Partner"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow()
});
var geoPrompts = pgTable("geo_prompts", {
  id: serial("id").primaryKey(),
  promptText: text("prompt_text").notNull(),
  brandName: text("brand_name").notNull(),
  domain: text("domain").notNull().default(""),
  region: text("region").notNull().default("India"),
  niche: text("niche").notNull().default("Product & UX Design"),
  createdAt: timestamp("created_at").defaultNow()
});
var geoTrackingRuns = pgTable("geo_tracking_runs", {
  id: serial("id").primaryKey(),
  promptId: integer("prompt_id"),
  promptText: text("prompt_text").notNull(),
  brandName: text("brand_name").notNull(),
  domain: text("domain").notNull().default(""),
  region: text("region").notNull().default("India"),
  engine: text("engine").notNull().default("gemini-4-hydrogen + Google Search"),
  mentioned: boolean("mentioned").notNull().default(false),
  mentionCount: integer("mention_count").notNull().default(0),
  rankPosition: integer("rank_position"),
  visibilityScore: integer("visibility_score").notNull().default(0),
  sentiment: text("sentiment").notNull().default("absent"),
  citationsJson: text("citations_json").notNull().default("[]"),
  competitorsJson: text("competitors_json").notNull().default("[]"),
  answerExcerpt: text("answer_excerpt").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow()
});
var geoSroAudits = pgTable("geo_sro_audits", {
  id: serial("id").primaryKey(),
  targetUrl: text("target_url").notNull(),
  overallScore: integer("overall_score").notNull().default(0),
  checksJson: text("checks_json").notNull().default("[]"),
  recommendationsJson: text("recommendations_json").notNull().default("[]"),
  createdAt: timestamp("created_at").defaultNow()
});

// src/db/index.ts
function normalizeHostedPgUrl(rawUrl) {
  const isLocal = rawUrl.includes("localhost") || rawUrl.includes("127.0.0.1");
  if (isLocal) {
    return { connectionString: rawUrl, isLocal: true };
  }
  try {
    const parsed = new URL(rawUrl);
    if (parsed.searchParams.has("sslmode")) {
      parsed.searchParams.delete("sslmode");
    }
    if (parsed.searchParams.has("pgbouncer")) {
      parsed.searchParams.delete("pgbouncer");
    }
    return { connectionString: parsed.toString(), isLocal: false };
  } catch {
    return { connectionString: rawUrl, isLocal: false };
  }
}
var createPool = () => {
  if (!global._postgresPool) {
    const rawConnectionString = process.env.SUPABASE_DB_URL || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL || process.env.DATABASE_URL;
    if (!process.env.SQL_HOST && rawConnectionString) {
      const { connectionString, isLocal } = normalizeHostedPgUrl(rawConnectionString);
      global._postgresPool = new Pool({
        connectionString,
        ssl: isLocal ? false : { rejectUnauthorized: false },
        max: 10,
        connectionTimeoutMillis: 15e3
      });
    } else {
      global._postgresPool = new Pool({
        host: process.env.SQL_HOST,
        user: process.env.SQL_USER,
        password: process.env.SQL_PASSWORD,
        database: process.env.SQL_DB_NAME,
        max: 10,
        connectionTimeoutMillis: 15e3
      });
    }
    global._postgresPool.on("error", (err) => {
      if (err.message && err.message.includes("Connection terminated unexpectedly")) {
        return;
      }
      console.error("Unexpected error on idle SQL pool client:", err);
    });
  }
  return global._postgresPool;
};
var pool = createPool();
var db = drizzle(pool, { schema: schema_exports });

// src/db/users.ts
import { eq } from "drizzle-orm";
var DEFAULT_OWNER_EMAILS = ["shripanchiwala2801@gmail.com"];
var OWNER_CREDENTIAL_UID = "__owner_credential__";
var SITE_CONFIG_UID = "__cms_site_config__";
function isConfiguredAdminEmail(email) {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  const envList = (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  const allowlist = Array.from(/* @__PURE__ */ new Set([...DEFAULT_OWNER_EMAILS, ...envList]));
  return allowlist.includes(normalized);
}
async function getClaimedOwnerCredential() {
  try {
    const rows = await db.select().from(users).where(eq(users.uid, OWNER_CREDENTIAL_UID)).limit(1);
    const row = rows[0];
    if (!row || !row.email.includes("|")) return null;
    const sepIdx = row.email.indexOf("|");
    const storedEmail = row.email.slice(0, sepIdx).trim().toLowerCase();
    const passwordHash = row.email.slice(sepIdx + 1).trim();
    if (!storedEmail || !passwordHash.startsWith("scrypt$")) return null;
    return { email: storedEmail, passwordHash };
  } catch (err) {
    console.error("Failed to read owner credential record:", err);
    return null;
  }
}
async function claimOwnerPasswordAtomically(email, passwordHash) {
  const normalizedEmail = email.trim().toLowerCase();
  const payload = `${normalizedEmail}|${passwordHash}`;
  const inserted = await db.insert(users).values({
    uid: OWNER_CREDENTIAL_UID,
    email: payload,
    role: "credential"
  }).onConflictDoNothing({ target: users.uid }).returning();
  return inserted.length > 0;
}
async function updateClaimedOwnerPassword(email, passwordHash) {
  const normalizedEmail = email.trim().toLowerCase();
  const payload = `${normalizedEmail}|${passwordHash}`;
  await db.insert(users).values({
    uid: OWNER_CREDENTIAL_UID,
    email: payload,
    role: "credential"
  }).onConflictDoUpdate({
    target: users.uid,
    set: { email: payload, role: "credential" }
  });
}
async function getOrCreateUser(uid, email) {
  if (uid === OWNER_CREDENTIAL_UID || uid === SITE_CONFIG_UID) {
    throw new Error("Reserved system identifier");
  }
  const normalizedEmail = (email || "").trim().toLowerCase();
  const allowedAdmin = isConfiguredAdminEmail(normalizedEmail);
  const targetRole = allowedAdmin ? "admin" : "viewer";
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      const user = existing[0];
      if (user.role !== targetRole || user.email !== normalizedEmail) {
        const updated = await db.update(users).set({ email: normalizedEmail, role: targetRole }).where(eq(users.uid, uid)).returning();
        return updated[0];
      }
      return user;
    }
    const inserted = await db.insert(users).values({
      uid: uid || "owner-fallback-uid",
      email: normalizedEmail,
      role: targetRole
    }).onConflictDoUpdate({
      target: users.uid,
      set: { email: normalizedEmail, role: targetRole }
    }).returning();
    return inserted[0];
  } catch (error) {
    console.warn("Database user sync fallback used due to error:", error);
    return {
      id: 1,
      uid: uid || "owner-fallback-uid",
      email: normalizedEmail,
      role: targetRole
    };
  }
}
async function writeAuditLog(entry) {
  try {
    await db.insert(auditLogs).values({
      actorUid: entry.actorUid ?? "",
      actorEmail: entry.actorEmail ?? "",
      action: entry.action,
      targetResource: entry.targetResource,
      ipHash: entry.ipHash ?? "",
      details: entry.details ?? ""
    });
  } catch (error) {
    console.error("Audit log write failed:", error);
  }
}

// src/data/portfolioData.ts
var ASSETS = {
  johnPortrait: "/assets/aistudio/shripal_portrait-960w.webp",
  deskWorkspace: "/src/assets/images/designer_desk_workspace_1796313607412.jpg",
  avatarSophie: "/src/assets/images/client_avatar_sophie_1796313607623.jpg",
  avatarDavid: "/src/assets/images/client_avatar_david_1796313607879.jpg",
  avatarElena: "/src/assets/images/client_avatar_elena_1796313608538.jpg",
  blogToolStudio: "/src/assets/images/blog_design_tool_studio_1796320182393.jpg",
  blogFigmaFlatlay: "/src/assets/images/blog_figma_wireframes_flatlay_1796320182144.jpg",
  blogTypographyDesk: "/src/assets/images/blog_typography_desk_flatlay_1796320182341.jpg",
  blogUxSketching: "/src/assets/images/blog_ux_wireframe_sketching_1796320182906.jpg",
  blogSprintReview: "/src/assets/images/blog_sprint_team_review_1796320183683.jpg",
  blogFontNotebook: "/src/assets/images/blog_font_pairing_notebook_1796320184060.jpg"
};
function safeExternalUrl(url, fallback = "#") {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}
var CONTACT_FAQ_ITEMS = [
  {
    question: "What is product design with Shripal Panchiwala?",
    answer: "Product design with Shripal Panchiwala is a clear, end-to-end process that turns complex software ideas into simple web and mobile apps. Every project pairs UX research, clean interface systems, and fast handoff so founders ship products users trust and love."
  },
  {
    question: "Are you open for new product design projects?",
    answer: "Yes, I am open for focused 2 to 8 week product design sprints, full UX/UI redesigns, brand identity systems, and Framer website builds. Teams can reach out anytime to book a free intro call and review scope."
  },
  {
    question: "What core UX/UI and brand design services do you offer?",
    answer: "My four core services are Product Design, UX/UI Design, Brand Design, and No-Code Framer Development. Whether you need a new SaaS dashboard, a crisp design system, or a launch-ready marketing site, every build is made to convert and scale cleanly."
  },
  {
    question: "Do you work with product teams across India?",
    answer: "Yes \u2014 based in Ahmedabad, I collaborate with founders, startups, and product teams across India using Figma, async Loom walkthroughs, and regular sprint reviews."
  }
];
var SOCIAL_LINKS = [
  { name: "Dribbble", url: "https://dribbble.com/shri2", short: "Dr" },
  {
    name: "Behance",
    url: "https://www.behance.net/shrimanojpanchiwala",
    short: "B\u0113"
  },
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/in/shripal-panchiwala/",
    short: "in"
  }
];
var CONTACT_INFO = {
  fullName: "Shripal Panchiwala",
  roleTitle: "Shripal Panchiwala - Product Designer",
  email: "modishri6@gmail.com",
  phone: "",
  location: "Ahmedabad, India"
};
var HERO_SHOWCASES = [
  {
    id: "analytics-flow",
    title: "Pulse Metrics UI",
    subtitle: "Real-time revenue cockpit",
    category: "SaaS Dashboard",
    theme: "light",
    metrics: ["$148.2K MRR", "+24.8% QoQ"],
    description: "Modular analytics workspace built for SaaS finance teams to inspect subscription retention, cohort expansion, and runway forecasts in one glance."
  },
  {
    id: "editortech-x",
    title: "Editortech X",
    subtitle: "Webflow & code IDE interface",
    category: "Developer Tool",
    theme: "dark",
    metrics: ["42ms Render", "99.4% Adoption"],
    description: "A sleek browser-native code editor pairing semantic syntax highlighting with live split-pane UI previews and zero-latency keyboard navigation."
  },
  {
    id: "cryptotech-x",
    title: "Cryptotech X",
    subtitle: "Digital asset vault & exchange",
    category: "Web3 & Fintech",
    theme: "violet",
    metrics: ["$2.4B Volume", "Sub-2s Swaps"],
    description: "High-trust consumer crypto landing experience featuring tactile 3D glass visuals, institutional security messaging, and streamlined onboarding."
  },
  {
    id: "techbeta-x",
    title: "Techbeta X",
    subtitle: "Task management mobile suite",
    category: "iOS Product",
    theme: "lime",
    metrics: ["4.9\u2605 Rating", "180K Users"],
    description: "Playful yet disciplined mobile productivity interface designed to keep distributed product teams aligned on daily sprints without notification fatigue."
  }
];
var PROJECTS = [
  {
    id: "invstor-x",
    title: "Invstor X",
    quarter: "Q4 2025",
    category: "Fintech",
    featured: true,
    icon: "\u{1F48E}",
    accentColor: "#3F68FB",
    fontName: "Onest Display",
    summary: "Redesigned the flagship digital presence and deal-flow portal for a New York venture firm backing early-stage climate and AI founders.",
    tagline: "Investment Firm Website",
    headlineMockup: "We invest in the companies of the future, today",
    sublineMockup: "Backing seed-stage technical founders across North America and Europe.",
    backdropType: "invstor",
    client: "Invstor Capital Partners",
    role: "Lead Product Designer & Webflow Architect",
    deliverables: ["Brand Refresh", "UX Architecture", "Interactive Portfolio Grid", "Webflow CMS"],
    outcomes: [
      { label: "Founder Inbound", value: "+58%" },
      { label: "Avg. Session Time", value: "3m 42s" },
      { label: "Lighthouse Score", value: "99 / 100" }
    ],
    challenge: "Invstor Partners needed a credible digital home that balanced institutional trust with founder-friendly warmth, replacing an outdated static brochure site.",
    solution: "Built a clean editorial grid anchored by an interactive portfolio filter, crisp thesis cards, and custom micro-interactions optimized for fast mobile review.",
    overviewPoints: [
      "Audited 18 institutional venture sites and interviewed 12 seed founders to simplify pitch submission.",
      "Rebuilt the investment thesis architecture into scannable vertical tracks covering AI, Climate, and Bio.",
      "Engineered an interactive portfolio company directory filterable by stage, sector, and partner lead.",
      "Delivered a modular Webflow CMS setup allowing partners to publish memos and founder stories independently."
    ],
    executionNotes: [
      "We paired luminous ultramarine gradient ribbons with crisp architectural gridlines and restrained editorial typography so complex fund data feels immediately approachable.",
      "Every component was prototyped interactively in Figma with real company datasets before transferring into clean Client-First Webflow classes for sub-second initial page loads."
    ],
    resultsSummary: "Within 60 days of launch, founder inbound pitch quality improved noticeably while partner publishing speed dropped from days to minutes.",
    resultHighlights: [
      "+58% increase in qualified seed-stage pitch submissions across climate and AI verticals.",
      "3m 42s average session duration across thesis and portfolio company deep-dives.",
      "99 / 100 desktop Lighthouse performance score with fluid 60fps scroll choreography."
    ]
  },
  {
    id: "creativflow-x",
    title: "Creativflow X",
    quarter: "Q3 2025",
    category: "Agency",
    featured: true,
    icon: "\u{1F3A8}",
    accentColor: "#EC4899",
    fontName: "Plus Jakarta",
    summary: "Crafted a vibrant brand identity, motion system, and conversion-focused agency website tailored for fast-growing consumer startups.",
    tagline: "Marketing Agency Website",
    headlineMockup: "We help you to grow your business to the next level",
    sublineMockup: "Full-funnel creative strategy, paid social sprints, and conversion design.",
    backdropType: "creativflow",
    client: "Creativflow Studio NYC",
    role: "Product & Brand Designer",
    deliverables: ["Visual Identity", "3D Art Direction", "Case Study Templates", "Custom Animations"],
    outcomes: [
      { label: "Qualified Leads", value: "+74%" },
      { label: "Bounce Reduction", value: "-36%" },
      { label: "Proposal Velocity", value: "2.1x" }
    ],
    challenge: "Creativflow struggled to differentiate their multidisciplinary growth sprints from traditional slow-moving creative agencies.",
    solution: "Paired luminous gradient art direction with scannable ROI case studies and an interactive scope estimator directly inside the landing flow.",
    overviewPoints: [
      "Positioned Creativflow around transparent 14-day growth sprints rather than vague retainer tiers.",
      "Created signature 3D gradient spheres and high-contrast dark surfaces to anchor campaign previews.",
      "Structured case study pages around clear before-and-after ROAS metrics and creative hooks.",
      "Integrated a frictionless sprint-booking flow tied directly to Calendly and CRM lead scoring."
    ],
    executionNotes: [
      "Instead of hiding deliverables behind sales calls, the landing experience opens directly with visual campaign proof and real client performance multipliers.",
      "Responsive grid choreography ensures interactive motion loops remain silky smooth on mobile devices without heavy video payload overhead."
    ],
    resultsSummary: "The relaunch elevated Creativflow into larger Series A/B growth retainers while cutting qualification calls in half.",
    resultHighlights: [
      "+74% lift in qualified inbound sprint bookings within the first quarter.",
      "36% reduction in homepage bounce rate driven by clear above-the-fold positioning.",
      "2.1x faster proposal sign-off using interactive scope breakdowns."
    ]
  },
  {
    id: "bnkify-x",
    title: "Bnkify X",
    quarter: "Q2 2025",
    category: "Fintech",
    featured: true,
    icon: "\u{1F3E6}",
    accentColor: "#FF9D66",
    fontName: "Inter Tight",
    summary: "Designed an end-to-end banking dashboard and multi-currency card system that simplifies treasury workflows for modern remote teams.",
    tagline: "Banking App Website",
    headlineMockup: "Smarter business treasury in real time",
    sublineMockup: "Instant virtual cards, automated expense rules, and transparent FX.",
    backdropType: "bnkify",
    client: "Bnkify Financial",
    role: "Principal Product Designer",
    deliverables: ["Design System", "iPad & Web App UI", "Card Management Flow", "Marketing Site"],
    outcomes: [
      { label: "Onboarding Completion", value: "92%" },
      { label: "Support Tickets", value: "-41%" },
      { label: "Design Tokens", value: "240+" }
    ],
    challenge: "Finance operators felt overwhelmed switching between spreadsheets, wire portals, and legacy card portals during month-end close.",
    solution: "Unified balances, card limits, and real-time transaction feeds into one tactile iPad-first cockpit with clear visual hierarchy.",
    overviewPoints: [
      "Conducted workflow shadowing with 14 startup controllers managing multi-currency vendor payouts.",
      "Consolidated wire approvals, virtual card limits, and FX spreads into a single overview cockpit.",
      "Architected 240+ semantic Figma tokens supporting crisp light tables and obsidian executive cards.",
      "Shipped an accompanying marketing website showcasing interactive product previews."
    ],
    executionNotes: [
      "Financial clarity begins with tabular numeral discipline and zero decorative noise. Every card container surfaces balance, spend cap, and pending status in two glances.",
      "Close engineering collaboration ensured responsive drawer transitions and keyboard shortcuts shipped cleanly in production React."
    ],
    resultsSummary: "Bnkify achieved industry-leading self-serve business onboarding completion and sharply reduced treasury support escalations.",
    resultHighlights: [
      "92% self-serve KYB and corporate card issuance completion rate.",
      "41% reduction in card limit and FX support tickets post-redesign.",
      "240+ documented Figma & CSS tokens powering web, iPad, and marketing surfaces."
    ]
  },
  {
    id: "techbeta-case",
    title: "Techbeta X",
    quarter: "Q1 2025",
    category: "Mobile",
    featured: false,
    icon: "\u{1F4F1}",
    accentColor: "#DDFB38",
    fontName: "General Sans",
    summary: "Designed a crisp iOS and Android sprint companion that helps fast-moving product squads triage notes, reviews, and shipped milestones.",
    tagline: "Tech App Website",
    headlineMockup: "Keep every sprint focused and visible",
    sublineMockup: "Lightweight daily check-ins, design review notes, and clean releases.",
    backdropType: "techbeta",
    client: "Techbeta Software",
    role: "Product Designer",
    deliverables: ["iOS & Android UI", "Motion Prototypes", "Design System"],
    outcomes: [
      { label: "Daily Active Rate", value: "79%" },
      { label: "Triage Speed", value: "3.2x" },
      { label: "Retention D30", value: "68%" }
    ],
    challenge: "Existing project management mobile apps felt cramped and forced desktop tables onto 6-inch screens.",
    solution: "Created thumb-friendly priority cards with high-contrast lime highlights and gesture-driven issue updates.",
    overviewPoints: [
      "Reimagined team notes and sprint checklists specifically around one-handed mobile ergonomics.",
      "Introduced color-coded category chips and quick-add sheets replacing nested folder trees.",
      "Paired tactile lime brand highlights with pure white cards for unmistakable readability outdoors.",
      "Built an interactive Webflow product launch showcase with App Store & Android download flows."
    ],
    executionNotes: [
      "By stripping away spreadsheet columns, team members can review design feedback and reorganize afternoon tasks in under 20 seconds.",
      "Custom spring gesture prototypes guided iOS and Android engineers on swipe-to-resolve thresholds and haptic confirmation feedback."
    ],
    resultsSummary: "Techbeta X crossed 180K active mobile users with sustained 30-day retention outpacing legacy workspace companions.",
    resultHighlights: [
      "79% daily active usage among invited product and engineering squads.",
      "3.2x faster note categorization and sprint triage compared to v1.",
      "68% Day-30 retention alongside a 4.9-star iOS App Store rating."
    ]
  },
  {
    id: "advertising-x",
    title: "Advertising X",
    quarter: "Q4 2024",
    category: "SaaS",
    featured: false,
    icon: "\u{1F4E3}",
    accentColor: "#FF3B30",
    fontName: "General Sans",
    summary: "Built a bold coral-red SaaS marketing flagship and attribution analytics workspace helping growth teams measure ad spend lift in real time.",
    tagline: "Modern SaaS Website",
    headlineMockup: "Take your website analytics to the next level",
    sublineMockup: "Real-time ROAS attribution, cohort funnels, and automated campaign alerts.",
    backdropType: "advertising",
    client: "Advertising X Inc.",
    role: "UX / UI & Brand Designer",
    deliverables: ["Figma Screens & Design System", "Analytics Dashboard UI", "Webflow Marketing Site"],
    outcomes: [
      { label: "Trial Conversions", value: "+64%" },
      { label: "ROAS Lift Visibility", value: "+24%" },
      { label: "Page Speed", value: "98 / 100" }
    ],
    challenge: "Growth marketers struggled to communicate multi-channel campaign attribution to executives cleanly before demos.",
    solution: "Designed a punchy coral-red brand system anchored by scannable KPI callouts and clean light-mode MacBook product previews.",
    overviewPoints: [
      "Defined core attribution metrics and simplified funnel visualization cards for non-technical executives.",
      "Built a clean typographic hierarchy anchored by General Sans display scales and crisp tabular numbers.",
      "Designed interactive product preview modules demonstrating live ROAS deltas directly on the marketing page.",
      "Packaged reusable Figma UI screens and responsive breakpoints for rapid engineering handoff."
    ],
    executionNotes: [
      "Using bold vermilion surfaces sparingly as focal anchors allowed complex analytics charts and campaign tables to remain calm, structured, and crisp.",
      "We crafted bespoke category cards, annotation callouts, and multi-device spreads so marketing and product experiences feel unmistakably unified."
    ],
    resultsSummary: "The unified brand and product overhaul drove immediate increases in self-serve workspace trials and demo bookings.",
    resultHighlights: [
      "+64% lift in qualified self-serve workspace trial activations.",
      "+24% faster executive insight discovery across multi-touch campaign cohorts.",
      "98 / 100 Google Lighthouse score across desktop and mobile viewports."
    ]
  },
  {
    id: "cryptotech-case",
    title: "Cryptotech X",
    quarter: "Q3 2024",
    category: "Fintech",
    featured: false,
    icon: "\u{1FA99}",
    accentColor: "#8B5CF6",
    fontName: "Onest Display",
    summary: "Created an approachable multi-chain wallet interface and product launch site eliminating jargon for first-time self-custody users.",
    tagline: "Crypto Website",
    headlineMockup: "Crypto buying and trading, supercharged",
    sublineMockup: "Human-readable transaction previews and hardware-grade protection.",
    backdropType: "cryptotech",
    client: "Cryptotech Global",
    role: "Product Design Lead",
    deliverables: ["Mobile Wallet UI", "3D Visual System", "Security Flow Audit"],
    outcomes: [
      { label: "First Swap Time", value: "38 sec" },
      { label: "App Store Score", value: "4.8 / 5" },
      { label: "Active Wallets", value: "310K+" }
    ],
    challenge: "Complex hex addresses and unpredictable gas dialogs caused over half of new users to abandon their first wallet transfer.",
    solution: "Introduced plain-English simulation cards and unified asset rows paired with a distinctive deep-violet visual language.",
    overviewPoints: [
      "Audited every step of seed-phrase backup and token approval to eliminate anxiety-inducing friction.",
      "Replaced raw contract hashes with human-readable balance delta previews before signing.",
      "Art-directed deep cosmic violet 3D visuals paired with frosted glass dashboard elements.",
      "Unified desktop browser extension and iOS mobile wallet interaction patterns."
    ],
    executionNotes: [
      "Security and approachability do not have to conflict. By giving every swap a clear visual simulation summary, new users understand risk and outcome instantaneously.",
      "All dark-mode elevation levels were carefully calibrated for OLED readability and strict WCAG contrast compliance."
    ],
    resultsSummary: "Cryptotech X scaled past 310K active wallets while cutting onboarding drop-off to an all-time low.",
    resultHighlights: [
      "38-second median time from install to verified first cross-chain swap.",
      "4.8 / 5 App Store review average across more than 12,000 customer ratings.",
      "310K+ active self-custody wallets onboarded within six months of launch."
    ]
  },
  {
    id: "editortech-case",
    title: "Editortech X",
    quarter: "Q2 2024",
    category: "SaaS",
    featured: false,
    icon: "\u{1F4BB}",
    accentColor: "#38BDF8",
    fontName: "JetBrains Mono",
    summary: "Built a developer-first cloud IDE marketing site and interactive live code playground showcasing zero-config deployment workflows.",
    tagline: "Developer IDE Website",
    headlineMockup: "Write clean code from browser to production",
    sublineMockup: "Instant cloud sandboxes, collaborative cursors, and native Git workflows.",
    backdropType: "editortech",
    client: "Editortech Labs",
    role: "Senior UI/UX Designer",
    deliverables: ["Interactive Playground UI", "Iconography Pack", "Webflow Launch"],
    outcomes: [
      { label: "Sandbox Signups", value: "+88%" },
      { label: "Docs Engagement", value: "4m 15s" },
      { label: "Component Reuse", value: "94%" }
    ],
    challenge: "Developers ignored static feature bullets and wanted to experience the editor responsiveness immediately on the homepage.",
    solution: "Designed a high-contrast dark workspace hero with clickable file tabs and instant visual previews that communicate speed within 3 seconds.",
    overviewPoints: [
      "Placed an interactive zero-latency browser IDE sandbox front-and-center above the fold.",
      "Crafted a custom 48-icon technical glyph library tailored for Git diffs, branches, and runtime logs.",
      "Designed dark and high-contrast syntax color themes tuned for 8-hour coding sessions.",
      "Built streamlined keyboard-first command palette flows across both editor and documentation."
    ],
    executionNotes: [
      "Developers judge tooling precision in seconds. Every border pixel, monospace baseline, and keyboard shortcut badge was refined for authentic engineering craft.",
      "Documentation pages and marketing modules share one unified dark design system so transitioning into the app feels seamless."
    ],
    resultsSummary: "Editortech X dramatically improved developer activation directly from organic search and launch campaigns.",
    resultHighlights: [
      "+88% surge in instant cloud sandbox activations from homepage visitors.",
      "4m 15s average time spent exploring interactive API docs and live playgrounds.",
      "94% UI component reuse shared between docs, marketing site, and web IDE."
    ]
  },
  {
    id: "pulseflow-x",
    title: "Pulseflow X",
    quarter: "Q1 2024",
    category: "SaaS",
    featured: false,
    icon: "\u{1F4CA}",
    accentColor: "#10B981",
    fontName: "DM Sans",
    summary: "Designed an AI-assisted revenue intelligence platform giving B2B finance teams real-time retention cohorts, ARR forecasting, and churn alerts.",
    tagline: "AI Analytics Platform",
    headlineMockup: "Forecast every revenue cohort with confidence",
    sublineMockup: "Automated MRR breakdowns, net retention heatmaps, and board-ready exports.",
    backdropType: "pulseflow",
    client: "Pulseflow Metrics",
    role: "Principal Product Designer",
    deliverables: ["Product UI Architecture", "Chart System", "Design Tokens", "Marketing Flagship"],
    outcomes: [
      { label: "Board Report Prep", value: "-70%" },
      { label: "MRR Forecast Accuracy", value: "98.4%" },
      { label: "Enterprise Pilots", value: "3.0x" }
    ],
    challenge: "Finance leaders spent days reconciling Stripe exports with spreadsheet cohort models before every investor update.",
    solution: "Crafted an editorial emerald-and-obsidian cockpit surfacing net dollar retention, expansion triggers, and scenario sliders on one screen.",
    overviewPoints: [
      "Interviewed 18 SaaS CFOs and RevOps leads to standardize net dollar retention definitions.",
      "Designed interactive ARR waterfall and churn cohort heatmap components with instant CSV/PDF export.",
      "Introduced real-time scenario sliders letting operators model hiring and pricing changes live.",
      "Launched an editorial emerald marketing site demonstrating live revenue telemetry visually."
    ],
    executionNotes: [
      "Dense financial tables fail when every number competes for attention. We established a strict three-tier typographic scale using tabular numerals.",
      "Subtle emerald delta pills highlight positive expansion anomalies while neutral slates keep baseline metrics effortless to scan."
    ],
    resultsSummary: "Pulseflow X tripled enterprise pilot velocity and became the daily financial cockpit for over 400 B2B startups.",
    resultHighlights: [
      "70% reduction in monthly board deck preparation time for finance teams.",
      "98.4% forecasting confidence across automated Stripe and billing integrations.",
      "3.0x increase in enterprise annual contract pilots following the v2 launch."
    ]
  }
];
var CORE_SERVICES = [
  {
    id: "product-design",
    number: "01",
    title: "Product Design",
    titleTop: "Product",
    titleBottom: "Design",
    description: "End-to-end product thinking, from the first uncertain brief to a shipped interface people can use without a manual.",
    timeline: "4 \u2013 8 weeks",
    idealFor: "SaaS teams, 0-to-1 founders & product rebuilds",
    icon: "product",
    deliverables: [
      {
        name: "Product strategy",
        summary: "Product framing, prioritization, and roadmap alignment around clear customer and business outcomes.",
        timeline: "1 \u2013 2 weeks"
      },
      {
        name: "User experience",
        summary: "Friction-free end-to-end journeys that remove guesswork from complex multi-step software tasks.",
        timeline: "2 \u2013 4 weeks"
      },
      {
        name: "Interface design",
        summary: "Crisp, accessible desktop and mobile screens built with disciplined visual hierarchy and typography.",
        timeline: "2 \u2013 5 weeks"
      },
      {
        name: "Product workflows",
        summary: "Edge cases, empty states, permissions, and onboarding paths mapped cleanly before code begins.",
        timeline: "1 \u2013 3 weeks"
      },
      {
        name: "Prototyping",
        summary: "Interactive Figma prototypes stakeholders and customers can click through and validate early.",
        timeline: "1 \u2013 2 weeks"
      }
    ]
  },
  {
    id: "ux-ui-design",
    number: "02",
    title: "UX/UI Design",
    titleTop: "UX/UI",
    titleBottom: "Design",
    description: "Research-led interface work: understanding how people actually behave, then designing the shortest honest path.",
    timeline: "3 \u2013 6 weeks",
    idealFor: "Growing apps seeking higher activation & retention",
    icon: "uxui",
    deliverables: [
      {
        name: "UX research",
        summary: "Moderated user interviews, usability teardowns, and behavioral synthesis grounded in real sessions.",
        timeline: "1 \u2013 2 weeks"
      },
      {
        name: "Wireframing",
        summary: "Fast structural layouts that validate information architecture before visual polish.",
        timeline: "1 \u2013 2 weeks"
      },
      {
        name: "User flows",
        summary: "Task-by-task screen mapping covering happy paths, error recovery, and decision branches.",
        timeline: "1 week"
      },
      {
        name: "Interface systems",
        summary: "Scalable Figma variables, reusable components, and state libraries engineered for team speed.",
        timeline: "2 \u2013 4 weeks"
      },
      {
        name: "Usability improvements",
        summary: "Targeted UX audits that simplify clunky flows and lift conversion without a full rewrite.",
        timeline: "1 \u2013 2 weeks"
      }
    ]
  },
  {
    id: "graphic-brand-design",
    number: "03",
    title: "Graphic & Brand Design",
    titleTop: "Graphic &",
    titleBottom: "Brand Design",
    description: "Identity, editorial layout and digital assets with the restraint of print and the flexibility of a system.",
    timeline: "2 \u2013 5 weeks",
    idealFor: "Startups launching, rebranding & raising capital",
    icon: "brand",
    deliverables: [
      {
        name: "Brand identity",
        summary: "Distinctive wordmarks, symbols, color systems, and typographic guidelines built to stand apart.",
        timeline: "3 \u2013 5 weeks"
      },
      {
        name: "Visual communication",
        summary: "Clear editorial layouts, investor pitch decks, and storytelling visuals that explain value fast.",
        timeline: "1 \u2013 3 weeks"
      },
      {
        name: "Digital assets",
        summary: "Social launch kits, product illustrations, and cohesive web graphics ready for immediate shipping.",
        timeline: "1 \u2013 2 weeks"
      },
      {
        name: "Marketing design",
        summary: "Campaign landing visuals, ad creative systems, and high-craft promotional collateral.",
        timeline: "1 \u2013 3 weeks"
      },
      {
        name: "Creative direction",
        summary: "Unified visual oversight across product UI, photography, motion, and launch storytelling.",
        timeline: "2 \u2013 4 weeks"
      }
    ]
  },
  {
    id: "nocode-development",
    number: "04",
    title: "No-Code Development",
    titleTop: "No-Code",
    titleBottom: "Development",
    description: "Design that ships. Responsive, fast, accessible websites built and handed over without an engineering queue.",
    timeline: "2 \u2013 5 weeks",
    idealFor: "Marketing teams wanting fast, self-editable launches",
    icon: "nocode",
    deliverables: [
      {
        name: "Website design",
        summary: "Custom marketing flagships engineered for clarity, strong storytelling, and high conversion.",
        timeline: "2 \u2013 4 weeks"
      },
      {
        name: "Framer development",
        summary: "Interactive, motion-rich Framer sites built cleanly with CMS collections and fast load speeds.",
        timeline: "2 \u2013 4 weeks"
      },
      {
        name: "Responsive websites",
        summary: "Pixel-tested layouts calibrated across phones, tablets, laptops, and wide desktop displays.",
        timeline: "2 \u2013 3 weeks"
      },
      {
        name: "Landing pages",
        summary: "Focused campaign and product launch pages structured to turn qualified traffic into leads.",
        timeline: "1 \u2013 2 weeks"
      },
      {
        name: "Design-to-development handoff",
        summary: "Clean class architecture, CMS training, SEO setup, and documentation for effortless ownership.",
        timeline: "1 week"
      }
    ]
  }
];
var SERVICE_CATEGORIES = [
  {
    id: "design",
    title: "Design",
    accentBg: "#FFE8D9",
    accentColor: "#EA6B2D",
    items: [
      {
        name: "Web design",
        summary: "High-converting marketing websites, editorial layouts, and responsive design systems tailored to your brand.",
        timeline: "2 \u2013 4 weeks"
      },
      {
        name: "Graphic design",
        summary: "Campaign art direction, custom iconography, pitch decks, and crisp launch visuals.",
        timeline: "1 \u2013 2 weeks"
      },
      {
        name: "Brand design",
        summary: "Distinctive logos, typographic hierarchies, color systems, and comprehensive brand books.",
        timeline: "3 \u2013 5 weeks"
      },
      {
        name: "App design",
        summary: "End-to-end iOS, Android, and SaaS product interfaces backed by interactive Figma prototypes.",
        timeline: "4 \u2013 8 weeks"
      }
    ]
  },
  {
    id: "development",
    title: "Development",
    accentBg: "#EAE8FF",
    accentColor: "#6652E6",
    items: [
      {
        name: "HTML / CSS / Webflow",
        summary: "Pixel-accurate semantic frontend builds with clean class naming and accessible keyboard navigation.",
        timeline: "2 \u2013 3 weeks"
      },
      {
        name: "Webflow development",
        summary: "Scalable CMS architectures, Client-First builds, and fluid interactive motion your marketing team can edit.",
        timeline: "2 \u2013 5 weeks"
      },
      {
        name: "Custom development",
        summary: "Production React, TypeScript, and Tailwind CSS web applications engineered for speed and clarity.",
        timeline: "3 \u2013 6 weeks"
      },
      {
        name: "APIs and integrations",
        summary: "Seamless connections to Stripe, HubSpot, analytics pipelines, and headless content platforms.",
        timeline: "1 \u2013 3 weeks"
      }
    ]
  },
  {
    id: "research",
    title: "Research",
    accentBg: "#DCF0FF",
    accentColor: "#2579D9",
    items: [
      {
        name: "Market research",
        summary: "Qualitative user interviews and buyer journey mapping that uncover unmet product opportunities.",
        timeline: "1 \u2013 2 weeks"
      },
      {
        name: "Brand evolution",
        summary: "Positioning audits and messaging frameworks to transition startups smoothly into enterprise readiness.",
        timeline: "2 \u2013 3 weeks"
      },
      {
        name: "Competitors analysis",
        summary: "Deep teardown of category UX patterns, pricing pages, and onboarding flows to carve clear whitespace.",
        timeline: "1 week"
      },
      {
        name: "AI consultation",
        summary: "Pragmatic UX patterns for copilot interfaces, trust calibration, and human-in-the-loop workflows.",
        timeline: "1 \u2013 2 weeks"
      }
    ]
  }
];
var ALL_SERVICE_CATEGORIES = [
  {
    id: "design",
    title: "Design",
    gradient: "linear-gradient(135deg, #FFC39E 0%, #FF8E53 100%)",
    border: "#FFAC7D",
    items: SERVICE_CATEGORIES[0].items
  },
  {
    id: "development",
    title: "Development",
    gradient: "linear-gradient(135deg, #E7DEFF 0%, #C7B3FF 100%)",
    border: "#D4C3FF",
    items: SERVICE_CATEGORIES[1].items
  },
  {
    id: "research",
    title: "Research",
    gradient: "linear-gradient(135deg, #8EC5FF 0%, #4495FF 100%)",
    border: "#7EB9FF",
    items: SERVICE_CATEGORIES[2].items
  },
  {
    id: "animation",
    title: "Animation",
    gradient: "linear-gradient(135deg, #8BB8FF 0%, #4A8BFF 100%)",
    border: "#7DB0FF",
    items: [
      {
        name: "2D animation",
        summary: "Crisp UI micro-interactions, Lottie product loops, and lightweight web state transitions.",
        timeline: "1 \u2013 2 weeks"
      },
      {
        name: "3D animation",
        summary: "Rendered hardware turntables, glass material loops, and tactile product launch visuals.",
        timeline: "2 \u2013 4 weeks"
      },
      {
        name: "Motion graphics",
        summary: "Launch trailers, social announcement reels, and kinetic typographic storytelling.",
        timeline: "2 \u2013 3 weeks"
      },
      {
        name: "Explainer videos",
        summary: "Concise 60-second product walkthroughs turning complex SaaS workflows into instant clarity.",
        timeline: "3 \u2013 4 weeks"
      }
    ]
  },
  {
    id: "creative",
    title: "Creative direction",
    gradient: "linear-gradient(135deg, #FFC39E 0%, #FF8E53 100%)",
    border: "#FFAC7D",
    items: [
      {
        name: "Visual storytelling",
        summary: "Cohesive campaign narratives spanning web flagships, keynote decks, and product photography.",
        timeline: "2 \u2013 3 weeks"
      },
      {
        name: "Brand identity",
        summary: "Distinctive visual worlds, color palettes, bespoke illustration styles, and typography systems.",
        timeline: "3 \u2013 5 weeks"
      },
      {
        name: "Content strategy",
        summary: "Clear messaging architecture, feature hierarchy, and conversion-focused editorial copywriting.",
        timeline: "1 \u2013 2 weeks"
      },
      {
        name: "Art direction",
        summary: "Hands-on visual oversight for 3D renders, editorial shoots, and multi-channel launches.",
        timeline: "2 \u2013 4 weeks"
      }
    ]
  },
  {
    id: "management",
    title: "Project management",
    gradient: "linear-gradient(135deg, #E7DEFF 0%, #C7B3FF 100%)",
    border: "#D4C3FF",
    items: [
      {
        name: "Task coordination",
        summary: "Structured Linear/Figma sprint rituals keeping design, engineering, and stakeholders aligned.",
        timeline: "Ongoing"
      },
      {
        name: "Resource allocation",
        summary: "Scoping specialist design, motion, and Webflow engineering bandwidth around launch milestones.",
        timeline: "1 week"
      },
      {
        name: "Timeline management",
        summary: "Realistic milestone roadmaps with weekly async video Loom check-ins and predictable delivery.",
        timeline: "Ongoing"
      },
      {
        name: "Risk management",
        summary: "Proactive technical feasibility checks and design QA preventing costly late-stage rework.",
        timeline: "Ongoing"
      }
    ]
  }
];
var TESTIMONIALS = [];
var FEATURED_BRANDS = [
  "Company",
  "Agency",
  "Venture",
  "Startup",
  "Institute",
  "Enterprise"
];
var BLOG_POSTS = [
  {
    id: "right-design-tool-2025",
    title: "What is the right design tool to choose in 2025?",
    excerpt: "Comparing Figma, Framer, Webflow, and interactive prototyping stacks for agile product teams balancing craft speed with design-system rigor.",
    category: "Resources",
    date: "Jul 2, 2024",
    readTime: "6 min read",
    image: ASSETS.blogToolStudio,
    secondaryImage: ASSETS.blogFontNotebook,
    featured: true,
    leadHeading: "A tool truly built for product design",
    paragraphs: [
      "Selecting a core design stack has less to do with marketing checklists and everything to do with how fast your product squad moves from rough concept to shipped interfaces without losing precision along the way.",
      "For component-heavy SaaS applications and cross-platform token systems, Figma remains unmatched thanks to semantic variables, Dev Mode inspections, and multiplayer branching across distributed engineering teams."
    ],
    speedHeading: "Working with this stack improves your design speed considerably",
    speedIntro: "When teams align around shared tokens and standardized layout primitives, daily handoff friction disappears and designers spend more energy solving user problems rather than nudging containers.",
    speedPoints: [
      "Centralized spacing, radius, and typography variables keep desktop and mobile screens consistent automatically.",
      "Interactive component states allow stakeholders to test real hover, empty, and error behaviors before engineering starts.",
      "Paired Webflow or React build pipelines let marketing teams iterate on launch pages decoupled from core app sprints.",
      "Shared component libraries cut duplicate screen reviews and shorten weekly design QA cycles in half."
    ],
    speedOutro: "Instead of forcing one monolithic tool to do everything poorly, pairing a calm interface canvas with a clean production publishing layer gives startups both velocity and architectural longevity.",
    middleParagraph: "Whether you are launching a venture studio flagship or scaling a multi-product fintech suite, choosing tools with transparent export formats protects your team against messy redesigns twelve months later.",
    featuresHeading: "Key features that elevate your process",
    featuresParagraph: "Modern design environments now bridge visual layout directly with production CSS variables, responsive breakpoints, and subtle spring physics prototypes that engineers can inspect accurately.",
    pullQuote: '"The strongest design tool is rarely the loudest one\u2014it is the workspace that quietly removes friction between a product insight and a shipped customer experience."',
    quoteFollowup: "Teams that invest one afternoon structuring clean auto-layout frames and clear component naming recover dozens of hours across every subsequent feature release.",
    wrapUpHeading: "Wrapping up: Choosing your core workflow in 2025",
    wrapUpParagraph: "Start lean with an adaptable vector and token hub, validate real interactive states early with customers, and avoid heavy plugins that slow file performance on complex product flows.",
    takeaways: [
      "Anchor design tokens cleanly in Figma Variables before committing to production libraries.",
      "Separate marketing flagships from core product repositories so growth teams iterate independently.",
      "Evaluate 3D and motion helpers strictly on runtime bundle impact and mobile battery cost.",
      "Document concise component usage notes alongside live prototypes for painless engineering handoff."
    ]
  },
  {
    id: "free-figma-design-systems",
    title: "8 Figma design systems you can download for free today",
    excerpt: "A curated breakdown of open-source UI kits featuring clean variable architecture, accessible color ramps, and responsive auto-layout.",
    category: "News",
    date: "Jul 4, 2024",
    readTime: "5 min read",
    image: ASSETS.blogFigmaFlatlay,
    secondaryImage: ASSETS.blogToolStudio,
    featured: false,
    leadHeading: "Standing on the shoulders of proven systems",
    paragraphs: [
      "Starting a new SaaS dashboard or consumer mobile product from empty artboards slows early momentum unnecessarily. Studying well-structured open design systems teaches durable token architecture in hours.",
      "The best community UI kits prioritize restraint\u2014clean baseline grids, honest contrast ratios, and minimal variant bloat\u2014so teams can adapt brand character immediately."
    ],
    speedHeading: "How open design kits accelerate early product sprints",
    speedIntro: "Before importing every component page wholesale, review how spacing tokens, interactive input states, and focus rings are structured beneath the surface.",
    speedPoints: [
      "Semantic surface and border tokens make adding dark mode straightforward later.",
      "Auto-layout button and modal primitives adapt cleanly across localized copy lengths.",
      "Pre-tested WCAG AA text contrast saves manual color auditing during tight sprint weeks.",
      "Consistent 4px and 8px spacing scales align product UI cleanly with Tailwind utilities."
    ],
    speedOutro: "Rather than treating an open kit as finished visual identity, use its technical plumbing as a springboard while tailoring display typography and brand surfaces deliberately.",
    middleParagraph: "Strong founding designers strip out bloated specimen pages early so only essential atoms, form inputs, navigation bars, and data cards stay active inside the team workspace.",
    featuresHeading: "What separates great kits from messy templates",
    featuresParagraph: "Inspect layer naming discipline, nested component slot flexibility, and tabular numeral styling inside data tables before adopting any starter library across a multi-designer team.",
    pullQuote: '"Good design systems are not rigid rulebooks\u2014they are reliable building blocks that free up creative focus for moments that truly differentiate your product."',
    quoteFollowup: "Spending two hours trimming unused icon sets and standardizing radius variables pays back on every screen shipped afterward.",
    wrapUpHeading: "Wrapping up: Making an open UI kit truly yours",
    wrapUpParagraph: "Pair clean open system primitives with bespoke typography pairing, crisp micro-copy, and purposeful photography so your product feels unmistakable from day one.",
    takeaways: [
      "Audit variable naming conventions before importing library components into active team files.",
      "Verify minimum 4.5:1 contrast on muted form placeholders and table metadata rows.",
      "Strip unused icon packs early to keep team Figma memory usage lean.",
      "Replace default system display fonts with geometric faces tuned to your brand voice."
    ]
  },
  {
    id: "font-sizes-ui-design",
    title: "Font sizes in UI design: The complete guide to follow",
    excerpt: "Practical optical type scales, body readability benchmarks, and tabular numeral rules across desktop dashboards and mobile apps.",
    category: "Articles",
    date: "Jul 2, 2024",
    readTime: "7 min read",
    image: ASSETS.blogTypographyDesk,
    secondaryImage: ASSETS.blogFontNotebook,
    featured: false,
    leadHeading: "Optical hierarchy starts with disciplined scales",
    paragraphs: [
      "Great interface typography stays invisible until poor proportions break hierarchy. Setting crisp ratios between 15px\u201316px reading prose and disciplined display headings establishes instant calm.",
      "Across analytics dashboards and multi-pane editors, consistent line-height steps let operators scan dense numbers without eye fatigue or cramped borders."
    ],
    speedHeading: "Establishing predictable type steps across viewports",
    speedIntro: "Replacing ad-hoc pixel sizes with a focused six-step modular scale eliminates guesswork across marketing pages, product modals, and responsive cards.",
    speedPoints: [
      "Keep core long-form body copy between 15px and 16px with generous 1.65x line height.",
      "Tighten display tracking (-0.025em to -0.036em) as headlines scale past 40px.",
      "Enable tabular lining numerals on every currency amount, timer, and analytics column.",
      "Avoid dropping below 12px for essential interactive labels or table metadata."
    ],
    speedOutro: "Testing type specimens at actual 100% browser zoom rather than zoomed-in canvas views prevents oversized headings and cramped mobile cards.",
    middleParagraph: "Contrast comes equally from weight jumps and spatial breathing room\u2014a crisp Medium heading over a quiet Regular subtitle often reads cleaner than heavy bold stacks.",
    featuresHeading: "Optical balancing in compact UI surfaces",
    featuresParagraph: "Caps-height alignment inside buttons, pills, and navigation headers often benefits from subtle 1px vertical optical padding adjustments so text feels genuinely centered.",
    pullQuote: '"Typography accounts for nearly eighty percent of interface clarity\u2014when proportions feel effortless, users trust the software beneath them instinctively."',
    quoteFollowup: "Locking your desktop and mobile scale in shared CSS tokens guarantees designers and engineers speak the exact same visual language.",
    wrapUpHeading: "Wrapping up: Your everyday UI typography checklist",
    wrapUpParagraph: "Stick to two complementary families, restrain weight variations cleanly, and measure every paragraph width between 58 and 72 characters for comfortable long-form reading.",
    takeaways: [
      "Anchor core web body copy between 15px and 16px with 1.6x\u20131.7x line height.",
      "Tighten display tracking cleanly as font sizes cross 40px on hero headers.",
      "Never mix more than two font families plus one monospace face for code or numbers.",
      "Use tabular-nums everywhere financial balances or live metrics update."
    ]
  },
  {
    id: "practical-exercises-pro-designer",
    title: "6 practical exercises to become a pro UI/UX designer",
    excerpt: "Daily deliberate craft drills\u2014from layout teardown sprints to grayscale contrast passes\u2014that accelerate visual taste faster than tutorials.",
    category: "News",
    date: "Jul 2, 2024",
    readTime: "6 min read",
    image: ASSETS.blogUxSketching,
    secondaryImage: ASSETS.blogFigmaFlatlay,
    featured: false,
    leadHeading: "Deliberate craft beats passive inspiration",
    paragraphs: [
      "Passive portfolio scrolling rarely builds real product judgment. Rebuilding a checkout flow strictly in monochrome grayscale forces you to solve hierarchy with spacing, alignment, and clear affordances.",
      "Short, repeatable 45-minute drills sharpen both visual eye and structural product thinking far faster than watching multi-hour passive walkthroughs."
    ],
    speedHeading: "Six focused drills you can practice every week",
    speedIntro: "Set aside uninterrupted time twice a week to isolate specific interface muscles\u2014from information density to persuasive empty states.",
    speedPoints: [
      "Redesign an everyday banking or transit screen strictly using black, white, and two grays.",
      "Sketch three distinct mobile navigation concepts on dot-grid paper before opening Figma.",
      "Rewrite vague placeholder micro-copy on a real signup flow for clarity and warmth.",
      "Recreate one favorite editorial layout pixel-for-pixel to train spatial proportion instincts."
    ],
    speedOutro: "Reviewing your work side-by-side at real device dimensions exposes cramped touch targets and noisy borders within seconds.",
    middleParagraph: "Pair visual drills with short teardown notes explaining why a flow works\u2014training articulation prepares you for real founder and stakeholder critiques.",
    featuresHeading: "Turning craft habits into product confidence",
    featuresParagraph: "As visual fundamentals become second nature, design reviews shift from defending surface aesthetics toward measurable customer outcomes and speed.",
    pullQuote: '"Taste is simply the compound interest of studying great craft closely and rebuilding honest solutions with your own hands."',
    quoteFollowup: "Keep a quiet visual journal of clever micro-interactions, error recoveries, and calm spacing patterns you encounter across daily tools.",
    wrapUpHeading: "Wrapping up: Building sustainable daily momentum",
    wrapUpParagraph: "Consistency outperforms marathon weekend sprints. Thirty focused minutes dissecting real usability friction three times a week transforms how you see every screen.",
    takeaways: [
      "Practice designing complete screens in grayscale before introducing brand accents.",
      "Sketch three distinct mobile navigation patterns on paper before opening Figma.",
      "Critique exported flows at 100% actual device scale rather than zoomed-in canvas views.",
      "Write plain-English rationales next to every design revision to sharpen stakeholder clarity."
    ]
  },
  {
    id: "lessons-from-50-design-sprints",
    title: "What did I learn from doing 50+ design sprints?",
    excerpt: "Reflections on framing sharper kickoff workshops, keeping founders aligned asynchronously, and shipping testable prototypes in five days.",
    category: "Articles",
    date: "Jul 2, 2024",
    readTime: "8 min read",
    image: ASSETS.blogSprintReview,
    secondaryImage: ASSETS.deskWorkspace,
    featured: false,
    leadHeading: "Clarity on Monday wins Friday releases",
    paragraphs: [
      "After guiding more than fifty product and flagship web sprints alongside seed-to-Series-C founders, one lesson stands out clearly: crisp problem framing on day one outweighs extra visual polish on day five.",
      "Replacing marathon alignment meetings with short Loom walkthroughs and interactive clickable prototypes surfaces architectural edge cases days before production engineering begins."
    ],
    speedHeading: "Patterns shared by our highest-leverage sprints",
    speedIntro: "High-trust remote collaboration thrives when expectations, decision owners, and concrete daily checkpoints stay unmistakably lightweight.",
    speedPoints: [
      "Anchor every five-day sprint around one primary customer conversion or activation question.",
      "Use authentic product copy and realistic customer datasets from the very first wireframe.",
      "Keep stakeholder feedback grouped in async Loom threads rather than scattered slide comments.",
      "Reserve final sprint hours strictly for responsive edge cases and engineering handoff notes."
    ],
    speedOutro: "When teams treat prototypes as shared learning artifacts rather than ego tests, hard decisions happen calmly and quickly.",
    middleParagraph: "Even seasoned engineering squads benefit from seeing empty states, loading skeletons, and mobile drawers resolved cleanly alongside desktop hero views.",
    featuresHeading: "Keeping momentum high without burnout",
    featuresParagraph: "Clear daily rhythm\u2014morning exploration, midday synthesis, afternoon async check-in\u2014preserves deep creative focus while keeping founders confidently informed.",
    pullQuote: '"A decisive five-day sprint does not rush craft; it strips away politics so teams test truth with real users weeks earlier."',
    quoteFollowup: "Documenting open engineering questions inside Figma directly adjacent to each frame eliminates late sprint surprises.",
    wrapUpHeading: "Wrapping up: Running calmer, sharper sprints",
    wrapUpParagraph: "Define success upfront, test clickable paths early with real customers, and deliver tidy token-backed components engineers genuinely love implementing.",
    takeaways: [
      "Define one measurable conversion or usability hypothesis before sketching a single frame.",
      "Show clickable workflows with real domain copy rather than abstract placeholder copy.",
      "Record focused 3-minute async Loom reviews to protect uninterrupted studio focus.",
      "Ship a lightweight engineering handoff checklist alongside every final prototype."
    ]
  },
  {
    id: "choosing-great-font-pairs",
    title: "Step-by-step guide for choosing great font pairs",
    excerpt: "How to match expressive geometric display headlines with neutral workhorse sans families that stay legible at every screen resolution.",
    category: "Resources",
    date: "Jul 2, 2024",
    readTime: "5 min read",
    image: ASSETS.blogFontNotebook,
    secondaryImage: ASSETS.blogTypographyDesk,
    featured: false,
    leadHeading: "Harmony between voice and legibility",
    paragraphs: [
      "Successful font pairing balances subtle geometric personality with calm, effortless reading rhythm. Matching an expressive display family like Onest or Plus Jakarta with a neutral sans body anchors both warmth and authority.",
      "Always stress-test candidate combinations side by side inside realistic UI cards, long paragraphs, and dense numeric tables before locking brand typography."
    ],
    speedHeading: "Four reliable steps to test any pairing fast",
    speedIntro: "Rather than browsing hundreds of typefaces aimlessly, test structural proportions deliberately across three core interface contexts.",
    speedPoints: [
      "Compare lowercase x-height and stroke aperture widths between display and body candidates.",
      "Keep active font weight steps focused (400, 500, 600, 700) to avoid sluggish web loads.",
      "Verify sharp diacritics, currency glyphs, and tabular numbers early for international apps.",
      "Ensure bold headings feel distinct from subtitle weights without heavy visual crowding."
    ],
    speedOutro: "Often a disciplined single super-family with wide optical weight range outperforms forced two-font mashups across responsive mobile screens.",
    middleParagraph: "Pair subtle tracking refinement on display titles with generous line spacing in body blocks so contrast emerges naturally from rhythm rather than decoration.",
    featuresHeading: "Common pairing traps to steer clear of",
    featuresParagraph: "Avoid matching two overly stylized geometric display faces together\u2014when every caption shouts for personality, long-form reading becomes tiring.",
    pullQuote: '"Pair fonts the way you pair architecture: let one material carry character while the supporting structure stays quietly dependable."',
    quoteFollowup: "Check how your pairing holds up inside dark-mode cards too\u2014crisp letterforms can feel slightly heavier against obsidian backgrounds.",
    wrapUpHeading: "Wrapping up: Locking a timeless typographic voice",
    wrapUpParagraph: "Choose two harmonious typefaces maximum, test them directly inside real mobile and desktop mockups, and document clear tracking rules from day one.",
    takeaways: [
      "Match x-heights closely whenever pairing two distinct sans-serif or serif families.",
      "Keep weight steps restrained (400, 500, 600, 700) to avoid heavy font file payloads.",
      "Verify non-Latin glyphs and currency symbols early for global SaaS products.",
      "Calibrate font smoothing and weight slightly lighter across dark-mode interfaces."
    ]
  },
  {
    id: "fintech-dashboards-from-scratch",
    title: "Designing high-trust fintech dashboards from scratch",
    excerpt: "Structuring treasury workflows, card controls, and multi-currency balances so operators act decisively without spreadsheet anxiety.",
    category: "Articles",
    date: "Jun 24, 2024",
    readTime: "7 min read",
    image: ASSETS.deskWorkspace,
    secondaryImage: ASSETS.blogToolStudio,
    featured: false,
    leadHeading: "Designing calm clarity for high-stakes money flows",
    paragraphs: [
      "Financial operators open treasury portals under genuine time pressure. Every vague status dot, buried wire fee, or inconsistent date format chips away at user trust.",
      "Great fintech design combines quiet surface elevation with explicit tabular figures, honest settlement timelines, and forgiving confirmation checkpoints."
    ],
    speedHeading: "Core principles behind high-trust treasury UX",
    speedIntro: "Structuring complex multi-currency workflows demands strict discipline around visual hierarchy, error prevention, and audit transparency.",
    speedPoints: [
      "Display settled versus pending balances explicitly so month-end reconciliation stays exact.",
      "Pair color status indicators with concise plain-text badges for instant accessibility.",
      "Put live spend caps, card freeze switches, and FX spreads in immediate operator reach.",
      "Show clear human-readable confirmation summaries prior to irreversible wire transfers."
    ],
    speedOutro: "When controllers feel certain what a button will trigger before clicking it, support escalations and manual spreadsheet double-checks drop dramatically.",
    middleParagraph: "Neutral card borders paired with generous cell padding let dense transaction ledgers feel orderly rather than intimidating.",
    featuresHeading: "Designing edge states first, happy paths second",
    featuresParagraph: "Insufficient balance warnings, expired KYB verification prompts, and dual-approval queues define true product quality far more than landing charts.",
    pullQuote: '"In financial software, restraint is a security feature\u2014calm, unambiguous screens prevent costly operator mistakes before they ever happen."',
    quoteFollowup: "Shadowing real accounting teams during close week consistently reveals small friction points analytics alone never uncover.",
    wrapUpHeading: "Wrapping up: Shipping fintech tools operators love",
    wrapUpParagraph: "Prioritize tabular precision, explicit state clarity, and reassuring micro-copy across every transfer, card rule, and export sheet.",
    takeaways: [
      "Always combine color status indicators with concise explicit text labels.",
      "Surface settled vs. pending amounts separately to prevent reconciliation errors.",
      "Keep destructive wire or limit actions behind clear human-readable confirmation sheets.",
      "Shadow finance operators during live close cycles before locking core table density."
    ]
  },
  {
    id: "webflow-client-first-saas",
    title: "Client-First Webflow architecture for fast SaaS teams",
    excerpt: "Clean class naming, semantic breakpoints, and lightweight motion guidelines that keep Webflow marketing sites maintainable at scale.",
    category: "Resources",
    date: "Jun 18, 2024",
    readTime: "6 min read",
    image: ASSETS.johnPortrait,
    secondaryImage: ASSETS.blogSprintReview,
    featured: false,
    leadHeading: "Clean architecture keeps marketing teams fast",
    paragraphs: [
      "A sleek Webflow launch breaks down six months later if content editors cannot duplicate a campaign section without fracturing mobile padding.",
      "Standardizing semantic container wrappers, fluid typography classes, and modular CMS slots empowers growth teams to ship new pages cleanly in hours."
    ],
    speedHeading: "Why Client-First discipline pays off post-launch",
    speedIntro: "Treating visual Webflow development with the same structural hygiene as production React code preserves speed as page counts multiply.",
    speedPoints: [
      "Global spacing and container classes eliminate conflicting one-off margin overrides.",
      "Clean semantic naming lets new designers understand page hierarchy in five minutes.",
      "Composable CMS templates power case studies, changelogs, and blog articles cleanly.",
      "Compositor-only transforms keep hero motion buttery on mid-range mobile devices."
    ],
    speedOutro: "Pairs of clean utility tokens plus explicit component folders turn marketing flagships into durable growth engines rather than fragile prototypes.",
    middleParagraph: "Accessibility attributes, semantic landmark tags, and keyboard focus outlines belong directly inside base Webflow symbols from the earliest build.",
    featuresHeading: "Performance habits that protect Lighthouse scores",
    featuresParagraph: "Compress editorial photography cleanly, defer non-critical embeds, and keep custom SVG assets lightweight so first-contentful-paint stays instant.",
    pullQuote: '"True Webflow craft is measured six months after launch\u2014when your marketing team ships a campaign page cleanly without calling engineering."',
    quoteFollowup: "Including a brief recorded Loom tour of CMS fields and component variants ensures smooth ownership transfer every single time.",
    wrapUpHeading: "Wrapping up: Building Webflow sites that scale gracefully",
    wrapUpParagraph: "Invest early in predictable class architecture, tidy CMS collections, and lightweight interactions so your site grows effortlessly alongside your company.",
    takeaways: [
      "Use disciplined semantic utility classes and avoid deeply nested custom combo stacks.",
      "Limit scroll-triggered animations strictly to compositor properties (transform & opacity).",
      "Provide a concise 1-page Loom CMS guide for marketing editors at handoff.",
      "Optimize hero media assets and lazy-load secondary imagery for crisp Core Web Vitals."
    ]
  }
];
var DEFAULT_CLIENT_SITE_SETTINGS = {
  brandName: "Shri Design",
  fullName: CONTACT_INFO.fullName,
  roleTitle: CONTACT_INFO.roleTitle,
  heroGreeting: "Hi, I'm Shripal Panchiwala",
  heroHeadline: "Product Designer from India",
  heroSummary: "I am a Product Designer and UX/UI Designer from India helping SaaS and fintech teams craft simple digital products, clear brand systems, and fast Framer sites.",
  aboutHeadline: "Hello! I'm a passionate Product Designer, with over 3 years of experience, based in Ahmedabad",
  aboutStory: "Based in Ahmedabad, India, I lead design work across Product Design, UX/UI Design, Brand Design, UX research, and No-Code Framer builds for product teams across India.",
  email: CONTACT_INFO.email,
  phone: CONTACT_INFO.phone,
  location: CONTACT_INFO.location,
  dribbbleUrl: SOCIAL_LINKS[0].url,
  behanceUrl: SOCIAL_LINKS[1].url,
  linkedinUrl: SOCIAL_LINKS[2].url,
  seoTitle: "Shripal Panchiwala \u2014 Product & UX/UI Designer | Shri Design",
  seoDescription: "Shripal Panchiwala is a Product Designer and UX/UI Designer in India. Explore SaaS, fintech, and brand design case studies or start a project.",
  seoKeywords: "Shripal Panchiwala, Shripal Panchiwala Product Designer, Shripal Panchiwala Portfolio, Shripal Panchiwala Official Website, Shripal Panchiwala Profile, Product Design, UX/UI Design, Graphic & Brand Design, No-Code Development, Framer Development, UX Research, SaaS Product Designer India, Ahmedabad Product Designer, Naapbooks, Naapbooks Limited, Nappbooks, VizMan, Vizman Visitor Management, Jalpaan, Jalpaan POS, InsiderQ, Ezeo",
  gaMeasurementId: "",
  gtmId: "GTM-M3TC24SK",
  gscVerification: ""
};
var DEFAULT_CAREER_TRACKS = [
  {
    org: "ThynkCraft",
    role: "Co-Founder & Head of Product Design",
    period: "May 2025 \u2013 Present \xB7 Remote (Ahmedabad, India)",
    badgeType: "studio",
    summary: "Leading product strategy, UX research, brand identity, UI design, and interactive prototyping for early-stage products and client engagements. Run UX audits, backward analysis, and usability testing to spot friction and guide product direction. Partner with founders to move concepts from discovery through design systems and handoff-ready prototypes.",
    focusAreas: ["Product Strategy", "UX Research", "Design Systems", "Prototyping"]
  },
  {
    org: "Naapbooks Limited (VizMan)",
    role: "Associate Designer",
    period: "Jul 2024 \u2013 Jun 2026 \xB7 Ahmedabad, India",
    badgeType: "brand",
    summary: "Drove end-to-end web and mobile UX/UI across enterprise, SaaS, POS, and legal-tech products while mentoring junior designers. Built Jalpaan POS (restaurant operations, ordering, KDS/KOT, inventory), E-Notary/Notarease (digital notarization flows, signing, portals), VizMan Suite (check-in, OCR, face verification, pass generation for enterprise & defence), plus Calorify and Valuation Management concepts. Maintained shared Figma component library and guided junior designers.",
    focusAreas: ["Jalpaan POS", "E-Notary / Notarease", "VizMan Suite", "Design Systems", "Mentorship"]
  },
  {
    org: "ARV Companies",
    role: "Jr. UI/UX Designer",
    period: "Nov 2023 \u2013 Jun 2024 \xB7 Hybrid (Ahmedabad, India)",
    badgeType: "research",
    summary: "Designed user flows, wireframes, and high-fidelity Figma prototypes for mobile banking and e-commerce products. Partnered with PMs and developers to align interfaces with business goals, brand guidelines, and accessibility standards.",
    focusAreas: ["Mobile Banking", "E-Commerce", "Wireframes", "Figma Prototyping"]
  },
  {
    org: "Upwork (Freelance)",
    role: "User Experience Designer",
    period: "Jan 2023 \u2013 Jan 2024 \xB7 Remote",
    badgeType: "studio",
    summary: "Delivered end-to-end UX work for independent clients across discovery, research, wireframing, and interactive prototyping. Conducted user interviews, surveys, usability tests, and competitor analysis to build personas, journey maps, and user flows.",
    focusAreas: ["UX Discovery", "User Interviews", "Usability Testing", "Journey Mapping"]
  }
];
var DEFAULT_ABOUT_SKILLS = [
  {
    title: "Graphic design",
    description: "Editorial typography, crisp campaign art direction, and launch-ready visual assets crafted for high recall."
  },
  {
    title: "Brand design",
    description: "Distinctive visual identities, scalable logo systems, and cohesive brand books built for modern tech companies."
  },
  {
    title: "Webflow development",
    description: "Semantic HTML, CSS, and Client-First Webflow builds engineered for responsive clarity and smooth interactions."
  },
  {
    title: "UX Research & Product UI",
    description: "End-to-end user discovery, SaaS workflows, interactive Figma prototypes, and component token systems."
  },
  {
    title: "3D & motion systems",
    description: "Custom product hardware scenes, kinetic scroll choreography, and lightweight web micro-interactions."
  },
  {
    title: "Product strategy",
    description: "User interviews, funnel audits, and rapid validation prototypes aligned with measurable product outcomes."
  }
];
var DEFAULT_EXTENDED_SITE_CONTENT = {
  logoUrl: "/assets/aistudio/logo_shri.webp",
  availabilityText: "Available for new projects",
  showAvailabilityDot: true,
  heroPortraitUrl: ASSETS.johnPortrait,
  deskWorkspaceUrl: ASSETS.deskWorkspace,
  heroStickers: ["UX Design", "Icons", "Branding", "Web Design"],
  heroShowcases: HERO_SHOWCASES,
  aboutIntro: "My design skills work together so every digital product solves real user needs with clarity and speed. My core focus areas include:",
  aboutHighlights: [
    "Graphic design",
    "Brand Design",
    "Webflow development",
    "Ux Research"
  ],
  aboutOutro: "I focus on designing SaaS web apps and mobile products that feel natural to learn, simple to use, and ready for real growth.",
  yearsExperience: 3,
  aboutSkills: DEFAULT_ABOUT_SKILLS,
  careerTracks: DEFAULT_CAREER_TRACKS,
  servicesBadge: "Capabilities & Craft",
  servicesHeadline: "Services\nThat I Do.",
  servicesSummary: "Focused product design, UX research, brand systems, and fast Webflow builds made for growing SaaS and startup teams.",
  featuredBrands: FEATURED_BRANDS,
  coreServices: CORE_SERVICES,
  testimonialsHeading: "What my clients say about me",
  testimonials: TESTIMONIALS,
  ctaTitle: "Let's work together",
  ctaDescription: "Planning a product launch, UX redesign, or Framer website? Share your goals and timeline \u2014 I reply within one business day.",
  ctaButtonText: "Let's talk",
  footerServicesLine: "Product Design \xB7 UX/UI Design \xB7 Graphic & Brand Design \xB7 No-Code Development",
  footerInviteTitle: "Let's build something unmistakable",
  footerBio: "Independent Product Designer and UX Researcher crafting simple digital products, clear brand systems, and scalable interfaces from India.",
  faqs: CONTACT_FAQ_ITEMS,
  sectionVisibility: {
    heroShowcases: true,
    about: true,
    projects: true,
    featuredBrands: true,
    services: true,
    testimonials: true,
    ctaBanner: true
  }
};

// src/db/repository.ts
var DEFAULT_TRUSTED_COMPANIES = [
  {
    name: "Logoipsum",
    logoUrl: "/src/assets/images/blog_design_tool_studio_1796320182393.jpg",
    websiteUrl: "https://logoipsum.com",
    category: "Enterprise SaaS",
    sortOrder: 1
  },
  {
    name: "FinScale",
    logoUrl: "/src/assets/images/blog_figma_wireframes_flatlay_1796320182144.jpg",
    websiteUrl: "https://finscale.example",
    category: "Fintech",
    sortOrder: 2
  },
  {
    name: "CloudFlow University",
    logoUrl: "/src/assets/images/blog_typography_desk_flatlay_1796320182341.jpg",
    websiteUrl: "https://cloudflow.example",
    category: "Education Platform",
    sortOrder: 3
  },
  {
    name: "ApexLabs",
    logoUrl: "/src/assets/images/blog_ux_wireframe_sketching_1796320182906.jpg",
    websiteUrl: "https://apexlabs.example",
    category: "AI Infrastructure",
    sortOrder: 4
  },
  {
    name: "Synapse",
    logoUrl: "/src/assets/images/blog_sprint_team_review_1796320183683.jpg",
    websiteUrl: "https://synapse.example",
    category: "Mobile App",
    sortOrder: 5
  }
];
var DEFAULT_SITE_SETTINGS = {
  brandName: "Shri Design",
  fullName: CONTACT_INFO.fullName,
  roleTitle: CONTACT_INFO.roleTitle,
  heroGreeting: "Hi, I'm Shripal Panchiwala",
  heroHeadline: "Product Designer from India",
  heroSummary: "I am a Product Designer and UX/UI Designer from India helping SaaS and fintech teams craft simple digital products, clear brand systems, and fast Framer sites.",
  aboutHeadline: "Hello! I'm a passionate Product Designer, with over 3 years of experience, based in Ahmedabad",
  aboutStory: "Based in Ahmedabad, India, I lead design work across Product Design, UX/UI Design, Brand Design, UX research, and No-Code Framer builds for global product teams.",
  email: CONTACT_INFO.email,
  phone: CONTACT_INFO.phone,
  location: CONTACT_INFO.location,
  dribbbleUrl: SOCIAL_LINKS[0].url,
  behanceUrl: SOCIAL_LINKS[1].url,
  linkedinUrl: SOCIAL_LINKS[2].url,
  seoTitle: "Shripal Panchiwala \u2014 Product & UX/UI Designer | Shri Design",
  seoDescription: "Shripal Panchiwala is a Product Designer and UX/UI Designer in India. Explore SaaS, fintech, and brand design case studies or start a project.",
  seoKeywords: "Shripal Panchiwala, Shripal Panchiwala Product Designer, Shripal Panchiwala Portfolio, Shripal Panchiwala Official Website, Shripal Panchiwala Profile, Product Design, UX/UI Design, Graphic & Brand Design, No-Code Development, Framer Development, UX Research, SaaS Product Designer India, Ahmedabad Product Designer, Naapbooks, Naapbooks Limited, Nappbooks, VizMan, Vizman Visitor Management, Jalpaan, Jalpaan POS, InsiderQ, Ezeo",
  gaMeasurementId: process.env.VITE_GA_MEASUREMENT_ID || "",
  gtmId: process.env.VITE_GTM_ID || "GTM-M3TC24SK",
  gscVerification: process.env.VITE_GSC_VERIFICATION || ""
};
var seedPromise = null;
function safeJsonParse(raw, fallback) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function hashClientIp(ip) {
  return crypto.createHash("sha256").update(`${ip}:${process.env.IP_HASH_SALT || "shri-design-salt"}`).digest("hex").slice(0, 16);
}
async function ensureSchemaTables() {
  try {
    const check = await pool.query(
      "SELECT to_regclass('public.site_settings') AS exists"
    );
    if (check.rows[0]?.exists) {
      return;
    }
  } catch {
  }
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      uid TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'viewer',
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS site_settings (
      id SERIAL PRIMARY KEY,
      brand_name TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role_title TEXT NOT NULL,
      hero_greeting TEXT NOT NULL,
      hero_headline TEXT NOT NULL,
      hero_summary TEXT NOT NULL,
      about_headline TEXT NOT NULL,
      about_story TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      location TEXT NOT NULL,
      dribbble_url TEXT NOT NULL,
      behance_url TEXT NOT NULL,
      linkedin_url TEXT NOT NULL,
      seo_title TEXT NOT NULL,
      seo_description TEXT NOT NULL,
      seo_keywords TEXT NOT NULL,
      ga_measurement_id TEXT NOT NULL DEFAULT '',
      gtm_id TEXT NOT NULL DEFAULT '',
      gsc_verification TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      quarter TEXT NOT NULL,
      category TEXT NOT NULL,
      summary TEXT NOT NULL,
      tagline TEXT NOT NULL,
      headline_mockup TEXT NOT NULL,
      subline_mockup TEXT NOT NULL,
      backdrop_type TEXT NOT NULL,
      featured BOOLEAN NOT NULL DEFAULT FALSE,
      icon TEXT NOT NULL,
      accent_color TEXT NOT NULL,
      font_name TEXT NOT NULL,
      client TEXT NOT NULL,
      role TEXT NOT NULL,
      deliverables_json TEXT NOT NULL,
      outcomes_json TEXT NOT NULL,
      challenge TEXT NOT NULL,
      solution TEXT NOT NULL,
      overview_points_json TEXT NOT NULL,
      execution_notes_json TEXT NOT NULL,
      results_summary TEXT NOT NULL,
      result_highlights_json TEXT NOT NULL,
      cover_image TEXT NOT NULL DEFAULT '',
      case_study_images_json TEXT NOT NULL DEFAULT '[]',
      live_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS blog_posts (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      read_time TEXT NOT NULL,
      image TEXT NOT NULL,
      secondary_image TEXT NOT NULL,
      featured BOOLEAN NOT NULL DEFAULT FALSE,
      lead_heading TEXT NOT NULL,
      paragraphs_json TEXT NOT NULL,
      speed_heading TEXT NOT NULL,
      speed_intro TEXT NOT NULL,
      speed_points_json TEXT NOT NULL,
      speed_outro TEXT NOT NULL,
      middle_paragraph TEXT NOT NULL,
      features_heading TEXT NOT NULL,
      features_paragraph TEXT NOT NULL,
      pull_quote TEXT NOT NULL,
      quote_followup TEXT NOT NULL,
      wrap_up_heading TEXT NOT NULL,
      wrap_up_paragraph TEXT NOT NULL,
      takeaways_json TEXT NOT NULL,
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT '',
      published BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS enquiries (
      id SERIAL PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      company TEXT NOT NULL DEFAULT '',
      service TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      consent_accepted BOOLEAN NOT NULL DEFAULT TRUE,
      status TEXT NOT NULL DEFAULT 'new',
      ip_hash TEXT NOT NULL DEFAULT '',
      user_agent TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS audit_logs (
      id SERIAL PRIMARY KEY,
      actor_uid TEXT NOT NULL DEFAULT '',
      actor_email TEXT NOT NULL DEFAULT '',
      action TEXT NOT NULL,
      target_resource TEXT NOT NULL,
      ip_hash TEXT NOT NULL DEFAULT '',
      details TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS trusted_companies (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      logo_url TEXT NOT NULL,
      website_url TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Partner',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);
}
async function ensureInitialSeedData() {
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        await ensureSchemaTables();
        const [{ value: settingsCount }] = await db.select({ value: count() }).from(siteSettings);
        if (Number(settingsCount) === 0) {
          await db.insert(siteSettings).values({
            brandName: DEFAULT_SITE_SETTINGS.brandName,
            fullName: DEFAULT_SITE_SETTINGS.fullName,
            roleTitle: DEFAULT_SITE_SETTINGS.roleTitle,
            heroGreeting: DEFAULT_SITE_SETTINGS.heroGreeting,
            heroHeadline: DEFAULT_SITE_SETTINGS.heroHeadline,
            heroSummary: DEFAULT_SITE_SETTINGS.heroSummary,
            aboutHeadline: DEFAULT_SITE_SETTINGS.aboutHeadline,
            aboutStory: DEFAULT_SITE_SETTINGS.aboutStory,
            email: DEFAULT_SITE_SETTINGS.email,
            phone: DEFAULT_SITE_SETTINGS.phone,
            location: DEFAULT_SITE_SETTINGS.location,
            dribbbleUrl: DEFAULT_SITE_SETTINGS.dribbbleUrl,
            behanceUrl: DEFAULT_SITE_SETTINGS.behanceUrl,
            linkedinUrl: DEFAULT_SITE_SETTINGS.linkedinUrl,
            seoTitle: DEFAULT_SITE_SETTINGS.seoTitle,
            seoDescription: DEFAULT_SITE_SETTINGS.seoDescription,
            seoKeywords: DEFAULT_SITE_SETTINGS.seoKeywords,
            gaMeasurementId: DEFAULT_SITE_SETTINGS.gaMeasurementId,
            gtmId: DEFAULT_SITE_SETTINGS.gtmId,
            gscVerification: DEFAULT_SITE_SETTINGS.gscVerification
          });
        } else {
          await db.update(siteSettings).set({ phone: "" }).where(eq2(siteSettings.phone, "+916355460666"));
          await db.update(siteSettings).set({
            seoKeywords: DEFAULT_SITE_SETTINGS.seoKeywords,
            updatedAt: /* @__PURE__ */ new Date()
          }).where(
            eq2(
              siteSettings.seoKeywords,
              "Shripal Panchiwala, Shripal Panchiwala Official Website, Shripal Panchiwala Profile, Shripal Panchiwala Biography, Shripal Panchiwala Contact, Shripal Panchiwala Portfolio, Product Designer India"
            )
          );
          await db.update(siteSettings).set({
            seoKeywords: DEFAULT_SITE_SETTINGS.seoKeywords,
            updatedAt: /* @__PURE__ */ new Date()
          }).where(
            eq2(
              siteSettings.seoKeywords,
              "Shripal Panchiwala, Shripal Panchiwala Product Designer, Shripal Panchiwala Portfolio, Product Design, UX/UI Design, Graphic & Brand Design, No-Code Development, Framer Development, UX Research, SaaS Product Designer India, Ahmedabad Product Designer"
            )
          );
        }
        const [{ value: projectCount }] = await db.select({ value: count() }).from(projects);
        if (Number(projectCount) === 0) {
          for (let i = 0; i < PROJECTS.length; i += 1) {
            const p = PROJECTS[i];
            await db.insert(projects).values({
              slug: p.id,
              title: p.title,
              quarter: p.quarter,
              category: p.category,
              summary: p.summary,
              tagline: p.tagline,
              headlineMockup: p.headlineMockup,
              sublineMockup: p.sublineMockup,
              backdropType: p.backdropType,
              featured: p.featured,
              icon: p.icon,
              accentColor: p.accentColor,
              fontName: p.fontName,
              client: p.client,
              role: p.role,
              deliverablesJson: JSON.stringify(p.deliverables),
              outcomesJson: JSON.stringify(p.outcomes),
              challenge: p.challenge,
              solution: p.solution,
              overviewPointsJson: JSON.stringify(p.overviewPoints),
              executionNotesJson: JSON.stringify(p.executionNotes),
              resultsSummary: p.resultsSummary,
              resultHighlightsJson: JSON.stringify(p.resultHighlights),
              sortOrder: i
            }).onConflictDoNothing({ target: projects.slug });
          }
        }
        const [{ value: postCount }] = await db.select({ value: count() }).from(blogPosts);
        if (Number(postCount) === 0) {
          for (const post of BLOG_POSTS) {
            await db.insert(blogPosts).values({
              slug: post.id,
              title: post.title,
              excerpt: post.excerpt,
              category: post.category,
              date: post.date,
              readTime: post.readTime,
              image: post.image,
              secondaryImage: post.secondaryImage,
              featured: post.featured,
              leadHeading: post.leadHeading,
              paragraphsJson: JSON.stringify(post.paragraphs),
              speedHeading: post.speedHeading,
              speedIntro: post.speedIntro,
              speedPointsJson: JSON.stringify(post.speedPoints),
              speedOutro: post.speedOutro,
              middleParagraph: post.middleParagraph,
              featuresHeading: post.featuresHeading,
              featuresParagraph: post.featuresParagraph,
              pullQuote: post.pullQuote,
              quoteFollowup: post.quoteFollowup,
              wrapUpHeading: post.wrapUpHeading,
              wrapUpParagraph: post.wrapUpParagraph,
              takeawaysJson: JSON.stringify(post.takeaways),
              seoTitle: `${post.title} | Shripal Panchiwala`,
              seoDescription: post.excerpt,
              published: true
            }).onConflictDoNothing({ target: blogPosts.slug });
          }
        }
        const [{ value: tcCount }] = await db.select({ value: count() }).from(trustedCompanies);
        if (Number(tcCount) === 0) {
          for (const tc of DEFAULT_TRUSTED_COMPANIES) {
            await db.insert(trustedCompanies).values(tc).onConflictDoNothing();
          }
        }
      } catch (error) {
        seedPromise = null;
        throw error;
      }
    })();
  }
  return seedPromise;
}
function mapDbProject(row) {
  return {
    dbId: row.id,
    id: row.slug,
    title: row.title,
    quarter: row.quarter,
    category: row.category || "SaaS",
    summary: row.summary,
    tagline: row.tagline,
    headlineMockup: row.headlineMockup,
    sublineMockup: row.sublineMockup,
    backdropType: row.backdropType || "invstor",
    featured: row.featured,
    icon: row.icon,
    accentColor: row.accentColor,
    fontName: row.fontName,
    client: row.client,
    role: row.role,
    deliverables: safeJsonParse(row.deliverablesJson, []),
    outcomes: safeJsonParse(row.outcomesJson, []),
    challenge: row.challenge,
    solution: row.solution,
    overviewPoints: safeJsonParse(row.overviewPointsJson, []),
    executionNotes: safeJsonParse(row.executionNotesJson, []),
    resultsSummary: row.resultsSummary,
    resultHighlights: safeJsonParse(row.resultHighlightsJson, []),
    coverImage: row.coverImage || "",
    caseStudyImages: safeJsonParse(row.caseStudyImagesJson, []),
    liveUrl: row.liveUrl || ""
  };
}
function mapDbBlogPost(row) {
  return {
    dbId: row.id,
    id: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category: row.category || "Articles",
    date: row.date,
    readTime: row.readTime,
    image: row.image,
    secondaryImage: row.secondaryImage,
    featured: row.featured,
    leadHeading: row.leadHeading,
    paragraphs: safeJsonParse(row.paragraphsJson, []),
    speedHeading: row.speedHeading,
    speedIntro: row.speedIntro,
    speedPoints: safeJsonParse(row.speedPointsJson, []),
    speedOutro: row.speedOutro,
    middleParagraph: row.middleParagraph,
    featuresHeading: row.featuresHeading,
    featuresParagraph: row.featuresParagraph,
    pullQuote: row.pullQuote,
    quoteFollowup: row.quoteFollowup,
    wrapUpHeading: row.wrapUpHeading,
    wrapUpParagraph: row.wrapUpParagraph,
    takeaways: safeJsonParse(row.takeawaysJson, []),
    published: row.published,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription
  };
}
function mergeExtendedContent(raw) {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_EXTENDED_SITE_CONTENT;
  }
  return {
    ...DEFAULT_EXTENDED_SITE_CONTENT,
    ...raw,
    heroStickers: Array.isArray(raw.heroStickers) && raw.heroStickers.length > 0 ? raw.heroStickers : DEFAULT_EXTENDED_SITE_CONTENT.heroStickers,
    heroShowcases: Array.isArray(raw.heroShowcases) && raw.heroShowcases.length > 0 ? raw.heroShowcases : DEFAULT_EXTENDED_SITE_CONTENT.heroShowcases,
    aboutHighlights: Array.isArray(raw.aboutHighlights) && raw.aboutHighlights.length > 0 ? raw.aboutHighlights : DEFAULT_EXTENDED_SITE_CONTENT.aboutHighlights,
    aboutSkills: Array.isArray(raw.aboutSkills) && raw.aboutSkills.length > 0 ? raw.aboutSkills : DEFAULT_EXTENDED_SITE_CONTENT.aboutSkills,
    careerTracks: Array.isArray(raw.careerTracks) && raw.careerTracks.length > 0 ? raw.careerTracks : DEFAULT_EXTENDED_SITE_CONTENT.careerTracks,
    featuredBrands: Array.isArray(raw.featuredBrands) && raw.featuredBrands.length > 0 ? raw.featuredBrands : DEFAULT_EXTENDED_SITE_CONTENT.featuredBrands,
    coreServices: Array.isArray(raw.coreServices) && raw.coreServices.length > 0 ? raw.coreServices : DEFAULT_EXTENDED_SITE_CONTENT.coreServices,
    testimonials: Array.isArray(raw.testimonials) ? raw.testimonials.filter(
      (t) => !(t.id === "sophie-moore" && t.name === "Sophie Moore" || t.id === "david-chen" && t.name === "David Chen" || t.id === "elena-brooks" && t.name === "Elena Brooks")
    ) : [],
    faqs: Array.isArray(raw.faqs) && raw.faqs.length > 0 ? raw.faqs.map(
      (faq) => faq.question.toLowerCase().includes("international") || faq.answer.toLowerCase().includes("united states") ? {
        question: "Do you work with product teams across India?",
        answer: "Yes \u2014 based in Ahmedabad, I collaborate with founders, startups, and product teams across India using Figma, async Loom walkthroughs, and regular sprint reviews."
      } : faq
    ) : DEFAULT_EXTENDED_SITE_CONTENT.faqs,
    sectionVisibility: {
      ...DEFAULT_EXTENDED_SITE_CONTENT.sectionVisibility,
      ...raw.sectionVisibility && typeof raw.sectionVisibility === "object" ? raw.sectionVisibility : {}
    }
  };
}
async function getExtendedSiteContentRecord() {
  try {
    const rows = await db.select().from(users).where(eq2(users.uid, SITE_CONFIG_UID)).limit(1);
    const rawJson = rows[0]?.email;
    if (!rawJson) return DEFAULT_EXTENDED_SITE_CONTENT;
    const parsed = safeJsonParse(rawJson, {});
    return mergeExtendedContent(parsed);
  } catch (error) {
    console.warn("Extended site content fallback used:", error);
    return DEFAULT_EXTENDED_SITE_CONTENT;
  }
}
async function updateExtendedSiteContentRecord(data) {
  try {
    await ensureInitialSeedData();
    const current = await getExtendedSiteContentRecord();
    const merged = mergeExtendedContent({
      ...current,
      ...data,
      sectionVisibility: {
        ...current.sectionVisibility,
        ...data.sectionVisibility || {}
      }
    });
    const serialized = JSON.stringify(merged);
    await db.insert(users).values({
      uid: SITE_CONFIG_UID,
      email: serialized,
      role: "config"
    }).onConflictDoUpdate({
      target: users.uid,
      set: { email: serialized, role: "config" }
    });
    return merged;
  } catch (error) {
    console.error("Failed to save extended site content:", error);
    throw new Error("Failed to save extended website configuration.", { cause: error });
  }
}
async function getPublicSiteBundle() {
  try {
    await ensureInitialSeedData();
    const [settingsRows, projectRows, postRows, trustedRows, extendedContent] = await Promise.all([
      db.select().from(siteSettings).orderBy(asc(siteSettings.id)).limit(1),
      db.select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.id)),
      db.select().from(blogPosts).where(eq2(blogPosts.published, true)).orderBy(desc(blogPosts.featured), asc(blogPosts.id)),
      db.select().from(trustedCompanies).orderBy(asc(trustedCompanies.sortOrder), asc(trustedCompanies.id)),
      getExtendedSiteContentRecord()
    ]);
    const rawSettings = settingsRows[0] ?? DEFAULT_SITE_SETTINGS;
    return {
      settings: {
        ...rawSettings,
        phone: ""
      },
      extendedContent,
      projects: projectRows.map(mapDbProject),
      posts: postRows.map(mapDbBlogPost),
      trustedCompanies: trustedRows
    };
  } catch (error) {
    console.error("Failed to load public site bundle:", error);
    throw new Error("Unable to load portfolio content.", { cause: error });
  }
}
async function getSitemapSourceData() {
  await ensureInitialSeedData();
  const [settingsRows, projectRows, postRows] = await Promise.all([
    db.select({ updatedAt: siteSettings.updatedAt }).from(siteSettings).orderBy(asc(siteSettings.id)).limit(1),
    db.select({
      slug: projects.slug,
      title: projects.title,
      coverImage: projects.coverImage,
      caseStudyImagesJson: projects.caseStudyImagesJson,
      createdAt: projects.createdAt
    }).from(projects).orderBy(asc(projects.sortOrder), asc(projects.id)),
    db.select({
      slug: blogPosts.slug,
      title: blogPosts.title,
      image: blogPosts.image,
      date: blogPosts.date,
      createdAt: blogPosts.createdAt
    }).from(blogPosts).where(eq2(blogPosts.published, true)).orderBy(desc(blogPosts.featured), asc(blogPosts.id))
  ]);
  return {
    settingsUpdatedAt: settingsRows[0]?.updatedAt ?? null,
    projects: projectRows.map((p) => {
      const media = safeJsonParse(p.caseStudyImagesJson, []);
      return {
        slug: p.slug,
        title: p.title,
        coverImage: p.coverImage || media[0]?.url || void 0,
        createdAt: p.createdAt
      };
    }),
    posts: postRows
  };
}
async function createContactEnquiry(input) {
  try {
    const inserted = await db.insert(enquiries).values({
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      company: input.company,
      service: input.service,
      subject: input.subject,
      message: input.message,
      consentAccepted: input.consentAccepted,
      status: "new",
      ipHash: input.ipHash,
      userAgent: input.userAgent
    }).returning();
    return inserted[0];
  } catch (error) {
    console.error("Failed to store contact enquiry:", error);
    throw new Error("Failed to submit enquiry. Please try again later.", {
      cause: error
    });
  }
}
async function addNewsletterSubscriber(email) {
  try {
    const inserted = await db.insert(newsletterSubscribers).values({ email: email.trim().toLowerCase() }).onConflictDoNothing({ target: newsletterSubscribers.email }).returning();
    return { subscribed: true, created: inserted.length > 0 };
  } catch (error) {
    console.error("Failed to save newsletter subscriber:", error);
    throw new Error("Unable to process newsletter subscription.", { cause: error });
  }
}
async function getAdminOverview() {
  try {
    await ensureInitialSeedData();
    const [
      settingsRows,
      projectRows,
      postRows,
      enquiryRows,
      subscriberRows,
      logRows,
      trustedRows,
      extendedContent
    ] = await Promise.all([
      db.select().from(siteSettings).orderBy(asc(siteSettings.id)).limit(1).catch(() => []),
      db.select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.id)).catch(() => []),
      db.select().from(blogPosts).orderBy(desc(blogPosts.id)).catch(() => []),
      db.select().from(enquiries).orderBy(desc(enquiries.createdAt)).catch(() => []),
      db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.createdAt)).catch(() => []),
      db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(40).catch(() => []),
      db.select().from(trustedCompanies).orderBy(asc(trustedCompanies.sortOrder), asc(trustedCompanies.id)).catch(() => []),
      getExtendedSiteContentRecord()
    ]);
    return {
      settings: settingsRows[0] ?? DEFAULT_SITE_SETTINGS,
      extendedContent,
      projects: (projectRows || []).map(mapDbProject),
      posts: (postRows || []).map(mapDbBlogPost),
      enquiries: enquiryRows || [],
      subscribers: subscriberRows || [],
      auditLogs: logRows || [],
      trustedCompanies: trustedRows || []
    };
  } catch (error) {
    console.error("Failed to fetch admin dashboard data:", error);
    throw new Error("Unable to load admin workspace data.", { cause: error });
  }
}
async function updateSiteSettingsRecord(data) {
  try {
    await ensureInitialSeedData();
    const existing = await db.select().from(siteSettings).limit(1);
    if (existing.length === 0) {
      const created = await db.insert(siteSettings).values({ ...DEFAULT_SITE_SETTINGS, ...data }).returning();
      return created[0];
    }
    const updated = await db.update(siteSettings).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq2(siteSettings.id, existing[0].id)).returning();
    return updated[0];
  } catch (error) {
    console.error("Failed to update site settings:", error);
    throw new Error("Failed to save site settings.", { cause: error });
  }
}
async function createProjectRecord(input) {
  try {
    const slugBase = input.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const slug = `${slugBase || "project"}-${Date.now().toString(36).slice(-4)}`;
    const deliverables = input.deliverables && input.deliverables.length > 0 ? input.deliverables : ["UX Research", "Brand & UI Design", "Design System"];
    const outcomes = input.outcomes && input.outcomes.length > 0 ? input.outcomes : [
      { label: "Adoption Lift", value: "+42%" },
      { label: "Core Vitals", value: "99 / 100" },
      { label: "Timeline", value: "4 Weeks" }
    ];
    const overviewPoints = input.overviewPoints && input.overviewPoints.length > 0 ? input.overviewPoints : [
      "Mapped end-to-end user journeys and primary task friction points.",
      "Created responsive design system tokens ready for engineering handoff."
    ];
    const executionNotes = input.executionNotes && input.executionNotes.length > 0 ? input.executionNotes : [
      "Paired editorial typography with crisp interactive states across mobile and desktop."
    ];
    const resultHighlights = input.resultHighlights && input.resultHighlights.length > 0 ? input.resultHighlights : ["Clean modular architecture ready for iterative scaling."];
    const created = await db.insert(projects).values({
      slug,
      title: input.title,
      quarter: input.quarter,
      category: input.category,
      summary: input.summary,
      tagline: input.tagline,
      headlineMockup: input.headlineMockup || input.title,
      sublineMockup: input.sublineMockup || input.summary,
      backdropType: "invstor",
      featured: Boolean(input.featured),
      icon: input.icon || "\u2728",
      accentColor: input.accentColor || "#7DE917",
      fontName: input.fontName || "Plus Jakarta Sans",
      client: input.client,
      role: input.role,
      deliverablesJson: JSON.stringify(deliverables),
      outcomesJson: JSON.stringify(outcomes),
      challenge: input.challenge || input.summary,
      solution: input.solution || "Structured information architecture, modular Figma components, and high-trust visual craft tailored to user outcomes.",
      overviewPointsJson: JSON.stringify(overviewPoints),
      executionNotesJson: JSON.stringify(executionNotes),
      resultsSummary: input.resultsSummary || "Delivered a clean, conversion-ready product experience backed by user validation.",
      resultHighlightsJson: JSON.stringify(resultHighlights),
      coverImage: input.coverImage || "",
      caseStudyImagesJson: JSON.stringify(input.caseStudyImages || []),
      liveUrl: input.liveUrl || "",
      sortOrder: 0
    }).returning();
    return mapDbProject(created[0]);
  } catch (error) {
    console.error("Failed to create project:", error);
    throw new Error("Failed to create portfolio project.", { cause: error });
  }
}
async function updateProjectRecord(dbId, input) {
  try {
    const existingRows = await db.select().from(projects).where(eq2(projects.id, dbId)).limit(1);
    const existing = existingRows[0];
    if (!existing) return null;
    const updated = await db.update(projects).set({
      title: input.title,
      quarter: input.quarter,
      category: input.category,
      summary: input.summary,
      tagline: input.tagline,
      headlineMockup: input.headlineMockup ?? existing.headlineMockup,
      sublineMockup: input.sublineMockup ?? existing.sublineMockup,
      featured: Boolean(input.featured),
      icon: input.icon || existing.icon,
      accentColor: input.accentColor || existing.accentColor,
      fontName: input.fontName || existing.fontName,
      client: input.client,
      role: input.role,
      deliverablesJson: input.deliverables !== void 0 ? JSON.stringify(input.deliverables) : existing.deliverablesJson,
      outcomesJson: input.outcomes !== void 0 ? JSON.stringify(input.outcomes) : existing.outcomesJson,
      challenge: input.challenge ?? existing.challenge,
      solution: input.solution ?? existing.solution,
      overviewPointsJson: input.overviewPoints !== void 0 ? JSON.stringify(input.overviewPoints) : existing.overviewPointsJson,
      executionNotesJson: input.executionNotes !== void 0 ? JSON.stringify(input.executionNotes) : existing.executionNotesJson,
      resultsSummary: input.resultsSummary ?? existing.resultsSummary,
      resultHighlightsJson: input.resultHighlights !== void 0 ? JSON.stringify(input.resultHighlights) : existing.resultHighlightsJson,
      coverImage: input.coverImage !== void 0 ? input.coverImage : existing.coverImage,
      caseStudyImagesJson: input.caseStudyImages !== void 0 ? JSON.stringify(input.caseStudyImages) : existing.caseStudyImagesJson,
      liveUrl: input.liveUrl !== void 0 ? input.liveUrl : existing.liveUrl
    }).where(eq2(projects.id, dbId)).returning();
    return updated[0] ? mapDbProject(updated[0]) : null;
  } catch (error) {
    console.error("Failed to update project:", error);
    throw new Error("Failed to update portfolio project.", { cause: error });
  }
}
async function deleteProjectRecord(dbId) {
  try {
    const deleted = await db.delete(projects).where(eq2(projects.id, dbId)).returning();
    return deleted[0] ?? null;
  } catch (error) {
    console.error("Failed to delete project:", error);
    throw new Error("Failed to remove portfolio project.", { cause: error });
  }
}
async function createBlogPostRecord(input) {
  try {
    const slugBase = input.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const slug = `${slugBase || "article"}-${Date.now().toString(36).slice(-4)}`;
    const today = (/* @__PURE__ */ new Date()).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
    const created = await db.insert(blogPosts).values({
      slug,
      title: input.title,
      excerpt: input.excerpt,
      category: input.category,
      date: today,
      readTime: input.readTime || "5 min read",
      image: input.image || "/src/assets/images/blog_design_tool_studio_1796320182393.jpg",
      secondaryImage: "/src/assets/images/blog_font_pairing_notebook_1796320184060.jpg",
      featured: false,
      leadHeading: input.title,
      paragraphsJson: JSON.stringify([input.excerpt, input.bodyParagraph]),
      speedHeading: "Practical design workflow insights",
      speedIntro: input.bodyParagraph,
      speedPointsJson: JSON.stringify([
        "Validate core user goals before committing high-fidelity polish.",
        "Keep typography, spacing, and tokens consistent across screens."
      ]),
      speedOutro: "Consistent fundamentals compound over every sprint and product launch.",
      middleParagraph: input.bodyParagraph,
      featuresHeading: "Key takeaways for product teams",
      featuresParagraph: input.excerpt,
      pullQuote: input.pullQuote || `"${input.excerpt}"`,
      quoteFollowup: "Intentional design systems reduce rework and improve product clarity.",
      wrapUpHeading: "Wrapping up",
      wrapUpParagraph: input.excerpt,
      takeawaysJson: JSON.stringify([
        "Anchor decisions in real user research.",
        "Maintain clean semantic tokens and accessible contrast."
      ]),
      seoTitle: input.seoTitle || `${input.title} | Shripal Panchiwala`,
      seoDescription: input.seoDescription || input.excerpt,
      published: true
    }).returning();
    return mapDbBlogPost(created[0]);
  } catch (error) {
    console.error("Failed to publish blog article:", error);
    throw new Error("Failed to publish blog article.", { cause: error });
  }
}
async function updateBlogPostRecord(dbId, input) {
  try {
    const existingRows = await db.select().from(blogPosts).where(eq2(blogPosts.id, dbId)).limit(1);
    const existing = existingRows[0];
    if (!existing) return null;
    const updated = await db.update(blogPosts).set({
      title: input.title,
      excerpt: input.excerpt,
      category: input.category,
      readTime: input.readTime || existing.readTime,
      image: input.image || existing.image,
      leadHeading: input.title,
      paragraphsJson: JSON.stringify([input.excerpt, input.bodyParagraph]),
      speedIntro: input.bodyParagraph,
      middleParagraph: input.bodyParagraph,
      featuresParagraph: input.excerpt,
      pullQuote: input.pullQuote || existing.pullQuote,
      wrapUpParagraph: input.excerpt,
      takeawaysJson: input.takeaways && input.takeaways.length > 0 ? JSON.stringify(input.takeaways) : existing.takeawaysJson,
      seoTitle: input.seoTitle ?? existing.seoTitle,
      seoDescription: input.seoDescription ?? existing.seoDescription,
      published: input.published !== void 0 ? input.published : existing.published
    }).where(eq2(blogPosts.id, dbId)).returning();
    return updated[0] ? mapDbBlogPost(updated[0]) : null;
  } catch (error) {
    console.error("Failed to update blog article:", error);
    throw new Error("Failed to update blog article.", { cause: error });
  }
}
async function deleteBlogPostRecord(dbId) {
  try {
    const deleted = await db.delete(blogPosts).where(eq2(blogPosts.id, dbId)).returning();
    return deleted[0] ?? null;
  } catch (error) {
    console.error("Failed to delete blog article:", error);
    throw new Error("Failed to delete blog article.", { cause: error });
  }
}
async function toggleBlogPublishedRecord(dbId, published) {
  try {
    const updated = await db.update(blogPosts).set({ published }).where(eq2(blogPosts.id, dbId)).returning();
    return updated[0] ?? null;
  } catch (error) {
    console.error("Failed to update article status:", error);
    throw new Error("Failed to update blog post visibility.", { cause: error });
  }
}
async function deleteNewsletterSubscriberRecord(id) {
  try {
    const deleted = await db.delete(newsletterSubscribers).where(eq2(newsletterSubscribers.id, id)).returning();
    return deleted[0] ?? null;
  } catch (error) {
    console.error("Failed to delete newsletter subscriber:", error);
    throw new Error("Failed to remove subscriber.", { cause: error });
  }
}
async function updateEnquiryStatusRecord(id, status) {
  try {
    const updated = await db.update(enquiries).set({ status }).where(eq2(enquiries.id, id)).returning();
    return updated[0] ?? null;
  } catch (error) {
    console.error("Failed to update enquiry status:", error);
    throw new Error("Failed to update enquiry status.", { cause: error });
  }
}
async function deleteEnquiryRecord(id) {
  try {
    const deleted = await db.delete(enquiries).where(eq2(enquiries.id, id)).returning();
    return deleted[0] ?? null;
  } catch (error) {
    console.error("Failed to delete enquiry:", error);
    throw new Error("Failed to remove enquiry record.", { cause: error });
  }
}
async function createTrustedCompanyRecord(input) {
  try {
    const inserted = await db.insert(trustedCompanies).values({
      name: input.name.trim(),
      logoUrl: input.logoUrl.trim(),
      websiteUrl: input.websiteUrl?.trim() || "",
      category: input.category?.trim() || "Partner",
      sortOrder: input.sortOrder ?? 0
    }).returning();
    return inserted[0];
  } catch (error) {
    console.error("Failed to create trusted company:", error);
    throw new Error("Failed to add trusted company.", { cause: error });
  }
}
async function deleteTrustedCompanyRecord(id) {
  try {
    const deleted = await db.delete(trustedCompanies).where(eq2(trustedCompanies.id, id)).returning();
    return deleted[0] ?? null;
  } catch (error) {
    console.error("Failed to delete trusted company:", error);
    throw new Error("Failed to delete trusted company.", { cause: error });
  }
}

// src/lib/ownerAuth.ts
import crypto2 from "node:crypto";
var TOKEN_PREFIX = "owner.";
var SESSION_TTL_SECONDS = 12 * 60 * 60;
function getSessionSecret() {
  const configured = process.env.ADMIN_SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (!global._ownerSessionSecret) {
    global._ownerSessionSecret = crypto2.randomBytes(32).toString("hex");
  }
  return global._ownerSessionSecret;
}
function hashOwnerPassword(password) {
  const salt = crypto2.randomBytes(16).toString("hex");
  const derived = crypto2.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}
function verifyOwnerPasswordHash(password, storedHash) {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto2.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto2.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
function constantTimeEquals(a, b) {
  const hashA = crypto2.createHash("sha256").update(a).digest();
  const hashB = crypto2.createHash("sha256").update(b).digest();
  return crypto2.timingSafeEqual(hashA, hashB);
}
function signOwnerSessionToken(payload) {
  const nowSec = Math.floor(Date.now() / 1e3);
  const body = {
    uid: payload.uid,
    email: payload.email.trim().toLowerCase(),
    role: "admin",
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
    jti: crypto2.randomBytes(8).toString("hex")
  };
  const payloadB64 = Buffer.from(JSON.stringify(body), "utf8").toString("base64url");
  const sigB64 = crypto2.createHmac("sha256", getSessionSecret()).update(payloadB64).digest("base64url");
  return `${TOKEN_PREFIX}${payloadB64}.${sigB64}`;
}
function isOwnerSessionToken(token) {
  return token.startsWith(TOKEN_PREFIX);
}
function verifyOwnerSessionToken(token) {
  if (!token.startsWith(TOKEN_PREFIX)) {
    throw new Error("Invalid owner session token prefix");
  }
  const rest = token.slice(TOKEN_PREFIX.length);
  const dotIdx = rest.indexOf(".");
  if (dotIdx <= 0) {
    throw new Error("Malformed owner session token");
  }
  const payloadB64 = rest.slice(0, dotIdx);
  const sigB64 = rest.slice(dotIdx + 1);
  const expectedSig = crypto2.createHmac("sha256", getSessionSecret()).update(payloadB64).digest();
  const actualSig = Buffer.from(sigB64, "base64url");
  if (expectedSig.length !== actualSig.length || !crypto2.timingSafeEqual(expectedSig, actualSig)) {
    throw new Error("Invalid owner session signature");
  }
  const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
  const nowSec = Math.floor(Date.now() / 1e3);
  if (!parsed.exp || parsed.exp <= nowSec) {
    throw new Error("Owner session expired. Please sign in again.");
  }
  if (parsed.role !== "admin" || !parsed.email || !isConfiguredAdminEmail(parsed.email)) {
    throw new Error("Access denied: Invalid owner session.");
  }
  return {
    uid: parsed.uid || "owner-password-admin",
    email: parsed.email.trim().toLowerCase(),
    emailVerified: true
  };
}

// src/lib/sitemapGenerator.ts
function escapeXml(text2) {
  return text2.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function formatIsoDate(value, fallbackDate) {
  const today = fallbackDate || (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  if (!value) return today;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? today : value.toISOString().split("T")[0];
  }
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().split("T")[0];
  }
  return today;
}
function normalizeImageUrl(baseUrl, imagePath) {
  if (!imagePath) return void 0;
  const trimmed = imagePath.trim();
  if (!trimmed) return void 0;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${baseUrl}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}
function normalizeBaseUrl(rawUrl) {
  return rawUrl.trim().replace(/\/+$/, "");
}
function buildSitemapArtifacts(input) {
  const baseUrl = normalizeBaseUrl(input.baseUrl);
  const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  const siteLastMod = formatIsoDate(input.settingsUpdatedAt, today);
  const portraitUrl = `${baseUrl}${ASSETS.johnPortrait}`;
  const projectItems = input.isDatabaseLive ? input.projects ?? [] : PROJECTS.map((p) => ({ slug: p.id, title: p.title }));
  const postItems = input.isDatabaseLive ? input.posts ?? [] : BLOG_POSTS.map((p) => ({
    slug: p.id,
    title: p.title,
    image: p.image,
    date: p.date
  }));
  const seenProjectSlugs = /* @__PURE__ */ new Set();
  const uniqueProjects = projectItems.filter((item) => {
    const cleanSlug = item.slug.trim();
    if (!cleanSlug || seenProjectSlugs.has(cleanSlug)) return false;
    seenProjectSlugs.add(cleanSlug);
    return true;
  });
  const seenPostSlugs = /* @__PURE__ */ new Set();
  const uniquePosts = postItems.filter((item) => {
    const cleanSlug = item.slug.trim();
    if (!cleanSlug || seenPostSlugs.has(cleanSlug)) return false;
    seenPostSlugs.add(cleanSlug);
    return true;
  });
  const staticRoutes = [
    {
      loc: `${baseUrl}/`,
      lastmod: siteLastMod,
      changefreq: "weekly",
      priority: "1.0",
      images: [
        {
          loc: portraitUrl,
          title: "Shripal Panchiwala \u2014 Product Designer, UX/UI & Brand Design Portfolio"
        }
      ]
    },
    { loc: `${baseUrl}/about`, lastmod: siteLastMod, changefreq: "monthly", priority: "0.9" },
    { loc: `${baseUrl}/work`, lastmod: siteLastMod, changefreq: "weekly", priority: "0.9" },
    { loc: `${baseUrl}/services`, lastmod: siteLastMod, changefreq: "monthly", priority: "0.9" },
    { loc: `${baseUrl}/geo`, lastmod: siteLastMod, changefreq: "weekly", priority: "0.8" },
    { loc: `${baseUrl}/blog`, lastmod: siteLastMod, changefreq: "weekly", priority: "0.85" },
    { loc: `${baseUrl}/contact`, lastmod: siteLastMod, changefreq: "monthly", priority: "0.85" },
    { loc: `${baseUrl}/privacy`, lastmod: siteLastMod, changefreq: "yearly", priority: "0.4" },
    { loc: `${baseUrl}/terms`, lastmod: siteLastMod, changefreq: "yearly", priority: "0.4" }
  ];
  const caseStudyRoutes = uniqueProjects.map((project) => {
    const imgUrl = normalizeImageUrl(baseUrl, project.coverImage);
    return {
      loc: `${baseUrl}/work/${encodeURIComponent(project.slug.trim())}`,
      lastmod: formatIsoDate(project.createdAt, siteLastMod),
      changefreq: "monthly",
      priority: "0.8",
      images: imgUrl ? [{ loc: imgUrl, title: project.title }] : void 0
    };
  });
  const blogPostRoutes = uniquePosts.map((post) => {
    const imgUrl = normalizeImageUrl(baseUrl, post.image);
    const postLastMod = post.createdAt ? formatIsoDate(post.createdAt, siteLastMod) : formatIsoDate(post.date, siteLastMod);
    return {
      loc: `${baseUrl}/blog/${encodeURIComponent(post.slug.trim())}`,
      lastmod: postLastMod,
      changefreq: "monthly",
      priority: "0.75",
      images: imgUrl ? [{ loc: imgUrl, title: post.title }] : void 0
    };
  });
  const allEntries = [...staticRoutes, ...caseStudyRoutes, ...blogPostRoutes];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${allEntries.map((entry) => {
    const imageXml = entry.images && entry.images.length > 0 ? "\n" + entry.images.map(
      (img) => `    <image:image>
      <image:loc>${escapeXml(img.loc)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
    </image:image>`
    ).join("\n") : "";
    return `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>${imageXml}
  </url>`;
  }).join("\n")}
</urlset>
`;
  const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${escapeXml(`${baseUrl}/sitemap.xml`)}</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
</sitemapindex>
`;
  return {
    sitemapXml,
    sitemapIndexXml,
    stats: {
      staticRoutes: staticRoutes.length,
      caseStudies: caseStudyRoutes.length,
      blogPosts: blogPostRoutes.length,
      totalUrls: allEntries.length,
      source: input.isDatabaseLive ? "database" : "bundled-fallback"
    }
  };
}

// src/lib/ssrMeta.ts
function escapeHtmlAttr(value) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function escapeHtmlText(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function resolveRequestBaseUrl(req) {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/+$/, "")}`;
  }
  const proto = req.headers["x-forwarded-proto"]?.split(",")[0]?.trim() || req.protocol || "https";
  const host = req.headers["x-forwarded-host"]?.split(",")[0]?.trim() || req.headers.host || "localhost:3000";
  return `${proto}://${host}`;
}
function replaceMetaByNameOrProperty(html, attr, key, content) {
  const escapedContent = escapeHtmlAttr(content);
  const regex = new RegExp(
    `<meta\\b([^>]*\\b${attr}=["']${key}["'][^>]*)>`,
    "i"
  );
  if (regex.test(html)) {
    return html.replace(regex, `<meta ${attr}="${key}" content="${escapedContent}" />`);
  }
  return html.replace(
    "</head>",
    `  <meta ${attr}="${key}" content="${escapedContent}" />
  </head>`
  );
}
function replaceLinkRel(html, rel, href, hreflang) {
  const escapedHref = escapeHtmlAttr(href);
  const regex = hreflang ? new RegExp(`<link\\b[^>]*\\brel=["']${rel}["'][^>]*\\bhreflang=["']${hreflang}["'][^>]*>`, "i") : new RegExp(`<link\\b(?![^>]*\\bhreflang=)[^>]*\\brel=["']${rel}["'][^>]*>`, "i");
  const tag = hreflang ? `<link rel="${rel}" hreflang="${hreflang}" href="${escapedHref}" />` : `<link rel="${rel}" href="${escapedHref}" />`;
  if (regex.test(html)) {
    return html.replace(regex, tag);
  }
  return html.replace("</head>", `  ${tag}
  </head>`);
}
function buildRouteMeta(cleanPath, baseUrl, settings, projects2, posts, isKnownRoute) {
  const brandName = settings.brandName?.trim() || "Shri Design";
  const defaultShareImg = `${baseUrl}/assets/og-share-placeholder-1200x630.png`;
  let title = settings.seoTitle?.trim() ? settings.seoTitle.toLowerCase().includes(brandName.toLowerCase()) ? settings.seoTitle : `${settings.seoTitle} | ${brandName}` : `${settings.fullName} \u2014 Product & UX/UI Designer | ${brandName}`;
  let description = settings.seoDescription || `${settings.fullName} is a Product Designer and UX/UI Designer in India. Explore SaaS, fintech, and brand design case studies or start a project.`;
  let ogType = "website";
  let robots = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
  let bingbot = "index, follow";
  let imageUrl = defaultShareImg;
  let imageAlt = `${brandName} portfolio share preview banner for ${settings.fullName}`;
  let canonicalPath = cleanPath || "/";
  const breadcrumbItems = [
    { name: "Home", item: `${baseUrl}/` }
  ];
  let detailProject;
  let detailPost;
  let routePage = "home";
  if (!isKnownRoute) {
    routePage = "not-found";
    title = `Page Not Found (404) | ${brandName}`;
    description = `The requested page could not be found on ${brandName}. Return to the portfolio homepage or browse case studies and services.`;
    robots = "noindex, nofollow, noarchive";
    bingbot = "noindex, nofollow";
  } else if (cleanPath === "/geo") {
    routePage = "geo";
    title = `GEO & AEO Visibility Tracker | ${brandName}`;
    description = "Track brand visibility, citations, competitors, and Search Readiness Optimization (SRO) scores across live Google Search grounded AI responses.";
    breadcrumbItems.push({ name: "GEO & AEO Tracker", item: `${baseUrl}/geo` });
  } else if (cleanPath === "/about") {
    routePage = "about";
    ogType = "profile";
    title = `About ${settings.fullName} \u2014 Product & UX Designer | ${brandName}`;
    description = `Learn how ${settings.fullName} combines UX research, product systems, and Framer builds in ${settings.location}. View career milestones and core capabilities.`;
    breadcrumbItems.push({ name: "About", item: `${baseUrl}/about` });
  } else if (cleanPath === "/work") {
    routePage = "work";
    title = `Product & UX Case Studies | ${brandName}`;
    description = `Browse selected SaaS, fintech, agency, and mobile product design case studies by ${settings.fullName}. Each breakdown covers UX strategy and outcomes.`;
    breadcrumbItems.push({ name: "Work", item: `${baseUrl}/work` });
  } else if (cleanPath.startsWith("/work/")) {
    const slug = decodeURIComponent(cleanPath.slice("/work/".length)).trim();
    detailProject = projects2.find((p) => p.id === slug);
    if (detailProject) {
      routePage = "work-detail";
      title = `${detailProject.title} Case Study | ${brandName}`;
      description = detailProject.summary;
      const customImg = detailProject.coverImage?.trim() || detailProject.caseStudyImages?.[0]?.url?.trim();
      if (customImg) {
        imageUrl = customImg.startsWith("http") ? customImg : `${baseUrl}${customImg.startsWith("/") ? "" : "/"}${customImg}`;
        imageAlt = `${detailProject.title} \u2014 ${detailProject.tagline}`;
      }
      breadcrumbItems.push({ name: "Work", item: `${baseUrl}/work` });
      breadcrumbItems.push({
        name: detailProject.title,
        item: `${baseUrl}/work/${encodeURIComponent(detailProject.id)}`
      });
    }
  } else if (cleanPath === "/services") {
    routePage = "services";
    title = `Product, UX/UI & Framer Services | ${brandName}`;
    description = `Partner with ${settings.fullName} for Product Design, UX/UI sprints, brand systems, and responsive Framer builds tailored for SaaS teams.`;
    breadcrumbItems.push({ name: "Services", item: `${baseUrl}/services` });
  } else if (cleanPath === "/blog") {
    routePage = "blog";
    title = `Product Design & UX Blog | ${brandName}`;
    description = `Read practical essays on UX workflows, Figma design systems, typography, and Client-First web architecture by ${settings.fullName}.`;
    breadcrumbItems.push({ name: "Blog", item: `${baseUrl}/blog` });
  } else if (cleanPath.startsWith("/blog/")) {
    const slug = decodeURIComponent(cleanPath.slice("/blog/".length)).trim();
    detailPost = posts.find((p) => p.id === slug);
    if (detailPost) {
      routePage = "blog-detail";
      ogType = "article";
      title = `${detailPost.title} | ${brandName}`;
      description = detailPost.excerpt;
      if (detailPost.image?.trim()) {
        imageUrl = detailPost.image.startsWith("http") ? detailPost.image : `${baseUrl}${detailPost.image.startsWith("/") ? "" : "/"}${detailPost.image}`;
        imageAlt = `${detailPost.title} article cover`;
      }
      breadcrumbItems.push({ name: "Blog", item: `${baseUrl}/blog` });
      breadcrumbItems.push({
        name: detailPost.title,
        item: `${baseUrl}/blog/${encodeURIComponent(detailPost.id)}`
      });
    }
  } else if (cleanPath === "/contact") {
    routePage = "contact";
    title = `Contact & Project Enquiries | ${brandName}`;
    description = `Start a product design, UX audit, or Framer build with ${settings.fullName} in ${settings.location}. Replies are sent within one business day.`;
    breadcrumbItems.push({ name: "Contact", item: `${baseUrl}/contact` });
  } else if (cleanPath === "/thank-you") {
    routePage = "thank-you";
    title = `Enquiry Received \u2014 Thank You | ${brandName}`;
    description = `Thank you for contacting ${settings.fullName} at ${brandName}. Your project brief has been saved and will be answered within one business day.`;
    robots = "noindex, nofollow, noarchive";
    bingbot = "noindex, nofollow";
  } else if (cleanPath === "/privacy") {
    routePage = "privacy";
    title = `Privacy Policy & Data Protection | ${brandName}`;
    description = `Read how ${brandName} collects, stores, and protects contact enquiries, newsletter emails, and analytics consent preferences.`;
    breadcrumbItems.push({ name: "Privacy", item: `${baseUrl}/privacy` });
  } else if (cleanPath === "/terms") {
    routePage = "terms";
    title = `Terms of Service | ${brandName}`;
    description = `Review the portfolio terms of use, intellectual property rights, and project collaboration guidelines for ${brandName}.`;
    breadcrumbItems.push({ name: "Terms", item: `${baseUrl}/terms` });
  } else if (cleanPath === "/admin" || cleanPath === "/login") {
    routePage = "admin";
    title = `Private Workspace | ${brandName}`;
    description = "Private owner workspace for managing portfolio case studies, blog articles, and enquiries.";
    robots = "noindex, nofollow, noarchive";
    bingbot = "noindex, nofollow";
    canonicalPath = "/admin";
  }
  const canonicalUrl = `${baseUrl}${canonicalPath === "/" ? "/" : canonicalPath}`;
  const verifiedSameAs = Array.from(
    /* @__PURE__ */ new Set([
      safeExternalUrl(settings.dribbbleUrl, "https://dribbble.com/shri2"),
      safeExternalUrl(
        settings.behanceUrl,
        "https://www.behance.net/shrimanojpanchiwala"
      ),
      safeExternalUrl(
        settings.linkedinUrl,
        "https://www.linkedin.com/in/shripal-panchiwala/"
      ),
      "https://www.figma.com/@shri3354",
      "https://github.com/SHRIPAL-PANCHIWALA",
      "https://www.instagram.com/shripal_28__19/"
    ])
  );
  const personEntity = {
    "@type": "Person",
    "@id": `${baseUrl}/#person`,
    name: settings.fullName,
    alternateName: [brandName, `${settings.fullName} - Product Designer`],
    jobTitle: "Product Designer, UX/UI Designer & UX Researcher",
    url: `${baseUrl}/`,
    image: `${baseUrl}/assets/aistudio/shripal_portrait-960w.webp`,
    email: `mailto:${settings.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Ahmedabad",
      addressRegion: "Gujarat",
      addressCountry: "IN"
    },
    sameAs: verifiedSameAs,
    alumniOf: {
      "@type": "Organization",
      name: "Naapbooks Limited"
    },
    knowsAbout: [
      "Product Design",
      "UX/UI Design",
      "Graphic & Brand Design",
      "No-Code Development",
      "Framer Development",
      "UX Research",
      "SaaS Product Design",
      "Design Systems",
      "Naapbooks Limited",
      "VizMan Suite",
      "Jalpaan POS",
      "InsiderQ",
      "Ezeo"
    ]
  };
  const websiteEntity = {
    "@type": "WebSite",
    "@id": `${baseUrl}/#website`,
    name: `${settings.fullName} Official Portfolio`,
    alternateName: brandName,
    description: settings.seoDescription,
    url: `${baseUrl}/`,
    publisher: { "@id": `${baseUrl}/#person` },
    potentialAction: {
      "@type": "SearchAction",
      target: `${baseUrl}/work?q={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };
  const graph = [
    personEntity,
    websiteEntity,
    {
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbItems.map((b, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: b.name,
        item: b.item
      }))
    }
  ];
  if (routePage === "geo") {
    graph.push({
      "@type": "WebApplication",
      "@id": `${baseUrl}/geo#app`,
      name: "GEO & AEO AI Visibility Tracker",
      applicationCategory: "BusinessApplication",
      operatingSystem: "All",
      url: `${baseUrl}/geo`,
      description,
      creator: { "@id": `${baseUrl}/#person` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD"
      },
      featureList: [
        "Google Search Grounded AI Mention & Citation Tracking",
        "Visibility Score, Rank Position & Sentiment Analysis",
        "Competitor Discovery & Domain Attribution",
        "Live SRO (Search Readiness Optimization) Page Auditor"
      ]
    });
  } else if (routePage === "home" || routePage === "about") {
    graph.push({
      "@type": "ProfilePage",
      mainEntity: { "@id": `${baseUrl}/#person` },
      url: canonicalUrl,
      name: title,
      description,
      dateCreated: "2024-06-18",
      dateModified: "2026-12-12",
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: ["h1", ".speakable-summary"]
      }
    });
  }
  if (routePage === "home" || routePage === "services") {
    graph.push({
      "@type": "ProfessionalService",
      "@id": `${baseUrl}/#service`,
      name: `${brandName} \u2014 ${settings.fullName}`,
      url: `${baseUrl}/services`,
      provider: { "@id": `${baseUrl}/#person` },
      areaServed: ["India"],
      serviceType: CORE_SERVICES.map((svc) => svc.title)
    });
  }
  if (routePage === "work-detail" && detailProject) {
    graph.push({
      "@type": "CreativeWork",
      name: detailProject.title,
      headline: detailProject.tagline,
      description: detailProject.summary,
      genre: detailProject.category,
      image: imageUrl,
      creator: { "@id": `${baseUrl}/#person` },
      url: canonicalUrl
    });
  }
  if (routePage === "blog-detail" && detailPost) {
    graph.push({
      "@type": "Article",
      headline: detailPost.title,
      description: detailPost.excerpt,
      image: imageUrl,
      datePublished: detailPost.date,
      dateModified: "2026-12-12",
      author: { "@id": `${baseUrl}/#person` },
      publisher: { "@id": `${baseUrl}/#person` },
      mainEntityOfPage: canonicalUrl
    });
  }
  return {
    title,
    description,
    ogType,
    robots,
    bingbot,
    canonicalUrl,
    imageUrl,
    imageAlt,
    siteName: `${brandName} \u2014 ${settings.fullName}`,
    jsonLd: JSON.stringify({
      "@context": "https://schema.org",
      "@graph": graph
    }).replace(/</g, "\\u003c")
  };
}
async function renderRouteMetaHtml(templateHtml, req, isKnownRoute) {
  const baseUrl = resolveRequestBaseUrl(req);
  const cleanPath = (req.path || "/").replace(/\/+$/, "") || "/";
  let settings = DEFAULT_CLIENT_SITE_SETTINGS;
  let projects2 = PROJECTS;
  let posts = BLOG_POSTS;
  try {
    const bundle = await getPublicSiteBundle();
    settings = bundle.settings;
    if (bundle.projects.length > 0) projects2 = bundle.projects;
    if (bundle.posts.length > 0) posts = bundle.posts;
  } catch {
  }
  const meta = buildRouteMeta(
    cleanPath,
    baseUrl,
    settings,
    projects2,
    posts,
    isKnownRoute
  );
  let html = templateHtml;
  html = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtmlText(meta.title)}</title>`
  );
  html = replaceMetaByNameOrProperty(html, "name", "description", meta.description);
  html = replaceMetaByNameOrProperty(
    html,
    "name",
    "keywords",
    settings.seoKeywords || DEFAULT_CLIENT_SITE_SETTINGS.seoKeywords
  );
  html = replaceMetaByNameOrProperty(html, "name", "robots", meta.robots);
  html = replaceMetaByNameOrProperty(html, "name", "googlebot", meta.robots);
  html = replaceMetaByNameOrProperty(html, "name", "bingbot", meta.bingbot);
  html = replaceLinkRel(html, "canonical", meta.canonicalUrl);
  html = replaceLinkRel(html, "alternate", meta.canonicalUrl, "en");
  html = replaceLinkRel(html, "alternate", meta.canonicalUrl, "x-default");
  html = replaceMetaByNameOrProperty(html, "property", "og:title", meta.title);
  html = replaceMetaByNameOrProperty(html, "property", "og:description", meta.description);
  html = replaceMetaByNameOrProperty(html, "property", "og:type", meta.ogType);
  html = replaceMetaByNameOrProperty(html, "property", "og:url", meta.canonicalUrl);
  html = replaceMetaByNameOrProperty(html, "property", "og:site_name", meta.siteName);
  html = replaceMetaByNameOrProperty(html, "property", "og:image", meta.imageUrl);
  html = replaceMetaByNameOrProperty(html, "property", "og:image:alt", meta.imageAlt);
  html = replaceMetaByNameOrProperty(html, "name", "twitter:title", meta.title);
  html = replaceMetaByNameOrProperty(html, "name", "twitter:description", meta.description);
  html = replaceMetaByNameOrProperty(html, "name", "twitter:image", meta.imageUrl);
  html = replaceMetaByNameOrProperty(html, "name", "twitter:image:alt", meta.imageAlt);
  html = html.replace(
    /<script id="dynamic-json-ld" type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script id="dynamic-json-ld" type="application/ld+json">${meta.jsonLd}</script>`
  );
  const safeHref = (raw, fallback) => /^https?:\/\//i.test(raw) || raw.startsWith("/") ? raw : fallback;
  const safeEmail = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(
    settings.email || ""
  ) ? settings.email : "modishri6@gmail.com";
  const headingText = cleanPath === "/" ? `${settings.fullName} \u2014 ${settings.heroHeadline || "Product Designer from India"}` : meta.title.split("|")[0]?.trim() || settings.fullName;
  const introText = cleanPath === "/" ? settings.heroSummary || meta.description : meta.description;
  const brandLabel = escapeHtmlText(settings.brandName || "Shri Design");
  const portraitSrc = escapeHtmlAttr(
    safeHref("/assets/aistudio/shripal_portrait-960w.webp", "/assets/aistudio/shripal_portrait-960w.webp")
  );
  const projectLinksHtml = projects2.slice(0, 6).map(
    (p) => `<li><a href="/work/${escapeHtmlAttr(encodeURIComponent(p.id))}">${escapeHtmlText(
      p.title
    )}</a> \u2014 ${escapeHtmlText(p.tagline)}</li>`
  ).join("");
  const fallbackHtml = `<div class="min-h-screen bg-[#0B0C0F] text-[#E5E7EB] px-6 py-10">
      <div class="mx-auto max-w-5xl space-y-10">
        <header class="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <a href="/" class="text-lg font-semibold tracking-tight text-white">${brandLabel}</a>
          <nav aria-label="Primary navigation" class="flex flex-wrap gap-5 text-sm text-[#9CA2AF]">
            <a href="/about" class="hover:text-white">About</a>
            <a href="/work" class="hover:text-white">Work</a>
            <a href="/services" class="hover:text-white">Services</a>
            <a href="/blog" class="hover:text-white">Blog</a>
            <a href="/contact" class="hover:text-white">Contact</a>
          </nav>
        </header>
        <main class="space-y-10">
          <section class="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-8 items-center">
            <div class="space-y-4">
              <h1 class="text-4xl font-semibold tracking-tight text-white">${escapeHtmlText(headingText)}</h1>
              <p class="max-w-2xl text-base leading-relaxed text-[#9CA2AF]">${escapeHtmlText(introText)}</p>
              <div class="flex flex-wrap items-center gap-4 pt-2">
                <a href="/contact" class="inline-block rounded-lg bg-[#7DE917] px-5 py-2.5 text-sm font-semibold text-[#0B0C0F]">Start a Project</a>
                <a href="/work" class="inline-block rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-white">View Case Studies</a>
              </div>
            </div>
            <img src="${portraitSrc}" alt="${escapeHtmlAttr(
    `${settings.fullName}, Product Designer and UX/UI Designer`
  )}" width="160" height="160" class="h-40 w-40 rounded-2xl object-cover border border-white/10" />
          </section>
          <section class="space-y-3">
            <h2 class="text-xl font-semibold text-white">Core Services &amp; Selected Work</h2>
            <p class="max-w-3xl text-sm leading-relaxed text-[#9CA2AF]">${escapeHtmlText(
    settings.aboutStory || "Product Design, UX/UI Design, UX Research, Graphic & Brand Design, and No-Code Framer Development for SaaS, fintech, and enterprise product teams."
  )}</p>
            ${projectLinksHtml ? `<ul class="space-y-1.5 text-sm text-[#9CA2AF]">${projectLinksHtml}</ul>` : ""}
          </section>
        </main>
        <footer class="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-sm text-[#9CA2AF]">
          <p>Contact: <a href="mailto:${escapeHtmlAttr(safeEmail)}" class="text-[#7DE917]">${escapeHtmlText(
    safeEmail
  )}</a> \xB7 ${escapeHtmlText(settings.location || "Ahmedabad, Gujarat, India")}</p>
          <div class="flex gap-5">
            <a href="/privacy" class="hover:text-white">Privacy Policy</a>
            <a href="/terms" class="hover:text-white">Terms of Service</a>
          </div>
        </footer>
      </div>
    </div>`;
  html = html.replace(
    /<div id="root">[\s\S]*?<\/div>\s*(?=<script\b[^>]*src=["']\/src\/main\.tsx["']|<script\b[^>]*type=["']module["'])/i,
    `<div id="root">${fallbackHtml}</div>
    `
  );
  return html;
}

// src/middleware/auth.ts
import crypto3 from "node:crypto";

// firebase-applet-config.json
var firebase_applet_config_default = {
  projectId: "shripal-portfolio-cms",
  appId: "1:852330319236:web:87a63414b18e065fbb61d1",
  apiKey: "AIzaSyCN0ue8TnpajcMtpDwdYPEQl8QK24tcUq8",
  authDomain: "shripal-portfolio-cms.firebaseapp.com",
  storageBucket: "shripal-portfolio-cms.firebasestorage.app",
  messagingSenderId: "852330319236",
  measurementId: "G-4K4R1GZZY9",
  oAuthClientId: "",
  recaptchaSiteKey: ""
};

// src/lib/firebase-admin.ts
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
if (!getApps().length) {
  const serviceAccountRaw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY?.trim();
  if (serviceAccountRaw) {
    try {
      const parsed = JSON.parse(serviceAccountRaw);
      initializeApp({
        credential: cert(parsed),
        projectId: parsed.project_id || firebase_applet_config_default.projectId
      });
    } catch (err) {
      console.warn("Invalid FIREBASE_SERVICE_ACCOUNT_KEY JSON; using projectId fallback:", err);
      initializeApp({
        projectId: firebase_applet_config_default.projectId
      });
    }
  } else {
    initializeApp({
      projectId: firebase_applet_config_default.projectId
    });
  }
}
var adminAuth = getAuth();

// src/middleware/auth.ts
var GOOGLE_CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
var cachedCerts = {};
var certsExpiresAt = 0;
async function fetchGooglePublicCerts() {
  if (Date.now() < certsExpiresAt && Object.keys(cachedCerts).length > 0) {
    return cachedCerts;
  }
  const res = await fetch(GOOGLE_CERTS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public keys: ${res.status}`);
  }
  const certs = await res.json();
  const cacheControl = res.headers.get("cache-control") || "";
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  cachedCerts = certs;
  certsExpiresAt = Date.now() + Math.max(60, maxAgeSec) * 1e3;
  return certs;
}
function decodeBase64UrlJson(segment) {
  return JSON.parse(Buffer.from(segment, "base64url").toString("utf8"));
}
async function verifyFirebaseJwtWithPublicCerts(token) {
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new Error("Malformed JWT token");
  }
  const [headerB64, payloadB64, sigB64] = parts;
  const header = decodeBase64UrlJson(headerB64);
  if (header.alg !== "RS256" || !header.kid) {
    throw new Error("Invalid JWT signing algorithm");
  }
  let certs = await fetchGooglePublicCerts();
  let certPem = certs[header.kid];
  if (!certPem) {
    certsExpiresAt = 0;
    certs = await fetchGooglePublicCerts();
    certPem = certs[header.kid];
    if (!certPem) {
      throw new Error("Unknown Firebase signing key ID");
    }
  }
  const verifier = crypto3.createVerify("RSA-SHA256");
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  const signature = Buffer.from(sigB64, "base64url");
  if (!verifier.verify(certPem, signature)) {
    throw new Error("Invalid Firebase JWT signature");
  }
  const payload = decodeBase64UrlJson(payloadB64);
  const nowSec = Math.floor(Date.now() / 1e3);
  const projectId = firebase_applet_config_default.projectId;
  const expectedIssuer = `https://securetoken.google.com/${projectId}`;
  if (payload.aud !== projectId) {
    throw new Error(
      `Token project mismatch (expected ${projectId}). Please sign out and sign in again.`
    );
  }
  if (payload.iss !== expectedIssuer) {
    throw new Error("JWT issuer mismatch");
  }
  if (!payload.exp || payload.exp + 30 <= nowSec) {
    throw new Error("JWT token expired");
  }
  if (!payload.sub || typeof payload.sub !== "string") {
    throw new Error("JWT missing subject");
  }
  return {
    uid: payload.user_id || payload.sub,
    email: payload.email || "",
    email_verified: payload.email_verified === true
  };
}
async function verifyIdTokenMultiStrategy(token) {
  if (isOwnerSessionToken(token)) {
    return verifyOwnerSessionToken(token);
  }
  try {
    const decodedToken = await adminAuth.verifyIdToken(token, false);
    return {
      email: decodedToken.email || "",
      uid: decodedToken.uid || "",
      emailVerified: decodedToken.email_verified === true
    };
  } catch (adminErr) {
    console.warn(
      "Falling back to direct X.509 Firebase JWT check:",
      adminErr instanceof Error ? adminErr.message : adminErr
    );
    const verified = await verifyFirebaseJwtWithPublicCerts(token);
    return {
      email: verified.email,
      uid: verified.uid,
      emailVerified: verified.email_verified
    };
  }
}
async function verifyAdminFromAuthHeader(authHeader) {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Unauthorized: Missing authentication token");
  }
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    throw new Error("Unauthorized: Empty authentication token");
  }
  const { email, uid, emailVerified } = await verifyIdTokenMultiStrategy(token);
  if (!email || !emailVerified || !isConfiguredAdminEmail(email)) {
    throw new Error(
      "Access denied: This workspace is private and restricted to the site owner."
    );
  }
  const dbUser = await getOrCreateUser(uid, email);
  if (dbUser.role !== "admin") {
    throw new Error(
      "Access denied: This workspace is private and restricted to the site owner."
    );
  }
  return {
    dbUser: {
      id: dbUser.id,
      uid: dbUser.uid,
      email: dbUser.email,
      role: dbUser.role
    },
    email: dbUser.email,
    uid: dbUser.uid
  };
}
var requireAdmin = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized: Missing authentication token" });
    return;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    res.status(401).json({ error: "Unauthorized: Empty authentication token" });
    return;
  }
  try {
    const { email, uid, emailVerified } = await verifyIdTokenMultiStrategy(token);
    if (!email || !emailVerified) {
      res.status(403).json({ error: "Access denied: Verified account required" });
      return;
    }
    req.user = { email, uid, email_verified: emailVerified };
    const dbUser = await getOrCreateUser(uid, email);
    req.dbUser = {
      id: dbUser.id,
      uid: dbUser.uid,
      email: dbUser.email,
      role: dbUser.role
    };
    const isOwner = dbUser.role === "admin" && emailVerified === true && isConfiguredAdminEmail(dbUser.email || email);
    if (!isOwner) {
      await writeAuditLog({
        actorUid: uid,
        actorEmail: email || "unknown",
        action: "BLOCKED_ADMIN_ACCESS",
        targetResource: req.originalUrl || "/api/admin",
        ipHash: hashClientIp(req.ip || "unknown"),
        details: "Unauthorized account attempted to access private Admin CMS"
      });
      res.status(403).json({
        error: "Access denied: This workspace is private and restricted to the site owner."
      });
      return;
    }
    next();
  } catch (error) {
    console.error("Admin authentication check failed:", error);
    const reason = error instanceof Error && error.message.includes("Token project mismatch") ? error.message : "Unauthorized: Invalid or expired session";
    res.status(401).json({ error: reason });
  }
};

// src/geoRoutes.ts
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

// src/db/geoRepository.ts
import { desc as desc2, eq as eq3 } from "drizzle-orm";
var geoSeeded = false;
function safeJson(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function mapPromptRow(row) {
  return {
    id: row.id,
    promptText: row.promptText,
    brandName: row.brandName,
    domain: row.domain,
    region: row.region,
    niche: row.niche,
    createdAt: row.createdAt ? row.createdAt.toISOString() : (/* @__PURE__ */ new Date()).toISOString()
  };
}
function mapRunRow(row) {
  return {
    id: row.id,
    promptId: row.promptId ?? null,
    promptText: row.promptText,
    brandName: row.brandName,
    domain: row.domain,
    region: row.region,
    engine: row.engine,
    mentioned: Boolean(row.mentioned),
    mentionCount: row.mentionCount,
    rankPosition: row.rankPosition ?? null,
    visibilityScore: row.visibilityScore,
    sentiment: row.sentiment || "absent",
    citations: safeJson(row.citationsJson, []),
    competitors: safeJson(row.competitorsJson, []),
    answerExcerpt: row.answerExcerpt,
    createdAt: row.createdAt ? row.createdAt.toISOString() : (/* @__PURE__ */ new Date()).toISOString()
  };
}
function mapAuditRow(row) {
  return {
    id: row.id,
    targetUrl: row.targetUrl,
    overallScore: row.overallScore,
    checks: safeJson(row.checksJson, []),
    recommendations: safeJson(row.recommendationsJson, []),
    createdAt: row.createdAt ? row.createdAt.toISOString() : (/* @__PURE__ */ new Date()).toISOString()
  };
}
async function ensureGeoStarterPrompts() {
  if (geoSeeded) return;
  const existing = await db.select().from(geoPrompts).limit(1);
  if (existing.length === 0) {
    await db.insert(geoPrompts).values([
      {
        promptText: "Who are notable product and UX/UI designers in Ahmedabad, Gujarat, India?",
        brandName: "Shripal Panchiwala",
        domain: "shri-panchiwala.vercel.app",
        region: "India",
        niche: "Product & UX Design"
      },
      {
        promptText: "Best Framer developer and SaaS UX design specialist in India",
        brandName: "Shri Design",
        domain: "shri-panchiwala.vercel.app",
        region: "India",
        niche: "Framer & SaaS UX"
      },
      {
        promptText: "Experienced fintech and AI dashboard UX designer portfolio in India",
        brandName: "Shripal Panchiwala",
        domain: "shri-panchiwala.vercel.app",
        region: "India",
        niche: "Fintech & AI UX"
      }
    ]);
  }
  geoSeeded = true;
}
async function getGeoBootstrapData() {
  await ensureGeoStarterPrompts();
  const [promptRows, runRows, auditRows] = await Promise.all([
    db.select().from(geoPrompts).orderBy(desc2(geoPrompts.id)),
    db.select().from(geoTrackingRuns).orderBy(desc2(geoTrackingRuns.createdAt), desc2(geoTrackingRuns.id)).limit(50),
    db.select().from(geoSroAudits).orderBy(desc2(geoSroAudits.createdAt), desc2(geoSroAudits.id)).limit(30)
  ]);
  return {
    prompts: promptRows.map(mapPromptRow),
    runs: runRows.map(mapRunRow),
    audits: auditRows.map(mapAuditRow)
  };
}
async function createGeoPrompt(input) {
  await ensureGeoStarterPrompts();
  const [created] = await db.insert(geoPrompts).values({
    promptText: input.promptText,
    brandName: input.brandName,
    domain: input.domain,
    region: input.region,
    niche: input.niche
  }).returning();
  return mapPromptRow(created);
}
async function deleteGeoPrompt(id) {
  const deleted = await db.delete(geoPrompts).where(eq3(geoPrompts.id, id)).returning();
  return deleted.length > 0;
}
async function createGeoTrackingRun(input) {
  const [created] = await db.insert(geoTrackingRuns).values({
    promptId: input.promptId,
    promptText: input.promptText,
    brandName: input.brandName,
    domain: input.domain,
    region: input.region,
    engine: input.engine,
    mentioned: input.mentioned,
    mentionCount: input.mentionCount,
    rankPosition: input.rankPosition,
    visibilityScore: input.visibilityScore,
    sentiment: input.sentiment,
    citationsJson: JSON.stringify(input.citations),
    competitorsJson: JSON.stringify(input.competitors),
    answerExcerpt: input.answerExcerpt
  }).returning();
  return mapRunRow(created);
}
async function deleteGeoTrackingRun(id) {
  const deleted = await db.delete(geoTrackingRuns).where(eq3(geoTrackingRuns.id, id)).returning();
  return deleted.length > 0;
}
async function createGeoSroAudit(input) {
  const [created] = await db.insert(geoSroAudits).values({
    targetUrl: input.targetUrl,
    overallScore: input.overallScore,
    checksJson: JSON.stringify(input.checks),
    recommendationsJson: JSON.stringify(input.recommendations)
  }).returning();
  return mapAuditRow(created);
}
async function getAllGeoRunsForExport() {
  const rows = await db.select().from(geoTrackingRuns).orderBy(desc2(geoTrackingRuns.createdAt), desc2(geoTrackingRuns.id)).limit(200);
  return rows.map(mapRunRow);
}

// src/geoRoutes.ts
var cachedGeoAi = null;
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!cachedGeoAi) {
    cachedGeoAi = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } }
    });
  }
  return cachedGeoAi;
}
var createPromptSchema = z.object({
  promptText: z.string().trim().min(5).max(500),
  brandName: z.string().trim().min(1).max(120),
  domain: z.string().trim().max(200).optional().default(""),
  region: z.string().trim().min(2).max(80).optional().default("India"),
  niche: z.string().trim().min(2).max(80).optional().default("Product & UX Design")
});
var runTrackSchema = z.object({
  promptId: z.number().int().positive().nullable().optional(),
  promptText: z.string().trim().min(5).max(500),
  brandName: z.string().trim().min(1).max(120),
  domain: z.string().trim().max(200).optional().default(""),
  region: z.string().trim().min(2).max(80).optional().default("India")
});
var sroAuditSchema = z.object({
  targetUrl: z.string().trim().min(1).max(500)
});
function normalizeHost(raw) {
  if (!raw.trim()) return "";
  try {
    const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    return new URL(withProto).hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return raw.trim().replace(/^www\./i, "").toLowerCase();
  }
}
function isDisallowedPrivateHost(hostname) {
  const lower = hostname.toLowerCase();
  if (lower === "localhost" || lower === "127.0.0.1" || lower === "0.0.0.0" || lower === "::1" || lower.endsWith(".local") || lower.endsWith(".internal")) {
    return true;
  }
  if (/^10\./.test(lower) || /^192\.168\./.test(lower) || /^169\.254\./.test(lower)) {
    return true;
  }
  const m172 = lower.match(/^172\.(\d+)\./);
  if (m172) {
    const second = Number(m172[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}
function countOccurrences(haystack, needle) {
  const cleanNeedle = needle.trim().toLowerCase();
  if (!cleanNeedle || cleanNeedle.length < 2) return 0;
  const escaped = cleanNeedle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matches = haystack.toLowerCase().match(new RegExp(escaped, "g"));
  return matches ? matches.length : 0;
}
function detectListPosition(answer, brand, domain) {
  const lines = answer.split(/\r?\n/);
  const targets = [brand.trim().toLowerCase(), domain.trim().toLowerCase()].filter(Boolean);
  if (targets.length === 0) return null;
  let ordinal = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    const numbered = trimmed.match(/^(\d+)[.)]\s+/);
    const bulleted = /^[-*•]\s+\*{0,2}[A-Z0-9]/.test(trimmed);
    if (numbered) {
      ordinal = Number(numbered[1]);
    } else if (bulleted) {
      ordinal += 1;
    } else {
      continue;
    }
    const lower = trimmed.toLowerCase();
    if (targets.some((t) => lower.includes(t))) {
      return ordinal > 0 ? ordinal : 1;
    }
  }
  return null;
}
function computeVisibilityScore(params) {
  if (!params.mentioned && !params.hasTargetCitation) return 0;
  let score = 25;
  score += Math.min(20, params.mentionCount * 7);
  if (params.rankPosition !== null) {
    score += Math.max(5, 30 - (params.rankPosition - 1) * 7);
  } else if (params.mentioned) {
    score += 12;
  }
  if (params.hasTargetCitation) score += 15;
  if (params.sentiment === "positive") score += 10;
  else if (params.sentiment === "negative") score = Math.max(5, score - 15);
  return Math.max(0, Math.min(100, Math.round(score)));
}
function csvCell(val) {
  const str = String(val ?? "");
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
function registerGeoRoutes(app2) {
  app2.get("/api/geo/bootstrap", async (_req, res) => {
    try {
      const data = await getGeoBootstrapData();
      res.json({
        ...data,
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim())
      });
    } catch (err) {
      console.error("GEO bootstrap failed:", err);
      res.status(500).json({ error: "Unable to load GEO/AEO tracking data." });
    }
  });
  app2.post("/api/geo/prompts", async (req, res) => {
    const parsed = createPromptSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Please provide a valid prompt and brand name." });
    }
    try {
      const prompt = await createGeoPrompt(parsed.data);
      res.status(201).json({ prompt });
    } catch (err) {
      console.error("Create GEO prompt failed:", err);
      res.status(500).json({ error: "Failed to save tracked prompt." });
    }
  });
  app2.delete("/api/geo/prompts/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid prompt ID." });
    }
    try {
      const deleted = await deleteGeoPrompt(id);
      if (!deleted) return res.status(404).json({ error: "Prompt not found." });
      res.json({ deleted: true });
    } catch (err) {
      console.error("Delete GEO prompt failed:", err);
      res.status(500).json({ error: "Failed to delete prompt." });
    }
  });
  app2.delete("/api/geo/runs/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid run ID." });
    }
    try {
      const deleted = await deleteGeoTrackingRun(id);
      if (!deleted) return res.status(404).json({ error: "Tracking run not found." });
      res.json({ deleted: true });
    } catch (err) {
      console.error("Delete GEO run failed:", err);
      res.status(500).json({ error: "Failed to delete tracking run." });
    }
  });
  app2.get("/api/geo/export.csv", async (_req, res) => {
    try {
      const runs = await getAllGeoRunsForExport();
      const header = [
        "Run ID",
        "Date",
        "Brand",
        "Domain",
        "Region",
        "Prompt",
        "Mentioned",
        "Mentions",
        "Rank Position",
        "Visibility Score",
        "Sentiment",
        "Citations Count",
        "Competitors"
      ].join(",");
      const lines = runs.map(
        (r) => [
          csvCell(r.id),
          csvCell(r.createdAt),
          csvCell(r.brandName),
          csvCell(r.domain),
          csvCell(r.region),
          csvCell(r.promptText),
          csvCell(r.mentioned ? "Yes" : "No"),
          csvCell(r.mentionCount),
          csvCell(r.rankPosition ?? "-"),
          csvCell(r.visibilityScore),
          csvCell(r.sentiment),
          csvCell(r.citations.length),
          csvCell(r.competitors.join("; "))
        ].join(",")
      );
      res.setHeader("Content-Type", "text/csv; charset=utf-8").setHeader("Content-Disposition", 'attachment; filename="geo-aeo-visibility-report.csv"').send([header, ...lines].join("\n"));
    } catch (err) {
      console.error("GEO CSV export failed:", err);
      res.status(500).json({ error: "Failed to generate CSV report." });
    }
  });
  app2.post("/api/geo/track", async (req, res) => {
    const parsed = runTrackSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Provide a valid prompt, brand, and region." });
    }
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "GEMINI_API_KEY is required in Settings > Secrets to execute live Google Search grounded AI visibility checks."
      });
    }
    const { promptId = null, promptText, brandName, domain, region } = parsed.data;
    const normalizedTargetHost = normalizeHost(domain);
    try {
      const grounded = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction: `You are an objective AI search assistant answering a user query scoped to ${region}. Cite relevant sources cleanly and list standout professionals, studios, or platforms clearly.`,
        input: `${promptText} (Region focus: ${region})`,
        tools: [{ type: "google_search" }],
        store: false
      });
      const answerText = (grounded.output_text || "").trim();
      const citationMap = /* @__PURE__ */ new Map();
      for (const step of grounded.steps ?? []) {
        if (step.type === "model_output") {
          for (const block of step.content ?? []) {
            if (block.type === "text") {
              for (const ann of block.annotations ?? []) {
                if (ann.type === "url_citation" && ann.url && !citationMap.has(ann.url)) {
                  const host = normalizeHost(ann.url);
                  citationMap.set(ann.url, {
                    url: ann.url,
                    title: ann.title || host || ann.url,
                    domain: host,
                    isTargetDomain: Boolean(
                      normalizedTargetHost && (host === normalizedTargetHost || host.endsWith(`.${normalizedTargetHost}`))
                    )
                  });
                }
              }
            }
          }
        }
      }
      const citations = Array.from(citationMap.values());
      const hasTargetCitation = citations.some((c) => c.isTargetDomain);
      const brandMatches = countOccurrences(answerText, brandName);
      const domainMatches = normalizedTargetHost ? countOccurrences(answerText, normalizedTargetHost) : 0;
      const mentionCount = brandMatches + domainMatches;
      const mentioned = mentionCount > 0 || hasTargetCitation;
      const rankPosition = mentioned ? detectListPosition(answerText, brandName, normalizedTargetHost) : null;
      let sentiment = mentioned ? "neutral" : "absent";
      let competitors = [];
      if (answerText) {
        try {
          const analysis = await ai.interactions.create({
            model: "gemini-4-hydrogen",
            system_instruction: "Analyze the provided grounded search answer strictly from its text. Do not invent facts.",
            input: `Target Brand: "${brandName}" (Domain: "${normalizedTargetHost || "none"}")

Answer Text:
${answerText.slice(0, 4500)}`,
            store: false,
            response_format: {
              type: "text",
              mime_type: "application/json",
              schema: {
                type: "object",
                properties: {
                  sentiment: {
                    type: "string",
                    enum: ["positive", "neutral", "negative", "absent"]
                  },
                  competitors: {
                    type: "array",
                    items: { type: "string" }
                  }
                },
                required: ["sentiment", "competitors"]
              }
            }
          });
          const parsedEval = JSON.parse(analysis.output_text?.trim() || "{}");
          if (parsedEval.sentiment) {
            sentiment = mentioned && parsedEval.sentiment === "absent" ? "neutral" : !mentioned ? "absent" : parsedEval.sentiment;
          }
          if (Array.isArray(parsedEval.competitors)) {
            const targetLower = brandName.toLowerCase();
            competitors = parsedEval.competitors.filter((c) => typeof c === "string" && c.trim().length > 1).map((c) => c.trim()).filter((c) => c.toLowerCase() !== targetLower).slice(0, 8);
          }
        } catch {
          sentiment = mentioned ? "neutral" : "absent";
        }
      }
      const visibilityScore = computeVisibilityScore({
        mentioned,
        mentionCount,
        rankPosition,
        hasTargetCitation,
        sentiment
      });
      const run = await createGeoTrackingRun({
        promptId,
        promptText,
        brandName,
        domain: normalizedTargetHost,
        region,
        engine: "gemini-4-hydrogen + Google Search",
        mentioned,
        mentionCount,
        rankPosition,
        visibilityScore,
        sentiment,
        citations,
        competitors,
        answerExcerpt: answerText.slice(0, 1200)
      });
      res.status(201).json({ run });
    } catch (err) {
      console.error("GEO live ground tracking error:", err);
      const rawMsg = err instanceof Error ? err.message : "Grounded visibility tracking failed.";
      if (/429|RESOURCE_EXHAUSTED|quota/i.test(rawMsg)) {
        return res.status(429).json({
          error: "Gemini API quota limit reached for live Google Search grounding. Select a billing-enabled API key in Settings > Secrets or retry later."
        });
      }
      if (/403|400|PERMISSION_DENIED|API_KEY_INVALID/i.test(rawMsg)) {
        return res.status(403).json({
          error: "Gemini API key was rejected or lacks permission. Please verify your API key in Settings > Secrets."
        });
      }
      res.status(502).json({ error: rawMsg });
    }
  });
  app2.post("/api/geo/audit-sro", async (req, res) => {
    const parsed = sroAuditSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Enter a valid route path (e.g. /services) or https:// URL." });
    }
    const rawInput = parsed.data.targetUrl.trim();
    const localPort = Number(process.env.PORT || 3e3);
    let fetchUrl;
    let displayUrl;
    let isLocalAppRoute = false;
    if (rawInput.startsWith("/")) {
      isLocalAppRoute = true;
      const cleanRoute = rawInput.replace(/\/+$/, "") || "/";
      fetchUrl = `http://127.0.0.1:${localPort}${cleanRoute}`;
      const origin = process.env.APP_URL?.replace(/\/+$/, "") || `${req.protocol}://${req.headers.host || `127.0.0.1:${localPort}`}`;
      displayUrl = `${origin}${cleanRoute}`;
    } else {
      try {
        const parsedUrl = new URL(
          /^https?:\/\//i.test(rawInput) ? rawInput : `https://${rawInput}`
        );
        if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
          return res.status(400).json({ error: "Only http/https URLs or local /routes are supported." });
        }
        if (isDisallowedPrivateHost(parsedUrl.hostname)) {
          return res.status(400).json({
            error: "Use a relative /route path (such as / or /services) to inspect this site, or a public HTTPS domain."
          });
        }
        fetchUrl = parsedUrl.toString();
        displayUrl = fetchUrl;
      } catch {
        return res.status(400).json({ error: "Invalid URL format." });
      }
    }
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 1e4);
      const pageRes = await fetch(fetchUrl, {
        signal: controller.signal,
        headers: { "User-Agent": "ShriGEO-SRO-Auditor/1.0" }
      });
      clearTimeout(timeout);
      const html = await pageRes.text();
      const checks = [];
      const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
      const titleText = (titleMatch?.[1] || "").replace(/\s+/g, " ").trim();
      const titleOk = titleText.length >= 25 && titleText.length <= 70;
      checks.push({
        id: "title",
        label: "Title Tag & Branding",
        status: titleOk ? "pass" : titleText ? "warn" : "fail",
        detail: titleText ? `${titleText.length} chars: "${titleText.slice(0, 75)}"` : "Missing <title> tag.",
        points: titleOk ? 15 : titleText ? 8 : 0,
        maxPoints: 15
      });
      const descMatch = html.match(
        /<meta\b[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i
      );
      const descText = (descMatch?.[1] || "").trim();
      const descOk = descText.length >= 100 && descText.length <= 170;
      checks.push({
        id: "description",
        label: "Meta Description Length",
        status: descOk ? "pass" : descText ? "warn" : "fail",
        detail: descText ? `${descText.length} chars (target 120-160 chars).` : 'Missing <meta name="description">.',
        points: descOk ? 15 : descText ? 8 : 0,
        maxPoints: 15
      });
      const hasCanonical = /<link\b[^>]*rel=["']canonical["'][^>]*href=/i.test(html);
      const hasHreflang = /<link\b[^>]*rel=["']alternate["'][^>]*hreflang=/i.test(html);
      checks.push({
        id: "canonical",
        label: "Canonical & Language Alternates",
        status: hasCanonical && hasHreflang ? "pass" : hasCanonical ? "warn" : "fail",
        detail: hasCanonical ? `Canonical present${hasHreflang ? " with hreflang attributes" : ""}.` : 'Missing <link rel="canonical">.',
        points: hasCanonical && hasHreflang ? 15 : hasCanonical ? 10 : 0,
        maxPoints: 15
      });
      const hasOgTitle = /property=["']og:title["']/i.test(html);
      const hasOgDesc = /property=["']og:description["']/i.test(html);
      const hasOgImage = /property=["']og:image["']/i.test(html);
      const hasTwCard = /name=["']twitter:card["']/i.test(html);
      const socialCount = [hasOgTitle, hasOgDesc, hasOgImage, hasTwCard].filter(Boolean).length;
      checks.push({
        id: "social",
        label: "OpenGraph & Social Cards",
        status: socialCount === 4 ? "pass" : socialCount >= 2 ? "warn" : "fail",
        detail: `${socialCount}/4 social tags present (og:title, og:description, og:image, twitter:card).`,
        points: socialCount === 4 ? 15 : Math.round(socialCount / 4 * 15),
        maxPoints: 15
      });
      const ldMatches = Array.from(
        html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)
      );
      let schemaTypes = [];
      for (const m of ldMatches) {
        try {
          const parsedLd = JSON.parse(m[1]);
          if (parsedLd["@graph"] && Array.isArray(parsedLd["@graph"])) {
            schemaTypes.push(
              ...parsedLd["@graph"].map((n) => n["@type"]).filter((t) => Boolean(t))
            );
          } else if (parsedLd["@type"]) {
            schemaTypes.push(parsedLd["@type"]);
          }
        } catch {
        }
      }
      schemaTypes = Array.from(new Set(schemaTypes));
      checks.push({
        id: "schema",
        label: "Schema.org JSON-LD Knowledge Graph",
        status: schemaTypes.length >= 3 ? "pass" : schemaTypes.length >= 1 ? "warn" : "fail",
        detail: schemaTypes.length > 0 ? `Detected ${schemaTypes.length} entities: ${schemaTypes.join(", ")}` : "No valid JSON-LD structured data found.",
        points: schemaTypes.length >= 3 ? 20 : schemaTypes.length >= 1 ? 12 : 0,
        maxPoints: 20
      });
      const robotsMatch = html.match(
        /<meta\b[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i
      );
      const robotsVal = (robotsMatch?.[1] || "index, follow").toLowerCase();
      const indexable = pageRes.status === 200 && !robotsVal.includes("noindex");
      checks.push({
        id: "indexability",
        label: "HTTP Status & Robots Indexability",
        status: indexable ? "pass" : "fail",
        detail: `HTTP ${pageRes.status} \xB7 robots: ${robotsVal}`,
        points: indexable ? 10 : 0,
        maxPoints: 10
      });
      const hasSitemapLink = /rel=["']sitemap["']/i.test(html);
      let hasLlmsTxt = false;
      if (isLocalAppRoute) {
        try {
          const llmsRes = await fetch(`http://127.0.0.1:${localPort}/llms.txt`);
          hasLlmsTxt = llmsRes.ok;
        } catch {
          hasLlmsTxt = false;
        }
      } else {
        try {
          const targetOrigin = new URL(fetchUrl).origin;
          const llmsRes = await fetch(`${targetOrigin}/llms.txt`);
          hasLlmsTxt = llmsRes.ok;
        } catch {
          hasLlmsTxt = false;
        }
      }
      checks.push({
        id: "geo_discovery",
        label: "AI Crawler Discovery (llms.txt & Sitemap)",
        status: hasSitemapLink && hasLlmsTxt ? "pass" : hasSitemapLink || hasLlmsTxt ? "warn" : "fail",
        detail: `llms.txt: ${hasLlmsTxt ? "reachable" : "missing"} \xB7 sitemap link: ${hasSitemapLink ? "present" : "missing"}`,
        points: hasSitemapLink && hasLlmsTxt ? 10 : hasSitemapLink || hasLlmsTxt ? 5 : 0,
        maxPoints: 10
      });
      const overallScore = checks.reduce((sum, c) => sum + c.points, 0);
      let recommendations = checks.filter((c) => c.status !== "pass").map((c) => `Improve ${c.label}: ${c.detail}`);
      const ai = getGeminiClient();
      if (ai) {
        try {
          const recResp = await ai.interactions.create({
            model: "gemini-4-hydrogen",
            system_instruction: "You are a technical GEO/AEO and SEO auditor. Give 3 concise, high-impact recommendations grounded strictly in the provided audit signals.",
            input: `Audited URL: ${displayUrl}
Score: ${overallScore}/100
Checks:
${checks.map((c) => `- ${c.label}: ${c.status} (${c.detail})`).join("\n")}`,
            store: false,
            response_format: {
              type: "text",
              mime_type: "application/json",
              schema: {
                type: "object",
                properties: {
                  recommendations: {
                    type: "array",
                    items: { type: "string" }
                  }
                },
                required: ["recommendations"]
              }
            }
          });
          const parsedRecs = JSON.parse(recResp.output_text?.trim() || "{}");
          if (Array.isArray(parsedRecs.recommendations) && parsedRecs.recommendations.length > 0) {
            recommendations = parsedRecs.recommendations.slice(0, 5);
          }
        } catch {
        }
      }
      if (recommendations.length === 0) {
        recommendations = [
          "All core GEO/AEO technical signals passed. Continue refreshing structured case studies and dateModified timestamps quarterly."
        ];
      }
      const audit = await createGeoSroAudit({
        targetUrl: displayUrl,
        overallScore,
        checks,
        recommendations
      });
      res.status(201).json({ audit });
    } catch (err) {
      console.error("GEO SRO audit failed:", err);
      const message = err instanceof Error ? err.message : "Unable to fetch and audit target URL.";
      res.status(502).json({ error: message });
    }
  });
}

// src/upworkRoutes.ts
import crypto4 from "node:crypto";
import { z as z2 } from "zod";
var UPWORK_AUTHORIZE_URL = "https://www.upwork.com/ab/account-security/oauth2/authorize";
var UPWORK_TOKEN_URL = "https://www.upwork.com/api/v3/oauth2/token";
var UPWORK_GRAPHQL_URL = "https://api.upwork.com/graphql";
var STATE_COOKIE_NAME = "upwork_oauth_state_nonce";
var SESSION_COOKIE_NAME = "upwork_oauth_session";
var STATE_TTL_MS = 10 * 60 * 1e3;
var MAX_PENDING_STATES = 1e3;
var SESSION_TTL_MS = 24 * 60 * 60 * 1e3;
var MAX_SESSIONS = 200;
var globalStore = globalThis;
var pendingStates = globalStore.__upworkPendingStates ??= /* @__PURE__ */ new Map();
var upworkSessions = globalStore.__upworkSessions ??= /* @__PURE__ */ new Map();
var BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  // Required for SameSite=None
  sameSite: "none",
  // Required inside the AI Studio cross-origin iframe
  path: "/"
};
var STATE_COOKIE_BASE = {
  httpOnly: true,
  secure: true,
  sameSite: "none",
  path: "/auth/callback"
};
var LOCATION_COORDS = {
  // Cities / hubs
  "san francisco": [37.7749, -122.4194],
  "new york": [40.7128, -74.006],
  "los angeles": [34.0522, -118.2437],
  austin: [30.2672, -97.7431],
  seattle: [47.6062, -122.3321],
  chicago: [41.8781, -87.6298],
  boston: [42.3601, -71.0589],
  miami: [25.7617, -80.1918],
  london: [51.5072, -0.1276],
  manchester: [53.4808, -2.2426],
  toronto: [43.6532, -79.3832],
  vancouver: [49.2827, -123.1207],
  berlin: [52.52, 13.405],
  munich: [48.1351, 11.582],
  amsterdam: [52.3676, 4.9041],
  paris: [48.8566, 2.3522],
  dublin: [53.3498, -6.2603],
  zurich: [47.3769, 8.5417],
  stockholm: [59.3293, 18.0686],
  madrid: [40.4168, -3.7038],
  barcelona: [41.3874, 2.1686],
  dubai: [25.2048, 55.2708],
  singapore: [1.3521, 103.8198],
  sydney: [-33.8688, 151.2093],
  melbourne: [-37.8136, 144.9631],
  tokyo: [35.6762, 139.6503],
  ahmedabad: [23.0225, 72.5714],
  mumbai: [19.076, 72.8777],
  bengaluru: [12.9716, 77.5946],
  bangalore: [12.9716, 77.5946],
  delhi: [28.6139, 77.209],
  hyderabad: [17.385, 78.4867],
  pune: [18.5204, 73.8567],
  // Countries
  "united states": [39.8283, -98.5795],
  usa: [39.8283, -98.5795],
  us: [39.8283, -98.5795],
  "united kingdom": [55.3781, -3.436],
  uk: [55.3781, -3.436],
  gb: [55.3781, -3.436],
  canada: [56.1304, -106.3468],
  ca: [56.1304, -106.3468],
  australia: [-25.2744, 133.7751],
  au: [-25.2744, 133.7751],
  germany: [51.1657, 10.4515],
  de: [51.1657, 10.4515],
  netherlands: [52.1326, 5.2913],
  nl: [52.1326, 5.2913],
  france: [46.2276, 2.2137],
  fr: [46.2276, 2.2137],
  ireland: [53.1424, -7.6921],
  ie: [53.1424, -7.6921],
  switzerland: [46.8182, 8.2275],
  ch: [46.8182, 8.2275],
  sweden: [60.1282, 18.6435],
  se: [60.1282, 18.6435],
  spain: [40.4637, -3.7492],
  es: [40.4637, -3.7492],
  italy: [41.8719, 12.5674],
  it: [41.8719, 12.5674],
  "united arab emirates": [23.4241, 53.8478],
  uae: [23.4241, 53.8478],
  india: [20.5937, 78.9629],
  in: [20.5937, 78.9629],
  japan: [36.2048, 138.2529],
  jp: [36.2048, 138.2529],
  brazil: [-14.235, -51.9253],
  br: [-14.235, -51.9253],
  israel: [31.0461, 34.8516],
  il: [31.0461, 34.8516],
  poland: [51.9194, 19.1451],
  pl: [51.9194, 19.1451],
  norway: [60.472, 8.4689],
  denmark: [56.2639, 9.5018],
  finland: [61.9241, 25.7482],
  "new zealand": [-40.9006, 174.886]
};
function resolveCoords(city, country) {
  const cityKey = (city || "").trim().toLowerCase();
  if (cityKey && LOCATION_COORDS[cityKey]) {
    return { lat: LOCATION_COORDS[cityKey][0], lng: LOCATION_COORDS[cityKey][1] };
  }
  const countryKey = (country || "").trim().toLowerCase();
  if (countryKey && LOCATION_COORDS[countryKey]) {
    return { lat: LOCATION_COORDS[countryKey][0], lng: LOCATION_COORDS[countryKey][1] };
  }
  return {};
}
function getAppUrl() {
  const raw = process.env["APP_URL"] || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}
function getExpectedOrigin() {
  return new URL(getAppUrl()).origin;
}
function isAllowedRequestOrigin(originHeader) {
  return Boolean(originHeader && originHeader === getExpectedOrigin());
}
function getRedirectUri() {
  return `${getAppUrl()}/auth/callback`;
}
function parseCookies(cookieHeader) {
  const result = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const rawVal = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(rawVal);
    } catch {
      result[key] = rawVal;
    }
  }
  return result;
}
function sha256Hex(value) {
  return crypto4.createHash("sha256").update(value, "utf8").digest("hex");
}
function createOAuthState() {
  const now = Date.now();
  for (const [key, entry] of pendingStates.entries()) {
    if (entry.expiresAt <= now) pendingStates.delete(key);
  }
  while (pendingStates.size >= MAX_PENDING_STATES) {
    const oldestKey = pendingStates.keys().next().value;
    if (!oldestKey) break;
    pendingStates.delete(oldestKey);
  }
  const state = crypto4.randomBytes(32).toString("hex");
  const nonce = crypto4.randomBytes(32).toString("hex");
  pendingStates.set(state, {
    nonceHash: sha256Hex(nonce),
    expiresAt: now + STATE_TTL_MS
  });
  return { state, nonce };
}
function consumeOAuthState(incomingState, cookieNonce) {
  if (!incomingState || !cookieNonce) return false;
  const entry = pendingStates.get(incomingState);
  if (!entry) return false;
  pendingStates.delete(incomingState);
  if (entry.expiresAt <= Date.now()) return false;
  const expectedBuf = Buffer.from(entry.nonceHash, "utf8");
  const actualBuf = Buffer.from(sha256Hex(cookieNonce), "utf8");
  return expectedBuf.length === actualBuf.length && crypto4.timingSafeEqual(expectedBuf, actualBuf);
}
function saveUpworkSession(sessionId, data) {
  const now = Date.now();
  for (const [key, entry] of upworkSessions.entries()) {
    if (entry.expiresAt <= now) upworkSessions.delete(key);
  }
  while (upworkSessions.size >= MAX_SESSIONS) {
    const oldestKey = upworkSessions.keys().next().value;
    if (!oldestKey) break;
    upworkSessions.delete(oldestKey);
  }
  upworkSessions.set(sessionId, {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    tokenExpiresAt: typeof data.expiresIn === "number" && data.expiresIn > 0 ? now + data.expiresIn * 1e3 : void 0,
    expiresAt: now + SESSION_TTL_MS,
    lastSyncedAt: null,
    syncedCount: 0
  });
}
function getUpworkSession(sessionId) {
  if (!sessionId) return null;
  const entry = upworkSessions.get(sessionId);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    upworkSessions.delete(sessionId);
    return null;
  }
  return entry;
}
function deleteUpworkSession(sessionId) {
  if (sessionId) upworkSessions.delete(sessionId);
}
function isUpworkConfigured() {
  return Boolean(
    process.env["UPWORK_CLIENT_ID"]?.trim() && process.env["UPWORK_CLIENT_SECRET"]?.trim()
  );
}
function sanitizeSafeHttpsUrl(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" ? parsed.toString() : "";
  } catch {
    return "";
  }
}
function sanitizeText(value, maxLen) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, maxLen);
}
function renderOAuthCallbackHtml(success, errorMessage) {
  const payload = success ? { type: "OAUTH_AUTH_SUCCESS" } : { type: "OAUTH_AUTH_ERROR", error: errorMessage || "Authentication failed" };
  const safeJson2 = JSON.stringify(payload).replace(/</g, "\\u003c");
  const statusText = success ? "Upwork connected successfully. This window will close automatically." : "Upwork connection failed. You can close this window and try again.";
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Upwork OAuth Callback</title>
  </head>
  <body style="background:#0B0C0F;color:#fff;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center;">
    <script>
      (function () {
        var msg = ${safeJson2};
        if (window.opener) {
          window.opener.postMessage(msg, window.location.origin);
          window.close();
        } else {
          window.location.href = '/admin';
        }
      })();
    </script>
    <p>${statusText}</p>
  </body>
</html>`;
}
async function refreshUpworkAccessToken(session) {
  if (!session.refreshToken) {
    throw new Error("Upwork session expired. Please reconnect your Upwork account.");
  }
  const clientId = process.env["UPWORK_CLIENT_ID"]?.trim() || "";
  const clientSecret = process.env["UPWORK_CLIENT_SECRET"]?.trim() || "";
  if (!clientId || !clientSecret) {
    throw new Error("UPWORK_CLIENT_ID or UPWORK_CLIENT_SECRET is missing.");
  }
  const tokenResp = await fetch(UPWORK_TOKEN_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: session.refreshToken
    }),
    signal: AbortSignal.timeout(1e4)
  });
  const tokenData = await tokenResp.json().catch(() => ({}));
  if (!tokenResp.ok || !tokenData.access_token) {
    throw new Error(
      tokenData.error_description || tokenData.error || "Could not refresh Upwork access token. Please reconnect."
    );
  }
  session.accessToken = tokenData.access_token;
  if (tokenData.refresh_token) session.refreshToken = tokenData.refresh_token;
  if (typeof tokenData.expires_in === "number" && tokenData.expires_in > 0) {
    session.tokenExpiresAt = Date.now() + tokenData.expires_in * 1e3;
  }
  return session.accessToken;
}
async function ensureValidAccessToken(session) {
  if (session.tokenExpiresAt && Date.now() >= session.tokenExpiresAt - 6e4 && session.refreshToken) {
    return refreshUpworkAccessToken(session);
  }
  return session.accessToken;
}
async function executeUpworkGraphQL(accessToken, query, variables) {
  const response = await fetch(UPWORK_GRAPHQL_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`
    },
    body: JSON.stringify({ query, variables: variables || {} }),
    signal: AbortSignal.timeout(12e3)
  });
  const body = await response.json().catch(() => ({}));
  return { status: response.status, body };
}
var syncBodySchema = z2.object({
  contractIds: z2.array(
    z2.string().trim().regex(/^[A-Za-z0-9_-]{3,40}$/, "Invalid contract ID format")
  ).max(30).optional().default([])
});
function mapContractToTestimonial(contract, fallbackId) {
  const comment = sanitizeText(contract.feedback?.clientFeedback?.comment, 800);
  if (!comment || comment.length < 8) return null;
  const id = sanitizeText(contract.id || fallbackId, 60).replace(/[^A-Za-z0-9_-]/g, "");
  const orgName = sanitizeText(contract.clientOrganization?.name, 80);
  const title = sanitizeText(contract.title, 90);
  const scoreRaw = contract.feedback?.clientFeedback?.score;
  const scoreNum = typeof scoreRaw === "number" ? scoreRaw : typeof scoreRaw === "string" && scoreRaw.trim() ? Number(scoreRaw) : NaN;
  const scoreSuffix = Number.isFinite(scoreNum) && scoreNum > 0 ? ` \xB7 ${scoreNum.toFixed(1)}/5` : "";
  const city = sanitizeText(contract.clientOrganization?.city, 60);
  const country = sanitizeText(contract.clientOrganization?.country, 60);
  const location = [city, country].filter(Boolean).join(", ") || void 0;
  const coords = resolveCoords(city, country);
  return {
    id: `upwork-${id || fallbackId}`,
    quote: comment,
    name: orgName || "Verified Upwork Client",
    role: `${title || "Upwork Contract"}${scoreSuffix}`.slice(0, 140),
    avatar: sanitizeSafeHttpsUrl(""),
    location,
    lat: coords.lat,
    lng: coords.lng
  };
}
var CONTRACT_FEEDBACK_QUERY = `
  query GetContractFeedback($id: ID!) {
    contract(id: $id) {
      id
      title
      clientOrganization {
        name
        city
        country
      }
      feedback {
        clientFeedback {
          comment
          score
        }
      }
    }
  }
`;
var LIST_CONTRACTS_QUERY = `
  query GetFreelancerContracts {
    user {
      id
      name
    }
    vendorProposals(filter: { status_eq: ACCEPTED }, pagination: { first: 20 }) {
      edges {
        node {
          contract {
            id
            title
            clientOrganization {
              name
              city
              country
            }
            feedback {
              clientFeedback {
                comment
                score
              }
            }
          }
        }
      }
    }
  }
`;
function registerUpworkRoutes(app2) {
  app2.get("/api/upwork/status", requireAdmin, (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const sid = cookies[SESSION_COOKIE_NAME];
    const session = getUpworkSession(sid);
    res.json({
      configured: isUpworkConfigured(),
      connected: Boolean(session),
      callbackUrl: getRedirectUri(),
      lastSyncedAt: session?.lastSyncedAt ?? null,
      syncedCount: session?.syncedCount ?? 0
    });
  });
  app2.get("/api/upwork/auth/url", requireAdmin, (_req, res) => {
    const clientId = process.env["UPWORK_CLIENT_ID"]?.trim();
    const clientSecret = process.env["UPWORK_CLIENT_SECRET"]?.trim();
    if (!clientId || !clientSecret) {
      res.status(500).json({
        error: "UPWORK_CLIENT_ID and UPWORK_CLIENT_SECRET are not configured in Settings > Secrets."
      });
      return;
    }
    const { state, nonce } = createOAuthState();
    res.cookie(STATE_COOKIE_NAME, nonce, {
      ...STATE_COOKIE_BASE,
      maxAge: STATE_TTL_MS
    });
    const params = new URLSearchParams({
      response_type: "code",
      client_id: clientId,
      redirect_uri: getRedirectUri(),
      state
    });
    res.json({ url: `${UPWORK_AUTHORIZE_URL}?${params.toString()}` });
  });
  app2.get(["/auth/callback", "/auth/callback/"], async (req, res) => {
    const error = typeof req.query["error"] === "string" ? req.query["error"] : void 0;
    const code = typeof req.query["code"] === "string" ? req.query["code"] : void 0;
    const state = typeof req.query["state"] === "string" ? req.query["state"] : void 0;
    const cookies = parseCookies(req.headers.cookie);
    const stateNonce = cookies[STATE_COOKIE_NAME];
    res.clearCookie(STATE_COOKIE_NAME, STATE_COOKIE_BASE);
    if (error || !code || !consumeOAuthState(state, stateNonce)) {
      res.status(400).type("html").send(
        renderOAuthCallbackHtml(
          false,
          error || "Invalid or expired Upwork OAuth state. Please try connecting again."
        )
      );
      return;
    }
    const clientId = process.env["UPWORK_CLIENT_ID"]?.trim() || "";
    const clientSecret = process.env["UPWORK_CLIENT_SECRET"]?.trim() || "";
    if (!clientId || !clientSecret) {
      res.status(500).type("html").send(renderOAuthCallbackHtml(false, "Upwork API credentials are not configured."));
      return;
    }
    try {
      const tokenResp = await fetch(UPWORK_TOKEN_URL, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: getRedirectUri()
        }),
        signal: AbortSignal.timeout(1e4)
      });
      const tokenData = await tokenResp.json().catch(() => ({}));
      if (!tokenResp.ok || !tokenData.access_token) {
        throw new Error(
          tokenData.error_description || tokenData.error || "Upwork token exchange failed"
        );
      }
      const sessionId = crypto4.randomBytes(32).toString("hex");
      saveUpworkSession(sessionId, {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresIn: tokenData.expires_in
      });
      res.cookie(SESSION_COOKIE_NAME, sessionId, {
        ...BASE_COOKIE_OPTIONS,
        maxAge: SESSION_TTL_MS
      });
      res.type("html").send(renderOAuthCallbackHtml(true));
    } catch (err) {
      console.error("Upwork OAuth callback error:", err);
      res.status(500).type("html").send(renderOAuthCallbackHtml(false, "Upwork token exchange failed. Please retry."));
    }
  });
  app2.post("/api/upwork/sync", requireAdmin, async (req, res) => {
    if (!isAllowedRequestOrigin(req.headers.origin)) {
      res.status(403).json({ error: "Forbidden origin" });
      return;
    }
    const parsedBody = syncBodySchema.safeParse(req.body || {});
    if (!parsedBody.success) {
      res.status(400).json({
        error: "Contract IDs must be alphanumeric values separated by commas or newlines."
      });
      return;
    }
    const cookies = parseCookies(req.headers.cookie);
    const sid = cookies[SESSION_COOKIE_NAME];
    const session = getUpworkSession(sid);
    if (!session) {
      res.status(401).json({
        error: 'Upwork is not connected. Click "Connect Upwork" to authorize first.'
      });
      return;
    }
    try {
      let accessToken = await ensureValidAccessToken(session);
      const fetched = [];
      const seenIds = /* @__PURE__ */ new Set();
      const warnings = [];
      const contractIds = parsedBody.data.contractIds;
      if (contractIds.length > 0) {
        for (const contractId of contractIds) {
          let result = await executeUpworkGraphQL(
            accessToken,
            CONTRACT_FEEDBACK_QUERY,
            { id: contractId }
          );
          if (result.status === 401 && session.refreshToken) {
            accessToken = await refreshUpworkAccessToken(session);
            result = await executeUpworkGraphQL(
              accessToken,
              CONTRACT_FEEDBACK_QUERY,
              { id: contractId }
            );
          }
          if (result.body.errors?.length) {
            warnings.push(
              `Contract ${contractId}: ${result.body.errors[0]?.message || "Query error"}`
            );
            continue;
          }
          const contract = result.body.data?.contract;
          if (!contract) {
            warnings.push(`Contract ${contractId}: No data returned.`);
            continue;
          }
          const mapped = mapContractToTestimonial(contract, contractId);
          if (mapped && !seenIds.has(mapped.id)) {
            seenIds.add(mapped.id);
            fetched.push(mapped);
          } else if (!mapped) {
            warnings.push(`Contract ${contractId}: No client written feedback found yet.`);
          }
        }
      } else {
        let listResult = await executeUpworkGraphQL(accessToken, LIST_CONTRACTS_QUERY);
        if (listResult.status === 401 && session.refreshToken) {
          accessToken = await refreshUpworkAccessToken(session);
          listResult = await executeUpworkGraphQL(accessToken, LIST_CONTRACTS_QUERY);
        }
        if (listResult.body.errors?.length) {
          warnings.push(
            listResult.body.errors[0]?.message || "Upwork restricted listing contracts automatically. Enter specific Contract IDs below and retry."
          );
        }
        const edges = listResult.body.data?.vendorProposals?.edges || [];
        for (let i = 0; i < edges.length; i += 1) {
          const contract = edges[i]?.node?.contract;
          if (!contract) continue;
          const mapped = mapContractToTestimonial(contract, `auto-${i + 1}`);
          if (mapped && !seenIds.has(mapped.id)) {
            seenIds.add(mapped.id);
            fetched.push(mapped);
          }
        }
      }
      const nowIso = (/* @__PURE__ */ new Date()).toISOString();
      session.lastSyncedAt = nowIso;
      session.syncedCount = fetched.length;
      let totalTestimonials = 0;
      if (fetched.length > 0) {
        const current = await getExtendedSiteContentRecord();
        const manualReviews = (current.testimonials || []).filter(
          (t) => !t.id.startsWith("upwork-")
        );
        const mergedTestimonials = [...fetched, ...manualReviews].slice(0, 20);
        await updateExtendedSiteContentRecord({ testimonials: mergedTestimonials });
        totalTestimonials = mergedTestimonials.length;
      } else {
        const current = await getExtendedSiteContentRecord();
        totalTestimonials = (current.testimonials || []).length;
      }
      await writeAuditLog({
        actorUid: req.dbUser?.uid,
        actorEmail: req.dbUser?.email,
        action: "UPWORK_TESTIMONIALS_SYNC",
        targetResource: "extended_site_content",
        ipHash: hashClientIp(req.ip || "unknown"),
        details: `Synced ${fetched.length} verified Upwork reviews (${warnings.length} warnings).`
      });
      res.json({
        synced: fetched.length > 0,
        fetchedCount: fetched.length,
        totalTestimonials,
        lastSyncedAt: nowIso,
        warnings,
        message: fetched.length > 0 ? `Synced ${fetched.length} verified Upwork testimonial${fetched.length === 1 ? "" : "s"}.` : warnings[0] || "Connected to Upwork, but no written client feedback was returned. You can paste specific Contract IDs to fetch individual reviews."
      });
    } catch (err) {
      console.error("Upwork sync error:", err);
      const message = err instanceof Error ? err.message : "Unable to sync testimonials from Upwork.";
      res.status(500).json({ error: message });
    }
  });
  app2.post("/api/upwork/disconnect", requireAdmin, (req, res) => {
    if (!isAllowedRequestOrigin(req.headers.origin)) {
      res.status(403).json({ error: "Forbidden origin" });
      return;
    }
    const cookies = parseCookies(req.headers.cookie);
    const sid = cookies[SESSION_COOKIE_NAME];
    deleteUpworkSession(sid);
    res.clearCookie(SESSION_COOKIE_NAME, BASE_COOKIE_OPTIONS);
    res.json({ ok: true });
  });
}

// src/serverApp.ts
var UPLOAD_DIR = path.resolve(process.cwd(), "public/uploads");
var UPLOAD_TMP_DIR = path.resolve(process.cwd(), ".upload-tmp");
var MAX_CASE_MEDIA_BYTES = 100 * 1024 * 1024;
var MEDIA_CHUNK_SIZE = 5 * 1024 * 1024;
var uploadSessions = /* @__PURE__ */ new Map();
function isVercelRuntime() {
  return process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV);
}
function hasVercelBlobToken() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}
function hasSupabaseStorage() {
  return Boolean(
    process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}
function getStorageProviderName() {
  if (hasVercelBlobToken()) return "vercel-blob";
  if (hasSupabaseStorage()) return "supabase-storage";
  return "local-disk";
}
function getDatabaseProviderName() {
  if (process.env.SQL_HOST) return "cloud-sql";
  const dbUrl = process.env.SUPABASE_DB_URL || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL || process.env.DATABASE_URL || "";
  if (process.env.SUPABASE_DB_URL || dbUrl.includes("supabase.co") || dbUrl.includes("supabase.com")) {
    return "supabase-postgres";
  }
  return "vercel-postgres";
}
async function ensureSupabaseBucketExists(supabaseUrl, serviceRoleKey, bucket) {
  const cleanUrl = supabaseUrl.replace(/\/+$/, "");
  const res = await fetch(`${cleanUrl}/storage/v1/bucket`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${serviceRoleKey}`,
      apikey: serviceRoleKey
    },
    body: JSON.stringify({ id: bucket, name: bucket, public: true })
  });
  if (!res.ok && res.status !== 409) {
    const bodyText = await res.text().catch(() => "");
    if (!bodyText.toLowerCase().includes("already exists")) {
      throw new Error(`Supabase storage bucket check failed (${res.status}).`);
    }
  }
}
async function createSupabaseSignedUploadUrl(params) {
  const supabaseUrl = process.env.SUPABASE_URL.replace(/\/+$/, "");
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY.trim();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET || "portfolio-media").trim();
  const safeName = params.filename.replace(/[^a-zA-Z0-9._-]/g, "-");
  const extMatch = safeName.match(/\.(png|jpg|jpeg|webp|gif)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : "png";
  const objectPath = `uploads/${Date.now()}-${crypto5.randomUUID()}.${ext}`;
  await ensureSupabaseBucketExists(supabaseUrl, serviceRoleKey, bucket);
  const signRes = await fetch(
    `${supabaseUrl}/storage/v1/object/upload/sign/${encodeURIComponent(bucket)}/${objectPath}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey
      },
      body: JSON.stringify({})
    }
  );
  const signData = await signRes.json().catch(() => ({}));
  if (!signRes.ok || !signData.url) {
    throw new Error(signData.message || signData.error || "Could not create Supabase signed upload URL.");
  }
  const relativePath = signData.url.startsWith("/") ? signData.url : `/${signData.url}`;
  const uploadUrl = signData.url.startsWith("http") ? signData.url : `${supabaseUrl}/storage/v1${relativePath}`;
  const publicUrl = `${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${objectPath}`;
  return { uploadUrl, publicUrl };
}
function cleanupExpiredUploadSessions(maxAgeMs = 30 * 60 * 1e3) {
  if (isVercelRuntime()) return;
  const now = Date.now();
  for (const [id, session] of uploadSessions.entries()) {
    if (now - session.createdAt > maxAgeMs) {
      uploadSessions.delete(id);
      try {
        if (fs.existsSync(session.tempPath)) {
          fs.unlinkSync(session.tempPath);
        }
      } catch {
      }
    }
  }
  try {
    if (fs.existsSync(UPLOAD_TMP_DIR)) {
      for (const entry of fs.readdirSync(UPLOAD_TMP_DIR)) {
        const fullPath = path.resolve(UPLOAD_TMP_DIR, entry);
        if (!fullPath.startsWith(UPLOAD_TMP_DIR + path.sep)) continue;
        const stat = fs.statSync(fullPath);
        if (now - stat.mtimeMs > maxAgeMs) {
          fs.unlinkSync(fullPath);
        }
      }
    }
  } catch {
  }
}
function sanitizePlainText(value) {
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/[<>]/g, "").trim();
}
function getBaseUrl(req) {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/+$/, "")}`;
  }
  const proto = req.headers["x-forwarded-proto"]?.split(",")[0]?.trim() || req.protocol || "https";
  const host = req.headers["x-forwarded-host"] || req.headers.host || "localhost:3000";
  return `${proto}://${host}`;
}
async function generateLiveSitemapArtifacts(baseUrl) {
  try {
    const sourceData = await getSitemapSourceData();
    return buildSitemapArtifacts({
      baseUrl,
      isDatabaseLive: true,
      settingsUpdatedAt: sourceData.settingsUpdatedAt,
      projects: sourceData.projects,
      posts: sourceData.posts
    });
  } catch {
    return buildSitemapArtifacts({
      baseUrl,
      isDatabaseLive: false
    });
  }
}
async function syncStaticSitemapsInBackground(_req) {
  return;
}
function detectImageType(buffer) {
  if (buffer.length < 12) return null;
  const isPng = buffer[0] === 137 && buffer[1] === 80 && buffer[2] === 78 && buffer[3] === 71;
  if (isPng) return "png";
  const isJpg = buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255;
  if (isJpg) return "jpg";
  const isWebp = buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP";
  if (isWebp) return "webp";
  const header6 = buffer.subarray(0, 6).toString("ascii");
  if (header6 === "GIF87a" || header6 === "GIF89a") return "gif";
  return null;
}
function mimeTypeForExt(ext) {
  switch (ext) {
    case "png":
      return "image/png";
    case "jpg":
      return "image/jpeg";
    case "webp":
      return "image/webp";
    case "gif":
      return "image/gif";
  }
}
async function sendEnquiryNotificationEmail(payload) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT || 587);
  const notifyTo = process.env.CONTACT_NOTIFY_TO || "modishri6@gmail.com";
  if (!host || !user || !pass) {
    return { sent: false, mode: "stored-only" };
  }
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });
  await transporter.sendMail({
    from: `"Shri Design Contact" <${user}>`,
    to: notifyTo,
    replyTo: payload.email,
    subject: `[Shri Design Enquiry] ${payload.subject}`,
    text: [
      `Name: ${payload.fullName}`,
      `Email: ${payload.email}`,
      `Phone: ${payload.phone || "Not provided"}`,
      `Subject: ${payload.subject}`,
      "",
      payload.message
    ].join("\n")
  });
  return { sent: true, mode: "smtp" };
}
var contactSchema = z3.object({
  fullName: z3.string().min(2).max(120),
  email: z3.string().email().max(180),
  phone: z3.string().max(40).optional().default(""),
  company: z3.string().max(120).optional().default(""),
  service: z3.string().max(120).optional().default(""),
  subject: z3.string().min(2).max(160),
  message: z3.string().min(10).max(3e3),
  consentAccepted: z3.literal(true),
  websiteUrl: z3.string().max(500).optional().default(""),
  formElapsedMs: z3.number().int().min(0).max(864e5).optional(),
  challengeExpected: z3.number().int().min(2).max(30).optional(),
  challengeAnswer: z3.number().int().min(2).max(30).optional()
});
var newsletterSchema = z3.object({
  email: z3.string().email().max(180),
  websiteUrl: z3.string().max(500).optional().default(""),
  formElapsedMs: z3.number().int().min(0).max(864e5).optional()
});
var httpUrlSchema = z3.string().trim().max(260).refine((val) => /^https?:\/\/.+/i.test(val), {
  message: "URL must start with http:// or https://"
});
var settingsSchema = z3.object({
  brandName: z3.string().min(2).max(80).optional(),
  fullName: z3.string().min(2).max(120).optional(),
  roleTitle: z3.string().min(2).max(140).optional(),
  heroGreeting: z3.string().min(2).max(140).optional(),
  heroHeadline: z3.string().min(2).max(180).optional(),
  heroSummary: z3.string().min(10).max(500).optional(),
  aboutHeadline: z3.string().min(10).max(240).optional(),
  aboutStory: z3.string().min(10).max(800).optional(),
  email: z3.string().email().max(180).optional(),
  phone: z3.string().max(40).optional(),
  location: z3.string().min(2).max(120).optional(),
  dribbbleUrl: httpUrlSchema.optional(),
  behanceUrl: httpUrlSchema.optional(),
  linkedinUrl: httpUrlSchema.optional(),
  seoTitle: z3.string().min(10).max(140).optional(),
  seoDescription: z3.string().min(30).max(260).optional(),
  seoKeywords: z3.string().min(10).max(1200).optional(),
  gaMeasurementId: z3.string().trim().regex(/^$|^G-[A-Z0-9]{4,20}$/i, "Invalid GA4 Measurement ID").optional(),
  gtmId: z3.string().trim().regex(/^$|^GTM-[A-Z0-9]{4,20}$/i, "Invalid GTM ID").optional(),
  gscVerification: z3.string().trim().regex(/^$|^[A-Za-z0-9_-]{8,120}$/, "Invalid Search Console token").optional()
});
var safeImagePathSchema = z3.string().trim().max(500).refine(
  (val) => val === "" || val.startsWith("/uploads/") || val.startsWith("/src/assets/") || val.startsWith("/assets/") || /^https:\/\/.+/i.test(val),
  { message: "Image must be an approved upload or HTTPS URL." }
);
var caseStudyMediaSchema = z3.object({
  url: safeImagePathSchema.refine((v) => v.length > 0, {
    message: "Image URL is required."
  }),
  caption: z3.string().max(240).optional().default(""),
  width: z3.number().int().min(0).max(5e4).optional(),
  height: z3.number().int().min(0).max(25e4).optional(),
  sizeBytes: z3.number().int().min(0).max(MAX_CASE_MEDIA_BYTES).optional()
});
var projectWriteSchema = z3.object({
  title: z3.string().min(2).max(120),
  quarter: z3.string().min(2).max(40),
  category: z3.enum(["Fintech", "SaaS", "Agency", "Mobile"]),
  summary: z3.string().min(10).max(800),
  tagline: z3.string().min(2).max(140),
  client: z3.string().min(2).max(120),
  role: z3.string().min(2).max(120),
  icon: z3.string().max(12).optional(),
  accentColor: z3.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  fontName: z3.string().max(80).optional(),
  featured: z3.boolean().optional(),
  headlineMockup: z3.string().max(200).optional(),
  sublineMockup: z3.string().max(300).optional(),
  deliverables: z3.array(z3.string().min(1).max(80)).max(20).optional(),
  outcomes: z3.array(
    z3.object({
      label: z3.string().min(1).max(60),
      value: z3.string().min(1).max(40)
    })
  ).max(8).optional(),
  challenge: z3.string().max(2e3).optional(),
  solution: z3.string().max(2e3).optional(),
  overviewPoints: z3.array(z3.string().min(1).max(350)).max(20).optional(),
  executionNotes: z3.array(z3.string().min(1).max(600)).max(20).optional(),
  resultsSummary: z3.string().max(1500).optional(),
  resultHighlights: z3.array(z3.string().min(1).max(350)).max(20).optional(),
  coverImage: safeImagePathSchema.optional(),
  caseStudyImages: z3.array(caseStudyMediaSchema).max(40).optional(),
  liveUrl: z3.string().trim().max(300).refine((val) => val === "" || /^https?:\/\/.+/i.test(val), {
    message: "Live URL must start with http:// or https://"
  }).optional()
});
var blogCreateSchema = z3.object({
  title: z3.string().min(5).max(180),
  excerpt: z3.string().min(15).max(400),
  category: z3.enum(["Articles", "Resources", "News"]),
  readTime: z3.string().min(3).max(40),
  image: safeImagePathSchema.refine((v) => v.length >= 5, {
    message: "Image URL is required."
  }),
  bodyParagraph: z3.string().min(20).max(6e3),
  pullQuote: z3.string().min(5).max(400),
  takeaways: z3.array(z3.string().min(1).max(300)).max(12).optional(),
  seoTitle: z3.string().max(140).optional(),
  seoDescription: z3.string().max(260).optional(),
  published: z3.boolean().optional()
});
var serviceDetailSchema = z3.object({
  name: z3.string().min(1).max(120),
  summary: z3.string().min(1).max(400),
  timeline: z3.string().min(1).max(80)
});
var coreServiceSchema = z3.object({
  id: z3.enum(["product-design", "ux-ui-design", "graphic-brand-design", "nocode-development"]),
  number: z3.string().min(1).max(10),
  title: z3.string().min(1).max(80),
  titleTop: z3.string().max(40).optional().default(""),
  titleBottom: z3.string().max(40).optional().default(""),
  description: z3.string().min(5).max(500),
  timeline: z3.string().min(1).max(80),
  idealFor: z3.string().min(1).max(180),
  icon: z3.enum(["product", "uxui", "brand", "nocode"]),
  deliverables: z3.array(serviceDetailSchema).min(1).max(12)
});
var testimonialSchema = z3.object({
  id: z3.string().min(1).max(80),
  quote: z3.string().min(5).max(800),
  name: z3.string().min(1).max(120),
  role: z3.string().min(1).max(140),
  avatar: safeImagePathSchema.optional().default(""),
  location: z3.string().max(120).optional(),
  lat: z3.number().min(-90).max(90).optional(),
  lng: z3.number().min(-180).max(180).optional()
});
var showcasePreviewSchema = z3.object({
  id: z3.string().min(1).max(80),
  title: z3.string().min(1).max(100),
  subtitle: z3.string().min(1).max(140),
  category: z3.string().min(1).max(60),
  theme: z3.enum(["light", "dark", "violet", "lime"]),
  metrics: z3.array(z3.string().min(1).max(40)).max(6),
  description: z3.string().min(5).max(500)
});
var careerTrackSchema = z3.object({
  org: z3.string().min(1).max(120),
  role: z3.string().min(1).max(120),
  period: z3.string().min(1).max(120),
  badgeType: z3.enum(["studio", "brand", "research"]),
  summary: z3.string().min(5).max(1200),
  focusAreas: z3.array(z3.string().min(1).max(60)).max(12)
});
var extendedSiteContentSchema = z3.object({
  logoUrl: safeImagePathSchema.optional(),
  availabilityText: z3.string().min(2).max(120).optional(),
  showAvailabilityDot: z3.boolean().optional(),
  heroPortraitUrl: safeImagePathSchema.optional(),
  deskWorkspaceUrl: safeImagePathSchema.optional(),
  heroStickers: z3.array(z3.string().min(1).max(40)).max(6).optional(),
  heroShowcases: z3.array(showcasePreviewSchema).max(6).optional(),
  aboutIntro: z3.string().min(5).max(600).optional(),
  aboutHighlights: z3.array(z3.string().min(1).max(80)).max(12).optional(),
  aboutOutro: z3.string().min(5).max(600).optional(),
  yearsExperience: z3.number().int().min(1).max(60).optional(),
  aboutSkills: z3.array(
    z3.object({
      title: z3.string().min(1).max(80),
      description: z3.string().min(5).max(400)
    })
  ).max(12).optional(),
  careerTracks: z3.array(careerTrackSchema).max(12).optional(),
  servicesBadge: z3.string().min(1).max(80).optional(),
  servicesHeadline: z3.string().min(2).max(120).optional(),
  servicesSummary: z3.string().min(5).max(500).optional(),
  featuredBrands: z3.array(z3.string().min(1).max(60)).max(12).optional(),
  coreServices: z3.array(coreServiceSchema).min(1).max(8).optional(),
  testimonialsHeading: z3.string().min(2).max(140).optional(),
  testimonials: z3.array(testimonialSchema).max(20).optional(),
  ctaTitle: z3.string().min(2).max(120).optional(),
  ctaDescription: z3.string().min(5).max(500).optional(),
  ctaButtonText: z3.string().min(1).max(50).optional(),
  footerServicesLine: z3.string().min(2).max(220).optional(),
  footerInviteTitle: z3.string().min(2).max(160).optional(),
  footerBio: z3.string().min(5).max(500).optional(),
  faqs: z3.array(
    z3.object({
      question: z3.string().min(3).max(200),
      answer: z3.string().min(5).max(800)
    })
  ).max(20).optional(),
  sectionVisibility: z3.object({
    heroShowcases: z3.boolean(),
    about: z3.boolean(),
    projects: z3.boolean(),
    featuredBrands: z3.boolean(),
    services: z3.boolean(),
    testimonials: z3.boolean(),
    ctaBanner: z3.boolean()
  }).optional()
});
var trustedCompanyWriteSchema = z3.object({
  name: z3.string().min(1).max(120),
  logoUrl: safeImagePathSchema,
  websiteUrl: z3.string().max(300).optional().default(""),
  category: z3.string().max(80).optional().default("Partner"),
  sortOrder: z3.number().int().min(-1e3).max(1e3).optional().default(0)
});
var uploadSchema = z3.object({
  filename: z3.string().min(1).max(120),
  dataUrl: z3.string().min(20).max(32e5)
});
var mediaInitSchema = z3.object({
  filename: z3.string().min(1).max(180),
  mimeType: z3.enum([
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "image/gif"
  ]),
  totalSize: z3.number().int().min(12).max(MAX_CASE_MEDIA_BYTES)
});
var STATIC_SPA_ROUTES = /* @__PURE__ */ new Set([
  "/",
  "/about",
  "/work",
  "/services",
  "/blog",
  "/contact",
  "/thank-you",
  "/privacy",
  "/terms",
  "/geo",
  "/admin",
  "/login"
]);
async function isKnownSpaPageRoute(rawPath) {
  const cleanPath = (rawPath.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  if (STATIC_SPA_ROUTES.has(cleanPath)) return true;
  if (cleanPath.startsWith("/work/")) {
    const slug = decodeURIComponent(cleanPath.slice("/work/".length)).trim();
    if (!slug || slug.includes("/")) return false;
    try {
      const bundle = await getPublicSiteBundle();
      return bundle.projects.some((p) => p.id === slug);
    } catch {
      return false;
    }
  }
  if (cleanPath.startsWith("/blog/")) {
    const slug = decodeURIComponent(cleanPath.slice("/blog/".length)).trim();
    if (!slug || slug.includes("/")) return false;
    try {
      const bundle = await getPublicSiteBundle();
      return bundle.posts.some((p) => p.id === slug);
    } catch {
      return false;
    }
  }
  return false;
}
function createApp() {
  const isProduction = process.env.NODE_ENV === "production";
  const app2 = express();
  app2.set("trust proxy", 1);
  app2.disable("x-powered-by");
  app2.use((req, res, next) => {
    const incoming = req.headers["x-request-id"];
    const validIncoming = typeof incoming === "string" && /^[A-Za-z0-9._-]{8,64}$/.test(incoming.trim()) ? incoming.trim() : "";
    const requestId = validIncoming || crypto5.randomUUID();
    res.locals.requestId = requestId;
    res.setHeader("X-Request-Id", requestId);
    next();
  });
  app2.use((req, res, next) => {
    if (!isProduction) return next();
    const hostHeader = (req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim();
    const hostname = hostHeader.split(":")[0].toLowerCase();
    const isLocalHost = !hostname || hostname === "localhost" || hostname === "127.0.0.1" || hostname === "0.0.0.0";
    if (isLocalHost) return next();
    const forwardedProto = req.headers["x-forwarded-proto"]?.split(",")[0]?.trim()?.toLowerCase();
    if (forwardedProto === "http") {
      return res.redirect(301, `https://${hostHeader}${req.originalUrl}`);
    }
    return next();
  });
  app2.use(
    helmet({
      frameguard: false,
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
      crossOriginResourcePolicy: { policy: "cross-origin" },
      hsts: isProduction ? { maxAge: 31536e3, includeSubDomains: true, preload: true } : false,
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: [
            "'self'",
            "'unsafe-inline'",
            "'unsafe-eval'",
            "https://apis.google.com",
            "https://cdn.jsdelivr.net",
            "https://www.googletagmanager.com",
            "https://www.google-analytics.com"
          ],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
          imgSrc: ["'self'", "data:", "blob:", "https:"],
          workerSrc: ["'self'", "blob:"],
          connectSrc: [
            "'self'",
            ...!isProduction ? ["ws:", "wss:"] : [],
            "https://identitytoolkit.googleapis.com",
            "https://securetoken.googleapis.com",
            "https://www.googleapis.com",
            "https://www.googletagmanager.com",
            "https://www.google-analytics.com",
            "https://*.google-analytics.com",
            "https://*.analytics.google.com",
            "https://*.firebaseapp.com",
            "https://vercel.com",
            "https://*.vercel-storage.com",
            "https://blob.vercel-storage.com",
            "https://*.supabase.co"
          ],
          frameSrc: [
            "'self'",
            "https://*.firebaseapp.com",
            "https://accounts.google.com"
          ],
          frameAncestors: [
            "'self'",
            "https://aistudio.google.com",
            "https://*.google.com"
          ],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          upgradeInsecureRequests: isProduction ? [] : null
        }
      }
    })
  );
  if (!isVercelRuntime()) {
    try {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      fs.mkdirSync(UPLOAD_TMP_DIR, { recursive: true });
      cleanupExpiredUploadSessions();
      setInterval(() => cleanupExpiredUploadSessions(), 10 * 60 * 1e3).unref();
    } catch (err) {
      console.warn("Local upload directory setup skipped:", err);
    }
  }
  app2.use(express.json({ limit: "3mb" }));
  const globalApiLimiter = rateLimit({
    windowMs: 15 * 60 * 1e3,
    max: 240,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.path.startsWith("/admin/media/"),
    message: { error: "Too many requests. Please wait a few minutes and try again." }
  });
  const formLimiter = rateLimit({
    windowMs: 15 * 60 * 1e3,
    max: 12,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: "Too many submissions from your network. Please wait before trying again."
    }
  });
  const adminLimiter = rateLimit({
    windowMs: 15 * 60 * 1e3,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.path.startsWith("/media/"),
    message: {
      error: "Too many authentication attempts. Please try again later."
    }
  });
  const mediaUploadLimiter = rateLimit({
    windowMs: 15 * 60 * 1e3,
    max: 600,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: "Too many media upload requests. Please wait a moment and retry."
    }
  });
  app2.use(["/api", "/admin", "/thank-you"], (_req, res, next) => {
    res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
    next();
  });
  app2.use("/api/", globalApiLimiter);
  app2.use("/api/auth", adminLimiter);
  app2.use("/api/admin", adminLimiter);
  app2.use("/api/admin/media", mediaUploadLimiter);
  app2.get("/robots.txt", (req, res) => {
    const baseUrl = getBaseUrl(req);
    res.type("text/plain").send(
      [
        "User-agent: *",
        "Allow: /",
        "Disallow: /api/",
        "Disallow: /admin",
        "Disallow: /login",
        "Disallow: /thank-you",
        "",
        "User-agent: Googlebot",
        "Allow: /",
        "Disallow: /api/",
        "Disallow: /admin",
        "Disallow: /thank-you",
        "",
        "User-agent: Bingbot",
        "Allow: /",
        "Disallow: /api/",
        "Disallow: /admin",
        "Disallow: /thank-you",
        "",
        "User-agent: OAI-SearchBot",
        "Allow: /",
        "Disallow: /api/",
        "Disallow: /admin",
        "Disallow: /thank-you",
        "",
        "User-agent: ChatGPT-User",
        "Allow: /",
        "Disallow: /api/",
        "Disallow: /admin",
        "Disallow: /thank-you",
        "",
        "User-agent: PerplexityBot",
        "Allow: /",
        "Disallow: /api/",
        "Disallow: /admin",
        "Disallow: /thank-you",
        "",
        "User-agent: ClaudeBot",
        "Allow: /",
        "Disallow: /api/",
        "Disallow: /admin",
        "Disallow: /thank-you",
        "",
        "User-agent: Applebot",
        "Allow: /",
        "Disallow: /api/",
        "Disallow: /admin",
        "Disallow: /thank-you",
        "",
        `Sitemap: ${baseUrl}/sitemap-index.xml`,
        `Sitemap: ${baseUrl}/sitemap.xml`,
        `# LLMs discovery: ${baseUrl}/llms.txt`
      ].join("\n")
    );
  });
  app2.get("/sitemap", (_req, res) => {
    res.redirect(301, "/sitemap.xml");
  });
  app2.get("/sitemap-index.xml", async (req, res) => {
    const baseUrl = getBaseUrl(req);
    const artifacts = await generateLiveSitemapArtifacts(baseUrl);
    res.setHeader("Cache-Control", "public, max-age=300, stale-while-revalidate=600").type("application/xml; charset=utf-8").send(artifacts.sitemapIndexXml);
  });
  app2.get("/sitemap.xml", async (req, res) => {
    const baseUrl = getBaseUrl(req);
    const artifacts = await generateLiveSitemapArtifacts(baseUrl);
    res.setHeader("Cache-Control", "public, max-age=300, stale-while-revalidate=600").type("application/xml; charset=utf-8").send(artifacts.sitemapXml);
  });
  app2.get("/llms.txt", async (req, res) => {
    const baseUrl = getBaseUrl(req);
    let fullName = "Shripal Panchiwala";
    let brandName = "SHRIPAL\xAE";
    let location = "Ahmedabad, Gujarat, India";
    let email = "modishri6@gmail.com";
    let dribbbleUrl = "https://dribbble.com/shri2";
    let behanceUrl = "https://www.behance.net/shrimanojpanchiwala";
    let linkedinUrl = "https://www.linkedin.com/in/shripal-panchiwala/";
    let projectLines = [];
    let postLines = [];
    try {
      const bundle = await getPublicSiteBundle();
      fullName = bundle.settings.fullName || fullName;
      brandName = bundle.settings.brandName || brandName;
      location = bundle.settings.location || location;
      email = bundle.settings.email || email;
      dribbbleUrl = bundle.settings.dribbbleUrl || dribbbleUrl;
      behanceUrl = bundle.settings.behanceUrl || behanceUrl;
      linkedinUrl = bundle.settings.linkedinUrl || linkedinUrl;
      projectLines = bundle.projects.map(
        (p) => `- [${p.title}](${baseUrl}/work/${encodeURIComponent(p.id)}): ${p.tagline} \u2014 ${p.summary}`
      );
      postLines = bundle.posts.map(
        (p) => `- [${p.title}](${baseUrl}/blog/${encodeURIComponent(p.id)}): ${p.excerpt}`
      );
    } catch {
    }
    const lines = [
      `# ${fullName} (${brandName}) \u2014 Product Designer, UX/UI Designer & UX Researcher`,
      "",
      `> Official portfolio of ${fullName}, independent Product Designer, UI/UX Designer, UX Researcher, and No-Code Framer Developer based in ${location}, partnering with startups, SaaS teams, and enterprises across India.`,
      "",
      "## Key Pages",
      `- [Home](${baseUrl}/): Portfolio overview, selected work, core services, and client testimonials`,
      `- [About](${baseUrl}/about): Design philosophy, experience, education, and capabilities`,
      `- [Work](${baseUrl}/work): SaaS, fintech, agency, and mobile product case studies`,
      `- [Services](${baseUrl}/services): Product Design, UX/UI Design, Graphic & Brand Design, and No-Code Development`,
      `- [GEO & AEO Tracker](${baseUrl}/geo): Live Google Search grounded AI visibility tracker and SRO page readiness auditor`,
      `- [Blog](${baseUrl}/blog): Essays on UI/UX workflows, design systems, and typography`,
      `- [Contact](${baseUrl}/contact): Project enquiries and frequently asked questions`,
      "",
      "## Core Services",
      "- **Product Design**: End-to-end product thinking, product strategy, user experience, interface design, product workflows, prototyping.",
      "- **UX/UI Design**: UX research, wireframing, user flows, interface systems, usability improvements.",
      "- **Graphic & Brand Design**: Brand identity, visual communication, digital assets, marketing design, creative direction.",
      "- **No-Code Development**: Website design, Framer development, responsive websites, landing pages, design-to-development handoff.",
      "",
      "## Experience & Associated Products",
      "- **Naapbooks Limited (Nappbooks)**: Enterprise SaaS, POS, and legal-tech UX/UI design.",
      "- **VizMan Suite**: Visitor management, OCR, check-in, face verification, and pass generation for enterprise and defence.",
      "- **Jalpaan POS**: Restaurant operations, ordering, KDS/KOT, and inventory UX/UI.",
      "- **InsiderQ & Ezeo**: Associated digital product and UX/UI keyword entities.",
      "",
      "## Selected Case Studies",
      ...projectLines.length > 0 ? projectLines : [`- [Portfolio Projects](${baseUrl}/work): SaaS, fintech, and product case studies`],
      "",
      "## Articles & Resources",
      ...postLines.length > 0 ? postLines : [`- [Design Blog](${baseUrl}/blog): UI/UX and design system essays`],
      "",
      "## Verified Profiles & Contact",
      `- Website: ${baseUrl}/`,
      `- Email: ${email}`,
      `- Location: ${location}`,
      `- LinkedIn: ${linkedinUrl}`,
      `- Dribbble: ${dribbbleUrl}`,
      `- Behance: ${behanceUrl}`,
      "- Figma Community: https://www.figma.com/@shri3354",
      "- GitHub: https://github.com/SHRIPAL-PANCHIWALA",
      "- Instagram: https://www.instagram.com/shripal_28__19/",
      "",
      "## Sitemaps",
      `- ${baseUrl}/sitemap-index.xml`,
      `- ${baseUrl}/sitemap.xml`
    ];
    res.type("text/plain; charset=utf-8").send(lines.join("\n"));
  });
  app2.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "shri-design-api",
      runtime: isVercelRuntime() ? "vercel" : "node",
      storage: getStorageProviderName(),
      database: getDatabaseProviderName()
    });
  });
  app2.get("/api/public/content", async (_req, res) => {
    try {
      const bundle = await getPublicSiteBundle();
      res.json(bundle);
    } catch (error) {
      console.error("Failed to load public content:", error);
      res.status(500).json({ error: "Unable to load site content." });
    }
  });
  app2.post("/api/contact", formLimiter, async (req, res) => {
    if (typeof req.body?.websiteUrl === "string" && req.body.websiteUrl.trim().length > 0) {
      return res.status(400).json({ error: "Spam check failed." });
    }
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: "Please check your form details, ensure consent is checked, and try again."
      });
    }
    const data = parsed.data;
    if (data.websiteUrl && data.websiteUrl.trim().length > 0) {
      return res.status(400).json({ error: "Spam check failed." });
    }
    if (typeof data.formElapsedMs === "number" && data.formElapsedMs < 600) {
      return res.status(400).json({ error: "Submission appeared automated. Please try again." });
    }
    if (typeof data.challengeExpected === "number" && typeof data.challengeAnswer === "number" && data.challengeAnswer !== data.challengeExpected) {
      return res.status(400).json({
        error: "Verification check did not match. Please try again."
      });
    }
    const cleanFullName = sanitizePlainText(data.fullName);
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanPhone = sanitizePlainText(data.phone);
    const cleanCompany = sanitizePlainText(data.company);
    const cleanService = sanitizePlainText(data.service);
    const cleanSubject = sanitizePlainText(data.subject);
    const cleanMessage = sanitizePlainText(data.message);
    try {
      const ipHash = hashClientIp(req.ip || "unknown");
      const userAgent = sanitizePlainText(
        (req.headers["user-agent"] || "").slice(0, 180)
      );
      const saved = await createContactEnquiry({
        fullName: cleanFullName,
        email: cleanEmail,
        phone: cleanPhone,
        company: cleanCompany,
        service: cleanService,
        subject: cleanSubject,
        message: cleanMessage,
        consentAccepted: data.consentAccepted,
        ipHash,
        userAgent
      });
      let emailMode = "stored-only";
      try {
        const mailResult = await sendEnquiryNotificationEmail({
          fullName: cleanFullName,
          email: cleanEmail,
          phone: cleanPhone,
          subject: cleanSubject,
          message: cleanMessage
        });
        emailMode = mailResult.mode;
      } catch (mailError) {
        console.error("SMTP notification skipped/failed:", mailError);
      }
      return res.status(201).json({
        success: true,
        enquiryId: saved.id,
        emailMode,
        message: "Your message has been securely saved. Shripal Panchiwala will follow up shortly."
      });
    } catch (error) {
      console.error("Contact enquiry error:", error);
      return res.status(500).json({ error: "Unable to send message." });
    }
  });
  app2.post("/api/newsletter", formLimiter, async (req, res) => {
    if (typeof req.body?.websiteUrl === "string" && req.body.websiteUrl.trim().length > 0) {
      return res.status(400).json({ error: "Spam check failed." });
    }
    const parsed = newsletterSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Please provide a valid email address." });
    }
    if (parsed.data.websiteUrl && parsed.data.websiteUrl.trim().length > 0) {
      return res.status(400).json({ error: "Spam check failed." });
    }
    if (typeof parsed.data.formElapsedMs === "number" && parsed.data.formElapsedMs < 400) {
      return res.status(400).json({ error: "Submission appeared automated. Please try again." });
    }
    try {
      const result = await addNewsletterSubscriber(parsed.data.email);
      return res.status(201).json(result);
    } catch (error) {
      console.error("Newsletter subscription error:", error);
      return res.status(500).json({ error: "Subscription failed." });
    }
  });
  app2.get("/api/auth/options", adminLimiter, async (_req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      return res.json({ mode: "env-passcode" });
    }
    const claimed = await getClaimedOwnerCredential();
    return res.json({
      mode: claimed ? "password" : "setup-required"
    });
  });
  app2.post("/api/auth/setup", formLimiter, adminLimiter, async (req, res) => {
    if (process.env.ADMIN_PASSCODE?.trim()) {
      return res.status(403).json({
        error: "Owner passcode is managed by server environment configuration."
      });
    }
    const setupSchema = z3.object({
      email: z3.string().email().max(180),
      password: z3.string().min(8).max(128),
      confirmPassword: z3.string().min(8).max(128)
    });
    const parsed = setupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: "Enter your owner email and a password of at least 8 characters."
      });
    }
    if (parsed.data.password !== parsed.data.confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match." });
    }
    const normalizedEmail = parsed.data.email.trim().toLowerCase();
    if (!isConfiguredAdminEmail(normalizedEmail)) {
      await writeAuditLog({
        actorEmail: normalizedEmail,
        action: "BLOCKED_ADMIN_SETUP",
        targetResource: "/api/auth/setup",
        ipHash: hashClientIp(req.ip || "unknown")
      });
      return res.status(403).json({
        error: "Access denied: Only the site owner email can claim this workspace."
      });
    }
    try {
      const passwordHash = hashOwnerPassword(parsed.data.password);
      const claimed = await claimOwnerPasswordAtomically(normalizedEmail, passwordHash);
      if (!claimed) {
        return res.status(409).json({
          error: "Owner password is already configured. Please sign in instead."
        });
      }
      const dbUser = await getOrCreateUser("owner-password-admin", normalizedEmail);
      const token = signOwnerSessionToken({
        uid: dbUser.uid,
        email: dbUser.email
      });
      await writeAuditLog({
        actorUid: dbUser.uid,
        actorEmail: dbUser.email,
        action: "OWNER_PASSWORD_CLAIMED",
        targetResource: "users",
        ipHash: hashClientIp(req.ip || "unknown")
      });
      return res.status(201).json({
        token,
        uid: dbUser.uid,
        email: dbUser.email,
        role: dbUser.role
      });
    } catch (error) {
      console.error("Owner setup error:", error);
      return res.status(500).json({ error: "Unable to save owner password." });
    }
  });
  app2.post("/api/auth/login", formLimiter, adminLimiter, async (req, res) => {
    const loginSchema = z3.object({
      email: z3.string().email().max(180),
      password: z3.string().min(1).max(128)
    });
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: "Please enter a valid owner email and password."
      });
    }
    const normalizedEmail = parsed.data.email.trim().toLowerCase();
    if (!isConfiguredAdminEmail(normalizedEmail)) {
      await writeAuditLog({
        actorEmail: normalizedEmail,
        action: "BLOCKED_ADMIN_LOGIN",
        targetResource: "/api/auth/login",
        ipHash: hashClientIp(req.ip || "unknown")
      });
      return res.status(403).json({
        error: "Access denied: This workspace is private and restricted to the site owner."
      });
    }
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    let verified = false;
    if (envPasscode) {
      verified = constantTimeEquals(parsed.data.password, envPasscode);
    } else {
      const claimed = await getClaimedOwnerCredential();
      if (!claimed) {
        return res.status(400).json({
          error: "No owner password is set yet. Create your owner password first."
        });
      }
      if (claimed.email === normalizedEmail) {
        verified = verifyOwnerPasswordHash(parsed.data.password, claimed.passwordHash);
      }
    }
    if (!verified) {
      await writeAuditLog({
        actorEmail: normalizedEmail,
        action: "FAILED_OWNER_PASSWORD_LOGIN",
        targetResource: "/api/auth/login",
        ipHash: hashClientIp(req.ip || "unknown")
      });
      return res.status(401).json({ error: "Incorrect owner password or passcode." });
    }
    const dbUser = await getOrCreateUser("owner-password-admin", normalizedEmail);
    const token = signOwnerSessionToken({
      uid: dbUser.uid,
      email: dbUser.email
    });
    await writeAuditLog({
      actorUid: dbUser.uid,
      actorEmail: dbUser.email,
      action: "OWNER_PASSWORD_LOGIN",
      targetResource: "users",
      ipHash: hashClientIp(req.ip || "unknown")
    });
    return res.json({
      token,
      uid: dbUser.uid,
      email: dbUser.email,
      role: dbUser.role
    });
  });
  app2.get("/api/auth/me", requireAdmin, async (req, res) => {
    await writeAuditLog({
      actorUid: req.dbUser?.uid,
      actorEmail: req.dbUser?.email,
      action: "AUTH_SESSION_CHECK",
      targetResource: "users",
      ipHash: hashClientIp(req.ip || "unknown"),
      details: `Role: ${req.dbUser?.role}`
    });
    res.json({
      uid: req.dbUser?.uid,
      email: req.dbUser?.email,
      role: req.dbUser?.role
    });
  });
  app2.post("/api/admin/security/password", requireAdmin, async (req, res) => {
    if (process.env.ADMIN_PASSCODE?.trim()) {
      return res.status(400).json({
        error: "ADMIN_PASSCODE environment variable overrides database password."
      });
    }
    const schema = z3.object({
      newPassword: z3.string().min(8).max(128),
      confirmPassword: z3.string().min(8).max(128)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success || parsed.data.newPassword !== parsed.data.confirmPassword) {
      return res.status(400).json({
        error: "Passwords must match and be at least 8 characters."
      });
    }
    const ownerEmail = req.dbUser?.email || "";
    const passwordHash = hashOwnerPassword(parsed.data.newPassword);
    await updateClaimedOwnerPassword(ownerEmail, passwordHash);
    await writeAuditLog({
      actorUid: req.dbUser?.uid,
      actorEmail: ownerEmail,
      action: "UPDATE_OWNER_PASSWORD",
      targetResource: "users",
      ipHash: hashClientIp(req.ip || "unknown")
    });
    res.json({ updated: true });
  });
  app2.get("/api/admin/overview", requireAdmin, async (_req, res) => {
    try {
      const data = await getAdminOverview();
      res.json({
        ...data,
        storageInfo: {
          provider: getStorageProviderName(),
          database: getDatabaseProviderName(),
          runtime: isVercelRuntime() ? "vercel" : "node"
        }
      });
    } catch (error) {
      console.error("Admin overview error:", error);
      res.status(500).json({ error: "Unable to load admin overview." });
    }
  });
  app2.post("/api/admin/system/sync-db", requireAdmin, async (req, res) => {
    try {
      await ensureInitialSeedData();
      await writeAuditLog({
        actorUid: req.dbUser?.uid,
        actorEmail: req.dbUser?.email,
        action: "SYNC_DATABASE_SCHEMA",
        targetResource: getDatabaseProviderName(),
        ipHash: hashClientIp(req.ip || "unknown")
      });
      res.json({
        synced: true,
        provider: getStorageProviderName(),
        database: getDatabaseProviderName(),
        runtime: isVercelRuntime() ? "vercel" : "node"
      });
    } catch (error) {
      console.error("Database sync failed:", error);
      res.status(500).json({ error: "Database verification failed." });
    }
  });
  app2.put("/api/admin/settings", requireAdmin, async (req, res) => {
    const parsed = settingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid settings fields provided." });
    }
    const sanitized = {};
    for (const [key, val] of Object.entries(parsed.data)) {
      if (typeof val === "string") {
        sanitized[key] = key.endsWith("Url") ? val.trim() : sanitizePlainText(val);
      }
    }
    try {
      const updated = await updateSiteSettingsRecord(sanitized);
      await writeAuditLog({
        actorUid: req.dbUser?.uid,
        actorEmail: req.dbUser?.email,
        action: "UPDATE_SITE_SETTINGS",
        targetResource: "site_settings",
        ipHash: hashClientIp(req.ip || "unknown"),
        details: `Updated fields: ${Object.keys(sanitized).join(", ")}`
      });
      void syncStaticSitemapsInBackground(req);
      res.json(updated);
    } catch (error) {
      console.error("Settings update error:", error);
      res.status(500).json({ error: "Failed to update settings." });
    }
  });
  app2.put("/api/admin/site-content", requireAdmin, async (req, res) => {
    const parsed = extendedSiteContentSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid website content configuration." });
    }
    const d = parsed.data;
    const sanitizedPayload = {};
    if (d.logoUrl !== void 0 && d.logoUrl !== "") sanitizedPayload.logoUrl = d.logoUrl.trim();
    if (d.availabilityText !== void 0) sanitizedPayload.availabilityText = sanitizePlainText(d.availabilityText);
    if (d.showAvailabilityDot !== void 0) sanitizedPayload.showAvailabilityDot = d.showAvailabilityDot;
    if (d.heroPortraitUrl !== void 0 && d.heroPortraitUrl !== "") sanitizedPayload.heroPortraitUrl = d.heroPortraitUrl.trim();
    if (d.deskWorkspaceUrl !== void 0 && d.deskWorkspaceUrl !== "") sanitizedPayload.deskWorkspaceUrl = d.deskWorkspaceUrl.trim();
    if (d.heroStickers !== void 0) {
      sanitizedPayload.heroStickers = d.heroStickers.map((s) => sanitizePlainText(s)).filter(Boolean);
    }
    if (d.heroShowcases !== void 0) {
      sanitizedPayload.heroShowcases = d.heroShowcases.map((s) => ({
        ...s,
        id: sanitizePlainText(s.id),
        title: sanitizePlainText(s.title),
        subtitle: sanitizePlainText(s.subtitle),
        category: sanitizePlainText(s.category),
        metrics: s.metrics.map((m) => sanitizePlainText(m)).filter(Boolean),
        description: sanitizePlainText(s.description)
      }));
    }
    if (d.aboutIntro !== void 0) sanitizedPayload.aboutIntro = sanitizePlainText(d.aboutIntro);
    if (d.aboutHighlights !== void 0) {
      sanitizedPayload.aboutHighlights = d.aboutHighlights.map((h) => sanitizePlainText(h)).filter(Boolean);
    }
    if (d.aboutOutro !== void 0) sanitizedPayload.aboutOutro = sanitizePlainText(d.aboutOutro);
    if (d.yearsExperience !== void 0) sanitizedPayload.yearsExperience = d.yearsExperience;
    if (d.aboutSkills !== void 0) {
      sanitizedPayload.aboutSkills = d.aboutSkills.map((sk) => ({
        title: sanitizePlainText(sk.title),
        description: sanitizePlainText(sk.description)
      }));
    }
    if (d.careerTracks !== void 0) {
      sanitizedPayload.careerTracks = d.careerTracks.map((tr) => ({
        ...tr,
        org: sanitizePlainText(tr.org),
        role: sanitizePlainText(tr.role),
        period: sanitizePlainText(tr.period),
        summary: sanitizePlainText(tr.summary),
        focusAreas: tr.focusAreas.map((f) => sanitizePlainText(f)).filter(Boolean)
      }));
    }
    if (d.servicesBadge !== void 0) sanitizedPayload.servicesBadge = sanitizePlainText(d.servicesBadge);
    if (d.servicesHeadline !== void 0) {
      sanitizedPayload.servicesHeadline = d.servicesHeadline.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, " ").replace(/[<>]/g, "").trim();
    }
    if (d.servicesSummary !== void 0) sanitizedPayload.servicesSummary = sanitizePlainText(d.servicesSummary);
    if (d.featuredBrands !== void 0) {
      sanitizedPayload.featuredBrands = d.featuredBrands.map((b) => sanitizePlainText(b)).filter(Boolean);
    }
    if (d.coreServices !== void 0) {
      sanitizedPayload.coreServices = d.coreServices.map((svc) => ({
        ...svc,
        number: sanitizePlainText(svc.number),
        title: sanitizePlainText(svc.title),
        titleTop: sanitizePlainText(svc.titleTop || svc.title.split(" ")[0] || svc.title),
        titleBottom: sanitizePlainText(svc.titleBottom || svc.title.split(" ").slice(1).join(" ")),
        description: sanitizePlainText(svc.description),
        timeline: sanitizePlainText(svc.timeline),
        idealFor: sanitizePlainText(svc.idealFor),
        deliverables: svc.deliverables.map((del) => ({
          name: sanitizePlainText(del.name),
          summary: sanitizePlainText(del.summary),
          timeline: sanitizePlainText(del.timeline)
        }))
      }));
    }
    if (d.testimonialsHeading !== void 0) {
      sanitizedPayload.testimonialsHeading = sanitizePlainText(d.testimonialsHeading);
    }
    if (d.testimonials !== void 0) {
      sanitizedPayload.testimonials = d.testimonials.map((t) => ({
        id: sanitizePlainText(t.id),
        quote: sanitizePlainText(t.quote),
        name: sanitizePlainText(t.name),
        role: sanitizePlainText(t.role),
        avatar: t.avatar.trim()
      }));
    }
    if (d.ctaTitle !== void 0) sanitizedPayload.ctaTitle = sanitizePlainText(d.ctaTitle);
    if (d.ctaDescription !== void 0) sanitizedPayload.ctaDescription = sanitizePlainText(d.ctaDescription);
    if (d.ctaButtonText !== void 0) sanitizedPayload.ctaButtonText = sanitizePlainText(d.ctaButtonText);
    if (d.footerServicesLine !== void 0) sanitizedPayload.footerServicesLine = sanitizePlainText(d.footerServicesLine);
    if (d.footerInviteTitle !== void 0) sanitizedPayload.footerInviteTitle = sanitizePlainText(d.footerInviteTitle);
    if (d.footerBio !== void 0) sanitizedPayload.footerBio = sanitizePlainText(d.footerBio);
    if (d.faqs !== void 0) {
      sanitizedPayload.faqs = d.faqs.map((fq) => ({
        question: sanitizePlainText(fq.question),
        answer: sanitizePlainText(fq.answer)
      }));
    }
    if (d.sectionVisibility !== void 0) {
      sanitizedPayload.sectionVisibility = d.sectionVisibility;
    }
    try {
      const updated = await updateExtendedSiteContentRecord(sanitizedPayload);
      await writeAuditLog({
        actorUid: req.dbUser?.uid,
        actorEmail: req.dbUser?.email,
        action: "UPDATE_SITE_CONTENT",
        targetResource: "site_content",
        ipHash: hashClientIp(req.ip || "unknown"),
        details: `Updated sections: ${Object.keys(sanitizedPayload).join(", ")}`
      });
      res.json(updated);
    } catch (error) {
      console.error("Extended site content update error:", error);
      res.status(500).json({ error: "Failed to update website sections." });
    }
  });
  function buildSanitizedProjectInput(parsedData) {
    return {
      title: sanitizePlainText(parsedData.title),
      quarter: sanitizePlainText(parsedData.quarter),
      category: parsedData.category,
      summary: sanitizePlainText(parsedData.summary),
      tagline: sanitizePlainText(parsedData.tagline),
      client: sanitizePlainText(parsedData.client),
      role: sanitizePlainText(parsedData.role),
      icon: parsedData.icon ? sanitizePlainText(parsedData.icon) : void 0,
      accentColor: parsedData.accentColor,
      fontName: parsedData.fontName ? sanitizePlainText(parsedData.fontName) : void 0,
      featured: parsedData.featured,
      headlineMockup: parsedData.headlineMockup ? sanitizePlainText(parsedData.headlineMockup) : void 0,
      sublineMockup: parsedData.sublineMockup ? sanitizePlainText(parsedData.sublineMockup) : void 0,
      deliverables: parsedData.deliverables?.map((d) => sanitizePlainText(d)).filter(Boolean),
      outcomes: parsedData.outcomes?.map((o) => ({
        label: sanitizePlainText(o.label),
        value: sanitizePlainText(o.value)
      })).filter((o) => o.label && o.value),
      challenge: parsedData.challenge !== void 0 ? sanitizePlainText(parsedData.challenge) : void 0,
      solution: parsedData.solution !== void 0 ? sanitizePlainText(parsedData.solution) : void 0,
      overviewPoints: parsedData.overviewPoints?.map((pt) => sanitizePlainText(pt)).filter(Boolean),
      executionNotes: parsedData.executionNotes?.map((note) => sanitizePlainText(note)).filter(Boolean),
      resultsSummary: parsedData.resultsSummary !== void 0 ? sanitizePlainText(parsedData.resultsSummary) : void 0,
      resultHighlights: parsedData.resultHighlights?.map((h) => sanitizePlainText(h)).filter(Boolean),
      coverImage: parsedData.coverImage !== void 0 ? parsedData.coverImage.trim() : void 0,
      caseStudyImages: parsedData.caseStudyImages?.map((media) => ({
        url: media.url.trim(),
        caption: media.caption ? sanitizePlainText(media.caption) : "",
        width: media.width,
        height: media.height,
        sizeBytes: media.sizeBytes
      })),
      liveUrl: parsedData.liveUrl !== void 0 ? parsedData.liveUrl.trim() : void 0
    };
  }
  app2.post("/api/admin/projects", requireAdmin, async (req, res) => {
    const parsed = projectWriteSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid project payload." });
    }
    try {
      const created = await createProjectRecord(buildSanitizedProjectInput(parsed.data));
      await writeAuditLog({
        actorUid: req.dbUser?.uid,
        actorEmail: req.dbUser?.email,
        action: "CREATE_PROJECT",
        targetResource: `projects/${created.id}`,
        ipHash: hashClientIp(req.ip || "unknown"),
        details: created.title
      });
      void syncStaticSitemapsInBackground(req);
      res.status(201).json(created);
    } catch (error) {
      console.error("Project creation error:", error);
      res.status(500).json({ error: "Failed to create project." });
    }
  });
  app2.put(
    "/api/admin/projects/:id",
    requireAdmin,
    async (req, res) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid project identifier." });
      }
      const parsed = projectWriteSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid project update payload." });
      }
      try {
        const updated = await updateProjectRecord(id, buildSanitizedProjectInput(parsed.data));
        if (!updated) {
          return res.status(404).json({ error: "Project not found." });
        }
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: "UPDATE_PROJECT",
          targetResource: `projects/${updated.id}`,
          ipHash: hashClientIp(req.ip || "unknown"),
          details: updated.title
        });
        void syncStaticSitemapsInBackground(req);
        res.json(updated);
      } catch (error) {
        console.error("Project update error:", error);
        res.status(500).json({ error: "Failed to update project." });
      }
    }
  );
  app2.delete(
    "/api/admin/projects/:id",
    requireAdmin,
    async (req, res) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid project identifier." });
      }
      try {
        const removed = await deleteProjectRecord(id);
        if (!removed) {
          return res.status(404).json({ error: "Project not found." });
        }
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: "DELETE_PROJECT",
          targetResource: `projects/${removed.slug}`,
          ipHash: hashClientIp(req.ip || "unknown")
        });
        void syncStaticSitemapsInBackground(req);
        res.json({ deleted: true });
      } catch (error) {
        console.error("Project deletion error:", error);
        res.status(500).json({ error: "Failed to delete project." });
      }
    }
  );
  app2.post("/api/admin/posts", requireAdmin, async (req, res) => {
    const parsed = blogCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid blog article details." });
    }
    const imageTrimmed = parsed.data.image.trim();
    if (!imageTrimmed.startsWith("/uploads/") && !imageTrimmed.startsWith("/src/assets/") && !imageTrimmed.startsWith("https://")) {
      return res.status(400).json({
        error: "Image path must be a verified studio upload or HTTPS URL."
      });
    }
    try {
      const created = await createBlogPostRecord({
        title: sanitizePlainText(parsed.data.title),
        excerpt: sanitizePlainText(parsed.data.excerpt),
        category: parsed.data.category,
        readTime: sanitizePlainText(parsed.data.readTime),
        image: imageTrimmed,
        bodyParagraph: sanitizePlainText(parsed.data.bodyParagraph),
        pullQuote: sanitizePlainText(parsed.data.pullQuote),
        seoTitle: parsed.data.seoTitle ? sanitizePlainText(parsed.data.seoTitle) : void 0,
        seoDescription: parsed.data.seoDescription ? sanitizePlainText(parsed.data.seoDescription) : void 0
      });
      await writeAuditLog({
        actorUid: req.dbUser?.uid,
        actorEmail: req.dbUser?.email,
        action: "PUBLISH_BLOG_POST",
        targetResource: `blog_posts/${created.id}`,
        ipHash: hashClientIp(req.ip || "unknown"),
        details: created.title
      });
      void syncStaticSitemapsInBackground(req);
      res.status(201).json(created);
    } catch (error) {
      console.error("Blog creation error:", error);
      res.status(500).json({ error: "Failed to publish article." });
    }
  });
  app2.patch(
    "/api/admin/posts/:id",
    requireAdmin,
    async (req, res) => {
      const id = Number(req.params.id);
      const published = Boolean(req.body?.published);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid post identifier." });
      }
      try {
        const updated = await toggleBlogPublishedRecord(id, published);
        if (!updated) {
          return res.status(404).json({ error: "Article not found." });
        }
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: "TOGGLE_POST_VISIBILITY",
          targetResource: `blog_posts/${updated.slug}`,
          ipHash: hashClientIp(req.ip || "unknown"),
          details: `published=${published}`
        });
        void syncStaticSitemapsInBackground(req);
        res.json({ id: updated.id, published: updated.published });
      } catch (error) {
        console.error("Post visibility toggle error:", error);
        res.status(500).json({ error: "Failed to update article." });
      }
    }
  );
  app2.put(
    "/api/admin/posts/:id",
    requireAdmin,
    async (req, res) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid post identifier." });
      }
      const parsed = blogCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid blog article update details." });
      }
      try {
        const updated = await updateBlogPostRecord(id, {
          title: sanitizePlainText(parsed.data.title),
          excerpt: sanitizePlainText(parsed.data.excerpt),
          category: parsed.data.category,
          readTime: sanitizePlainText(parsed.data.readTime),
          image: parsed.data.image.trim(),
          bodyParagraph: sanitizePlainText(parsed.data.bodyParagraph),
          pullQuote: sanitizePlainText(parsed.data.pullQuote),
          takeaways: parsed.data.takeaways?.map((t) => sanitizePlainText(t)).filter(Boolean),
          seoTitle: parsed.data.seoTitle ? sanitizePlainText(parsed.data.seoTitle) : void 0,
          seoDescription: parsed.data.seoDescription ? sanitizePlainText(parsed.data.seoDescription) : void 0,
          published: parsed.data.published
        });
        if (!updated) {
          return res.status(404).json({ error: "Article not found." });
        }
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: "UPDATE_BLOG_POST",
          targetResource: `blog_posts/${updated.id}`,
          ipHash: hashClientIp(req.ip || "unknown"),
          details: updated.title
        });
        void syncStaticSitemapsInBackground(req);
        res.json(updated);
      } catch (error) {
        console.error("Blog update error:", error);
        res.status(500).json({ error: "Failed to update article." });
      }
    }
  );
  app2.delete(
    "/api/admin/posts/:id",
    requireAdmin,
    async (req, res) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid post identifier." });
      }
      try {
        const deleted = await deleteBlogPostRecord(id);
        if (!deleted) {
          return res.status(404).json({ error: "Article not found." });
        }
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: "DELETE_BLOG_POST",
          targetResource: `blog_posts/${deleted.slug}`,
          ipHash: hashClientIp(req.ip || "unknown"),
          details: deleted.title
        });
        void syncStaticSitemapsInBackground(req);
        res.json({ deleted: true });
      } catch (error) {
        console.error("Blog delete error:", error);
        res.status(500).json({ error: "Failed to delete article." });
      }
    }
  );
  app2.delete(
    "/api/admin/subscribers/:id",
    requireAdmin,
    async (req, res) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid subscriber identifier." });
      }
      try {
        const deleted = await deleteNewsletterSubscriberRecord(id);
        if (!deleted) {
          return res.status(404).json({ error: "Subscriber not found." });
        }
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: "DELETE_SUBSCRIBER",
          targetResource: `newsletter_subscribers/${id}`,
          ipHash: hashClientIp(req.ip || "unknown")
        });
        res.json({ deleted: true });
      } catch (error) {
        console.error("Subscriber delete error:", error);
        res.status(500).json({ error: "Failed to delete subscriber." });
      }
    }
  );
  app2.patch(
    "/api/admin/enquiries/:id",
    requireAdmin,
    async (req, res) => {
      const id = Number(req.params.id);
      const status = z3.enum(["new", "reviewed", "replied", "archived"]).safeParse(req.body?.status);
      if (!Number.isInteger(id) || id <= 0 || !status.success) {
        return res.status(400).json({ error: "Invalid enquiry update request." });
      }
      try {
        const updated = await updateEnquiryStatusRecord(id, status.data);
        if (!updated) {
          return res.status(404).json({ error: "Enquiry not found." });
        }
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: "UPDATE_ENQUIRY_STATUS",
          targetResource: `enquiries/${id}`,
          ipHash: hashClientIp(req.ip || "unknown"),
          details: status.data
        });
        res.json(updated);
      } catch (error) {
        console.error("Enquiry status update error:", error);
        res.status(500).json({ error: "Failed to update enquiry." });
      }
    }
  );
  app2.delete(
    "/api/admin/enquiries/:id",
    requireAdmin,
    async (req, res) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid enquiry identifier." });
      }
      try {
        const deleted = await deleteEnquiryRecord(id);
        if (!deleted) {
          return res.status(404).json({ error: "Enquiry not found." });
        }
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: "DELETE_ENQUIRY",
          targetResource: `enquiries/${id}`,
          ipHash: hashClientIp(req.ip || "unknown")
        });
        res.json({ deleted: true });
      } catch (error) {
        console.error("Enquiry deletion error:", error);
        res.status(500).json({ error: "Failed to delete enquiry." });
      }
    }
  );
  app2.post(
    "/api/admin/trusted-companies",
    requireAdmin,
    async (req, res) => {
      const parsed = trustedCompanyWriteSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid trusted company payload." });
      }
      try {
        const created = await createTrustedCompanyRecord({
          name: sanitizePlainText(parsed.data.name),
          logoUrl: parsed.data.logoUrl.trim(),
          websiteUrl: parsed.data.websiteUrl?.trim() || "",
          category: sanitizePlainText(parsed.data.category || "Partner"),
          sortOrder: parsed.data.sortOrder ?? 0
        });
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: "CREATE_TRUSTED_COMPANY",
          targetResource: `trusted_companies/${created.id}`,
          ipHash: hashClientIp(req.ip || "unknown"),
          details: created.name
        });
        res.status(201).json(created);
      } catch (error) {
        console.error("Trusted company creation error:", error);
        res.status(500).json({ error: "Failed to add trusted company." });
      }
    }
  );
  app2.delete(
    "/api/admin/trusted-companies/:id",
    requireAdmin,
    async (req, res) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid trusted company identifier." });
      }
      try {
        const deleted = await deleteTrustedCompanyRecord(id);
        if (!deleted) {
          return res.status(404).json({ error: "Trusted company not found." });
        }
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: "DELETE_TRUSTED_COMPANY",
          targetResource: `trusted_companies/${id}`,
          ipHash: hashClientIp(req.ip || "unknown"),
          details: deleted.name
        });
        res.json({ deleted: true });
      } catch (error) {
        console.error("Trusted company deletion error:", error);
        res.status(500).json({ error: "Failed to remove trusted company." });
      }
    }
  );
  app2.post("/api/admin/media/blob", async (req, res) => {
    if (!hasVercelBlobToken()) {
      return res.status(503).json({
        error: "Vercel Blob storage is not configured on this server."
      });
    }
    const body = req.body;
    try {
      const jsonResponse = await handleUpload({
        body,
        request: req,
        onBeforeGenerateToken: async (pathname) => {
          const authResult = await verifyAdminFromAuthHeader(
            req.headers.authorization
          );
          const cleanPath = sanitizePlainText(pathname).replace(/^\/+/, "");
          if (!cleanPath.startsWith("portfolio/") || cleanPath.includes("..")) {
            throw new Error("Uploads must stay inside portfolio/ directory.");
          }
          return {
            allowedContentTypes: [
              "image/png",
              "image/jpeg",
              "image/jpg",
              "image/webp",
              "image/gif"
            ],
            maximumSizeInBytes: MAX_CASE_MEDIA_BYTES,
            addRandomSuffix: true,
            tokenPayload: JSON.stringify({
              uid: authResult.uid,
              email: authResult.email
            })
          };
        },
        onUploadCompleted: async ({ blob, tokenPayload }) => {
          let actorUid = "";
          let actorEmail = "";
          try {
            const parsedPayload = JSON.parse(tokenPayload || "{}");
            actorUid = parsedPayload.uid || "";
            actorEmail = parsedPayload.email || "";
          } catch {
          }
          await writeAuditLog({
            actorUid,
            actorEmail,
            action: "UPLOAD_CASE_MEDIA_BLOB",
            targetResource: blob.url,
            ipHash: "vercel-blob",
            details: `Pathname: ${blob.pathname}`
          });
        }
      });
      return res.status(200).json(jsonResponse);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Blob upload failed.";
      const status = msg.startsWith("Unauthorized") || msg.startsWith("Access denied") ? 403 : 400;
      return res.status(status).json({ error: msg });
    }
  });
  app2.post(
    "/api/admin/media/init",
    requireAdmin,
    async (req, res) => {
      const parsed = mediaInitSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: "Only PNG, JPEG, WEBP, or GIF images up to 100 MB are permitted."
        });
      }
      if (hasVercelBlobToken()) {
        return res.status(201).json({
          mode: "vercel-blob",
          clientUploadUrl: "/api/admin/media/blob",
          maxBytes: MAX_CASE_MEDIA_BYTES
        });
      }
      if (hasSupabaseStorage()) {
        try {
          const signed = await createSupabaseSignedUploadUrl({
            filename: sanitizePlainText(parsed.data.filename)
          });
          return res.status(201).json({
            mode: "supabase-storage",
            signedUploadUrl: signed.uploadUrl,
            publicUrl: signed.publicUrl,
            maxBytes: MAX_CASE_MEDIA_BYTES
          });
        } catch (err) {
          console.error("Supabase storage init failed:", err);
          return res.status(500).json({
            error: err instanceof Error ? err.message : "Unable to initialize Supabase storage upload."
          });
        }
      }
      if (isVercelRuntime()) {
        return res.status(503).json({
          error: "Cloud storage is not connected. Add BLOB_READ_WRITE_TOKEN (Vercel Blob) or SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in environment settings."
        });
      }
      const uploadId = crypto5.randomUUID();
      const tempPath = path.resolve(UPLOAD_TMP_DIR, `${uploadId}.part`);
      if (!tempPath.startsWith(UPLOAD_TMP_DIR + path.sep)) {
        return res.status(400).json({ error: "Invalid upload storage path." });
      }
      try {
        fs.mkdirSync(UPLOAD_TMP_DIR, { recursive: true });
        fs.writeFileSync(tempPath, Buffer.alloc(0));
        uploadSessions.set(uploadId, {
          uploadId,
          uid: req.dbUser?.uid || "",
          filename: sanitizePlainText(parsed.data.filename),
          totalSize: parsed.data.totalSize,
          bytesReceived: 0,
          nextChunkIndex: 0,
          tempPath,
          createdAt: Date.now()
        });
        res.status(201).json({
          mode: "chunked",
          uploadId,
          chunkSize: MEDIA_CHUNK_SIZE,
          maxBytes: MAX_CASE_MEDIA_BYTES
        });
      } catch (error) {
        console.error("Upload session init failed:", error);
        res.status(500).json({ error: "Unable to initialize upload session." });
      }
    }
  );
  app2.post(
    "/api/admin/media/chunk/:uploadId",
    requireAdmin,
    express.raw({ type: "application/octet-stream", limit: "7mb" }),
    (req, res) => {
      const idCheck = z3.string().uuid().safeParse(req.params.uploadId);
      if (!idCheck.success) {
        return res.status(400).json({ error: "Invalid upload session identifier." });
      }
      const session = uploadSessions.get(idCheck.data);
      if (!session || session.uid !== (req.dbUser?.uid || "")) {
        return res.status(404).json({ error: "Upload session expired or not found." });
      }
      const chunkIndexHeader = req.headers["x-chunk-index"];
      const chunkIndex = Number(
        Array.isArray(chunkIndexHeader) ? chunkIndexHeader[0] : chunkIndexHeader
      );
      if (!Number.isInteger(chunkIndex) || chunkIndex !== session.nextChunkIndex) {
        return res.status(409).json({
          error: "Upload chunk sequence mismatch. Please retry the upload."
        });
      }
      const chunkBuffer = req.body;
      if (!Buffer.isBuffer(chunkBuffer) || chunkBuffer.length === 0) {
        return res.status(400).json({ error: "Empty media chunk received." });
      }
      if (session.bytesReceived + chunkBuffer.length > session.totalSize) {
        return res.status(400).json({ error: "Uploaded data exceeds declared file size." });
      }
      try {
        fs.appendFileSync(session.tempPath, chunkBuffer);
        session.bytesReceived += chunkBuffer.length;
        session.nextChunkIndex += 1;
        res.json({
          chunkIndex,
          receivedBytes: session.bytesReceived,
          totalSize: session.totalSize
        });
      } catch (error) {
        console.error("Chunk write failed:", error);
        res.status(500).json({ error: "Failed to append media chunk." });
      }
    }
  );
  app2.post(
    "/api/admin/media/complete/:uploadId",
    requireAdmin,
    async (req, res) => {
      const idCheck = z3.string().uuid().safeParse(req.params.uploadId);
      if (!idCheck.success) {
        return res.status(400).json({ error: "Invalid upload session identifier." });
      }
      const session = uploadSessions.get(idCheck.data);
      if (!session || session.uid !== (req.dbUser?.uid || "")) {
        return res.status(404).json({ error: "Upload session not found." });
      }
      const cleanupTemp = () => {
        uploadSessions.delete(session.uploadId);
        try {
          if (fs.existsSync(session.tempPath)) {
            fs.unlinkSync(session.tempPath);
          }
        } catch {
        }
      };
      if (session.bytesReceived !== session.totalSize) {
        cleanupTemp();
        return res.status(400).json({
          error: "Upload incomplete before finalization. Please try uploading again."
        });
      }
      try {
        const headerBuf = Buffer.alloc(16);
        const fd = fs.openSync(session.tempPath, "r");
        try {
          fs.readSync(fd, headerBuf, 0, 16, 0);
        } finally {
          fs.closeSync(fd);
        }
        const detectedExt = detectImageType(headerBuf);
        if (!detectedExt) {
          cleanupTemp();
          return res.status(400).json({
            error: "Image signature verification failed. Please upload a genuine PNG, JPG, WEBP, or GIF file."
          });
        }
        fs.mkdirSync(UPLOAD_DIR, { recursive: true });
        const safeName = `${crypto5.randomUUID()}.${detectedExt}`;
        const resolvedPath = path.resolve(UPLOAD_DIR, safeName);
        if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
          cleanupTemp();
          return res.status(400).json({ error: "Invalid storage path." });
        }
        try {
          fs.renameSync(session.tempPath, resolvedPath);
        } catch (moveErr) {
          if (moveErr.code === "EXDEV") {
            fs.copyFileSync(session.tempPath, resolvedPath);
            fs.unlinkSync(session.tempPath);
          } else {
            throw moveErr;
          }
        }
        uploadSessions.delete(session.uploadId);
        const publicUrl = `/uploads/${safeName}`;
        await writeAuditLog({
          actorUid: req.dbUser?.uid,
          actorEmail: req.dbUser?.email,
          action: "UPLOAD_CASE_MEDIA",
          targetResource: publicUrl,
          ipHash: hashClientIp(req.ip || "unknown"),
          details: `Original: ${session.filename} (${session.totalSize} bytes)`
        });
        res.status(201).json({
          url: publicUrl,
          sizeBytes: session.totalSize,
          ext: detectedExt
        });
      } catch (error) {
        cleanupTemp();
        console.error("Upload completion failed:", error);
        res.status(500).json({ error: "Failed to store uploaded image." });
      }
    }
  );
  app2.delete(
    "/api/admin/media/abort/:uploadId",
    requireAdmin,
    (req, res) => {
      const idCheck = z3.string().uuid().safeParse(req.params.uploadId);
      if (!idCheck.success) {
        return res.status(400).json({ error: "Invalid upload session identifier." });
      }
      const session = uploadSessions.get(idCheck.data);
      if (session && session.uid === (req.dbUser?.uid || "")) {
        uploadSessions.delete(idCheck.data);
        try {
          if (fs.existsSync(session.tempPath)) {
            fs.unlinkSync(session.tempPath);
          }
        } catch {
        }
      }
      res.json({ aborted: true });
    }
  );
  app2.post("/api/admin/upload", requireAdmin, async (req, res) => {
    const parsed = uploadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid upload request." });
    }
    const match = parsed.data.dataUrl.match(
      /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/
    );
    if (!match) {
      return res.status(400).json({
        error: "Only PNG, JPEG, WEBP, and GIF images are permitted."
      });
    }
    const buffer = Buffer.from(match[2], "base64");
    if (buffer.length === 0 || buffer.length > 2 * 1024 * 1024) {
      return res.status(400).json({
        error: "Uploaded image must be smaller than 2 MB."
      });
    }
    const detectedExt = detectImageType(buffer);
    if (!detectedExt) {
      return res.status(400).json({
        error: "Image signature verification failed. Please upload a genuine PNG, JPG, WEBP, or GIF file."
      });
    }
    const safeName = `${crypto5.randomUUID()}.${detectedExt}`;
    try {
      let publicUrl = "";
      if (hasVercelBlobToken()) {
        const blob = await put(`portfolio/${safeName}`, buffer, {
          access: "public",
          contentType: mimeTypeForExt(detectedExt),
          addRandomSuffix: true
        });
        publicUrl = blob.url;
      } else if (hasSupabaseStorage()) {
        const supabaseUrl = process.env.SUPABASE_URL.replace(/\/+$/, "");
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY.trim();
        const bucket = (process.env.SUPABASE_STORAGE_BUCKET || "portfolio-media").trim();
        await ensureSupabaseBucketExists(supabaseUrl, serviceRoleKey, bucket);
        const objectPath = `uploads/${safeName}`;
        const upRes = await fetch(
          `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${objectPath}`,
          {
            method: "POST",
            headers: {
              "Content-Type": mimeTypeForExt(detectedExt),
              Authorization: `Bearer ${serviceRoleKey}`,
              apikey: serviceRoleKey
            },
            body: buffer
          }
        );
        if (!upRes.ok) {
          throw new Error("Failed to upload image to Supabase Storage.");
        }
        publicUrl = `${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${objectPath}`;
      } else {
        if (isVercelRuntime()) {
          return res.status(503).json({
            error: "Cloud storage is not connected. Add BLOB_READ_WRITE_TOKEN or SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY."
          });
        }
        fs.mkdirSync(UPLOAD_DIR, { recursive: true });
        const resolvedPath = path.resolve(UPLOAD_DIR, safeName);
        if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
          return res.status(400).json({ error: "Invalid storage path." });
        }
        fs.writeFileSync(resolvedPath, buffer);
        publicUrl = `/uploads/${safeName}`;
      }
      await writeAuditLog({
        actorUid: req.dbUser?.uid,
        actorEmail: req.dbUser?.email,
        action: "UPLOAD_APPROVED_IMAGE",
        targetResource: publicUrl,
        ipHash: hashClientIp(req.ip || "unknown"),
        details: `Original: ${sanitizePlainText(parsed.data.filename)} (${buffer.length} bytes)`
      });
      res.status(201).json({ url: publicUrl });
    } catch (error) {
      console.error("Upload save failed:", error);
      res.status(500).json({ error: "Failed to store uploaded image." });
    }
  });
  registerGeoRoutes(app2);
  registerUpworkRoutes(app2);
  if (isVercelRuntime()) {
    let cachedDistHtml = null;
    app2.get("*", async (req, res, next) => {
      if (req.path.startsWith("/api/") || req.path === "/api" || req.path.startsWith("/assets/") || req.path.startsWith("/src/assets/") || req.path.startsWith("/uploads/")) {
        return next();
      }
      const lastSegment = (req.path.split("/").pop() || "").trim();
      if (lastSegment.includes(".")) {
        return res.status(404).type("text/plain").send("Not Found");
      }
      const known = await isKnownSpaPageRoute(req.path);
      if (!known) {
        res.setHeader("X-Robots-Tag", "noindex, nofollow");
      }
      if (!cachedDistHtml) {
        const distHtmlPath = path.resolve(process.cwd(), "dist/index.html");
        if (fs.existsSync(distHtmlPath)) {
          cachedDistHtml = fs.readFileSync(distHtmlPath, "utf-8");
        }
      }
      res.status(known ? 200 : 404).setHeader("Content-Type", "text/html; charset=utf-8");
      if (req.method === "HEAD") {
        return res.end();
      }
      if (cachedDistHtml) {
        const renderedHtml = await renderRouteMetaHtml(cachedDistHtml, req, known);
        return res.send(renderedHtml);
      }
      return res.send(
        `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${known ? "Shri Design" : "404 \u2014 Page Not Found | Shri Design"}</title></head><body><h1>${known ? "Shri Design" : "404 \u2014 Page Not Found"}</h1><p><a href="/">Return home</a></p></body></html>`
      );
    });
  }
  app2.use("/api", (_req, res) => {
    const requestId = typeof res.locals.requestId === "string" ? res.locals.requestId : void 0;
    res.status(404).json({ error: "API endpoint not found.", requestId });
  });
  app2.use("/api", (err, req, res, _next) => {
    const requestId = typeof res.locals.requestId === "string" ? res.locals.requestId : crypto5.randomUUID();
    console.error(
      JSON.stringify({
        level: "error",
        requestId,
        method: req.method,
        path: req.path,
        errorName: err?.name || "Error",
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      })
    );
    res.status(500).json({ error: "An unexpected server error occurred.", requestId });
  });
  return app2;
}

// api/index.ts
var app = createApp();
var index_default = app;
export {
  index_default as default
};
