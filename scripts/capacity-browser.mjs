import { chromium } from "@playwright/test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";
import sharp from "sharp";

const origin = "https://greetkit.vercel.app";
const directory = "artifacts/capacity-2026-12-18";
const sessions = Number(
  process.argv.find((arg) => arg.startsWith("--sessions="))?.split("=")[1] ?? 1,
);
if (!process.argv.includes("--run") || ![1, 3, 5].includes(sessions)) {
  throw new Error(
    "Explicitly invoke --run --sessions=1|3|5. Target is restricted to GreetKit.",
  );
}
await mkdir(directory, { recursive: true });
const fixture = await readFile("public/thumbnails/white-christmas.webp");
const browser = await chromium.launch({ channel: "chrome" });
const epoch = performance.now();
let firstReady = 0;
let allReady;
const gate = new Promise((resolve) => {
  allReady = resolve;
});

async function visitor(index) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(45000);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  const network = new Map();
  cdp.on("Network.requestWillBeSent", (event) => {
    if (event.request.url.startsWith(origin)) {
      network.set(event.requestId, {
        path: event.request.url.slice(origin.length),
        encodedBytes: 0,
      });
    }
  });
  let encodedBytes = 0;
  cdp.on("Network.loadingFinished", (event) => {
    const request = network.get(event.requestId);
    if (request) {
      request.encodedBytes = event.encodedDataLength;
      encodedBytes += event.encodedDataLength;
    }
  });
  const errors = [];
  const resources = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.url().startsWith(origin)) {
      resources.push({
        path: response.url().slice(origin.length),
        status: response.status(),
        type: response.request().resourceType(),
      });
    }
  });
  const milestones = {};
  const started = performance.now();
  try {
    await page.goto(origin, { waitUntil: "networkidle" });
    milestones.homeMs = performance.now() - started;
    await page
      .getByRole("link", { name: "Create a greeting card", exact: true })
      .click();
    await page.locator(".template-card:visible").first().waitFor();
    await page.getByRole("button", { name: /^Christmas/ }).click();
    await page
      .getByRole("link", { name: "Customize Emerald Christmas", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Export", exact: true })
      .waitFor({ state: "visible" });
    await page.waitForFunction(
      () =>
        !document.querySelector(".editor-header button:last-child")?.disabled,
    );
    milestones.editorReadyMs = performance.now() - started;
    await page
      .getByRole("textbox", { name: "Business name", exact: true })
      .fill(`Capacity visitor ${index}`);
    await page
      .getByRole("textbox", { name: "Greeting message", exact: true })
      .fill("Warm wishes from our team.");
    await page.getByRole("tab", { name: "Logo", exact: true }).click();
    await page.getByLabel("Upload business logo").setInputFiles({
      name: "logo.webp",
      mimeType: "image/webp",
      buffer: fixture,
    });
    await page
      .getByRole("button", { name: "Remove logo", exact: true })
      .waitFor();
    firstReady++;
    if (firstReady === sessions) allReady();
    // All independent editors must be ready before preview/export starts.
    await Promise.race([
      gate,
      new Promise((_, reject) => {
        const timer = setTimeout(
          () => reject(new Error("Editor readiness barrier timed out")),
          60000,
        );
        timer.unref();
      }),
    ]);
    milestones.concurrentEditingStartedMs = performance.now() - epoch;
    await page.getByRole("button", { name: "Preview", exact: true }).click();
    await page.getByRole("img", { name: "Full-resolution preview" }).waitFor();
    await page
      .getByRole("button", { name: "Close preview", exact: true })
      .click();
    const formats = [];
    for (const format of ["png", "jpeg"]) {
      await page.getByRole("button", { name: "Export", exact: true }).click();
      await page.getByLabel("Image format").selectOption(format);
      const before = performance.now();
      const pending = page.waitForEvent("download");
      await page
        .getByRole("button", {
          name: `Download ${format.toUpperCase()}`,
          exact: true,
        })
        .click();
      const download = await pending;
      const file = `${directory}/browser-${sessions}-${index}-${format}.${format === "jpeg" ? "jpg" : "png"}`;
      await download.saveAs(file);
      const metadata = await sharp(file).metadata();
      if (
        metadata.width !== 1080 ||
        metadata.height !== 1080 ||
        metadata.format !== format
      )
        throw new Error(`Invalid ${format} export`);
      formats.push({
        format,
        downloadMs: performance.now() - before,
        bytes: (await readFile(file)).length,
      });
      await page
        .getByRole("button", { name: "Dismiss download confirmation" })
        .click();
    }
    await page.getByRole("tab", { name: "Content", exact: true }).click();
    const name = await page
      .getByRole("textbox", { name: "Business name", exact: true })
      .inputValue();
    if (name !== `Capacity visitor ${index}`)
      throw new Error("Visitor state changed");
    const failures = resources.filter((resource) => resource.status >= 400);
    if (errors.length || failures.length)
      throw new Error(JSON.stringify({ errors, failures }));
    return {
      index,
      ok: true,
      elapsedMs: performance.now() - started,
      milestones,
      encodedBytes,
      requests: resources.length,
      networkRequests: [...network.values()].filter(
        (request) => request.encodedBytes > 0,
      ).length,
      network: [...network.values()],
      resources,
      formats,
    };
  } catch (error) {
    return {
      index,
      ok: false,
      elapsedMs: performance.now() - started,
      encodedBytes,
      requests: resources.length,
      resources,
      error: String(error),
    };
  } finally {
    await context.close();
  }
}

let results;
try {
  results = await Promise.all(
    Array.from({ length: sessions }, (_, index) => visitor(index + 1)),
  );
} finally {
  await browser.close();
}
const report = {
  at: new Date().toISOString(),
  origin,
  sessions,
  elapsedMs: performance.now() - epoch,
  results,
};
await writeFile(
  `${directory}/browser-${sessions}.json`,
  JSON.stringify(report, null, 2),
);
console.log(
  JSON.stringify(
    {
      sessions,
      ok: results.every((result) => result.ok),
      elapsedMs: report.elapsedMs,
      visitors: results.map((result) => {
        const visitor = { ...result };
        delete visitor.resources;
        delete visitor.network;
        return visitor;
      }),
    },
    null,
    2,
  ),
);
if (results.some((result) => !result.ok)) process.exitCode = 1;
