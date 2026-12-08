import { test, expect } from "@playwright/test";

// SITE-INT-01-FIX : géométrie de l'accueil (alignement sur --wrap-max, aucun débordement masqué).
const WIDTHS = [1024, 1100, 1280, 1440, 1920];
const TOL = 1;

const rect = (page, sel) =>
  page.locator(sel).first().evaluate((e) => {
    const r = e.getBoundingClientRect();
    return { left: r.left, right: r.right, width: r.width };
  });

for (const width of WIDTHS) {
  test.describe(`accueil ${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    test("aucun débordement horizontal (overflow-x neutralisé)", async ({ page }) => {
      await page.goto("/");
      // La règle globale `body { overflow-x: hidden }` (css/base.css, antérieure) peut masquer un débordement :
      // on la neutralise pour mesurer la géométrie réelle.
      await page.addStyleTag({ content: "html, body { overflow-x: visible !important; }" });
      const m = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        inner: window.innerWidth,
        outside: [...document.querySelectorAll("main *, footer *")]
          .filter((e) => e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().right > window.innerWidth + 1)
          .map((e) => e.tagName + "." + e.className)
          .slice(0, 5),
      }));
      expect(m.scroll).toBeLessThanOrEqual(m.inner);
      expect(m.outside).toEqual([]);
    });

    test("Méthode, À propos, Contact partagent la même grille (--wrap-max)", async ({ page }) => {
      await page.goto("/");
      const wrapMax = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--wrap-max")));
      const ref = await rect(page, "#accompagnement .h2b-wrap");
      expect(ref.width).toBeLessThanOrEqual(wrapMax + TOL);
      for (const sel of [
        "#accompagnement .h2b-label",
        "#accompagnement h2",
        "#accompagnement .h2b-steps",
        "#a-propos > .section-label",
        "#a-propos .about-inner",
        "#a-propos h2",
        "#contact > .section-label",
        "#contact .contact-cta-band",
        "#contact .contact-info",
        "#contact .contact-link",
      ]) {
        const r = await rect(page, sel);
        expect(Math.abs(r.left - ref.left), `${sel} bord gauche`).toBeLessThanOrEqual(TOL);
        expect(r.right, `${sel} bord droit`).toBeLessThanOrEqual(ref.right + TOL);
      }
    });

    test("quatre étapes de la méthode : dans le conteneur, sur une ligne", async ({ page }) => {
      await page.goto("/");
      const steps = await page.locator(".h2b-steps li").evaluateAll((l) =>
        l.map((e) => {
          const r = e.getBoundingClientRect();
          return { left: r.left, right: r.right, top: Math.round(r.top), over: e.scrollWidth > e.clientWidth };
        }),
      );
      const box = await rect(page, ".h2b-steps");
      expect(steps).toHaveLength(4);
      expect(new Set(steps.map((s) => s.top)).size).toBe(1);
      for (const s of steps) {
        expect(s.over).toBe(false);
        expect(s.left).toBeGreaterThanOrEqual(box.left - TOL);
        expect(s.right).toBeLessThanOrEqual(box.right + TOL);
      }
    });

    test("sections de l'accueil alignées sur la même grille", async ({ page }) => {
      await page.goto("/");
      const ref = await rect(page, "#accompagnement .h2b-wrap");
      for (const sel of ["#univers .h2b-wrap", "#terrain .h2b-wrap", "#votre-projet .h2b-wrap"]) {
        const r = await rect(page, sel);
        expect(Math.abs(r.left - ref.left), sel).toBeLessThanOrEqual(TOL);
        expect(Math.abs(r.right - ref.right), sel).toBeLessThanOrEqual(TOL);
      }
    });

    test("liens de contact compacts : pas de barre pleine largeur", async ({ page }) => {
      await page.goto("/");
      const info = await rect(page, "#contact .contact-info");
      const widths = await page.locator("#contact .contact-link").evaluateAll((l) => l.map((e) => e.getBoundingClientRect().width));
      expect(widths.length).toBeGreaterThan(0);
      for (const w of widths) expect(w).toBeLessThan(info.width * 0.6);
    });
  });
}
