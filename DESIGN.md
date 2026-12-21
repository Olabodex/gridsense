# GridSense product design v1

Date: 2026-12-21. Status: visual direction approved and implemented in local v0.1; expanded navigation requested by the owner.
Product direction and NGN 0 constraint are approved in PROJECT.md. This document records the design baseline; no new services or costs are approved.

## Design objective

Answer three household questions: How many units did I last have? How long might they last? What practical change could help? Every answer must distinguish a meter observation from a calculation or scenario. Manual reading entry must be fast enough to become a habit.

Companion visual: [design/overview.svg](design/overview.svg). It shows mobile dark, mobile light and desktop dark compositions. All numbers and dates in it are synthetic design examples, not pilot results or evaluated predictions. SVG is a review artifact, not application code.

## Navigation and screen inventory

Updated implementation navigation: nine workspace views (Overview, Unit forecast, Consumption, Meter readings, Recharges, Appliance lab, Savings plan, Budget, Data & settings). Mobile provides Home, Forecast, Readings, Lab and a More drawer; desktop exposes every view in the sidebar. This supersedes the original four-tab sketch at the owner's request. Keep the primary action, Add reading, prominent on Home and History; avoid a floating control that obscures data. A Record recharge secondary action opens a distinct flow. No login or paywall.

| Screen | Purpose and content | Primary action |
| --- | --- | --- |
| Welcome | Tagline, brief explanation of device-local data, Start with my meter and separate Explore demo choice | Set up meter |
| Meter setup | Optional household nickname; reading kind (remaining kWh or cumulative import); required confirmation that the display uses kWh. Provider optional; tariff can wait | Add first reading |
| Home | Last confirmed balance/time; forecast state; reading/recharge actions; interval usage summary; current monthly purchase spending; one contextual next step | Add reading |
| Add reading | kWh, observed date/time, reading kind reminder, optional note; review unusual changes | Save reading |
| Record recharge | Credited kWh; optional gross amount; purchase time; applied / not yet applied; application time if applied | Save recharge |
| History | Readings and recharge events; filter by type; edit/correct/delete with consequence preview | Add reading |
| Plan | Appliance scenarios and monthly spending budget; edit watts, hours, duty factor and price assumptions | Create scenario |
| Scenario detail | Baseline versus proposed use; kWh and cost difference; assumptions and limits; save named scenario | Save scenario |
| Insights | Valid interval usage, calendar-day average, forecast explanation and evidence-based suggestions; accessible data table | Explore a suggestion |
| Settings and data | Theme, installation help, device storage status, JSON backup/restore, CSV export, local deletion and demo switch | Export backup |

## Core flows

```mermaid
flowchart TD
  A[Welcome] --> B[Set up meter]
  A --> X[Separate synthetic demo]
  B --> C[Save first reading locally]
  C --> D[Home: building history]
  D --> E[Add another reading or applied top-up]
  E --> F{Intervals valid and enough history?}
  F -->|No| G[Explain missing or inconsistent data]
  G --> E
  F -->|Yes| H[Show conditional forecast and consumption insights]
  H --> I[Explore appliance scenario]
  I --> J[Explain potential savings and assumptions]
  H --> K[Export household backup]
```

First-use onboarding must not force a tariff, full meter number, GPS permission, account or appliance inventory. Explain how to locate the correct display using the user's meter instructions; do not invent a universal meter keypad code. Cumulative-register users can see interval usage, but depletion planning remains unavailable until a valid remaining-credit observation is supported. Do not subtract cumulative imports from an arbitrary purchased total to invent a balance.

## Reading and recharge interaction

Use a labelled decimal input with numeric-friendly mobile keyboard; accept a valid pasted decimal without silently changing its meaning. Timestamp defaults to now in Africa/Lagos and stays editable. Show unit in the label, not only as a placeholder. Save commits locally before showing success. Submit locks during the transaction to prevent double writes; preserve values on failure. No unsupported OCR button in the first manual slice.

On an unexpected increase ask whether a recharge was applied. Let the user save a flagged observation or return to correction; do not secretly insert a recharge or silently change the reading. If a top-up and reading share the same timestamp, ask which happened first. Meter reset/replacement starts a new segment. Never calculate across an unresolved reset.

Recharge form copy: “Buying a token and applying it to your meter can happen at different times.” A not-yet-applied purchase affects spending only. Later marking it applied records its application event. If amount is omitted, units remain usable but spending totals disclose incomplete amounts. Zero, missing and unknown are separate states.

History correction preview explains which derived intervals/forecasts will change. Destructive deletion needs confirmation; preserve the screen focus afterward. Never claim a correction improved prediction accuracy without evaluation.

## Forecast presentation and honesty

The hero pairs “Latest confirmed balance” with its observation timestamp. It must never display the last balance as a live reading. Any balance projected to now is a separate labelled estimate; the first release can avoid that extra number entirely.

| State | Home copy / behavior |
| --- | --- |
| No readings | “Start with your meter balance.” No sample household numbers in personal mode. |
| One valid reading | Show observation; “Add more readings to learn your usage.” No depletion date. |
| Building history | Show valid observed intervals; explain readiness requirements and progress. Do not imply readiness proves accuracy. |
| Ready | “Estimated run-out window” with dated range, calculation time and link to assumptions. Display “Scenario range; not a guarantee.” |
| Stale | Keep observation timestamp; “Add a fresh reading to update your plan.” Hide actionable depletion timing when freshness gate fails. |
| Inconsistent ledger | “Check this interval” with the events causing the discrepancy; suppress affected forecast. |
| Near-zero rate | “Not enough recent usage to estimate a run-out date.” No infinite or implausibly distant date. |
| Already elapsed | Never leave a past run-out window as current advice; request a reading and explain the outdated estimate. |

