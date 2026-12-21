import { test, expect } from "@playwright/test";
test("admin data stays private without a session", async ({
  page,
  request,
}) => {
  const response = await request.get("/api/admin?days=7");
  expect([401, 503]).toContain(response.status());
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(await response.json()).toBeNull();
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: "Private analytics" }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(page.getByText("Checking access…")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Export CSV" })).toHaveCount(0);
});
test("rejects unrecognised analytics fields and cross-origin login submissions", async ({
  request,
  baseURL,
}) => {
  const res = await request.post("/api/analytics", {
    headers: { origin: baseURL! },
    data: {
      kind: "home",
      visit: "11111111-1111-4111-8111-111111111111",
      device: "Phone",
      source: "Google",
      message: "never store this",
    },
  });
  expect([400, 404]).toContain(res.status());
  expect(
    (
      await request.post("/api/admin", {
        headers: { origin: "https://example.org" },
        data: { logout: true },
      })
    ).status(),
  ).toBe(400);
});
