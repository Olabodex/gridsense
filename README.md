# GridSense

**Know your power. Control your spending.**

Electricity planning for Nigerian households. Track your units, understand your usage and explore ways to manage energy costs—without additional hardware.

[Open GridSense](https://gridsense-olabodex.pages.dev/) | [Try the demo](https://gridsense-olabodex.pages.dev/?demo=1)

Preview the features with sample data. No account required.

![GridSense overview using labelled synthetic demo data](docs/assets/demo-overview.png)

GridSense helps answer: **How quickly are my units going, when might I need to recharge, and which routine changes could help?** It does this without an extra hardware purchase or a paid API. No forecast accuracy, actual savings or willingness-to-pay result is claimed.

Physical-device installation, real meter OCR and household forecast accuracy still require validation.

A local-first electricity planning PWA for Nigerian households. Built with Next.js, strict TypeScript, Tailwind CSS, Dexie/IndexedDB, Decimal.js and Lucide. No application backend, paid API or hosting account is needed for this version. Tesseract.js is an optional browser-only OCR experiment; Playwright provides isolated local browser tests.

## Use on your phone

Open [GridSense](https://gridsense-olabodex.pages.dev/) in your phone browser. Using it in the browser is enough; home-screen installation is optional.

- Android Chrome: open the three-dot menu, choose **Add to home screen**, then **Install** (wording can vary).
- iPhone Safari: open **Share**, choose **Add to Home Screen**, enable **Open as Web App** if shown, then tap **Add**.

Official instructions: [Google Chrome](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en), [Apple Safari](https://support.apple.com/guide/iphone/iphea86e5236/ios).

Let the app finish its first download and check Data & settings for offline readiness before trying airplane mode. Records do not sync between your computer and phone. Export a JSON backup from the browser holding your readings, then explicitly restore it on the phone if you want to move that history. Export any existing phone records before replacement.

## Run locally

Requires Node.js 24 (tested with 24.13.1) and npm. Dependencies are open source; installing them requires internet access.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Development mode intentionally does not register a service worker, to avoid stale development bundles.

For the installable, offline production preview:

```sh
npm run build
npm start
```

Open http://localhost:3000, let the initial shell download, then check Data & settings for offline readiness. The local static server binds to loopback only. A phone cannot access the computer's loopback; real-device installation needs a suitable HTTPS origin. The public HTTPS app is available at https://gridsense-olabodex.pages.dev/

## What works

- Nine workspace pages: Overview, Unit forecast, Consumption, Meter readings, Recharges, Appliance lab, Savings plan, Budget, Data & settings.
- Empty personal workspace backed by IndexedDB; manual readings, corrections, deletion and purchase/application recharge tracking.
- Local interval calculations, readiness-gated depletion scenarios and consumption tables/charts.
- Editable appliance what-if scenarios, tariff-based cost estimates and deterministic recommendations.
- Monthly purchase budget, versioned JSON backup/replace restore, active-meter CSV export and local deletion.
- Automatic migration of version-one records/backups, five transactional recovery checkpoints, raw recovery export on a failed validation, and stale-tab write protection.
- Replacement/reset archives that preserve old meter records and household spending.
- Original forecast snapshots with chronological 1/3/7-day balance evaluation and explicit exclusion reasons.
- Optional cropped-photo OCR with a separate 14.1 MiB local engine/model pack, no upload, a 45-second recognition timeout, cancellation and mandatory human confirmation.
- Responsive light/dark themes, manifest/icons, versioned offline shell and a separate synthetic demo.

Open **Explore demo** to review a populated workspace. Every demo record is synthetic. Demo edits are temporary and disappear on page reload; they never overwrite personal records.

## Important limits

Predictions are an unevaluated transparent baseline, not a guarantee. The window uses positive observed rate extremes in eligible recent intervals; it is not a calibrated confidence interval. Forecast readiness requires a fresh balance, complete top-up history, at least seven days and three valid intervals. Forecast intervals must span 6 hours to 7 days; shorter intervals remain in consumption history. More than 7 days between readings is flagged, and unbounded or more-than-90-day upper scenarios are suppressed. These rules require real-household evaluation.

Core operation works offline after a successful first download. Browser data can be cleared or evicted; persistent storage does not replace backups. There are no accounts, off-device automatic backups, cloud sync, live meter connection, payment processing or guaranteed closed-app scheduled alerts. Local recovery checkpoints share the same browser storage risks as the main ledger. Cumulative-register mode supports usage calculation, not depletion planning.

Restore validates the schema, record IDs, units, times and size before showing a replacement preview. This version supports **replacement only**, not merge. Export before replacing. Imported personal and synthetic data cannot be mixed.

App updates wait for existing tabs to close to avoid interrupting forms. The offline shell does not cache private server responses: no such API exists. Static-export Next.js requires inline bootstrapping. The build hashes those scripts into the CSP instead of allowing arbitrary inline JavaScript; inline styles and WebAssembly compilation remain narrowly allowed for the UI and OCR. This is not a claim of an independent security audit. No third-party scripts are intentionally loaded. Hosting must be separately verified against the NGN 0 budget before deployment.

## Checks

```sh
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run format:check
```

Domain tests cover top-up timing, invalid intervals, forecast gates, short-interval noise, zero-rate scenarios, precise monetary inputs, simulation and Lagos month boundaries. Storage tests use fake-indexeddb and cover persistence and rejection of synthetic/invalid writes. Playwright tests cover original database migration, top-up entry, corrections, demo isolation, backup/restore/recovery, meter replacement, offline reload, safe pending updates, responsive layouts, manifest assets and a synthetic OCR path. They run against a disposable export on port 4173 using fresh profiles, never the personal browser profile. Real low-end Android/iOS and assistive technology checks still remain before an external pilot.

The browser suite uses installed Microsoft Edge on Windows by default, avoiding a browser download. On other platforms, set `PW_CHANNEL` to a supported installed browser channel or install a suitable Playwright browser using its official tooling. Tests require the production build first. They copy `out` to ignored `.test-export` before testing; the update test changes only this disposable copy. Public CI uses standard free GitHub-hosted runners, without hosted caches or uploaded artifacts.

OCR engine assets are copied from locked npm packages by `scripts/prepare-ocr.mjs` during `predev` and build. Generated `public/ocr` binaries are ignored by Git and excluded from the initial service-worker shell. Users opt into their download, after which they can be used offline. One synthetic printed-image benchmark is not a real meter accuracy result. No paid OCR or LLM service is called.

## Source map

- `src/app/page.tsx`: client workspace, navigation, forms and page composition.
- `src/app/globals.css`: responsive visual system and themes.
- `src/lib/domain.ts`: pure calculation and backup-schema functions; no browser or React dependencies.
- `src/lib/storage.ts`: versioned IndexedDB repository with atomic checkpoint/write transactions and revision conflict checks.
- `src/lib/lifecycle.ts`: meter archiving and original forecast capture/evaluation.
- `src/components/pilot-tools.tsx`: journal, archive and recovery views.
- `src/components/meter-scan.tsx`, `src/lib/ocr-worker.ts`: local crop/candidate flow and bounded worker orchestration.
- `tests/pilot.spec.ts`: desktop/mobile browser workflows with disposable synthetic fixtures.
- `scripts/offline.mjs`: generates an asset-versioned service worker and candidate static-host headers after build.
- `scripts/serve.mjs`: local production preview server.
- `public/`: manifest and original app icons; all essential assets are local.

```mermaid
flowchart LR
  Host[Static HTTPS assets] --> UI[Next.js installable PWA]
  UI --> Rules[Pure TypeScript planning rules]
  UI --> Store[IndexedDB repository and recovery]
  UI --> OCR[Optional local OCR worker]
  Store --> Export[Versioned JSON export and restore]
```

Future cloud storage can implement a repository adapter while reusing the pure planning rules; synchronization still requires explicit conflict and authorization design.

## Household validation

Use the same kWh display. Record a timestamped balance at a convenient regular time (ideally daily), plus each top-up's units and actual application time. Do not enter full meter numbers, addresses or prepaid token strings. Never force depletion or run a generator for test data. Do not commit real readings, photos, receipts or backups.

The current product and dependencies are not a claim of commercial readiness or validated savings. The public app serves static assets; household records stay in the browser.

## Release and contribution

See [SECURITY.md](SECURITY.md) for the data boundary and reporting guidance. The static pilot is hosted on Cloudflare Pages Free. After building, `npm run package:release` uses Python 3.11+ to check static upload limits and create an ignored deployment zip; Python is not needed by the app or OCR at runtime.

The public-repository CI workflow runs standard Ubuntu jobs only and skips private repositories under the current budget policy. It does not upload artifacts, use a hosted cache or provision infrastructure. Remote CI status must be verified for the published commit.

Project license selection remains with the owner. Third-party licenses are recorded in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Screenshots are synthetic; do not contribute household records or private photos.
