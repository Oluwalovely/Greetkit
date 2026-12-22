import { test, expect } from "@playwright/test";
import { readFile, mkdir } from "node:fs/promises";
import path from "node:path";

test("landing and gallery provide real designs and working filters", async ({
  page,
}, info) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Good wishes. Great impressions." }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await mkdir("artifacts", { recursive: true });
  await page.screenshot({
    path: `artifacts/landing-${info.project.name}.png`,
    fullPage: true,
  });
  await page
    .getByRole("link", { name: "Create a greeting card", exact: true })
    .click();
  await expect(page.locator(".template-card:visible")).toHaveCount(30);
  await page.getByRole("button", { name: "New Year" }).click();
  await expect(page.locator(".template-card:visible")).toHaveCount(8);
  await page.getByRole("button", { name: "All templates" }).click();
  await page.getByRole("searchbox", { name: "Search templates" }).fill("white");
  await expect(page.locator(".template-card:visible")).toHaveCount(1);
  await page.getByRole("searchbox").fill("no-such-card");
  await expect(
    page.getByRole("heading", { name: "No cards found" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Show all templates" }).click();
  await expect(page.locator(".template-card:visible")).toHaveCount(30);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await mkdir("artifacts", { recursive: true });
  await page.screenshot({
    path: `artifacts/gallery-${info.project.name}.png`,
    fullPage: true,
    // A 30-card mobile gallery exceeds WebKit's bitmap limit at device scale.
    scale: "css",
  });
});

for (const id of [
  "emerald-christmas",
  "white-christmas",
  "midnight-2027",
  "olive-and-gold",
  "with-gratitude",
  "fresh-start",
]) {
  test(`${id}: editing, logo, history, persistence and pixel-exact exports`, async ({
    page,
  }, info) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`/editor/${id}`);
    await expect(
      page.getByRole("button", { name: "Export", exact: true }),
    ).toBeEnabled();
    await expect(page.locator(".canvas-issues")).toHaveCount(0);
    const name = page.getByRole("textbox", {
      name: "Business name",
      exact: true,
    });
    await name.fill("ACME STUDIO");
    await page.getByRole("button", { name: "Undo", exact: true }).click();
    await expect(name).toHaveValue("YOUR BUSINESS");
    await page.getByRole("button", { name: "Redo", exact: true }).click();
    await expect(name).toHaveValue("ACME STUDIO");
    await page
      .getByRole("textbox", { name: "Greeting title" })
      .fill("Warmest\nwishes");
    await page
      .getByRole("textbox", { name: "Greeting message" })
      .fill(
        "Thank you for being part of our story.\nWishing you a wonderful season.",
      );
    await page
      .getByRole("textbox", { name: "Website or contact" })
      .fill("hello@acme.example");
    await page.getByRole("tab", { name: "Logo", exact: true }).click();
    // Transfer the original raster bytes rather than relying on WebKit's
    // platform-specific temporary-file access for path-based uploads.
    await page.getByLabel("Upload business logo").setInputFiles({
      name: "white-christmas.webp",
      mimeType: "image/webp",
      buffer: await readFile(
        path.resolve("public/thumbnails/white-christmas.webp"),
      ),
    });
    await expect(
      page.getByRole("button", { name: "Remove logo" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(
      page.getByRole("status").filter({ hasText: "Saved on this device" }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Export", exact: true }),
    ).toBeEnabled();
    await expect(name).toHaveValue("ACME STUDIO");
    await page.getByRole("tab", { name: "Logo", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Remove logo" }),
    ).toBeVisible();
    await page.getByRole("tab", { name: "Content", exact: true }).click();
    await expect(
      page.getByRole("textbox", { name: "Greeting title" }),
    ).toHaveValue("Warmest\nwishes");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await mkdir("artifacts", { recursive: true });
    await page.screenshot({
      path: `artifacts/editor-${id}-${info.project.name}.png`,
      fullPage: true,
    });
    // Preview and export must be the same logical raster with no selection UI.
    await page.getByRole("button", { name: "Preview", exact: true }).click();
    const preview = await page
      .getByRole("img", { name: "Full-resolution preview" })
      .getAttribute("src");
    await page.getByRole("button", { name: "Close preview" }).click();
    const previewBytes = await page.evaluate(
      async (url) =>
        Array.from(new Uint8Array(await (await fetch(url!)).arrayBuffer())),
      preview,
    );
    for (const format of ["png", "jpeg"] as const) {
      await page.getByRole("button", { name: "Export", exact: true }).click();
      await page.getByLabel("Image format").selectOption(format);
      const pending = page.waitForEvent("download");
      await page
        .getByRole("button", {
          name: `Download ${format.toUpperCase()}`,
          exact: true,
        })
        .click();
      const download = await pending;
      await expect(
        page.getByRole("dialog", { name: "Ready to make an impression?" }),
      ).not.toBeVisible();
      await expect(
        page.getByRole("region", { name: "Download confirmation" }),
      ).toContainText(`Your ${format.toUpperCase()} card is ready`);
      const filename = test.info().outputPath(download.suggestedFilename());
      await download.saveAs(filename);
      const bytes = await readFile(filename);
      expect(bytes.subarray(0, 2).toString("hex")).toBe(
        format === "png" ? "8950" : "ffd8",
      );
      expect(download.suggestedFilename()).toBe(
        `greetkit-${id}-1080x1080.${format === "jpeg" ? "jpg" : "png"}`,
      );
      const size = await page.evaluate(
        async ({ data, type }) => {
          const blob = new Blob([new Uint8Array(data)], { type });
          const image = await createImageBitmap(blob);
          const dimensions = [image.width, image.height];
          image.close();
          return dimensions;
        },
        { data: Array.from(bytes), type: `image/${format}` },
      );
      expect(size).toEqual([1080, 1080]);
      if (format === "png")
        expect(bytes.equals(Buffer.from(previewBytes))).toBe(true);
    }
    await page
      .getByRole("button", { name: "Dismiss download confirmation" })
      .click();
    // A different template must never inherit the current template's edits.
    const other =
      id === "white-christmas" ? "emerald-christmas" : "white-christmas";
    await page.goto(`/editor/${other}`);
    await expect(
      page.getByRole("button", { name: "Export", exact: true }),
    ).toBeEnabled();
    await expect(name).toHaveValue("YOUR BUSINESS");
    expect(errors).toEqual([]);
  });
}

test("invalid templates show a helpful not-found page", async ({ page }) => {
  await page.goto("/editor/does-not-exist");
  await expect(
    page.getByRole("heading", { name: "That card isn’t in our collection." }),
  ).toBeVisible();
});

test("canvas selection, styles, transforms, overflow protection and reset work together", async ({
  page,
}) => {
  await page.goto("/editor/emerald-christmas");
  await expect(
    page.getByRole("button", { name: "Export", exact: true }),
  ).toBeEnabled();
  const canvas = page.locator(".upper-canvas");
  const box = await canvas.boundingBox();
  if (!box) throw new Error("Canvas is missing");
  await canvas.click({
    position: { x: box.width / 2, y: (box.height * 323) / 1080 },
  });
  await expect(page.locator(".selected-field")).toContainText("Business name");
  await page.getByRole("tab", { name: "Style", exact: true }).click();
  const panel = page.getByRole("tabpanel");
  await expect(panel.getByLabel("Selected element")).toHaveValue(
    "business-name",
  );
  await panel.getByLabel("Font family").selectOption("Verdana");
  await panel.getByLabel("Font size", { exact: true }).fill("32");
  await panel.getByRole("button", { name: "Bold", exact: true }).click();
  await panel.getByRole("button", { name: "Align left", exact: true }).click();
  await panel.getByLabel("Text colour").fill("#ffffff");
  await expect(
    panel.getByRole("button", { name: "Bold", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("tab", { name: "Position", exact: true }).click();
  await panel.getByLabel("Rotation (°)").fill("7");
  await expect(panel.getByLabel("Rotation (°)")).toHaveValue("7");
  await panel.getByLabel("Horizontal centre").fill("1080");
  await expect(page.locator(".canvas-issues")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Preview", exact: true }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Export", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Download PNG", exact: true }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Close export" }).click();
  await panel
    .getByRole("button", { name: "Centre horizontally & straighten" })
    .click();
  await expect(page.locator(".canvas-issues")).toHaveCount(0);
  await page.getByRole("tab", { name: "Content", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Greeting title" })
    .fill("One\nTwo\nThree\nFour\nFive\nSix");
  await expect(page.locator(".canvas-issues")).toContainText("too long");
  await page
    .getByRole("textbox", { name: "Greeting title" })
    .fill("Season’s\nGreetings");
  await expect(page.locator(".canvas-issues")).toHaveCount(0);
  await page.getByRole("tab", { name: "Logo", exact: true }).click();
  await page.getByLabel("Upload business logo").setInputFiles({
    name: "bad.png",
    mimeType: "image/png",
    buffer: Buffer.from("invalid raster"),
  });
  await expect(page.locator(".error-message[role=alert]")).toContainText(
    "contents do not match",
  );
  const logo = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 180;
    c.height = 60;
    const context = c.getContext("2d")!;
    context.fillStyle = "white";
    context.fillRect(0, 0, 180, 60);
    context.fillStyle = "#6546DB";
    context.font = "bold 30px Arial";
    context.fillText("ACME", 40, 40);
    return c.toDataURL().split(",")[1];
  });
  await page.getByLabel("Upload business logo").setInputFiles({
    name: "acme.png",
    mimeType: "image/png",
    buffer: Buffer.from(logo, "base64"),
  });
  await expect(page.getByRole("button", { name: "Remove logo" })).toBeVisible();
  await page.getByRole("button", { name: "Remove logo" }).click();
  await expect(page.getByRole("button", { name: "Remove logo" })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(page.getByRole("button", { name: "Remove logo" })).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset design", exact: true }).click();
  await page.getByRole("tab", { name: "Content", exact: true }).click();
  await expect(
    page.getByRole("textbox", { name: "Greeting title" }),
  ).toHaveValue("Merry\nChristmas");
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(
    page.getByRole("textbox", { name: "Greeting title" }),
  ).toHaveValue("Season’s\nGreetings");
});
