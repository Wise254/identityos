-- =====================================================
-- 010_inbox_archive.sql
-- IdentityOS — Inbox archive support
-- =====================================================

ALTER TABLE public.contact_submissions
ADD COLUMN IF NOT EXISTS is_archived boolean DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_contact_submissions_archived
ON public.contact_submissions(identity_id, is_archived);