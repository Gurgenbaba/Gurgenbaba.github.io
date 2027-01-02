// Schrauberei: Anbauteile frei am Panzer platzieren, anschweißen, abreißen und mit Probeschüssen testen
import * as T from 'three';
import * as M from './modelle.js';
import { TEIL, TRAG, STUECK, FAHR, WAFFE } from './regeln.js';
import { teilGeo } from './teile.js';
import { el } from './buch.js';
import { ortSetzen } from './halle.js';
const V = T.Vector3, RC = new T.Raycaster(), a = new V(), b = new V(), c = new V(), m4 = new T.Matrix4(), q = new T.Quaternion(), Y = new V(0, 1, 0), kl = (x, u, o) => Math.max(u, Math.min(o, x)), r3 = x => Math.round(x * 1000) / 1000, zz = (u, o) => u + Math.random() * (o - u);
// Ausrichtung: y aus dem Blech heraus, z möglichst nach vorn
function lage(n, dreh) { const y = a.copy(n).normalize(), z = b.set(0, 0, 1); if (Math.abs(y.z) > .85) z.set(0, y.z > 0 ? 1 : -1, 0); z.addScaledVector(y, -z.dot(y)).normalize(); c.crossVectors(y, z); return new T.Quaternion().setFromRotationMatrix(m4.makeBasis(c, y, z)).multiply(q.setFromAxisAngle(Y, dreh)); }
const teil = (i, an, p, qu, s) => ({ i, an, p: p.toArray().map(r3), q: qu.toArray().map(r3), s });
const spiegel = t => Math.abs(t.p[0]) < .12 ? null : ({ ...t, p: [-t.p[0], t.p[1], t.p[2]], q: [t.q[0], -t.q[1], -t.q[2], t.q[3]] });
// ---------- Fertige Aufbauten: für den Anfang, für Bots und für „Überrasch mich“ ----------
const netze = {}, netz = k => netze[k] ||= new T.Mesh(M.RUMPF[k] ? M.RUMPF[k]() : M.TURM[k]()[0]);
function setz(k, i, o, d, dreh = 0, s = 1) { const n = netz(k); RC.set(new V(...o), new V(...d).normalize()); RC.near = 0; RC.far = 20; const h = RC.intersectObject(n, false)[0]; if (!h) return []; const t = teil(i, M.RUMPF[k] ? 'r' : 't', h.point, lage(h.normal || h.face.normal, dreh), s), g = spiegel(t); return o[0] && g ? [t, g] : [t]; }
const RU = [
  k => [...setz(k, 'schuerze', [5, .28, 0], [-1, 0, 0]), ...setz(k, 'blech', [.5, 5, 1.35], [0, -1, 0]), ...setz(k, 'ersatz', [0, .2, 6], [0, 0, -1]), ...setz(k, 'sack', [0, 5, -1.45], [0, -1, 0])],
  k => [...setz(k, 'stachel', [.62, .1, 6], [0, 0, -1]), ...setz(k, 'duese', [0, .35, -6], [0, 0, 1]), ...setz(k, 'sack', [.95, 5, -1.2], [0, -1, 0]), ...setz(k, 'ersatz', [0, 5, 1.3], [0, -1, 0], 1.57)],
  k => [...setz(k, 'kachel', [.45, 5, 1.4], [0, -1, 0]), ...setz(k, 'schuerze', [5, .28, 0], [-1, 0, 0]), ...setz(k, 'flick', [0, 5, -1.5], [0, -1, 0], 1.57)],
  k => [...setz(k, 'schuerze', [5, .28, 0], [-1, 0, 0]), ...setz(k, 'stachel', [0, .1, 6], [0, 0, -1]), ...setz(k, 'kachel', [.5, 5, 1.3], [0, -1, 0])],
  k => [...setz(k, 'schaufel', [0, .05, 6], [0, 0, -1]), ...setz(k, 'gitter', [5, .2, -.7], [-1, 0, 0]), ...setz(k, 'lader', [0, 5, -1.5], [0, -1, 0]), ...setz(k, 'ersatz', [0, .2, -6], [0, 0, 1])],
  k => [...setz(k, 'zusatz', [0, 5, 1.5], [0, -1, 0]), ...setz(k, 'schuerze', [5, .28, 0], [-1, 0, 0]), ...setz(k, 'sack', [.55, 5, -1.4], [0, -1, 0])],
], TU = [
  k => [...setz(k, 'blech', [5, .62, -.1], [-1, 0, 0]), ...setz(k, 'sack', [.4, .6, -5], [0, 0, 1])],
  k => [...setz(k, 'kachel', [5, .62, 0], [-1, 0, 0]), ...setz(k, 'ableiter', [.45, 5, -.5], [0, -1, 0]).slice(0, 1), ...setz(k, 'sack', [0, .55, -5], [0, 0, 1])],
  k => [...setz(k, 'blech', [5, .62, .1], [-1, 0, 0]), ...setz(k, 'flick', [0, .6, -5], [0, 0, 1])],
  k => [...setz(k, 'mg', [.3, 5, -.35], [0, -1, 0], 0, .8).slice(0, 1), ...setz(k, 'optik', [-.3, 5, .1], [0, -1, 0], 0, .8).slice(0, 1), ...setz(k, 'gitter', [5, .5, -.2], [-1, 0, 0], 0, .8)],
  k => [...setz(k, 'mg', [.3, 5, -.35], [0, -1, 0], 0, .8).slice(0, 1), ...setz(k, 'sack', [.4, .6, -5], [0, 0, 1]), ...setz(k, 'optik', [-.3, 5, .1], [0, -1, 0], 0, .8).slice(0, 1)],
], SPASS = Object.keys(TEIL).filter(i => TEIL[i].art === 'spass');
const lager = {};
export function autoBau(fahr, waffe, v = 0, w = null) {
  const x = (k, i, L) => (lager[k + i] ||= L[i](k)).map(t => ({ ...t })), z = w || (() => .4), r = x(fahr, v % RU.length, RU), t = x(waffe, v % TU.length, TU);
  if (w) for (let n = 0; n < 1 + w() * 2.4; n++) { const i = SPASS[w() * SPASS.length | 0], auf = w() < .5, s = .75 + w() * .35; if (auf) t.push(...setz(waffe, i, [w() < .5 ? .001 : .35 + w() * .2, 5, .35 - w() * .9], [0, -1, 0], w() < .3 ? .5 : 0, s).slice(0, w() < .3 ? 2 : 1)); else r.push(...setz(fahr, i, [.6 + w() * .5, 5, -1.7 + w() * .7], [0, -1, 0], w() * 6.28, s).slice(0, w() < .4 ? 2 : 1)); } else t.push(...setz(waffe, 'megafon', [.35, 5, -.6], [0, -1, 0], 0, .8).slice(0, 1));
  return { r, t };
}
// Neue Formen, alte Spielstände: Teile auf das neue Blech setzen, statt sie in der Luft hängen zu lassen
function umsetzen(S) { S.an ??= {}; if (S.anV === 2) return; S.anV = 2; for (const k in S.an) { if (!FAHR[k] && !WAFFE[k]) { delete S.an[k]; continue; } S.an[k] = S.an[k].flatMap(t => { if (!TEIL[t.i] || t.an === 'o') return []; const y = new V(0, 1, 0).applyQuaternion(new T.Quaternion(...t.q)), n = netz(k); for (const d of [y, new V(0, 1, 0), new V(Math.sign(t.p[0]) || 1, 0, 0)]) { RC.set(new V(...t.p).addScaledVector(d, 2.5), d.clone().negate()); RC.near = 0; RC.far = 6; const h = RC.intersectObject(n, false)[0]; if (h) return [teil(t.i, t.an, h.point, lage(h.normal || h.face.normal, 0), t.s)]; } return []; }); } }
export function teileVon(S) { umsetzen(S); const f = S.fahr, w = S.waffe; if (!S.an[f] || !S.an[w]) { const d = autoBau(f, w); S.an[f] ??= d.r; S.an[w] ??= d.t; } return [...S.an[f], ...S.an[w]]; }
export const last = L => L.reduce((s, t) => s + (TEIL[t.i]?.w || 0), 0);

