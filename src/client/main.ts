import type { Etat, Vue } from './3d/index';
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const base = document.documentElement.dataset.base ?? '/', local = location.protocol === 'file:';
const lien = (p: string) => base + p + (local && p.endsWith('/') ? 'index.html' : '');
const dt = (n: number) => `${n.toLocaleString('fr-FR')} DT`;
const el = (html: string) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild as HTMLElement; };
const ech = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- commande gardée dans le navigateur ---- */
interface Ligne { id: string; coloris: string; q: number }
const CLE = 'alaya-commande';
const lire = (): Ligne[] => { try { const v = JSON.parse(localStorage.getItem(CLE) ?? '[]'); return Array.isArray(v) ? v.filter((l) => typeof l?.id === 'string' && typeof l.coloris === 'string' && Number.isInteger(l.q) && l.q > 0 && l.q < 100) : []; } catch { return []; } };
const ecrire = (l: Ligne[]) => { try { localStorage.setItem(CLE, JSON.stringify(l)); } catch { /* navigation privée */ } compter(l); };
const compter = (l = lire()) => { const n = l.reduce((s, x) => s + x.q, 0), b = $('[data-compte]'); if (b) { b.textContent = String(n); b.hidden = !n; } };
let minuterie = 0;
const annoncer = (t: string, a = true) => { $('.avis')?.remove(); const n = el(`<div class="avis" role="status"><span>${ech(t)}</span>${a ? `<a href="${lien('commande/')}">Voir ma commande</a>` : ''}</div>`); document.body.append(n); clearTimeout(minuterie); minuterie = window.setTimeout(() => n.remove(), 5000); };
compter(); addEventListener('storage', () => compter()); addEventListener('pageshow', () => compter());

document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-ajout]'); if (!b) return;
  const q = b.hasAttribute('data-fiche-ajout') ? Number($('[data-qte] output')?.textContent ?? 1) : 1, id = b.dataset.ajout!, coloris = b.dataset.coloris ?? '';
  const l = lire(), x = l.find((y) => y.id === id && y.coloris === coloris); if (x) x.q = Math.min(99, x.q + q); else l.push({ id, coloris, q });
  ecrire(l); annoncer(q > 1 ? `${q} articles ajoutés` : 'Ajouté à votre commande');
});

/* ---- rangées qui défilent ---- */
$$('[data-fleches]').forEach((f) => {
  const r = document.getElementById(f.dataset.fleches!)!, bs = $$<HTMLButtonElement>('button', f);
  const maj = () => { const max = r.scrollWidth - r.clientWidth - 4; bs[0].disabled = r.scrollLeft <= 4; bs[1].disabled = r.scrollLeft >= max; f.hidden = max <= 0; };
  bs.forEach((b) => b.addEventListener('click', () => { const p = r.children[1] as HTMLElement, pas = p ? p.offsetLeft - (r.children[0] as HTMLElement).offsetLeft : r.clientWidth; r.scrollBy({ left: Number(b.dataset.sens) * pas * Math.max(1, Math.floor(r.clientWidth / pas) - 1), behavior: calme ? 'auto' : 'smooth' }); }));
  r.addEventListener('scroll', maj, { passive: true }); new ResizeObserver(maj).observe(r); maj();
});

