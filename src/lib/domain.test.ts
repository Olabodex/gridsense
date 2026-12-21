import { describe, expect, it } from "vitest";
import {
  DAY,
  demoLedger,
  emptyLedger,
  forecast,
  intervals,
  monthSpending,
  parseBackup,
  scaled,
  simulate,
} from "./domain";
const now = Date.now() - 60000;
describe("energy ledger integrity", () => {
  it("counts application, not token purchase, in a balance interval", () => {
    const d = emptyLedger();
    d.readings = [
      { id: "a", at: now - DAY, milliKwh: 20000, note: "" },
      { id: "b", at: now, milliKwh: 25000, note: "" },
    ];
    d.recharges = [
      {
        id: "t",
        purchasedAt: now - DAY,
        appliedAt: now - DAY / 2,
        milliKwh: 10000,
        kobo: null,
      },
      {
        id: "u",
        purchasedAt: now - DAY,
        appliedAt: null,
        milliKwh: 50000,
        kobo: null,
      },
    ];
    expect(intervals(d)[0]).toMatchObject({
      valid: true,
      milliKwh: 5000,
      days: 1,
    });
  });
  it("flags negative usage and ambiguous recharge ordering", () => {
    const d = emptyLedger();
    d.readings = [
      { id: "a", at: now - DAY, milliKwh: 20000, note: "" },
      { id: "b", at: now, milliKwh: 25000, note: "" },
    ];
    expect(intervals(d)[0].valid).toBe(false);
    d.recharges = [
      {
        id: "t",
        purchasedAt: now - DAY,
        appliedAt: now,
        milliKwh: 10000,
        kobo: null,
      },
    ];
    expect(intervals(d)[0].reason).toContain("share a timestamp");
  });
  it("uses register differences for cumulative readings and flags resets", () => {
    const d = demoLedger(now);
    d.kind = "cumulative";
    d.readings = [
      { id: "a", at: now - DAY, milliKwh: 20000, note: "" },
      { id: "b", at: now, milliKwh: 27000, note: "" },
    ];
    expect(intervals(d)[0].milliKwh).toBe(7000);
    expect(forecast(d, now).ready).toBe(false);
    d.readings[1].milliKwh = 1000;
    expect(intervals(d)[0].valid).toBe(false);
  });
  it("recomputes following a reading correction", () => {
    const d = demoLedger(now);
    const before = intervals(d).at(-1)!.milliKwh;
    d.readings.at(-1)!.milliKwh -= 1000;
    expect(intervals(d).at(-1)!.milliKwh).toBe(before + 1000);
  });
  it("keeps scaled monetary and energy inputs exact", () => {
    expect(scaled("0.29", 100)).toBe(29);
    expect(scaled("42.601", 1000)).toBe(42601);
    expect(() => scaled("1.001", 100)).toThrow();
    expect(() => scaled("-1", 100)).toThrow();
    expect(() => scaled("1e4", 100)).toThrow();
  });
});
describe("forecast readiness and simulation", () => {
  it("produces a conditional scenario range for valid fresh history", () => {
    const f = forecast(demoLedger(now), now);
    expect(f.ready).toBe(true);
    expect(f.early).toBeGreaterThan(now);
    expect(f.late).toBeGreaterThanOrEqual(f.early!);
    expect(f.average).toBeCloseTo(7.5);
  });
  it("suppresses stale, missing-topup and insufficient-history forecasts", () => {
    const d = demoLedger(now);
    expect(forecast(d, now + 3 * DAY).reason).toContain("48 hours");
    d.complete = false;
    expect(forecast(d, now).ready).toBe(false);
    d.complete = true;
    d.readings = d.readings.slice(-2);
    expect(forecast(d, now).reason).toContain("7 days");
  });
  it("does not hide a recharge applied after the last observation", () => {
    const d = demoLedger(now);
    d.recharges.push({
      id: "later",
      purchasedAt: now,
      appliedAt: now + 1000,
      milliKwh: 10000,
      kobo: 10000,
    });
    expect(forecast(d, now + 2000).reason).toContain("after your latest");
  });
  it("keeps short-interval rounding noise out of forecast rates", () => {
    const d = demoLedger(now);
    const baseline = forecast(d, now);
    d.readings.push({
      id: "too-close",
      at: now + 60000,
      milliKwh: 72500,
      note: "",
    });
    const result = forecast(d, now + 60000);
    expect(result.average).toBe(baseline.average);
    expect(result.count).toBe(baseline.count);
    expect(result.ready).toBe(true);
  });
  it("does not invent a finite upper date for a zero-consumption interval", () => {
    const d = demoLedger(now);
    d.readings[1].milliKwh = d.readings[0].milliKwh;
    expect(forecast(d, now).ready).toBe(false);
    expect(forecast(d, now).reason).toContain("upper run-out");
  });
  it("flags gaps longer than seven days", () => {
    const d = emptyLedger();
    d.readings = [
      { id: "a", at: now - 8 * DAY, milliKwh: 20000, note: "" },
      { id: "b", at: now, milliKwh: 10000, note: "" },
    ];
    expect(intervals(d)[0].reason).toContain("gap exceeds");
  });
  it("computes watt-hour scenarios and rounds kobo only at the cost boundary", () => {
    const result = simulate(
      {
        id: "fan",
        name: "Fan",
        watts: 70,
        hours: 10,
        proposedHours: 8,
        duty: 1,
      },
      20000,
    );
    expect(result.saving).toBe(4.2);
    expect(result.savingKobo).toBe(84000);
    expect(
      simulate(
        {
          id: "fan",
          name: "Fan",
          watts: 70,
          hours: 10,
          proposedHours: 8,
          duty: 1,
        },
        null,
      ).savingKobo,
    ).toBeNull();
  });
  it("uses Lagos calendar month and discloses missing purchase amounts", () => {
    const d = emptyLedger();
    const boundary = Date.parse("2026-12-31T23:30:00Z");
    d.recharges = [
      {
        id: "a",
        purchasedAt: boundary,
        appliedAt: null,
        milliKwh: 1,
        kobo: 100,
      },
      {
        id: "b",
        purchasedAt: boundary + 1000,
        appliedAt: null,
        milliKwh: 1,
        kobo: null,
      },
    ];
    expect(monthSpending(d, Date.parse("2027-01-01T01:00:00Z"))).toEqual({
      kobo: 100,
      missing: 1,
    });
    expect(monthSpending(d, Date.parse("2026-12-15T00:00:00Z")).kobo).toBe(0);
  });
});
describe("backup validation", () => {
  it("round-trips the complete model and preserves synthetic provenance", () => {
    const d = demoLedger(now);
    expect(parseBackup(JSON.stringify(d))).toEqual(d);
  });
  it("rejects unsupported versions, duplicates and bad units", () => {
    const d = demoLedger(now);
    expect(() => parseBackup(JSON.stringify({ ...d, version: 99 }))).toThrow();
    expect(() =>
      parseBackup(
        JSON.stringify({ ...d, readings: [d.readings[0], d.readings[0]] }),
      ),
    ).toThrow();
    expect(() =>
      parseBackup(JSON.stringify({ ...d, tariffKobo: -1 })),
    ).toThrow();
    expect(() =>
      parseBackup(
        JSON.stringify({
          ...d,
          readings: [{ ...d.readings[0], milliKwh: 1.5 }],
        }),
      ),
    ).toThrow();
  });
  it("rejects impossible application timing and oversized input", () => {
    const d = demoLedger(now);
    d.recharges[0].appliedAt = d.recharges[0].purchasedAt - 1000;
    expect(() => parseBackup(JSON.stringify(d))).toThrow();
    expect(() => parseBackup("x".repeat(2_000_001))).toThrow();
  });
});
