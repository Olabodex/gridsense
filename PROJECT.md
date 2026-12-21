# GridSense

> Know your power. Control your spending.

Last updated: 2026-12-21 (Africa/Lagos).
Status: v0.3 release candidate prepared for public GitHub and free HTTPS deployment. Security/accessibility release checks and portfolio/validation materials added. Cloudflare account sign-in and physical/household validation remain pending.
Owner: Ponle Olabode, Computer Science graduate in Lagos, Nigeria.
Separate product and future GitHub repository from BioChain and the portfolio website.

## 1. Vision and decision status

Help Nigerian households and, later, small businesses understand electricity usage, anticipate prepaid-unit depletion, and make defensible spending decisions. Build a useful commercial product that also demonstrates strong software engineering, product judgment, and applied ML.

Confirmed user requirements: original midnight-green/electric-lime identity; premium mobile-first responsive SaaS experience; light/dark themes; explicit measured/estimated/demo distinctions; security, privacy, accuracy, a strict NGN 0 development and operating budget, automated tests, incremental development, and explanations of important engineering decisions. The owner's prepaid-meter household is available for a consent-based pilot; its petrol generator is rarely used.

Approved direction: hardware-free predictive electricity planning for Nigerian households, prioritizing prepaid forecasting, consumption insights, appliance simulation and actionable savings recommendations. Mobile-first installable PWA, offline functionality and locally computed predictions are required. No paid APIs, subscriptions, hardware, custom domains or services requiring payment. Everything still labelled proposed is a recommendation, not user agreement. The owner approved the visual direction and authorized implementation, with additional purposeful menu pages. No customer demand, savings, OCR accuracy, willingness to pay, or predictive performance has yet been validated.

## 2. Approved product direction

Start with one job: “Help me know how quickly my prepaid units are going and plan my next recharge without buying hardware.” Capture a balance manually or from a confirmed meter photo; record top-ups actually applied; explain interval usage; show an honest run-out estimate and budget outlook.

Primary initial user: the person managing a Lagos household's accessible prepaid meter and recharge budget. Recruit across Ikeja/Eko customers rather than assuming identical tariffs. Secondary research users: flatmates managing one shared meter and small shop/salon operators. Businesses and estates may offer stronger willingness to pay, but have different workflows and are not the first build target.

Primary differentiator: predictive electricity planning for Nigerian households without purchasing extra hardware, supported by trustworthy reading history across vending providers. This is a positioning hypothesis, not a claim that competitors lack these capabilities. Competitor existence is not a rejection criterion: validate whether hardware-free users find this useful. The principal risk is sustained reading entry: OCR reduces typing but still requires physical access to the correct display.

## 3. Research findings and competition

Desk research checked 2026-12-21; primary sources below. Marketing descriptions establish advertised capabilities, not tested quality or adoption. No competitor accounts, paid services, or hardware were tested.

| Product / substitute | Evidence | Implication for GridSense |
| --- | --- | --- |
| BuyPower | Current site promotes vending, meter verification and scheduled payments [S1]. Its historical consumption-history article explicitly says the feature became inactive in January 2024 [S2]. | Do not compete primarily on recharge convenience; do not cite its historical analytics as a verified current feature. |
| Ikeja Electric SingleView | Utility's 2021 sustainability report describes vending records, consumption history and tariff information [S3]. Current portal access was not verified. | Utility portals are real substitutes; interview users about actual availability and usefulness. |
| D-Dey Energy | Developer's Play listing describes compatible installed-meter monitoring of grid/generator/solar, budgeting, shared access and a demo [S4]. | Very close functional competition; hardware-free onboarding is a possible wedge, not proof of uniqueness. |
| NERC PORS | NERC describes outage reporting and customer tariff lookup [S5]. | A community outage map enters an existing category and needs density, freshness and trust. |
| Notebook, WhatsApp, spreadsheet, meter display | Hypothesized everyday substitutes; not established by interviews. | Must beat their convenience and earn a repeated habit. |

NERC explains service bands and directs prepaid users to vending receipts for tariffs [S6]. Band is a service commitment, not a live availability feed. Do not infer a universal tariff from “Lagos” or a band: store provider, applicable jurisdiction/class, source and effective period. Confirm against the household's current receipt and applicable regulator/utility information.

The portfolio URL https://ponleolabode.vercel.app/ was attempted but could not be retrieved by the research browser. Its projects and visual design have not been reviewed. BioChain's context here comes from the owner.

## 4. Market validation plan (proposed, not results)

Run 12–15 interviews: approximately 8 household budget owners, 3 shared-apartment coordinators and 3 small-business operators; include people outside the owner's immediate household. Ask about the last unexpected run-out, actual receipts and checking habits, meter access, current tools, money/time lost, household collaboration, and what they tried. Ask about past behavior before showing the concept. Request consent before collecting artifacts; redact meter identifiers.

Then run a 2-week concierge pilot with 5–8 households using manual entries and a clearly labelled prototype. Collect daily or near-daily readings when convenient, every applied recharge and its units, corrections, time spent entering, forecast usefulness, and reasons for missed entries. Extend the owner's log to 4 weeks; one home proves feasibility only. Do not deliberately run the home out of electricity or operate the generator merely to generate data.

Proposed go/no-go gates (small-sample directional evidence, not statistical proof):

