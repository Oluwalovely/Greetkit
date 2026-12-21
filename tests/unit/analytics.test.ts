import { expect, test } from "vitest";
import { summarize, csv, type Report } from "@/lib/analytics/report";

const empty: Report = {
  views: 0,
  days: 7,
  enabled: true,
  updated: "",
  trend: [{ day: "2026-12-21", views: 0, downloads: 0 }],
  designs: [],
  stages: [],
  catalogue: [
    { id: "one", name: "First", occasion: "Christmas" },
    { id: "two", name: "=SUM(A1)", occasion: "New Year" },
  ],
};
test("empty reports have no invented activity", () => {
  const r = summarize(empty);
  expect(r.sum("opens")).toBe(0);
  expect(r.downloads).toBe(0);
  expect(r.rows).toHaveLength(2);
});
test("reports count repeated exports, excluding retries", () => {
  const r = summarize({
    ...empty,
    designs: [
      {
        design: "one",
        opens: 2,
        edits: 1,
        png: 2,
        jpeg: 1,
        retries: 2,
        exports_failed: 1,
        renders_failed: 0,
        previews_failed: 0,
      },
    ],
  });
  expect(r.downloads).toBe(3);
  expect(r.sum("edits")).toBe(1);
  expect(r.sum("retries")).toBe(2);
  expect(r.occasions[0].value).toBe(3);
});
test("CSV neutralises spreadsheet formulas", () => {
  expect(csv(empty)).not.toMatch(/visit|conversion|country|source|device/i);
  expect(csv(empty)).toContain("'=SUM(A1)");
});
