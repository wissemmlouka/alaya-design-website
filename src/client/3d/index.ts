/** Scène 3D, chargée seulement quand la personne touche la chaise. */
import {
  ACESFilmicToneMapping, BoxGeometry, CanvasTexture, DirectionalLight, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Scene, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { creerChaise, type Coloris } from './chaise';

export interface Etat { coloris: Coloris; releve: boolean; range: boolean }
export interface Vue { appliquer(e: Partial<Etat>, direct?: boolean): void; rendre(): void; detruire(): void; tourner(d: number): void }

const YAW = .62, INCL = .2;
const doux = (t: number) => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

export function creerVue(canvas: HTMLCanvasElement, initial: Etat, fige = false): Vue {
  const r = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: fige });
  r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.08;
  const scene = new Scene(), pm = new PMREMGenerator(r), env = pm.fromScene(new RoomEnvironment(), .04);
  scene.environment = env.texture; scene.environmentIntensity = .72;
  const cle = new DirectionalLight('#fff', 1.5); cle.position.set(5, 11, 8); scene.add(cle);
  const cam = new PerspectiveCamera(24, 1, 1, 100);

  const ch = creerChaise(), plateau = new Group(), tout = new Group(); tout.add(ch.groupe); plateau.add(tout); scene.add(plateau);
  // ombre au sol
  const oc = document.createElement('canvas'); oc.width = oc.height = 128; const og = oc.getContext('2d')!, gr = og.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(3,20,60,.5)'); gr.addColorStop(.55, 'rgba(3,20,60,.2)'); gr.addColorStop(1, 'rgba(3,20,60,0)'); og.fillStyle = gr; og.fillRect(0, 0, 128, 128);
  const ombre = new Mesh(new PlaneGeometry(9, 9), new MeshBasicMaterial({ map: new CanvasTexture(oc), transparent: true, depthWrite: false })); ombre.rotation.x = -Math.PI / 2; ch.groupe.add(ombre);
  // bureau : le dessous du plateau est juste sous la hauteur des accoudoirs
  const bureau = new Group(), bois = new MeshStandardMaterial({ color: '#ffffff', roughness: .5, transparent: true }), pied = new MeshStandardMaterial({ color: '#0049b0', roughness: .4, transparent: true });
  const bloc = (l: number, h: number, p: number, x: number, y: number, z: number, m: MeshStandardMaterial) => { const o = new Mesh(new BoxGeometry(l, h, p), m); o.position.set(x, y, z); bureau.add(o); };
  bloc(10.5, .26, 5, 0, 7.1, 0, bois);
  for (const x of [-4.9, 4.9]) { bloc(.28, 6.95, .28, x, 3.48, -2.1, pied); bloc(.28, 6.95, .28, x, 3.48, 2.1, pied); bloc(.28, .28, 4.4, x, .16, 0, pied); }
  bureau.position.z = 5.6; bureau.visible = false; tout.add(bureau);

  const e: Etat = { ...initial };
  let yaw = YAW, incl = INCL, bras = e.releve ? 1 : 0, avance = e.range ? 1 : 0, sale = true, vivant = true, raf = 0;
  const cible = { bras, avance }, depuis = { bras, avance, yaw }; let debut = 0, attend = false; let viseYaw: number | null = null;
  ch.peindre(e.coloris);

  const poser = () => {
    ch.bras.forEach((b) => { b.rotation.x = -1.12 * bras; });
    ch.groupe.position.z = 3.7 * avance; tout.position.z = -3.9 * avance;
    bureau.visible = avance > .001; bois.opacity = pied.opacity = Math.min(1, avance * 2.5);
    const l = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height;
    cam.aspect = l / h; const d = (cam.aspect < .95 ? 29.5 / Math.max(cam.aspect, .55) * .95 : 29) * (1 + .24 * avance);
    cam.position.set(0, 5.2 + Math.sin(incl) * d, Math.cos(incl) * d); cam.lookAt(0, 5.05 - .35 * avance, 0); cam.updateProjectionMatrix();
    plateau.rotation.y = yaw;
  };
  const taille = () => { const l = canvas.clientWidth, h = canvas.clientHeight; if (!l || !h) return; r.setPixelRatio(fige ? 1 : Math.min(devicePixelRatio, 2)); r.setSize(l, h, false); sale = true; plan(); };
  const image = (t: number) => {
    raf = 0; if (!vivant) return;
    // le premier rendu peut être long sur un petit téléphone : le mouvement ne démarre qu'une fois la chaise dessinée
    if (attend) { attend = false; sale = false; poser(); r.render(scene, cam); debut = performance.now(); plan(); return; }
    if (debut) {
      const k = Math.max(0, Math.min(1, (t - debut) / 900)), q = doux(k);
      // on relève les accoudoirs avant de glisser, on ressort avant de les baisser
      const sort = cible.avance < depuis.avance, a = doux(Math.min(1, k * 1.8)), b = doux(Math.max(0, k * 1.8 - .8));
      const deux = cible.avance !== depuis.avance && cible.bras !== depuis.bras;
      bras = depuis.bras + (cible.bras - depuis.bras) * (deux ? (sort ? b : a) : q);
      avance = depuis.avance + (cible.avance - depuis.avance) * (deux ? (sort ? a : b) : q);
      if (viseYaw !== null) yaw = depuis.yaw + (viseYaw - depuis.yaw) * q;
      sale = true; if (k === 1) { debut = 0; viseYaw = null; }
    }
    if (sale) { sale = false; poser(); r.render(scene, cam); }
    if (debut) plan();
  };
  const plan = () => { if (!raf && vivant) raf = requestAnimationFrame(image); };

  // glisser pour tourner ; le défilement vertical de la page reste libre
  let px: number | null = null;
  const bas = (ev: PointerEvent) => { px = ev.clientX; canvas.setPointerCapture(ev.pointerId); };
  const bouge = (ev: PointerEvent) => { if (px === null) return; yaw += (ev.clientX - px) * .011; px = ev.clientX; viseYaw = null; sale = true; plan(); };
  const fin = () => { px = null; };
  const ro = new ResizeObserver(taille);
  if (!fige) { canvas.addEventListener('pointerdown', bas); canvas.addEventListener('pointermove', bouge); canvas.addEventListener('pointerup', fin); canvas.addEventListener('pointercancel', fin); ro.observe(canvas); taille(); }
  const tourAuPlusPres = (v: number) => v + Math.round((yaw - v) / (2 * Math.PI)) * 2 * Math.PI;

  return {
    appliquer(n, direct) {
      const avant = e.range; Object.assign(e, n); if (n.coloris) ch.peindre(n.coloris);
      depuis.bras = bras; depuis.avance = avance; depuis.yaw = yaw; cible.bras = e.releve ? 1 : 0; cible.avance = e.range ? 1 : 0;
      if (avant !== e.range) viseYaw = tourAuPlusPres(e.range ? 1.05 : YAW);
      if (direct || matchMedia('(prefers-reduced-motion: reduce)').matches) { bras = cible.bras; avance = cible.avance; if (viseYaw !== null) yaw = viseYaw; viseYaw = null; debut = 0; attend = false; }
      else attend = true;
      sale = true; if (!fige) plan();
    },
    tourner(d) { depuis.bras = bras; depuis.avance = avance; depuis.yaw = yaw; viseYaw = yaw + d; attend = true; plan(); },
    rendre() { r.setPixelRatio(1); r.setSize(canvas.width, canvas.height, false); poser(); r.render(scene, cam); },
    detruire() { vivant = false; cancelAnimationFrame(raf); ro.disconnect(); env.dispose(); pm.dispose(); r.dispose(); },
  };
}
(window as unknown as { Alaya3D: unknown }).Alaya3D = { creerVue };