- At least 8/12 interviewees describe a recent recurring problem and an existing workaround.
- At least 5 households start the pilot; at least 3 log on 10 of 14 days and want to continue.
- Median reading entry under 30 seconds after onboarding; record failures as well as successes.
- At least 3 participants make a concrete commitment to a subsequent paid pilot; a hypothetical “yes” is weaker evidence than actual payment after a compliant paid offering exists.
- If logging fails, investigate accessibility, cadence, and value before adding features. Improve entry friction and planning usefulness first; any future hardware research is outside the current hardware-free scope and NGN 0 budget.

Test willingness to pay with explicitly hypothetical offers around NGN 1,000 / 2,000 / 3,500 monthly, adjusting from interviews. These are experiments, not selected prices or market benchmarks. Possible model: free basic ledger; paid household planning/history/collaboration; later business/estate reporting. No advertising or sale of household energy data. Acquisition hypotheses: local resident groups, flatmate referrals and small-business communities. Track activation, week-2/week-4 retention, entry effort, forecast usefulness and paid conversion before CAC/LTV modelling. Do not invent TAM or revenue projections.

## 5. Feature disposition

Approved MVP priorities are forecasting, consumption insights, appliance simulation and actionable savings recommendations. Supporting reading/top-up history, an isolated demo and offline installation make these usable. Remaining phase assignments below are proposals. No paid feature or service may be enabled under the current budget.

| Requested capability | Proposed phase / boundary |
| --- | --- |
| 1. OCR meter scanning | Optional browser-only feasibility spike after manual planning works; defer if payload, speed or accuracy is poor. No hosted OCR service. |
| 2. Consumption analytics | MVP interval totals and daily average; no invented hourly trace. |
| 3. Depletion prediction | MVP transparent baseline, range and freshness; no guaranteed date. |
| 4. Appliance costs | MVP calculator using editable watts, usage hours and duty factor; estimated only. |
| 5. Recharge/expenditure history | MVP manual ledger; distinguish purchase from application. No payment processing. |
| 6. Grid/generator/solar comparison | Phase 2 scenario calculator; gather actual inputs before claims. |
| 7. Shared apartment splitting | Phase 2 agreed equal/weighted allocation ledger; not measured individual usage or money transfer. |
| 8. Abnormal consumption | Phase 2 interval-change flags after sufficient history; not theft diagnosis. |
| 9. Community outage map | Phase 3 opt-in coarse location, expiring reports and moderation; no nationwide launch claim. |
| 10. AI assistant | Phase 3 opt-in explanations grounded in deterministic tools; no autonomous financial/electrical decisions. |
| 11. Budgeting/savings | Core MVP: budget progress and personalized rule-based suggestions tied to editable appliance scenarios; savings unverified. |
| 12. Inverter/solar sizing | Phase 2 indicative calculator; surge, usable capacity and losses visible; professional design required. |
| 13. Notifications | MVP in-app low-unit/stale-reading messages; scheduled push/email only after delivery infrastructure is validated. |
| 14. Employer demo | MVP isolated resettable synthetic household with permanent demo labels. |
| 15. IoT/smart plugs | Phase 4 research/integration with provenance, device security and qualified installation. |

## 6. MVP requirements and acceptance

1. One household and one active prepaid meter initially; schema permits replacement history. Establish reading type (remaining kWh versus cumulative import kWh), unit and display instructions during onboarding. Full meter number and exact address are unnecessary.
2. Save timestamped manual readings offline. Optional later browser photo flow crops display, proposes a number and requires review of value, decimal, unit and reading type. Never accept OCR confidence as proof of correctness. Unsupported meter displays fall back to manual entry.
3. Record money paid, units credited, purchase time and actual application time separately. A purchased token that has not reached the meter must not affect consumption calculations. Unknown application timing makes overlapping intervals uncertain.
4. Dashboard shows latest confirmed balance and timestamp, interval usage, confidence/quality warnings, forecast range and budget. Fewer than two compatible readings produces an educational empty state, not usage data.
5. Ledger supports correction/deletion with recalculation of dependent intervals. Reject duplicates and impossible values; flag unexpected jumps for review rather than silently clipping them.
6. Appliance estimate exposes assumptions and tariff source; it cannot identify devices from sparse whole-home readings.
7. Demo requires no account, contains only synthetic records in a separate namespace and can reset without modifying real records.
8. No accounts or cloud sync in the initial MVP. Device data supports versioned JSON export/restore, CSV export and local deletion. Validate imported schemas, units, event IDs, sizes and timestamps; preview replace/merge behavior and require confirmation before destructive replacement. Warn that exports contain personal records. Data-entry success/failure and meaningful errors are accessible by keyboard and screen reader.
9. After a successful initial online load and shell caching, airplane-mode relaunch supports readings, top-ups, insights, forecasts, scenarios, recommendations and export/restore. Show local save failures explicitly; never imply data was backed up or synchronized. First-ever access still requires downloading the app.
10. Each recommendation states its evidence and assumptions, offers an editable what-if calculation and labels potential savings as estimated. Do not recommend an appliance change as if its consumption was measured. Avoid double-counting overlapping scenarios.

Proposed quality targets: usable at 360px and desktop without horizontal overflow, WCAG 2.2 AA contrast/interaction, no chart information available only by colour or hover, explicit loading/empty/error/offline/stale states. Check current guidance during implementation. Pilot OCR target: >=95% exact numeric candidate accuracy on held-out supported-display sessions (including decimals); this is an experiment target, not a delivered guarantee. Record manual correction rate and abstentions separately. If target fails, launch manual-first and keep OCR experimental.

## 7. Measurement, costing and forecasting rules

