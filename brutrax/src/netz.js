// Online: packt den Zustand der Runde zusammen und spielt ihn beim Mitspieler wieder ab. Der Server rechnet, der eigene Panzer fährt hier schon vor
import { Vector3 as V, Quaternion as Q } from 'three';
import { Kern, Panzer, DT } from './kern.js';
import { geschuetze } from './koloss.js';
import { ART, SKILL, eisAn, eisAus } from './skills.js';
const r2 = x => Math.round(x * 100), r3 = x => Math.round(x * 1000), r4 = x => Math.round(x * 10000), kl = (x, a, b) => x < a ? a : x > b ? b : x, wi = a => Math.atan2(Math.sin(a), Math.cos(a)), a1 = new V(), a2 = new V(), q1 = new Q(), q2 = new Q(), OB = new V(0, 1, 0);
const FL = ['schild', 'schutz', 'wumms', 'turbo', 'nebel', 'schirm', 'emp', 'brand'], DU = ['lade', 'hitze', 'heiss', 'cd', 'wumms', 'turbo', 'nebel', 'macht', 'schild', 'schutz', 'auf', 'emp', 'tot', 'platte', 'pt', 'frost', 'ul'];
// Nur gleiche Fassungen dürfen zusammen spielen. Bei Änderungen an Werten oder Paketen hochzählen
export const NETZ = 4;
// ---------- Server: einpacken ----------
function wert(K, v, e) {
  if (v == null || typeof v === 'string' || typeof v === 'boolean') return v; if (typeof v === 'number') return Math.round(v * 1000) / 1000; if (v.isVector3) return { V: [r2(v.x), r2(v.y), r2(v.z)] }; if (v instanceof Panzer) return { P: v.id };
  if (v.T && v.p && e.p?.tl) return { T: [e.p.id, e.p.tl.indexOf(v)] }; if (v.typ && v.hx !== undefined) return { O: K.k.dinge.indexOf(v) }; return undefined;
}
const ALLEIN = new Set(['schalt', 'heil']);
export class Packer {
  constructor(K) { this.K = K; this.da = new Map(); this.alt = {}; this.ev = []; this.krater = []; this.x = []; }
  // Nach jedem Schritt: Ereignisse einsammeln
  sammle() { for (const e of this.K.ev) { if (e.a === 'krater' && e.ok) { this.krater.push([r2(e.x), r2(e.z), r2(e.r), r2(e.tf)]); if (this.krater.length > 500) this.krater.shift(); } const o = {}; for (const k in e) { const w = k === 'a' ? e.a : wert(this.K, e[k], e); if (w !== undefined) o[k] = w; } if (ALLEIN.has(e.a)) o.nur = e.p?.id; this.ev.push(o); } this.K.ev.length = 0; }
  panzer(p) { const f = FL.reduce((s, k, i) => s | ((k === 'brand' ? p.brand : p[k] > 0) ? 1 << i : 0), 0) | (p.ein.feuer ? 256 : 0) | (p.auf > 0 ? 512 : 0) | (p.kt[0] > 0 ? 1024 : 0) | (p.kt[1] > 0 ? 2048 : 0) | (p.draussen && this.K.t - p.draussen < .2 ? 4096 : 0) | (p.tot ? 8192 : 0) | (p.wut ? 16384 : 0) | (p.frost > 0 ? 32768 : 0); if (p.tot) return [f]; return [f, r2(p.p.x), r2(p.p.y), r2(p.p.z), r4(p.q.x), r4(p.q.y), r4(p.q.z), r4(p.q.w), r2(p.v.x), r2(p.v.y), r2(p.v.z), r2(p.w.x), r2(p.w.y), r2(p.w.z), r3(p.turm), r3(p.nick), r2(p.ks[0]), r2(p.ks[1]), Math.round(p.hp * 10)]; }
  neben(p) { return [p.kills, p.tode, p.schaden | 0, p.platte | 0, p.st | 0, p.bonus | 0, p.serie | 0, p.platz > 0 ? p.platz : 0, p.bot ? 1 : 0, p.zug ? p.zug.an ? p.zug.an.id : -2 : -1, p.zug && !p.zug.an ? [r2(p.zug.m.x), r2(p.zug.m.y), r2(p.zug.m.z)] : 0, p.lv || 1, p.ex || 0]; }
  du(p) { return [...DU.map(k => r2(p[k] > 1e6 ? 1e6 : p[k] || 0)), r2(p.kt[0]), r2(p.kt[1]), r2(p.kh[0]), r2(p.kh[1]), ...['motor', 'turm', 'lade'].map(k => r2(p.mo[k].t)), p.pa ? p.pa.id : -1, r2(p.mc[0]), r2(p.mc[1])]; }
  schuss(b) { return [b.id, b.w, b.von.id, r2(b.p.x), r2(b.p.y), r2(b.p.z), r2(b.v.x), r2(b.v.y), r2(b.v.z), b.W.g, b.fest ? 1 : 0, b.rest ? r2(b.rest) : 0]; }
  // voll: alles, auch was sich nicht geändert hat, für neue Mitspieler
  bild(voll) {
    const K = this.K, o = { a: 's', t: Math.round(K.t * 1000), p: K.pz.map(p => this.panzer(p)) }, neu = (k, v) => { const s = JSON.stringify(v); if (voll || this.alt[k] !== s) { o[k] = v; if (!voll) this.alt[k] = s; } };
    const x = {}; K.pz.forEach((p, i) => { const n = this.neben(p), s = JSON.stringify(n); if (voll || this.x[i] !== s) { x[i] = n; if (!voll) this.x[i] = s; } }); if (Object.keys(x).length) o.x = x;
    if (voll) { o.s = K.schuss.map(b => this.schuss(b)); o.ab = K.pz.map(p => p.tl.map((t, i) => t.ab ? i : -1).filter(i => i >= 0)); o.kr = this.krater; } else {
      const jetzt = new Map(), s = [], u = [], w = []; for (const b of K.schuss) { const m = `${b.pr}|${b.fest ? 1 : 0}`; jetzt.set(b.id, m); const a = this.da.get(b.id); if (a === undefined) s.push(this.schuss(b)); else if (a !== m || b.zl) u.push(this.schuss(b)); } for (const i of this.da.keys()) if (!jetzt.has(i)) w.push(i); this.da = jetzt; if (s.length) o.s = s; if (u.length) o.u = u; if (w.length) o.w = w; if (this.ev.length) { o.e = this.ev; this.ev = []; }
    }
    const Z = K.zone, T = K.tornado, L = K.law, J = K.jagd; neu('g', [...K.punkte, r2(K.wasser), K.stufe, K.glatt, K.lage, Math.ceil(K.naechst), K.lebend || 0, J ? J.leben : 0, J ? J.sieg : 0, J && J.kommt > 0 ? 1 : 0]); neu('zo', Z ? [Z.x, Z.z, Z.r, Z.nx, Z.nz, Z.nr, Z.t].map(r2).concat(Z.zu) : 0); neu('to', T ? [r2(T.x), r2(T.y), r2(T.z)] : 0); neu('la', L ? [L.r, r2(L.s)] : 0);
    neu('bl', K.blitze.map(b => [r2(b.x), r2(b.z), r2(b.t), r2(b.rad)])); if (K.ero) neu('er', K.ero.map(e => [e.o, r2(e.f), e.str])); neu('zb', K.zb.map(b => [b.id, ART.indexOf(b.k), r2(b.x), r2(b.y), r2(b.z), r3(b.r), b.von.id, b.fl, b.gr > 1 ? 1 : 0])); neu('ki', K.kisten.map(c => [c.id, c.typ, r2(c.x), r2(c.y), r2(c.z), c.hoch > 0 ? 1 : 0])); neu('mi', K.minen.map(m => [m.id, r2(m.x), r2(m.y), r2(m.z), m.von.id, m.s > 0 ? 1 : 0])); neu('gl', K.glut.map(g => [r2(g.x), r2(g.y), r2(g.z), r2(g.r), Math.ceil(g.t)])); neu('ja', K.jabos.map(j => [j.id, r2(j.zx), r2(j.zz), r3(j.r), Math.round(j.t * 4) / 4]));
    if (J && !J.ko.tot) neu('ko', [r2(J.ko.stampf || 0), ...geschuetze(J.ko).flatMap(t => [r3(t.gier || 0), r3(t.neig || 0), Math.max(0, t.hp | 0)])]); return o;
  }
}
// ---------- Mitspieler: abspielen ----------
export class NetzKern extends Kern {
  // leute in Serverreihenfolge. Der eigene Panzer steht hier immer vorn und die eigene Seite ist immer Seite 0
  constructor(n, leute, ich) {
    const zu = [ich, ...leute.keys()].filter((x, i, a) => a.indexOf(x) === i), zwei = n.modus === 'team' || n.modus === 'ero' || n.modus === 'jagd', dreh = zwei && leute[ich].team === 1; super({ ...n, leute: zu.map(i => ({ ...leute[i], team: dreh && leute[i].team < 2 ? 1 - leute[i].team : leute[i].team })) });
    this.zu = zu; this.vonS = []; zu.forEach((s, l) => this.vonS[s] = l); this.dreh = dreh; this.netz_ = 1; this.takt = 0; this.hist = []; this.alter = 0; this.gleich = 0; this.ev.length = 0; this.stumm = 0; this.letzt = 0; for (const p of this.pz) { p.S_ = null; if (!p.koloss) p.tot = 9; }
  }
  P(i) { return this.pz[this.vonS[i]]; }
  melde(a, o) { if (!this.stumm || a === 'schalt') super.melde(a, o); }
  treff() { } kette() { } kratz() { } graben() { } wunde() { return 0; }
  ersetze(i, o) { const l = this.vonS[i], a = this.pz[l], p = this.pz[l] = new Panzer({ ...o, team: a.team }, l); this.stumm = 1; this.rein(p); this.stumm = 0; p.p.copy(a.p); p.q.copy(a.q); p.tot = a.tot; p.hp = Math.min(a.hp, p.F.hp); for (const k of ['kills', 'tode', 'schaden']) p[k] = 0; return p; }
  // Ein Paket vom Server einarbeiten
  nimm(o) {
    const c = x => x / 100; if (o.kr) { for (const [x, z, r, t] of o.kr) this.k.krater(c(x), c(z), c(r), c(t)); } if (Math.abs(this.t - o.t / 1000) > .25) this.t = o.t / 1000; else this.t += (o.t / 1000 - this.t) * .1;
    // Zu welchem eigenen Takt gehört dieser Stand?
    if (o.n !== undefined) { const t = o.n + o.m; this.gleich = t; this.alter = kl((this.takt - t) * DT, 0, .4); }
    o.p.forEach((d, i) => { const p = this.P(i), l = this.vonS[i], f = d[0]; if (!p) return; FL.forEach((k, j) => { const an = !!(f & 1 << j); if (k === 'brand') p.brand = an ? { t: 1 } : null; else if (l || k === 'schirm') { if (an !== p[k] > 0) p[k] = an ? 9 : 0; } }); if (l) { p.ein.feuer = !!(f & 256); p.auf = f & 512 ? Math.max(p.auf, .01) : 0; for (const s of [0, 1]) p.kt[s] = f & 1024 << s ? Math.max(p.kt[s], .95) : p.kt[s] > .9 ? .85 : p.kt[s]; } if (f & 4096) p.draussen = this.t; p.wut = f & 16384 ? 1 : 0; if (l) p.frost = f & 32768 ? 1 : 0;
      if (f & 8192) { if (!p.tot) p.tot = p.koloss ? 1e9 : 9; p.S_ = null; return; } const s = { p: new V(c(d[1]), c(d[2]), c(d[3])), q: new Q(d[4], d[5], d[6], d[7]).normalize(), v: new V(c(d[8]), c(d[9]), c(d[10])), w: new V(c(d[11]), c(d[12]), c(d[13])), turm: d[14] / 1000, nick: d[15] / 1000, ks: [c(d[16]), c(d[17])] }; p.hp = d[18] / 10;
      if (p.tot || !p.S_) { p.tot = 0; p.p.copy(s.p); p.q.copy(s.q); p.v.copy(s.v); p.w.copy(s.w); p.ks[0] = s.ks[0]; p.ks[1] = s.ks[1]; p.pp = null; if (!l) this.hist.length = 0; } p.S_ = s;
      if (!l) this.richten(p, s); });
    for (const i in o.x || {}) { const p = this.P(+i), n = o.x[i]; if (!p) continue; [p.kills, p.tode, p.schaden, , p.st, p.bonus, p.serie] = n; if (this.vonS[i]) p.platte = n[3]; p.platz = n[7] || undefined; p.lv = n[11]; p.ex = n[12]; p.bot = !!n[8]; p.zug = n[9] === -1 ? null : n[9] === -2 ? { m: new V(...n[10].map(c)), t: 1 } : { an: this.P(n[9]), t: 1 }; }
    if (o.du) { const p = this.pz[0], d = o.du; DU.forEach((k, i) => { p[k] = c(d[i]); }); const j = DU.length; p.kt[0] = c(d[j]); p.kt[1] = c(d[j + 1]); p.kh[0] = c(d[j + 2]); p.kh[1] = c(d[j + 3]); ['motor', 'turm', 'lade'].forEach((k, i) => { p.mo[k].t = c(d[j + 4 + i]); }); p.pa = d[j + 7] >= 0 ? this.P(d[j + 7]) : null; p.mc[0] = c(d[j + 8]); p.mc[1] = c(d[j + 9]); }
    for (const a of o.s || []) this.schuss.push(this.kugel(a)); for (const a of o.u || []) { const b = this.schuss.find(b => b.id === a[0]), n = this.kugel(a); if (b) Object.assign(b, { p: n.p, v: n.v, fest: n.fest, rest: n.rest }); } if (o.w) { const W = new Set(o.w); this.schuss = this.schuss.filter(b => !W.has(b.id)); }
    if (o.ab) o.ab.forEach((L, i) => { const p = this.P(i); for (const k of L) if (p.tl[k]) p.tl[k].ab = 1; p.zaehlT(); });
    if (o.g) { const g = o.g; this.punkte = this.dreh ? [g[1], g[0]] : [g[0], g[1]]; this.wasserS = c(g[2]); [, , , this.stufe, this.glatt, this.lage, this.naechst, this.lebend] = g; if (this.jagd) { this.jagd.leben = g[8]; this.jagd.sieg = g[9]; if (!g[10]) this.jagd.kommt = 0; } }
    if (o.zo) { const z = o.zo, Z = this.zone; if (Z) [Z.x, Z.z, Z.r, Z.nx, Z.nz, Z.nr, Z.t] = z.slice(0, 7).map(c), Z.zu = z[7]; } if (o.to !== undefined) { if (o.to) { const [x, y, z] = o.to.map(c); this.tS = [x, y, z]; this.tornado ||= { x, y, z, t: 0 }; } else this.tornado = this.tS = null; } if (o.la !== undefined) this.law = o.la ? { r: o.la[0], s: c(o.la[1]) } : null;
    if (o.bl) this.blitze = o.bl.map(b => ({ x: c(b[0]), z: c(b[1]), t: c(b[2]), rad: c(b[3]) })); if (o.ki) this.kisten = o.ki.map(k => { const a = this.kisten.find(x => x.id === k[0]); return { id: k[0], typ: k[1], x: c(k[2]), y: c(k[3]), z: c(k[4]), hoch: k[5] ? a ? a.hoch : 34 : 0 }; }); if (o.mi) this.minen = o.mi.map(m => ({ id: m[0], x: c(m[1]), y: c(m[2]), z: c(m[3]), von: this.P(m[4]), s: m[5] ? .7 : 0 })); if (o.gl) this.glut = o.gl.map(g => ({ x: c(g[0]), y: c(g[1]), z: c(g[2]), r: c(g[3]), t: g[4] }));
    if (o.er && this.ero) o.er.forEach((a, i) => { const e = this.ero[i], d = this.dreh; e.o = a[0] < 0 ? -1 : d ? 1 - a[0] : a[0]; e.f = c(a[1]) * (d ? -1 : 1); e.str = a[2]; });
    if (o.zb) { const alt = this.zb; this.zb = o.zb.map(a => { const b = alt.find(b => b.id === a[0]); if (b) { b.fl = a[7]; b.zx = c(a[2]); b.zz = c(a[4]); b.y = c(a[3]); return b; } const k = ART[a[1]], gr = a[8] ? 1.2 : 1, n = { id: a[0], k, gr, fl: a[7], S: gr > 1 ? { ...SKILL[k], r: SKILL[k].r * gr } : SKILL[k], x: c(a[2]), y: c(a[3]), z: c(a[4]), r: a[5] / 1000, von: this.P(a[6]), t: 0 }; n.zx = n.x; n.zz = n.z; if (k === 'eiswall') eisAn(this, n); return n; }); for (const b of alt) if (!this.zb.includes(b)) eisAus(this, b); }
    if (o.ja) this.jabos = o.ja.map(j => { const a = this.jabos.find(x => x.id === j[0]); if (a) return a; const r = j[3] / 1000, s = j[4] * 74 - 175; return { id: j[0], zx: c(j[1]), zz: c(j[2]), r, v: 74, x: c(j[1]) + Math.sin(r) * s, z: c(j[2]) + Math.cos(r) * s }; });
    if (o.ko && this.jagd) { const k = this.jagd.ko; k.stampf = c(o.ko[0]); geschuetze(k).forEach((t, i) => { t.gier = o.ko[1 + i * 3] / 1000; t.neig = o.ko[2 + i * 3] / 1000; t.hp = o.ko[3 + i * 3]; }); }
    for (const e of o.e || []) this.ereignis(e);
  }
  kugel(a) { const c = x => x / 100, von = this.P(a[2]); return { id: a[0], w: a[1], von, p: new V(c(a[3]), c(a[4]), c(a[5])), v: new V(c(a[6]), c(a[7]), c(a[8])), g: a[9], fest: a[10], rest: c(a[11]), fx: a[1] === 'mg' ? null : von?.fx, W: von?.W || {} }; }
  ereignis(e) {
    if (e.nur !== undefined && this.vonS[e.nur]) return; const o = {}; for (const k in e) { const v = e[k]; o[k] = v && typeof v === 'object' ? v.V ? new V(v.V[0] / 100, v.V[1] / 100, v.V[2] / 100) : v.P !== undefined ? this.P(v.P) : v.T ? this.P(v.T[0]).tl[v.T[1]] : v.O !== undefined ? this.k.dinge[v.O] : null : v; }
    if ((e.a === 'erobert' || e.a === 'verloren') && this.dreh) o.t = 1 - o.t; const p = o.p; if (e.a === 'krater' && e.ok) this.k.krater(e.x, e.z, e.r, e.tf); if (e.a === 'bruch') this.k.belaste(e.x, e.z, 1.01); if (e.a === 'teilab' && o.t) { o.t.ab = 1; p.zaehlT(); } if (e.a === 'rein' && p) { this.stumm = 1; const s = p.S_; if (!p.koloss) this.rein(p); else for (const t of p.tl) { t.ab = 0; t.hp = t.T.hp; } this.stumm = 0; if (s && !p.koloss) { p.p.copy(s.p); p.q.copy(s.q); p.v.copy(s.v); p.tot = 0; if (!this.vonS[e.p.P]) this.hist.length = 0; } else { p.S_ = null; p.tot = 9; } } if (e.a === 'treffer' && p) { p.lt = this.t; } if (e.a === 'kette' && p) p.kt[e.s] = 4.4; if (e.a === 'ende') this.ende = true; if (e.a === 'eis') { } o.netz = 1; if (e.a === 'rein' && p && p.p.y < -50) return; super.melde(e.a, o);
  }
  // Eigenen Panzer sanft auf den Stand des Servers ziehen
  richten(p, s) {
    const h = this.hist.find(h => h.t === this.gleich); if (!h) { if (p.p.distanceTo(s.p) > 7) { p.p.copy(s.p); p.q.copy(s.q); p.v.copy(s.v); } return; } while (this.hist.length && this.hist[0].t < this.gleich) this.hist.shift();
    a1.copy(s.p).sub(h.p); const d = a1.length(), k = d > 5 ? 1 : d > 1.2 ? .35 : .16; a1.multiplyScalar(k); a2.copy(s.v).sub(h.v).multiplyScalar(d > 5 ? 1 : .22); q1.copy(h.q).invert().premultiply(s.q); if (q1.w < 0) q1.set(-q1.x, -q1.y, -q1.z, -q1.w); q2.identity().slerp(q1, d > 5 ? 1 : .16); this.fehler = d;
    p.p.add(a1); p.v.add(a2); p.q.premultiply(q2).normalize(); for (const e of this.hist) { e.p.add(a1); e.v.add(a2); e.q.premultiply(q2); }
  }
  rohrLage(p) { const g = p.g, c = Math.cos(p.nick); p.rohr.set(Math.sin(p.turm) * c, Math.sin(p.nick), Math.cos(p.turm) * c).applyQuaternion(p.q); p.muend.set(0, .98 * g, -.1 * g).applyQuaternion(p.q).add(p.p).addScaledVector(p.rohr, 2.6 * g); }
  schritt() {
    const dt = DT, k = this.k; this.t += dt; this.takt++; this.wind.set(Math.sin(this.t * .05) * 5, 0, Math.cos(this.t * .037) * 5); if (this.wasserS !== undefined) this.wasser += kl(this.wasserS - this.wasser, -.9 * dt, .9 * dt);
    for (const p of this.pz) {
      if (p.tot) { if (p.tot < 1e5) p.tot = Math.max(.01, p.tot - dt); continue; } for (const q of ['lade', 'cd', 'schild', 'schutz', 'wumms', 'turbo', 'nebel', 'heiss', 'macht']) if (p[q] > 0 && (p === this.pz[0] || q === 'lade')) p[q] = Math.max(0, p[q] - dt);
      if (p === this.pz[0]) { this.stumm = 1; if (this.ende) { p.ein.gas = p.ein.lenk = 0; } for (let i = 0; i < 2; i++) this.fahre(p, dt / 2); this.turm(p, dt); if (p.W.auf && p.auf > 0) p.auf = Math.min(p.W.auf, p.auf + dt); this.stumm = 0; this.hist.push({ t: this.takt, p: p.p.clone(), q: p.q.clone(), v: p.v.clone() }); if (this.hist.length > 90) this.hist.shift(); continue; }
      // Die anderen: letzter Stand, weitergerechnet bis jetzt
      const s = p.S_; if (!s) continue; s.alt = (s.alt || 0) + dt; const A = Math.min(.45, this.alter + s.alt); a1.copy(s.p).addScaledVector(s.v, A); if (!p.koloss && !p.F.schwebt) a1.y = Math.max(a1.y, k.hoch(a1.x, a1.z) + .5 * p.g); p.v.copy(s.v); p.w.copy(s.w); p.p.addScaledVector(s.v, dt); if (p.p.distanceToSquared(a1) > 64) p.p.copy(a1); else p.p.lerp(a1, 1 - Math.exp(-11 * dt)); q1.set(s.w.x * A / 2, s.w.y * A / 2, s.w.z * A / 2, 0).multiply(s.q); q2.set(s.q.x + q1.x, s.q.y + q1.y, s.q.z + q1.z, s.q.w + q1.w).normalize(); p.q.slerp(q2, 1 - Math.exp(-11 * dt));
      const f = 1 - Math.exp(-20 * dt); p.turm = wi(p.turm + wi(s.turm - p.turm) * f); p.nick += (s.nick - p.nick) * f; p.ks[0] = s.ks[0]; p.ks[1] = s.ks[1]; p.ein.gas = Math.abs(s.ks[0] + s.ks[1]) > 2 ? Math.sign(s.ks[0] + s.ks[1]) : 0; if (p.auf > 0) p.auf = Math.min(p.W.auf || 1, p.auf + dt); for (const e of [0, 1]) if (p.kt[e] > 0 && p.kt[e] < .9) p.kt[e] = Math.max(0, p.kt[e] - dt); this.rohrLage(p); this.federn(p);
      p.last = Math.abs(p.ein.gas) * .6; p.dreh = .2 + Math.min(.8, Math.abs(s.ks[0] + s.ks[1]) / 2 / p.F.tempo);
    }
    for (const b of this.zb) { b.t += dt; const f = Math.min(1, 9 * dt); b.x += (b.zx - b.x) * f; b.z += (b.zz - b.z) * f; }
    this.stumm = 1; this.stoss(); this.stumm = 0;
    for (const b of this.schuss) { if (b.fest) { b.rest -= dt; if (b.an) b.p.copy(b.an.p); continue; } b.v.y -= (b.g || 0) * dt; b.p.addScaledVector(b.v, dt); } for (const b of this.blitze) b.t -= dt; for (const c of this.kisten) if (c.hoch > 0) c.hoch = Math.max(0, c.hoch - 9 * dt); for (const m of this.minen) if (m.s > 0) m.s -= dt; for (const g of this.glut) g.t = Math.max(.1, g.t - dt); for (const j of this.jabos) { j.x += Math.sin(j.r) * 74 * dt; j.z += Math.cos(j.r) * 74 * dt; }
    if (this.tornado && this.tS) for (const [i, q] of ['x', 'y', 'z'].entries()) this.tornado[q] += (this.tS[i] - this.tornado[q]) * Math.min(1, 6 * dt); if (this.law) this.law.s += 19 * dt; if (this.zone && this.zone.t > 0) this.zone.t -= dt; if (this.jagd?.kommt > 0) this.jagd.kommt -= dt;
  }
  federn(p) { if (p.koloss) { p.feder.fill(.24 * p.g); p.kontakt = 1; return; } const g = p.g; let n = 0; for (let i = 0; i < 6; i++) { a1.copy(p.rad[i]).applyQuaternion(p.q).add(p.p); const h0 = this.k.boden(a1.x, a1.z, a1.y), h = p.F.schwebt ? Math.max(h0, this.wasser) : h0, c = 1.05 * g - (a1.y - h); p.feder[i] += (kl(c, 0, .8 * g) - p.feder[i]) * .3; if (c > 0) n++; } p.kontakt = n / 6; }
}
