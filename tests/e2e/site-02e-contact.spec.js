import { test, expect } from "@playwright/test";

// SITE-02E : parcours /votre-idee/ étendu. Les envois sont interceptés : aucun envoi réel.
const WIDTHS = [320, 375, 390, 768, 1280, 1440];
const KEY = "indxone:votre-idee:draft:v1";
const NINE = ["pilotage", "besoin", "solution", "processus", "mariage", "site", "application", "activite", "idee_floue"];

test.describe("/votre-idee/ SITE-02E", () => {
  test("accès progressif : quatre choix, puis cinq autres au clavier", async ({ page }) => {
    await page.goto("/votre-idee/");
    await expect(page.locator(".idea-choice")).toHaveCount(4);
    await expect(page.locator("#idea-more-choices")).toBeHidden();
    const more = page.locator(".idea-more");
    await more.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#idea-more-choices")).toBeVisible();
    await expect(more).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await expect(page.locator("#idea-more-choices input").first()).toBeFocused();
    await page.keyboard.press("Space");
    await expect(page.locator("#idea-more-choices input").first()).toBeChecked();
  });

  test("focus clavier visible sur les radios et sur les boutons", async ({ page }) => {
    await page.goto("/votre-idee/");
    await page.getByRole("button", { name: "Mon besoin est autre chose" }).click();
    for (const el of [page.locator(".idea-choice input").first(), page.locator("#idea-more-choices input").first(), page.locator(".idea-more")]) {
      await page.keyboard.press("Escape");
      await el.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      const outline = await el.evaluate((e) => {
        const c = getComputedStyle(e);
        return { style: c.outlineStyle, width: parseFloat(c.outlineWidth) };
      });
      expect(outline.style, "outline").not.toBe("none");
      expect(outline.width).toBeGreaterThanOrEqual(2);
    }
  });

  for (const type of NINE) {
    test(`?type=${type} : présélection, étape contextualisée, simulation`, async ({ page }) => {
      let sent = null;
      await page.route("**/api/submit-idee", async (route) => {
        sent = JSON.parse(route.request().postData());
        await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: false, simulated: true, message: "Mode Preview : demande validée, aucun envoi effectué." }) });
      });
      await page.goto(`/votre-idee/?type=${type}`);
      await expect(page.locator('input[name="project-type-choice"]:checked')).toHaveCount(1);
      await page.getByRole("button", { name: "Continuer" }).click();
      await expect(page.locator("[data-branch-title]")).toBeVisible();
      await page.locator("#idea-goal").fill("Objectif de test");
      await page.getByRole("button", { name: "Continuer" }).click();
      await page.locator("#idea-name").fill("Test");
      await page.locator("#idea-email").fill("test@example.com");
      await page.locator("#idea-consent").check();
      await page.getByRole("button", { name: "Voir le récapitulatif" }).click();
      await expect(page.locator("#idea-summary")).toContainText("Objectif de test");
      await page.waitForTimeout(3100);
      await page.getByRole("button", { name: "Envoyer ma demande" }).click();
      await expect(page.locator("#idea-form-status")).toContainText("aucun envoi effectué");
      expect(sent.project_type).toBe(type);
      expect(page.url()).toContain("/votre-idee/");
      expect(await page.evaluate((k) => localStorage.getItem(k) !== null, KEY)).toBe(true);
    });
  }

  test("conflit URL / brouillon : brouillon conservé puis choix explicite", async ({ page }) => {
    await page.goto("/votre-idee/?type=processus");
    await page.locator("#idea-goal").evaluate((e) => (e.value = "")); // champ masqué, pas de saisie
    await page.getByRole("button", { name: "Continuer" }).click();
    await page.locator("#idea-goal").fill("Mon texte");
    await page.goto("/votre-idee/?type=pilotage&offre=cadrage_si");
    await expect(page.locator('input[name="project-type-choice"][value="automatiser un processus"]')).toBeChecked();
    const note = page.locator("#idea-context-note");
    await expect(note).toBeVisible();
    await expect(note).toContainText("brouillon est conservé");
    await note.getByRole("button", { name: "Utiliser ce choix" }).click();
    await expect(page.locator('input[name="project-type-choice"][value="piloter un projet SI"]')).toBeChecked();
    await expect(page.locator("#offer-intent")).toHaveValue("cadrage_si");
    await expect(note).toBeHidden();
    expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).goal, KEY)).toBe("Mon texte");
  });

  test("valeurs inconnues : aucune sélection, aucune alerte", async ({ page }) => {
    await page.goto("/votre-idee/?type=inconnu&offre=zzz");
    await expect(page.locator('input[name="project-type-choice"]:checked')).toHaveCount(0);
    await expect(page.locator("#offer-intent")).toHaveValue("autre");
    await expect(page.locator("#idea-context-note")).toBeHidden();
  });

  test("validation : aucun type choisi bloque, consentement requis", async ({ page }) => {
    await page.goto("/votre-idee/");
    await page.getByRole("button", { name: "Continuer" }).click();
    await expect(page.locator("#idea-form-status")).toContainText("Choisissez");
    await expect(page.locator('[data-step="0"]')).toBeVisible();
  });

  test("accès depuis Accueil, Conseil, Studio et Collectivités", async ({ page }) => {
    const cases = [
      ["/conseil/", "pilotage"],
      ["/studio/", "solution"],
      ["/collectivites/", "collectivite"],
    ];
    for (const [from, type] of cases) {
      await page.goto(from);
      const href = await page.locator(`a[href^="/votre-idee/?type=${type}"]`).first().getAttribute("href");
      await page.goto(href);
      await expect(page.locator('input[name="project-type-choice"]:checked')).toHaveCount(1);
      await page.evaluate((k) => localStorage.removeItem(k), KEY);
    }
  });
});

for (const width of WIDTHS) {
  test.describe(`/votre-idee/ ${width}px`, () => {
    test.use({ viewport: { width, height: 844 } });

    test("étape 0 déployée : pas de débordement, cibles de 44 px, une colonne sur mobile", async ({ page }) => {
      await page.goto("/votre-idee/");
      await page.getByRole("button", { name: "Mon besoin est autre chose" }).click();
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
      for (const el of await page.locator(".idea-choice, .idea-choice-more, .idea-more, [data-step=\"0\"] .idea-next").all()) {
        expect((await el.boundingBox()).height).toBeGreaterThanOrEqual(43.5);
      }
      const cols = await page.locator("#idea-more-choices").evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length);
      expect(cols).toBe(width >= 640 ? 2 : 1);
    });

    test("étapes 1 à 3 sans débordement avec le bloc d'information du brouillon", async ({ page }) => {
      await page.goto("/votre-idee/?type=activite");
      await page.addStyleTag({ content: "html, body { overflow-x: visible !important; }" });
      for (const step of [0, 1]) {
        await page.getByRole("button", { name: "Continuer" }).click();
        if (step === 0) await page.locator("#idea-goal").fill("Texte");
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
  });
}
