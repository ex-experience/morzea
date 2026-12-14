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

Release V7: Concierge intentionally paused by owner. No Gemini secret required while disabled. The site must not load morzea-agent.js and its runtime agent flag must remain false. Keep database and media active. Before re-enabling, configure Gemini securely, redeploy the function and validate authenticated Arabic/English responses.

## Historical SQL files

- MORZEA-PRODUCTION-INIT-V2.sql
- MORZEA-PRODUCTION-HARDENING-V3.sql
- MORZEA-PRODUCTION-HARDENING-V4.sql
- MORZEA-FRESH-INSTALL-V5.sql
- MORZEA-RESET-AHAD-TO-MORZEA-V6.sql
- MORZEA-ARCHIVE-AHAD-V7.sql

## V8 / V9 production status
- V8 catalog: active MICRO LOT soap 250g and 150g, existing 110 SAR preview price; Kessa and Argan coming soon with NULL prices. AI function removed, frontend AI disabled.
- V9: applied MORZEA-CUSTOMERS-V9.sql and MORZEA-CUSTOMER-WAITLIST-V9B.sql. 3 new customer tables, all RLS enabled. Guest cart, quantities, cumulative size interests, verified member preferences and unverified waitlist.
- Live guest API and mobile/desktop browser tests passed; verified member transfer and opt-in tested with mocks, not live email confirmation. Existing member login UI available. Public registration is gated by customer.registrationEnabled=false until custom SMTP, confirmation delivery and public member browser E2E are verified.
- Guest waitlist accepts explicit membership/news/loyalty interests with pending_verification status. No mailing campaigns or points awards, and no online payment. No pending email is treated as a verified subscription.
- Auth site URL and redirect allowlist changed to https://ex-experience.github.io/morzea/ only; email confirmations and anonymous limit retained.
- Remaining advisories: intentional owner-only anonymous cart access, previous legacy/archive/realtime warnings, leaked-password protection disabled, no CAPTCHA configured. Review privacy retention policy and configure CAPTCHA and SMTP before larger public launch. Do not expose service keys.

## V10 commercial-readiness release
- Applied MORZEA-CUSTOMER-READINESS-V10.sql: private customer requests with one request per identity/type, server-managed loyalty ledger, RLS and limited grants. No points earning/redemption, payment or automated replies.
- Added Arabic/English product and size search, account care/privacy request and export, prelaunch privacy/terms/shipping/returns pages, focus/contrast/accessible labels, reduced-motion and delayed cinematic playback.
- CSP and referrer policy are delivered as HTML metadata; GitHub Pages does not provide custom response headers. Existing inline script/style requires unsafe-inline; not a complete XSS defense.
- Public verified registration remains disabled until a real SMTP provider and production email delivery are validated. Do not disable email confirmation. Configure SMTP in Supabase Auth using the provider's verified sending domain and secret stored only in Supabase; configure CAPTCHA, password breach protection where supported and verify browser flows before enabling signup. Never commit credentials.
- The legal controller's registered name, contact, retention schedule, cross-border safeguards, shipping rates and refund procedures require owner/legal approval before paid checkout.
- V10 local browser regression: bilingual product search, bag persistence, pending interest, request creation/duplicate prevention, customer-data download, denial of client loyalty write, policy anchors and desktop layout. Axe automated WCAG scan: no violations in checked English/Arabic mobile and English desktop states. Not full manual accessibility certification.
