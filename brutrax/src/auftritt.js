// Turnier-Auftritt: Teamvorstellung mit Kamerafahrt, Wiederholung des letzten Abschusses
import * as T from 'three';
import { FAHR, WAFFE } from './regeln.js';
import { el } from './buch.js';
const V = T.Vector3, a = new V(), b = new V(), kl = (x, u, o) => Math.max(u, Math.min(o, x)), $ = i => document.getElementById(i);
// ---------- Vorstellung ----------
export class Vorstellung {
  constructor(K, S, ich, H, karte, modus) {
    this.K = K; this.t = 0; this.ich = ich; this.auge = !!K.zone; this.L = this.auge ? 4 : 6.4; this.n = 4;
    const k = p => { const e = el('div', 'vk' + (p === ich ? ' ich' : '')); e.append(H.bild('F' + p.fahr), el('b', '', p === ich ? 'DU' : p.name), el('small', '', `${FAHR[p.fahr].name}, ${WAFFE[p.waffe].name}`)); return e; }, P = K.pz.filter(p => !p.boss);
    $('vK').textContent = karte; $('vM').textContent = modus; const f = $('vF'); const jg = S.modus === 'jagd'; f.className = (S.modus === 'team' || S.modus === 'ero' || S.modus === 'fahne') || jg ? 'duell' : 'alle';
    f.replaceChildren(...jg ? [el('div', 'vt t0', null, el('h3', '', 'Ihr fünf'), ...P.filter(p => !p.team).map(k)), el('div', 'vs', 'VS'), el('div', 'vt t1 chefk', null, el('h3', '', 'Der Brutrax'), el('p', '', '', ...['Vier Geschütze, zwei Schlote, ein Ofen', 'Schießt sie ab, dann ist er offen', 'Bringt fünf Helfer mit'].map(x => el('span', '', x))))] : (S.modus === 'team' || S.modus === 'ero' || S.modus === 'fahne') ? [el('div', 'vt t0', null, el('h3', '', 'Dein Team'), ...P.filter(p => !p.team).map(k)), el('div', 'vs', 'VS'), el('div', 'vt t1', null, el('h3', '', 'Gegner'), ...P.filter(p => p.team).map(k))] : P.map(k)); $('vor').hidden = false; $('vor').classList.remove('raus');
  }
  // Liefert true, solange die Vorstellung läuft
  takt(dt, c, kamera, zahl) {
    this.t += dt; const K = this.K, r = this.L - this.t; if (this.t < this.L - (this.auge ? 0 : 2.6)) { const w = .7 + this.t * .16, h = 30 - this.t * 2.2, x = Math.sin(w) * 74, z = Math.cos(w) * 74; if (c.view?.enabled) c.clearViewOffset(); c.position.set(x, Math.max(K.k.hoch(x, z) + 7, h), z); c.up.set(0, 1, 0); c.lookAt(0, 3, 0); c.fov = 52; c.updateProjectionMatrix(); return c.position; }
    if (!$('vor').hidden) { $('vor').hidden = true; } const z = kamera(dt); const n = Math.ceil(r / .86); if (n !== this.n && n > 0 && n < 4) { this.n = n; zahl(n); } return z;
  }
  get aus() { return this.t >= this.L; }
  ende() { this.t = this.L; $('vor').hidden = true; }
}
// ---------- Wiederholung ----------
export class Rekorder {
  constructor(K) { this.K = K; this.F = []; this.best = null; this.offen = null; this.N = 0; }
  merke(ev) {
    const n = this.K.pz.length, d = new Float32Array(n * 15); this.K.pz.forEach((p, i) => { d.set([p.p.x, p.p.y, p.p.z, p.q.x, p.q.y, p.q.z, p.q.w, p.v.x, p.v.y, p.v.z, p.turm, p.nick, p.hp, p.tot > 0 ? 1 : 0, p.kontakt], i * 15); });
    this.F.push({ d, s: this.K.schuss.map(b => ({ id: b.id, w: b.w, von: b.von, p: b.p.clone(), v: b.v.clone(), fx: b.fx, fest: b.fest, rest: b.rest })), ev: ev.slice() }); if (this.F.length > 170) this.F.shift(); this.N++;
    for (const e of ev) if (e.a === 'tot' && e.von && e.von !== e.p) this.offen = { bei: this.N + 48, von: e.von, p: e.p, art: e.art }; if (this.offen && this.N >= this.offen.bei) { this.best = { F: this.F.slice(-150), k: 150 - 48, ...this.offen }; if (this.best.F.length < 150) this.best.k = this.best.F.length - 48; this.offen = null; }
  }
}
export class Wiederholung {
  constructor(K, B) { Object.assign(this, { K, B, i: 0, l: -1, w: Math.random() * 6, aus: false }); K.schuss = []; K.minen = []; K.glut = []; K.tornado = null; $('wdh').hidden = false; $('wN_').textContent = B.von.name; $('wO').textContent = B.p.name; }
  takt(dt, g, ton) {
    const B = this.B, K = this.K, nah = Math.abs(this.i - B.k); this.i += dt * 60 * (nah < 16 ? .24 : .7); if (this.i >= B.F.length - 1) { this.fertig(); return; } const j = this.i | 0, f = B.F[j], h = B.F[Math.min(B.F.length - 1, j + 1)], u = this.i - j;
    K.pz.forEach((p, i) => { const o = i * 15, d = f.d, e = h.d, m = k => d[o + k] + (e[o + k] - d[o + k]) * u; p.pp = null; p.p.set(m(0), m(1), m(2)); p.q.set(m(3), m(4), m(5), m(6)).normalize(); p.v.set(m(7), m(8), m(9)); p.turm = d[o + 10]; p.nick = m(11); p.hp = d[o + 12]; p.tot = d[o + 13]; p.kontakt = d[o + 14]; p.schutz = p.schild = p.nebel = 0; p.zug = null; p.ks = null; if (p.mo) for (const k in p.mo) p.mo[k].t = 0; }); K.schuss = f.s;
    for (let q = this.l + 1; q <= j; q++) for (const e of B.F[q].ev) if (!['rein', 'lage', 'ende', 'bonus', 'auge', 'zone'].includes(e.a)) { g.ereignis(e); ton.ereignis(e, g.c, null); } this.l = j;
  }
  kamera(dt, c, K) {
    this.w += dt * .32; const v = this.B.von.p, o = this.B.p.p; a.copy(o).lerp(v, .18); a.y += 1; const d = kl(v.distanceTo(o) * .35 + 8, 9, 17) + (this.B.von.koloss || this.B.p.koloss ? 15 : 0), w = Math.atan2(v.x - o.x, v.z - o.z) + .9 + Math.sin(this.w) * .35; b.set(a.x + Math.sin(w) * d, 0, a.z + Math.cos(w) * d); b.y = Math.max(a.y + (d > 20 ? 9 : 3.2), K.k.hoch(b.x, b.z) + 1.8); if (!this.da) { this.da = 1; c.position.copy(b); } c.position.lerp(b, 1 - Math.exp(-3 * dt)); c.position.y = Math.max(c.position.y, K.k.hoch(c.position.x, c.position.z) + 1); c.up.set(0, 1, 0); c.lookAt(a); c.fov = 46; c.updateProjectionMatrix(); return a;
  }
  fertig() { this.aus = true; $('wdh').hidden = true; this.K.schuss = []; }
}
