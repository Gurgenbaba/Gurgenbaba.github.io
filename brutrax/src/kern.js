// Simulation mit festem Takt. Keine Grafik, keine Eingabegeräte: gleiche Eingaben ergeben die gleiche Runde.
import { Vector3 as V, Quaternion as Q } from 'three';
import { Karte, R, zufall } from './karte.js';
import { FAHR, WAFFE, SCHWER, TEIL, MODUL, PANZERUNG, KOLOSS } from './regeln.js';
import { denke } from './bots.js';
import { CREW } from './ausbau.js';
import { skillLauf, gedeckt, kombo, eroBauen, eroLauf } from './skills.js';
import { laufe, kommt, geschuetze, weltOrt } from './koloss.js';
// Lenkwaffen: So viele Sekunden muss das Fadenkreuz auf dem Gegner bleiben, bis er erfasst ist
export const PEIL = { rak: 1.4, blitz: 1.6 }, peilZeit = p => p.koloss ? 0 : p.waffe === 'rak' ? PEIL.rak * (p.fx.lenk ? .55 : 1) : p.waffe === 'zwil' ? p.fx.lenk ? 1.1 : 0 : PEIL[p.waffe] || 0;
export const DT = 1 / 60, GRAV = 21;
const kl = (x, a, b) => x < a ? a : x > b ? b : x, wi = a => Math.atan2(Math.sin(a), Math.cos(a));
const a1 = new V(), a2 = new V(), a3 = new V(), a4 = new V(), a5 = new V(), a6 = new V(), n0 = new V(), b1 = new V(), b2 = new V(), XA = new V(1, 0, 0), q2 = new Q(), q1 = new Q(), OBEN = new V(0, 1, 0);