Separate provenance from derivation: a user-confirmed meter observation is a reported measurement (not utility-verified); an OCR candidate is unconfirmed; interval consumption is derived from observations; forecasts and appliance scenarios are estimates; demo data is synthetic. Display these distinctions in UI, API and exports.

For remaining-balance observations B0 and B1 in kWh:

`interval consumption = B0 + units actually applied between observations - B1`

Use explicit event ordering for top-ups sharing an observation timestamp; never double-count them. Meter replacement/reset, emergency credit behavior, incomplete top-ups, wrong display and large gaps can invalidate an interval. Negative results are a data-quality error, not negative consumption. For cumulative readings, use register differences and handle replacement/reset explicitly. Calendar-time daily averages include outage periods; do not label them consumption per powered hour without supply measurements.

Purchase spending is a cash-flow metric, not consumption cost. Store NGN as integer kobo and kWh as fixed decimal. Preserve gross payment, known fees/debt/taxes and credited units separately. Gross amount / credited units is effective purchase cost, not necessarily the official energy tariff. Estimated consumption cost uses an explicit versioned rate; intervals crossing tariff changes need suitable readings or an explicitly estimated allocation.

Start forecast with recent valid interval consumption divided by elapsed days. Proposed readiness: >=7 elapsed days, >=3 valid intervals, latest reading <=48 hours old and complete top-up history. Tune only with evidence. Show a scenario range from observed rate variability, not an uncalibrated statistical confidence interval. Zero/near-zero usage, stale data, insufficient history or invalid intervals suppress a precise depletion date. State assumptions: similar usage/supply, no future recharge. Forecast time uses elapsed calendar time, not band service hours.

Compare moving averages / robust recent-rate baselines before ML. Later evaluate scikit-learn only with enough multi-household history, chronological backtests, household-aware splits, and no future-data leakage. Report kWh/day MAE and forecast errors; use run-out-date error only where an event is genuinely observed. Do not force depletion for testing. Promote ML only after a documented improvement over a baseline; retain fallback.

Appliance kWh = watts / 1000 × operating hours × duty factor; cost uses selected tariff. Rated watts are not measured draw. Generator fuel cost/hour can use litres/hour × price/litre; cost/kWh additionally needs delivered kWh or an explicit load estimate (not nameplate kVA). Include maintenance and uncertainty. Solar comparisons separate upfront cost, useful lifetime, battery replacement, losses and operating cost; no universal payback promise.

## 8. Local-first architecture (implemented baseline)

The earlier server-backed architecture is superseded for the initial MVP. Next.js + TypeScript + Tailwind remain; static export serves the UI without a runtime backend [S16]. No Server Actions, request-dependent route handlers, server sessions or default server image optimization in this stage. Use build-time/public assets only; never embed household records in generated pages.

```mermaid
flowchart LR
  H[Free static HTTPS host] --> U[Installable mobile-first Next.js PWA]
  U --> S[Service worker: versioned app shell]
  U --> D[Pure TypeScript planning domain]
  U --> R[Local repository adapter]
  R --> I[(IndexedDB: private device records)]
  U --> E[Versioned JSON backup / restore and CSV export]
  D --> W[Optional Web Worker for heavier computation]
```

- Core rules for interval consumption, forecasting, costs and recommendations are pure TypeScript, independent of React, IndexedDB and host. Use scaled integers or a reviewed decimal library for energy and rates; no floating-point money arithmetic.
- Proposed storage: IndexedDB through Dexie (open-source dependency/license/version review before installation). Transactions commit related events together. Repository interfaces separate storage from domain rules; versioned migrations preserve provenance, stable event IDs and household/meter boundaries.
- Service worker caches versioned static assets and an offline fallback; IndexedDB holds records, not an indiscriminate response cache. All core navigation must reopen offline after first successful cache. Handle update prompts and migration compatibility without losing unsaved edits. Bundle fonts/icons locally; no CDN dependency for core operation.
- Ask for persistent storage where supported, handle denial and quota errors, and remind users to export. Persistence is not backup: clearing site data, private browsing, eviction or device loss can remove records [S14]. A new deployment origin cannot read the old origin's database; provide export/import migration and keep the public origin stable where possible.
- No login, multi-device sync or cross-device household sharing initially. Device/browser access is the trust boundary. An app PIN alone would not secure IndexedDB; do not claim at-rest protection from it.
- Optional OCR: benchmark open-source browser/WASM processing in a worker with assets cached after an explicit download. No upload, external OCR API or Python runtime dependency. Test actual low-end Android memory, latency, decimal accuracy and offline behavior; manual entry remains the launch path if OCR fails. Large OCR downloads have real user data costs even with NGN 0 service spending.
- Python/Pandas/scikit-learn are optional local research tools later; FastAPI, Neon/Postgres, Redis and workers are deferred, not required to demonstrate engineering quality. Learning ML must not force an unnecessary production model.
- In-app alerts recalculate while the app runs. Service workers are not continuously running timers; no guaranteed closed-app/offline scheduled alerts [S15]. Defer push/email and background scheduling until a genuinely free, suitable implementation is verified and separately scoped.

Actual initial layout: root Next.js project with `src/app` UI, pure `src/lib/domain.ts`, repository `src/lib/storage.ts`, and `scripts` for static preview/offline generation. A single application does not yet need workspace packaging; extract domain/storage packages when a second consumer justifies it. Domain tests run without a browser; storage tests cover transactions and migration failures. Demo uses a separate database/namespace and cannot modify real records.

