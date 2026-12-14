# MORZÉA Supabase production state

The production database was initialized manually through Supabase SQL Editor before CLI migration history was available.

## Applied / prepared SQL sequence

1. `MORZEA-PRODUCTION-INIT-V2.sql` — core schema, RLS, storage buckets and seed. Applied successfully to production.
2. `MORZEA-PRODUCTION-HARDENING-V3.sql` — AI rate-limit/logging RPC helpers. Applied successfully to production.
3. `MORZEA-PRODUCTION-HARDENING-V4.sql` — next required security hardening patch. It removes the V3 public `SECURITY DEFINER` helpers and replaces their read path with RLS-scoped direct access for the authenticated Edge Function.

The exact V2 and V3 production SQL snapshots are committed here as an audit archive. Their SHA-256 values match the files that were actually executed:

- V2: `b4af76761933c75f152e4e952af537d8779d9af1d6da46b948c2b1fde7e88f43`
- V3: `0418615cdb9727a16f729b39af32b34dcc82e4f5431baa5a8c8181e504a6c6b3`

These files intentionally live under `supabase/sql/`, not `supabase/migrations/`, because the remote project was changed before canonical CLI migration history existed. Do not fabricate migration timestamps or mark these historical scripts as newly applied migrations.

When authenticated Supabase CLI/MCP access to project `lcvogrhjvsayeztofspp` is restored:

1. Apply and verify V4 against production.
2. Run Security and Performance Advisors.
3. Pull the canonical remote schema using the current Supabase CLI workflow.
4. Commit the generated canonical migration history.
5. Deploy and verify `supabase/functions/morzea-concierge`.
6. Only then switch the website runtime from Firebase telemetry + legacy `/chat` to Supabase Auth/Telemetry + `/morzea-concierge`.

Never commit database passwords, Gemini API keys, secret/service-role keys, or function `.env` files.
