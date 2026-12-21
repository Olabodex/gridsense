# GridSense — project case study and demo

**Know your power. Control your spending.**

Built by Ponle Olabode, a Computer Science graduate based in Lagos, Nigeria. GridSense is separate from BioChain. Public source: https://github.com/Olabodex/gridsense. Live app: https://gridsense-olabodex.pages.dev/ Employer demo: https://gridsense-olabodex.pages.dev/?demo=1.

## Project card copy

GridSense is a local-first electricity planning PWA for Nigerian households that do not want to buy additional hardware. It turns confirmed prepaid-meter readings and applied top-ups into consumption insights and cautious unit-depletion scenarios, with an appliance what-if lab and budget planning. It works offline after its first download and offers optional on-device OCR.

**Stack:** Next.js, TypeScript, Tailwind CSS, IndexedDB/Dexie, Decimal.js, Tesseract.js, Vitest, Playwright and axe-core.

**Status:** functional pilot-stage application; household and physical-device validation ongoing. Do not describe it as a live IoT monitor, a trained ML model, a payment platform, utility-verified analytics or proven energy savings.

## Engineering problem

A recharge receipt shows a purchase, not when its units reach the meter or how quickly they are used. Sparse readings, outages and changing household routines make precise run-out promises misleading. The product must be useful before hardware or a paid backend is available, keep uncertainty visible and protect a real household's history.

## Decisions worth discussing in an interview

- A static PWA and IndexedDB provide offline entry and local computation within a zero-service-spend budget. Repository boundaries keep domain calculations separate from UI and persistence for future cloud evolution.
- Purchase and application timestamps are separate events. Remaining-unit consumption is opening balance plus actually applied units minus closing balance; reset/replacement archives prevent invalid cross-meter intervals.
- Forecasts use an explainable baseline and readiness rules before ML. Dated snapshots keep original inputs, so later observations and corrections cannot silently improve old predictions.
- Device-local privacy avoids a household cloud database, but makes backup/export, origin stability, storage failure and stale-tab conflicts product concerns. Atomic recovery and revision checks address those risks.
- OCR is opt-in and local, with a separate large model pack, crop/size limits, timeout, cancellation and required human confirmation. A synthetic printed-digit smoke test is not represented as meter LCD accuracy.
- The build emits CSP hashes for required framework scripts and shared host/preview security headers. Browser tests verify rendering, script denial, input escaping, offline updates and accessible navigation rather than relying on screenshots alone.

## Ninety-second employer walkthrough

1. Open `/?demo=1` on the verified deployment. Point out the persistent synthetic-data banner.
2. Show the last reported balance separately from its forecast scenario window and explain the assumptions.
3. Open Consumption: each bar is an interval-derived daily average, not an invented hourly sensor measurement.
4. Open Recharges and explain purchase versus actual application timing.
5. In Appliance Lab, edit a scenario and show how the potential saving follows from watts, hours, duty factor and an assumed tariff.
6. Show Forecast journal: original inputs are preserved and future outcomes are needed to score errors.
7. In Data & settings, show export/recovery, meter archiving and the local-storage boundary. Explain that offline operation was tested and that real-device results remain separate evidence.

## Validation evidence

Use the dated counts in PROJECT.md and the CI run for the published commit. Do not hard-code a green build badge or claim a remote workflow passed before it actually ran. The repository includes unit/storage and desktop/mobile browser checks plus automated accessibility scans. Automated checks do not constitute full WCAG certification or an independent security audit.

The owner's household is the initial real-world test bed. External retention, willingness to pay, realized savings, national forecast accuracy and real-meter OCR quality are not established. Screenshots committed for presentation must come only from labelled synthetic demo data.

## Commercial hypotheses

The proposed value is useful planning without a hardware purchase. Continued reading entry and willingness to pay remain assumptions to validate with households. Future collaboration, cloud sync or business reporting should follow evidence; the current implementation does not need paid services to operate locally. Source visibility does not imply a specific open-source license or a commercial launch.
