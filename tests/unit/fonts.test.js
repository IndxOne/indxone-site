import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const abs = (p) => resolve(process.cwd(), p);

const read = (p) => readFileSync(abs(p), 'utf8');
const css = read('css/fonts.css');
const toml = read('netlify.toml');

describe('polices auto-hébergées', () => {
  it('chaque @font-face pointe vers un woff2 existant avec font-display swap', () => {
    const urls = [...css.matchAll(/url\('(\/fonts\/[^']+)'\)/g)].map((m) => m[1]);
    expect(urls.length).toBe(3);
    for (const u of urls) expect(existsSync(abs(u.slice(1)))).toBe(true);
    expect((css.match(/font-display:swap/g) || []).length).toBe(3);
  });

  it('licences OFL présentes et poids total ≤ 120 Ko', () => {
    const files = readdirSync(abs('fonts'));
    expect(files).toContain('OFL-Sora.txt');
    expect(files).toContain('OFL-DM-Serif-Display.txt');
    const total = files.filter((f) => f.endsWith('.woff2')).reduce((n, f) => n + readFileSync(abs(`fonts/${f}`)).length, 0);
    expect(total).toBeLessThanOrEqual(120 * 1024);
  });

  it('aucune référence Google Fonts dans les sources ni la CSP', () => {
    for (const p of ['index.html', 'collectivites/index.html', 'produits/index.html', 'votre-idee/index.html', '_includes/head.html', '_includes/head-simple.html', '_includes/head-simple-en.html', 'netlify.toml']) {
      expect(read(p)).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
    }
    expect(toml).toMatch(/font-src 'self';/);
  });

  it('cache immutable sur /fonts/*', () => {
    expect(toml).toMatch(/for = "\/fonts\/\*"[\s\S]*immutable/);
  });
});
