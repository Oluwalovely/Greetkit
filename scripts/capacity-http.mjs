import { readFile, writeFile } from "node:fs/promises";
import { performance, monitorEventLoopDelay } from "node:perf_hooks";
import { setTimeout as sleep } from "node:timers/promises";

// Deliberately bounded owner-authorized production test; never searches for a
// breaking point, randomizes URLs, bypasses a firewall, or changes server data.
const origin = "https://greetkit.vercel.app";
const directory = "artifacts/capacity-2026-12-18";
const stages = [1, 5, 10, 20, 40];
const seconds = 30;
const caps = {
  requests: 2500,
  decodedBytes: 250 * 1024 * 1024,
  inFlight: 50,
  timeoutMs: 8000,
};
if (!process.argv.includes("--run"))
  throw new Error(
    "Requires explicit --run; fixed production target and bounded stages.",
  );
const baseline = JSON.parse(
  await readFile(`${directory}/browser-1.json`, "utf8"),
);
if (!baseline.results[0]?.ok)
  throw new Error("A successful single-browser baseline is required first.");
const resources = [
  ...new Set(
    baseline.results[0].resources
      .filter((item) => item.status === 200)
      .map((item) => item.path),
  ),
];
const extra = [
  ...resources
    .filter(
      (url) => url.startsWith("/_next/static/") && /\.js(?:\?|$)/.test(url),
    )
    .slice(0, 2),
  ...resources
    .filter(
      (url) => url.startsWith("/_next/static/") && /\.css(?:\?|$)/.test(url),
    )
    .slice(0, 1),
  ...resources.filter((url) => url.startsWith("/_next/image?")).slice(0, 1),
];
if (extra.length < 4)
  throw new Error(
    "Baseline did not capture the expected JS, CSS and optimized image.",
  );
const targets = [
  "/",
  "/templates",
  "/templates?category=christmas",
  "/editor/emerald-christmas",
  "/editor/midnight-2027",
  "/brand/greetkit-logo.svg",
  "/backgrounds/emerald-christmas.webp",
  ...extra,
];
for (const target of targets)
  if (new URL(target, origin).origin !== origin)
    throw new Error("Cross-origin target rejected");
const rows = [];
const results = [];
const pending = new Set();
let decodedBytes = 0,
  startedRequests = 0,
  stopReason = null;
const histogram = monitorEventLoopDelay({ resolution: 20 });
const percentile = (values, q) =>
  values.length
    ? [...values].sort((a, b) => a - b)[Math.ceil(q * values.length) - 1]
    : null;
const summary = (entries) => ({
  requests: entries.length,
  failed: entries.filter((row) => row.status !== 200).length,
  p50Ms: percentile(
    entries.map((row) => row.elapsedMs),
    0.5,
  ),
  p95Ms: percentile(
    entries.map((row) => row.elapsedMs),
    0.95,
  ),
  p99Ms: percentile(
    entries.map((row) => row.elapsedMs),
    0.99,
  ),
  ttfbP95Ms: percentile(
    entries.filter((row) => row.ttfbMs !== null).map((row) => row.ttfbMs),
    0.95,
  ),
  statuses: entries.reduce((map, row) => {
    map[row.status] = (map[row.status] ?? 0) + 1;
    return map;
  }, {}),
  caches: entries.reduce((map, row) => {
    map[row.cache ?? "none"] = (map[row.cache ?? "none"] ?? 0) + 1;
    return map;
  }, {}),
});

