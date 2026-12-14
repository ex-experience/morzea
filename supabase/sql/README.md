# MORZÉA Supabase production state

## Current production target

The MORZÉA Supabase project identified by the user on 2026-12-14 is:

- Project ref: `uqvmmthvnllgllkyqguy`
- Project URL: `https://uqvmmthvnllgllkyqguy.supabase.co`

The public REST gateway for this project is reachable. A request without an API key returns the expected `401 No API key found`, which confirms the project gateway is online.

## Historical SQL archive

Before the current project ref was confirmed, MORZÉA database work was executed manually through Supabase SQL Editor and archived here.

1. `MORZEA-PRODUCTION-INIT-V2.sql` — core schema, RLS, storage buckets and seed.
2. `MORZEA-PRODUCTION-HARDENING-V3.sql` — AI rate-limit/logging RPC helpers.
3. `MORZEA-PRODUCTION-HARDENING-V4.sql` — security hardening patch that removes the V3 public `SECURITY DEFINER` AI helpers and moves the authenticated Edge Function to RLS-scoped direct access.

The archived V2 and V3 files have the following SHA-256 values:

- V2: `b4af76761933c75f152e4e952af537d8779d9af1d6da46b948c2b1fde7e88f43`
- V3: `0418615cdb9727a16f729b39af32b34dcc82e4f5431baa5a8c8181e504a6c6b3`

These files intentionally live under `supabase/sql/`, not `supabase/migrations/`, because they originated from manual SQL execution before canonical CLI migration history existed.

## Verification requirement for the current target

Do **not** assume V2 or V3 are already present on project `uqvmmthvnllgllkyqguy`.

Before applying V4 or activating the website cutover:

1. Reauthorize Supabase MCP/CLI access to project `uqvmmthvnllgllkyqguy`.
2. Inspect the current remote schema, RLS policies, functions, buckets and Auth configuration.
3. If V2 objects are missing, apply the canonical V2 schema first.
4. Verify whether the V3 helpers exist. If they do, V4 must remove them. If they do not, verify V4 remains safe/idempotent for the observed state.
5. Run Security and Performance Advisors and resolve production-relevant findings.
6. Deploy and verify `supabase/functions/morzea-concierge`.
7. Retrieve only the browser-safe publishable key.
8. Run `scripts/finalize_supabase_cutover.py`.
9. Complete browser E2E before merging the production branch.

Never commit database passwords, Gemini API keys, secret/service-role keys, or function `.env` files.
