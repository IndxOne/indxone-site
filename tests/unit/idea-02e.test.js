// @vitest-environment node
import { readFileSync } from "node:fs";
import { JSDOM, VirtualConsole } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { validatePayload } from "../../netlify/functions/submit-idea.mjs";

const html = readFileSync(new URL("../../votre-idee/index.html", import.meta.url), "utf8");
const source = readFileSync(new URL("../../js/votre-idee.js", import.meta.url), "utf8");
const key = "indxone:votre-idee:draft:v1";
const windows = [];
afterEach(() => {
  for (const w of windows.splice(0)) w.close();
});

function boot(query = "", draft) {
  const vc = new VirtualConsole();
  const dom = new JSDOM(html, { url: "https://preview.example/votre-idee/" + query, runScripts: "outside-only", virtualConsole: vc });
  const { window } = dom;
  windows.push(window);
  window.scrollTo = vi.fn();
  window.fetch = vi.fn();
  if (draft) window.localStorage.setItem(key, JSON.stringify(draft));
  window.eval(source);
  const form = window.document.querySelector("#idea-form");
  const checked = () => form.querySelector('input[name="project-type-choice"]:checked')?.value || "";
  const stored = () => JSON.parse(window.localStorage.getItem(key));
  const note = window.document.querySelector("#idea-context-note");
  return { window, form, checked, stored, note, offer: () => form.elements["offer-intent"].value };
}
const fire = (w, el, type) => el.dispatchEvent(new w.Event(type, { bubbles: true }));
function choose(app, value) {
  const radio = [...app.form.querySelectorAll('input[name="project-type-choice"]')].find((r) => r.value === value);
  radio.checked = true;
  fire(app.window, radio, "change");
}
async function payloadFor(app) {
  const f = app.form;
  f.elements.goal.value = "Un objectif";
  f.elements.name.value = "Test";
  f.elements.email.value = "test@example.com";
  f.elements.consent.checked = true;
  for (let i = 0; i < 3; i++) f.querySelector(`[data-step="${i}"] .idea-next`).click();
  app.window.fetch.mockResolvedValueOnce({ ok: false, json: async () => ({ ok: false, simulated: true }) });
  f.dispatchEvent(new app.window.Event("submit", { bubbles: true, cancelable: true }));
  await vi.waitFor(() => expect(app.window.fetch).toHaveBeenCalled());
  return JSON.parse(app.window.fetch.mock.calls.at(-1)[1].body);
}

const TYPES = ["pilotage", "besoin", "solution", "processus", "mariage", "site", "application", "activite", "idee_floue"];
const OFFERS = ["autre", "cadrage_si", "diagnostic_si", "collectivites"];

describe("SITE-02E : neuf types", () => {
  it.each(TYPES)("?type=%s présélectionne et produit un payload accepté par le serveur", async (type) => {
    const app = boot(`?type=${type}`);
    expect(app.checked()).not.toBe("");
    const payload = await payloadFor(app);
    expect(payload.project_type).toBe(type);
    expect(validatePayload(payload)).toEqual([]);
  });

  it("les neuf types sont atteignables par choix manuel", async () => {
    const seen = new Set();
    const radios = [...boot().form.querySelectorAll('input[name="project-type-choice"]')].map((r) => r.value);
    expect(radios).toHaveLength(9);
    for (const value of radios) {
      const app = boot();
      choose(app, value);
      seen.add((await payloadFor(app)).project_type);
    }
    expect([...seen].sort()).toEqual([...TYPES].sort());
  });

  it.each(OFFERS)("?offre=%s est reprise et acceptée", async (offer) => {
    const app = boot(`?offre=${offer}`);
    expect(app.offer()).toBe(offer);
    choose(app, "structurer un besoin");
    const payload = await payloadFor(app);
    expect(payload.offer_intent).toBe(offer);
    expect(validatePayload(payload)).toEqual([]);
  });

  it("URL historiques inchangées", () => {
    expect(boot("?type=collectivite").checked()).toBe("créer une solution numérique");
    expect(boot("?type=collectivite").offer()).toBe("collectivites");
    expect(boot("?type=pilotage&offre=cadrage_si").offer()).toBe("cadrage_si");
    expect(boot("?type=besoin&offre=diagnostic_si").checked()).toBe("structurer un besoin");
  });

  it.each(["?type=inconnu", "?type=constructor", "?type=__proto__", "?type=", "?type=PILOTAGE", "?type=site%00", "?offre=nimporte"])(
    "valeur inconnue %s : aucune sélection nouvelle",
    (query) => {
      const app = boot(query);
      expect(app.checked()).toBe("");
      expect(app.offer()).toBe("autre");
      expect(app.note.hidden).toBe(true);
    }
  );

  it("type inconnu avec offre valide : seule l'offre est reprise", () => {
    const app = boot("?type=zzz&offre=diagnostic_si");
    expect(app.checked()).toBe("");
    expect(app.offer()).toBe("diagnostic_si");
  });
});

