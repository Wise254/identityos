-- =====================================================
-- 011_analytics_sessions.sql
-- IdentityOS — Visitor and session deduplication
-- =====================================================

ALTER TABLE public.analytics_events
ADD COLUMN IF NOT EXISTS visitor_id text,
ADD COLUMN IF NOT EXISTS session_id text;

CREATE INDEX IF NOT EXISTS idx_analytics_visitor ON public.analytics_events(identity_id, visitor_id);
CREATE INDEX IF NOT EXISTS idx_analytics_session ON public.analytics_events(identity_id, session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON public.analytics_events(created_at);