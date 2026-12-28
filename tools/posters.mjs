// Images fixes de la chaise 3D, affichées avant tout chargement de la 3D.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';
const { chromium } = createRequire(process.env.PW ?? '/opt/node22/lib/node_modules/')('playwright');
mkdirSync('public/3d', { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage(); p.on('pageerror', (e) => console.log('erreur', e.message));
await p.setContent('<body></body>'); await p.addScriptTag({ content: readFileSync('public/3d.js', 'utf8') });
const W = 760, H = 836;
for (const [coloris, releve, range] of [['noir', 0, 0], ['gris', 0, 0], ['turquoise', 0, 0], ...(process.argv[2] === 'tout' ? [['turquoise', 1, 0], ['turquoise', 1, 1]] : [])]) {
  const png = await p.evaluate(([c, l, g, W, H]) => {
    const k = document.createElement('canvas'); k.width = W; k.height = H; const v = window.Alaya3D.creerVue(k, { coloris: c, releve: !!l, range: !!g }, true);
    if (g) v.appliquer({ range: false }, true), v.appliquer({ range: true }, true);
    v.rendre(); const u = k.toDataURL('image/png'); v.detruire(); return u;
  }, [coloris, releve, range, W, H]);
  const buf = Buffer.from(png.split(',')[1], 'base64'), n = `${coloris}${releve ? '-releve' : ''}${range ? '-range' : ''}`;
  if (releve) await sharp(buf).flatten({ background: '#10C0E0' }).toFile(`/tmp/a/p-${n}.png`);
  else { await sharp(buf).webp({ quality: 74, alphaQuality: 80, effort: 6 }).toFile(`public/3d/${n}.webp`); await sharp(buf).flatten({ background: '#10C0E0' }).toFile(`/tmp/a/p-${n}.png`); }
}
await b.close();
