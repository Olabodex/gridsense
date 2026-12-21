# Zero-budget deployment

Target: Cloudflare Pages Free, static files only, on the included `pages.dev` HTTPS address. Public source: https://github.com/Olabodex/gridsense. No Workers Functions, D1, R2, paid plan, card, custom domain or API token is necessary for the first dashboard upload.

## Why this host

Vercel and GitHub are technically sufficient for a personal portfolio deployment. Vercel Hobby's current terms restrict use to personal/non-commercial projects; GridSense is also intended for commercialization. GitHub remains the source host. Cloudflare Pages is the proposed public app host because its published offering supports starting free without a card, without the same personal-only restriction found in Vercel's Hobby terms. This is a provider-terms review, not a guarantee of permanent availability or commercial compliance.

Verified 2026-12-21 from primary sources:

- [Pages product](https://www.cloudflare.com/products/pages/): free start without a credit card; includes the provider subdomain and HTTPS.
- [Pages limits](https://developers.cloudflare.com/pages/platform/limits/): Free allows 500 builds/month, one concurrent build, 20-minute build timeout, 20,000 files and 25 MiB per asset. This release is built locally, so it does not need a hosted build pipeline.
- [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/): dashboard accepts a zip/folder of prebuilt files; the dashboard upload has a 1,000-file limit. The release packaging check verifies its file count and largest asset before upload.
- [Developer platform terms](https://www.cloudflare.com/service-specific-terms-developer-platform/): reviewed; no personal-only restriction identified. Standard acceptable-use and provider suspension/changes still apply.
- [Vercel terms](https://vercel.com/legal/terms): Hobby is personal/non-commercial.
- [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits): not selected as commercial SaaS hosting.
- [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions): standard public-repository runners are free. This repository workflow excludes private repositories, larger runners, caches and artifact uploads.

Do not add billing information or enable paid upgrades. Verify the account UI still offers a genuinely free static Pages project before the final upload. If payment is required, stop and keep the local app. Sites was inspected but its available hosting capability response did not establish price/quotas, so it was not selected for this strict-budget release.

## Build and package

```sh
npm ci
npm run typecheck
npm test
npm run format:check
npm run build
npm run test:e2e
```

Upload only the contents of `out`, with `index.html`, `sw.js`, `_headers`, `_next` and optional `ocr` assets at its root. Do not upload the source checkout, `.git`, test reports, local backups, `.env` files or `node_modules`. The prepared deployment zip is ignored by Git. Preserve `_headers`; these are the app's generated security headers.

## First upload using the existing Cloudflare account

1. Sign in personally at https://dash.cloudflare.com/ if requested. Do not send passwords, OTPs or session tokens in chat.
2. Open Workers & Pages, choose Create, then Pages and Direct Upload/Upload assets. Avoid creating a Worker or enabling a paid plan.
3. Select a stable available project name, preferably `gridsense-olabodex`. The provider determines availability; no URL is claimed until deployment succeeds.
4. Confirm the plan is free and no billing method is requested. Upload the prepared static zip/folder and publish.
5. Record the returned HTTPS URL in PROJECT.md and README. Never invent a deployment result.

A Direct Upload project cannot later be switched to Git integration in place under current provider guidance; future updates can use dashboard uploads or Wrangler. Starting with Direct Upload avoids GitHub app permissions and API tokens. A later move to another origin requires explicit data export/import.

## Post-deployment verification

- Check the HTTPS app, `manifest.webmanifest`, both PNG icons, `sw.js`, privacy notice, security headers and optional OCR assets return successfully.
- Verify CSP is enforced, the app hydrates, there are no unexpected external requests, and all core routes reopen offline after caching.
- Complete PHONE-TEST.md on the actual phone. Emulation cannot establish native installation, Safari, camera or low-memory behavior.
- The public origin has a new browser database. Export the existing localhost JSON, then explicitly restore it on the chosen device/origin; no data moves automatically and it is not uploaded to an application server.
- Keep the URL stable. Finish drafts and close all app tabs before activating a new shell. Rollback should redeploy a known-good complete export, never clear personal browser storage.

## Current state

Deployed 2026-12-21: https://gridsense-olabodex.pages.dev/ using the existing account and Pages Direct Upload, with all 54 static files accepted. The flow requested no billing/card, paid plan, custom domain, database, Function or new token. The dashboard reported success; a separate read-only plan check showed Free as Current plan. GitHub source is public at https://github.com/Olabodex/gridsense; source publication and CI evidence are in PROJECT.md.

HTTPS checks returned 200 for the app, manifest, icons, service worker, privacy page, OCR worker and the language pack at `/ocr/lang/eng.traineddata.gz`. Live responses enforce the generated CSP, nosniff, frame denial and privacy/permissions headers. A disposable mobile-sized browser loaded the labelled demo, reloaded offline and opened Forecast offline with no page errors. Actual physical-device installation remains pending. A mistaken probe of `/ocr/eng.traineddata.gz` returned 404; the app uses the verified `/ocr/lang/` path.

For dashboard updates, use Workers & Pages > Create application > Upload your static files > Back > Continue to Pages > direct upload, or open the existing Pages project to create a deployment. The first static upload entry now defaults to Workers; choose the explicit Pages workflow. Keep this project/origin stable and never clear household storage during deployment.
