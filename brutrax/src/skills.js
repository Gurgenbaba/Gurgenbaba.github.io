// Skills: Werte, Texte, Zeichen und was sie im Gefecht tun. Zwei zum Aussuchen und ein Spezialangriff, der sich im Kampf auflädt
import { Vector3 as V } from 'three';
// art: wand (quer zum Blick), kreis, linie (vom Panzer weg), selbst. r: Radius, weit: Reichweite, cd: Sekunden
export const SKILL = {
  eiswall: { name: 'Eiswall', text: 'Eine Wand aus Eis bricht aus dem Boden. Sie hält sieben Sekunden Panzer und Geschosse auf und wirft hoch, wer darauf steht', art: 'wand', r: 9, weit: 45, cd: 14, t: 7, f: 0x8fd8ff, z: 'M3 21V11l3-4 3 4v10M9 21V7l3-5 3 5v14M15 21V11l3-4 3 4v10M2 21h20' },
  feuerwand: { name: 'Feuerwand', text: 'Eine Flammenwand, sechs Sekunden lang. Wer durchfährt, brennt', art: 'wand', r: 10, weit: 45, cd: 15, t: 6, f: 0xff7a20, z: 'M2 21h20M5 21c-3-4 1-6 0-10 4 3 5 7 2 10M12 21c-5-5 1-9-1-18 6 5 7 13 3 18M19 21c-3-4 1-6-1-9 5 2 5 7 3 9' },
  sturm: { name: 'Blitzsturm', text: 'Eine Gewitterwolke schlägt drei Sekunden lang auf alles darunter ein und stört die Elektrik', art: 'kreis', r: 10, weit: 55, cd: 18, t: 3.2, f: 0xa8b8ff, z: 'M6 12a4 4 0 0 1 1-8 6 6 0 0 1 11 2 3 3 0 0 1 0 6M12 10l-4 6h5l-3 6' },
  sog: { name: 'Schwerkraft\u00adloch', text: 'Reißt Gegner drei Sekunden zur Mitte und geht dann hoch. Auch Geschosse biegen ab', art: 'kreis', r: 14, weit: 42, cd: 20, t: 2.8, f: 0xb070ff, z: 'M12 8a4 4 0 1 0 4 4M12 4a8 8 0 1 1-8 8M20 12c0-6-5-10-11-10M4 12c0 6 5 10 11 10' },
  riss: { name: 'Erdspalte', text: 'Der Boden reißt in einer Linie auf, Felsen schießen hoch und schleudern Panzer in die Luft', art: 'linie', r: 3, weit: 34, cd: 14, t: 1.3, f: 0xd8a060, z: 'M2 20h20M4 20l2-7 3 7M9 20l3-16 4 16M15 20l3-9 3 9' },
  kuppel: { name: 'Schutzkuppel', text: 'Fünf Sekunden eine Kuppel um dich und dein Team. Geschosse von außen zerplatzen daran', art: 'selbst', r: 8, weit: 0, cd: 20, t: 5, f: 0xffb060, z: 'M2 19a10 10 0 0 1 20 0zM7 19c0-7 2-10 5-10s5 3 5 10M3 14h18' },
  sprung: { name: 'Phasensprung', text: 'Springt bis zu 28 Meter weit, auch durch Wände. Druckwelle beim Start und bei der Landung', art: 'kreis', r: 6, weit: 28, cd: 13, t: .1, f: 0x60ffd8, z: 'M3 18c2-10 10-13 16-9M19 3v6h-6M4 21h4M10 21h3M15 21h6' },
  frost: { name: 'Frostschock', text: 'Friert alle Gegner um dich herum für zwei Sekunden ein', art: 'selbst', r: 15, weit: 0, cd: 17, t: .8, f: 0xc0f0ff, z: 'M12 2v20M3 7l18 10M21 7L3 17M9 3l3 3 3-3M9 21l3-3 3 3' },
  meteor: { u: 1, name: 'Meteor', text: 'Ein brennender Brocken aus dem All. Zwei Sekunden Zeit zum Abhauen, dann ist alles im Kreis Geschichte', art: 'kreis', r: 12, weit: 70, t: 2, f: 0xff5020, z: 'M14 14a5 5 0 1 1-5-5M12 9l9-7M15 12l6-5M9 6l5-4' },
  orbit: { u: 1, name: 'Orbitalstrahl', text: 'Ein Strahl von oben, der vier Sekunden deinem Fadenkreuz folgt und alles schmilzt', art: 'kreis', r: 4, weit: 75, t: 4, f: 0xff4070, z: 'M12 8v12M9 8v11M15 8v11M5 21h14M8 2h8l-2 5h-4z' },
  hose: { u: 1, name: 'Feuertornado', text: 'Ein brennender Wirbel zieht los, sechs Sekunden lang. Er saugt Panzer an und schleudert sie brennend hoch', art: 'kreis', r: 7, weit: 30, t: 6, f: 0xff8a20, z: 'M3 4h18M5 8h13M8 12h10M9 16h6M11 20h3' },
  eiszeit: { u: 1, name: 'Eiszeit', text: 'Alles friert ein: jeder Gegner im Umkreis von 36 Metern, drei Sekunden lang', art: 'selbst', r: 36, weit: 0, t: 1.4, f: 0xe0faff, z: 'M12 1v22M2 6l20 12M22 6L2 18M8 2l4 4 4-4M8 22l4-4 4 4M2 10l5-1-1-5M22 14l-5 1 1 5' },
};
export const ART = Object.keys(SKILL), NORMAL = ART.filter(k => !SKILL[k].u), SPEZI = ART.filter(k => SKILL[k].u), START = ['eiswall', 'feuerwand', 'meteor'];
// Was geladen wird, muss passen: zwei verschiedene normale und ein Spezialangriff
export function pruefMag(m) { m = Array.isArray(m) ? m : []; const a = NORMAL.includes(m[0]) ? m[0] : START[0], b = NORMAL.includes(m[1]) && m[1] !== a ? m[1] : NORMAL.find(k => k !== a && k === START[1]) || START[0]; return [a, b, SPEZI.includes(m[2]) ? m[2] : START[2]]; }
export const magBot = w => { const a = NORMAL[w() * 8 | 0]; let b = a; while (b === a) b = NORMAL[w() * 8 | 0]; return [a, b, SPEZI[w() * 4 | 0]]; };
const kl = (x, a, b) => x < a ? a : x > b ? b : x, v1 = new V(), v2 = new V(), v3 = new V();
// Wo landet der Skill, wenn man hierhin zielt? Gilt für die Vorschau und für den Abwurf
export function zielOrt(K, p, k, z = p.ein.ziel) {
  const S = SKILL[k]; let dx = z.x - p.p.x, dz = z.z - p.p.z, d = Math.hypot(dx, dz); const r = d > .5 ? Math.atan2(dx, dz) : 0; if (S.art === 'selbst' || S.art === 'linie') return { x: p.p.x, y: K.k.hoch(p.p.x, p.p.z), z: p.p.z, r };
  d = kl(d, S.art === 'wand' ? 7 : k === 'hose' ? 9 : 2, S.weit); const x = kl(p.p.x + Math.sin(r) * d, -92, 92), q = kl(p.p.z + Math.cos(r) * d, -92, 92); return { x, y: Math.max(K.k.hoch(x, q), K.wasser), z: q, r };
}
// Abstand zu einer Wand: u längs, w quer
const wandOrt = (b, x, z) => { const c = Math.cos(b.r), s = Math.sin(b.r), dx = x - b.x, dz = z - b.z; return [dx * c - dz * s, dx * s + dz * c]; };
export function eisAn(K, b) { const c = Math.cos(b.r), s = Math.sin(b.r); b.eis = []; for (let i = -2; i <= 2; i++) { const x = b.x + c * i * 3.6, z = b.z - s * i * 3.6, u = K.k.hoch(x, z) - .6, hy = 2.5 - Math.abs(i) * .2; const o = { typ: 'eis', id: -1, x, z, yaw: b.r, c, s, hx: 1.9, hy, hz: .8, unten: u, y: u + hy, max: 0 }; b.eis.push(o); K.k.eis.push(o); } K.k.eisNetz(); }
export function eisAus(K, b) { if (!b.eis) return; for (const o of b.eis) o.weg = 1; K.k.eis = K.k.eis.filter(o => !o.weg); b.eis = null; K.k.eisNetz(); }
const frei = z => !z.tot && !(z.schutz > 0) && !(z.schild > 0), friert = (K, z, t) => { if (z.boss || z.koloss) return; z.frost = Math.max(z.frost || 0, t); K.melde('friert', { p: z, x: z.p.x, y: z.p.y, z: z.p.z }); };
const imKreis = (K, b, r, f) => { for (const z of K.pz) if (!z.tot && K.feind(b.von, z)) { const d = Math.hypot(z.p.x - b.x, z.p.z - b.z); if (d < r + z.hx) f(z, d); } };
// Steht z unter einer Kuppel, in der von nicht steht?
export const gedeckt = (K, z, von) => K.zb.some(b => b.k === 'kuppel' && !K.feind(b.von, z) && z.p.distanceTo(v3.set(b.x, b.y, b.z)) < 8 && von.p.distanceTo(v3) > 8);

