import { test, expect } from "@playwright/test";

test("crawler files, social image and brand icons are served correctly", async ({
  request,
}) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain(
    "Sitemap: https://greetkit.vercel.app/sitemap.xml",
  );
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  expect(xml.match(/<loc>/g)).toHaveLength(32);
  expect(xml).toContain("https://greetkit.vercel.app/editor/midnight-2027");
  expect(xml).not.toContain("/privacy");
  expect(xml).not.toContain("/licence");
  const social = await request.get("/social/greetkit-og-gk-v1.png");
  expect(social.ok()).toBe(true);
  const bytes = await social.body();
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(630);
  const favicon = await request.get("/favicon.ico");
  expect(favicon.ok()).toBe(true);
  expect((await favicon.body()).readUInt16LE(2)).toBe(1);
  expect((await request.get("/apple-icon.png")).ok()).toBe(true);
});

test("featured cards, FAQ, footer and page-specific sharing metadata", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByText(
      "Create professional greeting cards for your business. Add your logo, personalise your message and download in minutes. No design skills needed.",
      { exact: true },
    ),
  ).toBeVisible();
  await expect(page.locator("#featured-templates .template-card")).toHaveCount(
    6,
  );
  expect(await page.locator("details").count()).toBe(7);
  const question = page.locator("details").first();
  await question.locator("summary").click();
  await expect(question).toHaveAttribute("open", "");
  for (const route of [
    "/",
    "/templates",
    "/privacy",
    "/terms",
    "/licence",
    "/editor/midnight-2027",
  ]) {
    await page.goto(route);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
      "href",
      `https://greetkit.vercel.app${route === "/" ? "" : route}`,
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      "https://greetkit.vercel.app/social/greetkit-og-gk-v1.png",
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    await expect(page.locator("h1")).toHaveCount(1);
    if (["/privacy", "/terms", "/licence"].includes(route)) {
      await expect(page.locator("meta[name=robots]")).toHaveAttribute(
        "content",
        /noindex/,
      );
      const legal = page.getByRole("main");
      await expect(legal.locator("time")).toBeVisible();
      await expect(legal).not.toContainText(/owner review|proposed licence/i);
      if (route === "/privacy") {
        await expect(legal).toContainText("Clear saved drafts");
        await expect(legal).toContainText("Vercel");
        await expect(legal).toContainText("Nigeria Data Protection Commission");
      }
    }
  }
  await page.goto("/");
  await page
    .locator("footer")
    .getByRole("link", { name: "Privacy Policy", exact: true })
    .click();
  await expect(page).toHaveURL(/\/privacy$/);
  await page.goto("/");
  await page
    .locator("#featured-templates .template-card")
    .first()
    .getByRole("link")
    .first()
    .click();
  await expect(
    page.getByRole("button", { name: "Export", exact: true }),
  ).toBeEnabled();
});

test("category URLs survive reload and browser history; missing previews remain usable", async ({
  page,
}) => {
  await page.goto("/templates?category=new-year");
  await expect(page.locator(".template-card")).toHaveCount(8);
  await page.getByRole("button", { name: "Christmas", exact: false }).click();
  await expect(page.locator(".template-card")).toHaveCount(10);
  await page.reload();
  await expect(page.locator(".template-card")).toHaveCount(10);
  await page.getByRole("button", { name: "All templates" }).click();
  await expect(page.locator(".template-card")).toHaveCount(30);
  await page.goBack();
  await expect(page.locator(".template-card")).toHaveCount(10);
  await page.goForward();
  await expect(page.locator(".template-card")).toHaveCount(30);
  await page.getByRole("searchbox").fill("NEW-YEAR");
  await expect(page.locator(".template-card")).toHaveCount(8);
  await page.reload();
  await expect(page.locator(".template-card")).toHaveCount(8);
  await page.route("**/_next/image?**", (route) => route.abort());
  await page.goto("/templates?category=christmas");
  await expect(page.locator(".preview-unavailable").first()).toBeVisible();
  await page
    .locator(".template-card")
    .first()
    .getByRole("link")
    .first()
    .click();
  await expect(
    page.getByRole("button", { name: "Export", exact: true }),
  ).toBeEnabled();
});

