import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
test("dashboard navigation and theme", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Good morning, Alex." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator(".shell")).toHaveClass(/light/);
  await page.getByRole("button", { name: "Explore your box" }).click();
  await expect(
    page.getByRole("heading", { name: "This Week’s Box" }),
  ).toBeVisible();
});
test("dashboard accessibility", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
