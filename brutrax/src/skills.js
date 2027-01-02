// Skills: kleine Helfer für den eigenen Panzer, zwei zum Aussuchen. Ein Druck, eine Wirkung. Dazu der Modus Eroberung
export const SKILL = {
  leistung: { name: 'Mehr Leistung', kurz: 'Leistung', text: 'Sechs Sekunden schneller fahren und besser anziehen', cd: 18, t: 6, f: 0xe8c040, z: 'M4 18a8 8 0 1 1 16 0M12 18l4-7M4 21h16' },
  feuerkraft: { name: 'Feuerkraft', kurz: 'Feuerkraft', text: 'Sechs Sekunden 30 % mehr Schaden', cd: 22, t: 6, f: 0xff6a3a, z: 'M8 21V9c0-4 2-6 4-7 2 1 4 3 4 7v12zM8 17h8M8 9h8' },
  reparatur: { name: 'Reparatur', kurz: 'Reparatur', text: 'Flickt Panzerung, Ketten und beschädigte Technik', cd: 26, t: 3.5, f: 0x6ad080, z: 'M14 6a4.5 4.5 0 0 1 6-3l-3 3 1 2 2 1 3-3a4.5 4.5 0 0 1-6 6L8 21a2.5 2.5 0 0 1-4-4l9-9a5 5 0 0 1 1-2z' },
  lader: { name: 'Schnelllader', kurz: 'Lader', text: 'Sechs Sekunden doppelt so schnell nachladen, heiße Rohre kühlen schneller', cd: 22, t: 6, f: 0x9fc6ff, z: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5' },
  panzerung: { name: 'Zusatz\u00adpanzerung', kurz: 'Panzerung', text: 'Fünf Sekunden 35 % weniger Schaden', cd: 22, t: 5, f: 0xb8bcc0, z: 'M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5zM12 2v20' },
  nebel: { name: 'Nebelwerfer', kurz: 'Nebel', text: 'Vier Sekunden im Nebel. Gegner sehen dich nur aus der Nähe und verlieren die Peilung', cd: 24, t: 4, f: 0xd0d6d8, z: 'M6 14a4 4 0 0 1 1-8 6 6 0 0 1 11 2 3 3 0 0 1 0 6zM5 18h14M8 21h8' },
};
export const NORMAL = Object.keys(SKILL), START = ['feuerkraft', 'reparatur'];
// Was geladen wird, muss passen: zwei verschiedene
export function pruefMag(m) { m = Array.isArray(m) ? m : []; const a = NORMAL.includes(m[0]) ? m[0] : START[0], b = NORMAL.includes(m[1]) && m[1] !== a ? m[1] : a === START[1] ? START[0] : START[1]; return [a, b]; }
export const magBot = w => { const a = NORMAL[w() * NORMAL.length | 0]; let b = a; while (b === a) b = NORMAL[w() * NORMAL.length | 0]; return [a, b]; };
const kl = (x, a, b) => x < a ? a : x > b ? b : x;
// Wie lange wirkt ein Skill noch? Für die Anzeige
export const rest = (p, k) => Math.max(0, { leistung: p.turbo, feuerkraft: p.kf, reparatur: p.rep, lader: p.sl, panzerung: p.zp, nebel: p.nebel }[k] || 0);
export function zuend(K, p, i) {
  const k = p.mag?.[i], S = SKILL[k]; if (!S || p.tot || K.ende || p.mc[i] > 0) return false; p.mc[i] = S.cd;
  if (k === 'leistung') p.turbo = Math.max(p.turbo || 0, S.t); if (k === 'feuerkraft') p.kf = S.t; if (k === 'lader') p.sl = S.t; if (k === 'panzerung') p.zp = S.t; if (k === 'nebel') p.nebel = Math.max(p.nebel || 0, S.t);
  if (k === 'reparatur') { p.rep = S.t; p.brand = null; for (const s of [0, 1]) if (p.kt[s] > 0) p.kt[s] = .01; for (const m in p.mo) if (p.mo[m].t > 0) p.mo[m].t = .01; }
  K.melde('skill', { p, k, x: p.p.x, y: p.p.y, z: p.p.z }); return true;
}
export function skillLauf(K, dt) {
  for (const p of K.pz) { if (p.tot || !p.mag) continue; for (const i of [0, 1]) if (p.mc[i] > 0) p.mc[i] = Math.max(0, p.mc[i] - dt); for (const k of ['kf', 'sl', 'zp']) if (p[k] > 0) p[k] -= dt; if (p.sl > 0) { if (p.lade > 0) p.lade -= dt; if (p.W.hitze) p.hitze = Math.max(0, p.hitze - .25 * dt); } const E = p.ein; for (const [i, n] of [[0, 's1'], [1, 's2']]) if (E[n]) { E[n] = false; zuend(K, p, i); } }
}
// Bots: Wann lohnt sich was?
export function skillBot(K, p, o, d, sieht) {
  if (!p.mag) return; const not = p.letzter && K.t - p.letzter[1] < 2.5, hp = p.hp / p.F.hp, w = K.w(), kampf = o && sieht && d < 60;
  for (const i of [0, 1]) { if (p.mc[i] > 0) continue; const k = p.mag[i]; if (k === 'leistung' ? p.ein.gas > .8 && p.wegL?.length > 5 && w < .08 : k === 'reparatur' ? hp < .55 || p.kt[0] > 0 || p.kt[1] > 0 : k === 'panzerung' ? not && hp < .75 && w < .4 : k === 'nebel' ? not && hp < .45 && w < .4 : kampf && w < .2) { zuend(K, p, i); return; } }
}
// ---------- Modus Eroberung: drei Punkte, wer mehr hält, sammelt schneller ----------
export const ERO_R = 10;
export function eroBauen(K) { const k = K.k; K.ero = [-48, 0, 48].map((x0, i) => { let b = null, m = 1e9; for (let x = x0 - 20; x <= x0 + 20; x += 2) for (let z = -18; z <= 18; z += 2) { if (!k.offen(x, z) || k.hoch(x, z) < k.wasser0 + 1.6) continue; const d = Math.hypot(x - x0, z * 4) + k.steil(x, z) * 22; if (d < m) { m = d; b = [x, z]; } } const [x, z] = b || [x0, 0]; return { i, x, z, y: k.hoch(x, z), o: -1, f: 0, str: 0 }; }); K.eroT = 0; }
export function eroLauf(K, dt) {
  for (const e of K.ero) {
    const n = [0, 0], da = [[], []]; for (const p of K.pz) if (!p.tot && p.team < 2 && Math.hypot(p.p.x - e.x, p.p.z - e.z) < ERO_R) { n[p.team]++; da[p.team].push(p); } e.str = n[0] && n[1] ? 1 : 0; if (n[0] === n[1]) continue;
    const t = n[0] > n[1] ? 0 : 1, r = t ? 1 : -1, alt = e.f, hinten = K.punkte[1 - t] - K.punkte[t] > 25 ? 1.5 : 1; e.f = kl(e.f + r * hinten * dt * (.13 + .06 * Math.min(3, Math.abs(n[0] - n[1]))), -1, 1); if (e.o >= 0 && e.o !== t && alt * e.f <= 0) { e.o = -1; K.melde('verloren', { n: e.i, t: 1 - t, x: e.x, y: e.y, z: e.z }); }
    if (Math.abs(e.f) === 1 && e.o !== t) { e.o = t; K.melde('erobert', { n: e.i, t, p: da[t][0], x: e.x, y: e.y, z: e.z }); }
  }
  if ((K.eroT += dt) >= 1) { K.eroT -= 1; for (const e of K.ero) if (e.o >= 0) K.punkte[e.o] += 1; }
}
// Welchen Punkt soll ein Bot nehmen?
export function eroBot(K, p) { let b = null, m = 1e9; const w = K.w; for (const e of K.ero) { const d = Math.hypot(p.p.x - e.x, p.p.z - e.z), freunde = K.pz.filter(q => q !== p && !q.tot && q.team === p.team && Math.hypot(q.p.x - e.x, q.p.z - e.z) < 16).length, mein = e.o === p.team && Math.abs(e.f) === 1, q = d * .7 + freunde * 22 + (mein ? 80 : 0) + w() * 14 - (e.i === p.ez ? 16 : 0); if (q < m) { m = q; b = e; } } p.ez = b.i; const a = w() * 6.28, r = Math.sqrt(w()) * ERO_R * .7; return [b.x + Math.sin(a) * r, b.z + Math.cos(a) * r]; }
// ---------- Modus Fahnenraub: fremde Fahne holen und zur eigenen bringen ----------
export const FAHNE_R = 4.6;
export function fahneBauen(K) { const k = K.k; K.fa = [1, -1].map((v, t) => { let b = null, m = 1e9; for (let x = -20; x <= 20; x += 2) for (let z = 32; z <= 52; z += 2) { if (!k.offen(x, v * z) || k.hoch(x, v * z) < k.wasser0 + 2) continue; const d = Math.abs(x) * 1.3 + Math.abs(z - 42) + k.steil(x, v * z) * 25; if (d < m) { m = d; b = [x, v * z]; } } const [x, z] = b || [0, v * 42], y = k.hoch(x, z); return { t, hx: x, hy: y, hz: z, x, y, z, tr: null, liegt: 0 }; }); }
const heim = f => { f.x = f.hx; f.y = f.hy; f.z = f.hz; f.tr = null; f.liegt = 0; }, daheim = f => !f.tr && !f.liegt;
export function fahneLauf(K, dt) {
  for (const f of K.fa) {
    const sag = (n, p) => K.melde('fahne', { n, t: f.t, p, x: f.x, y: f.y, z: f.z });
    if (f.tr) { const p = f.tr; if (p.tot) { f.tr = null; f.liegt = 18; f.x = Math.max(-88, Math.min(88, f.x)); f.z = Math.max(-88, Math.min(88, f.z)); f.y = Math.max(K.k.hoch(f.x, f.z), K.wasser); sag('fallen', p); continue; } f.x = p.p.x; f.y = p.p.y; f.z = p.p.z; const e = K.fa[p.team]; if (daheim(e) && Math.hypot(p.p.x - e.hx, p.p.z - e.hz) < FAHNE_R + 1) { K.punkte[p.team]++; p.fb = (p.fb || 0) + 1; heim(f); sag('punkt', p); } continue; }
    if (f.liegt && (f.liegt -= dt) <= 0) { heim(f); sag('zurueck', null); continue; }
    for (const p of K.pz) { if (p.tot || p.team > 1 || p.schirm || Math.hypot(p.p.x - f.x, p.p.z - f.z) > FAHNE_R || Math.abs(p.p.y - f.y) > 5) continue; if (p.team === f.t) { if (f.liegt) { heim(f); sag('zurueck', p); break; } } else { f.tr = p; f.liegt = 0; p.schutz = 0; sag('weg', p); break; } }
  }
}
// Wo soll ein Bot hin? Träger nach Hause, sonst klauen, verteidigen, verfolgen oder begleiten
export function fahneBot(K, p) {
  const w = K.w, mein = K.fa[p.team], ihr = K.fa[1 - p.team], um = (x, z, r) => { const a = w() * 6.28, q = Math.sqrt(w()) * r; return [x + Math.sin(a) * q, z + Math.cos(a) * q]; }; if (ihr.tr === p) return daheim(mein) ? [mein.hx, mein.hz] : um(mein.hx, mein.hz, 12);
  const nr = K.pz.filter(q => q.team === p.team).indexOf(p), d = f => Math.hypot(p.p.x - f.x, p.p.z - f.z); if (mein.liegt && d(mein) < 70) return [mein.x, mein.z]; if (mein.tr && (nr === 0 || nr === 3 || d(mein) < 30)) { const v = mein.tr.v; return [mein.x + v.x * 2, mein.z + v.z * 2]; }
  if (ihr.tr && nr !== 0) return w() < .7 ? um((ihr.x + mein.hx) / 2, (ihr.z + mein.hz) / 2, 9) : um(mein.hx, mein.hz, 16); if (nr === 0) return um(mein.hx, mein.hz, 17); return [ihr.x, ihr.z];
}
