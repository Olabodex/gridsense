# GridSense development conventions

## Start each session

Read PROJECT.md before planning or editing. It is the product source of truth and handoff. Separate owner-approved requirements from proposals and unvalidated hypotheses. Current status: hardware-free predictive planning for Nigerian households and strict NGN 0 budget approved; the owner approved the visual design and authorized implementation with more useful menu pages. Local PWA v0.3 release candidate now exists; read the implementation handoff and README before changing it. Prioritize forecasting, insights, appliance simulation and actionable savings recommendations. Competitor existence alone is not a reason to abandon the product.

Maintain PROJECT.md whenever scope, research, architecture, technical decisions, acceptance criteria or implementation status changes. Include date, evidence, rationale, unresolved risks and concrete next steps. Never describe an experiment target as achieved without results. Keep GridSense separate from BioChain and the portfolio repository. Create a separate GitHub repository when the development stage is authorized; never claim one exists without verification.

## Product integrity

- Never present demo/synthetic data as real. Isolate demo records and authorization paths; use persistent visible labels and safe reset behavior.
- Preserve provenance: manual/OCR-confirmed reported observation, derived interval, estimated scenario/forecast, synthetic demo. Meter observations are not utility-verified.
- Never infer measured appliance consumption or live outages from sparse balance readings. Record actual applied top-ups separately from purchases. Preserve uncertainty, gaps, corrections and stale-data warnings.
- Keep money in integer kobo and energy in fixed-precision decimal; document units, rounding and tariff effective periods. Use UTC in storage and Africa/Lagos for local calendar presentation.
- Prefer deterministic explainable calculations before ML. No fabricated accuracy, savings, users, testimonials or willingness-to-pay evidence.

## Engineering approach

- Build complete small vertical slices. Explain important TypeScript, Next.js, data and ML decisions in plain language as work progresses.
- Current organization: root Next.js project; src/app for UI; src/lib/domain.ts for pure planning rules; src/lib/storage.ts for the IndexedDB adapter; scripts for build/preview; public for local assets. Extract packages when additional consumers justify a workspace. Keep implementation and PROJECT.md consistent.
- Core domain logic has one owner; do not duplicate CRUD/business rules across Next.js and FastAPI. Prefer pure calculation functions with explicit units and timestamps. Avoid premature services, Redis, queues or abstractions.
- Review maintained dependency versions and licenses when installing; commit lockfiles. Do not invent build/test commands before package tooling exists. Record actual setup and commands in README when created.
- Initial MVP has no hosted backend, cloud database, accounts or sync. Use versioned transactional IndexedDB migrations and validated JSON backup/restore. Core workflows must work offline after initial caching. Persistent storage is not a backup; expose export reminders and quota/save failures. Future Postgres/auth require explicit scope and cost review.
- Keep local real/demo stores isolated. No secret or private record in static bundles. If cloud accounts are later added, enforce server-side household membership for every read/write/export and test cross-household access.
- Minimize collected identifiers. No real household photos, receipts, addresses, tokens, database dumps or credentials in Git, fixtures, screenshots or logs. Use synthetic fixtures. Strip image metadata, validate decoded images, cap size/pixels/runtime, discard uploads and retain manual fallback.
- No raw photo retention or training reuse by default. Obtain specific consent for benchmarks; keep consented artifacts outside Git. Document retention, deletion, processor and backup behavior before external pilots.

## UI and accessibility

Use the approved original midnight-green/electric-lime design, mobile-first layouts, both themes and meaningful loading/empty/error/stale/offline states. Validate contrast, keyboard and screen-reader use. Never rely on colour or chart hover alone. Show timestamps, units and estimate assumptions where users decide. Keep unbuilt capabilities out of active navigation.

## Verification and delivery

Run checks appropriate to each implemented slice. Prioritize energy/recharge arithmetic, correction recalculation, timezone boundaries, idempotency, tenant isolation, upload limits and demo isolation. Use integration/E2E tests for meaningful workflows; OCR benchmarks must include decimals and abstentions; forecasts require chronological baseline comparisons without data leakage. Test responsive behavior and real-device usability. Report what was actually run and unresolved failures.

Do not add implementation-mirroring tests for reversible documentation or cosmetic changes. Do not deploy, purchase services, solicit participants or contact people without task authorization. Before commercial deployment review hosting eligibility and budget; Vercel Hobby is restricted to personal/non-commercial use and sleeping free backends cannot provide reliable scheduled alerts. Recheck current provider terms.