export function wirf(K, p, i, ort) {
  const k = p.mag?.[i], S = SKILL[k]; if (!S || p.tot || K.ende || p.frost > 0) return false; if (i < 2 ? p.mc[i] > 0 : p.ul < 1) return false; const o = zielOrt(K, p, k, ort); if (i < 2) p.mc[i] = S.cd / (K.welt === 'kisten' ? 1.1 : 1); else p.ul = 0;
  const b = { id: ++K.nr, k, S, von: p, ...o, t: 0, n: 0 }; p.schutz = 0;
  if (k === 'sprung') {
    let x = o.x, z = o.z, ok = 0; const sx = Math.sin(o.r), cz = Math.cos(o.r); let d = Math.hypot(x - p.p.x, z - p.p.z); for (; d > 3; d -= 1.5) { x = p.p.x + sx * d; z = p.p.z + cz * d; const h = K.k.hoch(x, z); if (K.k.offen(x, z) && h > K.wasser - .4 && !K.pz.some(q => q !== p && !q.tot && Math.hypot(q.p.x - x, q.p.z - z) < 4.5)) { ok = 1; break; } }
    const von = { x: p.p.x, y: p.p.y, z: p.p.z }; if (!ok) { p.mc[i] = 1; return false; } p.p.set(x, K.k.hoch(x, z) + 1.3 * p.g, z); p.v.multiplyScalar(.5); p.v.y = 1; p.zug = null; K.melde('sprung', { p, ...von, zx: p.p.x, zy: p.p.y, zz: p.p.z });
    for (const q of [von, p.p]) { b.x = q.x; b.z = q.z; imKreis(K, b, 6, z_ => { K.treff(z_, p, 20, 'sprung'); }); K.druck(v1.set(q.x, q.y, q.z), 7, 11, p); } return true;
  }
  if (k === 'eiswall') { eisAn(K, b); for (const z of K.pz) if (!z.tot && z !== p) { const [u, w] = wandOrt(b, z.p.x, z.p.z); if (Math.abs(u) < 9.5 && Math.abs(w) < 2.6) { z.v.y += 9 / Math.sqrt(z.F.m) + 2; z.w.x += (K.w() - .5) * 3; z.w.z += (K.w() - .5) * 3; if (K.feind(p, z)) K.treff(z, p, 18, 'eiswall'); } } }
  if (k === 'frost' || k === 'eiszeit') imKreis(K, b, S.r, z => { if (!frei(z)) return; friert(K, z, k === 'frost' ? 2 : 3); K.treff(z, p, k === 'frost' ? 16 : 24, 'frost'); });
  if (k === 'hose') { b.vx = Math.sin(o.r) * 10; b.vz = Math.cos(o.r) * 10; }
  K.zb.push(b); K.melde('zauber', { p, k, i, x: b.x, y: b.y, z: b.z, r: b.r }); return true;
}
export function skillLauf(K, dt) {
  for (const p of K.pz) { if (p.tot) continue; if (p.frost > 0) p.frost -= dt; if (!p.mag) continue; for (const i of [0, 1]) if (p.mc[i] > 0) p.mc[i] = Math.max(0, p.mc[i] - dt); if (p.ul < 1) p.ul = Math.min(1, p.ul + dt / 170 + Math.max(0, p.schaden - (p.us ?? 0)) / 420); p.us = p.schaden; const E = p.ein; for (const [i, n] of [[0, 's1'], [1, 's2'], [2, 's3']]) if (E[n]) { E[n] = false; wirf(K, p, i); } }
  for (const b of K.zb) {
    const S = b.S, p = b.von; b.t += dt; const alle = s => (b.n -= dt) <= 0 && (b.n += s, true);
    switch (b.k) {
      case 'feuerwand': if (alle(.3)) for (const z of K.pz) if (frei(z) && K.feind(p, z)) { const [u, w] = wandOrt(b, z.p.x, z.p.z); if (Math.abs(u) < 10 + z.hx * .5 && Math.abs(w) < 1.3 + z.hz * .6 && z.p.y < b.y + 6) { K.treff(z, p, 5, 'feuerwand'); K.zuende(z, p, 2.6); } } break;
      case 'sturm': if (alle(.36)) { const L = []; imKreis(K, b, S.r, z => frei(z) && L.push(z)); const z = L.length ? L[K.w() * L.length | 0] : null, a = K.w() * 6.28, d = Math.sqrt(K.w()) * S.r, x = z ? z.p.x : b.x + Math.sin(a) * d, q = z ? z.p.z : b.z + Math.cos(a) * d; if (z) { K.treff(z, p, 10, 'sturm'); z.emp = Math.max(z.emp || 0, .7); } K.melde('zblitz', { x, y: z ? z.p.y : K.k.hoch(x, q), z: q }); } break;
      case 'sog': { imKreis(K, b, S.r, (z, d) => { if (!frei(z) || z.boss || d < .8) return; const f = (30 + 22 * (1 - d / S.r)) / Math.sqrt(z.F.m) * dt; z.v.x += (b.x - z.p.x) / d * f; z.v.z += (b.z - z.p.z) / d * f; if (d < 6) z.v.y += 8 * dt; }); for (const s of K.schuss) { v1.set(b.x - s.p.x, b.y + 2.5 - s.p.y, b.z - s.p.z); const d = v1.length(); if (d < S.r && d > 1 && K.feind(p, s.von)) s.v.addScaledVector(v1, 190 * dt / d); } if (b.t >= S.t) { K.melde('zende', { k: b.k, x: b.x, y: b.y, z: b.z }); K.knall(b.x, b.y + 1, b.z, 8, 46, p, 'sog', 13); } break; }
      case 'riss': { const s = b.t * 30; b.da ||= new Set(); for (const z of K.pz) if (!b.da.has(z) && frei(z) && K.feind(p, z)) { const c = Math.cos(b.r), n = Math.sin(b.r), dx = z.p.x - b.x, dz = z.p.z - b.z, l = dx * n + dz * c, w = Math.abs(dx * c - dz * n); if (l > 1 && l < s && l < S.weit + 1 && w < S.r + z.hx * .5) { b.da.add(z); K.treff(z, p, 36, 'riss'); if (!z.boss) { z.v.y += 13 / Math.sqrt(z.F.m) + 3; z.w.x += (K.w() - .5) * 5; z.w.z += (K.w() - .5) * 5; } } } break; }
      case 'kuppel': for (const s of K.schuss) if (!s.weg && !s.fest && K.feind(p, s.von) && s.p.distanceTo(v2.set(b.x, b.y, b.z)) < S.r && s.von.p.distanceTo(v2) > S.r) { s.weg = 1; K.melde('prall', { x: s.p.x, y: s.p.y, z: s.p.z }); } break;
      case 'meteor': if (b.t >= S.t) { K.melde('zende', { k: b.k, x: b.x, y: b.y, z: b.z }); K.knall(b.x, b.y + .5, b.z, S.r, 125, p, 'meteor', 22); K.glutfeld(b.x, b.z, 7, p); } break;
      case 'orbit': { if (!p.tot) { const o = zielOrt(K, p, 'orbit'), dx = o.x - b.x, dz = o.z - b.z, d = Math.hypot(dx, dz), m = Math.min(d, 12 * dt); if (d > .01) { b.x += dx / d * m; b.z += dz / d * m; } } b.y = Math.max(K.k.hoch(b.x, b.z), K.wasser); if (alle(.15)) imKreis(K, b, S.r, (z, d) => { K.treff(z, p, 7.5 * (1 - .4 * d / (S.r + 2)), 'orbit'); if (frei(z)) K.zuende(z, p, 1.5); }); if ((b.g = (b.g || 0) + dt) > .4) { b.g = 0; for (let i = 0; i < 3; i++) K.k.belaste(b.x + i - 1, b.z, 1); } break; }
      case 'hose': { let z = null, m = 26; for (const q of K.pz) if (frei(q) && K.feind(p, q)) { const d = Math.hypot(q.p.x - b.x, q.p.z - b.z); if (d < m) { m = d; z = q; } } if (z) { const d = m || 1, f = 9 * dt; b.vx += (z.p.x - b.x) / d * f; b.vz += (z.p.z - b.z) / d * f; } const L = Math.hypot(b.vx, b.vz) || 1; b.vx *= 10 / L; b.vz *= 10 / L; b.x = kl(b.x + b.vx * dt, -92, 92); b.z = kl(b.z + b.vz * dt, -92, 92); b.y = Math.max(K.k.hoch(b.x, b.z), K.wasser); imKreis(K, b, 10, (z, d) => { if (!frei(z) || z.boss) return; const f = 1 / Math.sqrt(z.F.m), dx = (b.x - z.p.x) / (d || 1), dz = (b.z - z.p.z) / (d || 1); z.v.x += (dx * 26 - dz * 30) * f * dt; z.v.z += (dz * 26 + dx * 30) * f * dt; if (d < 5 && z.p.y < b.y + 9) { z.v.y += 42 * f * dt; z.w.y += 5 * dt; } }); if (alle(.25)) imKreis(K, b, S.r, z => { if (!frei(z)) return; K.treff(z, p, 8, 'hose'); K.zuende(z, p, 2.4); }); break; }
    }
    if (b.t >= S.t) { b.weg = 1; if (b.eis) { eisAus(K, b); K.melde('zende', { k: b.k, x: b.x, y: b.y, z: b.z, r: b.r }); } }
  }
  K.zb = K.zb.filter(b => !b.weg);
}
// Bots: Wann lohnt sich was?
export function skillBot(K, p, o, d, sieht) {
  if (!p.mag || p.frost > 0) return; const not = p.letzter && K.t - p.letzter[1] < 2.5, hp = p.hp / p.F.hp, w = K.w(), z = o ? v1.copy(o.p).addScaledVector(o.v, .7) : null, rar = o && K.zb.some(b => b.von === p);
  for (const i of [2, 0, 1]) { if (i < 2 ? p.mc[i] > 0 : p.ul < 1) continue; let ziel = null; switch (p.mag[i]) {
    case 'eiswall': if (not && hp < .5 && o && sieht && d > 16 && w < .25) ziel = v2.copy(o.p).sub(p.p).setLength(9).add(p.p); break; case 'kuppel': if (not && hp < .6 && w < .25) ziel = p.p; break;
    case 'sprung': if (not && hp < .38 && o && w < .2) ziel = v2.copy(p.p).sub(o.p).setLength(26).add(p.p); break; case 'frost': if (o && d < 12 && w < .3) ziel = p.p; break; case 'riss': if (o && sieht && d < 28 && w < .12) ziel = z; break;
    case 'feuerwand': case 'sog': if (o && sieht && d < 40 && w < .1) ziel = z; break; case 'sturm': if (o && sieht && d < 52 && w < .1) ziel = z; break; case 'meteor': if (o && sieht && d < 65 && o.v.length() < 7 && w < .15) ziel = z; break; case 'orbit': case 'hose': if (o && sieht && d < 50 && w < .12) ziel = z; break; case 'eiszeit': if (o && d < 30 && w < .12) ziel = p.p; break; }
    if (ziel && !rar) { wirf(K, p, i, ziel.clone()); return; } }
}
