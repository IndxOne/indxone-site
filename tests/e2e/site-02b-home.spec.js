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

  test("light direction: surfaces from tokens, hero light, floating glass nav", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const bg = (sel) => page.locator(sel).first().evaluate((n) => getComputedStyle(n).backgroundColor);
    for (const sel of ["#main-content", "#univers", "#votre-projet", "#a-propos"]) {
      expect(await bg(sel), sel).toBe("rgb(251, 248, 243)");
    }
    for (const sel of ["#terrain", "#accompagnement", "#contact"]) {
      expect(await bg(sel), sel).toBe("rgb(243, 235, 223)");
    }
    const nav = await page.locator(".nav").evaluate((n) => { const c = getComputedStyle(n); const r = n.getBoundingClientRect(); return { radius: parseFloat(c.borderTopLeftRadius), left: r.left, shadow: c.boxShadow }; });
    expect(nav.radius).toBeGreaterThan(20);
    expect(nav.left).toBeGreaterThan(8);
    expect(nav.shadow).not.toBe("none");
  });

  test("no unjustified figures; salaried experience qualified; real Hub capture", async ({ page }) => {
    await page.goto("/");
    const text = await page.locator("body").innerText();
    for (const t of ["30+", "5 ans", "non audités"]) expect(text, t).not.toContain(t);
    await expect(page.locator(".terrain-list .h2b-badge")).toHaveText(["Produit actif", "Démonstration", "Expérience salariée"]);
    await expect(page.locator(".terrain-list")).toContainText("hors IndxOne");
    await expect(page.locator(".h2b-visual img")).toHaveAttribute("alt", /données fictives/);
    await expect(page.locator(".h2b-visual figcaption")).toContainText("données fictives");
  });

  test("Studio audiences wording and rights-safe communal visual", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#studio .h2b-rows")).toContainText("Sites et solutions numériques pour vos projets personnels");
    const img = page.locator(".terrain-list img").nth(1);
    await expect(img).toHaveAttribute("src", /commune-illustration/);
    await expect(img).toHaveAttribute("alt", /sans blason ni photographie/);
    expect(await page.locator("img[src*='mairie-']").count()).toBe(0);
  });

  test("/projets/ hero shows justified markers only, grid stays balanced", async ({ page }) => {
    await page.goto("/projets/");
    const text = await page.locator("body").innerText();
    for (const t of ["30+", "5 ans", "Projets menés"]) expect(text, t).not.toContain(t);
    const stats = page.locator(".projets-hero .hero-stats-compact");
    await expect(stats.locator(".h-stat strong").first()).toHaveText(String(await page.locator(".project-card").count()));
    const cols = await stats.evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length);
    expect(cols).toBe(await stats.locator("> *").count());
  });

  test("Conseil and Studio cards share radius, border and surface", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const st = (sel) => page.locator(sel).evaluate((n) => { const c = getComputedStyle(n); return [c.borderTopLeftRadius, c.backgroundColor, c.paddingTop]; });
    expect(await st("#conseil")).toEqual(await st("#studio"));
    const [a, b] = await Promise.all(["#conseil", "#studio"].map((s) => page.locator(s).evaluate((n) => n.getBoundingClientRect().height)));
    expect(Math.abs(a - b)).toBeLessThan(2);
  });

  test("nav and CTA text contrast >= 4.5 on light glass", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    for (const sel of [".nav-cta", ".h2b-btn-primary", ".h2b-btn-ghost", ".h2b-link", ".h2b-label"]) {
      const [fg, bg] = await page.locator(sel).first().evaluate((n) => {
        let el = n, bgc = "rgba(0, 0, 0, 0)";
        while (el && /rgba\(0, 0, 0, 0\)|transparent/.test(bgc)) { bgc = getComputedStyle(el).backgroundColor; el = el.parentElement; }
        return [getComputedStyle(n).color, bgc];
      });
      expect(ratio(parse(fg), parse(bg)), sel).toBeGreaterThanOrEqual(4.5);
    }
  });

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
