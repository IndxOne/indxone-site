import { test, expect } from "@playwright/test";

// SITE-02D : page /studio/ et rattachement de /collectivites/. Aucune soumission de formulaire.
const WIDTHS = [320, 375, 390, 768, 1280, 1440];

test.describe("/studio/ contenu et contrats", () => {
  test("un seul h1, hiérarchie sans saut, langue, métadonnées uniques", async ({ page, request }) => {
    await page.goto("/studio/");
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
    await expect(page.locator("h1")).toHaveCount(1);
    const levels = await page.locator("h1, h2, h3, h4").evaluateAll((h) => h.map((e) => +e.tagName[1]));
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1], `saut de titre ${i}`).toBeLessThanOrEqual(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://indxone.com/studio/");
    const title = await page.title();
    const desc = await page.locator('meta[name="description"]').getAttribute("content");
    for (const other of ["/", "/conseil/", "/projets/", "/produits/", "/collectivites/", "/votre-idee/"]) {
      const html = await (await request.get(other)).text();
      expect(html, `titre unique vs ${other}`).not.toContain(`<title>${title}</title>`);
      expect(html, `description unique vs ${other}`).not.toContain(`content="${desc}"`);
    }
  });

  test("trois publics distincts, avec visuel et nature indiquée", async ({ page }) => {
    await page.goto("/studio/");
    const items = page.locator("#publics .h2b-refs > li");
    await expect(items).toHaveCount(3);
    await expect(items.locator(".h2b-badge")).toHaveText(["Entreprises", "Collectivités", "Particuliers"]);
    for (const li of await items.all()) await expect(li.locator(".h2b-vis")).toBeVisible();
    for (const img of await page.locator("#publics img").all()) expect((await img.getAttribute("alt")) || "").not.toBe("");
    await expect(page.locator("#entreprises")).toContainText("outils métiers");
    await expect(page.locator("#entreprises")).toContainText("automatiser");
    await expect(page.locator("#particuliers")).toContainText("Sites et solutions numériques pour vos projets personnels");
  });

  test("particuliers : aucune démonstration inventée", async ({ page }) => {
    await page.goto("/studio/");
    const li = page.locator("#particuliers");
    await expect(li.locator("a")).toHaveCount(0);
    await expect(li).not.toContainText(/démo|exemple/i);
  });

  test("collectivités : renvoi vers l'offre existante, sans prix ni nouvelle promesse", async ({ page }) => {
    await page.goto("/studio/");
    await expect(page.locator('#collectivites a[href="/collectivites/"]')).toBeVisible();
    const text = await page.locator("body").innerText();
    for (const t of ["€", "TJM", "580", "Disponible", "Disponibilité", "Immédiat", "Diagnostic", "garanti", "24h"]) expect(text, t).not.toContain(t);
  });

  test("CTA principal /votre-idee/?type=solution, au plus un secondaire, aucun type 02E", async ({ page }) => {
    await page.goto("/studio/");
    const primaries = await page.locator(".h2b-btn-primary").evaluateAll((a) => a.map((x) => x.getAttribute("href")));
    expect(primaries.length).toBeGreaterThanOrEqual(1);
    for (const href of primaries) expect(href).toBe("/votre-idee/?type=solution");
    expect(await page.locator(".h2b-btn-ghost").count()).toBeLessThanOrEqual(1);
    const types = await page.locator('a[href^="/votre-idee/"]').evaluateAll((a) => a.map((x) => new URL(x.href).searchParams.get("type")));
    for (const t of types) expect(["solution", null]).toContain(t);
  });

  test("navigation : Studio mène à /studio/ (aria-current) et /#studio reste sur l'accueil", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/studio/");
    const link = page.locator('.nav-links a[href="/studio/"]');
    await expect(link).toHaveText("Studio");
    await expect(link).toHaveAttribute("aria-current", "page");
    await page.goto("/");
    await expect(page.locator("#studio")).toBeVisible();
  });

  test("cohérence avec Conseil : mêmes jetons de section, hero et CTA", async ({ page }) => {
    const style = async (url, sel) => {
      await page.goto(url);
      return page.locator(sel).first().evaluate((e) => {
        const c = getComputedStyle(e);
        return [c.backgroundColor, c.paddingTop, c.paddingLeft, c.fontFamily, c.fontSize];
      });
    };
    for (const sel of [".h2b-hero h1", ".h2b-hero", ".h2b-section", ".h2b-btn-primary"]) {
      expect(await style("/studio/", sel), sel).toEqual(await style("/conseil/", sel));
    }
  });

  test("clavier : le CTA principal reçoit un focus visible", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/studio/");
    const cta = page.locator(".studio-hero .h2b-btn-primary");
    await cta.focus();
    expect(await cta.evaluate((e) => getComputedStyle(e).outlineStyle)).not.toBe("none");
  });
});

test.describe("/collectivites/ rattachement et non-régression", () => {
  test("fil d'Ariane Studio > Collectivités, contenu, prix et URL conservés", async ({ page }) => {
    await page.goto("/collectivites/");
    const crumbs = page.locator('nav[aria-label="Fil d\'Ariane"]');
    await expect(crumbs.locator("a")).toHaveAttribute("href", "/studio/");
    await expect(crumbs.locator('[aria-current="page"]')).toHaveText("Collectivités");
    await expect(page.locator("h1")).toContainText("Le site officiel de votre commune");
    const text = await page.locator("body").innerText();
    expect(text).toMatch(/1\s?490/);
    expect(text).toMatch(/3\s?490/);
    await expect(page.locator('a[href="https://mairies.indxone.com/mons-en-laonnois"]')).toBeVisible();
    await expect(page.locator('a.btn-primary[href="/votre-idee/?type=collectivite"]').first()).toBeVisible();
  });

  test("fil d'Ariane sans débordement ni cible trop petite", async ({ page }) => {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/collectivites/");
      const a = await page.locator(".breadcrumb a").boundingBox();
      expect(a.height).toBeGreaterThanOrEqual(43.5);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
  });
});

for (const width of WIDTHS) {
  test.describe(`/studio/ ${width}px`, () => {
    test.use({ viewport: { width, height: 844 } });

    test("aucun débordement horizontal (overflow-x neutralisé)", async ({ page }) => {
      await page.goto("/studio/");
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

    test("styles de la page présents (purge) et grille des publics", async ({ page }) => {
      await page.goto("/studio/");
      const cols = await page.locator(".studio-publics").evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length);
      expect(cols).toBe(width > 900 ? 3 : 1);
      expect(await page.locator(".studio-points li").first().evaluate((e) => getComputedStyle(e, "::before").width)).toBe("8px");
    });

    test("cibles tactiles de 44 px et sections alignées sur la grille", async ({ page }) => {
      await page.goto("/studio/");
      for (const el of await page.locator("main a").all()) {
        const box = await el.boundingBox();
        expect(box.height, await el.innerText()).toBeGreaterThanOrEqual(43.5);
      }
      const lefts = await page.locator("#publics .h2b-wrap, #methode .h2b-wrap, #contact-studio .h2b-wrap").evaluateAll((n) => n.map((e) => Math.round(e.getBoundingClientRect().left)));
      expect(new Set(lefts).size).toBe(1);
    });
  });
}