export function schrauberBauen({ S, merk, ton, halle, cv, neu }) {
  let an = 0, hand = null, dreh = 0, gr = 1, spieg = true, geist = null, geist2 = null, ziel = null, zug = null, alt = [], yaw = .75, pitch = .3, dist = 8.4, schuss = 0, wartT = 0, info = null, drin = 0, el_ = null; S.teilH ??= [];
  const H = () => halle(), g = () => H().g, pg = () => g().pz[0], pz = () => H().P[0], ort = t => t.an === 'r' ? S.fahr : S.waffe, hab = i => !TEIL[i].p || S.teilH.includes(i);
  const knacks = () => ton.piep({ f0: 300, f1: 520, l: .06, v: .12, typ: 'triangle' });
  const merkAlt = () => { alt.push(JSON.stringify([S.fahr, S.an[S.fahr], S.waffe, S.an[S.waffe]])); if (alt.length > 40) alt.shift(); };
  function neuBau() { const L = teileVon(S), p = pz(); p.setzT(L); g().anbau(pg(), p.tl); merk(); werte(); }
  function geistWeg() { for (const x of [geist, geist2]) if (x) { x.parent?.remove(x); x.material.dispose(); } geist = geist2 = ziel = null; }
  function nimm(i, s = 1, d = 0) { geistWeg(); hand = i; gr = s; dreh = d; if (i) { const f = pg().mf.u; for (const k of [0, 1]) { const m = g().stoff(f.uA.value, f.uB.value); m.u.uMu.value = f.uMu.value; const x = new T.Mesh(teilGeo(i), m); x.visible = false; x.castShadow = true; k ? geist2 = x : geist = x; } schuss = 0; } leicht(); }
  // Nur Anzeigen umstellen, nichts neu bauen: Sonst verliert der Finger die Kachel, die er gerade zieht
  function leicht() { if (!el_) return; for (const k of el_.querySelectorAll('.steile .kachel')) k.setAttribute('aria-pressed', k.dataset.i === hand); const zu = hand && !hab(hand), k = el_.querySelector('.skauf'); k.hidden = !zu; if (zu) { k.textContent = `Kaufen für ${TEIL[hand].p} Sold`; k.disabled = S.taler < TEIL[hand].p; } el_.querySelector('.sinfo').textContent = hilfe(); }
  const hilfe = () => schuss ? `Draufhalten: Klick auf den Panzer feuert mit ${WAFFE[S.waffe].name}.` : hand ? TEIL[hand].text + (TEIL[hand].w ? `. Gewicht ${TEIL[hand].w}.` : '') : 'Teil nehmen, auf den Panzer klicken, fertig. Teile am Panzer kannst du greifen und umsetzen.';
  // Was liegt unter dem Zeiger?
  function strahl(x, y) { RC.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, g().c); RC.near = 0; RC.far = 60; }
  function treffer(mitTeilen) { const G = pg(), L = [G.rumpf, G.turmB, G.rohr]; if (mitTeilen) for (const k of ['r', 't', 'o']) if (G['an_' + k]) L.push(G['an_' + k]); const h = RC.intersectObjects(L, false)[0]; if (!h) return null; const o = h.object; for (const k of ['r', 't', 'o']) if (o === G['an_' + k]) { const v = h.faceIndex * 3, e = G.tl.find(e => e.k === k && v >= e.a && v < e.a + e.n); return { h, e }; } return { h, an: o === G.rumpf ? 'r' : o === G.turmB ? 't' : 'o', o }; }
  function pruefe(L, t2) { const k = t2.an === 'r' ? 'r' : 't', da = S.an[ort(t2)]; return last(da) + last(L) <= TRAG[k] && da.length + L.length <= STUECK; }
  function zeige(x, y) {
    if (!hand) return; strahl(x, y); const f = treffer(); ziel = null; geist.visible = geist2.visible = false; if (!f) return; const n = f.h.normal || f.h.face.normal, p = f.o.worldToLocal(f.h.point.clone()), t = teil(hand, f.an, p, lage(n, dreh), gr), s = spieg ? spiegel(t) : null, L = s ? [t, s] : [t], passt = pruefe(L, t), ok = passt && hab(hand); ziel = { L, ok, w: f.h.point.clone(), n: n.clone().transformDirection(f.o.matrixWorld) };
    L.forEach((t, i) => { const G = i ? geist2 : geist, el = f.an === 'r' ? pg().rumpf : f.an === 't' ? pg().turm : pg().rohr; if (G.parent !== el) el.add(G); G.position.set(...t.p); G.quaternion.set(...t.q); G.scale.setScalar(t.s); G.visible = true; G.material.u.uTr.value = ok ? .22 : 0; G.material.emissive.set(ok ? 0 : passt ? 0x0a2a3a : 0xff1000); });
  }
  function schweiss(p, n) { const G = g(); G.licht(p.x + n.x * .4, p.y + n.y * .4, p.z + n.z * .4, 0xbfe0ff, 160, 5); for (let i = 0; i < 55; i++) G.P(1, p.x + zz(-.3, .3), p.y + zz(-.1, .1), p.z + zz(-.3, .3), n.x * zz(1, 6) + zz(-3, 3), n.y * zz(1, 6) + zz(0, 5), n.z * zz(1, 6) + zz(-3, 3), zz(.3, .9), .03, .012, i % 3 ? 0xffb860 : 0xdff0ff, 9, 14, 1); for (let i = 0; i < 5; i++) G.P(0, p.x, p.y, p.z, zz(-.5, .5), zz(.6, 1.6), zz(-.5, .5), zz(.7, 1.4), .2, .9, 0x9aa0a4, .4); G.schuett = Math.min(1, G.schuett + (G.ruhig ? .05 : .28)); pg().tr = .5; ton.ras({ l: .1, f0: 900, f1: 90, v: .7 }); ton.piep({ l: .16, f0: 190, f1: 70, v: .5, typ: 'triangle' }); for (let i = 0; i < 5; i++) ton.ras({ l: .09, f0: 7000, f1: 3500, v: .22, typ: 'highpass', t: .06 + i * .07 }); }
  function platz() { if (!ziel) return false; if (!ziel.ok) { ton.piep({ f0: 160, f1: 110, l: .16, v: .2, typ: 'square' }); sag(hab(hand) ? (S.an[ort(ziel.L[0])].length + ziel.L.length > STUECK ? 'Mehr als zwölf Teile passen da nicht dran.' : 'Zu schwer. Nimm erst etwas ab.') : 'Das ist die Vorschau. Zum Anschweißen erst kaufen.'); return false; } merkAlt(); S.an[ort(ziel.L[0])].push(...ziel.L); schweiss(ziel.w, ziel.n); S.z.schraub = (S.z.schraub || 0) + 1; neuBau(); return true; }
  function weg(e, mitPartner) { merkAlt(); const t = e.t, L = S.an[ort(t)], raus = [t]; if (mitPartner && spieg) { const s = L.find(o => o.i === t.i && o.an === t.an && Math.abs(o.p[0] + t.p[0]) < .01 && Math.abs(o.p[1] - t.p[1]) < .01 && Math.abs(o.p[2] - t.p[2]) < .01 && Math.abs(t.p[0]) > .1); if (s) raus.push(s); } S.an[ort(t)] = L.filter(o => !raus.some(r => r.i === o.i && r.p.join() === o.p.join())); return raus; }
  // ---------- Probeschuss ----------
  function feuer(x, y) {
    if (wartT > 0 || pz().tot) return; const w = S.waffe, G = g(), W = WAFFE[w]; wartT = w === 'hagel' || w === 'flamm' ? .07 : .32; strahl(x, y); const d = RC.ray.direction.clone(), G0 = pg(), p = pz(), o = G.c.position.clone().addScaledVector(d, 1.2); o.y -= .35; const f = treffer(true); a.copy(RC.ray.origin); // Ketten als Kästen, die sind keine eigenen Netze
    let ks = -1, kd = 1e9; if (!G0.schw) for (const s of [0, 1]) { const bx = new T.Box3(new V((s ? -1.48 : .82) * p.g, -1.05 * p.g, -2.4 * p.g), new V((s ? -.82 : 1.48) * p.g, .18 * p.g, 2.4 * p.g)), ray = RC.ray.clone().applyMatrix4(G0.matrixWorld.clone().invert()), h = ray.intersectBox(bx, new V()); if (h) { const l = h.applyMatrix4(G0.matrixWorld).distanceTo(RC.ray.origin); if (l < kd) { kd = l; ks = s; } } } if (f && f.h.distance < kd - .02) ks = -1; const hp = ks >= 0 ? RC.ray.at(kd, new V()) : f?.h.point.clone(), zu = hp || RC.ray.at(16, new V());
    ton.ereignis({ a: 'schuss', w, x: 0, y: 1, z: 0 }, G.c, null); const n = 16; for (let i = 0; i < n; i++) { a.lerpVectors(o, zu, i / n); G.P(1, a.x, a.y, a.z, d.x * 50, d.y * 50, d.z * 50, .12, .05, .02, 0xffb060, 9, 0); } G.licht(o.x, o.y, o.z, 0xffb060, 60, 14); if (!hp) return;
    const D = W.platz || W.dmg; setTimeout(() => { if (!an || p.tot) return; const e = { x: hp.x, y: hp.y, z: hp.z, p };
      if (f?.e && ks < 0) { const t = f.e.t; t.hp -= D; if (t.hp <= 0) { t.ab = 1; G.ereignis({ a: 'teilab', t, ...e }); ton.ereignis({ a: 'teilab', ...e }, G.c, null); } } else if (ks >= 0) { p.kh[ks] -= D; if (p.kt[ks] <= 0 && p.kh[ks] <= 0) { p.kt[ks] = 4.4; p.kh[ks] = p.khM; G.ereignis({ a: 'kette', s: ks, ...e }); ton.ereignis({ a: 'kette', ...e }, G.c, null); } } else G.loechern(pg(), hp.x, hp.y, hp.z, d, ({ hagel: .062, haken: .15, donner: .23, kugel: .19, blitz: .24, pak: .17, rak: .2, rail: .15, zwil: .09, mine: .24, flamm: .02 }[w] || .1), w !== 'hagel' && w !== 'flamm');
      if (w === 'donner' || w === 'blitz' || w === 'kugel' || w === 'rak' || w === 'mine') { G.bumm(hp.x, hp.y, hp.z, .3); ton.ereignis({ a: 'einschlag', w: 'donner', ...e }, G.c, null); } else { for (let i = 0; i < 14; i++) G.P(1, hp.x, hp.y, hp.z, zz(-5, 5) - d.x * 4, zz(0, 6), zz(-5, 5) - d.z * 4, zz(.2, .6), .035, .015, 0xffc070, 8, 14); ton.ereignis({ a: 'einschlag', w, ...e }, G.c, null); } pg().tr = .3; p.hp -= D * (f?.e ? .2 : .55);
      if (p.hp <= 0) { p.tot = 3; drin = 3; G.ereignis({ a: 'tot', p }); ton.ereignis({ a: 'tot', ...e }, G.c, null); sag('Zerstört. Der nächste rollt schon rein.'); } }, 90);
  }
  function flicken() { const p = pz(); p.tot = 0; drin = 0; p.hp = p.F.hp; p.kt.fill(0); p.kh.fill(p.khM); for (const t of p.tl) { t.ab = 0; t.hp = t.T.hp; } g().ereignis({ a: 'rein', p }); ton.ereignis({ a: 'ganz', x: 0, y: 1, z: 0 }, g().c, null); }
  // ---------- Bedienung ----------
  cv.addEventListener('pointerdown', e => {
    if (!an) return; e.preventDefault(); ton.an(); zug = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, weit: 0, art: 'dreh', kn: e.button }; if (e.button === 2) { zug.art = 'dreh'; return; }
    if (schuss) { zug.art = 'schuss'; feuer(e.clientX, e.clientY); return; } if (hand) { if (e.pointerType !== 'mouse') zug.art = 'halt'; zeige(e.clientX, e.clientY); return; }
    strahl(e.clientX, e.clientY); const f = treffer(true); if (f?.e) { zug.art = 'greif'; zug.e = f.e; }
  });
  addEventListener('pointermove', e => {
    if (!an) return; if (!zug || zug.id !== e.pointerId) { if (hand && e.target === cv) zeige(e.clientX, e.clientY); return; } const dx = e.clientX - zug.x, dy = e.clientY - zug.y; zug.x = e.clientX; zug.y = e.clientY; zug.weit += Math.hypot(dx, dy); if (zug.art === 'schuss') { if (S.waffe === 'hagel') feuer(e.clientX, e.clientY); return; } if (zug.art === 'halt' || zug.art === 'zieh') { zeige(e.clientX, e.clientY); return; }
    if (zug.art === 'kachel') { if (document.elementFromPoint(e.clientX, e.clientY) === cv) zeige(e.clientX, e.clientY); else if (geist) { geist.visible = geist2.visible = false; ziel = null; } return; }
    if (zug.art === 'greif') { if (zug.weit > 7) { const t = zug.e.t; weg(zug.e, true); neuBau(); nimm(t.i, t.s, winkel(t)); zug.art = 'zieh'; ton.ras({ l: .12, f0: 2600, f1: 500, v: .3 }); zeige(e.clientX, e.clientY); } return; }
    if (zug.weit > 5) { yaw -= dx * .008; pitch = kl(pitch + dy * .006, -.12, 1.25); if (geist) geist.visible = geist2.visible = false; }
  });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => {
    if (!an || !zug || zug.id !== e.pointerId) return; const z = zug; zug = null; if (n === 'pointercancel') return; if (z.kn === 2) { if (z.weit < 6) { strahl(e.clientX, e.clientY); const f = treffer(true); if (hand) nimm(null); else if (f?.e) abwerfen(f.e); } return; }
    if (z.art === 'zieh') { if (!platz()) { if (!ziel) wegwurf(e.clientX, e.clientY); else return; } nimm(null); return; } if (z.art === 'halt') { platz(); return; } if (z.art === 'greif') { const t = z.e.t; weg(z.e, true); neuBau(); nimm(t.i, t.s, winkel(t)); zeige(e.clientX, e.clientY); einmal = 1; return; } if (z.art === 'kachel') { if (hand && z.weit > 6 && document.elementFromPoint(e.clientX, e.clientY) === cv) { zeige(e.clientX, e.clientY); platz(); nimm(null); } return; }
    if (hand && z.weit < 6) { zeige(e.clientX, e.clientY); if (platz() && einmal) { einmal = 0; nimm(null); } }
  });
  let einmal = 0; const winkel = t => { const n = new V(0, 1, 0).applyQuaternion(q.set(...t.q)), b0 = lage(n, 0).invert().multiply(new T.Quaternion(...t.q)); return 2 * Math.atan2(b0.y, b0.w); };
  function wegwurf(x, y) { strahl(x, y); const m = new T.Mesh(teilGeo(hand), pg().mf); RC.ray.at(8, m.position); m.scale.setScalar(gr); m.castShadow = true; g().wurf(m, new V(RC.ray.direction.x * 6, 5, RC.ray.direction.z * 6), new V(zz(-9, 9), zz(-9, 9), zz(-9, 9)), 4, .25); ton.ras({ l: .15, f0: 1800, f1: 300, v: .4, t: .5 }); }
  function abwerfen(e) { const G = g(), raus = weg(e, true); for (const x of pg().tl) if (raus.some(r => r.p.join() === x.t.p.join() && r.i === x.t.i)) G.teilWurf(pg(), x); ton.ereignis({ a: 'teilab', x: 0, y: 1, z: 0 }, G.c, null); neuBau(); }
  cv.addEventListener('wheel', e => { if (!an) return; e.preventDefault(); if (hand) { dreh += Math.sign(e.deltaY) * .2618; zeige(e.clientX, e.clientY); } else dist = kl(dist * (1 + Math.sign(e.deltaY) * .09), 4, 11); }, { passive: false });
  addEventListener('keydown', e => { if (!an) return; if (e.code === 'Escape' && (hand || schuss)) { nimm(null); schuss = 0; zeichne(); e.stopImmediatePropagation(); } else if (e.code === 'KeyR') wende(1); else if (e.code === 'KeyZ' || e.code === 'KeyY' && (e.ctrlKey || e.metaKey)) zurueck(); else if (e.code === 'KeyM') { spieg = !spieg; zeichne(); } }, true);
  const wende = n => { dreh += n * .2618; if (zug || ziel) zeigNeu(); }, zeigNeu = () => { if (ziel) { const o = ziel, t0 = o.L[0], n = new V(0, 1, 0).applyQuaternion(q.set(...t0.q)), t = teil(hand, t0.an, new V(...t0.p), lage(n, dreh), gr), s = spieg ? spiegel(t) : null; o.L = s ? [t, s] : [t]; o.L.forEach((t, i) => { const G = i ? geist2 : geist; G.quaternion.set(...t.q); G.scale.setScalar(t.s); }); if (!s) geist2.visible = false; } };
  function zurueck() { const j = alt.pop(); if (!j) return; const [f, L, w, N] = JSON.parse(j); S.an[f] = L; S.an[w] = N; nimm(null); neuBau(); ton.ras({ l: .1, f0: 1500, f1: 400, v: .3 }); }
  // ---------- Seite links ----------
  const kn = (k, t, f, an_) => { const x = el('button', k, t); x.type = 'button'; x.onclick = () => { ton.an(); f(); }; if (an_ !== undefined) x.setAttribute('aria-pressed', !!an_); return x; };
  function sag(s) { info = s; if (el_) el_.querySelector('.sinfo').textContent = s; }
  function werte() { if (!el_) return; for (const [k, i] of [['r', S.fahr], ['t', S.waffe]]) { const L = S.an[i], w = last(L), z = el_.querySelector('.last' + k); z.querySelector('b').style.width = w / TRAG[k] * 100 + '%'; z.querySelector('strong').textContent = `${w} / ${TRAG[k]}`; } }
  function zeichne() { if (el_ && an) neu(); }
  function seite() {
    const x = el_ = el('div', 'schr'); teileVon(S); x.append(el('h2', '', 'Schrauberei')); x.append(el('p', 'sinfo', info || hilfe())); info = null;
    for (const [k, n] of [['r', FAHR[S.fahr].name], ['t', WAFFE[S.waffe].name]]) x.append(el('div', 'last last' + k, null, el('span', '', n), el('i', 'bk', null, el('b')), el('strong')));
    { const k = kn('gross hell skauf', '', () => { const p = TEIL[hand]?.p; if (!p || S.taler < p) return; S.taler -= p; S.teilH.push(hand); merk(); [523, 784, 1046].forEach((f, i) => ton.piep({ f0: f, f1: f, l: .2, v: .15, typ: 'triangle', t: i * .08 })); neu(); }); k.hidden = true; x.append(k); }
    x.append(el('div', 'reihe', null, kn('wahl', 'Drehen', () => wende(1)), kn('wahl', 'Kleiner', () => { gr = kl(gr - .1, .6, 1.4); zeigNeu(); }), kn('wahl', 'Größer', () => { gr = kl(gr + .1, .6, 1.4); zeigNeu(); }), kn('wahl', 'Spiegeln', () => { spieg = !spieg; zeichne(); }, spieg)));
    for (const [art, n] of [['schutz', 'Schutz'], ['kraft', 'Technik'], ['spass', 'Quatsch']]) { x.append(el('h3', '', n)); const R = el('div', 'steile'); for (const i in TEIL) { const t = TEIL[i]; if (t.art !== art) continue; const k = kn('kachel wahl' + (hab(i) ? '' : ' fehlt'), null, () => { }, hand === i); k.dataset.i = i; k.append(H().bild('A' + i), el('span', '', t.name)); if (!hab(i)) k.append(el('small', '', t.p + ' Taler')); else if (t.w) k.append(el('small', '', 'Gewicht ' + t.w)); k.onpointerdown = e => { ton.an(); knacks(); einmal = 0; nimm(hand === i ? null : i); if (hand) zug = { id: e.pointerId, x: e.clientX, y: e.clientY, weit: 0, art: 'kachel', kn: 0 }; k.releasePointerCapture?.(e.pointerId); }; k.onclick = e => { if (e.detail === 0) nimm(hand === i ? null : i); }; R.append(k); } x.append(R); }
    x.append(el('div', 'reihe', null, kn('wahl', 'Zurück nehmen', zurueck), kn('wahl', 'Überrasch mich', () => { merkAlt(); const d = autoBau(S.fahr, S.waffe, Math.random() * 12 | 0, Math.random), ok = t => hab(t.i); S.an[S.fahr] = d.r.filter(ok); S.an[S.waffe] = d.t.filter(ok); nimm(null); neuBau(); schweiss(new V(0, 2.2, 1), Y); }), kn('wahl', 'Alles ab', () => { merkAlt(); for (const e of pg().tl) g().teilWurf(pg(), e); S.an[S.fahr] = []; S.an[S.waffe] = []; nimm(null); neuBau(); ton.ereignis({ a: 'kaputt', x: 0, y: 1, z: 0 }, g().c, null); })));
    queueMicrotask(() => { werte(); const m = el_?.querySelector('.sinfo')?.textContent; leicht(); if (m && el_) el_.querySelector('.sinfo').textContent = m; }); return x;
  }
  // Schwebende Knöpfe unten rechts: Probeschuss und Reparieren
  const leiste = el('div', 'sleiste'), lk = kn('gross', 'Probeschuss', () => { const n = schuss ? 0 : 1; nimm(null); schuss = n; zust(); zeichne(); }, 0), lr = kn('gross hell', 'Flicken', () => { flicken(); }); leiste.append(lk, lr); leiste.hidden = true; document.getElementById('menue').append(leiste); const zust = () => { lk.setAttribute('aria-pressed', !!schuss); lk.textContent = schuss ? 'Feuer aus' : 'Probeschuss'; cv.style.cursor = !an ? '' : schuss ? 'crosshair' : 'grab'; };
  return {
    seite, get an() { return an; }, nimm, zeige, platz, feuer: (x, y) => { schuss = 1; wartT = 0; feuer(x, y); }, flicken, set yaw(x) { yaw = x; }, set pitch(x) { pitch = x; }, set dist(x) { dist = x; }, get hand() { return hand; }, get ziel() { return ziel; },
    start() { an = 1; schuss = 0; alt = []; leiste.hidden = false; const p = pz(); p.setzT(teileVon(S)); g().anbau(pg(), p.tl); zust(); },
    stop() { if (!an) return; an = 0; nimm(null); schuss = 0; zust(); leiste.hidden = true; el_ = null; if (pz()) flicken(); g().truemmerWeg(); },
    takt(dt) { if (!an) return; if (wartT > 0) wartT -= dt; const p = pz(); for (const s of [0, 1]) if (p.kt[s] > 0) { p.kt[s] = Math.max(0, p.kt[s] - dt); if (!p.kt[s]) ton.ereignis({ a: 'ganz', x: 0, y: 1, z: 0 }, g().c, null); } if (drin > 0 && (drin -= dt) <= 0) flicken(); lk.getAttribute('aria-pressed') !== String(!!schuss) && zust(); const hoch = innerWidth < innerHeight ? 1.5 : innerHeight < 520 ? 1.15 : 1, d = dist * hoch, y0 = 1.25, y = y0 + Math.sin(pitch) * d, r = Math.cos(pitch) * d; ortSetzen([Math.sin(yaw) * r, Math.max(.35, y), Math.cos(yaw) * r], [0, y0, 0]); },
  };
}
