// @vitest-environment node
// SITE-02G-FIX P2-1 : identifiant de soumission, retries et modifications.
import { readFileSync } from "node:fs";
import { JSDOM, VirtualConsole } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";

const html = readFileSync(new URL("../../votre-idee/index.html", import.meta.url), "utf8");
const source = readFileSync(new URL("../../js/votre-idee.js", import.meta.url), "utf8");
const server = readFileSync(new URL("../../netlify/functions/_shared/forms.mjs", import.meta.url), "utf8");
const key = "indxone:votre-idee:draft:v1";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const windows = [];
afterEach(() => {
  for (const window of windows.splice(0)) window.close();
});

// Réponses réelles du serveur (netlify/functions/_shared/forms.mjs).
const FAILED = { status: 502, body: { error: "Erreur de transmission. Réessayez." } };
const AMBIGUOUS_502 = {
  status: 502,
  body: { error: "Transmission à vérifier. Contactez contact@indxone.com avant un nouvel envoi." },
};
const PENDING_409 = {
  status: 409,
  body: { error: "Demande déjà en cours ou transmission à vérifier. Contactez contact@indxone.com avant un nouvel envoi." },
};
const MISMATCH_409 = { status: 409, body: { error: "Identifiant déjà utilisé pour une autre demande" } };
const VALIDATION_400 = { status: 400, body: { error: "Validation échouée", details: ["x"] } };
const NETWORK = { network: true };
const SENT = { status: 200, body: { ok: true } };

function boot(draft) {
  const errors = vi.fn();
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", errors);
  const dom = new JSDOM(html, { url: "https://preview.example/votre-idee/", runScripts: "outside-only", virtualConsole });
  const { window } = dom;
  windows.push(window);
  window.scrollTo = vi.fn();
  window.fetch = vi.fn();
  if (draft) window.localStorage.setItem(key, JSON.stringify(draft));
  window.eval(source);
  const form = window.document.querySelector("#idea-form");
  return { window, form, fetch: window.fetch, status: window.document.querySelector("#idea-form-status") };
}
function complete({ form, window }) {
  const choice = form.querySelector('input[value="structurer un besoin"]');
  choice.checked = true;
  choice.dispatchEvent(new window.Event("change", { bubbles: true }));
  for (const [name, value] of Object.entries({
    goal: "Présenter mon activité",
    audience: "Clients",
    "branch-one": "Conseil SI",
    "branch-two": "Présentation et contact",
    style: "Sobre",
    start: "Dans le mois",
    support: "Jusqu'à la mise en production",
    name: "Koffi",
    email: "test@example.com",
  }))
    form.elements.namedItem(name).value = value;
  form.elements.namedItem("consent").checked = true;
  form.dispatchEvent(new window.Event("input", { bubbles: true }));
  for (let step = 0; step < 3; step++) form.querySelector(`[data-step="${step}"] .idea-next`).click();
}
function edit(app, value = "Objectif modifié") {
  app.form.elements.namedItem("goal").value = value;
  app.form.dispatchEvent(new app.window.Event("input", { bubbles: true }));
}
async function send(app, response) {
  if (response.network) app.fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  else app.fetch.mockResolvedValueOnce({ ok: response.status < 400, status: response.status, json: async () => response.body });
  app.form.dispatchEvent(new app.window.Event("submit", { bubbles: true, cancelable: true }));
  await vi.waitFor(() => expect(app.form.querySelector('button[type="submit"]').disabled).toBe(false));
  return JSON.parse(app.fetch.mock.calls.at(-1)[1].body);
}
const draftOf = (app) => JSON.parse(app.window.localStorage.getItem(key));
// Rechargement : nouvelle page, même stockage local.
function reload(app) {
  const fresh = boot(draftOf(app));
  complete(fresh);
  return fresh;
}

describe("P2-1 — échec confirmé", () => {
  it("retry identique : même identifiant (idempotence préservée)", async () => {
    const app = boot();
    complete(app);
    const first = await send(app, FAILED);
    const retry = await send(app, FAILED);
    expect(retry.submission_id).toBe(first.submission_id);
  });

  it("modification après échec confirmé : nouvel identifiant valide, persisté, puis stable", async () => {
    const app = boot();
    complete(app);
    const first = await send(app, FAILED);
    edit(app);
    const second = await send(app, FAILED);
    expect(second.submission_id).toMatch(UUID);
    expect(second.submission_id).not.toBe(first.submission_id);
    expect(draftOf(app).submission_id).toBe(second.submission_id);
    // Le nouvel identifiant est lui-même idempotent pour un retry identique.
    const third = await send(app, FAILED);
    expect(third.submission_id).toBe(second.submission_id);
  });

  it("rechargement après échec confirmé puis modification : nouvel identifiant", async () => {
    const app = boot();
    complete(app);
    const first = await send(app, FAILED);
    const fresh = reload(app);
    expect((await send(fresh, FAILED)).submission_id).toBe(first.submission_id);
    edit(fresh);
    expect((await send(fresh, SENT)).submission_id).not.toBe(first.submission_id);
  });

  it("rechargement puis retry identique : identifiant conservé", async () => {
    const app = boot();
    complete(app);
    const first = await send(app, FAILED);
    const fresh = reload(app);
    expect((await send(fresh, SENT)).submission_id).toBe(first.submission_id);
  });

  it("un envoi réussi supprime le brouillon", async () => {
    const app = boot();
    complete(app);
    await send(app, SENT);
    expect(app.window.localStorage.getItem(key)).toBeNull();
  });
});

