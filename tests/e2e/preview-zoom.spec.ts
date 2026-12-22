import { test, expect } from "@playwright/test";

test("preview supports pinch, pan, reset and keyboard zoom without changing the card", async ({
  page,
  context,
}, info) => {
  if (info.project.name === "mobile-webkit") {
    info.annotations.push({
      type: "coverage-limit",
      description:
        "WebKit verifies native taps/double-taps, zoom controls, reset and return to editing. Native multi-touch pinch/pan requires real iPhone testing; the CDP gesture branch runs only in mobile Chromium.",
    });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/editor/emerald-christmas");
  await expect(
    page.getByRole("button", { name: "Export", exact: true }),
  ).toBeEnabled();
  const message = page.getByRole("textbox", {
    name: "Greeting message",
    exact: true,
  });
  await message.fill("Our warm wishes to your team.");
  const open = page.getByRole("button", {
    name: "Open full-size card preview",
    exact: true,
  });
  await open.click();
  const viewport = page.getByRole("group", {
    name: "Zoomable card preview",
    exact: true,
  });
  const dialog = page.locator(".preview-dialog[open]");
  await expect(dialog).toBeVisible();
  const offset = await dialog.evaluate((node) => {
    const rect = node.getBoundingClientRect();
    return Math.max(
      Math.abs(rect.left + rect.right - innerWidth),
      Math.abs(rect.top + rect.bottom - innerHeight),
    );
  });
  expect(offset).toBeLessThan(4);
  const level = page.getByLabel("Preview zoom level");
  await expect(level).toHaveText("100%");
  if (info.project.name !== "desktop") {
    // Resolve the target once: repeated locator actionability checks can delay
    // the second tap beyond the gesture window under full-suite CPU load.
    const bounds = (await viewport.boundingBox())!;
    const x = bounds.x + bounds.width / 2;
    const y = bounds.y + bounds.height / 2;
    await page.touchscreen.tap(x, y);
    await page.touchscreen.tap(x, y);
    await expect(level).toHaveText("200%");
    await page.touchscreen.tap(x, y);
    await page.touchscreen.tap(x, y);
    await expect(level).toHaveText("100%");
  } else {
    await viewport.dblclick();
    await expect(level).toHaveText("200%");
    await viewport.dblclick();
    await expect(level).toHaveText("100%");
  }
  if (
    info.project.name === "mobile" ||
    info.project.name === "android-chrome"
  ) {
    const cdp = await context.newCDPSession(page);
    const box = (await viewport.boundingBox())!;
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [
        { id: 1, x: x - 30, y },
        { id: 2, x: x + 30, y },
      ],
    });
    for (let i = 1; i <= 8; i++)
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [
          { id: 1, x: x - 30 - i * 8, y },
          { id: 2, x: x + 30 + i * 8, y },
        ],
      });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect(level).not.toHaveText("100%");
    const zoomAfterPinch = (await level.textContent())!;
    const image = page.getByRole("img", { name: "Full-resolution preview" });
    const before = await image.getAttribute("style");
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ id: 1, x, y }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ id: 1, x: x + 40, y: y + 20 }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchCancel",
      touchPoints: [],
    });
    await expect(image).not.toHaveAttribute("style", before!);
    await expect(level).toHaveText(zoomAfterPinch);
    // Pinch inward after panning: it must return to fit without zooming the page.
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [
        { id: 1, x: x - 94, y },
        { id: 2, x: x + 94, y },
      ],
    });
    for (let i = 1; i <= 8; i++)
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [
          { id: 1, x: x - 94 + i * 10, y },
          { id: 2, x: x + 94 - i * 10, y },
        ],
      });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect(level).toHaveText("100%");
    expect(await page.evaluate(() => window.visualViewport?.scale)).toBe(1);
    await cdp.detach();
  }
  await page.getByRole("button", { name: "Reset zoom", exact: true }).click();
  await expect(level).toHaveText("100%");
  await page.getByRole("button", { name: "Zoom in", exact: true }).click();
  await expect(level).toHaveText("150%");
  await viewport.focus();
  await page.keyboard.press("+");
  await expect(level).toHaveText("200%");
  await page.keyboard.press("0");
  await expect(level).toHaveText("100%");
  await page.getByRole("button", { name: "Close preview" }).click();
  await expect(message).toHaveValue("Our warm wishes to your team.");
  await expect(open).toBeFocused();
  await open.click();
  await expect(level).toHaveText("100%");
  await page.getByRole("button", { name: "Close preview" }).click();
});
