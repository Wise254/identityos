-- =====================================================
-- 009_card_customization.sql
-- IdentityOS — Business card visual customization
-- =====================================================

ALTER TABLE public.business_cards
ADD COLUMN IF NOT EXISTS brand_color text DEFAULT '#7657F6',
ADD COLUMN IF NOT EXISTS background_color text DEFAULT '#FFFFFF',
ADD COLUMN IF NOT EXISTS accent_style text DEFAULT 'gradient';