# Household validation kit

Status: prepared protocol; no interviews, external household recruitment, measured savings or willingness-to-pay results are claimed. The owner already has a household meter log. This work does not contact anyone or upload household artifacts.

## Research questions

Can people who do not want extra hardware form a useful reading habit? Does planning reduce uncertainty about the next recharge? Are appliance scenarios understandable and actionable? Is the value strong enough to continue using or eventually pay for?

## Interview script: 15–20 minutes

Explain that participation is voluntary, feedback will guide a prototype, and no full meter number, address, recharge token or account credential is needed. Ask permission to take anonymized notes. Do not record audio, photos or direct identifiers by default.

Ask about behavior before showing the app:

1. Tell me about the last time you ran out of prepaid units unexpectedly.
2. Who checks the meter and decides when/how much to recharge?
3. How accessible is the kWh display? What makes checking inconvenient?
4. How do you currently track units, purchases or household contributions?
5. What practical consequences did an unexpected run-out have?
6. What have you tried to solve this? What worked or failed?
7. How do outages, visitors or appliances affect your planning?

Then show the synthetic demo. Ask the participant to explain the difference between a confirmed balance, a forecast window and an appliance scenario. Ask them to find how to add a reading, record a not-yet-applied token and export a backup. Observe mistakes without coaching first.

Finish with: What would make you use this again? What would stop you? What would you miss if it disappeared? Ask about existing spending on alternatives before any hypothetical price question. A polite “yes, I would pay” is not validation.

## Two-week pilot

Recruit only after the owner chooses participants and obtains consent. Aim initially for 5–8 households beyond the owner's own home. Use the same verified HTTPS origin and PHONE-TEST.md. No participant should wait to recharge, force depletion or buy hardware for the trial.

- Keep one regular reading time that fits the household; record every actually applied top-up with its credited units and application time.
- Let households keep raw data on their own devices. Share only voluntary, minimal summaries using participant codes, not addresses or exact location.
- Record entry time, missed-entry reasons, corrections, failed scans, forecast usefulness and decisions taken. Do not attribute savings to GridSense without an appropriate comparison and actual evidence.
- At day 7 and day 14 ask whether the participant wants to continue and why. Log all dropouts and problems, not just successes.
- Stop participation at any time; explain deletion and that screenshots/exports participants already shared are separate copies. Do not promise retrospective deletion from third-party systems you do not control.

## Decision gates (hypotheses, not results)

- At least 5 households start; at least 3 record on 10 of 14 days and choose to continue.
- Typical entry takes under 30 seconds after onboarding, with failures included in the analysis.
- Participants can distinguish observed, derived and estimated figures and understand uncertainty.
- Forecast evaluation reports dated input snapshots, absolute balance error, horizon counts, exclusions and comparison with a simple baseline. Overlapping observations are not independent households.
- If use drops off, investigate access and value before adding features. Competitor presence alone is not a stop condition.
- Any paid pilot requires a separate business/hosting/privacy review and explicit budget change. No payment collection is part of this prototype trial.

## Private note template

Store actual responses in an ignored `pilot-private/` directory or another private location, never in public issues or commits.

```text
Participant code:
Consent date and permitted note use:
Household workflow (no identifying details):
Recent problem and existing workaround:
Entry attempts / successful entries / missed days:
Median entry time and failure reasons:
Forecast/scenario understanding:
Useful decision made (reported, not verified savings):
Would continue? Why / why not:
Data shared voluntarily and agreed retention/deletion date:
Open questions:
```

No testimonials, market-size estimates, savings percentages or conversion figures should be published before there is evidence and permission to share it.
