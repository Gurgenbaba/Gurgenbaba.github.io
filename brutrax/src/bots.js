// Bots: sehen, zielen mit Vorhalt, fahren über das Wegenetz, nutzen Kisten und Wetter.
import { Vector3 as V } from 'three';
import { geschuetze, weltOrt } from './koloss.js';
import { skillBot, eroBot, fahneBot } from './skills.js';
const wi = a => Math.atan2(Math.sin(a), Math.cos(a)), f = new V(), z = new V();
export function denke(K, p, dt) {
  const b = p.kopf, S = K.S, W = p.W, k = K.k; b.t = (b.t ?? K.w() * .4) - dt; b.wt = (b.wt ?? 0) - dt; b.r = (b.r ?? K.w() * 9) + dt;
  if (b.t <= 0) {
    b.t = .22 + K.w() * .2; let best = null, bw = -1e9;
    const seh = K.zone ? (K.t < 45 ? 8 : 15 + K.zone.ph * 8) : 999, letz = p.letzter && K.t - p.letzter[1] < 4 ? p.letzter[0] : null;
    for (const o of K.pz) { if (o.tot || !K.feind(p, o) || o.schutz > .4) continue; const d = o.p.distanceTo(p.p); if (d > seh && o !== letz) continue; const s = !(o.nebel > 0 && d > 8) && !o.schirm && k.sicht(p.p.x, p.p.y + 1.3, p.p.z, o.p.x, o.p.y + .9, o.p.z), w = (o.koloss ? 22 - d * .5 : -d) - (s ? 0 : 45) - (o.koloss ? 0 : o.hp * .12) + (o === b.ziel ? 14 : 0) + (p.letzter && p.letzter[0] === o && K.t - p.letzter[1] < 3 ? 18 : 0); if (w > bw) { bw = w; best = o; b.neu = s; } }
    if (best !== b.ziel) { b.ziel = best; b.seit = K.t; } if (b.neu && !b.sieht) b.seit = K.t; b.sieht = b.neu; if (K.t > 8) skillBot(K, p, best, best ? best.p.distanceTo(p.p) : 99, b.sieht);
  }
  const o = b.ziel && !b.ziel.tot ? b.ziel : null, d = o ? Math.max(2, o.p.distanceTo(p.p) - (o.koloss ? 6 : 0)) : 99;
  if (b.wt <= 0) {
    b.wt = 1.3 + K.w(); let gx, gz; const kiste = (typ, max) => { let r = null, m = max; for (const c of K.kisten) if (typ.includes(c.typ) && c.hoch < 14) { const e = Math.hypot(c.x - p.p.x, c.z - p.p.z); if (e < m) { m = e; r = c; } } return r; };
    const T = K.tornado, c = p.hp < p.F.hp * .45 ? kiste(['flick'], 90) : kiste(['auge', 'wumms', 'turbo', 'flick', 'platte', 'stufe'], K.zone ? 70 : b.mut ?? (b.mut = 22 + K.w() * 25));
    const Z = K.zone, zd = Z ? Math.hypot(p.p.x - Z.nx, p.p.z - Z.nz) : 0; if (Z && zd > Math.max(4, Z.nr * .8) && (Z.zu || Z.t < 14)) { const a = K.w() * 6.28, r = K.w() * Z.nr * .6; gx = Z.nx + Math.sin(a) * r; gz = Z.nz + Math.cos(a) * r; }
    else if (K.lage === 'lawine' && k.hoch(p.p.x, p.p.z) < 5) { let m = 1e9; for (const q of k.frei) if (k.hoch(q[0], q[1]) > 5.6) { const e = Math.hypot(q[0] - p.p.x, q[1] - p.p.z) + K.w() * 14; if (e < m) { m = e; gx = q[0]; gz = q[1]; } } }
    else if (T && Math.hypot(T.x - p.p.x, T.z - p.p.z) < 27) { const a = Math.atan2(p.p.x - T.x, p.p.z - T.z) + .5; gx = p.p.x + Math.sin(a) * 34; gz = p.p.z + Math.cos(a) * 34; }
    else if (K.fa && p.team < 2 && (K.fa[1 - p.team].tr === p || K.fa[p.team].liegt || K.w() < (p.hp < p.F.hp * .45 && c ? .3 : .85))) { [gx, gz] = fahneBot(K, p); if (!k.offen(gx, gz)) gx = undefined; }
    else if (c) { gx = c.x; gz = c.z; }
    else if (K.ero && K.w() < .8) { [gx, gz] = eroBot(K, p); if (!k.offen(gx, gz)) { const e = K.ero[p.ez]; gx = e.x; gz = e.z; } }
    else if (o) {
      if (!b.sieht) { gx = o.p.x; gz = o.p.z; }
      else { let bw = 1e9; for (let i = 0; i < 7; i++) { const a = K.w() * 6.28, r = W.weit * (.65 + K.w() * .5) + (o.koloss ? 11 : 0), x = o.p.x + Math.sin(a) * r, y = o.p.z + Math.cos(a) * r; if (Math.abs(x) > 88 || Math.abs(y) > 88 || !k.offen(x, y)) continue; const h = k.hoch(x, y); if (h < K.wasser + .3) continue; const w = Math.hypot(x - p.p.x, y - p.p.z) - (k.sicht(x, h + 2, y, o.p.x, o.p.y + 1, o.p.z) ? 30 : 0) - h * 1.5; if (w < bw) { bw = w; gx = x; gz = y; } } }
    }
    if (gx === undefined) { const q = k.frei[K.w() * k.frei.length | 0]; gx = q[0]; gz = q[1]; }
    p.wegL = k.weg(p.p.x, p.p.z, gx, gz, v => (k.nh[v] < K.wasser + .2 && !p.F.schwebt ? 9 : 0) + (T && Math.hypot(-94 + v % 48 * 4 - T.x, -94 + (v / 48 | 0) * 4 - T.z) < 18 ? 9 : 0));
  }
  // Fahren
  const E = p.ein; let q = p.wegL && p.wegL[0]; while (q && Math.hypot(q[0] - p.p.x, q[1] - p.p.z) < 5.5) { p.wegL.shift(); q = p.wegL[0]; }
  f.set(0, 0, 1).applyQuaternion(p.q); const y = Math.atan2(f.x, f.z);
  if (q) { const e = p.wegL[1] || q, a = wi(Math.atan2((q[0] + e[0]) / 2 - p.p.x, (q[1] + e[1]) / 2 - p.p.z) - y), rw = b.sieht && Math.abs(a) > 2.3 && p.wegL.length < 5; if (rw) { E.gas = -1; const u = wi(a + Math.PI); E.lenk = Math.max(-1, Math.min(1, -u * 2)); } else { E.gas = Math.abs(a) > 1.9 ? 0 : Math.abs(a) > 1.1 ? .6 : 1; E.lenk = Math.max(-1, Math.min(1, -a * 1.7 + p.w.y * .4)); } }
  else { E.gas = Math.sin(b.r * .8) > 0 ? 1 : -1; E.lenk = Math.sin(b.r * .5) * .5; }
  if (Math.abs(E.gas) > .4 && p.v.lengthSq() < .7 && Math.abs(p.w.y) < .25 && p.kontakt > .3) b.fest = (b.fest || 0) + dt; else b.fest = Math.max(0, (b.fest || 0) - dt * 2);
  if (b.fest > 1.5) { b.los = 1.5; b.fest = 0; b.ld = K.w() < .5 ? 1 : -1; b.wt = .9; } if (b.los > 0) { b.los -= dt; E.gas = -1; E.lenk = b.ld; }
  // Zielen
  E.feuer = false; if (o) {
    const tt = W.v ? d / W.v * (p.waffe === 'mine' ? 1.25 : 1) : 0, e = S.fehler * (.35 + d / 55) * (1 + o.v.length() * .03); z.copy(o.p).addScaledVector(o.v, tt * .95); z.y += ['donner', 'rak', 'mine'].includes(p.waffe) ? 0 : .6; if (o.koloss) { let m = 1e9, t = null; for (const e of geschuetze(o)) if (!e.ab) { weltOrt(K, o, e, f); const q = f.distanceTo(p.p); if (q < m) { m = q; t = e; } } if (t) weltOrt(K, o, t, z).addScaledVector(o.v, tt * .9).setY(z.y + .9); } z.x += Math.sin(b.r * 1.7 + p.id) * e; z.z += Math.cos(b.r * 1.3 + p.id * 2) * e; z.y += Math.sin(b.r * 2.1) * e * .25;
    E.ziel.lerp(z, 1 - Math.exp(-4.2 * dt)); a: { if (!b.sieht || K.t - b.seit < S.reakt) break a; f.copy(E.ziel).sub(p.muend); const L = f.length(); f.normalize(); if (d > ({ boe: 20, haken: 52, kugel: 40, flamm: 16 * p.weite, mine: 40 }[p.waffe] || 95)) break a; if (f.dot(p.rohr) < (L < 14 ? .93 : .985)) break a; if (p.pa && p.pt < 1 && d > 16) break a; if (S.feuer < 1 && !(p.auf > 0) && Math.sin(b.r * 3.1) > S.feuer * 2 - 1) break a; E.feuer = !W.hitze || p.hitze < .9; }
  } else { E.ziel.set(p.p.x + Math.sin(y) * 30, p.p.y + 1, p.p.z + Math.cos(y) * 30); }
  if (p.bonus && o && b.sieht && d < 60 && K.w() < .03) E.extra = true;
  E.kraft = p.cd <= 0 && (p.fahr === 'kiebitz' ? Math.abs(E.lenk) < .15 && E.gas > .8 && p.wegL && p.wegL.length > 5 && K.w() < .03 : p.fahr === 'skorpion' ? E.gas > .8 && p.wegL && p.wegL.length > 4 && K.w() < .03 : p.fahr === 'hydra' ? p.kt[0] > 0 || p.kt[1] > 0 : p.fahr === 'dolch' ? d < 20 && b.sieht : p.fahr === 'schakal' ? b.sieht && E.feuer && p.lade < .15 : p.fahr === 'bollwerk' ? p.hp < p.F.hp * .55 : p.fahr === 'dachs' || p.fahr === 'flunder' ? K.t - (p.lt || -9) < .4 && p.hp < p.F.hp * .7 : d < 9 && K.w() < .1);
}
