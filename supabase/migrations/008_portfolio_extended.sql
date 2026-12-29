-- =====================================================
-- 008_portfolio_extended.sql
-- IdentityOS — Extended portfolio case-study fields + ordering
-- =====================================================

ALTER TABLE public.portfolio_projects
ADD COLUMN IF NOT EXISTS client text,
ADD COLUMN IF NOT EXISTS problem text,
ADD COLUMN IF NOT EXISTS process text,
ADD COLUMN IF NOT EXISTS solution text,
ADD COLUMN IF NOT EXISTS results text,
ADD COLUMN IF NOT EXISTS sort_order int DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_portfolio_sort_order ON public.portfolio_projects(identity_id, sort_order);