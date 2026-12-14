# MORZEA Supabase production status

Target: uqvmmthvnllgllkyqguy. Do not execute any reset against another project.

## 2026-12-14 production operations

- Fresh V5 schema and seed were installed as a single transaction, with verification before commit.
- 14 MORZEA tables in public; all 14 have RLS.
- 3 active products and 3 MORZEA Storage buckets verified.
- The ten legacy AHAD tables were confirmed empty and moved to ahad_legacy_archive with client schema and object access revoked. The previous custom handle_new_user implementation is retained privately; its trigger now calls a harmless SECURITY INVOKER function, allowing MORZEA anonymous authentication. No permanent legacy table deletion was performed.
- MORZEA-ARCHIVE-AHAD-V7.sql records the applied archive transaction. It is a one-time historical artifact, not a script to rerun.
- MORZEA-RESET-AHAD-TO-MORZEA-V6.sql is a guarded historical destructive alternative. Do not run it on the current production project.
- Anonymous sign-in is enabled; per-IP anonymous sign-in limit is 10/hour. No CAPTCHA has been configured.
- morzea-concierge deployed, version 1, JWT verification retained.
- Public product REST read and anonymous session sign-in passed. Unauthenticated leads read was denied (401); legacy profiles endpoint unavailable (404).
- Gemini API secret is not configured. A correctly formed authenticated concierge request returned HTTP 500 reporting that missing secret.
- 37 manifest-approved media objects uploaded at their correct paths; 3 invalid tiny files excluded.
- Database dump could not run because Docker/Podman is absent. The private archive is not an independent backup.

## Release gate

Do not merge the production branch until GEMINI_API_KEY is set securely as an Edge Function secret, available Gemini models are validated, authenticated Arabic/English concierge responses and browser E2E pass, and remaining security advisories are reviewed. Never commit secret keys, database passwords, service-role credentials, or access tokens. Keep the existing live site until release checks pass.

## Historical SQL files

- MORZEA-PRODUCTION-INIT-V2.sql
- MORZEA-PRODUCTION-HARDENING-V3.sql
- MORZEA-PRODUCTION-HARDENING-V4.sql
- MORZEA-FRESH-INSTALL-V5.sql
- MORZEA-RESET-AHAD-TO-MORZEA-V6.sql
- MORZEA-ARCHIVE-AHAD-V7.sql
