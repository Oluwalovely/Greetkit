import { expect, test } from "vitest";
import { referral } from "@/lib/analytics/events";
import { summarize, csv, type Report } from "@/lib/analytics/report";

test("referral labels never contain paths, query strings or arbitrary hosts", () => {
  for (const [input, label] of [
    ["https://l.instagram.com/?q=private", "Instagram"],
    ["https://www.google.com.ng/search?q=hello", "Google"],
    ["https://instagram.com.example.com/private", "Other"],
    ["", "Direct"],
    ["https://greetkit.vercel.app/editor/test", "Direct"],
  ]) {
    expect(referral(input, "https://greetkit.vercel.app")).toBe(label);
  }
});
const empty: Report = {
  visits: 0,
  converted: 0,
  views: 0,
  days: 7,
  enabled: true,
  updated: "",
  trend: [{ day: "2026-12-21", visits: 0, downloads: 0 }],
  dimensions: [],
  designs: [],
  stages: [],
  catalogue: [
    { id: "one", name: "First", occasion: "Christmas" },
    { id: "two", name: "=SUM(A1)", occasion: "New Year" },
  ],
};
test("empty reports have no invented activity", () => {
  const r = summarize(empty);
  expect(r.conversion).toBe(0);
  expect(r.downloads).toBe(0);
  expect(r.rows).toHaveLength(2);
});
test("one converted visit can generate several exports, excluding retries", () => {
  const r = summarize({
    ...empty,
    visits: 2,
    converted: 1,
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
  expect(r.conversion).toBe(50);
  expect(r.sum("retries")).toBe(2);
  expect(r.occasions[0].value).toBe(3);
});
test("CSV neutralises spreadsheet formulas", () => {
  expect(csv(empty)).toContain("'=SUM(A1)");
});