Core entities: Household; Meter (reading kind, replacement dates); Reading (value, observed time, source, confirmation, quality); Recharge (purchase/application events, units, money components); TariffVersion (source/effective range); Budget; ApplianceScenario; ForecastResult (algorithm version, inputs, as-of, quality). UTC storage, Africa/Lagos calendar presentation. Keep corrections traceable; derive aggregates rather than silently storing conflicting totals.

Commercial scaling path: retain UI and domain packages, add authenticated server repository adapters, Postgres and migrations when cloud functionality is justified and affordable. Versioned export/schema and stable IDs support migration. Actual sync requires authorization, conflict resolution, tombstones, idempotency and retries; repository interfaces do not make those free or automatic. Preserve useful offline features and use contract tests across local/server adapters. No claim of zero future migration work.

## 9. Security, privacy and operations

Initial MVP: no application server, account, external analytics or photo upload. Records remain in the user's browser unless they explicitly export them. Static hosting still receives ordinary request metadata; do not claim absolutely no third-party data processing. Publish a concise privacy notice, local-storage limits, export/deletion behavior and hosting disclosures before the pilot.

Minimize identifiers; no full meter number, exact address or GPS required. Treat all imports and user-entered strings as untrusted, prevent script injection, deploy a restrictive compatible content security policy and minimize third-party scripts. Same-origin script compromise can expose local records. Review dependencies and ensure demo/reset never clears real records. No private records, photos or receipts in Git or logs. File exports are sensitive and are not automatically encrypted or uploaded backups; explain that clearly.

Use NDPC privacy-by-design guidance [S9] and consent for any off-device pilot artifacts. If cloud accounts arrive later, add established authentication, server-side household authorization, processor/transfer review, deletion/retention policy, least privilege, backups and restore testing before enabling sync. Existing server-auth advice applies at that stage, not to a fictitious MVP backend.

## 10. Strict NGN 0 infrastructure policy and verification

Approved spending ceiling: NGN 0 development and operation. No payment card, paid trial, subscription, API, purchased hardware/domain or automatic paid upgrade. Existing owner device/internet are assumed available; download and connectivity costs still matter. If no verified free service fits, continue locally rather than incur charges. Never ask the owner to relax the ceiling as a routine workaround.

Checked 2026-12-21:

| Component | Decision and verified limitations |
| --- | --- |
| Local development | Required baseline: existing computer, open-source tools, no hosted dependency. Mobile installation/camera/service worker checks require HTTPS or supported local development context; LAN HTTP is not generally sufficient. |
| Cloudflare Pages static hosting | Proposed candidate, not provisioned/selected. Free limits: 500 builds/month, one concurrent build, 20-minute build timeout, 20,000 files/site and 25 MiB/asset [S13]. Provider supplies a pages.dev URL and documents Next.js static export [S17]. Functions consume separate quotas and are excluded. Free pricing exists [S18]; current developer terms reviewed [S19]. No personal-only restriction identified in reviewed material, but this is not a legal guarantee or SLA. Card-free signup and the actual account's NGN 0 configuration are not yet verified; verify before selecting/deploying. |
| Vercel Hobby | Excluded from the commercial deployment plan: personal/non-commercial restriction [S7]. No paid upgrade within current budget. |
| Render / Neon / server auth | Not selected; no backend needed. Earlier research remains historical context, not infrastructure approval. Avoid cold-start/usage/retention dependencies entirely for the local MVP. |
| OCR / predictions / advice | Manual entry, local TypeScript calculation and deterministic recommendations cost no API fees. Optional open-source browser OCR only after license/device/download testing. No LLM service. |
| Monitoring / maps / notifications | No external telemetry, map tiles, SMS/email or scheduler for core MVP. Local diagnostics only, with explicit consent for sharing. |

Before any service selection record official pricing/terms, card requirement, commercial eligibility, bandwidth/storage/build/request/CPU limits where applicable, suspension/overage behavior, data retention and cancellation. Treat undocumented facts as unverified. Enable only a free configuration with no billing instrument; if signup requires payment, stop selection and retain local development. Recheck at deployment because terms can change. No guarantee of perpetually free hosted availability or commercial reliability.

## 11. Approved visual design baseline

Calm energy-planning workspace with a clear next action: “Add meter reading.” Mobile bottom navigation: Overview, Readings, Spending, Tools; settings/profile secondary. Desktop left rail. Avoid filling the MVP with navigation to unbuilt features.

Proposed starting tokens: midnight green #062F2B, electric lime #D7FF3F, warm off-white #F7FAF7, ink #102C29. Validate each actual text/background pair; lime works as an accent with dark text, not small text on white. Light/system/dark choice, visible focus, reduced-motion support and tabular numerals.

Overview order: latest confirmed units with “as of” time; conditional depletion range; add-reading CTA; interval-usage chart with gaps; monthly purchase spending and budget; one explainable suggestion. Label sample copy and numerical wireframes as synthetic. Differentiate observed, derived and estimated information through words/icons as well as colour. Charts have equivalent summaries/tables and accessible touch/keyboard behavior. Screen designs must cover first-use, stale readings, recharge between readings, failed OCR, unavailable service and demo mode.

Design deliverables DESIGN.md and design/overview.svg were approved; the implemented UI expands the navigation as requested while retaining the original identity. Original identity; no copied competitor layout. No logo, trademark or domain clearance has been performed for GridSense.

## 12. Revised roadmap with exit gates

Indicative part-time effort, not a delivery commitment; validation can overlap design.

