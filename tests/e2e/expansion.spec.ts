import { test, expect } from "@playwright/test";
import { templates } from "../../src/data/templates";
import { categories } from "../../src/lib/templates/categories";
import sharp from "sharp";
test("all occasions support filters, reload, history and empty reset", async ({
  page,
}) => {
  await page.goto("/templates");
  for (const c of categories) {
    await page.getByRole("button", { name: new RegExp(c.name) }).click();
    await expect(page.locator(".template-card:visible")).toHaveCount(
      templates.filter((t) => t.category === c.id).length,
    );
    await page.reload();
    await expect(
      page.getByRole("button", { name: new RegExp(c.name) }),
    ).toHaveAttribute("aria-pressed", "true");
  }
  await page.goBack();
  await expect(page).toHaveURL(/customer-appreciation/);
  await page.goForward();
  await expect(page).toHaveURL(/new-month/);
  await page.getByRole("searchbox").fill("nothing-like-this");
  await expect(
    page.getByRole("heading", { name: "No cards found" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Show all templates" }).click();
  await expect(page.locator(".template-card:visible")).toHaveCount(30);
});
for (const t of templates)
  test(`${t.id}: default fitting and actual PNG download`, async ({ page }) => {
    await page.goto(`/editor/${t.id}`);
    await expect(
      page.getByRole("button", { name: "Export", exact: true }),
    ).toBeEnabled();
    await expect(page.locator(".canvas-issues")).toHaveCount(0);
    await page.getByRole("button", { name: "Export", exact: true }).click();
    const pending = page.waitForEvent("download");
    await page
      .getByRole("button", { name: "Download PNG", exact: true })
      .click();
    const download = await pending;
    const file = test.info().outputPath(download.suggestedFilename());
    await download.saveAs(file);
    const m = await sharp(file).metadata();
    expect([m.width, m.height, m.format]).toEqual([1080, 1080, "png"]);
  });
