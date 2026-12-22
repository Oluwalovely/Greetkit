import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("inline feedback, logo confirmation and switching designs", async ({ page }) => {
  await page.goto("/editor/emerald-christmas");
  const field = (name: string) => page.getByRole("textbox", { name, exact: true });
  const message = field("Greeting message");
  await message.fill("Hello world");
  await expect(page.getByText("2/50 words", { exact: true })).toBeVisible();
  await message.fill("A".repeat(500));
  await expect(message).toHaveAttribute("aria-invalid", "true");
  await expect(message).toHaveAccessibleDescription(/too long/);
  const greeting = "Thank you for supporting us and sharing our work with your friends.";
  await message.fill(greeting);
  await expect(message).toHaveAttribute("aria-invalid", "false");
  await field("Business name").fill("Studio North");
  await field("Website or contact").fill("Studio North Lagos");
  await page.getByRole("tab", { name: "Logo" }).click();
  await page.getByLabel("Upload business logo").setInputFiles({
    name: "test.webp",
    mimeType: "image/webp",
    buffer: await readFile("public/thumbnails/white-christmas.webp"),
  });
  const thumbnail = page.getByAltText("Your uploaded business logo");
  await expect(thumbnail).toBeVisible();
  await expect(page.locator(".logo-status")).toContainText("Logo added");
  const next = page.locator(".editor-template-list a:not([aria-current])").first();
  const path = await next.getAttribute("href");
  await next.click();
  await expect(page).toHaveURL(new RegExp(path + "$"));
  await expect(message).toHaveValue(greeting);
  await expect(field("Business name")).toHaveValue("Studio North");
  await expect(field("Website or contact")).toHaveValue("Studio North Lagos");
  await expect(page.locator(".editor-header:visible .save-status")).toHaveText("Saved on this device");
  await page.reload();
  await expect(message).toHaveValue(greeting);
  await page.getByRole("tab", { name: "Logo" }).click();
  await expect(thumbnail).toBeVisible();
  await page.getByRole("button", { name: "Remove logo" }).click();
  await expect(thumbnail).toHaveCount(0);
});

test("gallery switch preserves edits and a saved draft can be kept", async ({ page }) => {
  await page.goto("/editor/emerald-christmas");
  const title = page.getByRole("textbox", { name: "Greeting title", exact: true });
  await title.fill("For you");
  await page.getByRole("link", { name: "Templates", exact: true }).click();
  await page.getByRole("link", { name: "Customize White Christmas", exact: true }).click();
  await expect(title).toHaveValue("For you");
  await title.fill("A new wish");
  await page.getByRole("link", { name: "Templates", exact: true }).click();
  await page.getByRole("link", { name: "Customize Emerald Christmas", exact: true }).click();
  const modal = page.getByRole("dialog", { name: "Which details should we use?" });
  await expect(modal).toContainText("Emerald Christmas");
  await modal.getByRole("button", { name: "Keep saved draft", exact: true }).click();
  await expect(modal).toBeHidden();
  await expect(title).toHaveValue("For you");

  await page.getByRole("link", { name: "Switch to White Christmas" }).click();
  await expect(modal).toContainText("White Christmas");
  await modal.getByRole("button", { name: "Use previous details" }).click();
  await expect(modal).toBeHidden();
  await expect(title).toHaveValue("For you");
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(title).toHaveValue("A new wish");
});

test("the greeting word limit applies even when the text fits", async ({ page }) => {
  await page.goto("/editor/emerald-christmas");
  const message = page.getByRole("textbox", { name: "Greeting message", exact: true });
  const count = page.locator("#greeting-word-count");
  const preview = page.getByRole("button", { name: "Preview", exact: true });
  await expect(preview).toBeEnabled();
  const characters = page.locator("#greeting-character-count");
  await message.fill("d");
  await expect(characters).toHaveText("1 character");
  await message.pressSequentially("dddd");
  await expect(characters).toHaveText("5 characters");
  await expect(count).toHaveText("1/50 words");
  await message.fill("d".repeat(500));
  await expect(characters).toHaveText("500 characters");
  await expect(count).toHaveText("1/50 words");
  await expect(message).toHaveAccessibleDescription(/too long for this design/);
  await message.fill("  ");
  await expect(count).toHaveText("0/50 words");
  await message.fill("We're   grateful\nfor your year-round support! 💜");
  await expect(count).toHaveText("6/50 words");
  const fifty = Array(50).fill("a").join(" ");
  await message.fill(fifty);
  await expect(count).toHaveText("50/50 words");
  await expect(preview).toBeEnabled();
  await message.press("End");
  await message.pressSequentially(" one");
  await expect(message).toHaveValue(fifty + " ");
  await expect(count).toHaveText("50/50 words");
  await expect(message).toHaveAccessibleDescription(/Word limit reached/);
  await expect(preview).toBeEnabled();
  await message.fill("");
  await message.fill(fifty + " two more");
  await expect(message).toHaveValue(fifty);
  await message.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(2, 2));
  await page.keyboard.insertText("extra ");
  await expect(message).toHaveValue(fifty);
  await message.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(0, 1));
  await page.keyboard.insertText("hello");
  await expect(message).toHaveValue("hello" + fifty.slice(1));
  await message.fill("A shorter message");
  await expect(count).toHaveText("3/50 words");
  await expect(page.getByText(/Word limit reached/)).toHaveCount(0);
  await expect(message).toHaveAttribute("aria-invalid", "false");
});
