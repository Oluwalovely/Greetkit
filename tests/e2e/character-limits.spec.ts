import { expect, test } from "@playwright/test";

test("character limits, trimming and placeholder export choices", async ({ page }) => {
  await page.goto("/editor/emerald-christmas");
  const field = (name: string) => page.getByRole("textbox", { name, exact: true });
  const name = field("Business name");
  const open = page.getByRole("button", { name: "Export", exact: true });
  const dialog = page.getByRole("dialog");
  await expect(open).toBeEnabled();
  await page.getByRole("tab", { name: "Logo" }).click();
  await open.click();
  await expect(dialog).toContainText("YOUR BUSINESS");
  await dialog.getByRole("button", { name: "Edit name" }).click();
  await expect(name).toBeFocused();
  await name.fill("  Mọ́ & Sons’ Co.  ");
  await name.blur();
  await expect(name).toHaveValue("Mọ́ & Sons’ Co.");
  await open.click();
  await expect(dialog).not.toContainText("YOUR BUSINESS");
  await dialog.getByRole("button", { name: "Close export" }).click();

  for (const [label, limit] of [
    ["Business name", 60],
    ["Greeting title", 40],
    ["Website or contact", 100],
  ] as const) {
    const input = field(label);
    const counter = input.locator("..").locator(".field-counts");
    const original = await input.inputValue();
    await input.fill("i".repeat(limit - 10));
    await expect(counter.locator(".near-limit")).toBeVisible();
    await input.fill("i".repeat(limit - 1) + "💜abc");
    await expect(counter).toHaveText(`${limit}/${limit} characters`);
    await expect(input).toHaveValue("i".repeat(limit - 1) + "💜");
    await input.pressSequentially("z");
    await expect(input).toHaveValue("i".repeat(limit - 1) + "💜");
    await input.fill(original);
  }
  await name.fill("YOUR BUSINESS");
  await open.click();
  await dialog.getByRole("button", { name: "Remove name" }).click();
  await expect(dialog).not.toContainText("YOUR BUSINESS");
  const download = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "Download PNG" }).click();
  expect(await (await download).failure()).toBeNull();
  await expect(name).toHaveValue("");
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(name).toHaveValue("YOUR BUSINESS");
});

test("direct canvas typing follows the title limit", async ({ page }) => {
  await page.goto("/editor/emerald-christmas");
  await expect(page.getByRole("button", { name: "Export", exact: true })).toBeEnabled();
  const canvas = page.locator(".upper-canvas");
  await canvas.scrollIntoViewIfNeeded();
  const box = (await canvas.boundingBox())!;
  await canvas.dblclick({
    position: { x: box.width / 2, y: box.height * 440 / 1080 },
  });
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.insertText("i".repeat(45));
  await expect(page.getByRole("textbox", { name: "Greeting title", exact: true }))
    .toHaveValue("i".repeat(40));
});
