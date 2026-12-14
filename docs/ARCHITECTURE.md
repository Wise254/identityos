
## Technology Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router) | Server components, streaming, built-in routing |
| Language | TypeScript | Type safety across frontend and server |
| Styling | Tailwind CSS v4 + shadcn/ui | Utility-first + accessible primitives |
| Database | Supabase PostgreSQL | Managed Postgres with RLS |
| Auth | Supabase Auth | Email/password + session management |
| Storage | Supabase Storage | Public buckets for images |
| Animations | Framer Motion | Smooth transitions |
| Icons | Lucide React | Consistent, tree-shakeable icons |
| Validation | Zod | Type-safe schema validation |
| Deployment | Vercel | Native Next.js support |

## Data Flow

### Public identity page (`/[username]`)

1. Visitor requests `/janedoe`.
2. `src/app/[username]/page.tsx` runs on the server.
3. Queries Supabase for identity by `username` where `is_published = true`.
4. Queries portfolio projects for that identity.
5. Logs an analytics event via server-side insert (with device detection from User-Agent).
6. Renders the page with theme applied from `theme_config`.

### Authenticated dashboard

1. User logs in → Supabase session cookie set.
2. Every `/dashboard/*` request hits `proxy.ts` (middleware).
3. `proxy.ts` refreshes the session via Supabase SSR helpers.
4. `DashboardLayout` runs `AuthGuard` which verifies auth + onboarding completion.
5. Data is fetched server-side in each page component.

### Contact submissions

1. Visitor fills contact form on public page.
2. Client submits via server action (`src/app/actions/contact.ts`).
3. Server action validates with Zod.
4. Server action checks rate limit (hashed IP, 3 per 10 min).
5. Inserts into `contact_submissions`.
6. Records IP hash in `contact_rate_limits`.
7. Identity owner sees message in `/dashboard/messages`.

## Security Model

- **Authentication:** Supabase Auth (email/password).
- **Authorization:** Row Level Security (RLS) policies on every table.
- **Route protection:** `proxy.ts` middleware redirects unauthenticated users.
- **Server actions:** All sensitive mutations use server actions — never client-side inserts.
- **Input validation:** Zod schemas on all server actions.
- **Rate limiting:** Contact form has DB-backed rate limiting by hashed IP.
- **Secrets:** Only `NEXT_PUBLIC_*` variables are exposed to the browser. Service-role keys are never used client-side.

## Rendering Strategy

- **Marketing pages:** Static where possible, dynamic where needed.
- **Dashboard pages:** Dynamic (server-rendered per request).
- **Public identity pages:** Dynamic (`force-dynamic`) to reflect live data.
- **Public cards:** Dynamic.
- **Auth pages:** Static (client-rendered forms).

## Environment Variables

See `.env.example` for the full list.