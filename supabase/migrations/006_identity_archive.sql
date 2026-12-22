-- =====================================================
-- 006_identity_archive.sql
-- IdentityOS — Identity archive support
-- =====================================================

ALTER TABLE public.identities
ADD COLUMN IF NOT EXISTS archived boolean DEFAULT false;

-- Archived identities should not appear in public queries
-- Update the public read policy to exclude archived
DROP POLICY IF EXISTS "Anyone can view published identities" ON public.identities;

CREATE POLICY "Anyone can view published identities"
ON public.identities FOR SELECT TO public
USING (is_published = true AND visibility = 'public' AND archived = false);