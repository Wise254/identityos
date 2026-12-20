# IdentityOS — Database Migrations

These migrations represent the complete database schema for IdentityOS.
They are **reproducible** — running them in order on a fresh Supabase project produces an identical database.

## Files (in order)

| File | Purpose |
|---|---|
| `001_initial_schema.sql` | Tables, indexes, triggers, RLS enable |
| `002_rls_policies.sql` | All RLS policies (including audit fixes) |
| `003_rate_limit_function.sql` | Atomic contact rate-limit function |
| `004_storage_buckets.sql` | Storage buckets and upload policies |

## How to apply to a fresh Supabase project

1. Create a new Supabase project.
2. Go to **SQL Editor**.
3. Run each migration file **in order** (001 → 002 → 003 → 004).
4. Each file is idempotent — safe to re-run.

## How to apply incremental changes

When a new migration is added (`005_...sql`, etc.), run it in the SQL Editor.
Never modify a historical migration file after it's been applied — always add a new file.

## Version history

- **2026-12-18** — 001 through 004 created (Phase 1 complete)