| Phase | Approximate effort | Exit gate |
| --- | --- | --- |
| 0. Refine discovery | 1-2 weeks | Approved direction recorded; confirm real meter workflow, collect voluntary readings and discuss design. Competitor existence is not a stop condition. |
| 1. Design and baseline experiments | 1-2 weeks | Mobile/desktop flows approved; forecast protocol, offline/data-loss messaging and manual-entry path documented. |
| 2. Offline manual vertical slice | 2-3 weeks | Static PWA, IndexedDB, readings/top-ups, interval arithmetic, JSON restore/export and migrations pass tests. No cloud accounts. |
| 3. Predictive planning and demo | 2-3 weeks | Local forecasts, consumption insights, scenarios, actionable suggestions and isolated demo work offline. |
| 4. Household validation and optional OCR | 2-4 weeks | Real-meter backtests and usefulness/entry-effort results documented; browser OCR included only if justified. |
| 5. Free hosted pilot | Evidence-led | Host card-free terms/limits verified, offline recovery/update tests pass and owner authorizes deployment. No paid services. |
| 6. Commercial evolution | Evidence-led | Validate demand and retain NGN 0 ceiling until owner explicitly changes it; defer cloud features that cannot fit. |

## 13. Verification strategy

Once code exists: TypeScript typecheck/lint/static build; domain unit/property tests for top-up arithmetic, decimal precision, corrections and time boundaries; IndexedDB integration tests for migrations, transactions, quota failure and idempotency; JSON round-trip/import validation; browser E2E from initial online load to airplane-mode relaunch, entry, prediction, demo reset and restore. Test service-worker update behavior, denied persistent storage, unsupported install UX and visible storage failure. Add tenant-isolation tests only when server accounts exist.

Prediction evaluation: save each historical forecast using only information available at that time. Score subsequent balance/consumption at observable 1-, 3- and 7-day horizons, correcting only for known applied recharges and reporting excluded/invalid windows. Report MAE in kWh, sample counts, data gaps and scenario-range coverage/width; avoid percentage errors near zero. Compare recent time-weighted mean and robust-rate baselines with persistence/no-consumption baseline as context. Never pick thresholds on the final evaluation period. One household cannot establish national accuracy. Do not promise a numeric accuracy target until pilot variability is understood. Missing readings/top-ups, irregular supply, guests and appliance changes can invalidate forecasts; show these limitations and suppress false precision.

OCR, if attempted, uses held-out capture sessions and reports exact number/decimal match, abstention, correction rate, latency and download size. Manual checks: real low-end Android, desktop, supported iOS install guidance where available, keyboard/screen reader, both themes, slow network and offline. Do not write tests merely mirroring implementation.

## 14. Decision log and next-session handoff

| Date | Decision / status | Rationale |
| --- | --- | --- |
| 2026-12-21 | Confirmed: discovery/docs before implementation | Explicit owner requirement. |
| 2026-12-21 | Approved: hardware-free predictive household planning | Owner confirmed focus on forecasting, insights, appliance simulation and savings recommendations. |
| 2026-12-21 | Superseded: server-backed MVP; proposed replacement is local-first static PWA | Strict NGN 0 budget and offline/local-computation requirements remove hosted backend need. |
| 2026-12-21 | Approved: installable mobile-first PWA; strict NGN 0 budget | No paid APIs, subscriptions, hardware, domains or payment-required services. |
| 2026-12-21 | Approved: visual design; authorized implementation with more purposeful pages | Owner said the mockup looks good and asked to proceed. Nine views, with four mobile shortcuts plus More. |
| 2026-12-21 | Implemented: deterministic forecast baseline before ML | Locally evaluated arithmetic and readiness checks; real-world predictive accuracy remains unvalidated. |
| 2026-12-21 | Confirmed: no simulated data presented as measurements | Explicit owner requirement. |

### Historical implementation record: v0.1 (superseded by v0.2 below)

Implemented 2026-12-21:

- Next.js 16.5.3 / React 19.3.1 / strict TypeScript / Tailwind 4.3.5; static export, local essential assets and original app icons. Exact dependency resolution in package-lock.json. npm installation reported zero known vulnerabilities at install time; this is not a security audit.
- Nine working views on hash navigation: Overview, Unit forecast, Consumption, Meter readings, Recharges, Appliance lab, Savings plan, Budget, Data & settings. Mobile has Home/Forecast/Readings/Lab/More; desktop exposes every view. All are within the statically exported root shell, not separate SSR routes.
- IndexedDB personal ledger, timestamped readings, correction/delete, purchase versus application events, spending budget, editable appliance scenarios and rule-based suggestions. Demo is isolated in memory with permanent synthetic labels; it resets on reload and never writes into the personal database.
- Integer kobo and milli-kWh, Decimal.js at conversion/simulation boundaries; capped numeric inputs keep bounded record aggregations below unsafe integer ranges. JSON backup validates version, provenance, IDs, timestamps, units and counts; restore is explicit replacement only. CSV is analytical export, not a complete backup.
- Forecast baseline: recent 28-day valid interval mean; at least 3 eligible intervals and 7 elapsed days, latest reading within 48 hours, explicit complete-top-up confirmation. Intervals under 6 hours are excluded from forecast rates to limit rounding/timing noise; gaps over 7 days are flagged. Positive rate extrema define a scenario window. A zero-rate lower bound, upper scenario beyond 90 days, expired earliest scenario or later unobserved top-up suppresses precise dates. These thresholds are provisional product rules, not evidence of prediction accuracy.
- Production build generates a versioned service worker, manifest and local PNG icons. Cache-first shell supports offline reopening; updates wait until old tabs close. Keep at most current/previous shell caches. No development service worker. No cloud account, paid service, API or telemetry.
- Separate local Git repository initialized on branch main. No GitHub remote created; GitHub CLI is not installed. No source has been published or pushed.

