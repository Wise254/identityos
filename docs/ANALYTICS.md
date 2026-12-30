# IdentityOS — Analytics Methodology

This document explains exactly how IdentityOS records and reports analytics.

## Event Types

Every action recorded by IdentityOS is an **event** in `analytics_events`. The event types are:

| Event type | When it fires |
|---|---|
| `page_view` | A visitor loads a public identity page (`/[username]`) |
| `project_view` | A visitor loads a project detail page (`/[username]/projects/[slug]`) |
| `project_click` | (Reserved — currently tracked via `project_view` on landing) |
| `email_click` | A visitor clicks an email contact link on the public page |
| `phone_click` | (Reserved — currently not wired) |
| `contact_submission` | A visitor successfully submits the contact form |
| `qr_visit` | A visitor loads a business card page with `?src=qr` in the URL |
| `cta_click` | (Reserved — currently not wired) |
| `social_click` | (Reserved — currently not wired) |

## How events are recorded

Events are fired **client-side** by tracking components:

- `<AnalyticsTracker />` — fires `page_view` on the public identity page, `project_view` on project detail pages
- `<QRVisitTracker />` — fires `qr_visit` when the `?src=qr` query parameter is present
- `<TrackedLink />` — fires custom events on link clicks
- The contact form fires `contact_submission` after a successful server action

Every event is POSTed to `/api/analytics/track`, which:

1. Validates the payload with Zod
2. Detects device type from the User-Agent
3. **Skips known bots** (User-Agent contains `bot`, `crawler`, or `spider`)
4. Inserts a row into `analytics_events`

## Privacy

- **No raw IP addresses are stored.** We don't log IPs in `analytics_events`.
- **No PII is stored** beyond what the visitor voluntarily submits through the contact form.
- Visitor and session IDs are **first-party cookies** set on `localhost`/your domain — they are not shared with third parties.
- **Owner previews are excluded** — when the owner is logged in and views their own identity (draft or published), no events are recorded.

## Visitor definition

A **visitor** is identified by a first-party cookie named `ios_vid`.

- The cookie is set on the first visit, with a `max-age` of 1 year.
- It contains a random UUID (generated client-side with `crypto.randomUUID()`).
- **Unique Visitors** = `COUNT(DISTINCT visitor_id)` over the selected date range.
- Two different browsers/incognito windows = two different visitors.
- Two visits from the same browser = one visitor.

## Session definition

A **session** is identified by a first-party cookie named `ios_sid`.

- The cookie is set on the first page view with a `max-age` of 30 minutes.
- Each subsequent page view within 30 minutes refreshes the cookie expiry — the session continues.
- After 30 minutes of inactivity, the next visit creates a new session.
- **Sessions** = `COUNT(DISTINCT session_id)` over the selected date range.

## Bot filtering

The tracking endpoint checks the request's `User-Agent` header and skips events from clients whose agent contains any of:
- `bot`
- `crawler`
- `spider`

This is a **simple heuristic**. Sophisticated bots that spoof real browser user-agents can still be counted. For higher accuracy, a CAPTCHA or Cloudflare Turnstile could be added.

## Preview exclusion

Public pages check whether the current authenticated user owns the identity. If they do:

- The `<AnalyticsTracker />` component does **not** fire `page_view` events
- Owner previews do not inflate the view count

This is enforced both **client-side** (the tracker doesn't fire) and **server-side** (the API endpoint doesn't receive a request).

## What we deliberately do NOT do

- **No estimated metrics.** We never multiply total views by a percentage or guess at unique visitors.
- **No fabricated numbers.** Every number shown in the dashboard comes from an actual recorded event.
- **No display of placeholder data** when there are no events — empty sections show explicit empty states.

## Data retention

Analytics events are retained indefinitely (per user's account lifetime). When a user deletes their account, all their events are cascade-deleted via `identity_id ON DELETE CASCADE`.

## Aggregation on the dashboard

The dashboard loads all events for the user's identities within the selected date range, then aggregates client-side (in the server component):

- **Total Page Views** = count of `page_view` events
- **Unique Visitors** = `COUNT(DISTINCT visitor_id)` on `page_view` events
- **Sessions** = `COUNT(DISTINCT session_id)` on `page_view` events
- **Device Breakdown** = count grouped by `device_type`
- **Top Pages** = count of `page_view` events grouped by `path`
- **Event Breakdown** = count of all events grouped by `event_type`
- **Project Performance** = count of `project_view` events grouped by `path`

For accounts with very large event volumes (100k+ events), this should be moved to server-side aggregation via Postgres views or materialized tables. Not required for the current scale.

## Future improvements (not yet implemented)

- **Traffic sources** — parse `document.referrer` and store as `referrer` column
- **Geographic summaries** — derived from edge function geo headers (Vercel provides country/region)
- **Scroll depth tracking** — measure how far visitors scroll
- **Time on page** — measure session duration via heartbeat pings
- **Conversion funnels** — page_view → contact_submission ratio
- **Session replay** — privacy-respecting replay for debugging (requires additional tooling)