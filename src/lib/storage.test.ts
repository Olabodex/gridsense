import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { repository } from "./storage";
import { demoLedger, emptyLedger } from "./domain";
describe("local repository", () => {
  it("persists personal records and rejects synthetic overwrites", async () => {
    await repository.clear();
    const d = emptyLedger();
    d.name = "Test household";
    await repository.save(d);
    expect((await repository.load()).name).toBe("Test household");
    await expect(
      repository.save(demoLedger(Date.now() - 60000)),
    ).rejects.toThrow("Synthetic");
    expect((await repository.load()).name).toBe("Test household");
    await repository.clear();
    expect((await repository.load()).readings).toEqual([]);
  });
  it("rejects an invalid write without replacing existing records", async () => {
    const d = emptyLedger();
    d.name = "Keep this";
    await repository.save(d);
    await expect(repository.save({ ...d, tariffKobo: -5 })).rejects.toThrow();
    expect((await repository.load()).name).toBe("Keep this");
    await repository.clear();
  });
});
