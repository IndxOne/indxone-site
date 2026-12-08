// SITE-02G-FIX P2-3 : toutes les pages servies avec la CSP réelle de netlify.toml, sans violation.
import { test, expect } from "@playwright/test";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const root = process.cwd();
const toml = fs.readFileSync(path.join(root, "netlify.toml"), "utf8");
const CSP = toml.match(/Content-Security-Policy = "([^"]*)"/)[1];
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".txt": "text/plain", ".xml": "application/xml" };
const PAGES = ["/", "/conseil/", "/studio/", "/collectivites/", "/produits/", "/projets/", "/votre-idee/", "/mentions-legales/", "/politique-confidentialite/", "/accessibilite/", "/merci/", "/404.html"];

let server;
let base;
test.beforeAll(async () => {
  server = http.createServer((req, res) => {
    let file = path.join(root, "dist", decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!fs.existsSync(file)) {
      res.writeHead(404);
      return res.end("not found");
    }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Content-Security-Policy": CSP });
    res.end(fs.readFileSync(file));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
test.afterAll(() => server.close());

test.beforeEach(async ({ page }) => {
  await page.route("https://plausible.io/**", (route) => route.fulfill({ status: 200, contentType: "text/javascript", body: "window.plausible=window.plausible||function(){};" }));
  await page.addInitScript(() => {
    window.__csp = [];
    document.addEventListener("securitypolicyviolation", (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
});

test.describe("CSP réelle sans unsafe-inline sur script-src", () => {
  test("la CSP testée est bien celle du dépôt, sans unsafe-inline côté scripts", () => {
    expect(CSP).toContain("script-src 'self' https://plausible.io;");
  });

  for (const route of PAGES) {
    test(`${route} : aucune violation CSP, aucune erreur console, scripts chargés`, async ({ page }) => {
      const errors = [];
      page.on("console", (m) => m.type() === "error" && !/404/.test(route + m.text()) && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(String(e)));
      await page.goto(base + route);
      await page.waitForLoadState("load");
      // Les scripts du site s'exécutent : lien d'évitement et analytique exposent leurs effets.
      if (route !== "/404.html") expect(await page.evaluate(() => typeof window.indxTrack)).toBe("function");
      expect(await page.evaluate(() => window.__csp)).toEqual([]);
      expect(errors).toEqual([]);
      // JSON-LD présent et non exécuté : doit rester lisible.
      const ld = await page.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].map((n) => JSON.parse(n.textContent)["@type"] || "graph"));
      if (route !== "/merci/") expect(ld.length).toBeGreaterThan(0);
    });
  }

  test("/votre-idee/ : parcours complet, simulation et brouillon sans violation CSP", async ({ page }) => {
    await page.route("**/api/submit-idee", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: false, simulated: true, message: "Mode Preview : demande validée, aucun envoi effectué." }) }));
    await page.goto(base + "/votre-idee/?type=pilotage&offre=cadrage_si");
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
    expect(await page.evaluate(() => localStorage.getItem("indxone:votre-idee:draft:v1"))).not.toBeNull();
    expect(await page.evaluate(() => window.__csp)).toEqual([]);
  });

  test("contrôle négatif : un script inline serait bloqué par cette CSP", async ({ page }) => {
    await page.goto(base + "/");
    const blocked = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const s = document.createElement("script");
          s.textContent = "window.__inline = true";
          document.head.appendChild(s);
          setTimeout(() => resolve({ ran: window.__inline === true, violations: window.__csp.length }), 300);
        })
    );
    expect(blocked.ran).toBe(false);
    expect(blocked.violations).toBeGreaterThan(0);
  });
});
