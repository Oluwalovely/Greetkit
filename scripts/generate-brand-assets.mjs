import { chromium } from "@playwright/test";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

/** Publish the approved vector masters without regenerating template artwork. */
export async function generateBrandAssets() {
  const source = "branding/greetkit-logo-v1";
  await mkdir("public/brand", { recursive: true });
  await mkdir("public/social", { recursive: true });
  await copyFile(
    `${source}/greetkit-logo-primary.svg`,
    "public/brand/greetkit-logo.svg",
  );
  await copyFile(
    `${source}/greetkit-icon-purple.svg`,
    "public/brand/greetkit-icon.svg",
  );
  await copyFile(`${source}/greetkit-avatar.svg`, "src/app/icon.svg");
  const icon = await readFile("src/app/icon.svg");

  // A real multi-resolution ICO keeps the fold legible in browser tab sizes.
  const sizes = [16, 32, 48];
  const images = await Promise.all(
    sizes.map((size) => sharp(icon).resize(size, size).png().toBuffer()),
  );
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  for (const [index, size] of sizes.entries()) {
    const entry = 6 + index * 16;
    header[entry] = size;
    header[entry + 1] = size;
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(images[index].length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += images[index].length;
  }
  await writeFile("src/app/favicon.ico", Buffer.concat([header, ...images]));
  // iOS applies its own mask; supply an opaque tile rather than alpha corners.
  await sharp(icon)
    .resize(180, 180)
    .flatten({ background: "#6546DB" })
    .png()
    .toFile("src/app/apple-icon.png");

  const logo = (await readFile("public/brand/greetkit-logo.svg")).toString(
    "base64",
  );
  const cards = await Promise.all(
    ["emerald-christmas", "midnight-2027", "white-christmas"].map(async (id) =>
      (await readFile(`public/previews/${id}.webp`)).toString("base64"),
    ),
  );
  const font = (
    await readFile(
      "node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff2",
    )
  ).toString("base64");
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 630 },
      deviceScaleFactor: 1,
    });
    // Preserve the established marketing composition and real template previews.
    await page.setContent(`
      <style>
        @font-face{font-family:Jakarta;src:url(data:font/woff2;base64,${font})}
        *{box-sizing:border-box}body{margin:0;background:#f8f7f4;color:#191825;width:1200px;height:630px;padding:36px 58px;overflow:hidden}
        .brand{display:block;width:235px;height:auto;margin-left:-10px}
        main{display:flex;align-items:center;gap:28px;height:452px}
        h1{font:normal 64px/1.05 Georgia,serif;letter-spacing:-2px;margin:0 0 24px}em{color:#6546db}
        p{font:18px/1.6 Arial;color:#5d5b68;max-width:360px}.copy{width:470px;flex-shrink:0}
        .cards{display:flex;align-items:center;gap:16px;transform:rotate(-4deg);margin-left:6px}
        .card{width:225px;height:225px;border:5px solid white;border-radius:12px;box-shadow:0 16px 35px #1918251a}
        .card:nth-child(2){margin-left:-122px;margin-top:140px;transform:rotate(10deg)}
        .card:nth-child(3){margin-left:-124px;margin-top:-80px;transform:rotate(8deg)}
        .url{font:700 15px Jakarta;color:#6546db;position:absolute;bottom:42px}
      </style>
      <img class="brand" alt="GreetKit" src="data:image/svg+xml;base64,${logo}">
      <main><div class="copy"><h1>Good wishes.<br><em>Great impressions.</em></h1><p>Professional greeting cards.<br>Your business. Your personal touch.</p></div>
      <div class="cards">${cards.map((src) => `<img class="card" alt="Greeting card" src="data:image/webp;base64,${src}">`).join("")}</div></main>
      <div class="url">greetkit.vercel.app</div>
    `);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        Array.from(document.images).map((image) => image.decode()),
      );
    });
    await page.screenshot({ path: "public/social/greetkit-og-gk-v1.png" });
    // Previously shared image URLs continue to serve the current identity.
    await copyFile(
      "public/social/greetkit-og-gk-v1.png",
      "public/social/greetkit-og.png",
    );
  } finally {
    await browser.close();
  }
  console.log(
    "Generated official GK logo, favicons, Apple icon and social images.",
  );
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  await generateBrandAssets();
}