Validation: 18 domain/storage tests passed. Final TypeScript check, formatting check and static production build passed after browser refinements. Manual Edge review verified desktop, 400px mobile dark/light, expanded mobile menu, synthetic reading submission and offline reload under DevTools Offline. Browser exposed an install affordance; actual installation was not performed. Initial checks found small labels, capped budget display and missing edit affordance; these were corrected. Final rebuilt-shell verification confirmed offline readiness messaging and populated scenario editing: changing a synthetic 70 W fan from 10 to 7 hours/day produced 6.3 kWh and NGN 1,260 potential savings at the synthetic NGN 200/kWh assumption. Personal records were not used for browser testing.

Known limits / remaining work: no real meter inputs or accuracy evaluation; no calibrated confidence interval, model training, OCR, account/sync, notifications scheduler, meter multi-segment management, tariff history or forecast-snapshot audit trail. Current correction replaces a record; full revision history is deferred. Single-meter replacement requires export and explicit reset. Backup merge is deferred. UI is initially composed in page.tsx; split components as workflows stabilize. No automated browser E2E yet. Real low-end Android/iOS, assistive technology, storage denial/quota simulation and long-term service-worker/migration recovery need further testing before an external pilot. JSON round-trip and repository rejection behavior have unit/integration coverage; do not claim all import/export UI paths were browser-tested. Static CSP permits inline bootstrapping for Next.js; stricter hash/nonce policy needs separate engineering. No public/commercial reliability claim.

### Current handoff: v0.2 pilot reliability work

Authorized by the owner: complete the full reliability agenda, including phone-oriented checks, backup/recovery, dated forecasts, meter replacement/reset, automated browser tests and browser-based OCR feasibility. The owner reports entering a first real meter observation; private reading values and household images are deliberately not copied into source or fixtures. No tools accessed the owner's personal browser database during this work.

Implemented 2026-12-21:

- Version-two ledger/backups accept original version-one backups. The IndexedDB name stays `gridsense-local-v1`; schema version two adds a separate recovery table. Upgrade reads preserve the old observation records. Never rename this database or change the app origin as a routine update step.
- Every changed personal save transaction stores the previous valid workspace and its new current version atomically, retaining up to five local recovery checkpoints. Import/recovery uses a replacement preview and confirmation. Invalid backups cannot overwrite records, quota failure rolls back both the write and checkpoint rotation, and a revision guard rejects stale-tab saves. A raw unvalidated recovery download is available when the stored record cannot be parsed; normal saving remains blocked in that state until an explicit recovery/reset. These checkpoints are device-local, not off-device backups. Explicit personal deletion also clears recovery history.
- Meter replacement and register reset archive the old readings/recharges, meter identity, reading kind and completeness flag. The new segment has empty readings and starts at a user-entered WAT boundary. No interval crosses segments. Household purchase spending includes archived recharges; the archived history remains readable. Unapplied tokens must be resolved explicitly before switching meters, rather than silently transferred or lost. JSON export includes all segments; current CSV is an active-meter analytical export, not a full backup.
- Forecast snapshots preserve creation time, algorithm `interval-mean-v1`, original relevant inputs, rate and scenario endpoints. Capture is explicit from Forecast, or automatic after eligible reading/recharge/completeness saves. Unchanged inputs are deduplicated; nothing is backdated. Relevant inputs are limited to the calculation window plus its preceding anchor to avoid copying years of irrelevant records into each snapshot. Original snapshots are never recalculated in place.
- Journal scoring compares with later observed balances near 1/3/7-day horizons (within six hours), accounting for recorded applied top-ups. It reports absolute kWh error and a no-consumption baseline; missing observations, corrected/deleted/retroactive inputs, incomplete/invalid intervals and possible depletion censoring are excluded with reasons. Several comparisons can overlap and are not independent households. No real prediction accuracy or savings performance has been established. Limits: 200 snapshots, 25 archived meter segments, 2 MB JSON backup document; export before explicitly clearing the journal. Clearing the journal keeps meter records.
- Existing source code is split with `src/components/pilot-tools.tsx`, `src/components/meter-scan.tsx`, `src/lib/lifecycle.ts` and `src/lib/ocr-worker.ts`. App updates display a waiting message without forced reload; failed shell installation deletes its incomplete cache. Actual update tests verify drafts and saved readings survive activation.
- Optional local OCR uses Tesseract.js 7.0.0 (Apache-2.0), its locked core dependency and `@tesseract.js-data/eng` 1.0.0 (package metadata MIT). `scripts/prepare-ocr.mjs` copies local worker/core/language assets and notices during dev/build. The pack is approximately 14.1 MiB, excluded from the initial shell and not committed as generated binaries. A size-check step precedes the explicit download. All paths are same-origin; there is no OCR API or image upload.
- OCR supports bounded JPEG/PNG files (10 MiB, 16 MP), user-controlled crop, a worker isolated from the UI, cancellation, and a 45-second recognition timeout. Candidate parsing accepts only one unambiguous numeric string and never inserts a decimal. The user must inspect/correct digits, decimal, unit and display type before saving; confirmed OCR provenance is retained. HEIC is unsupported. Photos are kept only in the open form's memory and released on exit; no training reuse or photo archive.
- The static CSP adds narrowly scoped WebAssembly compilation permission and same-origin workers for OCR; it still permits Next.js inline bootstrapping. No claim of a fully hardened CSP. Core offline use does not require downloading the OCR pack; optional cached OCR works offline after explicit download.
- Added Playwright 1.66.1 (Apache-2.0) using installed Edge, disposable profiles and a copied static export on port 4173. User authorization explicitly includes automated browser tests. Tests never load the user's browser profile, real meter artifacts or port-3000 database. Update tests modify only ignored `.test-export/sw.js`. No browser purchase, hosted CI, paid API or new service account was used.

