import { chromium } from "@playwright/test";
import { mkdir, readFile, writeFile, readdir } from "node:fs/promises";
import sharp from "sharp";

// Derive previews from the real editor. Never write supplied original assets.
const baseURL = process.env.GREETKIT_URL || "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome" });
try {
  await mkdir("public/previews", { recursive: true });
  await mkdir("public/social", { recursive: true });
  const cards = [];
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
    if (
      ["emerald-christmas", "midnight-2027", "white-christmas"].includes(
        template.id,
      )
    )
      cards.push(png.toString("base64"));
    console.log(`Generated editor preview: ${template.id}`);
    await context.close();
  }
  const icon = await readFile("src/app/icon.svg");
  const png = await sharp(icon).resize(32, 32).png().toBuffer();
  const ico = Buffer.alloc(22);
  ico.writeUInt16LE(1, 2);
  ico.writeUInt16LE(1, 4);
  ico[6] = 32;
  ico[7] = 32;
  ico.writeUInt16LE(1, 10);
  ico.writeUInt16LE(32, 12);
  ico.writeUInt32LE(png.length, 14);
  ico.writeUInt32LE(22, 18);
  await writeFile("src/app/favicon.ico", Buffer.concat([ico, png]));
  await sharp(icon).resize(180, 180).png().toFile("src/app/apple-icon.png");
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  const fontFile = (
    await readdir("node_modules/@fontsource/plus-jakarta-sans/files")
  ).find((f) => /-latin-700-normal\.woff2$/.test(f));
  const font = (
    await readFile(
      `node_modules/@fontsource/plus-jakarta-sans/files/${fontFile}`,
    )
  ).toString("base64");
  await page.setContent(
    `<style>@font-face{font-family:Jakarta;src:url(data:font/woff2;base64,${font})}*{box-sizing:border-box}body{margin:0;background:#f8f7f4;color:#191825;width:1200px;height:630px;padding:48px 58px;overflow:hidden}.brand{display:flex;align-items:center;gap:12px;font:700 28px Jakarta,Arial}.brand img{width:42px;height:42px}main{display:flex;align-items:center;gap:28px;height:460px}h1{font:normal 64px/1.05 Georgia,serif;letter-spacing:-2px;margin:0 0 24px}em{color:#6546db}p{font:18px/1.6 Arial;color:#5d5b68;max-width:360px}.copy{width:470px;flex-shrink:0}.cards{display:flex;align-items:center;gap:16px;transform:rotate(-4deg);margin-left:6px}.card{width:225px;height:225px;border:5px solid white;border-radius:12px;box-shadow:0 16px 35px #1918251a}.card:nth-child(2){margin-left:-122px;margin-top:140px;transform:rotate(10deg)}.card:nth-child(3){margin-left:-124px;margin-top:-80px;transform:rotate(8deg)}.url{font:700 15px Jakarta;color:#6546db;position:absolute;bottom:42px}</style><div class="brand"><img alt="" src="data:image/svg+xml;base64,${icon.toString("base64")}">GreetKit</div><main><div class="copy"><h1>Good wishes.<br><em>Great impressions.</em></h1><p>Professional greeting cards.<br>Your business. Your personal touch.</p></div><div class="cards">${cards.map((src) => `<img class="card" alt="Greeting card" src="data:image/png;base64,${src}">`).join("")}</div></main><div class="url">greetkit.vercel.app</div>`,
  );
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images).map((img) => img.decode()));
  });
  await page.screenshot({ path: "public/social/greetkit-og.png" });
  console.log("Generated brand favicon, Apple icon and social image.");
} finally {
  await browser.close();
}
