import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const views = [
  ["home", "Your electricity, planned."],
  ["forecast", "Unit forecast"],
  ["consumption", "Consumption"],
  ["readings", "Meter readings"],
  ["recharges", "Recharges"],
  ["appliances", "Appliance lab"],
  ["savings", "Savings plan"],
  ["budget", "Budget"],
  ["settings", "Data & settings"],
];
test("direct demo link stays synthetic and exits without modifying personal records", async ({
  page,
}) => {
  await page.goto("/?demo=1");
  await expect(page.getByText("Demo mode", { exact: true })).toBeVisible();
  await expect(page.locator(".balance-number")).toContainText("72.6");
  await page.reload();
  await expect(page.getByText("Demo mode", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Exit demo", exact: true }).click();
  expect(new URL(page.url()).searchParams.has("demo")).toBe(false);
  await expect(
    page.getByText("Your first reading will appear here.", { exact: true }),
  ).toBeVisible();
});
test("WCAG automated checks across every populated view in both themes", async ({
  page,
}) => {
  test.setTimeout(180000);
  await page.goto("/");
  await page.getByRole("button", { name: "Explore demo", exact: true }).click();
  for (const theme of ["dark", "light"]) {
    if ((await page.locator("html").getAttribute("data-theme")) !== theme)
      await page.getByRole("button", { name: /Switch to .* theme/ }).click();
    for (const [id, title] of views) {
      await page.goto("/#" + id);
      await expect(
        page.getByRole("heading", { name: title, level: 1, exact: true }),
      ).toBeVisible();
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      await test.info().attach(`${theme}-${id}-axe.json`, {
        body: JSON.stringify(result.violations),
        contentType: "application/json",
      });
      expect(
        result.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.map((n) => n.target),
        })),
        `${theme} ${id}`,
      ).toEqual([]);
    }
  }
});
test("mobile menu contains keyboard focus and the reading dialog has a name", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Explore demo", exact: true }).click();
  const more = page.getByRole("button", { name: "More", exact: true });
  await more.click();
  const menu = page.getByRole("dialog", { name: "Main navigation" });
  await expect(menu).toBeVisible();
  for (let i = 0; i < 18; i++) {
    await page.keyboard.press("Tab");
    expect(
      await menu.evaluate((el) => el.contains(document.activeElement)),
    ).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(more).toBeFocused();
  await page
    .getByRole("button", { name: "Add reading", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("dialog", { name: "Add meter reading", exact: true }),
  ).toBeVisible();
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(result.violations.map((v) => v.id)).toEqual([]);
});
test("release policy blocks unauthorized inline scripts and escapes user notes", async ({
  page,
}) => {
  const response = await page.goto("/");
  const headers = response!.headers();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("no-referrer");
  const scriptPolicy = headers["content-security-policy"]
    .split(";")
    .find((x) => x.trim().startsWith("script-src"))!;
  expect(scriptPolicy).not.toContain("'unsafe-inline'");
  expect(scriptPolicy).toContain("'sha256-");
  await page.evaluate(() => {
    const script = document.createElement("script");
    script.textContent = "window.__gridsenseCspProbe = true";
    document.head.append(script);
  });
  expect(await page.evaluate(() => "__gridsenseCspProbe" in window)).toBe(
    false,
  );
  await page.getByRole("button", { name: "Explore demo", exact: true }).click();
  await page
    .getByRole("button", { name: "Add reading", exact: true })
    .first()
    .click();
  await page
    .getByLabel("Remaining balance (kWh)", { exact: true })
    .fill("72.5");
  const text = '<img src=x onerror="window.__noteExecuted=true">';
  await page.getByText("Note or unusual reading", { exact: true }).click();
  await page.getByLabel("Note (optional)", { exact: true }).fill(text);
  await page
    .getByRole("button", { name: "Save on this device", exact: true })
    .click();
  await page.goto("/#readings");
  await expect(page.getByText(text, { exact: true })).toBeVisible();
  expect(await page.evaluate(() => "__noteExecuted" in window)).toBe(false);
});
test("capture publication screenshots using explicitly synthetic demo records", async ({
  page,
}, info) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Explore demo", exact: true }).click();
  await page.screenshot({
    path: info.outputPath("demo-overview.png"),
    fullPage: true,
  });
  await page.goto("/#appliances");
  await page.screenshot({
    path: info.outputPath("demo-appliance-lab.png"),
    fullPage: true,
  });
});
