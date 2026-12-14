# MORZÉA Supabase production state

The production database was initialized manually through Supabase SQL Editor before CLI migration history was available.

Current sequence:

1. MORZEA-PRODUCTION-INIT-V2.sql — core schema, RLS, storage buckets and seed.
2. MORZEA-PRODUCTION-HARDENING-V3.sql — AI rate-limit/logging RPC helpers.
3. MORZEA-PRODUCTION-HARDENING-V4.sql — replaces the V3 public SECURITY DEFINER helpers with RLS-scoped direct access.

V4 is committed here because it is the next required production hardening patch.

The exact V2/V3 SQL snapshots are retained outside migration history until authenticated Supabase CLI access is restored. Do not invent migration timestamps. When CLI access is available, pull the remote schema using the current Supabase CLI workflow and commit canonical migrations generated from the remote project.

Never commit database passwords, Gemini API keys, secret/service-role keys, or function .env files.
