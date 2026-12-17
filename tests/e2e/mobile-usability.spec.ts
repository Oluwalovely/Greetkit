import { test, expect } from "@playwright/test";

test("live miniature stays visible at message and contact and reflects edits", async ({
  page,
}) => {
  await page.goto("/editor/emerald-christmas");
  await expect(
    page.getByRole("button", { name: "Export", exact: true }),
  ).toBeEnabled();
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const miniature = page.locator(".mobile-live-preview");
    const message = page.getByRole("textbox", {
      name: "Greeting message",
      exact: true,
    });
    await message.fill(`Live greeting at ${width}`);
    await expect(miniature).toBeInViewport();
    const size = await miniature.boundingBox();
    expect(size!.width).toBeGreaterThanOrEqual(width === 320 ? 128 : 144);
    const before = await miniature.evaluate((canvas: HTMLCanvasElement) =>
      canvas.toDataURL(),
    );
    const contact = page.getByRole("textbox", {
      name: "Website or contact",
      exact: true,
    });
    await contact.fill(`hello-${width}@example.com`);
    await expect(miniature).toBeInViewport();
    await expect
      .poll(() =>
        miniature.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL()),
      )
      .not.toBe(before);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});

test("mobile preview stays reachable while editing and shows the latest text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/editor/emerald-christmas");
  await expect(
    page.getByRole("button", { name: "Export", exact: true }),
  ).toBeEnabled();
  const message = page.getByRole("textbox", {
    name: "Greeting message",
    exact: true,
  });
  await message.fill("A fresh message from our team.");
  await message.scrollIntoViewIfNeeded();
  for (const name of ["Open full-size card preview", "Preview card"]) {
    const action = page.getByRole("button", { name, exact: true });
    await expect(action).toBeInViewport({ ratio: 1 });
    const scroll = await page.evaluate(() => window.scrollY);
    if (test.info().project.name !== "desktop") {
      // The sticky button is already fully visible. Locator.tap() may scroll
      // WebKit before dispatching input, which changes the position under test.
      const box = (await action.boundingBox())!;
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    } else {
      await action.focus();
      await page.keyboard.press("Enter");
    }
    const image = page.getByRole("img", { name: "Full-resolution preview" });
    await expect(image).toBeVisible();
    await expect
      .poll(() =>
        image.evaluate((element: HTMLImageElement) => [
          element.naturalWidth,
          element.naturalHeight,
        ]),
      )
      .toEqual([1080, 1080]);
    await page.getByRole("button", { name: "Close preview" }).click();
    await expect(message).toHaveValue("A fresh message from our team.");
    await expect(message).toBeInViewport();
    await expect(action).toBeFocused();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(scroll);
  }
});

test("mobile occasion filters remain reachable far down the gallery", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/templates");
  await page.locator(".template-card:visible").nth(15).scrollIntoViewIfNeeded();
  const bar = page.locator(".category-list");
  await expect(bar).toBeInViewport();
  const filter = page.getByRole("button", { name: "Happy New Month" });
  await filter.scrollIntoViewIfNeeded();
  await filter.click();
  await expect(page.locator(".template-card:visible")).toHaveCount(3);
  await expect(page).toHaveURL(/category=new-month/);
  await expect(page.locator(".template-card:visible").first()).toBeInViewport();
});

test("compact mobile toolbar targets are at least 44px without page overflow", async ({
  page,
}) => {
  await page.goto("/editor/emerald-christmas");
  await expect(
    page.getByRole("button", { name: "Export", exact: true }),
  ).toBeEnabled();
  for (const width of [320, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    for (const name of ["Bold", "Italic"]) {
      const button = page
        .locator(".canvas-toolbar")
        .getByRole("button", { name, exact: true });
      const box = await button.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
      const old = await button.getAttribute("aria-pressed");
      await button.click();
      await expect(button).toHaveAttribute(
        "aria-pressed",
        old === "true" ? "false" : "true",
      );
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});
