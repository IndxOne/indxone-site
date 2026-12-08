import { test, expect } from "@playwright/test";
import fs from "node:fs";

// SITE-02G : qualité globale. Toutes les pages du sitemap, six largeurs, overflow-x neutralisé.
const WIDTHS = [320, 375, 390, 768, 1280, 1440];
const sitemap = fs.readFileSync("sitemap.xml", "utf8");
const PAGES = [...sitemap.matchAll(/<loc>https:\/\/indxone\.com(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
const WRAP_MAX = 1080;

test.beforeEach(async ({ page }) => {
  // Plausible est un tiers externe : on le remplace par un script vide pour des tests déterministes.
  await page.route("https://plausible.io/**", (route) => route.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
});

test("le sitemap contient les dix pages", () => {
  expect(PAGES).toHaveLength(10);
});

for (const width of WIDTHS) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 844 } });

    for (const route of PAGES) {
      test(`${route} : aucun débordement horizontal (overflow-x neutralisé)`, async ({ page }) => {
        await page.goto(route);
        await page.addStyleTag({ content: "html, body { overflow-x: visible !important; }" });
        const m = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          inner: window.innerWidth,
          outside: [...document.querySelectorAll("body *")]
            .filter((e) => {
              const r = e.getBoundingClientRect();
              const style = getComputedStyle(e);
              return r.width > 0 && r.right > window.innerWidth + 1 && style.position !== "fixed" && !e.closest("[hidden], .sr-only");
            })
            .map((e) => e.tagName.toLowerCase() + "." + String(e.className).slice(0, 40))
            .slice(0, 5),
        }));
        expect(m.outside, "éléments hors écran").toEqual([]);
        expect(m.scroll).toBeLessThanOrEqual(m.inner);
      });

      test(`${route} : pied de page aligné sur --wrap-max, liens contact compacts`, async ({ page }) => {
        await page.goto(route);
        const m = await page.evaluate(() => {
          const rect = (s) => document.querySelector(s).getBoundingClientRect();
          const pad = parseFloat(getComputedStyle(document.querySelector(".footer")).paddingLeft);
          return {
            vw: window.innerWidth,
            pad,
            grid: [rect(".footer-grid").left, rect(".footer-grid").right],
            bottom: [rect(".footer-bottom").left, rect(".footer-bottom").right],
            links: [...document.querySelectorAll(".footer-contact a")].map((a) => [a.getBoundingClientRect().width, a.getBoundingClientRect().height]),
          };
        });
        const expectedLeft = Math.max(m.pad, (m.vw - WRAP_MAX) / 2);
        for (const [left, right] of [m.grid, m.bottom]) {
          expect(Math.abs(left - expectedLeft)).toBeLessThanOrEqual(1);
          expect(Math.abs(m.vw - right - expectedLeft)).toBeLessThanOrEqual(1);
          expect(right - left).toBeLessThanOrEqual(WRAP_MAX + 1);
        }
        for (const [w, h] of m.links) {
          expect(h).toBeGreaterThanOrEqual(43.5);
          expect(w).toBeLessThan(260);
        }
      });
    }
  });
}

test.describe("clavier, focus, mouvement réduit, console", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const route of PAGES) {
    test(`${route} : lien d'évitement, focus visible sur chaque arrêt, cibles de 44 px`, async ({ page }) => {
      await page.goto(route);
      await page.bringToFront();
      await page.waitForLoadState("load");
      await page.keyboard.press("Tab");
      const skip = page.locator(".skip-link");
      await expect(skip).toBeFocused();
      await expect(skip).toBeVisible();
      await page.keyboard.press("Enter");
      await expect(page.locator("#main-content")).toBeFocused();
      await page.goto(route);
      const failures = [];
      for (let i = 0; i < 80; i++) {
        await page.keyboard.press("Tab");
        const info = await page.evaluate(() => {
          const e = document.activeElement;
          if (!e || e === document.body) return null;
          const c = getComputedStyle(e);
          const r = e.getBoundingClientRect();
          const outline = c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0;
          const shadow = c.boxShadow !== "none";
          const label = e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + "." + String(e.className).slice(0, 30);
          return { label, visible: outline || shadow, w: r.width, h: r.height, type: e.type || "", tag: e.tagName };
        });
        if (!info) break;
        if (!info.visible) failures.push("focus: " + info.label);
        const isInline = info.tag === "A" && info.h < 40 && info.w > 0;
        if (info.h > 0 && info.h < 43.5 && !["checkbox", "radio"].includes(info.type) && !isInline) failures.push(`cible ${Math.round(info.h)}px: ` + info.label);
      }
      expect(failures).toEqual([]);
    });

    test(`${route} : mouvement réduit respecté, aucune erreur console`, async ({ page }) => {
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(route);
      await page.waitForTimeout(300);
      const moving = await page.evaluate(() =>
        [...document.querySelectorAll("*")]
          .filter((e) => {
            const c = getComputedStyle(e);
            const long = (v) => v.split(",").some((d) => parseFloat(d) > 0.011 * (d.includes("ms") ? 1000 : 1));
            return (c.animationName !== "none" && long(c.animationDuration) && c.animationIterationCount !== "1") || (c.animationName !== "none" && long(c.animationDuration));
          })
          .map((e) => e.tagName.toLowerCase() + "." + String(e.className).slice(0, 30))
          .slice(0, 5)
      );
      expect(moving, "animations actives").toEqual([]);
      expect(errors).toEqual([]);
    });
  }
});
