"use client";
import { captureForecast, evaluateSnapshot } from "@/lib/lifecycle";
import { type Ledger, kwh } from "@/lib/domain";
import { type Recovery } from "@/lib/storage";
const date = (n: number) =>
  new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(n);
export function ForecastJournal({
  data,
  now,
  save,
  busy,
}: {
  data: Ledger;
  now: number;
  save: (d: Ledger, message?: string) => Promise<boolean>;
  busy: boolean;
}) {
  const evaluations = data.snapshots.flatMap((s) =>
    ([1, 3, 7] as const).map((h) => evaluateSnapshot(data, s, h, now)),
  );
  const scored = evaluations.filter((e) => e.status === "scored");
  return (
    <section className="card pilot-section">
      <h2>Forecast journal</h2>
      <p>
        Predictions are saved with their original inputs. New readings can
        evaluate 1-, 3- and 7-day horizons; no readings means no accuracy claim.
      </p>
      <div className="settings-actions">
        <button
          className="button secondary"
          disabled={busy || data.snapshots.length >= 200}
          onClick={() => {
            try {
              const next = captureForecast(data, Date.now());
              void save(
                next,
                next === data
                  ? "No new eligible forecast inputs. Build valid history first."
                  : "Original forecast and inputs saved.",
              );
            } catch (e) {
              alert((e as Error).message);
            }
          }}
        >
          Save current forecast snapshot
        </button>
        <span className="tag">{data.snapshots.length} / 200 snapshots</span>
        {data.snapshots.length > 0 && (
          <button
            className="text-button danger"
            disabled={busy}
            onClick={() => {
              if (
                confirm(
                  "Clear the local forecast journal? Export a JSON backup first. Meter readings and recharge records will be kept.",
                )
              )
                void save(
                  { ...data, snapshots: [] },
                  "Forecast journal cleared; meter records retained.",
                );
            }}
          >
            Clear forecast journal
          </button>
        )}
      </div>
      <p className="info-note">
        {scored.length
          ? `${scored.length} scored horizon comparisons. Mean absolute balance error: ${(scored.reduce((s, e) => s + e.absoluteErrorKwh!, 0) / scored.length).toFixed(2)} kWh. No-consumption baseline error: ${(scored.reduce((s, e) => s + e.baselineErrorKwh!, 0) / scored.length).toFixed(2)} kWh.`
          : "No scored outcomes yet. An observation within 6 hours of a horizon is needed."}{" "}
        {data.synthetic
          ? "All journal results in this mode are synthetic."
          : "These are household-specific observations, not nationally validated accuracy."}
      </p>
      {data.snapshots.length > 0 && (
        <div
          className="table-wrap"
          tabIndex={0}
          role="region"
          aria-label="Forecast snapshot comparisons"
        >
          <table>
            <thead>
              <tr>
                <th>Created (WAT)</th>
                <th>Horizon</th>
                <th>Outcome</th>
                <th>Balance error</th>
              </tr>
            </thead>
            <tbody>
              {data.snapshots
                .slice(-10)
                .reverse()
                .flatMap((s) =>
                  ([1, 3, 7] as const).map((h) => {
                    const e = evaluateSnapshot(data, s, h, now);
                    return (
                      <tr key={`${s.id}-${h}`}>
                        <td>
                          {date(s.createdAt)}
                          <small>{s.algorithm}</small>
                        </td>
                        <td>{h} day</td>
                        <td>
                          {e.status}
                          <small>{e.reason}</small>
                          {e.observedAt && (
                            <small>Observed {date(e.observedAt)}</small>
                          )}
                        </td>
                        <td>
                          {e.absoluteErrorKwh === undefined
                            ? "Not scored"
                            : `${e.absoluteErrorKwh.toFixed(2)} kWh`}
                        </td>
                      </tr>
                    );
                  }),
                )}
            </tbody>
          </table>
        </div>
      )}
      <p className="form-help">
        Late-added historical inputs, corrections, invalid intervals and
        possible depletion censoring exclude comparisons. Entries are never
        backdated. The latest ten snapshots are shown; a JSON backup includes
        all saved snapshots.
      </p>
    </section>
  );
}
export function MeterHistory({ data }: { data: Ledger }) {
  return (
    <section className="card pilot-section">
      <h2>Archived meter segments</h2>
      <p>
        Active: {data.meter.name}. Replacement and reset histories stay separate
        so no consumption interval crosses a meter change.
      </p>
      {!data.archives.length ? (
        <p className="form-help">
          No archived meters. Use “Start meter replacement / reset” in Data &
          settings when needed.
        </p>
      ) : (
        data.archives.map((a) => (
          <details key={a.meter.id} className="meter-archive">
            <summary>
              {a.meter.name} · {a.reason} · {a.readings.length} readings
            </summary>
            <p>Closed {date(a.endedAt)} WAT. Archived history is read-only.</p>
            <div
              className="table-wrap"
              tabIndex={0}
              role="region"
              aria-label={`${a.meter.name} archived records`}
            >
              <table>
                <thead>
                  <tr>
                    <th>Observed (WAT)</th>
                    <th>
                      {a.kind === "balance" ? "Remaining" : "Imported"} kWh
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {a.readings.map((r) => (
                    <tr key={r.id}>
                      <td>{date(r.at)}</td>
                      <td>{kwh(r.milliKwh)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <table>
                <thead>
                  <tr>
                    <th>Purchased (WAT)</th>
                    <th>Credited kWh</th>
                    <th>Gross paid (NGN)</th>
                    <th>Applied (WAT)</th>
                  </tr>
                </thead>
                <tbody>
                  {a.recharges.map((r) => (
                    <tr key={r.id}>
                      <td>{date(r.purchasedAt)}</td>
                      <td>{kwh(r.milliKwh)}</td>
                      <td>
                        {r.kobo === null
                          ? "Not recorded"
                          : (r.kobo / 100).toFixed(2)}
                      </td>
                      <td>{r.appliedAt ? date(r.appliedAt) : "Not applied"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        ))
      )}
    </section>
  );
}
export function RecoveryPanel({
  items,
  onRestore,
  onRefresh,
  busy,
}: {
  items: Recovery[];
  onRestore: (d: Ledger) => void;
  onRefresh: () => void;
  busy: boolean;
}) {
  return (
    <section className="card">
      <h2>Local recovery checkpoints</h2>
      <p>
        Up to five previous personal workspace versions are kept transactionally
        before changes. These are on this device and can also be lost when
        browser data is cleared.
      </p>
      <button className="text-button" onClick={onRefresh} disabled={busy}>
        Refresh recovery list
      </button>
      {items.map((c) => (
        <div className="setting-row" key={c.id}>
          <div>
            <strong>{date(c.createdAt)} WAT</strong>
            <p>
              {c.reason} · {c.data.readings.length} active readings ·{" "}
              {c.data.archives.length} archived meters
            </p>
          </div>
          <button
            className="button secondary"
            disabled={busy}
            onClick={() => onRestore(c.data)}
          >
            Review recovery
          </button>
        </div>
      ))}
      {!items.length && (
        <p className="form-help">
          No checkpoints loaded. Refresh the list; a checkpoint is created when
          an existing personal workspace changes.
        </p>
      )}
    </section>
  );
}
