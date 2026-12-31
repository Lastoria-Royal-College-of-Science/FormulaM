import { expect, test } from "@playwright/test";

import { waitForAppReady } from "./helpers";

test("keeps the toolbar visible and tracks available work areas", async ({ page }) => {
  await waitForAppReady(page);
  const brand = page.getByRole("link", { name: "FormulaM", exact: true });
  const nav = page.getByRole("navigation", { name: "Work areas" });
  const tools = page.getByRole("navigation", { name: "Page controls" });
  const results = nav.getByRole("link", { name: "Results" });
  const search = nav.getByText("Search");
  await expect(brand).toBeInViewport();
  await expect(results).toBeDisabled();
  await search.click();
  await expect(search).toHaveAttribute("aria-current", "location");
  await nav.getByText("Spectrum").hover();
  await expect(search).toHaveAttribute("aria-current", "location");
  await page.getByRole("button", { name: "Find candidate formulae" }).click();
  await results.click();
  await expect(results).toHaveAttribute("aria-current", "location");
  await expect(brand).toBeInViewport();
  await expect(tools).toBeInViewport();
  await nav.getByText("Spectrum").click();
  await expect(nav.getByText("Spectrum")).toHaveAttribute("aria-current", "location");
  await brand.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.setViewportSize({ width: 1280, height: 4000 });
  await expect(nav.getByText("Spectrum")).toHaveAttribute("aria-current", "location");
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(nav).toBeHidden();
  await expect(brand).toBeInViewport({ ratio: 1 });
  await expect(tools).toBeInViewport({ ratio: 1 });
});

for (const width of [1280, 390, 320]) {
  test(`keeps glass islands outside the content edges at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await page.emulateMedia({ colorScheme: width === 390 ? "light" : "dark" });
    await waitForAppReady(page);
    await page.evaluate(() =>
      window.scrollTo(0, document.getElementById("spectrum")!.offsetTop + 8),
    );
    const frame = page.locator(".topbar-frame");
    const geometry = await frame.evaluate((header) => {
      const brand = header.querySelector(".topbar-brand")!.getBoundingClientRect();
      const logo = header.querySelector("img")!;
      const tools = header.querySelector(".topbar-actions")!.getBoundingClientRect();
      const card = document.getElementById("spectrum")!.getBoundingClientRect();
      return {
        left: card.left - brand.left,
        right: tools.right - card.right,
        inset:
          logo.getBoundingClientRect().left -
          brand.left +
          parseFloat(getComputedStyle(logo).paddingLeft),
        filters: Array.from(
          header.children,
          (island) => getComputedStyle(island, "::before").backdropFilter,
        ),
      };
    });
    const overhang = width >= 768 ? 8 : 4;
    expect(geometry.left).toBe(overhang);
    expect(geometry.right).toBe(overhang);
    expect(geometry.inset).toBe(width === 320 ? 12 : width === 390 ? 18 : 20);
    for (const filter of geometry.filters) expect(filter).toContain("blur(18px)");
    await expect(frame.getByRole("link", { name: "FormulaM", exact: true })).toBeInViewport();
  });
}

test("cycles theme preferences, persists them and synchronizes open tabs", async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  await Promise.all(
    [page, other].map(async (tab) => {
      await tab.emulateMedia({ colorScheme: "light" });
      await waitForAppReady(tab);
    }),
  );
  const toggle = page.getByRole("navigation", { name: "Page controls" }).getByRole("button");
  await toggle.click();
  await expect(other.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(other.locator(".hero-logo")).toHaveAttribute("src", "/logo-dark.svg");
  await page.reload();
  await expect(toggle).toHaveAccessibleName(/current: dark/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await toggle.click();
  await expect(other.locator("html")).toHaveAttribute("data-theme", "light");
  await other.emulateMedia({ colorScheme: "dark" });
  await expect(other.locator("html")).toHaveAttribute("data-theme", "light");
  await toggle.click();
  await expect(other.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("system");
  await other.emulateMedia({ colorScheme: "light" });
  await expect(other.locator("html")).toHaveAttribute("data-theme", "light");
});
