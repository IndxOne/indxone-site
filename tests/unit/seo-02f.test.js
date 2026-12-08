// @vitest-environment node
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { JSDOM } from "jsdom";

const require = createRequire(import.meta.url);
const { assembleFile } = require("../../scripts/assemble.js");
const root = path.resolve(import.meta.dirname, "../..");
const pages = {
  "/": "index.html",
  "/conseil/": "conseil/index.html",
  "/studio/": "studio/index.html",
  "/collectivites/": "collectivites/index.html",
  "/projets/": "projets/index.html",
  "/produits/": "produits/index.html",
  "/votre-idee/": "votre-idee/index.html",
  "/mentions-legales/": "mentions-legales.html",
  "/politique-confidentialite/": "politique-confidentialite.html",
  "/accessibilite/": "accessibilite/index.html",
};
const nonIndexed = { "/merci/": "merci/index.html", "/404": "404.html" };
const doc = (file) => new JSDOM(assembleFile(path.join(root, file), root)).window.document;
const meta = (d, selector) => d.querySelector(selector)?.getAttribute("content") ?? null;
const ldNodes = (d) =>
  [...d.querySelectorAll('script[type="application/ld+json"]')].flatMap((s) => {
    const data = JSON.parse(s.textContent);
    return data["@graph"] || [data];
  });
const strings = (value) =>
  typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];

describe("SITE-02F : métadonnées de chaque page indexable", () => {
  const documents = Object.fromEntries(Object.entries(pages).map(([route, file]) => [route, doc(file)]));

  it.each(Object.keys(pages))("%s : titre, description, canonique, Open Graph et Twitter complets", (route) => {
    const d = documents[route];
    const url = `https://indxone.com${route}`;
    const title = d.querySelector("title").textContent;
    expect(title).toMatch(/^INDXONE — /);
    expect(title.length).toBeLessThanOrEqual(70);
    const description = meta(d, 'meta[name="description"]');
    expect(description.length).toBeGreaterThanOrEqual(50);
    expect(description.length).toBeLessThanOrEqual(160);
    expect(d.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
    expect(d.querySelector('link[rel="canonical"]').href).toBe(url);
    expect(meta(d, 'meta[property="og:url"]')).toBe(url);
    expect(meta(d, 'meta[property="og:type"]')).toBe("website");
    expect(meta(d, 'meta[property="og:title"]')).toBe(title);
    expect(meta(d, 'meta[property="og:description"]').length).toBeGreaterThan(20);
    expect(meta(d, 'meta[property="og:image"]')).toBe("https://indxone.com/img/icon-ix.png");
    expect(meta(d, 'meta[property="og:site_name"]')).toBe("INDXONE");
    expect(meta(d, 'meta[property="og:locale"]')).toBe("fr_FR");
    expect(meta(d, 'meta[name="twitter:card"]')).toBe("summary");
    expect(meta(d, 'meta[name="twitter:title"]')).toBe(meta(d, 'meta[property="og:title"]'));
    // L'image est un carré de 512 px : aucune dimension 1200x630 inventée.
    expect(meta(d, 'meta[property="og:image:width"]')).toBeNull();
    expect(d.querySelectorAll("h1")).toHaveLength(1);
  });

  it("titres, descriptions et canoniques uniques", () => {
    for (const read of [
      (d) => d.querySelector("title").textContent,
      (d) => meta(d, 'meta[name="description"]'),
      (d) => d.querySelector('link[rel="canonical"]').href,
    ]) {
      const values = Object.values(documents).map(read);
      expect(new Set(values).size).toBe(values.length);
    }
  });

  it("confirmation et 404 : noindex, hors sitemap", () => {
    const xml = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
    for (const [route, file] of Object.entries(nonIndexed)) {
      expect(meta(doc(file), 'meta[name="robots"]'), route).toMatch(/noindex/);
      expect(xml).not.toContain(`indxone.com${route}`);
    }
  });

  it("les dates lastmod sont valides, passées et jamais plus récentes qu'aujourd'hui", () => {
    const xml = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
    for (const [, date] of xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Date.parse(date)).toBeLessThanOrEqual(Date.now());
      expect(Date.parse(date)).toBeGreaterThanOrEqual(Date.parse("2026-10-01"));
    }
  });
});

