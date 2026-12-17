import { test, expect } from "@playwright/test";

test("downloads close the export dialog and offer confirmation, retry and open image", async ({
  page,
}, info) => {
  await page.goto("/editor/emerald-christmas");
  const exportButton = page.getByRole("button", {
    name: "Export",
    exact: true,
  });
  await expect(exportButton).toBeEnabled();
  const message = page.getByRole("textbox", {
    name: "Greeting message",
    exact: true,
  });
  await message.fill("Thank you from our team.");
  const notice = page.getByRole("region", { name: "Download confirmation" });
  for (const format of ["png", "jpeg"] as const) {
    await exportButton.click();
    const dialog = page.getByRole("dialog", {
      name: "Ready to make an impression?",
    });
    await expect(dialog).toBeVisible();
    await page.getByLabel("Image format").selectOption(format);
    const pending = page.waitForEvent("download");
    const button = page.getByRole("button", {
      name: `Download ${format.toUpperCase()}`,
      exact: true,
    });
    if (info.project.name === "desktop") await button.click();
    else await button.tap();
    const download = await pending;
    await download.saveAs(info.outputPath(download.suggestedFilename()));
    expect(await download.failure()).toBeNull();
    await expect(dialog).not.toBeVisible();
    await expect(notice).toContainText(
      `Your ${format.toUpperCase()} card is ready`,
    );
    await expect(notice).toBeInViewport();
    const again = notice.getByRole("link", { name: "Download again" });
    await expect(again).toHaveAttribute(
      "download",
      download.suggestedFilename(),
    );
    const retryPending = page.waitForEvent("download");
    await again.click();
    const retry = await retryPending;
    await retry.saveAs(info.outputPath(`retry-${retry.suggestedFilename()}`));
    expect(await retry.failure()).toBeNull();
    const popupPending = page.waitForEvent("popup");
    await notice.getByRole("link", { name: "Open image" }).click();
    const imagePage = await popupPending;
    await expect.poll(() => imagePage.url()).toMatch(/^blob:/);
    await expect
      .poll(() =>
        imagePage
          .locator("img")
          .evaluate((image: HTMLImageElement) => [
            image.naturalWidth,
            image.naturalHeight,
          ]),
      )
      .toEqual([1080, 1080]);
    await imagePage.close();
    await expect(message).toHaveValue("Thank you from our team.");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({ path: info.outputPath(`download-${format}.png`) });
    await notice
      .getByRole("button", { name: "Dismiss download confirmation" })
      .click();
    await expect(notice).toHaveCount(0);
  }
});