const LANG = { pak: 3.6, boe: 2, rak: 1.6, flamm: 2.5, rail: 3.3, mine: 2 }, PAKT = new Set(['donner', 'kugel', 'rak', 'zwil', 'mine']);
const MG = { dmg: .75, rad: 0, v: 130, g: 2 };
const WEICH = new Set(['scheune', 'huette', 'holz', 'wagen', 'ballen']);
export class Panzer {
  // Wirkung der Teile, die noch dran sind
  modulNeu() { for (const k in this.mo) Object.assign(this.mo[k], { hp: this.mo[k].m, t: 0, i: 0, von: null }); this.ks[0] = this.ks[1] = 0; this.frost = 0; this.pt = this.pv = 0; this.pa = this.ps = null; this.auf = this.dz = this.emp = this.kfest = this.seit_ = 0; this.brand = null; this.rep = 0; this.rest = 0; this.faul = 0; this.gang = 1; this.schalt = this.sk = this.last = this.pf = 0; }
  setzT(L) { this.tl = L.filter(t => TEIL[t.i]).map(t => ({ ...t, T: TEIL[t.i], hp: TEIL[t.i].hp, ab: 0 })); this.zaehlT(); }
  zaehlT() { const n = this.n = { ersatz: 0, flick: 0, stachel: 0, duese: 0, ableiter: 0, mg: 0, optik: 0, lader: 0 }; for (const t of this.tl) if (!t.ab && t.i in n && n[t.i] < t.T.max) n[t.i]++; }
  constructor(o, i) {
    Object.assign(this, { id: i, name: o.name, fahr: o.fahr, waffe: o.waffe, team: o.team, bot: !!o.bot, mag: o.mag || null, mc: [0, 0], ul: 0, frost: 0, lack: o.lack || 0, deck: o.deck || 0, spur: o.spur || 0, knall: o.knall || 0, boss: !!o.boss, koloss: !!o.koloss });
    const F = this.F = { ...(o.koloss ? KOLOSS.F : FAHR[o.fahr]) }, W = this.W = { ...(o.koloss ? KOLOSS.W : WAFFE[o.waffe]) }, u = o.tu; this.weite = 1; if (F.flink) { W.lade /= F.flink; if (W.hitze) W.hitze /= F.flink; } this.fx = Object.fromEntries((o.fx || []).map(k => [k, 1])); const c = this.crew = o.crew || {}; { const x = this.fx; if (F.ruhig) W.v *= F.ruhig; if (x.flink) W.lade *= .88; if (x.kuehl) W.hitze *= .7; if (x.rad) W.rad *= 1.25; if (x.weit) { W.v *= 1.2; this.weite *= 1.2; } if (x.wucht) { W.wucht = (W.wucht || 1) * 2; W.dmg *= 1.08; } if (c.lindt) { W.v *= 1 + .12 * c.lindt; this.weite *= 1 + .08 * c.lindt; } if (c.brandt) W.lade *= 1 - .05 * c.brandt; if (c.arslan) F.cd /= 1 + .14 * c.arslan; if (c.kessler) F.cd /= 1 + .04 * c.kessler; if (c.krueger) { F.tempo *= 1 + .05 * c.krueger; F.acc *= 1 + .12 * c.krueger; } if (c.yildiz) F.wend *= 1 + .09 * c.yildiz; } if (u) { const [a, b, c, d] = u.f, [e, f, h] = u.w; F.hp = Math.round(F.hp * (1 + .025 * a)); F.tempo *= 1 + .02 * b; F.acc *= 1 + .02 * b; F.wend *= 1 + .025 * c; F.cd /= 1 + .04 * d; W.dmg *= 1 + .025 * e; W.lade /= 1 + .025 * f; W.v *= 1 + .03 * h; this.weite *= 1 + .03 * h; } if (o.boss && !o.koloss) { F.hp = 900; F.g = 1.75; F.m = 12; F.tempo = 8; F.acc = 4; F.wend = 1; W.dmg *= 1.25; W.rad *= 1.3; } const g = this.F.g; this.g = g; this.kt = [0, 0]; this.ki = [0, 0]; this.khM = 30 + this.F.hp * .12; this.kh = [this.khM, this.khM]; this.schl = 0; this.pf = 0; this.ks = [0, 0]; this.gang = 1; this.schalt = 0; this.dreh = 0; this.last = 0; this.sk = 0; this.mo = {}; for (const k in MODUL) this.mo[k] = { m: MODUL[k].hp * this.F.hp / 140, hp: 0, t: 0, i: 0, von: null }; this.modulNeu(); this.setzT(o.teile || []); this.hx = 1.45 * g; this.hy = .62 * g; this.hz = 2.15 * g;
    this.p = new V(); this.q = new Q(); this.v = new V(); this.w = new V(); this.ein = { gas: 0, lenk: 0, ziel: new V(), feuer: false, kraft: false };
    this.feder = new Float32Array(6); this.kills = 0; this.tode = 0; this.schaden = 0; this.serie = 0; this.kopf = {}; this.muend = new V(); this.rohr = new V(0, 0, 1); this.rad = [];
    for (const s of [1, -1]) for (const z of [1, 0, -1]) this.rad.push(new V(s * 1.15 * g, -.1 * g, z * 1.55 * g));
    this.ecke = []; for (const x of [-1, 1]) for (const z of [-1, 1]) { this.ecke.push(new V(x * this.hx * .92, -.32 * g, z * this.hz * .95), new V(x * .75 * g, 1.15 * g, z * .9 * g)); }
  }
}
// Ruhig stehendes Fahrzeug für Werkstatt und Vorschaubilder
export function attrappe(o, x = 0, y = 0, z = 0, yaw = 0, m = 1) { const p = new Panzer(o, 0); if (m !== 1) { p.g *= m; } Object.assign(p, { hp: p.F.hp, tot: 0, turm: 0, nick: .06, lade: 0, hitze: 0, heiss: 0, cd: 0, schild: 0, schutz: 0, wumms: 0, turbo: 0, macht: 0, nebel: 0, schirm: 0, kontakt: 1 }); p.feder.fill(.24 * p.g); p.p.set(x, y + .91 * p.g, z); p.q.setFromAxisAngle(OBEN, yaw); return p; }
export class Kern {
  constructor({ karte, modus, leute, schwer = 1, dauer = modus === 'auge' ? 400 : modus === 'jagd' ? 420 : 300, ziel, seed = 1, welt }) {
    const ero = modus === 'ero'; if (ero) { modus = 'team'; ziel ||= 250; } this.k = new Karte(karte); this.modus = modus; this.S = SCHWER[schwer]; this.w = zufall(seed); this.t = 0; this.dauer = dauer; this.ziel = ziel || (modus === 'team' ? 30 : modus === 'auge' || modus === 'jagd' ? 1e9 : 14); this.punkte = [0, 0];
    this.welt = welt; this.grav = GRAV; this.matsch = welt === 'schlamm' ? .84 : 1; this.ero = null; if (ero) eroBauen(this); this.zb = []; this.jabos = []; this.minen = []; this.glut = []; this.folge = this.w() * 6 | 0; this.ev = []; this.schuss = []; this.blitze = []; this.kisten = []; this.wasser = this.k.wasser0; this.wasserZiel = this.wasser; this.tornado = null; this.glatt = 0; this.lage = null; this.lageT = 0; this.naechst = 32; this.nummer = 0; this.stufe = 7; this.kisteT = 9; this.augeT = 45; this.auge = null; this.wind = new V(3, 0, 1); this.ende = false; this.nr = 0; this.gewT = 0;
    this.pz = leute.map((o, i) => new Panzer(o, i)); if (modus === 'auge') { this.zone = { x: 0, z: 0, r: 138, r0: 138, x0: 0, z0: 0, nx: 0, nz: 0, nr: 84, ph: 0, t: 42, zu: 0 }; this.zoneNeu(); this.augeT = 1e9; this.lebend = leute.length; this.kisteT = 4; for (let i = 0; i < 14; i++) this.kisteNeu(0); } if (welt === 'tornado') this.naechst = 14; if (welt === 'frost') this.glatt = 1; for (const p of this.pz) if (!p.koloss) this.rein(p); if (modus === 'jagd') { this.jagd = { leben: 24, ko: this.pz.find(p => p.koloss), sieg: 0, kommt: 15 }; this.jagd.ko.tot = 1e9; this.jagd.ko.p.set(0, -99, 0); }
  }
  tausch(o) { const a = this.pz[0], p = new Panzer(o, 0); this.rein(p); if (a) { p.p.copy(a.p).y += .5; p.q.copy(a.q); } p.schutz = 0; this.pz = [p]; return p; }
  // Luftangriff: Maschine fliegt über das Ziel und legt eine Bombenreihe
  jabo(x, z, r, von) { this.jabos.push({ id: ++this.nr, x: x - Math.sin(r) * 175, z: z - Math.cos(r) * 175, zx: x, zz: z, r, v: 74, t: 0, bt: 0, von }); this.melde('jabo', { x, y: 0, z, r, von }); }
  ruf(p) { const n = p.bonus; if (!n || p.tot) return; p.bonus = 0; const e = p.ein.ziel; this.melde('ruf', { p, n }); if (n === 1) for (let i = 0; i < 9; i++) { const a = this.w() * 6.28, d = i ? 2 + this.w() * 9 : 0; this.blitze.push({ x: e.x + Math.sin(a) * d, z: e.z + Math.cos(a) * d, t: 1.5 + i * .22, dmg: 34, rad: 5.5, von: p, art: 'ari' }); } else this.jabo(e.x, e.z, Math.atan2(e.x - p.p.x, e.z - p.p.z) + 1.2, p); }
  feuerwerk(dt) {
    for (const p of this.pz) if (!p.tot && p.ein.extra) { p.ein.extra = false; this.ruf(p); }
    const wo = () => { const p = this.pz[this.w() * this.pz.length | 0], n = this.w() < .6 && !p.tot; return n ? [p.p.x + p.v.x * 1.6 + (this.w() - .5) * 20, p.p.z + p.v.z * 1.6 + (this.w() - .5) * 20] : [(this.w() - .5) * 170, (this.w() - .5) * 170]; };
    if (this.lage === 'ari' && !this.ende) { this.kT = (this.kT || 0) - dt; if (this.kT < 0) { this.kT = .34; const [x, z] = wo(); this.blitze.push({ x, z, t: 1.7, dmg: 30, rad: 5.5, von: null, art: 'ari' }); } }
    if (this.lage === 'jabo' && !this.ende) { this.kT = (this.kT || 0) - dt; if (this.kT < 0) { this.kT = 5.5; const [x, z] = wo(); this.jabo(x, z, this.w() * 6.28, null); } }
    for (const j of this.jabos) { j.t += dt; const sx = Math.sin(j.r), cz = Math.cos(j.r); j.x += sx * j.v * dt; j.z += cz * j.v * dt; const d = (j.x - j.zx) * sx + (j.z - j.zz) * cz; if (d > -92 && d < -34 && (j.bt -= dt) < 0) { j.bt = .115; this.blitze.push({ x: j.x + sx * 62 + (this.w() - .5) * 5, z: j.z + cz * 62 + (this.w() - .5) * 5, t: 1.25, dmg: 36, rad: 6, von: j.von, art: 'jabo' }); } if (d > 190) j.weg = 1; }
    this.jabos = this.jabos.filter(j => !j.weg);
  }
  zoneNeu() { const Z = this.zone, a = this.w() * 6.28, m = Math.max(0, Math.min(Z.r - Z.nr, 58)) * Math.sqrt(this.w()) * .9; Z.nx = kl(Z.x + Math.sin(a) * m, -62, 62); Z.nz = kl(Z.z + Math.cos(a) * m, -62, 62); }
  zoneLauf(dt) {
    const Z = this.zone, R_ = [84, 54, 33, 17, 5, 0]; Z.t -= dt; if (Z.zu) { const q = kl(1 - Z.t / 27, 0, 1); Z.x = Z.x0 + (Z.nx - Z.x0) * q; Z.z = Z.z0 + (Z.nz - Z.z0) * q; Z.r = Z.r0 + (Z.nr - Z.r0) * q; if (Z.t <= 0) { Z.zu = 0; Z.ph++; Z.nr = R_[Math.min(5, Z.ph)]; Z.t = Math.max(15, 34 - Z.ph * 5); this.zoneNeu(); } } else if (Z.t <= 0) { Z.zu = 1; Z.t = 27; Z.x0 = Z.x; Z.z0 = Z.z; Z.r0 = Z.r; this.melde('zone', { ph: Z.ph }); }
    for (const p of this.pz) if (!p.tot && !p.schirm && Math.hypot(p.p.x - Z.x, p.p.z - Z.z) > Z.r) { p.draussen = this.t; this.treff(p, null, (3 + Z.ph * 2.5) * dt, 'zone'); }
  }
  lawine(dt) {
    const L = this.law; if (!L) { if (this.lage === 'lawine' && this.lageT > 12) { this.lr = -(this.lr || 1); this.law = { r: this.lr, s: -135 }; } return; } L.s += 19 * dt; if (L.s > 104) { this.law = null; return; }
    for (const p of this.pz) { if (p.tot || p.schirm) continue; const u = p.p.x * L.r - L.s, h = this.k.hoch(p.p.x, p.p.z); if (Math.abs(u) < 7 && h < 5 && p.p.y < h + 3.4) { if (p.v.x * L.r < 14) p.v.x += L.r * 48 * dt; p.v.y += 11 * dt; p.w.z -= L.r * 3 * dt; this.treff(p, null, 25 * dt, 'lawine'); } }
    for (const o of this.k.dinge) if (!o.weg && o.max && Math.abs(o.x * L.r - L.s) < 6 && o.unten < 4.5) this.kratz(o, 60 * dt, null);
  }
  melde(a, o) { this.ev.push({ a, ...o }); }
  feind(a, b) { return a !== b && a.team !== b.team; }
  rein(p) {
    let best, bd = -1; const L = (this.modus === 'team' || this.jagd || this.modus === 'jagd') && p.team < 2 ? this.k.start[p.team] : this.k.frei.map(f => [f[0], f[1], Math.atan2(-f[0], -f[1])]);
    for (const s of L) { let d = 200; for (const o of this.pz || []) if (!o.tot && o !== p && o.hp) { const e = Math.hypot(o.p.x - s[0], o.p.z - s[1]); d = Math.min(d, this.feind(p, o) ? e : e < 5 ? -20 + e : 200); } if (this.k.hoch(s[0], s[1]) < this.wasser + .4) d -= 100; d += this.w() * 8; if (d > bd || !best) { bd = d; best = s; } }
    p.modulNeu(); p.kt.fill(0); p.ki.fill(0); p.kh.fill(p.khM); p.schl = 0; for (const t of p.tl) { t.ab = 0; t.hp = t.T.hp; } p.zaehlT(); p.platte = p.st = p.nebel = p.schirm = 0; p.p.set(best[0], this.k.hoch(best[0], best[1]) + 1.6 * p.g, best[1]); if (this.zone) { p.p.y += 34 + this.w() * 8; p.schirm = 1; } p.q.setFromAxisAngle(OBEN, best[2]); p.v.set(0, 0, 0); p.w.set(0, 0, 0); p.hp = p.F.hp; p.tot = 0; p.turm = 0; p.nick = 0; p.lade = 0; p.hitze = 0; p.heiss = 0; p.cd = 0; p.schild = 0; p.wumms = 0; p.turbo = 0; p.bombe = 0; p.schutz = this.zone ? 6 : 2.2; p.um = 0; p.letzter = null; p.zug = null; p.macht = 0; p.kontakt = 0; p.serie = 0; p.wegL = null;
    p.ein.ziel.set(0, 3, 0); this.melde('rein', { p });
  }
  // Wo sitzt ein Anbauteil? Lage am Rumpf in Metern, dreht mit Turm und Rohr mit
  teilOrt(p, t, a) { const g = p.g; a.set(t.p[0], t.p[1], t.p[2]); if (t.an === 'o') { a.applyQuaternion(q2.setFromAxisAngle(XA, -p.nick)); a.y += .72; a.z += .35; } if (t.an !== 'r') { a.applyQuaternion(q2.setFromAxisAngle(OBEN, p.turm)); a.y += .72; a.z += p.F.schwebt ? .1 / g : -.15; } return a.multiplyScalar(g); }
  teilAb(p, t, von) { t.ab = 1; p.zaehlT(); this.teilOrt(p, t, b2).applyQuaternion(p.q).add(p.p); this.melde('teilab', { p, t, von, x: b2.x, y: b2.y, z: b2.z }); }
  // Treffer an einer Stelle: Teil fängt ab, Kette leidet. Gibt zurück, was vom Schaden geschluckt wird
  wunde(p, von, n, x, y, z) {
    if (p.tot || p.schutz > 0 || p.schild > 0 || this.ende || von && von !== p && !this.feind(von, p)) return 0; if (von && von.bot && !p.bot) n *= this.S.dmg; if (von && this.zone) n *= .6; b1.set(x, y, z).sub(p.p).applyQuaternion(q1.copy(p.q).invert()); const g = p.g; let b = null, bd = .3, s = 0;
    for (const t of p.tl) { if (t.ab) continue; const d = this.teilOrt(p, t, b2).distanceTo(b1) / g - t.T.r * t.s; if (d < bd) { bd = d; b = t; } }
    if (b) { s = b.T.einmal ? Math.min(b.T.einmal, n * .9) : Math.min(Math.max(0, b.hp), n * (b.T.sch || 0)); b.hp -= n; if (b.hp <= 0) this.teilAb(p, b, von); }
    if (!b?.T.kette && Math.abs(b1.x) > .62 * p.hx && b1.y < .45 * g) this.kette(p, b1.x > 0 ? 0 : 1, n, von); if (n > s) this.modul(p, b1.z < -.5 * p.hz && b1.y < .75 * g ? 'motor' : b1.y > .5 * g ? 'turm' : Math.abs(b1.x) > .6 * p.hx && Math.abs(b1.z) < .5 * p.hz ? 'lade' : null, n - s, von); return s;
  }
  // Module im Innern gehen kaputt und werden von allein wieder geflickt
  modul(p, k, n, von) { const m = k && p.mo[k]; if (!m || p.boss || m.t > 0 || m.i > 0) return; m.hp -= n; if (m.hp > 0) return; m.hp = 0; m.t = MODUL[k].t; m.von = von; this.melde('modul', { p, k, von, x: p.p.x, y: p.p.y + 1, z: p.p.z }); }
  module(p, dt) {
    for (const k in p.mo) { const m = p.mo[k]; if (m.t > 0) { m.t -= dt * (p.v.lengthSq() < 2 ? 1.4 : 1) * (1 + .2 * p.n.flick + .3 * (p.crew.petrov || 0)); if (k === 'motor') { if (p.p.y + .1 < this.wasser) m.t = 0; else if (m.t > 2 && (m.z = (m.z || 0) + dt) > .5) { m.z = 0; this.treff(p, m.von, 1.7, 'feuer'); } if (p.tot) return; } if (m.t <= 0) { m.t = 0; m.hp = m.m; m.i = 5; this.melde('heil', { p, k, x: p.p.x, y: p.p.y, z: p.p.z }); } } else { if (m.i > 0) m.i -= dt; if (m.hp < m.m && this.t - (p.lt || -9) > 4) m.hp = Math.min(m.m, m.hp + 3 * dt); } }
    if (p.mo.lade.t > 0 && p.lade > 0) p.lade += dt * .5;
  }
  // Wo und wie schräg trifft das Geschoss? Strahl gegen den Kasten des Fahrzeugs
  winkel(p, b) {
    const q = q1.copy(p.q).invert(), g = p.g, d = b1.copy(b.v).normalize().applyQuaternion(q), o = b2.copy(b.p).sub(p.p).applyQuaternion(q).addScaledVector(d, -6), H = [p.hx + .1, 1.175 * g, p.hz + .1], O = [o.x, o.y - .375 * g, o.z], D = [d.x, d.y, d.z]; let t = -1e9, a = 0;
    for (let i = 0; i < 3; i++) { if (Math.abs(D[i]) < 1e-4) continue; const u = (-Math.sign(D[i]) * H[i] - O[i]) / D[i]; if (u > t) { t = u; a = i; } } const n = new V(a === 0 ? -Math.sign(d.x) : 0, a === 1 ? -Math.sign(d.y) : 0, a === 2 ? -Math.sign(d.z) : 0), art = a === 1 ? 'dach' : a === 0 ? 'seite' : n.z > 0 ? 'bug' : 'heck';
    return { art, cos: Math.abs(D[a]), n: n.applyQuaternion(p.q), ort: o.addScaledVector(d, kl(t, 0, 7)).applyQuaternion(p.q).add(p.p).clone() };
  }
  kette(p, s, n, von) { if (p.kfest > 0) return; if (von && von !== p) { if (von.fx?.kett) n *= 2; if (von.crew?.sorokin) n *= 1 + .35 * von.crew.sorokin; } if (p.tot || p.kt[s] > 0 || p.ki[s] > 0) return; p.kh[s] -= n; if (p.kh[s] > 0) return; p.kh[s] = 0; p.kt[s] = 4.4; const q = b2.set(s ? -p.hx : p.hx, -.4 * p.g, 0).applyQuaternion(p.q).add(p.p); this.melde('kette', { p, s, von, x: q.x, y: q.y, z: q.z }); }
  graben(x, y, z, r, t) { if (y - this.k.hoch(x, z) > 1.5 || y < this.wasser - .5) return; for (let i = 0; i < 26; i++) { const a = i * 2.4, d = Math.sqrt(i / 26) * r * 1.5; this.k.belaste(x + Math.cos(a) * d, z + Math.sin(a) * d, 1.6 * (1 - d / (r * 1.9))); } this.melde('krater', { x, y, z, r, tf: t, ok: this.k.krater(x, z, r, t) }); }
  treff(z, von, n, art, px, py, pz) {
    if (z.koloss) { z.pf = 0; n *= z.wut ? .62 : .2; }
    if (z.pf) { n *= z.pf; z.pf = 0; } if (z.schl) { n -= Math.min(z.schl, n * .85); z.schl = 0; } if (z.n.ableiter && (art === 'wetter' || art === 'blitz' || art === 'ari' || art === 'jabo')) n *= 1 - .15 * z.n.ableiter;
    if (z.tot || z.schutz > 0 || this.ende) return; if (von && von !== z && !this.feind(von, z)) return; if (von && von !== z && this.zb.length && gedeckt(this, z, von)) n *= .25; if (z.frost > 0 && n >= 12 && von && von !== z && !['frost', 'sturm', 'feuer'].includes(art) && !(z.schild > 0)) { n *= 1.6; z.frost = 0; kombo(this, von, 'split', z.p.x, z.p.y, z.p.z); }
    if (von && von !== z && von.fx?.krit && art === von.waffe && this.w() < .1667) { n *= 2; this.melde('krit', { p: z, von, x: px ?? z.p.x, y: py ?? z.p.y + 1, z: pz ?? z.p.z }); } if (von && von !== z && von.mo?.turm.t > 0 && art === von.waffe) n *= .67;
    if (von && von.wumms > 0) n *= 2; if (von && this.zone) n *= .2; if (von && von.bot && !z.bot) n *= this.S.dmg; if (this.jagd && von && von.team === 1 && !von.boss) n *= .5; if (this.jagd && z.team === 1 && !z.boss) n *= 1.7; if (von === z) n *= .4; if (z.schild > 0) n *= .25; if (von && von.st) n *= 1 + .1 * von.st; if (z.platte > 0) { const a = Math.min(z.platte, n); z.platte -= a; n -= a; z.lt = this.t; if (von && von !== z) z.letzter = [von, this.t, art]; if (n < .01) { this.melde('treffer', { p: z, von, n: a, art, x: px ?? z.p.x, y: py ?? z.p.y + 1, z: pz ?? z.p.z }); return; } }
    n = Math.min(n, z.hp); z.hp -= n; z.lt = this.t; if (von && von !== z) { von.schaden += n; z.letzter = [von, this.t, art]; }
    this.melde('treffer', { p: z, von, n, art, x: px ?? z.p.x, y: py ?? z.p.y + 1, z: pz ?? z.p.z });
    if (z.hp <= .01) {
      let k = von && von !== z ? von : null, ar = art; if (!k && z.letzter && this.t - z.letzter[1] < 7) { k = z.letzter[0]; if (!['tornado', 'wasser', 'umfall', 'wetter', 'zone', 'lawine', 'ari', 'jabo', 'sturz'].includes(art)) ar = z.letzter[2]; }
      z.tot = z.boss || this.zone ? 1e9 : this.jagd ? (z.team ? 9 : 4.5) : 3.4; if (this.jagd) { const J = this.jagd; if (z === J.ko) { J.sieg = 1; J.aus = 3.5; for (const o of this.pz) if (o.team === 1 && o !== z && !o.tot) o.letzter = null; } else if (z.team === 0 && !J.sieg && (J.leben = Math.max(0, J.leben - 1)) <= 0) J.aus ||= 1.5; } const zweit = this.zone && !z.zweit && this.t < 150; if (zweit) { z.zweit = 1; z.tot = 5; } else if (this.zone) z.platz = this.lebend--; z.tode++; z.hp = 0; if (k) { k.kills++; k.serie++; if (k.serie % (k.crew?.kessler ? 2 : 3) === 0) { k.bonus = k.serie >= 6 ? 2 : 1; this.melde('bonus', { p: k, n: k.bonus }); } if (this.modus === 'team' && k.team < 2) this.punkte[k.team] += z.boss ? 3 : 1; } this.melde('tot', { p: z, von: k, art: ar, muni: z.mo.lade.t > 0 }); this.druck(z.p, 6, 5, z); this.graben(z.p.x, z.p.y - .6, z.p.z, 3.1 * z.g, .5);
    }
  }
  druck(m, rad, kraft, ohne) { for (const p of this.pz) { if (p.tot || p === ohne) continue; a1.copy(p.p).sub(m); const d = a1.length(); if (d < rad + 1.5) { a1.y += .6; a1.normalize(); const f = kraft * .62 * (1 - d / (rad + 1.5)) / Math.sqrt(p.F.m); p.v.addScaledVector(a1, f); p.w.x += (this.w() - .5) * f * .28; p.w.z += (this.w() - .5) * f * .28; } } }
  knall(x, y, z, rad, dmg, von, art, stark = 9, b = null) {
    a6.set(x, y, z); for (const p of this.pz) { if (p.tot) continue; const d = Math.max(0, p.p.distanceTo(a6) - 1.5 * p.g); if (d < rad) { const di = p.schl > 0, m = dmg * (1 - .7 * d / rad); this.treff(p, von, m, art); if (b && von !== p) this.wirkung(b, p, m); if (!di && p !== von && !(p.schutz > 0) && !(p.schild > 0) && (!von || this.feind(von, p))) { b1.set(x, y, z).sub(p.p).applyQuaternion(q1.copy(p.q).invert()); if (Math.abs(b1.x) > .5 * p.hx && b1.y < .6 * p.g) this.kette(p, b1.x > 0 ? 0 : 1, m * .5 * (von && von.bot && !p.bot ? this.S.dmg : 1) * (this.zone ? .6 : 1), von); } } } this.graben(x, y, z, art === 'bombe' || rad > 6 ? 3.9 : 2.5, rad > 6 ? .8 : .42); this.druck(a6, rad + 1, stark);
    for (const o of this.k.dinge) if (!o.weg && o.max && Math.hypot(o.x - x, o.z - z) < rad + Math.max(o.hx, o.hz) && Math.abs(o.y - y) < o.hy + rad) this.kratz(o, dmg * .8, von);
  }
  kratz(o, n, von) {
    if (o.weg || !o.max || o.fall) return; o.hp -= n; if (o.hp > 0) return;
    if (o.typ === 'windrad' || o.typ === 'mast') { let r = this.w() * 6.28; if (von) r = Math.atan2(o.x - von.p.x, o.z - von.p.z); o.fall = { r, t: 0, d: 2.3, von }; this.melde('kippt', { o }); return; }
    o.weg = 1; this.melde('kaputt', { o }); this.k.netz(); if (o.knall) this.knall(o.x, o.y, o.z, o.knall > 1 ? 10 : 7, o.knall > 1 ? 55 : 42, von, 'donner', 13); if (o.knall > 1) for (let i = 0; i < 3; i++) this.blitze.push({ x: o.x + (this.w() - .5) * 18, z: o.z + (this.w() - .5) * 18, t: .5 + i * .35, dmg: 22, rad: 4, von, art: 'donner' });
  }
  schritt() {
    const dt = DT; this.t += dt; if (this.ende) { for (const p of this.pz) if (!p.tot) { p.ein.gas = p.ein.lenk = 0; p.ein.feuer = false; } }
    this.wetter(dt); if (this.zone && !this.ende) this.zoneLauf(dt); this.lawine(dt); this.feuerwerk(dt);
    for (const p of this.pz) {
      if (p.tot) { p.tot -= dt; if (p.tot <= 0 && !this.ende) this.rein(p); continue; }
      if (p.koloss) { for (const s of [0, 1]) if (p.kt[s] > 0) { p.kt[s] -= dt; if (p.kt[s] <= 0) { p.kt[s] = 0; p.kh[s] = p.khM; p.ki[s] = 12; this.melde('ganz', { p, s, x: p.p.x, y: p.p.y, z: p.p.z }); } } else if (p.ki[s] > 0) p.ki[s] -= dt; if (!this.ende) laufe(this, p, dt); this.turm(p, dt); continue; }
      if (p.bot && !this.ende) denke(this, p, dt);
      for (const s of [0, 1]) { if (p.kt[s] > 0) { p.kt[s] -= dt * (1 + .3 * p.n.ersatz + .3 * (p.crew.petrov || 0)) * (p.v.lengthSq() < 4 ? 1.5 : 1); if (p.kt[s] <= 0) { p.kt[s] = 0; p.kh[s] = p.khM; p.ki[s] = 6; this.melde('ganz', { p, s, x: p.p.x, y: p.p.y, z: p.p.z }); } } else { if (p.ki[s] > 0) p.ki[s] -= dt; if (p.kh[s] < p.khM && this.t - (p.lt || -9) > 3) p.kh[s] = Math.min(p.khM, p.kh[s] + 5 * dt); } } if (p.n.flick && this.t - (p.lt || -9) > 5 && p.hp < p.F.hp) p.hp = Math.min(p.F.hp, p.hp + 1.6 * p.n.flick * dt); if (p.rep > 0) { p.rep -= dt; p.hp = Math.min(p.F.hp, p.hp + 13 * dt); }
      for (const k of ['schutz', 'schild', 'wumms', 'turbo', 'cd', 'lade', 'nebel']) if (p[k] > 0) p[k] -= dt;
      this.module(p, dt); if (p.tot) continue; this.kraft(p); for (let i = 0; i < 2; i++) this.fahre(p, dt / 2); this.turm(p, dt); this.peile(p, dt); this.feuer(p, dt); this.gewicht(p);
      if (p.p.y + .5 < this.wasser) { p.tief = (p.tief || 0) + dt; if (p.p.y + 1.1 < this.wasser) this.treff(p, null, 13 * dt, 'wasser'); } else p.tief = 0;
      if (p.macht > 0) { p.macht -= dt; p.mt = (p.mt || 0) - dt; if (p.mt <= 0) { p.mt = 1.5; let b, bd = 1e9; for (const o of this.pz) if (!o.tot && this.feind(p, o)) { const d = o.p.distanceTo(p.p); if (d < bd) { bd = d; b = o; } } if (b) this.blitze.push({ x: b.p.x + b.v.x * .5, z: b.p.z + b.v.z * .5, t: .8, dmg: 30, rad: 5.5, von: p, art: 'ari' }); } }
    }
    if (this.jagd) { const J = this.jagd; if (J.kommt > 0 && (J.kommt -= dt) <= 0) kommt(this, J.ko); if (J.aus > 0 && (J.aus -= dt) <= 0 && !this.ende) { this.ende = true; this.melde('ende', {}); } }
    if (!this.ende) { skillLauf(this, dt); if (this.ero) eroLauf(this, dt); } this.felder(dt); this.anschub(dt); this.stoss(); this.flug(dt); this.kist(dt);
    if (!this.ende && (this.t > this.dauer || (this.modus === 'team' ? Math.max(...this.punkte) : Math.max(...this.pz.map(p => p.boss ? 0 : p.kills))) >= this.ziel || this.zone && this.lebend <= 1)) { if (this.zone) this.pz.filter(p => !p.tot).sort((a, b) => b.hp - a.hp).forEach((p, i) => p.platz = i + 1); this.ende = true; this.melde('ende', {}); }
  }
  kraft(p) {
    if (!p.ein.kraft || p.cd > 0 || p.frost > 0) return; p.ein.kraft = false; const f = a1.set(0, 0, 1).applyQuaternion(p.q);
    if (p.fahr === 'kiebitz') { p.v.addScaledVector(f, 9 * (p.ein.gas < -.2 ? -1 : 1)); p.turbo = Math.max(p.turbo, 1.6); }
    if (p.fahr === 'dachs') p.schild = 3; if (p.fahr === 'flunder') p.nebel = 4.5;
    if (p.fahr === 'skorpion') p.turbo = Math.max(p.turbo, 5); if (p.fahr === 'hydra') { p.kfest = 6; for (const s of [0, 1]) if (p.kt[s] > 0) p.kt[s] = .01; } if (p.fahr === 'dolch') for (const o of this.pz) if (!o.tot && this.feind(p, o) && !o.boss && o.p.distanceTo(p.p) < 24) { o.emp = 3; o.empT = this.t; o.cd += 2; this.melde('emp', { p: o, von: p, x: o.p.x, y: o.p.y, z: o.p.z }); }
    if (p.fahr === 'walross') this.nahladung(p); if (p.fahr === 'schakal') p.wumms = Math.max(p.wumms, 2.5); if (p.fahr === 'bollwerk') { p.rep = 4; for (const s of [0, 1]) if (p.kt[s] > 0) p.kt[s] = .01; }
    p.cd = p.F.cd; this.melde('kraft', { p });
  }
  nahladung(p) { this.melde('bombe', { p }); for (const o of this.pz) if (!o.tot && this.feind(p, o)) { const d = o.p.distanceTo(p.p); if (d < 10.5) this.treff(o, p, 46 * (1 - d / 17), 'bombe'); } this.druck(p.p, 11, 13, p); for (const o of this.k.dinge) if (!o.weg && o.max && Math.hypot(o.x - p.p.x, o.z - p.p.z) < 7 + o.hx) this.kratz(o, 70, p); this.graben(p.p.x, p.p.y - .8, p.p.z, 4.2, .4); }
  // Jede Kette drückt auf den Boden. Auf Beton zählt jeder Meter und jedes Drehen auf der Stelle
  gewicht(p) {
    if (p.F.schwebt || p.kontakt < .4) { p.gx = null; return; } const b = 1.15 * p.g; a1.set(1, 0, 0).applyQuaternion(p.q); const wy = Math.abs(p.w.y), w = p.gw = (p.gw || 0) + (Math.hypot(p.v.x, p.v.z) + wy * b * 1.6) * DT; if (w < .5) return; p.gw = 0; a2.set(0, 0, 1).applyQuaternion(p.q);
    const last = (.014 + .034 * p.F.m) * (1 + Math.min(1.6, wy * 1.4)) * .5; for (const h of [1, -1]) { const q = (this.w() - .5) * 2.6 * p.g, x = p.p.x + a1.x * b * h + a2.x * q, z = p.p.z + a1.z * b * h + a2.z * q, st = this.k.belaste(x, z, last * 1.7); if (st) this.melde('bruch', { x, y: this.k.hoch(x, z), z, st, p }); }
  }
  // Antrieb: Jede Kette hat ihr eigenes Tempo. Gelenkt wird nur über den Unterschied
  antrieb(p, dt, vf, wy, steig, kont, turbo) {
    const F = p.F, E = p.ein, b = 1.15 * p.g, kl_ = p.kt[0] > 0, kr_ = p.kt[1] > 0, kap = kl_ || kr_, T = F.tempo * turbo * this.matsch * (p.mo.motor.t > 0 ? .55 : 1) * (kap ? F.vier ? .85 : F.raeder ? .7 : .55 : 1) * (p.emp > 0 ? .5 : 1) * (p.frost > 0 ? .06 : 1) * (F.raeder ? this.k.hart(p.p.x, p.p.z) ? 1.1 : .84 : 1), sp = Math.min(1, Math.abs(vf) / F.tempo), ruhe = Math.abs(E.gas) < .1 && Math.abs(E.lenk) < .1;
    const z = E.gas * T * (E.gas < 0 ? .6 : 1) * (1 - .22 * Math.abs(E.lenk)), D = E.lenk * F.wend * b * (1 - .28 * sp) * (this.glatt ? .85 : 1) * (p.frost > 0 ? .08 : 1);
    if (p.schalt > 0) p.schalt -= dt; const G = [0, .2, .42, .66, .86], q = Math.abs(p.ks[0] + p.ks[1]) / 2 / F.tempo; let n = p.gang; while (n < 5 && q > G[n]) n++; while (n > 1 && q < G[n - 1] - .06) n--; if (n !== p.gang) { if (n > p.gang && E.gas) { p.schalt = .24 + .045 * F.m; this.melde('schalt', { p, x: p.p.x, y: p.p.y, z: p.p.z }); } p.gang = n; }
    // Gemeinsames Tempo kommt vom Motor, der Unterschied vom Lenkgetriebe. So lenkt er auch beim Anfahren
    let k = (p.ks[0] + p.ks[1]) / 2, d = (p.ks[0] - p.ks[1]) / 2, last = 0; const zi = kl(z, -T, T), mehr = zi * k >= 0 && Math.abs(zi) > Math.abs(k), a = mehr ? F.acc * Math.min(1.3, turbo) * (1 - .62 * Math.min(1, Math.abs(k) / Math.max(T, 1))) * (p.schalt > 0 ? .12 : 1) + (Math.abs(k) < 1.5 ? .8 : 0) : ruhe ? .7 + F.acc * .32 : 3.4 + F.acc * .62;
    if (kap && !F.vier && !F.raeder) { k = (kl_ ? 0 : p.ks[0]) + (kr_ ? 0 : p.ks[1]); d = 0; } k += kl(zi - k, -a * dt, a * dt); if (kont) { if (!ruhe || Math.abs(k) > 1) k -= this.grav * .24 * steig * dt; k += (vf - k) * Math.min(1, 2.4 * dt); d += (-wy * b - d) * Math.min(1, 2.4 * dt); } d = kap && !F.vier && !F.raeder ? 0 : d + kl(D - d, -5.6 / F2(p) * 1.3 * dt, 5.6 / F2(p) * 1.3 * dt); if (mehr) last = Math.min(1, Math.abs(zi - k) / 5);
    p.ks[0] = kl_ && !F.vier && !F.raeder ? (vf - wy * b) * .9 : k + d; p.ks[1] = kr_ && !F.vier && !F.raeder ? (vf + wy * b) * .9 : k - d;
    p.last += (last - p.last) * Math.min(1, 6 * dt); const rpm = p.schalt > 0 ? .35 : kl(.18 + (q - G[p.gang - 1]) / ((G[p.gang] || 1.05) - G[p.gang - 1]) * .7 + p.last * .15, .15, 1.1); p.dreh += (Math.max(rpm, Math.abs(E.lenk) * .4) - p.dreh) * Math.min(1, 9 * dt);
    if (kap && (F.vier || F.raeder) && !(kl_ && kr_)) return -E.lenk * F.wend * .8; if (kap) return -E.lenk * F.wend * (kl_ && kr_ ? .16 : .6) + (kl_ !== kr_ ? (kl_ ? 1 : -1) * E.gas * F.wend * .42 : 0); return (p.ks[1] - p.ks[0]) / (2 * b);
  }
  fahre(p, dt) {
    const F = p.F, k = this.k, g = p.g, up = a1.set(0, 1, 0).applyQuaternion(p.q), f = a2.set(0, 0, 1).applyQuaternion(p.q), nass = F.schwebt ? 0 : kl((this.wasser - p.p.y + .9) / 1.6, 0, 1);
    const kl_ = p.kt[0] > 0, kr_ = p.kt[1] > 0, kap = kl_ || kr_, turbo = (p.turbo > 0 ? 1.35 : 1) * (1 + .035 * p.n.duese) * (1 - .5 * nass), griff = F.schwebt ? .42 : this.glatt ? .34 : 1.25, v = p.v, w = p.w, rest = 1.05 * g, hub = .24 * g, K = GRAV / 6 / hub, C = .52 * Math.sqrt(GRAV / hub) / 6; let kont = 0;
    v.y -= this.grav * dt; const I = a6.set(1 / (.42 * (p.hz * p.hz + p.hy * p.hy)), 0, 1 / (.42 * (p.hx * p.hx + p.hy * p.hy)));
    const dreh = (r, kx, ky, kz, m = 1) => { // Impuls in lokale Achsen, Gieren getrennt gesteuert
      a5.set(r.y * kz - r.z * ky, r.z * kx - r.x * kz, r.x * ky - r.y * kx).applyQuaternion(q1.copy(p.q).invert()); a5.x *= I.x * m; a5.z *= I.z * m; a5.y *= .12 * m; a5.applyQuaternion(p.q); w.add(a5); };
    const seite = a4.crossVectors(up, f), vf = v.dot(f), vs = v.dot(seite), wy = w.dot(up), soll = this.antrieb(p, dt, vf, wy, f.y, p.kontakt > .2, turbo);
    for (let i = 0; i < 6; i++) {
      const r = a3.copy(p.rad[i]).applyQuaternion(p.q), x = p.p.x + r.x, y = p.p.y + r.y, z = p.p.z + r.z, h0 = k.boden(x, z, y), h = F.schwebt ? Math.max(h0, this.wasser) : h0, c = rest - (y - h) * Math.max(.3, up.y);
      p.feder[i] += (kl(c, 0, .8 * g) - p.feder[i]) * .3; if (c <= 0 || up.y < .2) continue; kont++;
      if (k.auf || h > h0) n0.set(0, 1, 0); else k.normale(x, z, n0);
      const vy = (v.x + w.y * r.z - w.z * r.y) * n0.x + (v.y + w.z * r.x - w.x * r.z) * n0.y + (v.z + w.x * r.y - w.y * r.x) * n0.z, cc = Math.min(c, hub * 3.2);
      const N = Math.max(0, K * cc + (c > hub * 2.4 ? K * 3 * (c - hub * 2.4) : 0) - C * vy) * dt; let jx = n0.x * N, jy = n0.y * N, jz = n0.z * N;
      const e = i < 3 ? 0 : 1, los = (e ? kr_ : kl_) && !F.vier && !F.raeder, vg = vf + (e ? wy : -wy) * 1.15 * g, mx = griff * Math.max(N, K * hub * .5 * dt);
      const lf = los ? kl(-vf * .004, -mx, mx) : kl((p.ks[e] - vg) * .13, -mx, mx), ls = kl(-vs * .085, -mx * .62, mx * .62);
      jx += f.x * lf + seite.x * ls; jy += f.y * lf + seite.y * ls; jz += f.z * lf + seite.z * ls; v.x += jx; v.y += jy; v.z += jz; dreh(r, jx, jy, jz, .92);
    }
    if (kont > 2 && p.faul < -10.5 && !p.schirm && !(p.schutz > 0)) { const n = -p.faul; this.melde('rums', { x: p.p.x, y: p.p.y - .6 * g, z: p.p.z, n: n * 1.4 }); this.treff(p, null, (n - 9.5) * 3.2, 'sturz'); for (const s of [0, 1]) this.kette(p, s, (n - 9.5) * 6, null); p.faul = 0; } p.faul = kont ? 0 : Math.min(p.faul, v.y);
    p.kontakt = kont / 6; if (p.schirm) { if (kont) p.schirm = 0; else { v.y = Math.max(v.y, -10); v.x += (f.x * p.ein.gas * 9 - v.x * .5) * dt; v.z += (f.z * p.ein.gas * 9 - v.z * .5) * dt; w.x *= .97; w.z *= .97; } }
    const aw = (F.schwebt ? 3 : this.glatt ? 2.6 : 5.4) / F2(p) * (kont / 6) * dt; if (kont > 1) { w.addScaledVector(up, kl((soll - wy) * Math.min(1, 8 * dt), -aw, aw)); p.um = 0; } else { w.addScaledVector(up, (-p.ein.lenk * F.wend * .5 - wy) * 1.2 * dt); w.addScaledVector(a5.set(1, 0, 0).applyQuaternion(p.q), p.ein.gas * 1.1 * dt); w.multiplyScalar(1 - .5 * dt); }
    // Der Schwerpunkt liegt tief: Ein gekippter Panzer fällt auf die Ketten zurück
    if (up.y < .93) { a5.crossVectors(up, OBEN); w.addScaledVector(a5, (up.y < .3 ? 9 : 5) * dt); if (up.y < .6) { w.x *= 1 - 1.2 * dt; w.z *= 1 - 1.2 * dt; } }
    for (const e of p.ecke) { const r = a3.copy(e).applyQuaternion(p.q), x = p.p.x + r.x, y = p.p.y + r.y, z = p.p.z + r.z, h = k.boden(x, z, y), c = h - y; if (c <= 0) continue; if (k.auf) n0.set(0, 1, 0); else k.normale(x, z, n0); const vn = (v.x + w.y * r.z - w.z * r.y) * n0.x + (v.y + w.z * r.x - w.x * r.z) * n0.y + (v.z + w.x * r.y - w.y * r.x) * n0.z, N = Math.max(0, 70 * Math.min(c, 1) - 5 * vn) * dt, fr = Math.min(.5, N * .5 / (v.length() + .1)); const jx = n0.x * N - v.x * fr, jy = n0.y * N, jz = n0.z * N - v.z * fr; v.x += jx; v.y += jy; v.z += jz; dreh(r, jx, jy, jz, .6); if (vn < -7 && kont < 2 && this.t - (p.rum || 0) > .4) { p.rum = this.t; this.melde('rums', { x, y: h, z, n: -vn }); } }
    // Gebäude
    for (const o of k.eis.length ? k.dinge.concat(k.eis) : k.dinge) {
      if (o.weg) continue; const W = o.hx + o.hz + 4; if (Math.abs(o.x - p.p.x) > W || Math.abs(o.z - p.p.z) > W || Math.abs(o.y - p.p.y) > o.hy + 2) continue; if (p.p.y - .5 * g > o.y + o.hy) continue;
      for (const s of [-.62, 0, .62]) {
        const r = a3.set(0, .15 * g, s * p.hz).applyQuaternion(p.q), rr = p.hx * .95, x = p.p.x + r.x - o.x, y = p.p.y + r.y - o.y, z = p.p.z + r.z - o.z; let nx, nz, d;
        if (Math.abs(y) > o.hy + rr * .5) continue;
        if (o.rund) { const L = Math.hypot(x, z) || .01; d = o.r + rr - L; nx = x / L; nz = z / L; }
        else { const u = x * o.c - z * o.s, t = x * o.s + z * o.c, cu = kl(u, -o.hx, o.hx), ct = kl(t, -o.hz, o.hz); let du = u - cu, dq = t - ct, L = Math.hypot(du, dq); if (L < .001) { if (o.hx - Math.abs(u) < o.hz - Math.abs(t)) { du = Math.sign(u) || 1; dq = 0; d = o.hx - Math.abs(u) + rr; } else { du = 0; dq = Math.sign(t) || 1; d = o.hz - Math.abs(t) + rr; } } else { d = rr - L; du /= L; dq /= L; } nx = du * o.c + dq * o.s; nz = -du * o.s + dq * o.c; }
        if (d <= 0) continue; p.p.x += nx * d; p.p.z += nz * d; const vn = v.x * nx + v.z * nz; if (vn < 0) { v.x -= nx * vn * 1.15; v.z -= nz * vn * 1.15; w.y += (r.z * nx - r.x * nz) * -vn * .05; if (vn < -3.2 && this.t - (p.rum || 0) > .3) { p.rum = this.t; this.melde('rums', { x: p.p.x - nx * 2, y: p.p.y, z: p.p.z - nz * 2, n: -vn }); if (o.max && o.max < (F.m > 3 ? 190 : 125)) this.kratz(o, -vn * F.m * 4.2, p); } }
      }
    }
    // Tornado
    const T = this.tornado; if (T) { const dx = T.x - p.p.x, dz = T.z - p.p.z, d = Math.hypot(dx, dz); if (d < 27) { const q = 1 - d / 27, e = 1 / Math.sqrt(F.m), ix = dx / (d + .1), iz = dz / (d + .1); v.x += (ix * 13 - iz * 17) * q * e * dt; v.z += (iz * 13 + ix * 17) * q * e * dt; if (d < 9 && p.p.y - T.y < 17) { v.y += (33 - v.y * 1.3) * e * dt; w.y += 5 * dt; w.x += Math.sin(this.t * 3 + p.id) * 3 * dt; if (dt) this.treff(p, null, 5 * dt, 'tornado'); p.sog = this.t; } } }
    if (p.zug) { const zt = p.zug; zt.t -= dt; const m = zt.an ? zt.an.p : zt.m; a3.copy(m).sub(p.p); const d = a3.length(); if (zt.t <= 0 || d < 4.5 || zt.an && zt.an.tot) p.zug = null; else { a3.multiplyScalar(1 / d); const s = v.dot(a3); if (s < 12) v.addScaledVector(a3, 46 / Math.sqrt(F.m) * dt); v.y += GRAV * .25 * dt; } }
    if (nass > 0) { v.x *= 1 - 1.1 * nass * dt; v.z *= 1 - 1.1 * nass * dt; if (p.p.y < this.wasser - .4) v.y += GRAV * .35 * dt; }
    if (kont < 1) { v.x += this.wind.x * .25 * dt; v.z += this.wind.z * .25 * dt; }
    if (0) { p.bombe += dt; if (p.bombe > .32) v.y -= 26 * dt; if (p.bombe > .35 && kont > 1) { p.bombe = 0; this.melde('bombe', { p }); for (const o of this.pz) if (!o.tot && this.feind(p, o)) { const d = o.p.distanceTo(p.p); if (d < 9.5) this.treff(o, p, 48 * (1 - d / 15), 'bombe'); } this.druck(p.p, 10, 13, p); for (const o of k.dinge) if (!o.weg && o.max && Math.hypot(o.x - p.p.x, o.z - p.p.z) < 7 + o.hx) this.kratz(o, 70, p); this.graben(p.p.x, p.p.y - .8, p.p.z, 4.2, .75); } if (p.bombe > 4) p.bombe = 0; }
    // Rand
    for (const x of ['x', 'z']) { const u = p.p[x]; if (Math.abs(u) > R - 3) { v[x] -= Math.sign(u) * 40 * dt; if (Math.abs(u) > R) { p.p[x] = Math.sign(u) * R; if (v[x] * u > 0) v[x] *= -.3; } } }
    if (up.y < .35 && v.length() < 3.5) { p.um += dt; if (p.um > 1) { q1.setFromUnitVectors(up, OBEN).multiply(p.q); p.q.slerp(q1, 1 - Math.exp(-7 * dt)); w.multiplyScalar(.9); p.p.y = Math.max(p.p.y, k.hoch(p.p.x, p.p.z) + 1.5 * g); v.y = Math.max(v.y, 0); } }
    const L = w.length(); if (L > 9) w.multiplyScalar(9 / L); const s = v.length(); if (s > 48) v.multiplyScalar(48 / s);
    p.p.addScaledVector(v, dt); q1.set(w.x * dt / 2, w.y * dt / 2, w.z * dt / 2, 0).multiply(p.q); p.q.set(p.q.x + q1.x, p.q.y + q1.y, p.q.z + q1.z, p.q.w + q1.w).normalize();
    const mind = k.hoch(p.p.x, p.p.z) + .3; if (p.p.y < mind) { p.p.y = mind; if (v.y < 0) v.y = 0; }
  }
  turm(p, dt) {
    const g = p.g, o = a1.set(0, .98 * g, -.1 * g).applyQuaternion(p.q).add(p.p), d = a2.copy(p.ein.ziel).sub(o), W = p.W; if (d.lengthSq() < .1) return;
    if (W.v && W.g) { const L = Math.hypot(d.x, d.z), v2 = (W.v * (1 + .07 * (p.n.optik || 0))) ** 2, D = v2 * v2 - W.g * (W.g * L * L + 2 * d.y * v2); if (D > 0 && L > 1) d.y = L * (v2 - Math.sqrt(D)) / (W.g * L); }
    d.normalize().applyQuaternion(q1.copy(p.q).invert()); const y = Math.atan2(d.x, d.z), n = Math.asin(kl(d.y, -1, 1)), alt = p.turm; if (p.koloss) { const s = W.dreh * dt; p.turm = wi(p.turm + kl(wi(y - p.turm), -s, s)); p.nick += kl(kl(n, -.3, .75) - p.nick, -dt, dt); } else {
    p.turm = y; p.nick = kl(n, -.8, 1.3); } p.dt = Math.abs(wi(p.turm - alt)) / dt;
    const cn = Math.cos(p.nick); p.rohr.set(Math.sin(p.turm) * cn, Math.sin(p.nick), Math.cos(p.turm) * cn).applyQuaternion(p.q); p.muend.copy(o).addScaledVector(p.rohr, p.koloss ? 2.75 * g : Math.min((LANG[p.waffe] || 2.75) * g, Math.max(.9 * g, o.distanceTo(p.ein.ziel) - .6)));
  }
  // Wo eine Rakete hin soll. Beim Brutrax ist das sein nächstes Geschütz
  peilOrt(z, von, o) { o.copy(z.p); o.y += .5 * z.g; if (z.koloss) { let m = 1e9; for (const t of geschuetze(z)) if (!t.ab) { weltOrt(this, z, t, a5); const d = a5.distanceTo(von); if (d < m) { m = d; o.copy(a5); } } o.y += .8; } return o; }
  // Anpeilen: Nur wer das Fadenkreuz lange genug auf dem Gegner hält, hat ihn erfasst. Nebel und Deckung brechen ab
  peile(p, dt) {
    const zeit = peilZeit(p); if (!zeit || this.ende) { p.pt = 0; p.pa = null; return; } const o = a3.copy(p.p); o.y += 1.1 * p.g; const r = a4.copy(p.ein.ziel).sub(o).normalize();
    const im = (z, w) => { if (z.tot || z.nebel > 0 || z.schutz > 0) return 9; this.peilOrt(z, p.p, a6).sub(o); const d = a6.length(); if (d > 100 || d < 4) return 9; const a = Math.acos(kl(a6.dot(r) / d, -1, 1)); if (a > w + (z.koloss ? 5 : 2) / d) return 9; return this.k.sicht(o.x, o.y, o.z, z.p.x, z.p.y + (z.koloss ? 4 : .9), z.p.z) ? a : 9; };
    if (p.pa) { if (im(p.pa, p.pt >= 1 ? .13 : .05) < 9) { p.pv = 0; if (p.pt < 1) { p.pt = Math.min(1, p.pt + dt / zeit); if (p.pt >= 1) this.melde('erfasst', { p: p.pa, von: p, x: p.pa.p.x, y: p.pa.p.y, z: p.pa.p.z }); } } else if ((p.pv += dt) > .45 || p.pa.tot || p.pa.nebel > 0) { p.pa = null; p.pt = 0; } return; }
    p.pt = p.pv = 0; let m = 9; for (const z of this.pz) if (z !== p && this.feind(p, z)) { const a = im(z, .03); if (a < m) { m = a; p.pa = z; } }
  }
  feuer(p, dt) {
    const W = p.W, w = p.waffe; if (W.hitze) { if (p.heiss > 0) p.heiss -= dt; p.hitze = Math.max(0, p.hitze - (p.ein.feuer && p.heiss <= 0 ? 0 : .5) * dt); }
    if (p.n.mg && !this.ende) this.dachMG(p, dt); if (p.dz > 0 && (p.dz -= dt) <= 0 && !this.ende) this.abschuss(p, .3);
    if (W.auf) { if (p.ein.feuer && p.lade <= 0 && !this.ende) { if (!p.auf) this.melde('lade_', { p, x: p.p.x, y: p.p.y, z: p.p.z }); p.auf += dt; if (p.auf < W.auf) return; p.auf = 0; } else { p.auf = Math.max(0, p.auf - dt * 2); return; } }
    if (p.rest > 0) { if ((p.rt -= dt) > 0) return; p.rest--; p.rt = W.takt; } else { if (!p.ein.feuer || p.lade > 0 || p.heiss > 0 || this.ende) return; p.ps = p.pt >= 1 ? p.pa : null; if (p.waffe !== 'zwil') { p.pt = 0; p.pa = null; } p.lade = W.lade * (1 - .04 * p.n.lader) * (p.crew.haas && p.hp < p.F.hp * .4 ? 1 - .14 * p.crew.haas : 1); p.erst = p.crew.okafor && this.t - p.seit_ > 5 ? 1 + .25 * p.crew.okafor : 1; p.seit_ = this.t; if (W.salve) { p.rest = W.salve - 1; p.rt = W.takt; } } p.schutz = 0; if (p.nebel > 0) p.nebel = Math.min(p.nebel, .4); if (W.hitze) { p.hitze += W.hitze; if (p.hitze >= 1) { p.heiss = 1.8; this.melde('heiss', { p }); } }
    this.abschuss(p, 1); if (p.fx.dopp) p.dz = .16;
  }
  abschuss(p, fak) {
    const W = fak === 1 ? p.W : { ...p.W, dmg: p.W.dmg * fak, platz: (p.W.platz || 0) * fak }, w = p.waffe;
    const m = p.muend, r = p.rohr; let s = W.stoss / F2(p); p.v.addScaledVector(r, -s); a3.crossVectors(a4.copy(m).sub(p.p), a5.copy(r).multiplyScalar(-s * .22)); p.w.addScaledVector(a3, w === 'hagel' ? 1 : 1.5);
    if (w !== 'rail') this.melde('schuss', { p, w, x: m.x, y: m.y, z: m.z, r: r.clone() });
    if (w === 'rail') return this.strahl(p, W); if (w === 'flamm') return this.flamme(p, W);
    if (w === 'boe') {
      for (const o of this.pz) { if (o.tot || o === p) continue; a1.copy(o.p).sub(m); const d = a1.length(); a1.normalize(); if (d < 25 * p.weite && a1.dot(r) > (d < 5 ? .3 : .84) && this.k.sicht(m.x, m.y, m.z, o.p.x, o.p.y + .6, o.p.z)) { const f = 1 - d / 34; if (this.feind(p, o)) { if (d < 14 && !(o.schutz > 0) && !(o.schild > 0) && this.w() < .55) { const L = o.tl.filter(t => !t.ab); if (L.length) this.teilAb(o, L[this.w() * L.length | 0], p); } this.treff(o, p, W.dmg * f, w); } if (o.schutz <= 0) { a1.y += .25; o.v.addScaledVector(a1.normalize(), 15 * f / F2(o)); o.w.x += (this.w() - .5) * 2 * f; o.w.z += (this.w() - .5) * 2 * f; } } }
      for (const b of this.schuss) { a1.copy(b.p).sub(m); const d = a1.length(); if (b.von !== p && d < 24 && a1.normalize().dot(r) > .75) { b.v.copy(r).multiplyScalar(b.v.length() * 1.1); b.von = p; b.t = 0; this.melde('prall', { x: b.p.x, y: b.p.y, z: b.p.z }); } }
      const h = this.k.hoch(m.x + r.x * 3, m.z + r.z * 3); if (r.y < -.12 && m.y + r.y * 3 < h + .6) p.v.addScaledVector(r, -9 / F2(p));
      for (const o of this.k.dinge) if (!o.weg && o.max) { a1.set(o.x - m.x, 0, o.z - m.z); const d = a1.length(); if (d < 13 + o.hx && a1.normalize().dot(r) > .75) this.kratz(o, 26, p); } return;
    }
    const v = r.clone(); if (w === 'hagel') { v.x += (this.w() - .5) * .032; v.y += (this.w() - .5) * .024; v.z += (this.w() - .5) * .032; v.normalize(); } if (w === 'rak' || fak < 1) { const e = w === 'rak' ? .026 : .012, x = this.w() * 6.283, q = Math.sqrt(this.w()) * e; a1.set(-r.z, 0, r.x).normalize(); a2.crossVectors(a1, r); v.addScaledVector(a1, Math.cos(x) * q).addScaledVector(a2, Math.sin(x) * q).normalize(); } v.multiplyScalar(W.v * (1 + .07 * p.n.optik)); const ab = m.clone(); if (w === 'zwil') { p.seite = -(p.seite || 1); a1.set(-r.z, 0, r.x).normalize(); ab.addScaledVector(a1, p.seite * .2 * p.g); }
    const zl = p.ps && !p.ps.tot ? p.ps : null; if (zl && w === 'rak') { const s = v.length(); v.y += s * .5; v.setLength(s); } this.schuss.push({ id: ++this.nr, w, W: zl ? { ...W, g: 0, dmg: W.dmg * (w === 'rak' ? .74 : 1) } : W, von: p, p: ab, v, t: 0, pr: 0, fx: p.fx, erst: p.erst, zl, zh: w === 'rak' ? 1 : 0 });
  }
  // Schienengeschütz: eine gerade Linie durch alles, was im Weg steht
  strahl(p, W) {
    const o = a5.copy(p.muend).clone(), r = p.rohr.clone(), L = 150 * p.weite, von = p; let d = L; for (let s = 0; s < L; s += .8) { const x = o.x + r.x * s, y = o.y + r.y * s, z = o.z + r.z * s; if (y < this.k.hoch(x, z)) { d = s; break; } const h = this.k.triff(x, y, z); if (h) { if (h.max && h.max < 260) { if (h !== this.letzt_) { this.letzt_ = h; this.kratz(h, W.dmg * 1.6, p); this.melde('durch', { o: h, x, y, z, r, zu: new V(x + r.x * 3, y + r.y * 3, z + r.z * 3) }); } } else { d = s; break; } } } this.letzt_ = null;
    const T = []; for (const q of this.pz) { if (q.tot || q === p) continue; a1.copy(q.p).sub(o); a1.y += .3 * q.g; const l = a1.dot(r); if (l < 0 || l > d + q.hz) continue; const e = Math.sqrt(Math.max(0, a1.lengthSq() - l * l)); if (e < 1.55 * q.g) T.push([l, q]); } T.sort((a, b) => a[0] - b[0]); const zu = o.clone().addScaledVector(r, d); this.melde('rail', { p, w: 'rail', x: o.x, y: o.y, z: o.z, zu, r });
    T.slice(0, 3).forEach(([l, q], i) => { const x = o.x + r.x * (l - q.hx), y = o.y + r.y * l, z = o.z + r.z * (l - q.hx), b = { p: new V(x, y, z), v: r.clone().multiplyScalar(200), w: 'rail', W: { ...W, dmg: W.dmg * [1, .7, .5][i] }, von, fx: p.fx, ab: 1, erst: p.erst }; this.einschlag(b, q); }); if (!T.length || d < L) { this.melde('einschlag', { w: 'rail', x: zu.x, y: zu.y, z: zu.z, r }); this.graben(zu.x, zu.y, zu.z, 1.8, .25); }
  }
  flamme(p, W) {
    const m = p.muend, r = p.rohr, L = 17.5 * p.weite; for (const o of this.pz) { if (o.tot || o === p || !this.feind(p, o)) continue; a1.copy(o.p).sub(m); a1.y += .4; const d = a1.length(); if (d > L || a1.multiplyScalar(1 / d).dot(r) < (d < 5 ? .7 : .95) || !this.k.sicht(m.x, m.y, m.z, o.p.x, o.p.y + .8, o.p.z)) continue; this.treff(o, p, W.dmg * (1 - .35 * d / L) * (p.erst || 1), 'flamm', o.p.x, o.p.y + .6, o.p.z); this.zuende(o, p, 1.1); }
    for (const o of this.k.dinge) if (!o.weg && o.max && WEICH.has(o.typ)) { a1.set(o.x - m.x, 0, o.z - m.z); const d = a1.length(); if (d < L * .8 + o.hx && a1.normalize().dot(r) > .8) this.kratz(o, W.dmg, p); } if (p.fx.glut && this.w() < .12) { const d = Math.min(L * .8, m.distanceTo(p.ein.ziel)); this.glutfeld(m.x + r.x * d, m.z + r.z * d, 2.6, p); }
  }
  zuende(z, von, d) { if (z.schutz > 0 || z.schild > 0 || z.boss) return; z.brand = { t: 3, z: .5, von, d: Math.max(d, z.brand?.d || 0) }; }
  glutfeld(x, z, r, von) { const y = this.k.hoch(x, z); if (y < this.wasser) return; if (this.glut.length > 16) this.glut.shift(); this.glut.push({ x, y, z, r, t: 4, z_: 0, von }); }
  // Was ein Treffer zusätzlich anrichtet
  wirkung(b, z, n) {
    const x = b.fx || {}, p = b.von; if (!p || z.tot || !this.feind(p, z) || z.schutz > 0 || z.schild > 0) return; const klein = b.w === 'hagel' || b.w === 'flamm';
    if (x.brand && (!klein || this.w() < .25)) this.zuende(z, p, klein ? 1.6 : Math.min(3.4, n * .07)); if (x.emp && !z.boss && (!klein || this.w() < .12) && this.t - (z.empT || -9) > 5) { z.emp = 2; z.empT = this.t; z.cd += 2.5; this.melde('emp', { p: z, von: p, x: z.p.x, y: z.p.y, z: z.p.z }); }
    if (x.berg && !p.tot && p.hp < p.F.hp) { const h = Math.min(n * .12, p.F.hp - p.hp); p.hp += h; if (h > 1) this.melde('berg', { p, n: h }); }
  }
  splittern(b, p, n = 8) { for (let i = 0; i < n; i++) { const a = (i + this.w()) / n * 6.28, h = .15 + this.w() * .7; this.schuss.push({ id: ++this.nr, w: 'mg', W: { ...MG, dmg: (b.W.platz || b.W.dmg) * .075, g: 22 }, von: b.von, p: b.p.clone().addScaledVector(b.v, -.012), v: new V(Math.cos(a) * 42, h * 26, Math.sin(a) * 42), t: .41, pr: 1, nicht: p }); } }
  felder(dt) {
    for (const g of this.glut) { g.t -= dt; if ((g.z_ -= dt) < 0) { g.z_ = .5; for (const p of this.pz) if (!p.tot && this.feind(g.von, p) && Math.hypot(p.p.x - g.x, p.p.z - g.z) < g.r + .8 && p.p.y - g.y < 3) this.treff(p, g.von, 3, 'glut'); } } this.glut = this.glut.filter(g => g.t > 0);
    for (const m of this.minen) { m.t -= dt; m.s -= dt; if (m.t <= 0) { m.weg = 1; continue; } if (m.s > 0) continue; for (const p of this.pz) if (!p.tot && !(p.schutz > 0) && this.feind(m.von, p) && Math.hypot(p.p.x - m.x, p.p.z - m.z) < 2.3 + p.hx && Math.abs(p.p.y - m.y) < 3) { this.hoch_(m); break; } } this.minen = this.minen.filter(m => !m.weg);
    for (const p of this.pz) { if (p.tot) { p.brand = null; p.emp = 0; continue; } if (p.emp > 0) p.emp -= dt; if (p.kfest > 0) p.kfest -= dt; const b = p.brand; if (b) { b.t -= dt; if (b.t <= 0 || p.p.y + .2 < this.wasser) { p.brand = null; continue; } if ((b.z -= dt) <= 0) { b.z = .5; this.treff(p, b.von, b.d, 'feuer'); } } }
  }
  hoch_(m) { m.weg = 1; const b = { p: new V(m.x, m.y + .3, m.z), v: new V(0, 1, 0), w: 'mine', W: m.W, von: m.von, fx: m.fx, erst: m.erst }; this.melde('einschlag', { w: 'mine', x: m.x, y: m.y, z: m.z, r: b.v }); this.platz(b, null); }
  // Explosion mit allen Zusätzen
  platz(b, p) { const W = b.W, x = b.fx || {}; this.knall(b.p.x, b.p.y, b.p.z, W.rad, (W.platz || W.dmg) * (b.erst || 1), b.von, b.w, 9, b); if (x.split) this.splittern(b, p); if (x.glut) this.glutfeld(b.p.x, b.p.z, W.rad * .62, b.von); }
  dachMG(p, dt) {
    if ((p.mt_ = (p.mt_ || 0) - dt) > 0 || p.schutz > 0 || p.nebel > 0) return; p.mt_ = .15; if ((p.mw = (p.mw || 0) - .15) < 0) { p.mw = .45; p.mz = null; let m = 34; for (const o of this.pz) if (!o.tot && this.feind(p, o) && !(o.nebel > 0) && !(o.schutz > 0)) { const d = o.p.distanceTo(p.p); if (d < m && this.k.sicht(p.p.x, p.p.y + 1.7 * p.g, p.p.z, o.p.x, o.p.y + .8, o.p.z)) { m = d; p.mz = o; } } }
    if (!p.mz || p.mz.tot) return; for (const t of p.tl) if (!t.ab && t.i === 'mg') { this.teilOrt(p, t, a1).applyQuaternion(p.q).add(p.p); a1.y += .45 * p.g; a2.copy(p.mz.p).addScaledVector(p.mz.v, a1.distanceTo(p.mz.p) / 130).sub(a1); a2.y += .6; a2.normalize(); a2.x += (this.w() - .5) * .07; a2.y += (this.w() - .5) * .05; a2.z += (this.w() - .5) * .07; this.schuss.push({ id: ++this.nr, w: 'mg', W: MG, von: p, p: a1.clone(), v: a2.clone().multiplyScalar(130), t: 0, pr: 1 }); this.melde('schuss', { p, w: 'mg', x: a1.x, y: a1.y, z: a1.z, r: a2.clone(), neben: 1 }); }
  }
  flug(dt) {
    for (const b of this.schuss) {
      const W = b.W; b.t += dt; if (b.fest) { b.rest -= dt; if (b.an) { if (b.an.tot) b.an = null; else b.p.copy(b.ort).applyQuaternion(b.an.q).add(b.an.p); } if (b.rest <= 0) { if (b.an) b.an.schl = this.wunde(b.an, b.von, W.dmg, b.p.x, b.p.y, b.p.z); this.schlag(b.p.x, b.p.z, W.rad, W.dmg * (b.erst || 1), b.von, 'blitz', b.p.y, b); if (b.fx?.split) this.splittern(b, b.an, 10); if (b.fx?.glut) this.glutfeld(b.p.x, b.p.z, W.rad * .62, b.von); b.weg = 1; } continue; }
      if (b.w === 'kugel') {
        b.v.multiplyScalar(Math.exp(-.5 * dt)); b.zt = (b.zt ?? .25) - dt; const h = Math.max(this.k.hoch(b.p.x, b.p.z), this.wasser) + 1.5; if (b.p.y < h) b.p.y += (h - b.p.y) * Math.min(1, 9 * dt); else b.p.y -= Math.min(1.8 * dt, b.p.y - h); b.p.addScaledVector(b.v, dt);
        if (b.zt <= 0) { b.zt = .33; let z = null, m = 8.5; for (const p of this.pz) if (!p.tot && this.feind(b.von, p) && p.schutz <= 0) { const d = p.p.distanceTo(b.p); if (d < m && this.k.sicht(b.p.x, b.p.y, b.p.z, p.p.x, p.p.y + .7, p.p.z)) { m = d; z = p; } } if (z) { this.melde('zap', { x: b.p.x, y: b.p.y, z: b.p.z, zu: z.p.clone() }); this.treff(z, b.von, W.dmg, 'kugel'); } }
        if (b.t > 3.3 || this.k.triff(b.p.x, b.p.y, b.p.z)) { this.einschlag(b, null, null); } continue;
      }
      if (b.t > (b.w === 'haken' ? .56 * (b.von.weite || 1) : 3)) { b.weg = 1; continue; } b.v.y -= W.g * dt; if (this.tornado) { const T = this.tornado, dx = T.x - b.p.x, dz = T.z - b.p.z, d = Math.hypot(dx, dz); if (d < 16) { b.v.x += -dz / d * 90 * dt; b.v.z += dx / d * 90 * dt; } }
      // Lenken: Raketen steigen erst und stoßen dann von oben aufs Dach
      if (b.zl && b.t > .08) { const z = b.zl; if (z.tot || z.nebel > 0) b.zl = null; else { const s = b.v.length(); this.peilOrt(z, b.p, a1).addScaledVector(z.v, Math.min(.5, z.p.distanceTo(b.p) / s * .5)).sub(b.p); const L = Math.hypot(a1.x, a1.z); if (b.zh && L > 13) a1.y += Math.min(13, L * .38); else b.zh = 0; b.v.multiplyScalar(1 / s).lerp(a1.normalize(), Math.min(1, (b.zh ? 4 : 8) * dt)).normalize().multiplyScalar(s); } }
      const L = b.v.length() * dt, n = Math.ceil(L / .7); const alt = a4.copy(b.p);
      schritte: for (let i = 0; i < n; i++) {
        b.p.addScaledVector(b.v, dt / n);
        for (const p of this.pz) { if (p.tot || p === b.nicht || p === b.von && b.t < .4) continue; if (Math.abs(p.p.x - b.p.x) > p.hz + 2 || p.koloss && b.von === p) continue; if (b.w === 'zwil' && this.feind(b.von, p) && p.p.distanceToSquared(b.p) < (2.1 + p.hx) ** 2) { this.einschlag(b, null, null); break schritte; } a1.copy(b.p).sub(p.p).applyQuaternion(q1.copy(p.q).invert()); if (Math.abs(a1.x) < p.hx + .25 && a1.y > -.8 * p.g && a1.y < 1.55 * p.g && Math.abs(a1.z) < p.hz + .25) { if (p.schild > 0 && this.feind(b.von, p) && b.w !== 'donner') { b.von = p; b.v.multiplyScalar(-1); b.t = 0; b.p.addScaledVector(b.v, .03); this.melde('prall', { x: b.p.x, y: b.p.y, z: b.p.z }); break schritte; } this.einschlag(b, p); break schritte; } }
        const h = this.k.hoch(b.p.x, b.p.z), o = this.k.triff(b.p.x, b.p.y, b.p.z); if (b.p.y < h || o) {
          if (b.w === 'mine' && !(o && b.p.y > h + .8)) { b.weg = 1; const M_ = this.minen.filter(m => m.von === b.von); if (M_.length >= 5) M_[0].weg = 1; this.minen.push({ id: b.id, x: b.p.x, y: h, z: b.p.z, t: 26, s: .7, von: b.von, W, fx: b.fx, erst: b.erst }); this.melde('liegt', { x: b.p.x, y: h, z: b.p.z }); break; }
          if (b.w === 'hagel' && b.pr < (b.fx?.quer ? 3 : 1)) { b.pr++; if (b.fx?.quer) b.nicht = null; if (o) this.kratz(o, W.dmg, b.von); b.p.addScaledVector(b.v, -dt / n * 1.5); if (o) { const u = b.p.x - o.x, t = b.p.z - o.z, lx = u * o.c - t * o.s, lz = u * o.s + t * o.c; if (b.p.y > o.y + o.hy) n0.set(0, 1, 0); else if (o.rund) n0.set(u, 0, t).normalize(); else if (Math.abs(lx) / o.hx > Math.abs(lz) / o.hz) n0.set(o.c, 0, -o.s).multiplyScalar(Math.sign(lx)); else n0.set(o.s, 0, o.c).multiplyScalar(Math.sign(lz)); } else this.k.normale(b.p.x, b.p.z, n0); b.v.addScaledVector(n0, -2 * b.v.dot(n0)).multiplyScalar(.62); this.melde('eis', { x: b.p.x, y: b.p.y, z: b.p.z }); break; }
          this.einschlag(b, null, o); break;
        }
        if (b.p.y < this.wasser && !b.nass) { b.nass = 1; this.melde('platsch', { x: b.p.x, z: b.p.z, n: b.w === 'hagel' ? .3 : 1 }); if (b.w !== 'haken') { b.weg = 1; if (PAKT.has(b.w)) this.platz(b, null); break; } }
      }
    }
    this.schuss = this.schuss.filter(b => !b.weg);
    for (const b of this.blitze) { b.t -= dt; if (b.t <= 0) { this.schlag(b.x, b.z, b.rad, b.dmg, b.von, b.art); b.weg = 1; } } this.blitze = this.blitze.filter(b => !b.weg);
    for (const o of this.k.dinge) if (o.fall) { const f = o.fall; f.t += dt; if (f.t >= f.d) { const L = o.typ === 'windrad' ? 27 : 25, x1 = Math.sin(f.r), z1 = Math.cos(f.r); o.weg = 1; o.fall = null; for (const p of this.pz) { if (p.tot) continue; const u = (p.p.x - o.x) * x1 + (p.p.z - o.z) * z1, s = Math.abs((p.p.x - o.x) * z1 - (p.p.z - o.z) * x1); if (u > 0 && u < L + 2 && s < 3.4) { this.treff(p, f.von, 85, 'umfall'); p.v.y -= 4; } }
          for (let i = 0; i < 4; i++) { const m = L * (i + .5) / 4, x = o.x + x1 * m, z = o.z + z1 * m, u = this.k.hoch(x, z) - .2, t = { typ: 'truemmer', x, z, yaw: f.r, c: z1, s: x1, hx: 1.1, hy: .95, hz: L / 8, unten: u, y: u + .95, id: this.k.dinge.length, aus: o.typ, n: i }; this.k.dinge.push(t); this.melde('truemmer', { o: t }); } this.k.netz(); this.melde('umfall', { o, r: f.r, L }); } }
  }
  einschlag(b, p, o) {
    if (o?.typ === 'eis') o = null;
    const W = b.W; let { x, y, z } = b.p; if (b.w === 'blitz') { b.fest = 1; b.rest = 1; b.an = p; if (p) b.ort = b.p.clone().sub(p.p).applyQuaternion(p.q.clone().invert()); this.melde('kleb', { x, y, z }); return; }
    if (p && b.w === 'mg') { b.weg = 1; this.melde('einschlag', { w: 'mg', x, y, z, p, r: b.v.clone().normalize() }); p.schl = this.wunde(p, b.von, W.dmg, x, y, z); this.treff(p, b.von, W.dmg, 'mg', x, y, z); return; }
    if (p && W.wucht && !(p.schutz > 0) && !p.koloss) { const q = b.v.clone().normalize(), n = W.wucht * (b.ab ? .5 : 1) / F2(p); p.v.addScaledVector(q, n); a1.set(x, y, z).sub(p.p); a2.crossVectors(a1, q).multiplyScalar(n * .22); a2.y *= .35; p.w.add(a2); }
    if (p && b.w !== 'kugel') { const A = this.winkel(p, b), ernst = this.feind(b.von, p) && !(p.schutz > 0) && !(p.schild > 0) && !p.boss;
      if (ernst && A.cos < .42 && !b.fx?.pen && !b.ab && A.art !== 'dach') { b.ab = 1; b.nicht = p; this.treff(p, b.von, W.dmg * .12, b.w, A.ort.x, A.ort.y, A.ort.z); this.melde('abprall', { p, von: b.von, w: b.w, x: A.ort.x, y: A.ort.y, z: A.ort.z, r: b.v.clone().normalize() }); b.p.copy(A.ort).addScaledVector(A.n, .5); b.v.addScaledVector(A.n, -2 * b.v.dot(A.n)).multiplyScalar(.75); b.v.y += 2 + this.w() * 4; b.v.x += (this.w() - .5) * 6; b.v.z += (this.w() - .5) * 6; return; }
      b.p.copy(A.ort); x = A.ort.x; y = A.ort.y; z = A.ort.z; if (ernst) { p.pf = PANZERUNG[A.art] * (b.von.crew?.novak && (A.art === 'seite' || A.art === 'heck') ? 1 + .1 * b.von.crew.novak : 1); if (A.art === 'heck' && b.w !== 'hagel') this.melde('heck', { p, von: b.von, x, y, z }); } }
    b.weg = 1; const r = b.v.clone().normalize(), dm = (W.platz || W.dmg) * (b.du || 1); this.melde('einschlag', { w: b.w, x, y, z, p, o, r }); if (p) p.schl = this.wunde(p, b.von, dm * (p.pf || 1), x, y, z) * (b.fx?.pen ? .5 : 1); if (PAKT.has(b.w)) { b.p.set(x, y, z); this.platz(b, p); return; }
    if (p) { this.treff(p, b.von, dm * (b.erst || 1), b.w, x, y, z); this.wirkung(b, p, dm); if (b.fx?.split) this.splittern(b, p); if (b.w === 'haken' && this.feind(b.von, p) && p.schutz <= 0 && !b.von.tot) p.zug = { an: b.von, t: 1.6 }; }
    else { if (o) this.kratz(o, W.dmg, b.von); if (b.w === 'haken' && !b.von.tot) b.von.zug = { m: b.p.clone(), t: 1.3 }; }
  }
  schlag(x, z, rad, dmg, von, art, yy, b) { const y = yy ?? Math.max(this.wasser, this.k.boden(x, z, 99)); this.melde('blitz', { x, y, z, von, art }); a6.set(x, y, z); this.knall(x, y, z, rad, dmg, von, art, 8, b); }
  // Wer lange Gas gibt und trotzdem nicht vom Fleck kommt, kriegt einen Schubs in Richtung freies Feld
  anschub(dt) { for (const p of this.pz) { if (p.tot || p.boss || p.schirm) continue; const a = p.an ||= { x: 0, z: 0, t: 0 }; if (Math.hypot(p.p.x - a.x, p.p.z - a.z) > 2.2) { a.x = p.p.x; a.z = p.p.z; a.t = 0; continue; } if (Math.abs(p.ein.gas) < .3 && p.bot !== true || p.kt[0] > 0 || p.kt[1] > 0) continue; a.t += dt; if (a.t < (p.bot ? 5 : 3.5)) continue; a.t = 1; let m = null, md = 1e9; for (const f of this.k.frei) { const d = Math.hypot(f[0] - p.p.x, f[1] - p.p.z); if (d > 7 && d < md && this.k.hoch(f[0], f[1]) > this.wasser) { md = d; m = f; } } if (!m) continue; p.v.set((m[0] - p.p.x) / md * 8, 9, (m[1] - p.p.z) / md * 8); p.wegL = null; this.melde('schubs', { p, x: p.p.x, y: p.p.y, z: p.p.z }); } }
  stoss() {
    const P = this.pz; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j]; if (a.tot || b.tot || a.p.distanceToSquared(b.p) > Math.max(40, (a.hz + b.hz + 1) ** 2)) continue;
      for (const s of [-.6, .6]) for (const t of [-.6, .6]) { a1.set(0, .1, s * a.hz).applyQuaternion(a.q).add(a.p); a2.set(0, .1, t * b.hz).applyQuaternion(b.q).add(b.p); a3.copy(a2).sub(a1); const d = a3.length(), r = (a.hx + b.hx) * .97; if (d >= r || d < .01) continue; a3.multiplyScalar(1 / d); const M = a.F.m + b.F.m, e = (r - d) * .5; a.p.addScaledVector(a3, -e * b.F.m / M); b.p.addScaledVector(a3, e * a.F.m / M); const vn = a4.copy(b.v).sub(a.v).dot(a3); if (vn < 0) { a.v.addScaledVector(a3, vn * 1.3 * b.F.m / M); b.v.addScaledVector(a3, -vn * 1.3 * a.F.m / M); if (vn < -4.5 && this.t - (a.rum || 0) > .35) { a.rum = this.t; this.melde('rums', { x: (a1.x + a2.x) / 2, y: a1.y, z: (a1.z + a2.z) / 2, n: -vn }); if (this.feind(a, b)) { this.treff(b, a, -vn * Math.min(7, a.F.m) * .34 * (1 + .35 * a.n.stachel + .25 * (a.crew.yildiz || 0)), 'ramme'); this.treff(a, b, -vn * Math.min(7, b.F.m) * .34 * (1 + .35 * b.n.stachel + .25 * (b.crew.yildiz || 0)), 'ramme'); if (vn < -8) { this.kette(b, this.w() < .5 ? 0 : 1, 18, a); this.kette(a, this.w() < .5 ? 0 : 1, 18, b); } } } } } }
  }
  kisteNeu(hoch = 34) { const Z = this.zone; for (let q = 0; q < 12; q++) { const f = this.k.frei[this.w() * this.k.frei.length | 0], r = this.w(); if (Math.hypot(f[0] - Z.nx, f[1] - Z.nz) > Z.nr + 8 && Z.ph) continue; if (this.kisten.some(c => c.x === f[0])) continue; this.kisten.push({ id: ++this.nr, typ: r < .3 ? 'flick' : r < .56 ? 'platte' : r < .8 ? 'stufe' : r < .9 ? 'wumms' : 'turbo', x: f[0], z: f[1], y: this.k.hoch(f[0], f[1]) + 1, hoch }); return; } }
  kist(dt) {
    if (this.zone && (this.kisteT -= dt) < 0) { this.kisteT = 5 + dt; if (this.kisten.length < 18) this.kisteNeu(); } if (this.zone) this.kisteT += dt;
    this.kisteT -= dt; if (this.kisteT < 0 && !this.zone) { this.kisteT = this.welt === 'kisten' ? 3 : 9; if (this.kisten.filter(k => k.typ !== 'auge').length < (this.welt === 'kisten' ? 16 : 7)) { const f = this.k.frei[this.w() * this.k.frei.length | 0], r = this.w(); if (f && this.k.hoch(f[0], f[1]) > this.wasser) this.kisten.push({ id: ++this.nr, typ: r < .5 ? 'flick' : r < .76 ? 'wumms' : 'turbo', x: f[0], z: f[1], y: this.k.hoch(f[0], f[1]) + 1, hoch: 34 }); } }
    this.augeT -= dt; if (this.augeT < 0 && !this.kisten.some(k => k.typ === 'auge')) { this.augeT = 80; const x = this.k.id === 'kap' ? 0 : 0, z = this.k.id === 'kap' ? 15 : 0; this.kisten.push({ id: ++this.nr, typ: 'auge', x, z, y: this.k.hoch(x, z) + 1.6, hoch: 45 }); this.melde('auge', {}); }
    for (const c of this.kisten) { if (c.hoch > 0) c.hoch = Math.max(0, c.hoch - 9 * dt); if (c.hoch < 2) for (const p of this.pz) if (!p.tot && Math.hypot(p.p.x - c.x, p.p.z - c.z) < 3.2 && Math.abs(p.p.y - c.y) < 3.5) { c.weg = 1; if (c.typ === 'flick') p.hp = Math.min(p.F.hp, p.hp + p.F.hp * .5); if (c.typ === 'wumms') p.wumms = 10; if (c.typ === 'turbo') p.turbo = 11; if (c.typ === 'platte') p.platte = Math.min(75, p.platte + 50); if (c.typ === 'stufe') p.st = Math.min(3, p.st + 1); if (c.typ === 'auge') { p.macht = 11; p.mt = 0; } this.melde('kiste', { p, typ: c.typ, x: c.x, y: c.y, z: c.z }); break; } if (c.typ !== 'auge' && c.y < this.wasser + .3 && !c.hoch) c.weg = 1; }
    this.kisten = this.kisten.filter(c => !c.weg);
  }
  wetter(dt) {
    const rest = this.dauer - this.t; this.wind.set(Math.sin(this.t * .05) * 5, 0, Math.cos(this.t * .037) * 5);
    this.wasser += kl(this.wasserZiel - this.wasser, -.45 * dt, .45 * dt);
    if (this.ende) { this.tornado = null; return; }
    if (!this.finale && rest < 60 && !this.zone) { this.finale = 1; this.stufe = 13; this.wetterEnde(); this.lage = 'finale'; this.lageT = 99; this.wirbel(99); this.gewT = 2; if (this.k.id === 'kap') this.wasserZiel = 1.9; this.melde('lage', { typ: 'finale' }); }
    if (this.lage) { this.lageT -= dt; if (this.lageT <= 0) { this.wetterEnde(); this.naechst = 11; } }
    else if ((this.naechst -= dt) <= 0) { const l = this.k.def.start, typ = this.welt === 'strom' ? 'gewitter' : this.welt === 'tornado' && this.nummer % 3 < 2 ? (this.nummer++, 'tornado') : this.welt === 'ari' && this.nummer % 2 === 0 ? (this.nummer++, 'ari') : l[(this.folge + this.nummer++) % l.length]; this.lage = typ; this.lageT = typ === 'flut' ? 34 : typ === 'lawine' ? 26 : typ === 'ari' ? 20 : typ === 'jabo' ? 21 : this.welt === 'tornado' ? 40 : 28; this.stufe = Math.min(12, 8 + this.nummer); if (typ === 'tornado') this.wirbel(28); if (typ === 'flut') this.wasserZiel = 2.6; if (typ === 'eis') this.glatt = 1; this.kT = .5; if (typ === 'gewitter') this.gewT = 1.5; this.melde('lage', { typ }); }
    if (this.lage === 'gewitter' || this.lage === 'finale') { this.gewT -= dt; if (this.gewT < 0) { this.gewT = this.lage === 'finale' ? 1.1 : .75; const p = this.pz[this.w() * this.pz.length | 0], nah = this.w() < .55 && !p.tot, tuerme = this.k.dinge.filter(o => !o.weg && o.hy > 9); if (tuerme.length && this.w() < .15) { const o = tuerme[this.w() * tuerme.length | 0]; this.blitze.push({ x: o.x, z: o.z, t: .9, dmg: 40, rad: 5, von: null, art: 'wetter' }); } else this.blitze.push({ x: nah ? p.p.x + (this.w() - .5) * 16 : (this.w() - .5) * 170, z: nah ? p.p.z + (this.w() - .5) * 16 : (this.w() - .5) * 170, t: 1.25, dmg: 30, rad: 5, von: null, art: 'wetter' }); } }
    const T = this.tornado; if (T) { T.t += dt; if (Math.hypot(T.zx - T.x, T.zz - T.z) < 6) { T.zx = (this.w() - .5) * 130; T.zz = (this.w() - .5) * 130; } const d = Math.hypot(T.zx - T.x, T.zz - T.z), a = (this.finale ? 8.5 : 6.5) * dt / d; T.x += (T.zx - T.x) * a + Math.sin(T.t * .9) * 2 * dt; T.z += (T.zz - T.z) * a + Math.cos(T.t * 1.1) * 2 * dt; T.y += (Math.max(this.k.hoch(T.x, T.z), this.wasser) - T.y) * Math.min(1, 3 * dt); for (const o of this.k.dinge) if (!o.weg && o.max && Math.hypot(o.x - T.x, o.z - T.z) < 6 + Math.max(o.hx, o.hz)) this.kratz(o, 55 * dt, null); }
  }
  wirbel() { const a = this.w() * 6.28, x = Math.sin(a) * 92, z = Math.cos(a) * 92; this.tornado = { x, z, y: Math.max(this.k.hoch(x, z), this.wasser), zx: (this.w() - .5) * 50, zz: (this.w() - .5) * 50, t: 0 }; }
  wetterEnde() { if (this.lage) this.melde('ruhe', { typ: this.lage }); this.lage = null; this.tornado = null; this.glatt = this.welt === 'frost' ? 1 : 0; this.wasserZiel = this.k.wasser0; }
}
const F2 = p => Math.sqrt(p.F.m);
