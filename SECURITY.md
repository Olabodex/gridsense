# Security and privacy

GridSense is a pilot-stage, local-first PWA. This file describes actual controls and review limits; it is not a claim of a professional penetration test or regulatory certification.

## Data boundary

Personal readings, purchases, meter archives, snapshots and recovery versions are stored in IndexedDB in the user's browser. No account, cloud database, third-party telemetry or payment API is part of this release. A hosting provider still receives ordinary web request metadata. An unlocked device/browser, a malicious extension or a same-origin script compromise can expose local data; there is no application-level at-rest encryption claim.

Never attach household backups, meter photos, recharge tokens, addresses or complete meter identifiers to a public issue. Use a synthetic reproduction. Keep private pilot records outside Git in an ignored directory. Dependencies are locked; installation audits are useful but do not establish that the application is vulnerability-free.

## Implemented controls

- React renders user strings as text. Imported JSON is bounded to 2 MB, schema-validated, stripped to approved fields and reviewed before replacement; there is no dynamic code evaluation of imported values.
- The build derives CSP hashes for required static Next.js inline scripts. Arbitrary inline JavaScript is not allowed. WebAssembly compilation is enabled for the optional same-origin OCR engine; inline styles remain allowed for runtime UI positioning. Do not add `unsafe-eval` or restore a global inline-JavaScript exception.
- Static response headers reject framing, set nosniff, restrict referrers and sensitive permissions, and restrict asset embedding to the same origin. The local production server reads the same generated header rules as the deployment bundle.
- Transactional saves preserve previous valid state, bounded recovery copies and a monotonic current revision. Stale tabs cannot overwrite changed data or recreate a cleared legacy workspace; deletion retains only a blank revision marker, not personal records.
- Model assets are optional and same-origin. OCR has file/pixel limits, timeouts, cancellation, manual fallback and required candidate confirmation. Photos are not uploaded, archived or committed.
- Service-worker updates wait for old clients, avoid forced activation during drafts and remove incomplete shell caches after installation failure. Browser tests exercise an actual waiting update and offline relaunch.
- GitHub CI uses pinned first-party actions, a read-only token, no persisted checkout credential, no repository secrets, and no cache/artifact storage. It skips private repositories under the current zero-budget policy.

## Reporting

Use GitHub's private vulnerability reporting for this repository if the maintainer has enabled it. Otherwise contact the maintainer through an existing private channel to arrange disclosure; do not publish sensitive exploit details or private data in an issue. The project currently makes no guaranteed response-time commitment.

## Review limits

Automated accessibility/security/browser checks cover the declared tested paths only. Physical Android/iOS and screen-reader review, actual meter OCR quality, external household validation and independent security assessment remain separate work. Check the public CI runs for verified automated results. No financial transactions or utility-authorized meter control are implemented.
