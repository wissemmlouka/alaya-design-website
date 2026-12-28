// Photos de la page Facebook/Instagram de la marque -> WebP en plusieurs largeurs.
import sharp from 'sharp'; import { readdirSync, mkdirSync, writeFileSync } from 'node:fs';
mkdirSync('public/photos', { recursive: true });
const recadre = { 'monaco-seule': { top: 0 }, 'verin-roulettes': { top: 340, height: 442 } }, tailles = {};
for (const f of readdirSync('photos')) {
  const n = f.replace(/\.png$/, ''); if (['promo-mesh', 'showroom', 'direction-cotes', 'flip-dentaire'].includes(n)) continue;
  let im = sharp(`photos/${f}`); const m = await im.metadata(), r = recadre[n] ?? {};
  const w = m.width, h = r.height ?? m.height - (r.top ?? 0);
  im = im.extract({ left: 0, top: r.top ?? 0, width: w, height: h }); const b = await im.png().toBuffer();
  for (const l of [400, 779]) await sharp(b).resize({ width: Math.min(l, w) }).webp({ quality: l === 400 ? 74 : 78, effort: 6 }).toFile(`public/photos/${n}-${l}.webp`);
  tailles[n] = [w, h];
}
writeFileSync('src/data/tailles.json', JSON.stringify(tailles));