async function request(target, rate) {
  const before = performance.now();
  let status = "network_error",
    cache = null,
    ttfbMs = null,
    bytes = 0,
    error;
  try {
    const response = await fetch(new URL(target, origin), {
      redirect: "manual",
      signal: AbortSignal.timeout(caps.timeoutMs),
      headers: {
        "user-agent": "GreetKit-owner-capacity-test/1.0",
        accept: "*/*",
      },
    });
    ttfbMs = performance.now() - before;
    status = response.status;
    cache = response.headers.get("x-vercel-cache");
    bytes = (await response.arrayBuffer()).byteLength;
    decodedBytes += bytes;
    if ([402, 403, 429].includes(status))
      stopReason ??= `Received HTTP ${status}; stopped without retries or bypass`;
  } catch (cause) {
    error = String(cause);
  }
  const row = {
    rate,
    target,
    status,
    cache,
    ttfbMs,
    elapsedMs: performance.now() - before,
    decodedBytes: bytes,
    ...(error ? { error } : {}),
  };
  rows.push(row);
  const recent = rows.slice(-50);
  if (
    recent.length >= 20 &&
    recent.filter((entry) => entry.status !== 200).length / recent.length > 0.05
  )
    stopReason ??= "More than 5% failures in the latest request window";
  if (
    recent.length >= 50 &&
    percentile(
      recent.map((entry) => entry.elapsedMs),
      0.95,
    ) > 3000
  )
    stopReason ??= "Recent p95 full-response latency exceeded 3 seconds";
}

const at = new Date().toISOString();
for (const rate of stages) {
  if (stopReason) break;
  histogram.reset();
  histogram.enable();
  const before = performance.now();
  const rowStart = rows.length;
  let droppedSlots = 0,
    peakInFlight = 0;
  const lags = [];
  console.log(`Starting stage: ${rate} requests/s for ${seconds}s`);
  for (let slot = 0; slot < rate * seconds; slot++) {
    if (stopReason) break;
    if (startedRequests >= caps.requests || decodedBytes >= caps.decodedBytes) {
      stopReason = "Request/data budget reached";
      break;
    }
    const due = before + (slot * 1000) / rate;
    const remaining = due - performance.now();
    if (remaining > 0) await sleep(remaining);
    const lag = performance.now() - due;
    lags.push(lag);
    if (lag > 500 || pending.size >= caps.inFlight) {
      droppedSlots++;
      continue;
    }
    const target = targets[startedRequests % targets.length];
    startedRequests++;
    const running = request(target, rate);
    pending.add(running);
    peakInFlight = Math.max(peakInFlight, pending.size);
    running.finally(() => pending.delete(running));
  }
  await Promise.all(pending);
  const elapsedMs = performance.now() - before;
  histogram.disable();
  const result = {
    targetRps: rate,
    plannedRequests: rate * seconds,
    elapsedMs,
    achievedRps: (rows.length - rowStart) / (elapsedMs / 1000),
    peakInFlight,
    droppedSlots,
    schedulingLagP95Ms: percentile(lags, 0.95),
    generatorEventLoopP95Ms: histogram.percentile(95) / 1e6,
    ...summary(rows.slice(rowStart)),
  };
  results.push(result);
  console.log(JSON.stringify(result));
  await writeFile(
    `${directory}/http.json`,
    JSON.stringify(
      {
        at,
        origin,
        caps,
        secondsPerStage: seconds,
        targets,
        decodedBytes,
        stopReason,
        results,
        rows,
      },
      null,
      2,
    ),
  );
  if (!stopReason && rate !== stages.at(-1)) await sleep(10000);
}
const byTarget = targets.map((target) => ({
  target,
  ...summary(rows.filter((row) => row.target === target)),
}));
const report = {
  at,
  origin,
  caps,
  secondsPerStage: seconds,
  targets,
  decodedBytes,
  stopReason,
  results,
  byTarget,
  aggregate: summary(rows),
  rows,
};
await writeFile(`${directory}/http.json`, JSON.stringify(report, null, 2));
console.log(
  JSON.stringify(
    {
      completedStages: results.length,
      stopReason,
      decodedMiB: decodedBytes / 1024 ** 2,
      aggregate: report.aggregate,
    },
    null,
    2,
  ),
);
if (stopReason || rows.some((row) => row.status !== 200)) process.exitCode = 1;
