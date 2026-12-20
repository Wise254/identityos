-- =====================================================
-- 002_rls_policies.sql
-- IdentityOS — Row Level Security policies
-- Includes Phase 1 Step 4 audit fixes
-- =====================================================

-- ───────────────────────────────────────
-- PROFILES
-- ───────────────────────────────────────

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT TO authenticated
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile (non-admin fields)" ON public.profiles;
CREATE POLICY "Users can update own profile (non-admin fields)"
ON public.profiles FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (
  auth.uid() = id
  AND is_admin = (SELECT is_admin FROM public.profiles WHERE id = auth.uid())
);

-- ───────────────────────────────────────
-- IDENTITIES
-- ───────────────────────────────────────

DROP POLICY IF EXISTS "Anyone can view published identities" ON public.identities;
CREATE POLICY "Anyone can view published identities"
ON public.identities FOR SELECT TO public
USING (is_published = true AND visibility = 'public');

DROP POLICY IF EXISTS "Users can view own identities" ON public.identities;
CREATE POLICY "Users can view own identities"
ON public.identities FOR SELECT TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own identities" ON public.identities;
CREATE POLICY "Users can insert own identities"
ON public.identities FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own identities" ON public.identities;
CREATE POLICY "Users can update own identities"
ON public.identities FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own identities" ON public.identities;
CREATE POLICY "Users can delete own identities"
ON public.identities FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- ───────────────────────────────────────
-- PORTFOLIO PROJECTS
-- ───────────────────────────────────────

DROP POLICY IF EXISTS "Anyone can view published projects" ON public.portfolio_projects;
CREATE POLICY "Anyone can view published projects"
ON public.portfolio_projects FOR SELECT TO public
USING (
  is_published = true
  AND identity_id IN (
    SELECT id FROM public.identities
    WHERE is_published = true AND visibility = 'public'
  )
);

DROP POLICY IF EXISTS "Users can manage own projects" ON public.portfolio_projects;
CREATE POLICY "Users can manage own projects"
ON public.portfolio_projects FOR ALL TO authenticated
USING (
  identity_id IN (
    SELECT id FROM public.identities WHERE user_id = auth.uid()
  )
)
WITH CHECK (
  identity_id IN (
    SELECT id FROM public.identities WHERE user_id = auth.uid()
  )
);

-- ───────────────────────────────────────
-- BUSINESS CARDS
-- ───────────────────────────────────────

DROP POLICY IF EXISTS "Anyone can view published public cards" ON public.business_cards;
CREATE POLICY "Anyone can view published public cards"
ON public.business_cards FOR SELECT TO public
USING (is_published = true AND visibility = 'public');

DROP POLICY IF EXISTS "Users can view own cards" ON public.business_cards;
CREATE POLICY "Users can view own cards"
ON public.business_cards FOR SELECT TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage own cards" ON public.business_cards;
CREATE POLICY "Users can manage own cards"
ON public.business_cards FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- ───────────────────────────────────────
-- ANALYTICS EVENTS
-- ───────────────────────────────────────

DROP POLICY IF EXISTS "Anyone can insert analytics" ON public.analytics_events;
CREATE POLICY "Anyone can insert analytics"
ON public.analytics_events FOR INSERT TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view own analytics" ON public.analytics_events;
CREATE POLICY "Users can view own analytics"
ON public.analytics_events FOR SELECT TO authenticated
USING (
  identity_id IN (
    SELECT id FROM public.identities WHERE user_id = auth.uid()
  )
);

-- ───────────────────────────────────────
-- CONTACT SUBMISSIONS
-- ───────────────────────────────────────

DROP POLICY IF EXISTS "Anyone can submit contact" ON public.contact_submissions;
CREATE POLICY "Anyone can submit contact"
ON public.contact_submissions FOR INSERT TO public
WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view own contacts" ON public.contact_submissions;
CREATE POLICY "Users can view own contacts"
ON public.contact_submissions FOR ALL TO authenticated
USING (
  identity_id IN (
    SELECT id FROM public.identities WHERE user_id = auth.uid()
  )
);

-- ───────────────────────────────────────
-- DOMAINS
-- ───────────────────────────────────────

DROP POLICY IF EXISTS "Users can view own domains" ON public.domains;
CREATE POLICY "Users can view own domains"
ON public.domains FOR SELECT TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own domains" ON public.domains;
CREATE POLICY "Users can insert own domains"
ON public.domains FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own domains" ON public.domains;
CREATE POLICY "Users can update own domains"
ON public.domains FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own domains" ON public.domains;
CREATE POLICY "Users can delete own domains"
ON public.domains FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- ───────────────────────────────────────
-- CONTACT RATE LIMITS (locked — no direct anon access)
-- ───────────────────────────────────────

-- No policies on contact_rate_limits. Only the SECURITY DEFINER function
-- defined in migration 003 can read or write this table.