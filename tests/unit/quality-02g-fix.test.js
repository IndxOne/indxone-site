// @vitest-environment node
// SITE-02G-FIX : CSP script-src sans 'unsafe-inline', artefact publié, politique de confidentialité.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const { buildSite } = require("../../scripts/build.js");
const root = path.resolve(import.meta.dirname, "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const csp = read("netlify.toml").match(/Content-Security-Policy = "([^"]*)"/)[1];
const directive = (name) => (csp.split(";").map((d) => d.trim()).find((d) => d.startsWith(name + " ")) || "").split(/\s+/).slice(1);

describe("P2-3 — CSP", () => {
  it("script-src : 'self' + plausible.io uniquement, sans unsafe-inline ni unsafe-eval", () => {
    expect(directive("script-src")).toEqual(["'self'", "https://plausible.io"]);
  });
  it("le périmètre reste limité à script-src (style-src et autres directives inchangés)", () => {
    expect(directive("style-src")).toEqual(["'self'", "'unsafe-inline'"]);
    expect(directive("default-src")).toEqual(["'self'"]);
    expect(directive("connect-src")).toEqual(["'self'", "https://plausible.io"]);
    expect(directive("font-src")).toEqual(["'self'"]);
    expect(directive("object-src")).toEqual(["'none'"]);
    expect(directive("frame-ancestors")).toEqual(["'self'"]);
    expect(directive("form-action")).toEqual(["'self'"]);
    expect(directive("base-uri")).toEqual(["'self'"]);
  });
});

describe("artefact publié (build réel)", () => {
  let dist;
  const pages = [];
  beforeAll(async () => {
    dist = fs.mkdtempSync(path.join(os.tmpdir(), "indxone-fix-"));
    await buildSite({ root, dist });
    const walk = (dir) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (e.name.endsWith(".html")) pages.push(p);
      }
    };
    walk(dist);
  }, 120000);
  afterAll(() => fs.rmSync(dist, { recursive: true, force: true }));

  it("aucun script inline exécutable, gestionnaire on*= ni URL javascript: (compatible CSP sans unsafe-inline)", () => {
    expect(pages.length).toBeGreaterThanOrEqual(11);
    for (const page of pages) {
      const html = fs.readFileSync(page, "utf8");
      const rel = path.relative(dist, page);
      for (const [, attrs, body] of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
        const a = attrs || "";
        if (/type="application\/ld\+json"/.test(a)) continue;
        expect(/\ssrc="/.test(a) && body.trim() === "", `${rel} : script inline`).toBe(true);
      }
      expect(/\son[a-z]+\s*=/i.test(html.replace(/<script[\s\S]*?<\/script>/g, "")), `${rel} : gestionnaire on*`).toBe(false);
      expect(/href\s*=\s*["']\s*javascript:/i.test(html), `${rel} : javascript:`).toBe(false);
    }
  });

  it("les sources externes de scripts se limitent à plausible.io, JSON-LD valides", () => {
    for (const page of pages) {
      const html = fs.readFileSync(page, "utf8");
      for (const [, src] of html.matchAll(/<script[^>]*\ssrc="(https?:[^"]+)"/g)) expect(src).toBe("https://plausible.io/js/script.js");
      for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) expect(() => JSON.parse(json)).not.toThrow();
    }
  });

  it("README techniques exclus, licences OFL et polices conservées", () => {
    const files = [];
    const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : files.push(path.relative(dist, path.join(dir, e.name)))));
    walk(dist);
    expect(files.filter((f) => /(^|\/)readme(\.[a-z]+)?$/i.test(f))).toEqual([]);
    expect(files).toContain("fonts/OFL-Sora.txt");
    expect(files).toContain("fonts/OFL-DM-Serif-Display.txt");
    expect(files.filter((f) => f.endsWith(".woff2"))).toHaveLength(3);
    // Le README reste dans les sources du dépôt.
    expect(fs.existsSync(path.join(root, "fonts/README.md"))).toBe(true);
  });
});

describe("P2-2 — politique de confidentialité", () => {
  const html = read("politique-confidentialite.html");
  const text = html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
  it("ne cite plus Google Fonts et le dit explicitement pour les polices", () => {
    expect(text).not.toMatch(/Google Fonts/i);
    expect(text).toContain("aucune requ");
  });
  it("documente le formulaire guidé et le brouillon local sans inventer de durée", () => {
    expect(html).toContain("/votre-idee/");
    expect(text).toContain("Brouillon enregistr");
    expect(text).toContain("stockage local");
    expect(text).toContain("pas de date d'expiration automatique");
    expect(text).toContain("supprim");
    expect(text).toContain("Il ne contient pas votre consentement");
    expect(text).toMatch(/Aucune suppression automatique de cet enregistrement n'est programm/);
    // Aucune durée chiffrée nouvelle : seules les durées historiques de la section 5 existent.
    const added = text.slice(text.indexOf("Formulaire guid"), text.indexOf("Utilisation des donn"));
    expect(added).not.toMatch(/\b\d+\s*(jours?|mois|ans?|heures?)\b/i);
    expect(added).not.toMatch(/conforme au RGPD|garanti|certifi/i);
  });
  it("date de révision actualisée", () => {
    expect(html).toContain("Derni&egrave;re mise &agrave; jour : D&eacute;cembre 2026");
    expect(html).not.toContain("Juin 2026");
  });
});
