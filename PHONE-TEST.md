# GridSense household pilot acceptance checklist

This is a manual physical-device checklist, not a claim that Android or iPhone hardware has already been tested. Automated tests use Edge desktop and a Pixel-sized Chromium profile. They do not establish Safari compatibility, camera quality or real phone memory/performance.

## Protect the existing household log

1. On the browser where your real reading is saved, export a JSON backup in Data & settings. Keep the downloaded file outside the browser's own storage.
2. Continue using the same origin: scheme, hostname and port. `localhost:3000` and `127.0.0.1:3000` have different local databases. A different device has a different database too.
3. The v0.2 upgrade preserves v0.1 records, adds meter archives and a forecast journal, and keeps up to five local recovery versions before personal changes. Recovery checkpoints are not off-device backups.
4. Do not clear site data, delete the personal workspace or reinstall the browser as an update step. Finish drafts, close all GridSense tabs, then reopen on the same origin to let an app update activate.

## Physical device prerequisites

- Use an already verified HTTPS installation URL when one exists. No public host has been selected or deployed by this work. A computer's localhost URL is not reachable as that same origin from a phone.
- The local production preview (`npm run build`, then `npm start`) supports desktop PWA testing. Development mode does not register a service worker.
- On a real Android/iPhone, record OS/browser version, approximate device age, date, theme and test outcome. Keep exact address, full meter number, tokens and private photos out of Git, bug reports and screenshots.
- Use the synthetic demo first. Do not delete real readings to test error states.

## Checklist

| Check | Expected result | Actual device result |
| --- | --- | --- |
| Launch and first download | Overview loads, buttons remain readable, no sideways page scrolling | Pending |
| Install | Supported browser provides install/Add to Home Screen; unsupported browser receives instructions | Pending |
| Core offline readiness | Settings reports shell cached only after successful caching | Pending |
| Airplane-mode launch | After initial online caching, close/reopen app; core pages and saved observations remain available | Pending |
| Offline reading | Add a synthetic reading in demo, with a valid time and display type; no cloud connection required | Pending |
| Phone keyboard | Decimal balance and amount entry are usable; timestamps clearly use WAT | Pending |
| Recharge timing | Purchased but unapplied token affects spending only; applying it affects relevant intervals | Pending |
| Forecast first week | Insufficient history shows an explanation, not an invented depletion date | Pending |
| Backup/restore | On a disposable personal test workspace, export JSON, restore through review and verify counts/values; current real household data must not be used for destructive tests | Pending |
| Meter reset/replacement | In a disposable workspace, old meter remains archived; new one has no cross-boundary intervals | Pending |
| Update while editing | A ready update waits; draft stays intact; after saving and closing tabs, records survive the new shell | Pending |
| Daylight and midnight themes | Main text, dates, forms, error states and navigation remain legible | Pending |
| Zoom and assistive tech | Try large text/200% zoom, screen reader and external keyboard where available; no hidden essential content | Pending |
| Low-end device responsiveness | Record latency, heat or crashes; do not assume desktop timings predict phone performance | Pending |

## Optional OCR experiment

The engine pack is approximately 14.1 MiB before transport compression, in addition to the basic app. This uses internet data even though it costs no API fees. The app first shows the size, then asks for an explicit download action. Do not download it if that data cost is unsuitable; manual entry remains fully functional.

After downloading the pack, select a JPEG/PNG up to 10 MiB and 16 megapixels. Crop tightly around only the numerical kWh display and decimal point. HEIC is not currently supported. Check every digit, decimal, kWh unit and display type before saving any OCR-assisted reading. A candidate can be wrong even when it looks plausible; the engine never inserts a missing decimal automatically. There is a required confirmation checkbox and an editable value.

Try clear daylight, indoor lighting and a mildly angled photo of your actual meter, with consent. Record exact-number match, abstention/manual correction, latency and crash outcomes in a private log. Keep household photos off Git; they are not uploaded by the app or retained after leaving the form. Do not convert OCR output into a real measurement without checking it against the display. Repeat one trial offline after the pack is cached. Cancel one trial and confirm no reading was saved.

The automated benchmark uses one synthetic printed number, not an LCD or field dataset. It proves the code path can work and make no external requests; it does not establish meter-reading accuracy. Treat OCR as experimental until a representative, consented meter-photo benchmark supports it.

## Forecast evaluation

Once history is eligible, a new reading/recharge/completeness confirmation can capture a forecast automatically. The Forecast page can save the current eligible forecast explicitly. No past prediction is invented from later history.

Snapshots keep the algorithm, original input records, creation time, daily rate and scenario window. Later readings within six hours of 1-, 3- or 7-day horizons can score balance error, accounting for actually applied top-ups. Missing observations, corrected historical inputs, invalid intervals and possible depletion censoring are excluded with reasons. Several comparisons can share observations: these are not independent households or nationally representative accuracy figures. No historical snapshot can prove a savings claim.

Export JSON periodically to preserve the journal; local limits are 200 snapshots, 25 archived meter segments and a 2 MB backup document. The journal can be explicitly cleared after export without clearing meter records. No forced depletion or generator running is needed for validation.
