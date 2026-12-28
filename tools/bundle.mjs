// Scripts classiques (pas de modules) : le site s'ouvre aussi depuis un dossier, sans serveur.
import { build } from 'esbuild';
import { existsSync } from 'node:fs';
const commun = { bundle: true, minify: true, format: 'iife', target: 'es2022', legalComments: 'none', logLevel: 'warning' };
await Promise.all([['src/client/main.ts', 'public/app.js'], ['src/client/3d/index.ts', 'public/3d.js']]
  .filter(([e]) => existsSync(e)).map(([e, o]) => build({ ...commun, entryPoints: [e], outfile: o })));