describe("P2-1 — résultats ambigus : jamais de nouvel identifiant", () => {
  it.each([
    ["erreur réseau", NETWORK],
    ["502 « transmission à vérifier »", AMBIGUOUS_502],
    ["409 demande en cours", PENDING_409],
    ["409 identifiant déjà utilisé", MISMATCH_409],
    ["réponse non JSON / inconnue", { status: 500, body: undefined }],
  ])("%s puis modification : identifiant conservé", async (_label, response) => {
    const app = boot();
    complete(app);
    const first = await send(app, response);
    edit(app);
    const second = await send(app, response);
    expect(second.submission_id).toBe(first.submission_id);
  });

  it("l'ambiguïté survit au rechargement", async () => {
    const app = boot();
    complete(app);
    const first = await send(app, NETWORK);
    const fresh = reload(app);
    edit(fresh);
    expect((await send(fresh, SENT)).submission_id).toBe(first.submission_id);
  });

  it("échec confirmé puis retry ambigu puis modification : identifiant conservé", async () => {
    const app = boot();
    complete(app);
    const first = await send(app, FAILED);
    await send(app, NETWORK);
    edit(app);
    expect((await send(app, SENT)).submission_id).toBe(first.submission_id);
  });

  it("un 409 simple n'efface pas un échec confirmé précédent : pas de rotation sans modification", async () => {
    const app = boot();
    complete(app);
    const first = await send(app, FAILED);
    const second = await send(app, MISMATCH_409);
    expect(second.submission_id).toBe(first.submission_id);
  });

  it("409 « autre demande » : message guidant vers le contact, sans envoi automatique", async () => {
    const app = boot();
    complete(app);
    await send(app, MISMATCH_409);
    expect(app.status.textContent + app.form.textContent).toContain("contact@indxone.com");
    expect(app.fetch).toHaveBeenCalledTimes(1);
  });
});

describe("P2-1 — rejets avant livraison et simulation", () => {
  it("400 de validation : identifiant inchangé, aucun état d'échec mémorisé", async () => {
    const app = boot();
    complete(app);
    const first = await send(app, VALIDATION_400);
    edit(app);
    const second = await send(app, VALIDATION_400);
    expect(second.submission_id).toBe(first.submission_id);
    expect(draftOf(app)).not.toHaveProperty("attempt_outcome");
  });

  it("simulation Preview : aucun état mémorisé, identifiant stable", async () => {
    const app = boot();
    complete(app);
    const first = await send(app, { status: 200, body: { ok: false, simulated: true, message: "Mode Preview" } });
    edit(app);
    const second = await send(app, { status: 200, body: { ok: false, simulated: true, message: "Mode Preview" } });
    expect(second.submission_id).toBe(first.submission_id);
    expect(draftOf(app)).not.toHaveProperty("attempt_outcome");
  });

  it("brouillon altéré : état ignoré, jamais de rotation", async () => {
    const app = boot({ submission_id: "00000000-0000-4000-8000-000000000009", attempt_fp: "<script>", attempt_outcome: "failed" });
    complete(app);
    edit(app);
    expect((await send(app, SENT)).submission_id).toBe("00000000-0000-4000-8000-000000000009");
  });

  it("identifiant de brouillon invalide : état d'échec ignoré", async () => {
    const app = boot({ submission_id: "pas-un-uuid", attempt_fp: "abcdef01", attempt_outcome: "failed" });
    complete(app);
    const payload = await send(app, VALIDATION_400);
    expect(payload.submission_id).toMatch(UUID);
    expect(draftOf(app)).not.toHaveProperty("attempt_outcome");
  });
});

describe("P2-1 — cohérence avec le contrat serveur (non modifié)", () => {
  it("le message d'échec confirmé du client correspond exactement à celui du serveur", () => {
    expect(server).toContain('"Erreur de transmission. Réessayez."');
    expect(source).toContain('"Erreur de transmission. Réessayez."');
    expect(server).toContain("Transmission à vérifier. Contactez contact@indxone.com avant un nouvel envoi.");
  });
});