/* ---- chaise 3D : la bibliothèque n'arrive qu'au premier geste ---- */
type Alaya = { creerVue(c: HTMLCanvasElement, e: Etat): Vue };
const scenes: { choisir(c: Etat['coloris']): void }[] = [];
let charge: Promise<Alaya> | null = null;
const charger = (src: string) => charge ??= new Promise((ok, non) => { const s = document.createElement('script'); s.src = src; s.onload = () => ok((window as unknown as { Alaya3D: Alaya }).Alaya3D); s.onerror = () => { charge = null; s.remove(); non(new Error('3D indisponible')); }; document.head.append(s); });
$$('[data-scene]').forEach((sc) => {
  const pl = $('[data-plateau]', sc)!, img = $<HTMLImageElement>('img', pl)!, bras = $('[data-bras]', sc)!, bur = $('[data-bureau]', sc)!, tour = $('[data-tourner]', sc)!;
  const etat: Etat = { coloris: 'turquoise', releve: false, range: false }; let vue: Vue | null = null, attente: Promise<Vue | null> | null = null;
  const ouvrir = () => attente ??= charger(sc.dataset['3d']!).then((A) => {
    const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); pl.append(c); pl.append(tour);
    vue = A.creerVue(c, { ...etat, releve: false, range: false }); requestAnimationFrame(() => requestAnimationFrame(() => pl.classList.add('vif'))); return vue;
  }).catch(() => { attente = null; $('canvas', pl)?.remove(); annoncer('La vue 3D ne s’ouvre pas sur cet appareil. Les photos restent disponibles.', false); return null; });
  const maj = async () => {
    bras.setAttribute('aria-pressed', String(etat.releve)); bras.textContent = etat.releve ? 'Baisser les accoudoirs' : 'Relever les accoudoirs';
    bur.setAttribute('aria-pressed', String(etat.range)); bur.textContent = etat.range ? 'Sortir la chaise' : 'Glisser sous le bureau';
    (await ouvrir())?.appliquer({ ...etat });
  };
  const choisir = (c: Etat['coloris']) => {
    etat.coloris = c; img.src = `${sc.dataset.posters}${c}.webp`; $$<HTMLInputElement>('input[name=teinte3d]', sc).forEach((i) => { i.checked = i.value === c; });
    $$('[data-suit-scene]').forEach((b) => { b.dataset.coloris = c; }); vue?.appliquer({ coloris: c });
  };
  scenes.push({ choisir });
  $$<HTMLInputElement>('input[name=teinte3d]', sc).forEach((i) => i.addEventListener('change', () => choisir(i.value as Etat['coloris'])));
  bras.addEventListener('click', () => { etat.releve = !etat.releve; if (!etat.releve) etat.range = false; void maj(); });
  bur.addEventListener('click', () => { etat.range = !etat.range; etat.releve = etat.range; void maj(); });
  tour.addEventListener('click', async () => { (await ouvrir())?.tourner(Math.PI * 2); });
  pl.addEventListener('pointerdown', () => void ouvrir(), { once: true });
  // au survol, on prend de l'avance sans rien dessiner
  sc.addEventListener('pointerenter', () => { void charger(sc.dataset['3d']!).catch(() => 0); }, { once: true });
});

