import { test, expect } from "@playwright/test";

test("optional counts respect refusal and withdrawal and omit identifiers", async ({
  page,
  context,
}) => {
  const requests: unknown[] = [];
  await page.route("**/api/analytics", async (route) => {
    const r = route.request();
    requests.push([
      r.postDataJSON(),
      await r.headerValue("cookie"),
      await r.headerValue("referer"),
    ]);
    await route.fulfill({ json: null });
  });
  await page.addInitScript(() => {
    if (location.pathname === "/") sessionStorage.setItem("gk-visit", "legacy");
  });
  await page.goto("/");
  const allow = page.getByRole("button", { name: "Allow analytics" });
  if (process.env.NEXT_PUBLIC_GREETKIT_ANALYTICS !== "true") {
    await page.waitForLoadState("networkidle");
    if (!(await allow.count())) {
      expect(requests).toEqual([]);
      return;
    }
  }
  await expect(allow).toBeVisible();
  expect(
    await page.evaluate(() => sessionStorage.getItem("gk-visit")),
  ).toBeNull();
  await page.getByRole("button", { name: "No thanks" }).click();
  await page.goto("/templates");
  await page.waitForLoadState("networkidle");
  await expect(allow).toHaveCount(0);
  expect(requests).toEqual([]);
  await page.goto("/privacy");
  await allow.click();
  const origin = new URL(page.url()).origin;
  await context.addCookies([
    { name: "unrelated", value: "sensitive", url: origin },
  ]);
  await page.goto("/templates?q=secret");
  await expect.poll(() => requests.length).toBe(1);
  await page.goto("/editor/emerald-christmas");
  await page
    .getByRole("textbox", { name: "Business name", exact: true })
    .fill("private");
  await expect.poll(() => requests.length).toBe(3);
  expect(requests).toEqual(
    ["gallery", "editor", "edit"].map((kind) => [
      kind === "gallery" ? { kind } : { kind, design: "emerald-christmas" },
      null,
      origin + "/",
    ]),
  );
  expect(
    await page.evaluate(() => sessionStorage.getItem("gk-visit")),
  ).toBeNull();
  await page.goto("/privacy");
  await page.getByRole("button", { name: "Turn off" }).click();
  await page.goto("/templates");
  await page.waitForLoadState("networkidle");
  expect(requests).toHaveLength(3);
});
for (const [key, value] of [
  ["globalPrivacyControl", true],
  ["doNotTrack", "1"],
] as const) {
  test(key + " overrides a saved yes", async ({ page }) => {
    await page.addInitScript(
      ({ key, value }) => {
        localStorage.setItem("gk-analytics", "yes");
        Object.defineProperty(navigator, key, { value });
      },
      { key, value },
    );
    let count = 0;
    await page.route("**/api/analytics", (route) => {
      count++;
      return route.fulfill({ json: null });
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(count).toBe(0);
  });
}
