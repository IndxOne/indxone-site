import { test, expect } from "@playwright/test";

const rgb = (s) => s.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
const lum = ([r, g, b]) => {
  const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => {
  const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

for (const [width, touch] of [[320, true], [390, true], [440, true], [1280, false]]) {
  test.describe(`/projets/ recette SITE-02A @${width}`, () => {
    test.use({ viewport: { width, height: 800 }, hasTouch: touch });

    test("h3 de carte sombre : contraste AA", async ({ page }) => {
      await page.goto("/projets/");
      const h3 = page.locator(".project-card-featured h3");
      const [fg, bg] = await h3.evaluate((e) => [getComputedStyle(e).color, getComputedStyle(e.closest("article")).backgroundColor]);
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
    });

    test("action « Découvrir Carnet » lisible au repos, cible ≥ 44 px, focus clavier", async ({ page }) => {
      await page.goto("/projets/");
      const a = page.getByRole("link", { name: /Découvrir Carnet/ });
      const [fg, bg, h] = await a.evaluate((e) => {
        const s = getComputedStyle(e);
        return [s.color, getComputedStyle(e.closest("article")).backgroundColor, e.getBoundingClientRect().height];
      });
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
      expect(h).toBeGreaterThanOrEqual(44);
      await a.focus();
      await expect(a).toBeFocused();
    });

    test("repères du hero : 2 colonnes pour 2 statistiques, sans débordement", async ({ page }) => {
      await page.goto("/projets/");
      const g = page.locator(".projets-hero .hero-stats-compact");
      const cols = await g.evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length);
      expect(cols).toBe(await g.locator("> *").count());
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  });
}
