import { test, expect } from "@playwright/test";

// SITE-02F : en local et en Preview, aucun événement personnalisé n'est émis.
const ROUTES = ["/", "/conseil/", "/studio/", "/collectivites/", "/projets/", "/produits/", "/votre-idee/", "/mentions-legales/", "/politique-confidentialite/", "/accessibilite/", "/merci/"];

test.describe("SITE-02F SEO et analytique", () => {
  for (const route of ROUTES) {
    test(`${route} : Plausible existant et script de mesure chargés`, async ({ page }) => {
      await page.goto(route);
      await expect(page.locator('script[src="https://plausible.io/js/script.js"]')).toHaveCount(1);
      await expect(page.locator('script[src="/js/analytics.js"]')).toHaveCount(1);
      expect(await page.evaluate(() => typeof window.indxTrack)).toBe("function");
    });
  }

  test("robots.txt et sitemap servis, pages du sitemap indexables", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Sitemap: https://indxone.com/sitemap.xml");
    expect(robots).not.toMatch(/Disallow: \/\*\.html\?/);
    const xml = await (await request.get("/sitemap.xml")).text();
    const urls = [...xml.matchAll(/<loc>https:\/\/indxone\.com(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
    expect(urls).toHaveLength(10);
    for (const url of urls) {
      const html = await (await request.get(url)).text();
      expect(html).not.toMatch(/name="robots" content="[^"]*noindex/);
      expect(html).toContain(`<link rel="canonical" href="https://indxone.com${url}"`);
    }
  });

  test("hors production : aucun événement personnalisé, simulation sans conversion", async ({ page }) => {
    await page.addInitScript(() => {
      window.__plausibleCalls = [];
      window.plausible = (...args) => window.__plausibleCalls.push(args);
    });
    await page.route("https://plausible.io/**", (route) => route.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
    await page.route("**/api/submit-idee", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: false, simulated: true, message: "Mode Preview : demande validée, aucun envoi effectué." }) })
    );
    await page.goto("/conseil/");
    await page.locator('main a[href^="/votre-idee/"]').first().click();
    await expect(page).toHaveURL(/\/votre-idee\//);
    await page.getByRole("button", { name: "Continuer" }).click();
    await page.locator("#idea-goal").fill("Objectif");
    await page.getByRole("button", { name: "Continuer" }).click();
    await page.locator("#idea-name").fill("Test");
    await page.locator("#idea-email").fill("test@example.com");
    await page.locator("#idea-consent").check();
    await page.getByRole("button", { name: "Voir le récapitulatif" }).click();
    await page.waitForTimeout(3100);
    await page.getByRole("button", { name: "Envoyer ma demande" }).click();
    await expect(page.locator("#idea-form-status")).toContainText("aucun envoi effectué");
    expect(await page.evaluate(() => window.__plausibleCalls)).toEqual([]);
  });
});
