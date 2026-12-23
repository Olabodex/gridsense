import { test, expect } from "@playwright/test";

test("guided setup leads to a focused manual reading and preserves it on reload", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Add reading", exact: true })
    .first()
    .click();
  const setup = page.getByRole("dialog", {
    name: "Meet your meter",
    exact: true,
  });
  await expect(setup.getByLabel("Step 1 of 2")).toBeVisible();
  await setup
    .getByLabel("Household nickname (optional)")
    .fill("Synthetic onboarding test");
  await setup.getByRole("checkbox").check();
  await setup
    .getByRole("button", { name: "Continue to first reading" })
    .click();
  const entry = page.getByRole("dialog", {
    name: "Add meter reading",
    exact: true,
  });
  await expect(entry.getByLabel("Step 2 of 2")).toBeVisible();
  const units = entry.getByLabel("Remaining balance (kWh)", { exact: true });
  await expect(units).toBeFocused();
  await expect(entry.locator(".reading-options")).not.toHaveAttribute(
    "open",
    "",
  );
  await units.fill("18.73");
  await entry
    .getByRole("button", { name: "Save on this device", exact: true })
    .click();
  await expect(entry).not.toBeVisible();
  await expect(page.locator(".balance-number")).toContainText("18.73");
  await page.reload();
  await expect(page.locator(".balance-number")).toContainText("18.73");
  await expect(page.getByText("Demo mode", { exact: true })).not.toBeVisible();
});
