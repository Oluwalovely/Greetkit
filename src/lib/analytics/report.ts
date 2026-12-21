export type Count = { label: string; value: number };
type Activity = {
  design: string;
  opens: number;
  edits: number;
  png: number;
  jpeg: number;
  retries: number;
  exports_failed: number;
  renders_failed: number;
  previews_failed: number;
};
export type Report = {
  days: number;
  updated: string;
  enabled: boolean;
  views: number;
  catalogue: { id: string; name: string; occasion: string }[];
  designs: Activity[];
  stages: Count[];
  trend: { day: string; views: number; downloads: number }[];
};
export function summarize(r: Report) {
  const rows = r.catalogue
    .map((t) => {
      const a = r.designs.find((d) => d.design === t.id);
      return {
        ...t,
        opens: a?.opens ?? 0,
        edits: a?.edits ?? 0,
        png: a?.png ?? 0,
        jpeg: a?.jpeg ?? 0,
        downloads: (a?.png ?? 0) + (a?.jpeg ?? 0),
        retries: a?.retries ?? 0,
        render: a?.renders_failed ?? 0,
        preview: a?.previews_failed ?? 0,
        failed: a?.exports_failed ?? 0,
      };
    })
    .sort(
      (a, b) =>
        b.downloads - a.downloads ||
        b.opens - a.opens ||
        a.name.localeCompare(b.name),
    );
  const sum = (
    key:
      | "edits"
      | "png"
      | "jpeg"
      | "retries"
      | "opens"
      | "render"
      | "preview"
      | "failed",
  ) => rows.reduce((s, row) => s + row[key], 0);
  const occasions = Array.from(
    new Set(rows.map((t) => t.occasion)),
    (label) => ({
      label,
      value: rows
        .filter((t) => t.occasion === label)
        .reduce((n, t) => n + t.downloads, 0),
    }),
  ).sort((a, b) => b.value - a.value);
  return {
    rows,
    sum,
    occasions,
    downloads: sum("png") + sum("jpeg"),
  };
}
export function csv(r: Report) {
  const { rows, sum, downloads, occasions } = summarize(r);
  const cell = (v: string | number) =>
    '"' +
    String(v)
      .replace(/^[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  return [
    ["Period (UTC)", r.trend[0]?.day, r.trend.at(-1)?.day],
    ["Page views", "Editor opens", "Edit starts", "Downloads"],
    [r.views, sum("opens"), sum("edits"), downloads],
    [],
    ["Date", "Page views", "Downloads"],
    ...r.trend.map((d) => [d.day, d.views, d.downloads]),
    [],
    [
      "Template",
      "Occasion",
      "Opens",
      "Edit starts",
      "PNG",
      "JPEG",
      "Retries",
      "Render errors",
      "Preview errors",
      "Export errors",
    ],
    ...rows.map((t) => [
      t.name,
      t.occasion,
      t.opens,
      t.edits,
      t.png,
      t.jpeg,
      t.retries,
      t.render,
      t.preview,
      t.failed,
    ]),
    [],
    ["Breakdown", "Label", "Count"],
    ...occasions.map((d) => ["Occasion downloads", d.label, d.value]),
    ...r.stages.map((d) => ["Activity", d.label, d.value]),
  ]
    .map((row) => row.map((v) => cell(v ?? "")).join(","))
    .join("\r\n");
}
