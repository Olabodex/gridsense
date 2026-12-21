import Dexie, { type EntityTable } from "dexie";
import { emptyLedger, parseBackup, type Ledger } from "./domain";
type Saved = { id: string; data: Ledger; revision?: number };
export type Recovery = {
  id: string;
  createdAt: number;
  reason: string;
  data: Ledger;
};
export function createRepository(name = "gridsense-local-v1") {
  const db = new Dexie(name) as Dexie & {
    ledgers: EntityTable<Saved, "id">;
    recovery: EntityTable<Recovery, "id">;
  };
  db.version(1).stores({ ledgers: "id" });
  db.version(2).stores({ ledgers: "id", recovery: "id,createdAt" });
  let revision: number | null = null;
  const ensure = (row: Saved | undefined) => {
    if (revision !== null && (row?.revision ?? 0) !== revision)
      throw new Error(
        "Another tab changed this workspace. Export your unsaved inputs, then reload before saving again.",
      );
  };
  return {
    async rawBackup() {
      const row = await db.ledgers.get("personal");
      return row?.data ?? null;
    },
    async load(): Promise<Ledger> {
      const row = await db.ledgers.get("personal");
      revision = row?.revision ?? 0;
      return row ? parseBackup(JSON.stringify(row.data)) : emptyLedger();
    },
    async save(data: Ledger, reason = "Before workspace change") {
      if (data.synthetic)
        throw new Error(
          "Synthetic data cannot be saved to the personal household.",
        );
      const safe = parseBackup(JSON.stringify(data));
      let next = 0;
      try {
        await db.transaction("rw", db.ledgers, db.recovery, async () => {
          const previous = await db.ledgers.get("personal");
          ensure(previous);
          next = (previous?.revision ?? 0) + 1;
          if (
            previous &&
            JSON.stringify(previous.data) !== JSON.stringify(safe)
          ) {
            await db.recovery.put({
              id: crypto.randomUUID(),
              createdAt: Date.now(),
              reason,
              data: parseBackup(JSON.stringify(previous.data)),
            });
            const checkpoints = await db.recovery
              .orderBy("createdAt")
              .toArray();
            await db.recovery.bulkDelete(
              checkpoints.slice(0, -5).map((c) => c.id),
            );
          }
          await db.ledgers.put({ id: "personal", data: safe, revision: next });
        });
        revision = next;
      } catch (e) {
        if (e instanceof Error && e.name === "QuotaExceededError")
          throw new Error(
            "Device storage is full. This change was not saved; previous records are intact. Export a backup and free space before retrying.",
          );
        throw e;
      }
    },
    async recovery() {
      return (await db.recovery.orderBy("createdAt").reverse().toArray()).map(
        (c) => ({ ...c, data: parseBackup(JSON.stringify(c.data)) }),
      );
    },
    async clear() {
      let next = 0;
      await db.transaction("rw", db.ledgers, db.recovery, async () => {
        const row = await db.ledgers.get("personal");
        ensure(row);
        next = (row?.revision ?? 0) + 1;
        // Keep only a blank revision tombstone; otherwise an old revision-zero
        // tab could recreate a deleted legacy workspace after deletion.
        await db.ledgers.put({
          id: "personal",
          data: emptyLedger(),
          revision: next,
        });
        await db.recovery.clear();
      });
      revision = next;
    },
    close() {
      db.close();
    },
  };
}
export const repository = createRepository();
