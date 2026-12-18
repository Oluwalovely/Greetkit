import { generateBrandAssets } from "./generate-brand-assets.mjs";
import { chromium } from "@playwright/test";
import { mkdir, readFile, readdir } from "node:fs/promises";
import sharp from "sharp";

// Derive previews from the real editor. Never write supplied original assets.
const baseURL = process.env.GREETKIT_URL || "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome" });
try {
  await mkdir("public/previews", { recursive: true });
  await mkdir("public/social", { recursive: true });

  for (const file of (await readdir("src/data/templates")).filter((f) =>
    f.endsWith(".json"),
  )) {
    const template = JSON.parse(
      await readFile(`src/data/templates/${file}`, "utf8"),
    );
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
    });
    const page = await context.newPage();
    await page.goto(`${baseURL}/editor/${template.id}`);
    const preview = page.getByRole("button", { name: "Preview", exact: true });
    await preview.waitFor();
    await page.waitForFunction(
      () =>
        !!document.querySelector(".upper-canvas") &&
        !document.querySelector('[aria-busy="true"]'),
    );
    await preview.click();
    const image = page.getByRole("img", { name: "Full-resolution preview" });
    await image.waitFor();
    const src = await image.getAttribute("src");
    const bytes = await page.evaluate(
      async (url) =>
        Array.from(new Uint8Array(await (await fetch(url)).arrayBuffer())),
      src,
    );
    const png = Buffer.from(bytes);
    await sharp(png)
      .webp({ quality: 94, effort: 6 })
      .toFile(`public/previews/${template.id}.webp`);
    console.log(`Generated editor preview: ${template.id}`);
    await context.close();
  }
} finally {
  await browser.close();
}

await generateBrandAssets();
