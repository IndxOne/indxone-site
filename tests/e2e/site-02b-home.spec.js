import { test, expect } from "@playwright/test";

// SITE-02B : accueil Conseil / Studio. Aucun envoi de formulaire.
const lum = (rgb) => {
  const [r, g, b] = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const parse = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number);

test.describe("SITE-02B home", () => {
  test("hero title, visual and no price / TJM / availability", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText("Des projets maîtrisés. Des solutions utiles.");
    await expect(page.locator(".h2b-visual img")).toBeVisible();
    const text = await page.locator("body").innerText();
    for (const t of ["580", "TJM", "Immédiat", "Disponible", "€", "Disponibilité"]) expect(text, t).not.toContain(t);
  });

  test("Studio names entreprises, collectivités, particuliers", async ({ page }) => {
    await page.goto("/");
    const rows = page.locator("#studio .h2b-rows");
    for (const t of ["Entreprises", "Collectivités", "Particuliers"]) await expect(rows).toContainText(t);
    await expect(rows.locator('a[href="/collectivites/"]')).toBeVisible();
  });

  test("nav: 5 entries, CTA, URLs preserved", async ({ page, request }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const links = page.locator(".nav-links > li:not(.nav-mobile-cta) a");
    await expect(links).toHaveText(["Conseil", "Studio", "Réalisations", "Produits", "À propos"]);
    await expect(page.locator(".nav-cta")).toHaveAttribute("href", "/votre-idee/");
    for (const r of ["/collectivites/", "/projets/", "/produits/", "/votre-idee/", "/accessibilite/", "/mentions-legales/", "/politique-confidentialite/"]) {
      expect((await request.get(r)).status(), r).toBe(200);
    }
  });

  test("doors keep the form contract (?type= enums)", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page.locator("#votre-projet .h2b-doors a").evaluateAll((a) => a.map((x) => x.getAttribute("href")));
    expect(hrefs).toHaveLength(4);
    const allowed = ["pilotage", "besoin", "solution", "processus", "mariage", "site", "application", "activite", "idee_floue"];
    for (const h of hrefs) expect(allowed).toContain(new URL(h, "http://x").searchParams.get("type"));
  });

  test("primary CTA contrast >= 4.5 (ink on terracotta, never white)", async ({ page }) => {
    await page.goto("/");
    const btn = page.locator(".h2b-btn-primary").first();
    const [fg, bg] = await btn.evaluate((n) => { const c = getComputedStyle(n); return [c.color, c.backgroundColor]; });
    expect(ratio(parse(fg), parse(bg))).toBeGreaterThanOrEqual(4.5);
  });

  test("no Google Fonts, fonts self-hosted", async ({ page }) => {
    const external = [];
    page.on("request", (r) => { if (/googleapis|gstatic/.test(r.url())) external.push(r.url()); });
    await page.goto("/");
    expect(external).toEqual([]);
  });

  for (const width of [320, 390, 440, 768, 1024, 1280]) {
    test(`no horizontal overflow at ${width}px, targets >= 44px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      const small = await page.locator(".h2b-btn, .h2b-link, .h2b-doors a, .h2b-refs li > a").evaluateAll((els) =>
        els.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.textContent.trim()));
      expect(small).toEqual([]);
    });
  }

  test("mobile menu: focus moves in, Escape closes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const toggle = page.locator(".mobile-menu-toggle");
    await toggle.click();
    await expect(page.locator("#mobile-menu a:focus")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});