Verified results:

- 31 domain/storage tests pass, including legacy database/backup migration, snapshot input isolation, future-outcome scoring, exclusion rules, archived-meter boundaries, recovery rotation, stale-tab conflict, raw recovery and quota rollback.
- All 12 Playwright tests pass across desktop and Pixel-sized Chromium/Edge profiles: reading/recharge/correction flow, legacy persistence, demo isolation, backup replacement/recovery/rejection, meter archiving, offline relaunch, safe waiting updates, viewport overflow checks at 360/390/768/1280 px, themes/manifest/icons, and optional OCR online/offline/cancellation without external requests.
- TypeScript and static production build pass. Dependency installation/lock refresh reported zero known npm vulnerabilities at check time; this is not a security audit.
- OCR benchmark used a single synthetic printed Arial number, with successful candidate matching on both profiles, offline reuse and a required unchecked confirmation field. This is an integration smoke test, not an LCD dataset, precision/recall result or real-meter accuracy claim. No household photo benchmark has been run.

Remaining limits and next steps:

- Physical Android/iPhone installation, actual phone memory/camera performance, Safari, assistive technology and real meter OCR are unverified. PHONE-TEST.md records these as pending; emulation is not a substitute for hardware validation. The local loopback URL is not a phone installation URL. Public hosting still needs verified card-free/account eligibility; no public deployment was created.
- Owner continues normal daily readings and actual applied-top-up logging. Do not wait for a forecast before making necessary recharges, force depletion, or run the generator to create data. Forecast evaluation begins only as future reported readings arrive; one household cannot establish nationwide accuracy.
- No cloud account/sync, paid services, IoT, payment vending, map, LLM assistant, ML training or tariff-version history has been added. Full revision histories for every correction and backup merge remain deferred; snapshot comparisons disclose historical corrections rather than silently rewriting prediction history.
- Local Git repository remains separate on main; no remote/GitHub publication. No costs incurred. Use README.md for commands; run the production build before `npm run test:e2e`. Test artifacts and generated OCR assets remain ignored.

### Current release work: v0.3 (2026-12-21)

Owner authorized all remaining deployment, review, presentation and validation-preparation work, then explicitly chose a public GitHub portfolio repository. Repository created and visibly verified: https://github.com/Olabodex/gridsense (Public). Local origin is set to that URL; commits use the owner's GitHub noreply address, not a private email. Source push and remote CI results must be recorded after verification, not inferred from repository creation.

Hosting decision: Vercel + GitHub are technically sufficient for a personal portfolio demo. Current Vercel Hobby terms remain personal/non-commercial, while GridSense has an intended commercial direction and strict NGN 0 budget. Cloudflare Pages is prepared as the alternative host, with GitHub retained for source. The owner confirms an existing Cloudflare account; the browser was at the account's sign-in screen. Authentication was not automated. Sites capabilities were inspected but did not establish its free pricing/quotas, so no Sites deployment/account was created. Primary Cloudflare documentation now explicitly confirms starting without a card. DEPLOYMENT.md records limits, direct-upload tradeoffs, account verification, security headers, rollout and origin migration.

Changes and release preparation:

- Fixed a deletion/stale-tab edge case: clear retains only an empty data model with a new revision, preventing a stale revision-zero legacy tab from recreating deleted records. Added a regression test; no personal records are retained in this marker.
- Build-generated CSP hashes authorize the required static Next.js bootstraps without a global inline-JavaScript exception. Local preview and deployment read the same header rules. Tests verify arbitrary inline scripts are blocked and user-entered note strings remain text. Inline styles and WebAssembly remain allowed for their specific UI/OCR needs; no full security certification claim.
- Mobile navigation contains keyboard focus and returns it to More on Escape. Reading dialogs have accessible names. axe-core scans cover all nine populated views in both themes; automated checks supplement, not replace, screen-reader and physical-device review.
- Added an explicit `/?demo=1` employer entry path, which stays synthetic on reload and removes the demo query when exiting. Personal entry remains the default. Committed screenshots were inspected and contain only labelled synthetic records.
- Added public privacy/pilot information, SECURITY.md, THIRD_PARTY_NOTICES.md, a privacy-preserving bug template and a pinned read-only CI workflow. Standard public GitHub-hosted runners are verified free; workflow skips private repos and uses no larger runner, cache, uploaded artifact or repository secret. Local browser tests still use disposable profiles and a separate export/port.
- PORTFOLIO.md provides project-card copy, engineering decisions, a 90-second walkthrough and honest commercial hypotheses. README shows synthetic screenshots and the architecture. This does not modify the existing portfolio website or claim trained ML/IoT/live utility data.
- VALIDATION.md provides consent/minimization guidance, interview tasks, a two-week pilot plan, explicit decision gates and a private-note template. No external participant has been contacted, recruited, interviewed or charged; there are no testimonials, retention or willingness-to-pay results.
- `scripts/package_release.py` packages only reviewed static output, checks file/asset limits, rejects private/source paths and requires the security policy. Release bundle: artifacts/gridsense-pages-v0.3.0.zip, 54 files, largest asset 3,905,767 bytes, zip 7,797,614 bytes at packaging time. It is a prepared artifact, not a deployed URL. Raw backups, private pilot notes and release zips are ignored by Git.

