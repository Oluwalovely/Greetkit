import sharp from "sharp";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const directory = path.dirname(fileURLToPath(import.meta.url));
const names = [
  "greetkit-logo-primary",
  "greetkit-logo-black",
  "greetkit-logo-white",
  "greetkit-icon-purple",
  "greetkit-icon-black",
  "greetkit-icon-white",
  "greetkit-avatar",
];
for (const name of names) {
  await sharp(path.join(directory, `${name}.svg`))
    .resize({ width: name.includes("-logo-") ? 2400 : 1024 })
    .png()
    .toFile(path.join(directory, `${name}.png`));
}
for (const size of [16, 32, 48, 180, 192, 512]) {
  await sharp(path.join(directory, "greetkit-avatar.svg"))
    .resize(size, size)
    .png()
    .toFile(path.join(directory, `greetkit-avatar-${size}.png`));
}
const content = async (name) =>
  (await readFile(path.join(directory, `${name}.svg`), "utf8"))
    .replace(/^<svg[^>]*>/, "")
    .replace(/<title[^>]*>.*?<\/title>/, "")
    .replace(/<\/svg>\s*$/, "");
const primary = await content("greetkit-logo-primary");
const white = await content("greetkit-logo-white");
const icon = await content("greetkit-icon-white");
const board = `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="1020" viewBox="0 0 1400 1020">
  <rect width="1400" height="1020" fill="#F8F7F4"/>
  <g font-family="Arial, sans-serif">
    <text x="72" y="75" font-size="30" font-weight="700" fill="#191825">GreetKit / Official identity</text>
    <text x="72" y="111" font-size="17" fill="#65616F">GK monogram · Folded-card detail · Version 1</text>
    <rect x="64" y="144" width="1272" height="360" rx="20" fill="#FFFFFF"/>
    <g transform="translate(80 155) scale(1.62)">${primary}</g>
    <rect x="64" y="536" width="400" height="356" rx="20" fill="#6546DB"/>
    <text x="96" y="582" font-size="13" letter-spacing="2" fill="#FFFFFF">STANDALONE MARK</text>
    <g transform="translate(130 610) scale(1.2)">${icon}</g>
    <rect x="488" y="536" width="848" height="356" rx="20" fill="#191825"/>
    <text x="528" y="582" font-size="13" letter-spacing="2" fill="#FFFFFF">REVERSED / ONE COLOUR</text>
    <g transform="translate(534 639) scale(.98)">${white}</g>
    <circle cx="84" cy="950" r="12" fill="#6546DB"/>
    <text x="110" y="956" font-size="16" fill="#191825">Violet #6546DB</text>
    <circle cx="336" cy="950" r="12" fill="#191825"/>
    <text x="362" y="956" font-size="16" fill="#191825">Ink #191825</text>
    <text x="724" y="956" font-size="16" fill="#65616F">Plus Jakarta Sans · Outlined wordmark</text>
  </g>
</svg>`;
await writeFile(path.join(directory, "greetkit-brand-preview.svg"), board);
await sharp(Buffer.from(board))
  .png()
  .toFile(path.join(directory, "greetkit-brand-preview.png"));
console.log("Rendered transparent PNGs, avatar sizes and brand preview.");
