// SITE-02G-FIX P2-1 : identifiant de soumission en navigateur réel (réseau intercepté, aucun envoi réel).
import { test, expect } from "@playwright/test";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function fillToReview(page) {
  await page.goto("/votre-idee/?type=pilotage");
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.locator("#idea-goal").fill("Objectif initial");
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.locator("#idea-name").fill("Test");
  await page.locator("#idea-email").fill("test@example.com");
  await page.locator("#idea-consent").check();
  await page.getByRole("button", { name: "Voir le récapitulatif" }).click();
  await page.waitForTimeout(3100);
}

test.describe("SITE-02G-FIX — re-soumission", () => {
  test("échec confirmé puis modification : nouvel identifiant ; échec ambigu puis modification : identifiant conservé", async ({ page }) => {
    const ids = [];
    const queue = [
      { status: 502, body: { error: "Erreur de transmission. Réessayez." } }, // échec confirmé
      { status: 502, body: { error: "Erreur de transmission. Réessayez." } },
      { abort: true }, // résultat ambigu
      { status: 409, body: { error: "Identifiant déjà utilisé pour une autre demande" } },
    ];
    await page.route("**/api/submit-idee", (route) => {
      ids.push(JSON.parse(route.request().postData()).submission_id);
      const next = queue.shift();
      if (next.abort) return route.abort("failed");
      return route.fulfill({ status: next.status, contentType: "application/json", body: JSON.stringify(next.body) });
    });
    await fillToReview(page);
    const send = () => page.getByRole("button", { name: "Envoyer ma demande" }).click();
    const settle = async () => {
      await expect(page.getByRole("button", { name: "Envoyer ma demande" })).toBeEnabled();
    };
    await send(); // 1 : échec confirmé
    await settle();
    await send(); // 2 : retry identique, échec confirmé
    await settle();
    expect(ids[1]).toBe(ids[0]);
    // Modification : retour à l'étape objectif.
    await page.getByRole("button", { name: "Modifier" }).click();
    await page.getByRole("button", { name: "Retour" }).click();
    await page.locator("#idea-goal").fill("Objectif modifié");
    await page.getByRole("button", { name: "Continuer" }).click();
    await page.getByRole("button", { name: "Voir le récapitulatif" }).click();
    await send(); // 3 : nouvel identifiant (dernier échec confirmé + contenu modifié), réseau coupé = ambigu
    await settle();
    expect(ids[2]).toMatch(UUID);
    expect(ids[2]).not.toBe(ids[0]);
    // Modification après un résultat ambigu : l'identifiant ne change plus.
    await page.getByRole("button", { name: "Modifier" }).click();
    await page.getByRole("button", { name: "Retour" }).click();
    await page.locator("#idea-goal").fill("Objectif modifié encore");
    await page.getByRole("button", { name: "Continuer" }).click();
    await page.getByRole("button", { name: "Voir le récapitulatif" }).click();
    await send(); // 4 : 409
    await settle();
    expect(ids[3]).toBe(ids[2]);
    await expect(page.locator("#idea-form-status")).toContainText("contact@indxone.com");
    expect(queue).toHaveLength(0);
  });
});
