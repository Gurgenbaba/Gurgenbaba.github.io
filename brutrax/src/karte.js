// Karten: Höhenfeld, Gebäude, Wegenetz. Ohne Grafik, läuft auch auf einem Server.
export const G = 260, N = 321, Z = G / (N - 1), R = 96; // Kantenlänge, Punkte, Zelle, Spielfeldrand
const kl = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { x = kl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const ha = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const rau = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return mix(mix(ha(i, j), ha(i + 1, j), f), mix(ha(i, j + 1), ha(i + 1, j + 1), f), g) * 2 - 1; };
export const fbm = (x, y, o = 4) => { let s = 0, a = .5; while (o--) { s += a * rau(x, y); x = x * 2.03 + 17; y = y * 2.03 + 5; a *= .5; } return s; };
const doppelt = (x, z, f, s) => (fbm(x * f + s, z * f) + fbm(-x * f + s, -z * f)) * .7;
export function zufall(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Bausteine für das Gelände: [art, ...]
const P = (x, z, hx, hz, yaw, H, kante = 3) => ({ x, z, hx, hz, c: Math.cos(yaw), s: Math.sin(yaw), H, kante });
const Ra = (x0, z0, h0, x1, z1, h1, w) => ({ ramp: 1, x0, z0, h0, x1, z1, h1, w });
const D = (typ, x, z, yaw, hx, hy, hz, hp, mehr) => ({ typ, x, z, yaw, hx, hy, hz, hp, ...mehr });
const rund = (typ, x, z, r, hy, hp, mehr) => ({ typ, x, z, yaw: 0, r, hx: r, hz: r, hy, hp, rund: 1, ...mehr });

export const KARTEN = {
  windpark: {
    name: 'Höhe 13', text: 'Umkämpfte Hügel unter alten Windrädern. Wer oben steht, sieht weiter', wasser: -7, start: ['tornado', 'gewitter', 'tornado', 'eis'],
    grund: (x, z) => doppelt(x, z, .019, 3) * 9 + doppelt(x, z, .06, 9) * 1.4 + sm(70, 125, Math.hypot(x, z)) * 7,
    feld: [P(0, 0, 13, 13, .78, 6.5, 2.5), Ra(0, 40, 0, 0, 12, 6.5, 6), Ra(38, -6, 0, 13, -2, 6.5, 6), P(52, 34, 11, 15, .3, 7.5, 2.2), Ra(28, 48, .5, 45, 38, 7.5, 5.5), P(-46, 52, 10, 8, -.4, 5, 2), Ra(-24, 60, 0, -39, 54, 5, 5)],
    dinge: [rund('windrad', 52, 34, 1.3, 13, 190), rund('windrad', -28, 26, 1.3, 13, 190), rund('windrad', 14, 66, 1.3, 13, 190),
      D('scheune', 26, 22, .5, 5, 3.4, 7, 200), D('scheune', -62, 20, 1.3, 5, 3.4, 7, 200), rund('silo', 35, 14, 2.6, 5, 150),
      ...[[8, 26], [-9, 37], [-14, 44], [40, 58], [62, 8], [-44, 34], [70, 52], [-30, 74], [22, 80]].map(([x, z], i) => rund('ballen', x, z, 1.5, 1.3, 40)),
      D('wagen', -6, 16.5, 1.2, 1.5, 1.4, 3.4, 70), D('mauer', 14, 40, .2, 5, .9, .5, 90), D('mauer', -52, 66, 1.4, 6, .9, .5, 90), D('mauer', 78, 24, 1.2, 6, .9, .5, 90),
      D('wagen', 60, 62, .4, 1.5, 1.4, 3.4, 70)],
    baum: 46, licht: 'gold',
  },
  kap: {
    name: 'Kap Sturmwacht', text: 'Hafenstellung rund um den Leuchtturm. Die Flut schneidet Wege ab', wasser: -1.6, start: ['flut', 'tornado', 'flut', 'gewitter'],
    grund: (x, z) => { const k = Math.abs(x + z * .25) + fbm(x * .03, z * .03) * fbm(-x * .03, -z * .03) * 22; return mix(3.4, -9, sm(62, 104, k)) + doppelt(x, z, .024, 40) * 4.6 + doppelt(x, z, .09, 4) * .9 + sm(84, 125, Math.abs(z)) * 13 * sm(100, 60, Math.abs(x)); },
    feld: [P(0, 0, 11, 11, .4, 10, 3), P(0, 0, 21, 19, .4, 5.8, 2.6), Ra(6, 44, 2.6, 3, 19, 5.8, 6), Ra(37, 0, 2.6, 19, 5, 5.8, 6), Ra(-16, 12, 5.8, -5, 6, 10, 5), P(58, -44, 13, 20, 0, 3, 1.4), Ra(36, -50, 2.2, 47, -48, 3, 7), P(-32, 60, 10, 10, .3, 8, 2.4), Ra(-10, 66, 2.6, -24, 62, 8, 5.5)],
    dinge: [rund('leuchtturm', 0, 0, 3.4, 11, 0, { einmal: 1 }),
      D('container', 53, -34, 0, 1.6, 1.5, 4, 150, { f: 0 }), D('container', 53, -34, .08, 1.5, 1.5, 3.9, 150, { f: 1, auf: 3 }), D('container', 63, -46, 1.57, 1.6, 1.5, 4, 150, { f: 2 }), D('container', 52, -58, .5, 1.6, 1.5, 4, 150, { f: 3 }), D('container', 40, -36, .9, 1.6, 1.5, 4, 150, { f: 1 }),
      D('huette', -30, 30, .3, 4, 2.6, 5, 150, { f: 0 }), D('huette', -44, 22, 1.2, 4, 2.6, 5, 150, { f: 1 }), D('huette', 30, 26, -.4, 4, 2.6, 5, 150, { f: 2 }), D('huette', 18, 62, .9, 4, 2.6, 5, 150, { f: 1 }),
      D('kutter', -55, 46, .8, 2.4, 2.2, 6.5, 220), D('kutter', 48, 60, 2.2, 2.4, 2.2, 6.5, 220),
      D('mauer', -14, 32, .2, 5, .9, .6, 110), D('mauer', 36, 10, 1.5, 5, .9, .6, 110), D('mauer', -30, 80, .1, 6, .9, .6, 110), rund('fass', 47, -46, .9, 1, 25, { knall: 1 }), rund('fass', 66, -36, .9, 1, 25, { knall: 1 }), rund('fass', -24, 38, .9, 1, 25, { knall: 1 })],
    baum: 22, licht: 'meer',
  },
  werk: {
    name: 'Umspannwerk Ost', text: 'Nachtgefecht zwischen Trafos, Masten und Hallen', wasser: -6, start: ['gewitter', 'eis', 'gewitter', 'tornado'],
    grund: (x, z) => { const d = Math.max(Math.abs(x), Math.abs(z)); return doppelt(x, z, .03, 70) * 1.6 * sm(10, 60, d) + sm(76, 122, d) * 15 + doppelt(x, z, .05, 7) * 5 * sm(70, 96, d); },
    feld: [P(0, 0, 16, 9, 0, 5, 1.2), Ra(34, 0, 0, 15, 0, 5, 7), P(48, 46, 14, 10, 0, 6, 1.2), Ra(48, 14, 0, 48, 37, 6, 6), Ra(12, 46, 0, 35, 46, 6, 6), P(-52, 40, 12, 12, 0, -3.4, 5), P(-52, 40, 4, 4, .78, 1, 1.4)],
    dinge: [rund('mast', 20, 24, 1.5, 13, 170), rund('mast', -22, 58, 1.5, 13, 170), rund('mast', 74, 6, 1.5, 13, 170),
      D('trafo', 8, 24, 0, 3, 2.6, 2.3, 130, { knall: 2 }), D('trafo', -28, 20, 1.57, 3, 2.6, 2.3, 130, { knall: 2 }), D('trafo', 54, 46, 0, 3, 2.6, 2.3, 130, { knall: 2 }), D('trafo', -72, 14, 1.57, 3, 2.6, 2.3, 130, { knall: 2 }), D('trafo', 26, 66, .3, 3, 2.6, 2.3, 130, { knall: 2 }),
      D('halle', -8, 42, 0, 7, 3.6, 4.5, 280), D('halle', 72, 34, 1.57, 7, 3.6, 4.5, 280), D('container', 30, 34, .3, 1.6, 1.5, 4, 150, { f: 1 }), D('container', -36, 74, 1.2, 1.6, 1.5, 4, 150, { f: 3 }), D('container', -60, 64, .1, 1.6, 1.5, 4, 150, { f: 0 }),
      D('mauer', 0, 13.5, 0, 5, .9, .5, 110), D('mauer', 38, 22, 1.57, 5, .9, .5, 110), D('mauer', -40, 50, .6, 5, .9, .5, 110), D('mauer', 60, 70, .2, 6, .9, .5, 110), rund('fass', -16, 30, .9, 1, 25, { knall: 1 }), rund('fass', 40, 60, .9, 1, 25, { knall: 1 }), rund('fass', 66, 20, .9, 1, 25, { knall: 1 })],
    baum: 26, licht: 'nacht',
  },
};
KARTEN.alm = {
  name: 'Eisjoch', text: 'Gebirgspass im Schnee. Lawinen räumen die Täler leer', wasser: -8, start: ['lawine', 'eis', 'lawine', 'tornado'],
  grund: (x, z) => doppelt(x, z, .02, 21) * 5 + doppelt(x, z, .07, 33) * 1.1 + sm(74, 124, Math.hypot(x, z)) * 26 + doppelt(x, z, .04, 55) * 9 * sm(80, 110, Math.hypot(x, z)),
  feld: [P(0, 0, 12, 17, .5, 9, 3), Ra(8, 44, 0, 4, 15, 9, 6), Ra(38, -8, 0, 10, -3, 9, 6), P(54, 30, 13, 12, -.2, 7.5, 2.6), Ra(26, 44, 0, 43, 34, 7.5, 6), P(-50, 46, 11, 13, .35, 6.5, 2.4), Ra(-24, 62, 0, -40, 52, 6.5, 6), P(-30, 14, 7, 5, .9, 5.5, 1.8), Ra(-44, 6, 0, -35, 11, 5.5, 4.5)],
  dinge: [rund('mast', 24, 24, 1.5, 13, 170), rund('mast', -16, 62, 1.5, 13, 170), rund('mast', 70, 8, 1.5, 13, 170),
    D('huette', 55, 30, .3, 4, 2.6, 5, 170, { f: 0 }), D('huette', -52, 46, 1.4, 4, 2.6, 5, 170, { f: 2 }), D('huette', 18, 60, .8, 4, 2.6, 5, 170, { f: 1 }), D('huette', -66, 14, .1, 4, 2.6, 5, 170, { f: 0 }), D('scheune', 78, 44, 1.2, 5, 3.4, 7, 220),
    ...[[6, 34], [-12, 40], [34, 12], [30, 58], [-34, 34], [64, 52], [-60, 66], [46, 68]].map(([x, z]) => rund('igel', x, z, 1.1, .9, 130)), ...[[14, 48, .4], [-24, 46, 1.3], [44, 14, .2], [-46, 24, 1.9], [60, 66, .9], [-30, 78, .2]].map(([x, z, y]) => D('holz', x, z, y, 3, 1.15, 1.1, 90)), D('mauer', -4, 53, .1, 6, .9, .5, 110), D('mauer', 36, 30, 1.2, 5, .9, .5, 110)],
  baum: 44, licht: 'schnee',
};
KARTEN.rummel = {
  name: 'Graustein', text: 'Zerbombte Stadt. Häuserkampf zwischen Ruinen und Barrikaden', wasser: -8,
  grund: (x, z) => doppelt(x, z, .025, 91) * 2.4 * sm(12, 50, Math.hypot(x, z)) + sm(78, 124, Math.hypot(x, z)) * 17 + doppelt(x, z, .05, 7) * 5 * sm(76, 100, Math.hypot(x, z)),
  feld: [P(0, 0, 14, 14, .4, 4.5, 1.6), Ra(9, 38, 0, 4, 13, 4.5, 6.5), Ra(38, -12, 0, 13, -4, 4.5, 6.5), P(50, 44, 13, 11, .2, 6.5, 1.8), Ra(22, 52, 0, 38, 47, 6.5, 6), P(-54, 26, 9, 13, -.15, 5, 1.8), Ra(-30, 34, 0, -46, 30, 5, 6)],
  dinge: [D('bunker', 0, 0, .4, 4.2, 1.7, 3.4, 0, { einmal: 1 }), D('ruine', 34, 20, .5, 5.4, 5, 4, 420, { f: 0 }), D('ruine', -28, 58, .15, 6, 5.5, 4.6, 460, { f: 1 }), D('ruine', -66, 54, 1.1, 5.4, 5, 4, 420, { f: 2 }), D('ruine', 70, 8, 1.5, 5.4, 4, 4, 380, { f: 0 }),
    D('wrack', 14, 27, .6, 1.5, .9, 2.3, 160, { f: 0 }), D('wrack', -44, 44, 2.2, 1.5, .9, 2.3, 160, { f: 1 }), D('sandwall', 24, 36, 1.1, 3.4, .75, .7, 110), D('sandwall', -12, 30, -.4, 3.4, .75, .7, 110), D('sandwall', -20, 20, 1.7, 3.4, .75, .7, 110), D('sandwall', 52, 46, .2, 3.4, .75, .7, 110), D('sandwall', -56, 28, 1.4, 3.4, .75, .7, 110),
    rund('igel', 16, 66, 1.1, .9, 130), rund('igel', 4, 50, 1.1, .9, 130), rund('igel', 46, 28, 1.1, .9, 130), rund('igel', -8, 42, 1.1, .9, 130), rund('fass', 8, 46, .9, 1, 25, { knall: 1 }), rund('fass', -40, 40, .9, 1, 25, { knall: 1 }), rund('fass', 60, 58, .9, 1, 25, { knall: 1 }), D('container', -74, 34, .5, 1.6, 1.5, 4, 150, { f: 2 }), D('mauer', 0, 58, .1, 6, .9, .5, 110), D('mauer', 44, 8, 1.4, 5, .9, .5, 110)],
  baum: 24, licht: 'rummel', krater: 15,
};
KARTEN.windpark.start = ['ari', 'tornado', 'jabo', 'gewitter', 'ari', 'tornado']; KARTEN.kap.start = ['flut', 'jabo', 'tornado', 'ari', 'flut', 'gewitter']; KARTEN.werk.start = ['gewitter', 'ari', 'eis', 'jabo', 'tornado']; KARTEN.alm.start = ['lawine', 'ari', 'eis', 'lawine', 'jabo', 'tornado']; KARTEN.rummel.start = ['ari', 'jabo', 'gewitter', 'ari', 'jabo', 'tornado'];
// Kriegsspuren auf den übrigen Karten
KARTEN.windpark.dinge.push(D('wrack', 4, 52, .9, 1.5, .9, 2.3, 160, { f: 0 }), D('wrack', -38, 12, 2.4, 1.5, .9, 2.3, 160, { f: 1 }), D('sandwall', 20, 50, .5, 3.4, .75, .7, 110), rund('igel', -20, 52, 1.1, .9, 130), rund('igel', 46, 20, 1.1, .9, 130)); KARTEN.windpark.krater = 11;
KARTEN.kap.dinge.push(D('bunker', 30, 46, .6, 3.4, 1.5, 2.8, 420), D('wrack', -40, 46, 1.2, 1.5, .9, 2.3, 160, { f: 1 }), rund('igel', 8, 54, 1.1, .9, 130), rund('igel', -18, 52, 1.1, .9, 130)); KARTEN.kap.krater = 7;
KARTEN.werk.dinge.push(D('wrack', -20, 44, .4, 1.5, .9, 2.3, 160, { f: 0 }), D('sandwall', 22, 14, 0, 3.4, .75, .7, 110), D('sandwall', -44, 24, 1.57, 3.4, .75, .7, 110), rund('igel', 14, 60, 1.1, .9, 130), rund('igel', -50, 74, 1.1, .9, 130)); KARTEN.werk.krater = 9;
KARTEN.alm.dinge.push(D('wrack', 8, 54, 2, 1.5, .9, 2.3, 160, { f: 1 }), D('bunker', -40, 64, .3, 3.4, 1.5, 2.8, 420)); KARTEN.alm.krater = 9;
const HART = new Set(['ruine', 'bunker', 'scheune', 'halle', 'huette', 'trafo', 'silo', 'kutter', 'leuchtturm', 'windrad', 'mast', 'container']);

export class Karte {
  constructor(id) {
    const K = this.def = KARTEN[id]; this.id = id; this.wasser0 = K.wasser;
    const H = this.H = new Float32Array(N * N), feld = K.feld.flatMap(f => f.ramp ? [f, { ...f, x0: -f.x0, z0: -f.z0, x1: -f.x1, z1: -f.z1 }] : [f, { ...f, x: -f.x, z: -f.z }]);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = i * Z - G / 2, z = j * Z - G / 2; let h = K.grund(x, z);
      const sp = Math.min(Math.hypot(x, z - 82), Math.hypot(x, z + 82)); if (id !== 'kap') h = mix(1, h, sm(14, 30, sp)); else h = mix(3.4, h, sm(14, 30, sp));
      for (const f of feld) {
        if (f.ramp) { const dx = f.x1 - f.x0, dz = f.z1 - f.z0, L = Math.hypot(dx, dz), t = ((x - f.x0) * dx + (z - f.z0) * dz) / L / L, q = Math.abs((x - f.x0) * dz - (z - f.z0) * dx) / L; if (t < -.12 || t > 1.08) continue; const r = mix(f.h0, f.h1, kl(t, 0, 1)), k = sm(f.w + 1.8, f.w * .8, q) * sm(-.12, 0, t); h = mix(h, Math.max(r, h - 1.2), k); }
        else { const a = Math.abs((x - f.x) * f.c - (z - f.z) * f.s) - f.hx, b = Math.abs((x - f.x) * f.s + (z - f.z) * f.c) - f.hz, d = Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0), k = sm(f.kante, 0, d); if (k > 0) h = f.H < 0 ? mix(h, f.H, k) : Math.max(h, mix(h, f.H, k)); }
      }
      H[j * N + i] = h;
    }
    // Gebäude auf ebenen Boden stellen, alles punktsymmetrisch
    this.dinge = []; this.eis = []; let nr = 0;
    for (const d of K.dinge) for (const s of d.einmal ? [1] : [1, -1]) {
      const o = { ...d, x: d.x * s, z: d.z * s, yaw: d.yaw + (s < 0 ? Math.PI : 0), id: nr++, max: 0, wo: s }; // max 0: unzerstörbar, hier kämpfen Panzer gegen Panzer
      if (HART.has(o.typ) && !o.auf) { const r = Math.hypot(o.hx, o.hz) + .5, h = this.hoch(o.x, o.z); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = Math.hypot(i * Z - G / 2 - o.x, j * Z - G / 2 - o.z); if (q < r + 3) H[j * N + i] = mix(h, H[j * N + i], sm(r, r + 3, q)); } }
      this.dinge.push(o);
    }
    for (const o of this.dinge) { o.unten = Math.min(this.hoch(o.x, o.z), HART.has(o.typ) ? 99 : this.hoch(o.x + .8, o.z), HART.has(o.typ) ? 99 : this.hoch(o.x - .8, o.z)) - .05 + (o.auf || 0); o.y = o.unten + o.hy; o.c = Math.cos(o.yaw); o.s = Math.sin(o.yaw); }
    this.start = [[], []];
    for (let i = -2; i <= 2; i++) { this.start[0].push([i * 6, 82 + (i & 1) * 5, Math.PI]); this.start[1].push([-i * 6, -82 - (i & 1) * 5, 0]); }
    this.bel = new Uint8Array(40000); this.lst = new Float32Array(40000); for (let j = 0; j < 200; j++) for (let i = 0; i < 200; i++) this.bel[j * 200 + i] = this.belag(i - 99.5, j - 99.5);
    this.alt = []; { const w = zufall(41); for (let i = 0; i < (K.krater || 0) * 6 && this.alt.length < (K.krater || 0) * 2; i++) { const x = (w() - .5) * 164, z = (w() - .5) * 164, r = 2.2 + w() * 2.4; if (Math.min(Math.hypot(x, z - 84), Math.hypot(x, z + 84)) < 20 || this.hoch(x, z) < this.wasser0 + .6) continue; for (const s of [1, -1]) if (this.krater(x * s, z * s, r, .5 + w() * .25)) this.alt.push([x * s, z * s, r]); } }
    this.frei = []; const w = zufall(5); this.netz();
    for (let k = 0; k < 900 && this.frei.length < 60; k++) { const x = (w() - .5) * 170, z = (w() - .5) * 170; if (this.offen(x, z) && this.hoch(x, z) > this.wasser0 + .6 && this.steil(x, z) < .3) this.frei.push([x, z]); }
  }
  hoch(x, z) { const H = this.H, a = kl((x + G / 2) / Z, 0, N - 1.001), b = kl((z + G / 2) / Z, 0, N - 1.001), i = a | 0, j = b | 0, f = a - i, g = b - j, k = j * N + i; return f + g < 1 ? H[k] + (H[k + 1] - H[k]) * f + (H[k + N] - H[k]) * g : H[k + N + 1] + (H[k + N] - H[k + N + 1]) * (1 - f) + (H[k + 1] - H[k + N + 1]) * (1 - g); }
  // Loch in den Boden sprengen: Mulde mit Wall, höchstens 1,7 Meter tief. Nicht unter Gebäuden
  krater(x, z, r, t) {
    if (Math.max(Math.abs(x), Math.abs(z)) > R + 6 || this.dinge.some(o => !o.weg && Math.hypot(o.x - x, o.z - z) < r * 1.5 + Math.max(o.hx, o.hz))) return 0; const H = this.H, H0 = this.H0 ||= H.slice(), q = r * 1.65, i0 = Math.ceil((x - q + G / 2) / Z), i1 = Math.floor((x + q + G / 2) / Z), j0 = Math.ceil((z - q + G / 2) / Z), j1 = Math.floor((z + q + G / 2) / Z);
    for (let j = Math.max(0, j0); j <= Math.min(N - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(N - 1, i1); i++) { const k = j * N + i, n = ha(i, j) - .5, d = Math.hypot(i * Z - G / 2 - x, j * Z - G / 2 - z) / r * (1 + n * .16); if (d > 1.65) continue; const h = d < 1 ? -t * (1 - d * d) * (1 + n * .5) + t * .3 * sm(.7, 1, d) : t * .3 * sm(1.65, 1, d); H[k] = kl(H[k] + h, H0[k] - 1.7, H0[k] + .65); } return 1;
  }
  // Harter Belag: 0 weicher Boden, 1 Beton oder Asphalt
  belag(x, z) {
    const d = Math.max(Math.abs(x), Math.abs(z)), str = (f, b) => { const e = .5, s = (f(x + e) - f(x - e)) / (2 * e); return Math.abs(z - f(x)) / Math.hypot(1, s) < b ? 1 : 0; }; if (d > 92) return 0;
    if (this.id === 'werk') return d < 71 ? 1 : 0; if (this.id === 'rummel') return d < 76 && fbm(x * .035 + 4, z * .035 - 2, 3) + fbm(-x * .035 + 4, -z * .035 - 2, 3) < .2 ? 1 : 0;
    if (this.id === 'windpark') return str(x => 30 * Math.sin(x * .033) + x * .2, 3.7); if (this.id === 'kap') { const q = (a, b) => Math.abs(a - 56) < 15 && Math.abs(b + 44) < 21; return this.hoch(x, z) > this.wasser0 + 1.2 && (q(x, z) || q(-x, -z) || str(x => -34 * Math.sin(x * .029) - x * .25, 3.6)) ? 1 : 0; } return 0;
  }
  hart(x, z) { const i = (x + 100) | 0, j = (z + 100) | 0; return i >= 0 && j >= 0 && i < 200 && j < 200 && this.bel[j * 200 + i] ? 1 : 0; }
  // Last sammelt sich im Beton, bis er bricht. Gebrochene Platten sacken ab und machen den Weg holprig
  belaste(x, z, n) {
    const i = (x + 100) | 0, j = (z + 100) | 0, k = j * 200 + i; if (i < 0 || j < 0 || i >= 200 || j >= 200 || !this.bel[k]) return 0; const a = this.lst[k]; this.lst[k] = Math.min(2, a + n); const st = a < 1 && this.lst[k] >= 1 ? 1 : a < 1.9 && this.lst[k] >= 1.9 ? 2 : 0; if (!st) return 0;
    if (!this.dinge.some(o => !o.weg && Math.hypot(o.x - x, o.z - z) < Math.max(o.hx, o.hz) + 1.2)) { const H = this.H, H0 = this.H0 ||= H.slice(), u = Math.round((x + G / 2) / Z), v = Math.round((z + G / 2) / Z); for (const [p, q, f] of [[0, 0, 1], [1, 0, .35], [-1, 0, .2], [0, 1, .1], [0, -1, .45]]) { const m = (v + q) * N + u + p; if (m > 0 && m < N * N) H[m] = Math.max(H0[m] - .5, H[m] - (.05 + .07 * ha(u + p, v + q)) * f * st); } } return st;
  }
  steil(x, z) { return Math.hypot(this.hoch(x + 1, z) - this.hoch(x - 1, z), this.hoch(x, z + 1) - this.hoch(x, z - 1)) / 2; }
  normale(x, z, n) { const e = .6; n.set(this.hoch(x - e, z) - this.hoch(x + e, z), 2 * e, this.hoch(x, z - e) - this.hoch(x, z + e)); return n.normalize(); }
  // Boden samt begehbarer Dächer
  boden(x, z, y) { let h = this.hoch(x, z); this.auf = null; for (const o of this.dinge) { if (o.weg) continue; const t = o.y + o.hy; if (t <= h || y < t - .5) continue; const dx = x - o.x, dz = z - o.z; if (o.rund ? dx * dx + dz * dz < o.r * o.r : Math.abs(dx * o.c - dz * o.s) < o.hx && Math.abs(dx * o.s + dz * o.c) < o.hz) { h = t; this.auf = o; } } return h; }
  drin(o, x, y, z, r = 0) { if (o.weg || Math.abs(y - o.y) > o.hy + r) return false; const dx = x - o.x, dz = z - o.z; return o.rund ? dx * dx + dz * dz < (o.r + r) ** 2 : Math.abs(dx * o.c - dz * o.s) < o.hx + r && Math.abs(dx * o.s + dz * o.c) < o.hz + r; }
  triff(x, y, z) { for (const o of this.dinge) if (this.drin(o, x, y, z)) return o; for (const o of this.eis) if (this.drin(o, x, y, z)) return o; return null; }
  sicht(ax, ay, az, bx, by, bz) { const d = Math.hypot(bx - ax, by - ay, bz - az), n = Math.ceil(d / 1.6); for (let i = 1; i < n; i++) { const t = i / n, x = mix(ax, bx, t), y = mix(ay, by, t), z = mix(az, bz, t); if (y < this.hoch(x, z) || this.triff(x, y, z)) return false; } return true; }
  // Wegenetz: 4-Meter-Zellen
  netz() { const n = this.nn = 48; this.zu = new Uint8Array(n * n); this.nh = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = -R + 2 + i * 4, z = -R + 2 + j * 4, k = j * n + i; this.nh[k] = this.hoch(x, z); if (this.dinge.some(o => !o.weg && o.hy > .5 && o.unten < this.nh[k] + 2.5 && this.drin(o, x, o.y, z, 1.7))) this.zu[k] = 1; } this.zuB = this.zu.slice(); this.eisNetz(); }
  // Eiswände kommen und gehen: nur ihre Zellen neu sperren
  eisNetz() { this.zu.set(this.zuB); for (const o of this.eis) if (!o.weg) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const k = this.zelle(o.x + i * 4, o.z + j * 4); if (this.drin(o, -R + 2 + k % 48 * 4, o.y, -R + 2 + (k / 48 | 0) * 4, 1.7)) this.zu[k] = 1; } }
  zelle(x, z) { return kl(Math.floor((z + R) / 4), 0, 47) * 48 + kl(Math.floor((x + R) / 4), 0, 47); }
  offen(x, z) { return !this.zu[this.zelle(x, z)]; }
  weg(ax, az, bx, bz, kosten) {
    const n = 48, s = this.zelle(ax, az), e = this.zelle(bx, bz), g = this._g ||= new Float32Array(n * n), von = this._v ||= new Int16Array(n * n); g.fill(1e9); von.fill(-1); g[s] = 0;
    const heap = [[0, s]], ex = e % n, ey = e / n | 0; let k = 0, best = s, bd = 1e9;
    while (heap.length && k++ < 2600) {
      const top = heap[0], l = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= l[0]) break; heap[i] = heap[c]; i = c; } heap[i] = l; }
      const u = top[1], ux = u % n, uy = u / n | 0, hd = Math.hypot(ux - ex, uy - ey); if (hd < bd) { bd = hd; best = u; } if (u === e) break; if (top[0] - hd > g[u] + .01) continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const x = ux + dx, y = uy + dy; if (x < 0 || y < 0 || x >= n || y >= n) continue; const v = y * n + x; if (this.zu[v] && v !== e || dx && dy && (this.zu[uy * n + x] || this.zu[y * n + ux])) continue; const L = dx && dy ? 1.41 : 1, dh = (this.nh[v] - this.nh[u]) / L; if (dh > 2.5 || dh < -7) continue; const c = g[u] + L * (1 + Math.max(0, dh) * .5 + (dh < -2.5 ? 1 : 0)) + (kosten ? kosten(v) : 0); if (c < g[v]) { g[v] = c; von[v] = u; let i = heap.length; const q = [c + Math.hypot(x - ex, y - ey), v]; heap.push(q); while (i) { const p = i - 1 >> 1; if (heap[p][0] <= q[0]) break; heap[i] = heap[p]; i = p; } heap[i] = q; } }
    }
    const r = []; for (let u = best; u !== s && u >= 0; u = von[u]) r.push([-R + 2 + u % n * 4, -R + 2 + (u / n | 0) * 4]); return r.reverse();
  }
}
