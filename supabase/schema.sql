-- Complete PostgreSQL Schema for Supabase / Vercel Postgres (mirrors src/db/schema.ts)
-- Auto-created by src/db/repository.ts on first run, or paste into Supabase SQL Editor.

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

-- Only the trusted backend should access these tables directly.
ALTER TABLE IF EXISTS public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.trusted_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.geo_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.geo_tracking_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.geo_sro_audits ENABLE ROW LEVEL SECURITY;
