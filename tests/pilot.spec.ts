import { test, expect, type Page } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
const DAY = 86400000;
const lagos = (n: number) => new Date(n + 3600000).toISOString().slice(0, 16);
function legacy() {
  const now = Date.now() - 60000;
  return {
    version: 1,
    synthetic: false,
    name: "Synthetic automated test household",
    kind: "balance",
    complete: true,
    tariffKobo: 20000,
    budgetKobo: 2500000,
    readings: [
      {
        id: "r1",
        at: now - 8 * DAY,
        milliKwh: 100000,
        note: "Synthetic test observation",
      },
      {
        id: "r2",
        at: now - 6 * DAY,
        milliKwh: 86000,
        note: "Synthetic test observation",
      },
      {
        id: "r3",
        at: now - 3 * DAY,
        milliKwh: 65000,
        note: "Synthetic test observation",
      },
      {
        id: "r4",
        at: now - 3600000,
        milliKwh: 44000,
        note: "Synthetic test observation",
      },
    ],
    recharges: [],
    scenarios: [],
  };
}
async function seed(page: Page) {
  await page.goto("/favicon.ico");
  const data = legacy();
  await page.evaluate(async (d) => {
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open("gridsense-local-v1", 1);
      request.onupgradeneeded = () =>
        request.result.createObjectStore("ledgers", { keyPath: "id" });
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction("ledgers", "readwrite");
        tx.objectStore("ledgers").put({ id: "personal", data: d });
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => reject(tx.error);
      };
    });
  }, data);
  await page.goto("/");
  await expect(page.locator(".balance-number")).toContainText("44");
  return data;
}
async function backup(page: Page) {
  await page.goto("/#settings");
  const waiting = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Export JSON backup", exact: true })
    .click();
  const download = await waiting;
  const filepath = await download.path();
  return JSON.parse(await readFile(filepath!, "utf8"));
}