Verified release checks: 32 unit/storage tests and all 22 desktop/mobile Playwright tests pass. Automated accessibility scans cover all nine populated pages in both themes on both profiles. The audit found a mobile horizontally scrolling table without keyboard focus; all record/journal/archive table regions now expose named keyboard-focusable regions with visible focus. TypeScript, formatting and production build pass. Offline relaunch/update preservation, OCR online/offline/cancellation, direct demo isolation and CSP/input escaping passed. These checks do not establish physical-device accessibility or real-meter accuracy. No paid service, card, domain, API, new hardware or new authentication token was introduced. The owner subsequently signed into Cloudflare; Pages project gridsense-olabodex was created, with asset upload/public verification pending.


### Published pilot handoff (2026-12-21)

Public source push verified by remote SHA: `b7a410f0a5267f9721529c690eeed0a1505803e2` at https://github.com/Olabodex/gridsense. Cloudflare Pages Direct Upload accepted all 54 files and reported success at https://gridsense-olabodex.pages.dev/. Employer entry: https://gridsense-olabodex.pages.dev/?demo=1. Existing account used; no card, billing step, paid resource, new API token or domain purchase. GitHub is source; Pages is the static host. No hosted application backend or cloud household database.

Live HTTPS checks passed for app/manifest/icons/service worker/privacy/OCR worker and `/ocr/lang/eng.traineddata.gz`. Generated CSP and other security headers are present. Disposable mobile-sized production smoke test passed demo hydration, offline reload and offline Forecast navigation with zero page errors. Initial mistaken OCR probe omitted `/lang/` and correctly returned 404; the application's configured path returned 200. Actual phone installation and real LCD OCR remain untested.

Remote CI run https://github.com/Olabodex/gridsense/actions/runs/50887496100 passed dependency installation, TypeScript, 32 tests, formatting and build; 20/22 browser checks passed. Both update tests navigated away immediately after clicking Save, before the asynchronous IndexedDB transaction was acknowledged, and failed on the faster Linux runner. The app closes its dialog only after successful persistence. The test now waits for that completion and the new reading before relaunch, preserving its post-update persistence assertion. Follow-up run https://github.com/Olabodex/gridsense/actions/runs/50888829827 completed successfully for commit `c401b837e039028ee6469e48c7bf6dc77184ac03`: dependency installation, TypeScript, all 32 unit/storage tests, formatting, production build and all 22 desktop/mobile browser tests passed on Ubuntu/Chromium. Both corrected update tests also passed locally. The Cloudflare account plan page visibly identified Free as Current plan; no upgrade was made.

Next: complete PHONE-TEST.md on the actual phone and VALIDATION.md with consenting households. Continue daily readings and actual applied-top-up records; future outcomes are needed for honest forecast evaluation. Existing localhost data stays at its original origin. Export JSON from that browser and explicitly restore on the stable public origin/device to migrate; never clear personal data or infer automatic synchronization. No external participant was contacted and the portfolio website itself was not changed; PORTFOLIO.md provides the project card and walkthrough.

## Sources

All accessed 2026-12-21. These support desk research only; market demand remains unvalidated.

- [S1 BuyPower current product](https://buypower.ng/)
- [S2 BuyPower historical analytics and discontinuation notice](https://blog.buypower.ng/meter-consumption/)
- [S3 Ikeja Electric 2021 sustainability report, SingleView section](https://www.ikejaelectric.com/Ikeja%20Electric%202021%20Sustainability%20Report.pdf)
- [S4 D-Dey Energy developer listing](https://play.google.com/store/apps/details?id=com.ddey.energy)
- [S5 NERC tariff information and PORS](https://nerc.gov.ng/need-help/services/how-much-i-pay-for-electricity/)
- [S6 NERC FAQs: service bands and tariff receipts](https://nerc.gov.ng/faq/)
- [S7 Vercel terms, Hobby plan](https://vercel.com/legal/terms)
- [S8 Render free services limitations](https://render.com/docs/free)
- [S9 NDPC implementation guidance](https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf)
- [S10 Tesseract image quality guidance](https://tesseract-ocr.github.io/tessdoc/ImproveQuality.html)
- [S11 Next.js PWA guide](https://nextjs.org/docs/app/guides/progressive-web-apps)
- [S12 Neon plans](https://neon.com/docs/introduction/plans)

- [S13 Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
- [S14 MDN browser storage quotas and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- [S15 MDN offline and background operation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation)
- [S16 Next.js static exports and unsupported features](https://nextjs.org/docs/app/guides/static-exports)
- [S17 Cloudflare Pages Next.js static export guide](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/)
- [S18 Cloudflare developer platform pricing](https://www.cloudflare.com/plans/developer-platform/)
- [S19 Cloudflare developer platform terms](https://www.cloudflare.com/service-specific-terms-developer-platform/)

- [S20 Playwright test configuration](https://playwright.dev/docs/test-configuration)
- [S21 Playwright installed browser channels](https://playwright.dev/docs/browsers)
- [S22 Tesseract.js local worker/core/language setup](https://github.com/naptha/tesseract.js/blob/master/docs/local-installation.md)
