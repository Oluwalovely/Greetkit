import { test, expect } from "@playwright/test";

test("direct canvas text editing and drag/resize gestures update the controls", async ({
  page,
}) => {
  await page.goto("/editor/emerald-christmas");
  await expect(
    page.getByRole("button", { name: "Export", exact: true }),
  ).toBeEnabled();
  const canvas = page.locator(".upper-canvas");
  await canvas.scrollIntoViewIfNeeded();
  let box = await canvas.boundingBox();
  if (!box) throw new Error("Canvas is missing");
  const start = {
    x: box.x + box.width / 2,
    y: box.y + (box.height * 323) / 1080,
  };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(
    start.x + box.width * 0.08,
    start.y + box.height * 0.04,
    { steps: 10 },
  );
  await page.mouse.up();
  await page.getByRole("tab", { name: "Position", exact: true }).click();
  const panel = page.getByRole("tabpanel");
  expect(
    Number(await panel.getByLabel("Horizontal centre").inputValue()),
  ).toBeGreaterThan(600);
  await page.getByRole("tab", { name: "Content", exact: true }).click();
  await canvas.scrollIntoViewIfNeeded();
  box = await canvas.boundingBox();
  if (!box) throw new Error("Canvas is missing");
  await canvas.dblclick({
    position: { x: box.width / 2, y: (box.height * 440) / 1080 },
  });
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.insertText("A bright\nnew year");
  await page
    .getByRole("textbox", { name: "Business name", exact: true })
    .click();
  await expect(
    page.getByRole("textbox", { name: "Greeting title", exact: true }),
  ).toHaveValue("A bright\nnew year");
  await page
    .getByRole("textbox", { name: "Greeting title", exact: true })
    .click();
  await canvas.scrollIntoViewIfNeeded();
  box = await canvas.boundingBox();
  if (!box) throw new Error("Canvas is missing");
  // Fabric Textbox side handles alter box width rather than applying scale.
  const leftHandle = {
    x: box.x + (box.width * 200) / 1080,
    y: box.y + (box.height * 485) / 1080,
  };
  await page.mouse.move(leftHandle.x, leftHandle.y);
  await page.mouse.down();
  await page.mouse.move(leftHandle.x - box.width * 0.06, leftHandle.y, {
    steps: 10,
  });
  await page.mouse.up();
  await page.getByRole("tab", { name: "Position", exact: true }).click();
  expect(
    Number(await panel.getByLabel("Box width").inputValue()),
  ).toBeGreaterThan(700);
  await expect(page.locator(".canvas-issues")).toHaveCount(0);
});

test("direct canvas edits respect the 50-word message limit", async ({ page }) => {
  await page.goto("/editor/emerald-christmas");
  const preview = page.getByRole("button", { name: "Preview", exact: true });
  await expect(preview).toBeEnabled();
  const canvas = page.locator(".upper-canvas");
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  if (!box) throw new Error("Canvas is missing");
  await canvas.dblclick({
    position: { x: box.width / 2, y: (box.height * 675) / 1080 },
  });
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.insertText(Array(51).fill("a").join(" "));
  const message = page.getByRole("textbox", { name: "Greeting message", exact: true });
  await expect(message).toHaveValue(Array(50).fill("a").join(" "));
  await page.keyboard.insertText(" extra");
  await expect(message).toHaveValue(Array(50).fill("a").join(" "));
  await expect(page.locator("#greeting-word-count")).toHaveText("50/50 words");
  await expect(preview).toBeEnabled();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.insertText("Thank you");
  await expect(page.locator("#greeting-word-count")).toHaveText("2/50 words");
  await expect(preview).toBeEnabled();
});