test("legacy reading survives upgrade, recharge entry, correction and isolated demo", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await seed(page);
  await page.goto("/#recharges");
  await page
    .getByRole("button", { name: "Record recharge", exact: true })
    .click();
  await page.getByLabel("Credited units (kWh)", { exact: true }).fill("15");
  await page
    .getByLabel("Gross paid (NGN, optional)", { exact: true })
    .fill("3000");
  await page
    .getByLabel("Purchased date and time (WAT)", { exact: true })
    .fill(lagos(Date.now() - 40 * 60000));
  await page.getByLabel("These units have been applied to the meter.").check();
  await page
    .getByLabel("Applied date and time (WAT)", { exact: true })
    .fill(lagos(Date.now() - 30 * 60000));
  await page
    .getByRole("button", { name: "Save on this device", exact: true })
    .click();
  await expect(page.getByText("Applied", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Add reading", exact: true })
    .first()
    .click();
  await page.getByLabel("Remaining balance (kWh)", { exact: true }).fill("54");
  await page
    .getByRole("button", { name: "Save on this device", exact: true })
    .click();
  await page.goto("/#readings");
  await expect(page.getByText("54 kWh", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: /Edit reading from/ })
    .first()
    .click();
  await page.getByLabel("Remaining balance (kWh)", { exact: true }).fill("53");
  await page
    .getByRole("button", { name: "Save on this device", exact: true })
    .click();
  const personal = await backup(page);
  expect(personal.version).toBe(2);
  expect(personal.readings).toHaveLength(5);
  expect(personal.snapshots.length).toBeGreaterThan(0);
  expect(
    personal.readings.find((r: { id: string }) => r.id === "r1").milliKwh,
  ).toBe(100000);
  await page
    .getByRole("button", { name: "Explore synthetic demo", exact: true })
    .click();
  await expect(page.getByText("Demo mode", { exact: true })).toBeVisible();
  await page.reload();
  const restored = await backup(page);
  expect(restored.synthetic).toBe(false);
  expect(restored.readings).toEqual(personal.readings);
  expect(errors).toEqual([]);
});

test("backup replacement is recoverable and corrupt backups cannot overwrite records", async ({
  page,
}) => {
  await seed(page);
  const original = await backup(page);
  await page.locator("input[type=file]").setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":99}'),
  });
  await expect(
    page.getByRole("alert").filter({ hasText: "invalid" }),
  ).toBeVisible();
  expect((await backup(page)).readings).toEqual(original.readings);
  const replacement = {
    ...original,
    name: "Synthetic replacement fixture",
    readings: [],
    snapshots: [],
  };
  await page.locator("input[type=file]").setInputFiles({
    name: "replacement.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(replacement)),
  });
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Confirm replacement" }).click();
  await expect(
    page.getByText("Backup restored on this device.", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Refresh recovery list" }).click();
  await page.getByRole("button", { name: "Review recovery" }).first().click();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Confirm replacement" }).click();
  expect((await backup(page)).readings).toEqual(original.readings);
});

test("replacement archives the old meter and preserves its purchase history", async ({
  page,
}) => {
  await seed(page);
  await page.goto("/#settings");
  await page
    .getByRole("button", { name: "Start meter replacement / reset" })
    .click();
  await page.getByLabel("New segment name").fill("Synthetic replacement meter");
  await page.getByLabel(/I understand that any unapplied token/).check();
  await page.getByRole("button", { name: "Save on this device" }).click();
  const d = await backup(page);
  expect(d.readings).toEqual([]);
  expect(d.archives[0].readings).toHaveLength(4);
  await page.goto("/#readings");
  await page
    .getByText("Original meter · replacement · 4 readings", { exact: true })
    .click();
  await expect(
    page.getByRole("cell", { name: "100", exact: true }),
  ).toBeVisible();
});

test("offline relaunch and a waiting update retain saved readings and form drafts", async ({
  page,
  context,
}) => {
  await seed(page);
  await page.goto("/#settings");
  await expect(
    page.getByText("App shell cached for offline use.", { exact: true }),
  ).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByText("App shell cached for offline use.", { exact: true }),
  ).toBeVisible();
  await page.goto("/#readings");
  await expect(page.getByText("44 kWh", { exact: true })).toBeVisible();
  await context.setOffline(false);
  await page
    .getByRole("button", { name: "Add reading", exact: true })
    .first()
    .click();
  await page.getByLabel("Remaining balance (kWh)", { exact: true }).fill("43");
  const script = await readFile(".test-export/sw.js", "utf8");
  try {
    await writeFile(
      ".test-export/sw.js",
      script.replace(
        /const CACHE='[^']+'/g,
        `const CACHE='gridsense-shell-test-${Date.now()}'`,
      ),
    );
    await page.evaluate(async () => {
      const r = await navigator.serviceWorker.getRegistration();
      await r?.update();
    });
    await expect(page.getByText(/An app update is ready/)).toBeAttached();
    await expect(
      page.getByLabel("Remaining balance (kWh)", { exact: true }),
    ).toHaveValue("43");
    await page
      .getByRole("button", { name: "Save on this device", exact: true })
      .click();
    // Leaving before the asynchronous IndexedDB commit can cancel the write.
    // The dialog closes only after the app has acknowledged a successful save.
    await expect(
      page.getByRole("dialog", { name: "Add meter reading", exact: true }),
    ).not.toBeVisible();
    await expect(page.getByText("43 kWh", { exact: true })).toBeVisible();
    await page.goto("about:blank");
    await page.goto("/#readings");
    await expect(page.getByText("43 kWh", { exact: true })).toBeVisible();
  } finally {
    await writeFile(".test-export/sw.js", script);
  }
});

