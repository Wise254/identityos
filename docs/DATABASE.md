# IdentityOS — Database Schema

## Tables

### `profiles`
One-to-one with `auth.users`.
- `id` (uuid, PK, FK → auth.users)
- `full_name`, `email`, `avatar_url`
- `onboarding_completed` (boolean)
- `profession`, `onboarding_goals`, `design_preference`
- `created_at`, `updated_at`

**RLS:** Users can only SELECT/UPDATE their own profile.

---

### `identities`
Each identity is a public profile / website.
- `id` (uuid, PK)
- `user_id` (FK → profiles)
- `username` (unique, used in URL)
- `full_name`, `professional_title`, `bio`, `location`, `contact_email`
- `profile_image_url`, `cover_image_url`
- `is_published` (boolean), `visibility` (public/unlisted/private)
- `theme_config` (JSONB) — accent color, layout, font, radius, bgStyle
- `created_at`, `updated_at`

**RLS:**
- Anyone can read published public identities.
- Users can CRUD their own identities.

---

### `portfolio_projects`
- `id` (uuid, PK)
- `identity_id` (FK → identities)
- `title`, `slug`, `short_description`, `detailed_description`
- `featured_image_url`, `category`, `role`, `duration`
- `live_url`, `repo_url`
- `is_featured`, `is_published`
- `tags` (text[]), `gallery_urls` (text[])
- Unique constraint: `(identity_id, slug)`

**RLS:**
- Anyone can read published projects.
- Users can CRUD projects belonging to their identities.

---

### `business_cards`
- `id` (uuid, PK)
- `user_id` (FK → profiles)
- `slug` (unique, used in `/card/[slug]`)
- `name`, `title`, `company`, `email`, `phone`, `website`, `location`
- `profile_image_url`

**RLS:**
- Anyone can read cards.
- Users can CRUD their own cards.

---

### `analytics_events`
- `id` (uuid, PK)
- `identity_id` (FK → identities)
- `event_type` (e.g., "page_view")
- `path`, `device_type`, `country`
- `created_at`

**RLS:**
- Anyone can insert (anonymous visitors).
- Only identity owners can read their own analytics.

---

### `contact_submissions`
- `id` (uuid, PK)
- `identity_id` (FK → identities)
- `sender_name`, `sender_email`, `message`
- `is_read` (boolean)

**RLS:**
- Anyone can insert (via server action, though RLS allows direct insert).
- Only identity owners can read their submissions.

---

### `contact_rate_limits`
Tracks hashed IPs for rate limiting.
- `id` (uuid, PK)
- `ip_hash` (text, SHA-256 of IP)
- `created_at`

**RLS:**
- Anonymous insert allowed.
- Anonymous select allowed (needed for rate-limit check).

---

## Triggers & Functions

- `handle_new_user()` — auto-creates a `profiles` row on signup.
- `handle_updated_at()` — auto-updates `updated_at` on every update.
- `cleanup_old_rate_limits()` — deletes rate-limit rows older than 1 hour.

---

## Storage Buckets

- `project-images` — public bucket for portfolio featured images
- RLS policies allow authenticated users to upload/update/delete.

---

## Migrations

All SQL is run manually in Supabase SQL Editor (see `/docs/` for the full migration history). In production, consider using Supabase CLI migrations.