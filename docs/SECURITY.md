# IdentityOS — Security

## Authentication

- Email + password via Supabase Auth.
- Sessions are managed via secure HTTP-only cookies.
- `proxy.ts` middleware refreshes the session on every request.
- Protected routes redirect to `/login` if unauthenticated.

## Authorization (Row Level Security)

Every table has RLS enabled with explicit policies:

- `profiles`: own-row only
- `identities`: own-row CRUD; public read for published+public
- `portfolio_projects`: own-row CRUD; public read for published
- `business_cards`: own-row CRUD; public read allowed
- `analytics_events`: public insert; own-read only
- `contact_submissions`: public insert; own-read only
- `contact_rate_limits`: public insert + read

## Input Validation

- All server actions use Zod schemas.
- Email format validated with regex.
- Names validated with character allowlist.
- Messages have min/max length constraints.
- Contact form rejects whitespace-only messages.

## Rate Limiting

- Contact form limited to 3 submissions per IP per 10 minutes.
- IP addresses are SHA-256 hashed before storage (no PII).
- Old rate-limit rows are cleaned up hourly.

## Spam Protection

- Honeypot field (hidden from humans, visible to bots).
- Bot user-agent detection.
- Zod validation rejects malformed data.

## What Is NOT Exposed

- Service-role keys (never used client-side).
- Password hashes (managed by Supabase).
- Other users' private data (enforced by RLS).
- Analytics events from other users' identities.

## Known Limitations

- Rate limiting is per-IP (Vercel's forwarded headers). Sophisticated attackers could rotate IPs.
- No CAPTCHA yet (could be added with Cloudflare Turnstile in Phase 8).
- No email verification enforcement yet (users can access dashboard without verifying email).
- No 2FA yet.