test("responsive themes and app manifest provide an installable shell", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Your power. In perspective." }),
  ).toBeVisible();
  for (const width of [360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.getByRole("button", { name: /Switch to .* theme/ }).click();
  expect(await page.locator("html").getAttribute("data-theme")).toBe("light");
  const manifest = await page.request.get("/manifest.webmanifest");
  expect(manifest.ok()).toBe(true);
  const m = await manifest.json();
  expect(m.display).toBe("standalone");
  for (const icon of m.icons)
    expect((await page.request.get(icon.src)).ok()).toBe(true);
  await page.screenshot({
    path: test.info().outputPath("workspace.png"),
    fullPage: true,
  });
});

test("local OCR benchmark reads a clearly labelled synthetic image without external requests", async ({
  page,
  context,
}) => {
  test.setTimeout(120000);
  const external: string[] = [];
  page.on("request", (r) => {
    if (
      r.url().startsWith("http") &&
      !r.url().startsWith("http://127.0.0.1:4173")
    )
      external.push(r.url());
  });
  await seed(page);
  await page
    .getByRole("button", { name: "Add reading", exact: true })
    .first()
    .click();
  await page
    .getByText("Try a meter photo · experimental local OCR", { exact: true })
    .click();
  await page
    .getByRole("button", { name: "Check optional OCR download size" })
    .click();
  await page.getByRole("button", { name: /Download OCR pack/ }).click();
  await expect(page.getByText(/OCR pack cached locally/)).toBeVisible({
    timeout: 60000,
  });
  const image = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 700;
    c.height = 180;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 700, 180);
    ctx.fillStyle = "black";
    ctx.font = "bold 110px Arial";
    ctx.fillText("17.31", 80, 130);
    return c.toDataURL("image/png").split(",")[1];
  });
  await page.getByLabel("Meter photo (JPEG/PNG, optional)").setInputFiles({
    name: "synthetic-printed-digits.png",
    mimeType: "image/png",
    buffer: Buffer.from(image, "base64"),
  });
  const start = Date.now();
  await page.getByRole("button", { name: "Read cropped digits" }).click();
  const candidate = page.getByRole("button", {
    name: "Review candidate 17.31 kWh in form",
    exact: true,
  });
  await expect(candidate).toBeVisible({ timeout: 50000 });
  const firstLatency = Date.now() - start;
  await candidate.click();
  await expect(
    page.getByLabel("Remaining balance (kWh)", { exact: true }),
  ).toHaveValue("17.31");
  await expect(page.getByLabel(/I compared the candidate/)).not.toBeChecked();
  await page.getByRole("button", { name: "Close form" }).click();
  await context.setOffline(true);
  await page
    .getByRole("button", { name: "Add reading", exact: true })
    .first()
    .click();
  await page.getByText(/Try a meter photo/).click();
  await expect(
    page.getByText("Previously downloaded OCR pack is available locally.", {
      exact: true,
    }),
  ).toBeVisible();
  await page.getByLabel("Meter photo (JPEG/PNG, optional)").setInputFiles({
    name: "synthetic-offline.png",
    mimeType: "image/png",
    buffer: Buffer.from(image, "base64"),
  });
  await page.getByRole("button", { name: "Read cropped digits" }).click();
  await page.getByRole("button", { name: "Cancel OCR", exact: true }).click();
  await expect(
    page.getByText("Cancelled. No reading was saved.", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Read cropped digits" }).click();
  await expect(
    page.getByRole("button", {
      name: "Review candidate 17.31 kWh in form",
      exact: true,
    }),
  ).toBeVisible({ timeout: 50000 });
  expect(external).toEqual([]);
  await test.info().attach("synthetic-ocr-benchmark.json", {
    body: JSON.stringify(
      {
        fixture: "Synthetic printed Arial digits; not an LCD meter",
        expected: "17.31",
        candidate: "17.31",
        latencyMs: firstLatency,
        offlineRecognition: true,
        externalRequests: external.length,
        realMeterAccuracy: "unvalidated",
      },
      null,
      2,
    ),
    contentType: "application/json",
  });
});
