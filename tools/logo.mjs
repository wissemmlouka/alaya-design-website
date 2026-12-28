// Trace le mot « ALAYA DESIGN » du logo publié par la marque en SVG.
import sharp from 'sharp'; import potrace from 'potrace'; import { writeFileSync } from 'node:fs';
const src = process.argv[2];
const blanc = { input: { create: { width: 34, height: 90, channels: 3, background: '#fff' } }, left: 72, top: 242 };
const propre = await sharp(src).composite([blanc]).png().toBuffer();
const buf = await sharp(propre).extract({ left: 72, top: 152, width: 350, height: 130 }).resize({ width: 1050, kernel: 'lanczos3' }).greyscale().png().toBuffer();
potrace.trace(buf, { threshold: 128, turdSize: 20, optTolerance: 1.2, color: 'currentColor' }, (e, svg) => {
  if (e) throw e; const d = svg.match(/ d="([^"]+)"/)[1].replace(/(\d+)\.(\d)\d*/g, '$1.$2');
  writeFileSync('public/logo.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1050 390"><path fill-rule="evenodd" d="${d}"/></svg>`); console.log(d.length);
});
