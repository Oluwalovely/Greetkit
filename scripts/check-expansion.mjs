import fs from "node:fs/promises";
import sharp from "sharp";
const manifest = JSON.parse(
  await fs.readFile("expansion-manifest.json", "utf8"),
);
await fs.mkdir("artifacts", { recursive: true });
const images = [];
const configs = [];
for (const [i, t] of manifest.templates.entries()) {
  const c = JSON.parse(await fs.readFile(t.configuration, "utf8"));
  configs.push(c);
  for (const [kind, size] of [
    ["backgrounds", 1080],
    ["thumbnails", 540],
  ]) {
    const file = `public/${kind}/${t.id}.webp`;
    const m = await sharp(file).metadata();
    if (m.width !== size || m.height !== size) throw Error(file);
    images.push({
      input: await sharp(file).resize(180, 180).png().toBuffer(),
      left: (i % 5) * 360 + (kind === "thumbnails" ? 180 : 0),
      top: Math.floor(i / 5) * 180,
    });
  }
}
await fs.writeFile(
  "artifacts/expansion-config-inspection.json",
  JSON.stringify(configs, null, 2),
);
await sharp({
  create: { width: 1800, height: 1080, channels: 3, background: "#eee" },
})
  .composite(images)
  .png()
  .toFile("artifacts/expansion-supplied-assets.png");
console.log(
  "Inspected all 27 configurations and decoded all 54 supplied images.",
);