describe("SITE-02E : brouillon et URL", () => {
  const userDraft = { "project-type-choice": "automatiser un processus", goal: "Mon texte", url_seeded: false };

  it("un brouillon utilisateur n'est pas écrasé par l'URL", () => {
    const app = boot("?type=pilotage&offre=cadrage_si", userDraft);
    expect(app.checked()).toBe("automatiser un processus");
    expect(app.form.elements.goal.value).toBe("Mon texte");
    expect(app.offer()).toBe("autre");
    expect(app.note.hidden).toBe(false);
    expect(app.note.textContent).toContain("brouillon est conservé");
    expect(app.stored()["project-type-choice"]).toBe("automatiser un processus");
  });

  it("le bouton explicite applique le lien sans effacer le texte saisi", () => {
    const app = boot("?type=pilotage&offre=cadrage_si", userDraft);
    app.note.querySelector("[data-context-apply]").click();
    expect(app.checked()).toBe("piloter un projet SI");
    expect(app.offer()).toBe("cadrage_si");
    expect(app.form.elements.goal.value).toBe("Mon texte");
    expect(app.note.hidden).toBe(true);
  });

  it("brouillon sans type mais avec texte : le type du lien s'applique, le texte reste", () => {
    const app = boot("?type=site", { goal: "Mon texte" });
    expect(app.checked()).toBe("créer un site");
    expect(app.form.elements.goal.value).toBe("Mon texte");
  });

  it("brouillon identique au lien : aucune alerte", () => {
    const app = boot("?type=processus", userDraft);
    expect(app.checked()).toBe("automatiser un processus");
    expect(app.note.hidden).toBe(true);
  });

  it("un brouillon issu seulement d'un lien est remplacé par un nouveau lien", () => {
    const first = boot("?type=pilotage&offre=cadrage_si");
    const seeded = first.stored();
    expect(seeded.url_seeded).toBe(true);
    const second = boot("?type=solution", seeded);
    expect(second.checked()).toBe("créer une solution numérique");
    expect(second.note.hidden).toBe(true);
  });

  it("après saisie utilisateur le brouillon n'est plus considéré comme issu d'un lien", () => {
    const app = boot("?type=pilotage");
    app.form.elements.goal.value = "Saisie";
    fire(app.window, app.form.elements.goal, "input");
    expect(app.stored().url_seeded).toBe(false);
    expect(boot("?type=solution", app.stored()).checked()).toBe("piloter un projet SI");
  });

  it("collectivité : préremplissage seulement si le champ est vide", () => {
    expect(boot("?type=collectivite").form.elements.goal.value).toContain("collectivité");
    const app = boot("?type=collectivite", { "project-type-choice": "créer une solution numérique", goal: "Mon texte" });
    expect(app.form.elements.goal.value).toBe("Mon texte");
  });

  it("changement de lien : le préremplissage collectivité n'est pas conservé", () => {
    const first = boot("?type=collectivite");
    const second = boot("?type=pilotage", first.stored());
    expect(second.form.elements.goal.value).toBe("");
    expect(second.form.elements.audience.value).toBe("");
  });

  it("brouillon ancien (sans url_seeded, type historique) restauré tel quel", () => {
    const app = boot("", { "project-type-choice": "structurer un besoin", goal: "Ancien" });
    expect(app.checked()).toBe("structurer un besoin");
    expect(app.form.elements.goal.value).toBe("Ancien");
  });

  it("brouillon avec type étendu rouvre la liste des autres situations", () => {
    const app = boot("", { "project-type-choice": "créer un site événementiel" });
    expect(app.window.document.querySelector("#idea-more-choices").hidden).toBe(false);
    expect(app.window.document.querySelector(".idea-more").getAttribute("aria-expanded")).toBe("true");
  });

  it("brouillon avec valeur de type inconnue : aucune sélection", () => {
    expect(boot("", { "project-type-choice": "valeur périmée" }).checked()).toBe("");
  });

  it("consentement jamais restauré ni stocké, honeypot jamais stocké", () => {
    const app = boot("?type=site", { consent: "on", company_name: "bot" });
    expect(app.form.elements.consent.checked).toBe(false);
    expect(app.stored()).not.toHaveProperty("consent");
    expect(app.stored()).not.toHaveProperty("company_name");
  });

  it("UUID et horodatage de début du brouillon conservés", () => {
    const id = "00000000-0000-4000-8000-000000000009";
    const start = new Date(Date.now() - 86400000).toISOString();
    const app = boot("?type=mariage", { submission_id: id, started_at: start });
    expect(app.stored().submission_id).toBe(id);
    expect(app.stored().started_at).toBe(start);
  });
});

