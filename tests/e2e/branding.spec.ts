import { test, expect } from "@playwright/test";
import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";

test("official GK logo, icons and sharing assets match the approved masters", async ({
  request,
}) => {
  const source = "branding/greetkit-logo-v1";
  for (const [url, master] of [
    ["/brand/greetkit-logo.svg", "greetkit-logo-primary.svg"],
    ["/brand/greetkit-icon.svg", "greetkit-icon-purple.svg"],
    ["/icon.svg", "greetkit-avatar.svg"],
  ]) {
    const response = await request.get(url);
    expect(response.ok()).toBe(true);
    // Git normalizes text assets on Linux deployments; preserve comparison of
    // every SVG element while ignoring the Windows checkout's CRLF endings.
    expect((await response.text()).replaceAll("\r\n", "\n")).toBe(
      (await readFile(`${source}/${master}`, "utf8")).replaceAll("\r\n", "\n"),
    );
  }
  const favicon = await request.get("/favicon.ico");
  expect(favicon.ok()).toBe(true);
  const ico = await favicon.body();
  expect(ico.readUInt16LE(2)).toBe(1);
  expect(ico.readUInt16LE(4)).toBe(3);
  for (let index = 0; index < 3; index++) {
    const entry = 6 + index * 16;
    const length = ico.readUInt32LE(entry + 8);
    const offset = ico.readUInt32LE(entry + 12);
    const image = await sharp(ico.subarray(offset, offset + length)).metadata();
    expect([image.width, image.height]).toEqual(
      [
        [16, 16],
        [32, 32],
        [48, 48],
      ][index],
    );
  }
  const apple = await request.get("/apple-icon.png");
  expect(apple.ok()).toBe(true);
  const appleImage = await sharp(await apple.body()).metadata();
  expect([appleImage.width, appleImage.height, appleImage.hasAlpha]).toEqual([
    180,
    180,
    false,
  ]);
  const social = await request.get("/social/greetkit-og-gk-v1.png");
  expect(social.ok()).toBe(true);
  const socialBytes = await social.body();
  expect(
    socialBytes.equals(await readFile("public/social/greetkit-og-gk-v1.png")),
  ).toBe(true);
  const legacy = await request.get("/social/greetkit-og.png");
  expect((await legacy.body()).equals(socialBytes)).toBe(true);
});

test("official wordmark fits the header, footer and editor on narrow screens", async ({
  page,
}, info) => {
  await mkdir("artifacts", { recursive: true });
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/", "/templates", "/editor/emerald-christmas"]) {
      await page.goto(route);
      if (route.startsWith("/editor/")) {
        await expect(
          page.getByRole("button", { name: "Export", exact: true }),
        ).toBeEnabled();
      }
      const logos = page.locator(".brand-logo:visible");
      await expect(logos).toHaveCount(route.startsWith("/editor/") ? 1 : 2);
      for (const logo of await logos.all()) {
        await expect(logo).toHaveAttribute("src", "/brand/greetkit-logo.svg");
        await expect(logo).toHaveAttribute("alt", "GreetKit");
        await expect
          .poll(() =>
            logo.evaluate(
              (image: HTMLImageElement) =>
                image.complete && image.naturalWidth === 765,
            ),
          )
          .toBe(true);
        const box = (await logo.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        expect(box.width / box.height).toBeCloseTo(765 / 214, 1);
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        "content",
        "https://greetkit.vercel.app/social/greetkit-og-gk-v1.png",
      );
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
        "content",
        "https://greetkit.vercel.app/social/greetkit-og-gk-v1.png",
      );
      if (width === 390 || width === 1440) {
        const name =
          route === "/"
            ? "home"
            : route.startsWith("/editor/")
              ? "editor"
              : "gallery";
        await page.screenshot({
          path: `artifacts/brand-${info.project.name}-${width}-${name}.png`,
          scale: "css",
        });
      }
    }
  }
});
