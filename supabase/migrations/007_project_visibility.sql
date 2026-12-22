-- =====================================================
-- 007_project_visibility.sql
-- IdentityOS — Project visibility + policy refinement
-- =====================================================

ALTER TABLE public.portfolio_projects
ADD COLUMN IF NOT EXISTS visibility text DEFAULT 'public'
CHECK (visibility IN ('public', 'unlisted', 'private'));

-- Refine the public read policy to also exclude private/unlisted
DROP POLICY IF EXISTS "Anyone can view published projects" ON public.portfolio_projects;

CREATE POLICY "Anyone can view published public projects"
ON public.portfolio_projects FOR SELECT TO public
USING (
  is_published = true
  AND (visibility = 'public' OR visibility IS NULL)
  AND identity_id IN (
    SELECT id FROM public.identities
    WHERE is_published = true AND visibility = 'public' AND archived = false
  )
);