Initial readiness gates remain the proposal in PROJECT.md: at least seven elapsed days, three valid intervals, a reading within 48 hours and complete applied-top-up history. No percent confidence or “AI accuracy” score. Explain that supply changes and household behavior can move the estimate. Calculate the range from actual history using a documented algorithm; never hard-code mockup dates in the product.

Synthetic illustration only: 42.6 kWh at 20 Dec 2026 18:00, recent mean 5.0 kWh/day, illustrative low/high usage 4.2–6.1 kWh/day gives a scenario window about 27–30 Dec. This is arithmetic for layout, not a forecast benchmark or actual household claim.

## Consumption insights

Use interval bars showing start/end and total kWh. If plotting daily averages, label them “Average per calendar day in each reading interval”; do not fabricate daily measurement bars between irregular observations. Leave invalid intervals visibly missing with a textual reason. Zero consumption is a real value, not a missing-data placeholder.

Comparable-period change insights require valid coverage and disclose unequal durations or incomplete data. Purchase spending uses purchase timestamps; consumed energy uses reading intervals. Monthly budgets track recorded purchases initially and say so. Do not imply prepaid purchases equal that month's consumption cost.

## Appliance simulation and savings recommendations

Inputs: editable appliance name, watts, daily operating hours, duty factor, days and tariff in NGN/kWh with source/effective date or explicit user-entered assumption. Presets are editable examples; an appliance name does not establish its power draw. Missing tariff still permits kWh simulation; do not silently assign a Nigerian national price.

Show baseline and proposed values together. Explain the calculation with actual inputs. Synthetic example: 70 W fan, duty factor 1, reduce 10 to 8 hours/day for 30 days = 4.2 kWh estimated reduction. At an illustrative user-entered NGN 200/kWh this is NGN 840 potential savings. Both the wattage and tariff are assumptions. Do not imply this is the user's largest load or a verified saving.

Suggestions use local deterministic rules and say why they appear: a saved scenario, budget trajectory, reading gap or observed interval change. A generic tip is labelled general guidance. Never imply sparse meter observations identify individual appliance use. Let users dismiss suggestions; do not recommend unsafe restrictions on refrigeration, medical equipment or essential cooling. Overlapping scenarios are not additive until overlap is resolved.

## Visual system

Use whitespace, restrained borders and clear typography instead of dense dashboard ornament. A distinctive simple energy-path mark can be refined later; no trademark clearance is implied.

| Token | Light | Dark |
| --- | --- | --- |
| Canvas | #F7FAF7 | #071D1A |
| Surface | #FFFFFF | #102C27 |
| Primary text | #102C29 | #F1F7F3 |
| Secondary text | #47635B | #AEC3B7 |
| Brand | #062F2B | #062F2B |
| Accent | #D7FF3F | #D7FF3F |
| Divider | #DCE6DF | #29473D |

Lime actions always use dark text. Use system fonts initially, 16px body, 12–14px support labels, 28–36px key figures and tabular numerals. Comfortable 44px minimum touch targets, 16px mobile gutters, 8px spacing rhythm, 16–24px card radii. Validate final pairings rather than treating token choices as accessibility certification. Charts need text/table equivalents. Respect reduced motion and support 200% text zoom without clipping. Mobile starts at 360px; larger layouts reflow content without introducing extra features.

## Offline, installation and local data UX

- Initial download: show caching progress only if measured. “Ready offline” appears only after essential assets are cached successfully.
- Offline: “Offline · saved on this device.” A network badge must not imply cloud sync. Failed local save is a blocking error, not a success toast.
- Installation: user-initiated Install action where supported; platform-specific instructions otherwise. Dismissible education, no forced prompt. Verify actual browser behavior during implementation.
- Storage: “Stored in this browser. Export a backup to protect your history.” Persistent storage request is optional; denial does not block entry. Clearing browser data/device loss can delete records.
- Backup: JSON is the complete versioned restore format; CSV is for analysis and is not a complete backup. Preview imported household, event counts, date range and replace/merge choice. Reject unsupported versions, duplicate conflicts and invalid data without partial writes. Offer export before replacement.
- Update: finish or preserve edits before activating a new app version; keep the existing working shell if update fails. No invented migration success.
- No guaranteed closed-app scheduled alert. Low-unit and stale-reading messages appear when the app runs. No permission request for notifications in this slice.

## Demo behavior

Persistent “Demo · synthetic data” banner on every screen; all exports include synthetic provenance. Demo can offer ready, first-reading, stale and inconsistent examples. Switching modes never mixes records. Reset only resets demo storage. In personal mode an empty ledger stays empty. No real household evidence in screenshots, committed fixtures or the design artifact.

## Review and next gate

The owner approved the visual direction and asked for additional menu/pages. The local v0.1 implementation contains nine useful views, rather than placeholder pages. See PROJECT.md for verified behavior and remaining testing. The original SVG remains a synthetic design reference; the running application is the current layout. Continue with real-meter workflow validation and iterative refinements. Public hosting and paid services remain outside the authorized local build.