test("gallery cards are rendered in the server response, including a no-JavaScript explanation", async ({
  request,
}) => {
  const response = await request.get("/templates");
  expect(response.ok()).toBe(true);
  const html = await response.text();
  expect(html.match(/<article class="template-card"/g)).toHaveLength(30);
  for (const id of ["emerald-christmas", "white-christmas", "midnight-2027"])
    expect(html).toContain(`href="/editor/${id}"`);
  expect(html).toContain(
    "Enable JavaScript to filter templates and personalise your card.",
  );
});

test("unavailable storage still opens a usable editor", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", {
      get() {
        throw new DOMException("Storage disabled", "SecurityError");
      },
    }),
  );
  await page.goto("/editor/white-christmas");
  await expect(
    page.getByRole("button", { name: "Export", exact: true }),
  ).toBeEnabled();
  await expect(page.locator(".warning-banner")).toBeVisible();
  await page
    .getByRole("textbox", { name: "Business name", exact: true })
    .fill("A LOCAL BUSINESS");
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  await expect(
    page.getByRole("img", { name: "Full-resolution preview" }),
  ).toBeVisible();
});

test("long content fits or blocks export clearly, and saved drafts can be cleared", async ({
  page,
}) => {
  await page.goto("/editor/emerald-christmas");
  await expect(
    page.getByRole("button", { name: "Export", exact: true }),
  ).toBeEnabled();
  await page
    .getByRole("textbox", { name: "Business name", exact: true })
    .fill("NORTHWESTERN INTERNATIONAL BUSINESS");
  await page
    .getByRole("textbox", { name: "Greeting message", exact: true })
    .fill(
      "Thank you for your support throughout the year. Wishing your team a peaceful holiday and a prosperous new year.",
    );
  await expect(page.locator(".canvas-issues")).toHaveCount(0);
  await page
    .getByRole("textbox", { name: "Greeting message", exact: true })
    .fill("A".repeat(2000));
  await expect(page.locator(".canvas-issues")).toContainText("too long");
  await expect(
    page.getByRole("button", { name: "Preview", exact: true }),
  ).toBeDisabled();
  await page
    .getByRole("textbox", { name: "Greeting message", exact: true })
    .fill("Thank you for your support.");
  await expect(page.locator(".canvas-issues")).toHaveCount(0);
  await page.getByRole("button", { name: "Save draft", exact: true }).click();
  await expect(page.locator(".save-status")).toContainText(
    "Saved on this device",
  );
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Clear saved drafts" }).click();
  await expect(page.locator(".save-status")).toContainText(
    "Saved drafts cleared",
  );
  await page.reload();
  await expect(
    page.getByRole("textbox", { name: "Business name", exact: true }),
  ).toHaveValue("YOUR BUSINESS");
});

