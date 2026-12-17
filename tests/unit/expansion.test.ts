import { it, expect } from "vitest";
import { templates } from "@/data/templates";
import { categories } from "@/lib/templates/categories";
import sharp from "sharp";
it("validates unique IDs, counts, bindings and all background/preview dimensions", async () => {
  expect(templates).toHaveLength(30);
  expect(new Set(templates.map((t) => t.id)).size).toBe(30);
  expect(
    categories.map((c) => templates.filter((t) => t.category === c.id).length),
  ).toEqual([10, 8, 6, 3, 3]);
  for (const t of templates) {
    expect(t.elements.map((e) => e.binding)).toEqual([
      "brand.logo",
      "brand.name",
      "greeting.title",
      "greeting.message",
      "brand.contact",
    ]);
    for (const file of [t.background.src, `/previews/${t.id}.webp`]) {
      const m = await sharp(`public${file}`).metadata();
      expect([m.width, m.height]).toEqual([1080, 1080]);
    }
  }
});
