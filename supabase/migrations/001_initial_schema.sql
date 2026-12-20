-- =====================================================
-- 001_initial_schema.sql
-- IdentityOS — Initial database schema
-- Tables, triggers, and base RLS policies
-- =====================================================

-- ───────────────────────────────────────
-- PROFILES
-- ───────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name text,
  email text UNIQUE,
  avatar_url text,
  onboarding_completed boolean DEFAULT false,
  profession text,
  onboarding_goals text[] DEFAULT '{}'::text[],
  design_preference text,
  is_admin boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ───────────────────────────────────────
-- IDENTITIES
-- ───────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.identities (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  username text UNIQUE NOT NULL,
  full_name text,
  professional_title text,
  bio text,
  profile_image_url text,
  cover_image_url text,
  location text,
  contact_email text,
  is_published boolean DEFAULT false,
  visibility text DEFAULT 'public',
  template_id text DEFAULT 'the-founder',
  discoverable boolean DEFAULT false,
  skills text[] DEFAULT '{}'::text[],
  theme_config jsonb DEFAULT '{"accentColor": "#7657F6", "layout": "classic"}'::jsonb,
  website_document jsonb DEFAULT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ───────────────────────────────────────
-- PORTFOLIO PROJECTS
-- ───────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.portfolio_projects (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  identity_id uuid REFERENCES public.identities(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  slug text NOT NULL,
  short_description text,
  detailed_description text,
  featured_image_url text,
  category text,
  role text,
  duration text,
  live_url text,
  repo_url text,
  is_featured boolean DEFAULT false,
  is_published boolean DEFAULT true,
  tags text[] DEFAULT '{}'::text[],
  gallery_urls text[] DEFAULT '{}'::text[],
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(identity_id, slug)
);

-- ───────────────────────────────────────
-- BUSINESS CARDS
-- ───────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.business_cards (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  identity_id uuid REFERENCES public.identities(id) ON DELETE SET NULL,
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  title text,
  company text,
  email text,
  phone text,
  website text,
  location text,
  profile_image_url text,
  is_published boolean DEFAULT false,
  visibility text DEFAULT 'public' CHECK (visibility IN ('public', 'unlisted', 'private')),
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ───────────────────────────────────────
-- ANALYTICS EVENTS
-- ───────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.analytics_events (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  identity_id uuid REFERENCES public.identities(id) ON DELETE CASCADE NOT NULL,
  event_type text NOT NULL,
  path text,
  device_type text,
  country text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ───────────────────────────────────────
-- CONTACT SUBMISSIONS
-- ───────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  identity_id uuid REFERENCES public.identities(id) ON DELETE CASCADE NOT NULL,
  sender_name text NOT NULL,
  sender_email text NOT NULL,
  message text NOT NULL,
  is_read boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ───────────────────────────────────────
-- DOMAINS
-- ───────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.domains (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  identity_id uuid REFERENCES public.identities(id) ON DELETE CASCADE,
  domain text UNIQUE NOT NULL,
  verification_token text NOT NULL,
  verified boolean DEFAULT false,
  verified_at timestamp with time zone,
  status text DEFAULT 'pending',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ───────────────────────────────────────
-- CONTACT RATE LIMITS (locked table)
-- ───────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.contact_rate_limits (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  ip_hash text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ───────────────────────────────────────
-- INDEXES
-- ───────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_identities_user_id ON public.identities(user_id);
CREATE INDEX IF NOT EXISTS idx_identities_username ON public.identities(username);
CREATE INDEX IF NOT EXISTS idx_identities_published ON public.identities(is_published) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_identities_discoverable ON public.identities(discoverable) WHERE discoverable = true;
CREATE INDEX IF NOT EXISTS idx_portfolio_identity_id ON public.portfolio_projects(identity_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_slug ON public.portfolio_projects(identity_id, slug);
CREATE INDEX IF NOT EXISTS idx_cards_user_id ON public.business_cards(user_id);
CREATE INDEX IF NOT EXISTS idx_cards_slug ON public.business_cards(slug);
CREATE INDEX IF NOT EXISTS idx_analytics_identity_id ON public.analytics_events(identity_id);
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON public.analytics_events(created_at);
CREATE INDEX IF NOT EXISTS idx_contact_identity_id ON public.contact_submissions(identity_id);
CREATE INDEX IF NOT EXISTS idx_domains_domain ON public.domains(domain);
CREATE INDEX IF NOT EXISTS idx_rate_limits_ip_hash ON public.contact_rate_limits(ip_hash);
CREATE INDEX IF NOT EXISTS idx_rate_limits_created_at ON public.contact_rate_limits(created_at);

-- ───────────────────────────────────────
-- TRIGGERS
-- ───────────────────────────────────────

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger AS $$
BEGIN
  new.updated_at = now();
  RETURN new;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS handle_updated_at_profiles ON public.profiles;
CREATE TRIGGER handle_updated_at_profiles BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

DROP TRIGGER IF EXISTS handle_updated_at_identities ON public.identities;
CREATE TRIGGER handle_updated_at_identities BEFORE UPDATE ON public.identities
  FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

DROP TRIGGER IF EXISTS handle_updated_at_projects ON public.portfolio_projects;
CREATE TRIGGER handle_updated_at_projects BEFORE UPDATE ON public.portfolio_projects
  FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

DROP TRIGGER IF EXISTS handle_updated_at_cards ON public.business_cards;
CREATE TRIGGER handle_updated_at_cards BEFORE UPDATE ON public.business_cards
  FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

DROP TRIGGER IF EXISTS handle_updated_at_domains ON public.domains;
CREATE TRIGGER handle_updated_at_domains BEFORE UPDATE ON public.domains
  FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.email);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ───────────────────────────────────────
-- ENABLE RLS ON ALL TABLES
-- ───────────────────────────────────────

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.identities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_rate_limits ENABLE ROW LEVEL SECURITY;