describe("SITE-02E : révélation progressive", () => {
  it("quatre choix visibles, cinq autres masqués et accessibles par bouton", () => {
    const app = boot();
    const doc = app.window.document;
    const more = doc.querySelector(".idea-more");
    expect(doc.querySelectorAll(".idea-choice")).toHaveLength(4);
    expect(doc.querySelector("#idea-more-choices").hidden).toBe(true);
    expect(more.getAttribute("aria-expanded")).toBe("false");
    expect(more.getAttribute("aria-controls")).toBe("idea-more-choices");
    more.click();
    expect(doc.querySelector("#idea-more-choices").hidden).toBe(false);
    expect(more.getAttribute("aria-expanded")).toBe("true");
    expect(doc.querySelectorAll("#idea-more-choices input")).toHaveLength(5);
  });

  it("libellés et titre d'étape contextualisés pour les neuf types", () => {
    const titles = new Set();
    for (const value of [...boot().form.querySelectorAll('input[name="project-type-choice"]')].map((r) => r.value)) {
      const app = boot();
      choose(app, value);
      const doc = app.window.document;
      titles.add(doc.querySelector("[data-branch-title]").textContent);
      expect(doc.querySelector("[data-goal-label]").textContent).toMatch(/\*$/);
      expect(doc.querySelector("[data-branch-one-label]").textContent).toMatch(/\(facultatif\)$/);
    }
    expect(titles.size).toBe(9);
  });
});

describe("SITE-02E : offre issue d'un lien précédent", () => {
  it("?type=collectivite puis ?type=mariage sans offre : l'intention collectivités ne persiste pas", async () => {
    const first = boot("?type=collectivite");
    expect(first.offer()).toBe("collectivites");
    const second = boot("?type=mariage", first.stored());
    expect(second.checked()).toBe("créer un site événementiel");
    expect(second.offer()).toBe("autre");
    expect(second.form.elements.goal.value).toBe("");
    expect((await payloadFor(second)).offer_intent).toBe("autre");
  });
});
