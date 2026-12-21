import {
  DAY,
  emptyLedger,
  forecast,
  kwh,
  type Ledger,
  type ForecastSnapshot,
} from "./domain";

export function startMeter(
  data: Ledger,
  name: string,
  kind: Ledger["kind"],
  reason: "replacement" | "reset",
  at: number,
  id = crypto.randomUUID(),
): Ledger {
  if (!name.trim() || name.length > 80)
    throw new Error("Give this meter segment a name.");
  if (data.archives.length >= 25)
    throw new Error(
      "This workspace has reached its 25 archived meter segments. Export a backup before opening another workspace.",
    );
  if (
    data.readings.some((r) => r.at > at) ||
    data.recharges.some(
      (t) => t.purchasedAt > at || (t.appliedAt !== null && t.appliedAt > at),
    )
  )
    throw new Error(
      "The new segment cannot start before existing meter events.",
    );
  if (data.recharges.some((t) => t.appliedAt === null))
    throw new Error(
      "Resolve unapplied tokens first. Record their true application time, or export and remove an unused purchase. Tokens are not automatically transferred to another meter.",
    );
  return {
    ...data,
    kind,
    complete: false,
    meter: { id, name: name.trim(), startedAt: at },
    readings: [],
    recharges: [],
    archives: [
      ...data.archives,
      {
        meter: structuredClone(data.meter),
        endedAt: at,
        reason,
        kind: data.kind,
        complete: data.complete,
        readings: structuredClone(data.readings),
        recharges: structuredClone(data.recharges),
      },
    ],
  };
}
export function captureForecast(
  data: Ledger,
  at: number,
  id = crypto.randomUUID(),
): Ledger {
  const f = forecast(data, at);
  if (!f.ready || !f.early || !f.late) return data;
  const ordered = [...data.readings].sort((a, b) => a.at - b.at);
  const first = ordered.findIndex((r) => r.at >= at - 28 * DAY);
  const readings = ordered.slice(Math.max(0, first - 1));
  const beginning = readings[0]?.at ?? at;
  const input = structuredClone({
    kind: data.kind,
    complete: data.complete,
    readings,
    recharges: data.recharges.filter(
      (t) =>
        (t.appliedAt !== null && t.appliedAt >= beginning) ||
        t.purchasedAt >= beginning,
    ),
  });
  if (
    input.readings.some((r) => r.at > at) ||
    input.recharges.some(
      (t) => t.purchasedAt > at || (t.appliedAt !== null && t.appliedAt > at),
    )
  )
    throw new Error("Cannot snapshot future information.");
  if (
    data.snapshots.some(
      (s) =>
        s.meterId === data.meter.id &&
        JSON.stringify(s.input) === JSON.stringify(input),
    )
  )
    return data;
  if (data.snapshots.length >= 200)
    throw new Error(
      "200 forecast snapshots are saved. Export them before starting a separate research workspace.",
    );
  const snapshot: ForecastSnapshot = {
    id,
    meterId: data.meter.id,
    createdAt: at,
    algorithm: "interval-mean-v1",
    input,
    average: f.average,
    early: f.early,
    late: f.late,
  };
  return { ...data, snapshots: [...data.snapshots, snapshot] };
}
export type Evaluation = {
  snapshotId: string;
  horizon: 1 | 3 | 7;
  status: "waiting" | "excluded" | "scored";
  reason: string;
  predictedKwh?: number;
  observedKwh?: number;
  absoluteErrorKwh?: number;
  baselineErrorKwh?: number;
  observedAt?: number;
};
export function evaluateSnapshot(
  data: Ledger,
  s: ForecastSnapshot,
  horizon: 1 | 3 | 7,
  now: number,
): Evaluation {
  const result: Evaluation = {
    snapshotId: s.id,
    horizon,
    status: "waiting",
    reason: "Waiting for a later reading near this horizon.",
  };
  const meter =
    data.meter.id === s.meterId
      ? data
      : data.archives.find((a) => a.meter.id === s.meterId);
  if (!meter)
    return {
      ...result,
      status: "excluded",
      reason: "Original meter history is unavailable.",
    };
  if (
    s.input.kind !== meter.kind ||
    !meter.complete ||
    s.input.readings.some(
      (r) =>
        JSON.stringify(meter.readings.find((x) => x.id === r.id)) !==
        JSON.stringify(r),
    ) ||
    s.input.recharges.some(
      (r) =>
        JSON.stringify(meter.recharges.find((x) => x.id === r.id)) !==
        JSON.stringify(r),
    )
  )
    return {
      ...result,
      status: "excluded",
      reason: "Original inputs were corrected, deleted or marked incomplete.",
    };
  const target = s.createdAt + horizon * DAY;
  const candidates = meter.readings
    .filter(
      (r) =>
        r.at > s.createdAt &&
        r.at <= now &&
        Math.abs(r.at - target) <= 6 * 3600000,
    )
    .sort((a, b) => Math.abs(a.at - target) - Math.abs(b.at - target));
  const outcome = candidates[0];
  if (!outcome)
    return {
      ...result,
      status: now > target + 6 * 3600000 ? "excluded" : "waiting",
      reason:
        now > target + 6 * 3600000
          ? "No observed reading within 6 hours of this horizon."
          : result.reason,
    };
  const anchor = [...s.input.readings].sort((a, b) => b.at - a.at)[0];
  const retroactive =
    meter.readings.some(
      (r) =>
        r.at >= s.input.readings[0].at &&
        r.at <= s.createdAt &&
        !s.input.readings.some((x) => x.id === r.id),
    ) ||
    meter.recharges.some(
      (r) =>
        r.appliedAt !== null &&
        r.appliedAt >= s.input.readings[0].at &&
        r.appliedAt <= s.createdAt &&
        !s.input.recharges.some((x) => x.id === r.id),
    );
  if (retroactive)
    return {
      ...result,
      status: "excluded",
      reason:
        "A historical observation or applied top-up was added after this forecast.",
    };
  const coverage = {
    ...emptyLedger(),
    kind: meter.kind,
    complete: meter.complete,
    readings: meter.readings.filter(
      (r) => r.at >= anchor.at && r.at <= outcome.at,
    ),
    recharges: meter.recharges,
  };
  if (forecast(coverage, outcome.at).intervals.some((i) => !i.valid))
    return {
      ...result,
      status: "excluded",
      reason: "The outcome window contains an invalid interval.",
    };
  const units = meter.recharges
    .filter(
      (t) =>
        t.appliedAt !== null &&
        t.appliedAt > anchor.at &&
        t.appliedAt <= outcome.at,
    )
    .reduce((sum, t) => sum + kwh(t.milliKwh), 0);
  const predicted =
    kwh(anchor.milliKwh) + units - (s.average * (outcome.at - anchor.at)) / DAY;
  if (predicted < 0 || outcome.milliKwh === 0)
    return {
      ...result,
      status: "excluded",
      reason:
        "Possible depletion censoring: do not score a below-zero projection or zero-unit observation.",
    };
  const observed = kwh(outcome.milliKwh);
  return {
    ...result,
    status: "scored",
    reason:
      "Compared with a later reported reading; applied top-ups accounted for.",
    predictedKwh: predicted,
    observedKwh: observed,
    absoluteErrorKwh: Math.abs(predicted - observed),
    baselineErrorKwh: Math.abs(kwh(anchor.milliKwh) + units - observed),
    observedAt: outcome.at,
  };
}
