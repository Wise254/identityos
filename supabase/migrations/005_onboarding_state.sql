-- =====================================================
-- 005_onboarding_state.sql
-- IdentityOS — Onboarding progress persistence
-- =====================================================

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS onboarding_state jsonb DEFAULT '{}'::jsonb;