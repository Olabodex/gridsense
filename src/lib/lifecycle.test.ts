import { describe, it, expect } from "vitest";
import {
  DAY,
  demoLedger,
  emptyLedger,
  forecast,
  monthSpending,
  parseBackup,
} from "./domain";
import { startMeter, captureForecast, evaluateSnapshot } from "./lifecycle";
import { numericCandidate, imageDimensions } from "./ocr";
const at = Date.now() - 10 * DAY;
describe("original forecast evaluation", () => {
  it("stores original inputs, deduplicates unchanged forecasts, and never backfills one", () => {
    const d = demoLedger(at);
    const captured = captureForecast(d, at, "snapshot");
    expect(captured.snapshots).toHaveLength(1);
    expect(captured.snapshots[0].createdAt).toBe(at);
    expect(captureForecast(captured, at + 1000).snapshots).toHaveLength(1);
    d.readings[0].milliKwh = 1;
    expect(captured.snapshots[0].input.readings[0].milliKwh).not.toBe(1);
    expect(captureForecast(emptyLedger(), at).snapshots).toHaveLength(0);
  });
  it("scores future observations and includes later applied top-ups", () => {
    const d = captureForecast(demoLedger(at), at, "snapshot");
    d.readings.push({
      id: "outcome",
      at: at + DAY,
      milliKwh: 75100,
      note: "Synthetic outcome",
    });
    d.recharges.push({
      id: "later",
      purchasedAt: at + DAY / 3,
      appliedAt: at + DAY / 2,
      milliKwh: 10000,
      kobo: 100000,
    });
    const result = evaluateSnapshot(d, d.snapshots[0], 1, at + DAY);
    expect(result.status).toBe("scored");
    expect(result.absoluteErrorKwh).toBeCloseTo(0);
    expect(result.baselineErrorKwh).toBeCloseTo(7.5);
    expect(evaluateSnapshot(d, d.snapshots[0], 3, at + DAY).status).toBe(
      "waiting",
    );
  });
  it("excludes corrections, late historical records, missing observations and depletion censoring", () => {
    const make = () => captureForecast(demoLedger(at), at, "snapshot");
    const d = make();
    d.readings.push({ id: "outcome", at: at + DAY, milliKwh: 65100, note: "" });
    d.readings[0].milliKwh++;
    expect(evaluateSnapshot(d, d.snapshots[0], 1, at + DAY).reason).toContain(
      "corrected",
    );
    const late = make();
    late.readings.push(
      { id: "retro", at: at - DAY / 2, milliKwh: 75000, note: "" },
      { id: "outcome", at: at + DAY, milliKwh: 65100, note: "" },
    );
    expect(
      evaluateSnapshot(late, late.snapshots[0], 1, at + DAY).reason,
    ).toContain("historical");
    const missing = make();
    expect(
      evaluateSnapshot(missing, missing.snapshots[0], 1, at + 2 * DAY).status,
    ).toBe("excluded");
    const zero = make();
    zero.readings.push({ id: "zero", at: at + DAY, milliKwh: 0, note: "" });
    expect(
      evaluateSnapshot(zero, zero.snapshots[0], 1, at + DAY).reason,
    ).toContain("censoring");
  });
  it("round-trips the audit trail and rejects future-leaking or altered snapshots", () => {
    const d = captureForecast(demoLedger(at), at, "snapshot");
    expect(parseBackup(JSON.stringify(d))).toEqual(d);
    const changed = structuredClone(d);
    changed.snapshots[0].average++;
    expect(() => parseBackup(JSON.stringify(changed))).toThrow(
      "original inputs",
    );
    const future = structuredClone(d);
    future.snapshots[0].input.readings[0].at = at + DAY;
    expect(() => parseBackup(JSON.stringify(future))).toThrow("future");
  });
});
describe("meter lifecycle and old backups", () => {
  it("upgrades a v1 backup without losing observations or inventing history", () => {
    const d = emptyLedger();
    d.readings = [
      {
        id: "legacy-reading",
        at,
        milliKwh: 17310,
        note: "Synthetic legacy fixture",
      },
    ];
    const { meter, archives, snapshots, ...base } = d;
    void meter;
    void archives;
    void snapshots;
    const migrated = parseBackup(JSON.stringify({ ...base, version: 1 }));
    expect(migrated.version).toBe(2);
    expect(migrated.readings).toEqual(d.readings);
    expect(migrated.snapshots).toEqual([]);
    expect(migrated.meter.id).toBe("original-meter");
  });
  it("archives old readings and spending without crossing meter intervals", () => {
    const d = demoLedger(at);
    d.recharges = d.recharges.filter((r) => r.appliedAt !== null);
    const next = startMeter(
      d,
      "Replacement",
      "balance",
      "replacement",
      at + 1000,
      "new-meter",
    );
    expect(next.readings).toEqual([]);
    expect(next.archives[0].readings).toEqual(d.readings);
    expect(monthSpending(next, at)).toEqual(monthSpending(d, at));
    expect(forecast(next, at + 1000).ready).toBe(false);
    expect(parseBackup(JSON.stringify(next))).toEqual(next);
  });
  it("blocks resets that silently discard an unapplied token", () => {
    expect(() =>
      startMeter(demoLedger(at), "Replacement", "balance", "reset", at + 1),
    ).toThrow("unapplied");
  });
});
describe("OCR candidate safety", () => {
  it("requires a single explicit number and never inserts a decimal", () => {
    expect(numericCandidate(" 17.31\n")).toBe("17.31");
    expect(numericCandidate("1731")).toBe("1731");
    expect(numericCandidate("17.31 0042")).toBeNull();
    expect(numericCandidate("17,31")).toBeNull();
    expect(numericCandidate("17.31 kWh")).toBeNull();
  });
  it("rejects unsupported images and reads bounded PNG dimensions", () => {
    expect(imageDimensions(new Uint8Array(10))).toBeNull();
    const b = new Uint8Array(24);
    b.set([137, 80, 78, 71]);
    new DataView(b.buffer).setUint32(16, 400);
    new DataView(b.buffer).setUint32(20, 120);
    expect(imageDimensions(b)).toEqual({ width: 400, height: 120 });
  });
});
