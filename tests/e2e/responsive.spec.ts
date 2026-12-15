import { test, expect } from "@playwright/test";

test("responsive layouts fit narrow phones, tablets and small desktops", async ({
  page,
}) => {
  for (const width of [320, 768, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/", "/templates", "/editor/white-christmas"]) {
      await page.goto(route);
      if (route.startsWith("/editor")) {
        await expect(
          page.getByRole("button", { name: "Export", exact: true }),
        ).toBeEnabled();
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        `${route} at ${width}px`,
      ).toBeLessThanOrEqual(width);
    }
  }
});
