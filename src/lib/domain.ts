import Decimal from "decimal.js";
export type Reading = {
  id: string;
  at: number;
  milliKwh: number;
  note: string;
  source?: "manual" | "ocr-confirmed";
};
export type Recharge = {
  id: string;
  purchasedAt: number;
  appliedAt: number | null;
  milliKwh: number;
  kobo: number | null;
};
export type Scenario = {
  id: string;
  name: string;
  watts: number;
  hours: number;
  proposedHours: number;
  duty: number;
};
export type Meter = { id: string; name: string; startedAt: number };
export type MeterArchive = {
  meter: Meter;
  endedAt: number;
  reason: "replacement" | "reset";
  kind: "balance" | "cumulative";
  complete: boolean;
  readings: Reading[];
  recharges: Recharge[];
};
export type ForecastInput = Pick<
  Ledger,
  "kind" | "complete" | "readings" | "recharges"
>;
export type ForecastSnapshot = {
  id: string;
  meterId: string;
  createdAt: number;
  algorithm: "interval-mean-v1";
  input: ForecastInput;
  average: number;
  early: number;
  late: number;
};
export type Ledger = {
  version: 2;
  synthetic: boolean;
  name: string;
  kind: "balance" | "cumulative";
  complete: boolean;
  readings: Reading[];
  recharges: Recharge[];
  scenarios: Scenario[];
  tariffKobo: number | null;
  budgetKobo: number | null;
  meter: Meter;
  archives: MeterArchive[];
  snapshots: ForecastSnapshot[];
};
export const emptyLedger = (): Ledger => ({
  version: 2,
  synthetic: false,
  name: "My household",
  kind: "balance",
  complete: false,
  readings: [],
  recharges: [],
  scenarios: [],
  tariffKobo: null,
  budgetKobo: null,
  meter: {
    id: "original-meter",
    name: "Original meter",
    startedAt: Date.UTC(2000, 0, 1),
  },
  archives: [],
  snapshots: [],
});
export const DAY = 86400000;
export const kwh = (milli: number) => new Decimal(milli).div(1000).toNumber();
export function scaled(raw: string, scale: number, max = 1e9): number {
  if (!/^\d+(\.\d+)?$/.test(raw.trim()))
    throw new Error("Enter a positive number using a decimal point.");
  const n = new Decimal(raw.trim()).mul(scale);
  if (!n.isInteger() || n.lt(0) || n.gt(max))
    throw new Error("Check the value and decimal precision.");
  return n.toNumber();
}
export type Interval = {
  start: number;
  end: number;
  milliKwh: number;
  days: number;
  valid: boolean;
  reason: string;
};
export function intervals(data: Ledger): Interval[] {
  const r = [...data.readings].sort((a, b) => a.at - b.at);
  return r.slice(1).map((end, i) => {
    const start = r[i];
    const days = (end.at - start.at) / DAY;
    const ambiguous =
      data.kind === "balance" &&
      data.recharges.some(
        (t) => t.appliedAt === start.at || t.appliedAt === end.at,
      );
    const units = data.recharges
      .filter(
        (t) =>
          t.appliedAt !== null &&
          t.appliedAt > start.at &&
          t.appliedAt < end.at,
      )
      .reduce((s, t) => s + t.milliKwh, 0);
    const used =
      data.kind === "balance"
        ? start.milliKwh + units - end.milliKwh
        : end.milliKwh - start.milliKwh;
    const reason =
      days <= 0
        ? "Readings share a timestamp."
        : days > 7
          ? "Reading gap exceeds 7 days. Add closer observations before using this interval for planning."
          : ambiguous
            ? "Recharge and reading share a timestamp. Set distinct times to establish order."
            : used < 0
              ? "Balance increase or register reset: check missing top-ups or start a new meter history."
              : "";
    return {
      start: start.at,
      end: end.at,
      milliKwh: used,
      days,
      valid: !reason,
      reason,
    };
  });
}
export function forecast(data: Ledger, now: number) {
  const latest = [...data.readings].sort((a, b) => b.at - a.at)[0];
  const all = intervals(data);
  const recent = all.filter((i) => i.end >= now - 28 * DAY);
  const good = recent.filter((i) => i.valid && i.days >= 0.25 && i.days <= 7);
  const days = good.reduce((s, i) => s + i.days, 0);
  const average = days
    ? good.reduce((s, i) => s + kwh(i.milliKwh), 0) / days
    : 0;
  let reason = "";
  if (data.kind !== "balance")
    reason = "A remaining-unit balance is needed for depletion planning.";
  else if (!latest) reason = "Add your first meter reading to start planning.";
  else if (latest.at > now)
    reason = "The latest reading is in the future. Check its time.";
  else if (now - latest.at > 2 * DAY)
    reason = "Your latest reading is over 48 hours old. Add a fresh reading.";
  else if (!data.complete)
    reason = "Confirm that all applied top-ups in this history are recorded.";
  else if (recent.some((i) => !i.valid))
    reason = "An interval needs review before we can forecast.";
  else if (good.length < 3 || days < 7)
    reason =
      "Build at least 7 days of history with 3 valid intervals of at least 6 hours.";
  else if (average < 0.01)
    reason = "Recent usage is too low for a useful run-out estimate.";
  else if (
    data.recharges.some((t) => t.appliedAt !== null && t.appliedAt > latest.at)
  )
    reason = "Add a balance reading after your latest applied top-up.";
  const rates = good.map((i) => kwh(i.milliKwh) / i.days);
  const min = Math.min(...rates);
  const max = Math.max(...rates);
  const early =
    latest && max > 0 ? latest.at + (kwh(latest.milliKwh) / max) * DAY : null;
  const late =
    latest && Number.isFinite(min) && min > 0
      ? latest.at + (kwh(latest.milliKwh) / min) * DAY
      : null;
  if (!reason && (late === null || late - now > 90 * DAY))
    reason =
      "Recent rates cannot establish a useful upper run-out scenario. Add more readings.";
  if (!reason && early !== null && early <= now)
    reason = "The earlier run-out scenario has elapsed. Add a fresh reading.";
  return {
    latest,
    intervals: all,
    average,
    days,
    count: good.length,
    reason,
    ready: !reason,
    early,
    late,
  };
}
export function simulate(s: Scenario, tariff: number | null, days = 30) {
  const energy = (hours: number) =>
    new Decimal(s.watts).div(1000).mul(hours).mul(s.duty).mul(days);
  const baseline = energy(s.hours),
    proposed = energy(s.proposedHours),
    saving = baseline.minus(proposed);
  return {
    baseline: baseline.toNumber(),
    proposed: proposed.toNumber(),
    saving: saving.toNumber(),
    costKobo: tariff === null ? null : baseline.mul(tariff).round().toNumber(),
    savingKobo: tariff === null ? null : saving.mul(tariff).round().toNumber(),
  };
}
export function monthSpending(data: Ledger, now: number) {
  const month = (n: number) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Lagos",
      year: "numeric",
      month: "2-digit",
    }).format(n);
  const entries = [
    ...data.recharges,
    ...data.archives.flatMap((a) => a.recharges),
  ].filter((t) => month(t.purchasedAt) === month(now));
  return {
    kobo: entries.reduce((s, t) => s + (t.kobo ?? 0), 0),
    missing: entries.filter((t) => t.kobo === null).length,
  };
}
export function parseBackup(raw: string): Ledger {
  if (raw.length > 2_000_000) throw new Error("Backup exceeds the 2 MB limit.");
  const d: unknown = JSON.parse(raw);
  const obj = (x: unknown): x is Record<string, unknown> =>
    !!x && typeof x === "object" && !Array.isArray(x);
  const int = (x: unknown): x is number =>
    typeof x === "number" && Number.isSafeInteger(x) && x >= 0 && x <= 1e9;
  const time = (x: unknown): x is number =>
    typeof x === "number" &&
    Number.isSafeInteger(x) &&
    x >= Date.UTC(2000, 0) &&
    x <= Date.now() + 60000;
  const id = (x: unknown) =>
    typeof x === "string" && x.length > 0 && x.length <= 100;
  if (
    !obj(d) ||
    (d.version !== 1 && d.version !== 2) ||
    typeof d.synthetic !== "boolean" ||
    typeof d.name !== "string" ||
    d.name.length > 80 ||
    !["balance", "cumulative"].includes(String(d.kind)) ||
    typeof d.complete !== "boolean" ||
    !(d.tariffKobo === null || int(d.tariffKobo)) ||
    !(d.budgetKobo === null || int(d.budgetKobo))
  )
    throw new Error("Unsupported or invalid GridSense backup.");
  const readings = d.readings,
    recharges = d.recharges,
    scenarios = d.scenarios;
  if (
    !Array.isArray(readings) ||
    !Array.isArray(recharges) ||
    !Array.isArray(scenarios) ||
    readings.length + recharges.length + scenarios.length > 10000
  )
    throw new Error("Invalid record lists.");
  const ids = new Set<unknown>();
  const timestamps = new Set<unknown>();
  for (const r of readings) {
    if (
      !obj(r) ||
      !id(r.id) ||
      ids.has(r.id) ||
      !time(r.at) ||
      timestamps.has(r.at) ||
      !int(r.milliKwh) ||
      typeof r.note !== "string" ||
      r.note.length > 500 ||
      !(
        r.source === undefined ||
        r.source === "manual" ||
        r.source === "ocr-confirmed"
      )
    )
      throw new Error("Invalid or duplicate reading.");
    ids.add(r.id);
    timestamps.add(r.at);
  }
  for (const r of recharges) {
    if (
      !obj(r) ||
      !id(r.id) ||
      ids.has(r.id) ||
      !time(r.purchasedAt) ||
      !(r.appliedAt === null || time(r.appliedAt)) ||
      (typeof r.appliedAt === "number" &&
        r.appliedAt < Number(r.purchasedAt)) ||
      !int(r.milliKwh) ||
      r.milliKwh === 0 ||
      !(r.kobo === null || int(r.kobo))
    )
      throw new Error("Invalid or duplicate recharge.");
    ids.add(r.id);
  }
  for (const r of scenarios) {
    if (
      !obj(r) ||
      !id(r.id) ||
      ids.has(r.id) ||
      typeof r.name !== "string" ||
      !r.name.trim() ||
      r.name.length > 80 ||
      ![r.watts, r.hours, r.proposedHours, r.duty].every(
        (x) => typeof x === "number" && Number.isFinite(x) && x >= 0,
      ) ||
      Number(r.watts) > 100000 ||
      Number(r.hours) > 24 ||
      Number(r.proposedHours) > 24 ||
      Number(r.duty) > 1
    )
      throw new Error("Invalid appliance scenario.");
    ids.add(r.id);
  }
  // Whitelist fields: imported payloads cannot inject arbitrary application settings.
  const safe: Ledger = {
    version: 2,
    synthetic: d.synthetic,
    name: d.name,
    kind: d.kind as Ledger["kind"],
    complete: d.complete,
    tariffKobo: d.tariffKobo as number | null,
    budgetKobo: d.budgetKobo as number | null,
    readings: readings.map((r) => ({
      id: r.id,
      at: r.at,
      milliKwh: r.milliKwh,
      note: r.note,
      ...(r.source ? { source: r.source as Reading["source"] } : {}),
    })),
    recharges: recharges.map((r) => ({
      id: r.id,
      purchasedAt: r.purchasedAt,
      appliedAt: r.appliedAt,
      milliKwh: r.milliKwh,
      kobo: r.kobo,
    })),
    scenarios: scenarios.map((r) => ({
      id: r.id,
      name: r.name,
      watts: r.watts,
      hours: r.hours,
      proposedHours: r.proposedHours,
      duty: r.duty,
    })),
    meter: emptyLedger().meter,
    archives: [],
    snapshots: [],
  };
  if (d.version === 1) return safe;
  const meter = (x: unknown): Meter => {
    if (
      !obj(x) ||
      !id(x.id) ||
      typeof x.name !== "string" ||
      !x.name.trim() ||
      x.name.length > 80 ||
      !time(x.startedAt)
    )
      throw new Error("Invalid meter identity.");
    return { id: String(x.id), name: x.name, startedAt: Number(x.startedAt) };
  };
  safe.meter = meter(d.meter);
  if (
    !Array.isArray(d.archives) ||
    d.archives.length > 25 ||
    !Array.isArray(d.snapshots) ||
    d.snapshots.length > 200
  )
    throw new Error("Invalid meter archives or forecast snapshots.");
  const meterIds = new Set([safe.meter.id]);
  const legacyInput = (input: Record<string, unknown>): Ledger =>
    parseBackup(
      JSON.stringify({
        version: 1,
        synthetic: safe.synthetic,
        name: safe.name,
        scenarios: [],
        tariffKobo: null,
        budgetKobo: null,
        ...input,
      }),
    );
  for (const a of d.archives) {
    if (
      !obj(a) ||
      !time(a.endedAt) ||
      !["reset", "replacement"].includes(String(a.reason))
    )
      throw new Error("Invalid meter archive.");
    const m = meter(a.meter);
    if (meterIds.has(m.id) || a.endedAt < m.startedAt)
      throw new Error("Duplicate or invalid archived meter.");
    meterIds.add(m.id);
    const input = legacyInput({
      kind: a.kind,
      complete: a.complete,
      readings: a.readings,
      recharges: a.recharges,
    });
    if (
      input.readings.some(
        (r) => r.at < m.startedAt || r.at > Number(a.endedAt),
      ) ||
      input.recharges.some(
        (r) =>
          r.purchasedAt > Number(a.endedAt) ||
          (r.appliedAt !== null && r.appliedAt > Number(a.endedAt)),
      )
    )
      throw new Error("Archive events fall outside the meter period.");
    safe.archives.push({
      meter: m,
      endedAt: Number(a.endedAt),
      reason: a.reason as MeterArchive["reason"],
      kind: input.kind,
      complete: input.complete,
      readings: input.readings,
      recharges: input.recharges,
    });
  }
  if (
    safe.readings.some((r) => r.at < safe.meter.startedAt) ||
    safe.recharges.some(
      (r) => r.appliedAt !== null && r.appliedAt < safe.meter.startedAt,
    )
  )
    throw new Error("Active events predate this meter segment.");
  const snapshotIds = new Set<string>();
  for (const s of d.snapshots) {
    if (
      !obj(s) ||
      !id(s.id) ||
      snapshotIds.has(String(s.id)) ||
      !meterIds.has(String(s.meterId)) ||
      !time(s.createdAt) ||
      s.algorithm !== "interval-mean-v1" ||
      !obj(s.input) ||
      ![s.average, s.early, s.late].every(
        (n) => typeof n === "number" && Number.isFinite(n),
      )
    )
      throw new Error("Invalid forecast snapshot.");
    const input = legacyInput({
      kind: s.input.kind,
      complete: s.input.complete,
      readings: s.input.readings,
      recharges: s.input.recharges,
    });
    if (
      input.readings.some((r) => r.at > Number(s.createdAt)) ||
      input.recharges.some(
        (r) =>
          r.purchasedAt > Number(s.createdAt) ||
          (r.appliedAt !== null && r.appliedAt > Number(s.createdAt)),
      )
    )
      throw new Error("Snapshot includes information from its future.");
    const f = forecast(input, Number(s.createdAt));
    if (
      !f.ready ||
      Math.abs(f.average - Number(s.average)) > 1e-8 ||
      f.early !== s.early ||
      f.late !== s.late
    )
      throw new Error(
        "Snapshot does not match its original inputs and algorithm.",
      );
    snapshotIds.add(String(s.id));
    safe.snapshots.push({
      id: String(s.id),
      meterId: String(s.meterId),
      createdAt: Number(s.createdAt),
      algorithm: "interval-mean-v1",
      input: {
        kind: input.kind,
        complete: input.complete,
        readings: input.readings,
        recharges: input.recharges,
      },
      average: Number(s.average),
      early: Number(s.early),
      late: Number(s.late),
    });
  }
  return safe;
}
export function demoLedger(now: number): Ledger {
  const d = emptyLedger();
  d.synthetic = true;
  d.name = "The Lagos household";
  d.complete = true;
  d.tariffKobo = 20000;
  d.budgetKobo = 2500000;
  const balances = [112600, 97400, 83100, 67500, 52600, 37600, 72600];
  d.readings = balances.map((m, i) => ({
    id: `demo-reading-${i}`,
    at: now - (12 - i * 2) * DAY,
    milliKwh: m,
    note: "Synthetic meter observation",
  }));
  d.recharges = [
    {
      id: "demo-recharge-1",
      purchasedAt: now - 13 * DAY,
      appliedAt: null,
      milliKwh: 100000,
      kobo: 2000000,
    },
    {
      id: "demo-recharge-2",
      purchasedAt: now - 2 * DAY + 3600000,
      appliedAt: now - DAY,
      milliKwh: 50000,
      kobo: 1000000,
    },
  ];
  d.scenarios = [
    {
      id: "demo-fan",
      name: "Standing fan",
      watts: 70,
      hours: 10,
      proposedHours: 8,
      duty: 1,
    },
    {
      id: "demo-ac",
      name: "Bedroom air conditioner",
      watts: 1200,
      hours: 6,
      proposedHours: 5,
      duty: 0.6,
    },
    {
      id: "demo-tv",
      name: "Living room TV",
      watts: 90,
      hours: 5,
      proposedHours: 4,
      duty: 1,
    },
  ];
  return d;
}
