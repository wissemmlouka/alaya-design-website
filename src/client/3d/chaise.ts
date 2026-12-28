/** Chaise à accoudoirs rabattables, modelée d'après les photos de la page. Unité : 10 cm. Les proportions sont indicatives. */
import {
  BufferGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group,
  Mesh, MeshStandardMaterial, RepeatWrapping, Shape, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3,
} from 'three';

export type Coloris = 'noir' | 'gris' | 'turquoise';
export const TEINTES: Record<Coloris, { tissu: string; maille: string; coque: string }> = {
  noir: { tissu: '#0f1012', maille: '#08090b', coque: '#f4f5f6' },
  gris: { tissu: '#474e5e', maille: '#3b4250', coque: '#f4f5f6' },
  turquoise: { tissu: '#1f7f96', maille: '#2f8ea6', coque: '#bfe6d6' },
};

const PI2 = Math.PI * 2;
const se = (t: number, n: number) => [Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** (2 / n), Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** (2 / n)] as const;

/** Surface en anneaux : f(anneau, angle) donne un point. */
function anneaux(r: number, s: number, f: (i: number, t: number) => [number, number, number], uv?: (i: number, t: number) => [number, number]) {
  const p: number[] = [], u: number[] = [], ix: number[] = [];
  for (let i = 0; i <= r; i++) for (let j = 0; j <= s; j++) { const t = (j / s) * PI2; p.push(...f(i / r, t)); u.push(...(uv ? uv(i / r, t) : [j / s, i / r])); }
  for (let i = 0; i < r; i++) for (let j = 0; j < s; j++) { const a = i * (s + 1) + j, b = a + s + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals();
  return g;
}

/** Coussin arrondi : demi-largeur a, demi-profondeur b, épaisseur h. */
function coussin(a: number, b: number, h: number, n = 3, creux = 0) {
  return anneaux(26, 64, (k, t) => {
    const [cx, sz] = se(t, n);
    let e: number, y: number;
    if (k < .5) { const q = k / .5; e = q < .8 ? q / .8 * .9 : .9 + .1 * Math.sin((q - .8) / .2 * Math.PI / 2); y = h * (.5 + (1 - e * e) * .16) - (q < .8 ? 0 : h * .5 * (1 - Math.cos((q - .8) / .2 * Math.PI / 2))); }
    else { const q = (1 - k) / .5; e = q < .8 ? q / .8 * .9 : .9 + .1 * Math.sin((q - .8) / .2 * Math.PI / 2); y = -h * .5 + (q < .8 ? 0 : h * .5 * (1 - Math.cos((q - .8) / .2 * Math.PI / 2))); }
    const x = cx * a * e, z = sz * b * e;
    return [x, y - creux * Math.max(0, z / b) ** 3, -z];
  });
}

/** Tige à section variable le long de z : l(t) largeur, h(t) hauteur, y(t) centre. */
function tige(L: number, l: (t: number) => number, h: (t: number) => number, y: (t: number) => number) {
  return anneaux(18, 24, (k, t) => { const [c, s] = se(t, 2.8); return [c * l(k), y(k) + s * h(k), k * L]; });
}

/* Dossier : contour plus large en haut, bombé vers l'avant sur les côtés. */
const contour = (t: number, e = 1): [number, number, number] => {
  const [c, s] = se(t, 2.75), y = s * 2.22 * e, x = c * (2.26 + .24 * s) * e;
  return [x, y, .085 * x * x + .05 * (y + .9) ** 2 * (y < -.9 ? 1 : .25)];
};

function textureMaille() {
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const g = c.getContext('2d')!;
  g.fillStyle = '#5a5a5a'; g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = '#e2e2e2'; for (let y = 0; y < 1024; y += 9) g.fillRect(0, y, 1024, 5);
  g.fillStyle = '#b5b5b5'; for (let x = 0; x < 1024; x += 14) g.fillRect(x, 0, 2, 1024);
  // croissant plein du soutien lombaire, et bord plein
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(215, 1024); g.bezierCurveTo(190, 560, 330, 415, 512, 415); g.bezierCurveTo(694, 415, 834, 560, 809, 1024); g.fill();
  const t = new CanvasTexture(c); t.anisotropy = 8; return t;
}
function textureTissu() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { g.fillStyle = `rgba(0,0,0,${(x + y) % 8 ? .05 : .2})`; g.fillRect(x, y, 3, 2); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(26, 14); t.colorSpace = SRGBColorSpace; return t;
}

export interface Chaise { groupe: Group; bras: Group[]; haut: Group; peindre(c: Coloris): void }

export function creerChaise(): Chaise {
  const coque = new MeshStandardMaterial({ roughness: .42, metalness: 0 });
  const noir = new MeshStandardMaterial({ color: '#17181b', roughness: .55 });
  const chrome = new MeshStandardMaterial({ color: '#d5d9de', roughness: .18, metalness: 1 });
  const tissu = new MeshStandardMaterial({ roughness: .95, map: textureTissu(), side: DoubleSide });
  const maille = new MeshStandardMaterial({ roughness: .9, alphaMap: textureMaille(), transparent: true, side: DoubleSide, depthWrite: false });
  const groupe = new Group(), haut = new Group(); groupe.add(haut);
  const m = (g: BufferGeometry, mat: MeshStandardMaterial, parent: Group, x = 0, y = 0, z = 0) => { const o = new Mesh(g, mat); o.position.set(x, y, z); parent.add(o); return o; };

  // assise
  m(coussin(2.45, 2.35, .92, 3.1, .35), tissu, haut, 0, 4.55, .1);
  m(coussin(2.2, 2.1, .3, 3), coque, haut, 0, 4.06, .1);

  // dossier
  const dos = new Group(); dos.position.set(0, 7.6, -2.15); dos.rotation.x = -.17; haut.add(dos);
  m(anneaux(20, 72, (k, t) => { const [x, y] = contour(t, k * .985); return [x, y, contour(t, k)[2] * k * k]; }, (k, t) => { const [x, y] = contour(t, k * .985); return [x / 5 + .5, y / 4.5 + .5]; }), maille, dos).renderOrder = 2;
  const pts = Array.from({ length: 72 }, (_, i) => new Vector3(...contour(i / 72 * PI2)));
  m(new TubeGeometry(new CatmullRomCurve3(pts, true), 180, .13, 12, true), coque, dos);
  // support arrière
  const sup = new CatmullRomCurve3([new Vector3(0, 3.98, -1), new Vector3(0, 4, -2.3), new Vector3(0, 4.9, -2.75), new Vector3(0, 6.3, -2.62), new Vector3(0, 7.6, -2.52)]);
  const s = m(new TubeGeometry(sup, 50, .2, 16), coque, haut); s.scale.x = 2.1;

  // accoudoirs : pivot derrière l'assise
  const bras = [-1, 1].map((c) => {
    const b = new Group(); b.position.set(c * 2.72, 4.35, -1.35); haut.add(b);
    const moy = m(new CylinderGeometry(.46, .46, .42, 36), coque, b); moy.rotation.z = Math.PI / 2;
    const cap = m(new CylinderGeometry(.3, .3, .46, 32), coque, b); cap.rotation.z = Math.PI / 2;
    const f = new Shape(); // profil (z, y)
    f.moveTo(-.34, .1); f.bezierCurveTo(.1, 1.1, .5, 1.6, .55, 2.62); f.lineTo(1.75, 2.62); f.bezierCurveTo(1.35, 1.7, .95, 1, .36, -.28); f.closePath();
    const g = new ExtrudeGeometry(f, { depth: .2, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 4, curveSegments: 20 });
    g.rotateY(-Math.PI / 2); g.translate(.1, 0, 0); m(g, coque, b);
    m(coussin(.47, 1.38, .3, 2.6), coque, b, 0, 2.74, 1.25);
    return b;
  });
  m(tige(5.6, () => .2, () => .14, () => 0), coque, haut, 0, 4.1, -1.35).rotation.y = Math.PI / 2;
  haut.children[haut.children.length - 1].position.x = -2.8;

  // vérin et piètement
  m(new CylinderGeometry(.62, .8, .3, 24), noir, haut, 0, 3.8, 0);
  const lev = m(new CylinderGeometry(.06, .06, 1.7, 10), noir, haut, 1.35, 3.76, .1); lev.rotation.z = Math.PI / 2 - .12;
  m(coussin(.16, .42, .12, 2.4), noir, haut, 2.25, 3.66, .1);
  m(new CylinderGeometry(.17, .17, 1.8, 24), chrome, groupe, 0, 3, 0);
  m(new CylinderGeometry(.33, .33, 1.35, 24), coque, groupe, 0, 1.95, 0);
  m(new CylinderGeometry(.5, .56, .72, 32), coque, groupe, 0, 1.32, 0);
  const jambe = tige(3.15, (t) => .36 - .16 * t, (t) => .3 - .15 * t, (t) => -.42 * t ** 1.6);
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * PI2 + .3, j = new Group(); j.rotation.y = a; groupe.add(j);
    m(jambe, coque, j, 0, 1.35, 0);
    const r = new Group(); r.position.set(0, .34, 3); r.rotation.y = i * 1.3 + .4; j.add(r);
    m(new CylinderGeometry(.09, .09, .45, 12), noir, r, 0, .4, 0);
    for (const c of [-1, 1]) {
      const w = m(new CylinderGeometry(.34, .34, .2, 28), noir, r, c * .16, 0, -.12); w.rotation.z = Math.PI / 2;
      m(new TorusGeometry(.2, .035, 8, 28), coque, r, c * .265, 0, -.12).rotation.y = Math.PI / 2;
    }
    m(coussin(.2, .3, .3, 2.4), noir, r, 0, .3, -.1);
  }
  const peindre = (c: Coloris) => { const t = TEINTES[c]; tissu.color.set(t.tissu); maille.color.set(t.maille); coque.color.set(t.coque); };
  peindre('noir');
  return { groupe, bras, haut, peindre };
}