Use incremental reviewable changes and update documentation alongside behavior. Preserve user work. No secrets in commands or output. At session end record completed work, checks and next steps in PROJECT.md so another session can resume without guessing.

## Mandatory zero-budget and local-first constraints

Development and operating ceiling is NGN 0. Do not provision paid services, add a billing card, start payment-required trials, subscribe, purchase hardware/domains or enable automatic paid upgrades. No paid APIs or hosted LLM calls. Verify official free-plan limits, commercial eligibility, card requirements and overage/suspension behavior before selecting any service; record evidence/date and unknowns in PROJECT.md. Cloudflare Pages static hosting is selected for the pilot; the existing account completed Direct Upload without a card or billing step. Keep paid resources disabled. If a service cannot meet the constraint, keep development local.

Predictions, simulations and explainable recommendations run locally in TypeScript. Browser OCR is optional and must not block the manual planning workflow. The local Tesseract pack is an explicit opt-in; do not introduce CDN or paid API fallbacks. Python/FastAPI, Neon/Postgres, Redis, cloud auth, maps and background workers are deferred. Keep domain logic independent of UI/storage with stable IDs, versioned data and repository adapters so a future backend is an extension, not a domain rewrite. Do not claim future synchronization will require no engineering work.

PWA installation/offline behavior is a core requirement. Cache the app shell safely, bundle essential assets, test offline relaunch and updates, and protect unsaved records during migrations. No guaranteed scheduled alerts while the app is closed. Explain browser data loss, origin changes, no automatic backup and no multi-device sync honestly. Forecasts must expose freshness, assumptions and insufficient-data states; evaluate chronological predictions against actual future readings and baselines. Report errors and sample sizes; no unsupported accuracy guarantees or modeled savings presented as realized savings.

## Current commands and release limits

Use `npm run typecheck`, `npm test`, `npm run build`, and `npm run format:check`. `npm run dev` is online development without a service worker; `npm start` serves the built export on loopback port 3000. Build before testing offline; close existing app tabs to let a waiting service worker activate. Avoid unrequested edits to real personal browser records; browser QA uses the separate synthetic demo. Keep numeric test limits synchronized with schema validation. Real-meter accuracy, physical-device installation and public hosting remain unvalidated. Do not add CI that consumes hosted quotas before checking the selected account's NGN 0 eligibility.

## Pilot upgrade invariants (v0.2)

Preserve the IndexedDB name `gridsense-local-v1` and legacy v1-backup import. Schema v2 adds recovery checkpoints; changes must keep write/checkpoint rotation atomic and reject stale-tab overwrites. Test migrations with synthetic legacy fixtures. Never clear actual browser data as a debugging step. New meter segments archive history, retain household spending and must never form cross-meter consumption intervals. Preserve original forecast inputs/time/version; do not backfill predictions or silently rewrite snapshots after corrections.

Browser tests are explicitly authorized by the owner: `npm run test:e2e` uses Playwright with installed Edge, disposable profiles, port 4173 and ignored `.test-export`. Build first. Never point these tests at the user's real browser profile or household origin. Physical phone and Safari checks remain pending in PHONE-TEST.md.

`npm run dev` and `npm run build` prepare the generated local OCR pack from locked dependencies. Keep public/ocr binaries out of Git, exclude the pack from initial shell caching and retain local license notices. All engine/language URLs must remain same-origin; test external-request absence, offline reuse and cancellation. Real meter photos remain private and uncommitted. A synthetic OCR smoke test cannot establish LCD accuracy.

## Public release conventions (v0.3)

Owner explicitly authorized a public repository at https://github.com/Olabodex/gridsense and all release preparation. Preserve the GitHub noreply author identity. Verified public pilot: https://gridsense-olabodex.pages.dev/. Keep its origin stable. Cloudflare sign-in is an owner step; do not automate authentication or introduce a paid plan/token. DEPLOYMENT.md contains checked limits.

CSP hashes are derived from each build's actual inline scripts by scripts/headers.mjs; local serve and public _headers must stay consistent. Never deploy an old _headers file alongside new HTML. Keep inline JavaScript disallowed, do not add broad unsafe-eval, and run the OCR/policy tests after changing security headers. Mobile dialogs/navigation must retain accessible names and focus handling.

Public CI is standard Ubuntu only, no secrets/artifact upload/cache, and skips private repositories under the NGN 0 policy. Do not claim a remote check passed until its run is verified. Never commit real household data, pilot participant notes, backups, generated OCR binaries or release zips. Screenshots in docs/assets must be from visibly labelled synthetic demo mode.
