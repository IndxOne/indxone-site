import { test, expect } from "@playwright/test";

// SITE-02C : page /conseil/. Aucune soumission de formulaire.
const TYPES = ["pilotage", "besoin", "solution", "processus", "mariage", "site", "application", "activite", "idee_floue"];
const OFFRES = ["autre", "cadrage_si", "diagnostic_si", "collectivites"];
const WIDTHS = [320, 375, 390, 768, 1280, 1440];

test.describe("/conseil/ contenu et contrats", () => {
  test("un seul h1, hiérarchie sans saut, langue et métadonnées", async ({ page, request }) => {
    await page.goto("/conseil/");
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
    await expect(page.locator("h1")).toHaveCount(1);
    const levels = await page.locator("h1, h2, h3, h4").evaluateAll((h) => h.map((e) => +e.tagName[1]));
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1], `saut de titre en position ${i}`).toBeLessThanOrEqual(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://indxone.com/conseil/");
    const title = await page.title();
    const desc = await page.locator('meta[name="description"]').getAttribute("content");
    expect(title).toBeTruthy();
    expect(desc).toBeTruthy();
    for (const other of ["/", "/projets/", "/produits/", "/collectivites/", "/votre-idee/"]) {
      const html = await (await request.get(other)).text();
      expect(html, `titre unique vs ${other}`).not.toContain(`<title>${title}</title>`);
      expect(html, `description unique vs ${other}`).not.toContain(`content="${desc}"`);
    }
  });

  test("quatre axes : cadrage/AMOA, pilotage, transformation/Modern Workplace, conseil SI PME", async ({ page }) => {
    await page.goto("/conseil/");
    const labels = await page.locator("#axes .h2b-card .h2b-label").allTextContents();
    expect(labels).toEqual(["Cadrage et AMOA", "Pilotage de projets SI", "Transformation digitale et Modern Workplace", "Conseil SI PME"]);
    for (const card of await page.locator("#axes .h2b-card").all()) {
      await expect(card.locator(".conseil-need")).toBeVisible();
      await expect(card.locator(".conseil-result")).toBeVisible();
    }
  });

  test("aucun tarif, TJM, engagement de disponibilité ni promesse Diagnostic SI", async ({ page }) => {
    await page.goto("/conseil/");
    const text = await page.locator("body").innerText();
    for (const t of ["€", "TJM", "580", "Disponible", "Disponibilité", "Immédiat", "Diagnostic", "24h", "garanti"]) expect(text, t).not.toContain(t);
    expect(await page.locator('a[href*="diagnostic_si"]').count()).toBe(0);
  });

  test("CTA : un principal (contrat cadrage_si), au plus un secondaire", async ({ page }) => {
    await page.goto("/conseil/");
    const primaries = await page.locator(".h2b-btn-primary").evaluateAll((a) => a.map((x) => x.getAttribute("href")));
    expect(primaries.length).toBeGreaterThanOrEqual(1);
    for (const href of primaries) expect(href).toBe("/votre-idee/?type=pilotage&offre=cadrage_si");
    expect(await page.locator(".h2b-btn-ghost").count()).toBeLessThanOrEqual(1);
    for (const href of await page.locator('a[href^="/votre-idee/"]').evaluateAll((a) => a.map((x) => x.getAttribute("href")))) {
      const q = new URL(href, "https://indxone.com").searchParams;
      if (q.get("type")) expect(TYPES).toContain(q.get("type"));
      if (q.get("offre")) expect(OFFRES).toContain(q.get("offre"));
    }
  });

  test("preuves : nature indiquée, expérience salariée distincte des réalisations INDXONE", async ({ page }) => {
    await page.goto("/conseil/");
    const items = page.locator("#preuves .h2b-refs li");
    expect(await items.count()).toBeGreaterThanOrEqual(2);
    for (const li of await items.all()) await expect(li.locator(".h2b-badge")).toHaveCount(1);
    await expect(items.filter({ hasText: "Expérience salariée" })).toContainText("hors IndxOne");
    await expect(items.filter({ hasText: "Produit actif" })).toContainText("IndxOne Hub");
    for (const img of await page.locator("#preuves img").all()) expect((await img.getAttribute("alt")) || "").not.toBe("");
  });

  test("navigation : Conseil mène à /conseil/ (aria-current) et /#conseil reste sur l'accueil", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/conseil/");
    const link = page.locator('.nav-links a[href="/conseil/"]');
    await expect(link).toHaveText("Conseil");
    await expect(link).toHaveAttribute("aria-current", "page");
    await page.goto("/");
    await expect(page.locator("#conseil")).toBeVisible();
  });

  test("clavier : le CTA principal reçoit un focus visible", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/conseil/");
    const cta = page.locator(".conseil-hero .h2b-btn-primary");
    await cta.focus();
    const outline = await cta.evaluate((e) => getComputedStyle(e).outlineStyle + "|" + getComputedStyle(e).outlineWidth);
    expect(outline).not.toMatch(/^none/);
  });
});

for (const width of WIDTHS) {
  test.describe(`/conseil/ ${width}px`, () => {
    test.use({ viewport: { width, height: 844 } });

    test("aucun débordement horizontal (overflow-x neutralisé)", async ({ page }) => {
      await page.goto("/conseil/");
      await page.addStyleTag({ content: "html, body { overflow-x: visible !important; }" });
      const m = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        inner: window.innerWidth,
        outside: [...document.querySelectorAll("main *")]
          .filter((e) => e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().right > window.innerWidth + 1)
          .map((e) => e.tagName + "." + e.className)
          .slice(0, 5),
      }));
      expect(m.scroll).toBeLessThanOrEqual(m.inner);
      expect(m.outside).toEqual([]);
    });

    test("styles propres à la page présents dans le CSS publié (purge) et grille des preuves", async ({ page }) => {
      await page.goto("/conseil/");
      const cols = await page.locator(".conseil-refs").evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length);
      expect(cols).toBe(width > 720 ? 2 : 1);
      expect(await page.locator(".conseil-result").first().evaluate((e) => getComputedStyle(e).borderTopWidth)).toBe("1px");
    });

    test("cibles tactiles de 44 px et sections alignées sur la grille", async ({ page }) => {
      await page.goto("/conseil/");
      for (const el of await page.locator("main a").all()) {
        const box = await el.boundingBox();
        expect(box.height, await el.innerText()).toBeGreaterThanOrEqual(43.5);
      }
      const lefts = await page.locator("#axes .h2b-wrap, #methode .h2b-wrap, #preuves .h2b-wrap, #contact-conseil .h2b-wrap").evaluateAll((n) => n.map((e) => Math.round(e.getBoundingClientRect().left)));
      expect(new Set(lefts).size).toBe(1);
    });
  });
}
