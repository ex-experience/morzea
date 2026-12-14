# MORZÉA Supabase production state

## Confirmed target

The user-confirmed Supabase project for MORZÉA is:

- Project ref: `uqvmmthvnllgllkyqguy`
- Project URL: `https://uqvmmthvnllgllkyqguy.supabase.co`
- Project status observed in Supabase Dashboard: Healthy
- Existing unrelated migration visible in Dashboard: `ahad_core_schema`

MORZÉA is therefore designed to coexist with the existing project state. The fresh install is namespaced with `morzea_*` database objects and `morzea-*` storage buckets and must not modify AHAD objects.

## Public preflight observed on 2026-12-14

Using only the browser-safe Supabase publishable key:

- Auth settings endpoint: HTTP 200
- Anonymous sign-ins: disabled
- MORZÉA tables present: 0 / 14
- `public.morzea_products`: PGRST205 / table not found
- `/functions/v1/chat`: 404
- `/functions/v1/morzea-concierge`: 404

This proves the confirmed project is online but MORZÉA has not yet been installed on it.

## Current installation path

Use `MORZEA-FRESH-INSTALL-V5.sql` for this confirmed project.

V5:

- creates exactly 14 `public.morzea_*` tables
- enables RLS on every MORZÉA public table
- creates only MORZÉA-prefixed triggers/functions/policies
- creates only `morzea-public`, `morzea-brand-private`, and `morzea-evidence` storage buckets
- contains no `SECURITY DEFINER`
- does not mutate `auth.*` data
- includes the RLS read policies required by the authenticated Concierge
- seeds the three current public products and approved knowledge/source records

The isolation rules are enforced by `scripts/validate_fresh_install.py` in CI.

V5 SHA-256 (Git-normalized content):

- `8820f4234a6b228394146711119c6968f5c539d6c3ee6d777c16d7ca57d90d1d`

## Historical archive

These files are retained for audit only and are not the installation path for the confirmed project:

1. `MORZEA-PRODUCTION-INIT-V2.sql`
2. `MORZEA-PRODUCTION-HARDENING-V3.sql`
3. `MORZEA-PRODUCTION-HARDENING-V4.sql`

V2 and V3 SHA-256 snapshots:

- V2: `b4af76761933c75f152e4e952af537d8779d9af1d6da46b948c2b1fde7e88f43`
- V3: `0418615cdb9727a16f729b39af32b34dcc82e4f5431baa5a8c8181e504a6c6b3`

The earlier generated V4 migration was removed from `supabase/migrations/` so it cannot be accidentally deployed before the fresh install.

## Required activation sequence

1. Run `MORZEA-FRESH-INSTALL-V5.sql` in the confirmed project's SQL Editor.
2. Enable Anonymous Sign-Ins in Supabase Auth.
3. Run `python scripts/preflight_supabase_public.py`; the 14-table and product checks must pass.
4. Set `GEMINI_API_KEY` as an Edge Function secret. Do not commit or paste the secret into repository files.
5. Deploy `supabase/functions/morzea-concierge`.
6. Re-run the public preflight and then perform authenticated Concierge E2E.
7. Run Security and Performance Advisors with authenticated Supabase access.
8. Run `scripts/finalize_supabase_cutover.py` to switch the website runtime from Firebase + legacy chat to Supabase + `morzea-concierge`.
9. Complete browser E2E before merging PR #4.

Never commit database passwords, Gemini API keys, secret/service-role keys, PATs, or function `.env` files.
