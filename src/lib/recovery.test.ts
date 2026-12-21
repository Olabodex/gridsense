import "fake-indexeddb/auto";
import Dexie from "dexie";
import { describe, it, expect } from "vitest";
import { createRepository } from "./storage";
import { emptyLedger } from "./domain";
describe("transactional storage upgrade and recovery", () => {
  it("rejects resurrection of a cleared legacy workspace from a stale revision-zero tab", async () => {
    const name = "delete-conflict-" + crypto.randomUUID();
    const old = new Dexie(name);
    old.version(1).stores({ ledgers: "id" });
    await old.table("ledgers").put({
      id: "personal",
      data: {
        ...emptyLedger(),
        version: 1,
        name: "Synthetic erased fixture",
      },
    });
    old.close();
    const a = createRepository(name),
      b = createRepository(name);
    const stale = await b.load();
    await a.load();
    await a.clear();
    await expect(b.save(stale)).rejects.toThrow("Another tab");
    expect((await a.load()).name).toBe("My household");
    a.close();
    b.close();
    await Dexie.delete(name);
  });
  it("can export an unvalidated stored record without silently replacing it", async () => {
    const name = "raw-" + crypto.randomUUID();
    const db = new Dexie(name);
    db.version(1).stores({ ledgers: "id" });
    await db.table("ledgers").put({
      id: "personal",
      data: {
        version: 99,
        readings: [{ id: "retain-raw", milliKwh: 17310 }],
      },
    });
    db.close();
    const repo = createRepository(name);
    await expect(repo.load()).rejects.toThrow();
    expect((await repo.rawBackup())?.version).toBe(99);
    repo.close();
    await Dexie.delete(name);
  });
  it("opens the original version-one database without deleting its data", async () => {
    const name = "migration-" + crypto.randomUUID();
    const db = new Dexie(name);
    db.version(1).stores({ ledgers: "id" });
    const old = {
      ...emptyLedger(),
      version: 1,
      readings: [
        {
          id: "old",
          at: Date.now() - 1000,
          milliKwh: 17310,
          note: "Synthetic migration fixture",
        },
      ],
    };
    await db.table("ledgers").put({ id: "personal", data: old });
    db.close();
    const repo = createRepository(name);
    const migrated = await repo.load();
    expect(migrated.readings[0].milliKwh).toBe(17310);
    expect(migrated.version).toBe(2);
    expect(await repo.recovery()).toHaveLength(0);
    repo.close();
    await Dexie.delete(name);
  });
  it("retains at most five recoverable previous versions and rejects stale-tab writes", async () => {
    const name = "recover-" + crypto.randomUUID();
    const a = createRepository(name),
      b = createRepository(name);
    await a.load();
    await b.load();
    await a.save(emptyLedger());
    await expect(
      b.save({ ...emptyLedger(), name: "Stale tab" }),
    ).rejects.toThrow("Another tab");
    for (let i = 0; i < 7; i++)
      await a.save({ ...emptyLedger(), name: "Revision " + i });
    const checkpoints = await a.recovery();
    expect(checkpoints).toHaveLength(5);
    expect(checkpoints.some((c) => c.data.name === "Revision 5")).toBe(true);
    await a.save(checkpoints[0].data, "Before checkpoint recovery");
    expect((await a.load()).name).toBe(checkpoints[0].data.name);
    await a.clear();
    expect(await a.recovery()).toHaveLength(0);
    a.close();
    b.close();
    await Dexie.delete(name);
  });
  it("rolls back both the write and recovery rotation on a storage quota failure", async () => {
    const name = "quota-" + crypto.randomUUID();
    const repo = createRepository(name);
    await repo.load();
    const original = { ...emptyLedger(), name: "Preserve me" };
    await repo.save(original);
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, ...rest) {
      if (this.name === "ledgers")
        throw new DOMException("Full", "QuotaExceededError");
      return put.call(this, value, ...rest);
    };
    try {
      await expect(
        repo.save({ ...original, name: "Must not persist" }),
      ).rejects.toThrow("storage is full");
    } finally {
      IDBObjectStore.prototype.put = put;
    }
    expect((await repo.load()).name).toBe("Preserve me");
    expect(await repo.recovery()).toHaveLength(0);
    repo.close();
    await Dexie.delete(name);
  });
});