test("keyboard controls, real touch dragging and tablet layout", async ({
  page,
  context,
}, info) => {
  await page.goto("/editor/emerald-christmas");
  await expect(
    page.getByRole("button", { name: "Export", exact: true }),
  ).toBeEnabled();
  await page.getByRole("tab", { name: "Content", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByRole("tab", { name: "Style", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  if (info.project.name === "mobile") {
    const canvas = page.locator(".upper-canvas");
    await canvas.scrollIntoViewIfNeeded();
    const box = (await canvas.boundingBox())!;
    const cdp = await context.newCDPSession(page);
    const x = box.x + box.width / 2,
      y = box.y + (box.height * 323) / 1080;
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    for (let step = 1; step <= 8; step++)
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: x + step * 4, y: y + step * 2 }],
      });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await cdp.detach();
    await page.getByRole("tab", { name: "Position", exact: true }).click();
    expect(
      Number(await page.getByLabel("Horizontal centre").inputValue()),
    ).toBeGreaterThan(600);
    await expect(
      page.getByRole("button", { name: "Download your card", exact: true }),
    ).toBeVisible();
  }
  await page.setViewportSize({ width: 834, height: 1112 });
  await expect(page.locator(".upper-canvas")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(834);
});

test("non-square uploaded logos keep their proportions in the exported scene", async ({
  page,
}) => {
  await page.goto("/editor/emerald-christmas");
  await expect(
    page.getByRole("button", { name: "Export", exact: true }),
  ).toBeEnabled();
  await page.getByRole("tab", { name: "Logo", exact: true }).click();
  const data = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 180;
    canvas.height = 60;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 180, 60);
    return canvas.toDataURL().split(",")[1];
  });
  await page.getByLabel("Upload business logo").setInputFiles({
    name: "wide-logo.png",
    mimeType: "image/png",
    buffer: Buffer.from(data, "base64"),
  });
  await page.getByRole("tab", { name: "Position", exact: true }).click();
  await page.getByLabel("Scale", { exact: true }).fill("2");
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  const src = await page
    .getByRole("img", { name: "Full-resolution preview" })
    .getAttribute("src");
  const bounds = await page.evaluate(async (url) => {
    const image = await createImageBitmap(await (await fetch(url!)).blob());
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image, 0, 0);
    image.close();
    const data = ctx.getImageData(400, 150, 280, 150).data;
    let minX = 280,
      maxX = -1,
      minY = 150,
      maxY = -1;
    for (let y = 0; y < 150; y++)
      for (let x = 0; x < 280; x++) {
        const i = (y * 280 + x) * 4;
        if (data[i] > 250 && data[i + 1] > 250 && data[i + 2] > 250) {
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
          minY = Math.min(minY, y);
          maxY = Math.max(maxY, y);
        }
      }
    return { width: maxX - minX + 1, height: maxY - minY + 1 };
  }, src);
  expect(bounds.width).toBeGreaterThanOrEqual(198);
  expect(bounds.width / bounds.height).toBeCloseTo(3, 1);
});

test("business FAQ, licence and terms agree on commercial use", async ({
  page,
}) => {
  await page.goto("/");
  const faq = page
    .locator("#faq details")
    .filter({ hasText: "for my business?" });
  await faq.locator("summary").click();
  await expect(faq).toContainText("Yes. You can");
  await expect(faq).toContainText("paying clients");
  await faq.getByRole("link", { name: "Commercial Usage Licence" }).click();
  await expect(page).toHaveURL(/\/licence$/);
  const main = page.getByRole("main");
  await expect(main).toContainText("worldwide, non-exclusive, royalty-free");
  await expect(main).toContainText("Paid client work");
  await expect(main).toContainText("All 30 covered templates");
  await expect(main).toContainText("standalone backgrounds");
  await main.getByRole("link", { name: "Terms of Use" }).click();
  await expect(main).toContainText("All 30 templates");
  await expect(main.locator('a[href="/licence"]')).toBeVisible();
  await page
    .getByRole("navigation", { name: "Footer navigation" })
    .getByRole("link", { name: "Commercial Usage Licence" })
    .click();
  await expect(page).toHaveURL(/\/licence$/);
});

test("shared gallery links handle repeated filters and apostrophes", async ({
  page,
}) => {
  await page.goto(
    "/templates?category=christmas&category=new-year&q=emerald&q=other",
  );
  const search = page.getByRole("searchbox");
  await expect(search).toHaveValue("emerald");
  await expect(page.locator(".template-card")).toHaveCount(1);
  await expect(page.locator(".template-card")).toContainText(
    "Emerald Christmas",
  );
  await page.getByRole("button", { name: /All templates/ }).click();
  await search.fill("Season's   Greetings");
  await expect(page.locator(".template-card").first()).toBeVisible();
  await expect(page.locator(".template-card").first()).toContainText(
    "Season\u2019s Greetings",
  );
});

test("public routes send browser security headers", async ({ request }) => {
  for (const route of ["/", "/templates", "/editor/emerald-christmas"]) {
    const response = await request.get(route);
    expect(response.ok()).toBe(true);
    const headers = response.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(headers["content-security-policy"]).toContain(
      "frame-ancestors 'self'",
    );
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("microphone=()");
    expect(headers["x-powered-by"]).toBeUndefined();
  }
});