/* ---- fiche produit ---- */
const fiche = $('[data-fiche]');
if (fiche) {
  const vues = $('#vues', fiche)!, vg = $$('[data-vers]', fiche), out = $('[data-qte] output', fiche)!, aj = $('[data-fiche-ajout]', fiche)!;
  const aller = (i: number) => vues.scrollTo({ left: i * vues.clientWidth, behavior: calme ? 'auto' : 'smooth' });
  vg.forEach((b) => b.addEventListener('click', () => aller(Number(b.dataset.vers))));
  vues.addEventListener('scroll', () => { const n = Math.round(vues.scrollLeft / vues.clientWidth); vg.forEach((b, i) => i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }, { passive: true });
  scenes.forEach((s) => s.choisir((aj.dataset.coloris || 'noir') as Etat['coloris']));
  $$('[data-pas]', fiche).forEach((b) => b.addEventListener('click', () => { out.textContent = String(Math.min(99, Math.max(1, Number(out.textContent) + Number(b.dataset.pas)))); }));
  $$<HTMLInputElement>('input[name=coloris]', fiche).forEach((i) => i.addEventListener('change', () => {
    aj.dataset.coloris = i.value; $('[data-nom-coloris]', fiche)!.textContent = i.getAttribute('aria-label'); scenes.forEach((s) => s.choisir(i.value as Etat['coloris']));
    const n = $$('[data-photo]', vues).findIndex((d) => d.dataset.photo === i.dataset.photo); if (n >= 0) aller(n);
  }));
}

/* ---- liste ---- */
const liste = $('[data-liste]');
if (liste) {
  const g = $('.grille-c', liste)!, cartes = $$('.carte', g), tri = $<HTMLSelectElement>('[data-tri]', liste)!;
  const maj = () => {
    const f = $<HTMLInputElement>('input[name=f]:checked', liste)!.value, s = Number(tri.value);
    const prix = (c: HTMLElement) => Number(c.dataset.prix), sans = (c: HTMLElement) => prix(c) === 99999 ? 1 : 0;
    (s ? [...cartes].sort((a, b) => sans(a) - sans(b) || s * (prix(a) - prix(b))) : cartes).forEach((c) => { c.hidden = !!f && !c.dataset.usages!.split(' ').includes(f); g.append(c); });
    $('[data-nb]', liste)!.textContent = `${cartes.filter((c) => !c.hidden).length} chaises affichées`;
  };
  liste.addEventListener('change', maj);
}

/* ---- trouver ma chaise ---- */
const tr = $('[data-trouver]');
if (tr) {
  interface C { id: string; nom: string; prix: number | null; usages: string[]; tete: boolean; accroche: string; photo: string }
  const cs = JSON.parse($('[data-chaises]', tr)!.textContent!) as C[], res = $('[data-resultat]', tr)!;
  const prix = (c: C) => c.prix ? `<span class="etiquette">${dt(c.prix)}</span>` : '<span class="etiquette muette">Prix sur demande</span>';
  $('form', tr)!.addEventListener('change', () => {
    const v = (n: string) => $<HTMLInputElement>(`input[name=${n}]:checked`, tr)!.value, us = v('usage'), tete = !!v('tete'), max = Number(v('budget')) || Infinity;
    const ok = cs.filter((c) => c.usages.includes(us) && (!tete || c.tete) && (c.prix ?? 0) <= max).sort((a, b) => a.usages.indexOf(us) - b.usages.indexOf(us) || Number(!a.prix) - Number(!b.prix));
    const c = ok[0];
    res.innerHTML = c ? `<div class="trouvee"><div class="img"><img src="${base}photos/${c.photo}-779.webp" alt=""></div><div><h3>${ech(c.nom)}</h3><p>${ech(c.accroche)}</p>${prix(c)}<br><a class="btn" href="${lien(`chaises/${c.id}/`)}">Voir cette chaise</a></div></div>${ok.length > 1 ? `<p class="aussi">Aussi possible : ${ok.slice(1, 3).map((x) => `<a href="${lien(`chaises/${x.id}/`)}">${ech(x.nom)}</a>`).join(', ')}</p>` : ''}`
      : `<h3>Aucune chaise ne réunit ces trois critères.</h3><p class="chapo">Élargissez le budget ou laissez l’appui-tête de côté, ou regardez <a href="${lien('chaises/')}">toutes les chaises</a>.</p>`;
  });
}

/* ---- commande ---- */
const cmd = $('[data-commande]');
if (cmd) {
  type P = { nom: string; prix: number | null; photo: string; coloris: Record<string, [string, string]> };
  const cat = JSON.parse($('[data-catalogue]', cmd)!.textContent!) as Record<string, P>, ul = $('[data-lignes]', cmd)!, form = $<HTMLFormElement>('form', cmd)!, err = $('[data-erreur]', cmd)!;
  const valides = () => lire().filter((l) => cat[l.id]);
  const total = (l: Ligne[]) => ({ somme: l.reduce((s, x) => s + (cat[x.id].prix ?? 0) * x.q, 0), manque: l.some((x) => !cat[x.id].prix) });
  const dessiner = () => {
    const l = valides(); $('[data-vide]', cmd)!.hidden = !!l.length; $('[data-plein]', cmd)!.hidden = !l.length;
    ul.replaceChildren(...l.map((x, i) => { const p = cat[x.id], c = p.coloris[x.coloris]; return el(`<li><img src="${base}photos/${c?.[1] ?? p.photo}-400.webp" alt="" width="86" height="102"><div><b>${ech(p.nom)}</b>${c ? `<small>${ech(c[0])}</small>` : ''}<div class="qte"><button type="button" data-i="${i}" data-d="-1" aria-label="Retirer un">−</button><output>${x.q}</output><button type="button" data-i="${i}" data-d="1" aria-label="Ajouter un">+</button></div></div><div class="prix">${p.prix ? dt(p.prix * x.q) : 'Sur demande'}<br><button class="oter" type="button" data-i="${i}" data-d="0" aria-label="Supprimer ${ech(p.nom)}">Supprimer</button></div></li>`); }));
    const t = total(l); $('[data-total]', cmd)!.textContent = t.somme ? dt(t.somme) + (t.manque ? ' + prix à confirmer' : '') : 'À confirmer';
  };
  ul.addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-d]'); if (!b) return; const l = valides(), i = Number(b.dataset.i), d = Number(b.dataset.d); if (!d || l[i].q + d < 1) l.splice(i, 1); else l[i].q = Math.min(99, l[i].q + d); ecrire(l); dessiner(); $<HTMLElement>(`[data-i="${i}"][data-d="${d}"]`, ul)?.focus(); });
  dessiner(); addEventListener('pageshow', dessiner);
  const message = (): string | null => {
    const f = new FormData(form), v = (k: string) => String(f.get(k) ?? '').trim(); let premier: HTMLElement | null = null;
    const tel = v('tel').replace(/[^\d]/g, '').replace(/^(00)?216(?=\d{8}$)/, '');
    const faux = { nom: !v('nom'), tel: !/^[2-9]\d{7}$/.test(tel), gouv: !v('gouv'), ville: !v('ville'), adresse: !v('adresse') };
    for (const [k, b] of Object.entries(faux)) { const c = form.elements.namedItem(k) as HTMLElement; c.setAttribute('aria-invalid', String(b)); if (b) premier ??= c; }
    err.hidden = !premier; if (premier) { err.textContent = faux.tel && v('tel') && !faux.nom ? 'Vérifiez le téléphone : il faut 8 chiffres, par exemple 24 900 993.' : 'Complétez les champs entourés en rouge.'; (premier as HTMLElement).focus(); return null; }
    const l = valides(), t = total(l);
    return ['Bonjour ALAYA Design, je souhaite commander :', ...l.map((x) => { const p = cat[x.id], c = p.coloris[x.coloris]; return `- ${x.q} × ${p.nom}${c ? ` (${c[0]})` : ''} : ${p.prix ? dt(p.prix * x.q) : 'prix à confirmer'}`; }), t.somme ? `Total : ${dt(t.somme)}${t.manque ? ' + prix à confirmer' : ''}, hors livraison` : '', '', `Nom : ${v('nom')}`, `Téléphone : ${tel}`, `Livraison : ${v('adresse')}, ${v('ville')}, ${v('gouv')}`, v('note') && `Précision : ${v('note')}`].filter((x, i) => x || i === l.length + 2).join('\n');
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); const m = message(); if (m) window.open(`https://wa.me/${cmd.dataset.whatsapp}?text=${encodeURIComponent(m)}`, '_blank', 'noopener'); });
  $('[data-copier]', cmd)!.addEventListener('click', async () => { const m = message(); if (!m) return; try { await navigator.clipboard.writeText(m); annoncer('Commande copiée. Collez-la dans Messenger.', false); window.open('https://m.me/ALAYA.design.0', '_blank', 'noopener'); } catch { annoncer('La copie est bloquée. Utilisez WhatsApp ou appelez-nous.', false); } });
}
