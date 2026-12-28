// Copie de dist/ qui s'ouvre d'un double-clic sur index.html, sans serveur.
import { cpSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
const out = 'dist-hors-ligne'; cpSync('dist', out, { recursive: true });
const pages = readdirSync(out, { recursive: true }).filter((f) => f.endsWith('.html'));
for (const f of pages) {
  const r = '../'.repeat(f.split(/[\\/]/).length - 1) || './';
  let h = readFileSync(join(out, f), 'utf8').replace(/(href|src|data-3d|data-posters|data-base)="\/(?!\/)/g, `$1="${r}`).replace(/url\((["']?)\//g, `url($1${r}`)
    .replace(/(srcset="[^"]*")/g, (s) => s.replace(/(^srcset="|, )\//g, `$1${r}`)).replace(/href="(\.[^"#?]*\/)(#[^"]*)?"/g, (_, a, b = '') => `href="${a}index.html${b}"`).replace(/ crossorigin(="")?/g, '');
  writeFileSync(join(out, f), h);
}
console.log(`${pages.length} pages hors ligne`);
