// @vitest-environment node
import { readFileSync } from "node:fs";
import { JSDOM, VirtualConsole } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";

const analytics = readFileSync(new URL("../../js/analytics.js", import.meta.url), "utf8");
const form = readFileSync(new URL("../../js/votre-idee.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../../votre-idee/index.html", import.meta.url), "utf8");
const windows = [];
afterEach(() => {
  for (const w of windows.splice(0)) w.close();
});

function boot({ host = "indxone.com", plausible = true, page = "/votre-idee/" } = {}) {
  const nav = vi.fn();
  const vc = new VirtualConsole();
  vc.on("jsdomError", nav);
  const dom = new JSDOM(html, { url: `https://${host}${page}`, runScripts: "outside-only", virtualConsole: vc });
  const w = dom.window;
  windows.push(w);
  w.scrollTo = vi.fn();
  w.fetch = vi.fn();
  w.plausible = plausible ? vi.fn((name, options) => options?.callback?.()) : undefined;
  w.eval(analytics);
  w.eval(form);
  return { w, nav, form: w.document.querySelector("#idea-form"), calls: () => (w.plausible?.mock.calls || []) };
}
function fill(app, type = "créer un site") {
  const { w, form } = app;
  const radio = [...form.querySelectorAll('input[name="project-type-choice"]')].find((r) => r.value === type);
  radio.checked = true;
  radio.dispatchEvent(new w.Event("change", { bubbles: true }));
  form.elements.goal.value = "Objectif très personnel : Jean Dupont 0612345678";
  form.elements.name.value = "Dupont";
  form.elements.email.value = "jean@example.com";
  form.elements.consent.checked = true;
}
const next = (app, i) => app.form.querySelector(`[data-step="${i}"] .idea-next`).click();
async function send(app, body) {
  app.w.fetch.mockResolvedValueOnce({ ok: body.ok !== false, json: async () => body });
  app.form.dispatchEvent(new app.w.Event("submit", { bubbles: true, cancelable: true }));
  await vi.waitFor(() => expect(app.form.querySelector('button[type="submit"]').disabled).toBe(false));
}
const anchor = (app, href) => {
  const a = app.w.document.createElement("a");
  a.href = href;
  app.w.document.body.append(a);
  a.dispatchEvent(new app.w.MouseEvent("click", { bubbles: true, cancelable: true }));
};

describe("SITE-02F : événements Plausible", () => {
  it("n'émet rien hors production (Preview, local) et sans Plausible", () => {
    for (const host of ["deploy-preview-1--indxone.netlify.app", "localhost", "indxone.com.evil.test"]) {
      const app = boot({ host });
      fill(app);
      next(app, 0);
      anchor(app, "/votre-idee/?type=site");
      expect(app.calls(), host).toEqual([]);
    }
    const blocked = boot({ plausible: false });
    fill(blocked);
    expect(() => next(blocked, 0)).not.toThrow();
  });

  it("clic CTA : page, type et offre issus de listes fermées", () => {
    const app = boot({ page: "/conseil/" });
    anchor(app, "/votre-idee/?type=pilotage&offre=cadrage_si");
    expect(app.calls()).toEqual([["CTA Contact", expect.objectContaining({ props: { page: "/conseil/", type: "pilotage", offre: "cadrage_si" } })]]);
  });

  it("clic CTA : valeurs inconnues ou libres supprimées, liens externes ignorés", () => {
    const app = boot({ page: "/studio/" });
    anchor(app, "/votre-idee/?type=jean.dupont@example.com&offre=0612345678");
    expect(app.calls()[0][1].props).toEqual({ page: "/studio/" });
    anchor(app, "https://autre.test/votre-idee/?type=site");
    anchor(app, "/collectivites/");
    expect(app.calls()).toHaveLength(1);
  });

  it("parcours : démarrage une seule fois, récapitulatif, type seulement", () => {
    const app = boot();
    fill(app, "présenter une activité");
    next(app, 0);
    next(app, 1);
    next(app, 2);
    expect(app.calls().map(([name, o]) => [name, o.props])).toEqual([
      ["Parcours Demarre", { type: "activite" }],
      ["Recapitulatif Atteint", { type: "activite" }],
    ]);
  });

  it("aucune donnée personnelle ni contenu saisi dans aucun événement", async () => {
    const app = boot();
    fill(app);
    next(app, 0);
    next(app, 1);
    next(app, 2);
    await send(app, { ok: true });
    const serialized = JSON.stringify(app.calls());
    for (const secret of ["Jean", "Dupont", "0612345678", "jean@example.com", "Objectif", "votre-idee/?", "submission"])
      expect(serialized).not.toContain(secret);
    for (const [, options] of app.calls()) expect(Object.keys(options.props).every((k) => ["page", "type", "offre"].includes(k))).toBe(true);
  });

  it("conversion : seulement après confirmation réelle, jamais en simulation ni en échec", async () => {
    const simulated = boot();
    fill(simulated);
    next(simulated, 0);
    next(simulated, 1);
    next(simulated, 2);
    await send(simulated, { ok: false, simulated: true, message: "Mode Preview" });
    expect(simulated.calls().map(([n]) => n)).not.toContain("Demande Envoyee");

    const failed = boot();
    fill(failed);
    next(failed, 0);
    next(failed, 1);
    next(failed, 2);
    await send(failed, { ok: false, error: "Connexion interrompue" });
    expect(failed.calls().map(([n]) => n)).not.toContain("Demande Envoyee");

    const fallback = boot();
    fill(fallback);
    next(fallback, 0);
    next(fallback, 1);
    next(fallback, 2);
    await send(fallback, { ok: true, fallback: true });
    expect(fallback.calls().map(([n]) => n)).not.toContain("Demande Envoyee");

    const real = boot();
    fill(real);
    next(real, 0);
    next(real, 1);
    next(real, 2);
    await send(real, { ok: true });
    const sent = real.calls().filter(([n]) => n === "Demande Envoyee");
    expect(sent).toHaveLength(1);
    expect(sent[0][1].props).toEqual({ type: "site" });
  });

  it("la redirection de confirmation reste assurée si Plausible est bloqué", async () => {
    const app = boot({ plausible: false });
    fill(app);
    next(app, 0);
    next(app, 1);
    next(app, 2);
    await send(app, { ok: true });
    expect(app.nav).toHaveBeenCalledTimes(1);
  });

  it("événement hors liste fermée refusé", () => {
    const app = boot();
    expect(app.w.indxTrack("Autre Evenement", { type: "site" })).toBe(false);
    expect(app.calls()).toEqual([]);
  });
});