describe("SITE-02F : données structurées", () => {
  const all = Object.entries(pages).map(([route, file]) => [route, ldNodes(doc(file))]);

  it.each(all)("%s : JSON-LD valide, schema.org, sans entité HTML ni note inventée", (route, nodes) => {
    expect(nodes.length, route).toBeGreaterThan(0);
    for (const node of nodes) {
      expect(node["@type"]).toBeTruthy();
      for (const text of strings(node)) expect(text).not.toMatch(/&amp;|&lt;|&gt;|&#/);
      expect(node.aggregateRating).toBeUndefined();
      expect(node.review).toBeUndefined();
      expect(node.award).toBeUndefined();
      expect(node.telephone === undefined || route === "/mentions-legales/").toBe(true);
    }
  });

  it("type pertinent par page, URL de page cohérente avec la canonique", () => {
    const expected = {
      "/": ["WebSite"],
      "/conseil/": ["WebPage"],
      "/studio/": ["WebPage"],
      "/collectivites/": ["Service"],
      "/projets/": ["CollectionPage"],
      "/produits/": ["CollectionPage"],
      "/votre-idee/": ["ContactPage"],
      "/mentions-legales/": ["Organization"],
      "/politique-confidentialite/": ["WebPage"],
      "/accessibilite/": ["WebPage"],
    };
    for (const [route, nodes] of all) {
      expect(nodes.map((n) => n["@type"]).sort(), route).toEqual(expected[route].sort());
      for (const node of nodes) if (node["@type"] !== "Organization" && route !== "/") expect(node.url, route).toBe(`https://indxone.com${route}`);
    }
  });

  it("offres : uniquement les tarifs déjà publiés sur la page Collectivités", () => {
    for (const [route, nodes] of all) {
      const offers = nodes.filter((n) => n.offers);
      if (route === "/collectivites/") {
        expect(offers).toHaveLength(1);
        expect(offers[0].offers.map((o) => o.price)).toEqual(["1490", "3490"]);
      } else expect(offers, route).toEqual([]);
    }
  });
});

describe("SITE-02F : robots.txt", () => {
  const robots = fs.readFileSync(path.join(root, "robots.txt"), "utf8");
  it("ne bloque plus /*.html? et conserve les exclusions techniques commentées", () => {
    expect(robots).not.toMatch(/^Disallow: \/\*\.html\?/m);
    expect(robots).toMatch(/Disallow: \/\*\.json\$/);
    expect(robots).toMatch(/ne remplacent pas le contrôle d'accès/);
  });
});

describe("SITE-02F : mesure d'audience unique", () => {
  it.each([...Object.entries(pages), ...Object.entries(nonIndexed)])("%s : un seul script Plausible existant et le script maison", (route, file) => {
    const d = doc(file);
    const scripts = [...d.querySelectorAll("script[src]")].map((s) => s.getAttribute("src"));
    expect(scripts.filter((s) => s.includes("plausible.io"))).toEqual(["https://plausible.io/js/script.js"]);
    expect(scripts.filter((s) => s === "/js/analytics.js")).toHaveLength(1);
    const third = scripts.filter((s) => /^https?:/.test(s));
    expect(third).toEqual(["https://plausible.io/js/script.js"]);
  });
  it("la CSP n'est pas assouplie : seul plausible.io est autorisé en plus de 'self'", () => {
    const toml = fs.readFileSync(path.join(root, "netlify.toml"), "utf8");
    const csp = toml.match(/Content-Security-Policy = "([^"]*)"/)[1];
    expect(csp).toContain("script-src 'self' 'unsafe-inline' https://plausible.io;");
    expect(csp).toContain("connect-src 'self' https://plausible.io;");
    expect(csp.match(/https?:\/\/[^\s;]+/g).filter((h) => !h.includes("plausible.io"))).toEqual(["https:"].filter(() => false));
  });
});
