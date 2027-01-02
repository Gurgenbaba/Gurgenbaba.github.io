// Season, Sturmpass, Kisten, Aufträge, Tuning, Weltereignisse. Alles auf dem Gerät, ohne Echtgeld.
import { zufall } from './karte.js';
import { FAHR, WAFFE, LACK, DECK, SPUR, KNALL } from './regeln.js';
export const STUFE = [{ name: 'Gewöhnlich', p: 60, wert: 40, f: '#c9d2d0' }, { name: 'Selten', p: 28, wert: 90, f: '#59c8e8' }, { name: 'Episch', p: 10, wert: 220, f: '#d77bff' }, { name: 'Legendär', p: 2, wert: 600, f: '#ffb11a' }], PECH = 30;
const W = (art, L) => L.map((o, i) => ({ id: art + i, art, i, name: o.name, se: o.se || 0 }));
export const WAREN = [...W('l', LACK), ...W('d', DECK), ...W('s', SPUR), ...W('k', KNALL)], WARE = Object.fromEntries(WAREN.map(w => [w.id, w])), ARTN = { l: 'Lack', d: 'Dachdeko', s: 'Fahrspur', k: 'Abschuss-Effekt' };
const START = ['l0', 'l1', 'l2', 'd0', 's0', 'k0'];
// ---------- Kalender ----------
const TAG = 864e5, S0 = new Date(2026, 11, 28), SW = 8, THEMA = [['Kaltfront', 'Der Winter kommt, die Linie muss stehen.'], ['Gegenstoß', 'Jetzt geht es in die andere Richtung.'], ['Hitzegewitter', 'Staub, Blitz und heiße Rohre.'], ['Herbstorkan', 'Schlamm bis zur Wanne.']];
const tagNr = d => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(2026, 11, 28)) / TAG);
export function kalender(d = new Date()) { const t = Math.max(0, tagNr(d)), w = t / 7 | 0, n = w / SW | 0, mi = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); return { tag: t, woche: w, season: n + 1, name: THEMA[n % 4][0], text: THEMA[n % 4][1], restTage: (n + 1) * SW * 7 - t, restStd: Math.ceil((mi - d) / 36e5), restWoche: 7 - t % 7 }; }
export const WELT = {
  boss: { name: 'Das Ass', text: 'Ein schwerer Einzelkämpfer ist auf dem Feld. Sein Abschuss bringt eine Nachschubkiste.' }, tornado: { name: 'Doppelwirbel', text: 'Der Tornado kommt früher und bleibt länger.' }, schlamm: { name: 'Schlammschlacht', text: 'Tiefer Boden. Alle Panzer fahren langsamer.' }, frost: { name: 'Dauerfrost', text: 'Blitzeis von der ersten bis zur letzten Minute.' }, kisten: { name: 'Nachschub', text: 'Dreimal so viele Kisten am Fallschirm.' }, strom: { name: 'Gewitterfront', text: 'Ununterbrochen Gewitter.' }, ari: { name: 'Sperrfeuer', text: 'Artillerie schießt fast ohne Pause.' }, gold: { name: 'Doppelter Sold', text: 'Jede Runde bringt doppelten Sold.' },
};
export function weltHeute(k = kalender()) { const w = k.tag % 7; return w > 4 ? 'boss' : ['frost', 'gold', 'schlamm', 'kisten', 'strom', 'tornado', 'ari'][(k.tag * 5 + k.woche) % 7]; }
// ---------- Sturmpass ----------
export const PASS = 40, JE = 500, ORKAN = 900;
const lohn = (T, i, o) => { const nr = (T - 1) % 4; const top = [['l19', 'k3', 's5'], ['l20', 'd8', 'k4'], ['l21', 's4', 'd7'], ['l22', 'd6', 'k2']][nr]; if (o) return i === 40 ? top[0] : i === 25 ? top[1] : i === 12 ? top[2] : i % 10 === 0 ? { k: 3 } : i % 5 === 0 ? { k: 2 } : i % 3 === 0 ? { k: 1 } : { t: 60 + i * 2 }; return i === 30 ? ['l12', 'l13', 'l14', 'l15'][nr] : i === 15 ? ['d5', 's2', 'd4', 's3'][nr] : i % 10 === 0 ? { k: 2 } : i % 4 === 0 ? { k: 1 } : i % 2 ? { t: 40 + i } : null; };
export const passLohn = lohn, passStufe = S => Math.min(PASS, S.pass.sp / JE | 0);
// ---------- Aufträge ----------
const fn = Object.keys(FAHR), wn = Object.keys(WAFFE);
const VOR = [['kills', n => `Zerstöre ${n} Gegner`, 8], ['schaden', n => `Richte ${n} Schaden an`, 1500], ['runden', n => `Spiele ${n} Runden zu Ende`, 2], ['siege', n => `Gewinne ${n === 1 ? 'eine Runde' : n + ' Runden'}`, 1], ['ketten', n => `Zerschieß ${n} Ketten`, 6], ['kiste', n => `Sammle ${n} Nachschubkisten`, 5], ['auge', n => `Besetze die Feuerleitstelle${n > 1 ? ` ${n} Mal` : ''}`, 1], ['flug', n => `Überstehe ${n === 1 ? 'einmal' : n + ' Mal'} den Tornado von innen`, 1], ['kraft', n => `Benutze deine Fähigkeit ${n} Mal`, 12], ...wn.map(w => ['w_' + w, n => `${n} Abschüsse mit ${WAFFE[w].name}`, 5]), ...fn.map(f => ['f_' + f, n => `${n} Abschüsse im Fahrzeug ${FAHR[f].name}`, 6])];
// In der laufenden Season bleiben die schon gezogenen Aufträge, wie sie sind
const NEU = new Set(['w_zwil', 'w_rail', 'w_mine', 'w_flamm', 'f_skorpion', 'f_hydra', 'f_dolch']);
function wahl(seed, n, mal, art, sp, ta, alt) { const w = zufall(seed * 7919 + n * 13), L = alt ? VOR.filter(v => !NEU.has(v[0])) : [...VOR], r = []; for (let i = 0; i < n; i++) { const v = L.splice(w() * L.length | 0, 1)[0], z = Math.max(1, Math.round(v[2] * (['siege', 'auge', 'flug'].includes(v[0]) ? Math.ceil(mal * .5) : mal))); r.push({ id: art + seed + '_' + i, k: v[0], z, text: v[1](z), sp, ta }); } return r; }
export const auftraege = k => ({ tag: wahl(k.tag + 1, 3, 1, 't', 180, 60, k.tag < 7), woche: wahl(k.woche + 500, 4, 5, 'w', 700, 220, k.woche < 1), season: wahl(k.season + 9000, 5, 25, 's', 2000, 600, k.season < 2) });
// ---------- Orden: zählen über alles, Nummern nie ändern ----------
export const ORDEN = [
  ['kills', 1, 'Feuertaufe', n => 'Ein Abschuss'], ['kills', 50, 'Jäger', n => '50 Abschüsse'], ['kills', 250, 'Panzerass', n => '250 Abschüsse'], ['kills', 1000, 'Legende', n => '1000 Abschüsse'],
  ['siege', 1, 'Erster Sieg', n => 'Eine Runde gewinnen'], ['siege', 25, 'Kommandeur', n => '25 Runden gewinnen'], ['augesieg', 1, 'Letzter Mann', n => 'Im Kessel gewinnen'], ['augesieg', 10, 'Kesselmeister', n => 'Zehnmal im Kessel gewinnen'], ['auge3', 5, 'Durchhalter', n => 'Fünfmal unter die letzten drei kommen'],
  ['boss', 1, 'Assjäger', n => 'Das Ass abschießen'], ['boss', 10, 'Assbrecher', n => 'Das Ass zehnmal abschießen'], ['flug', 10, 'Sturmreiter', n => 'Zehnmal den Tornado von innen überstehen'], ['kiste', 100, 'Quartiermeister', n => '100 Kisten einsammeln'], ['auge', 10, 'Feuerleitung', n => 'Zehnmal die Feuerleitstelle besetzen'], ['runden', 50, 'Veteran', n => '50 Runden spielen'], ['schaden', 100000, 'Vernichter', n => '100.000 Schaden'],
  ['ruf', 10, 'Feuer anfordern', n => 'Zehnmal Artillerie oder Luftangriff rufen'], ['abpr', 50, 'Dickes Blech', n => '50 Treffer abprallen lassen'], ['ketten', 40, 'Kettensprenger', n => '40 Ketten zerschießen'], ['teile', 150, 'Abwracker', n => '150 Anbauteile abschießen'], ['schraub', 25, 'Feldmechaniker', n => '25 Teile anschweißen'], ['ariki', 15, 'Von oben', n => '15 Gegner mit Artillerie oder Bomben erwischen'],
  ...Object.keys(WAFFE).map(w => ['w_' + w, 60, 'Meister: ' + WAFFE[w].name, n => '60 Abschüsse damit']), ...Object.keys(FAHR).map(f => ['f_' + f, 75, 'Meister: ' + FAHR[f].name, n => '75 Abschüsse damit']),
  ['jagdsieg', 1, 'Festungsbrecher', n => 'Den Brutrax zerlegen'], ['jagdsieg', 10, 'Bezwinger', n => 'Den Brutrax zehnmal zerlegen'], ['jagdhart', 1, 'Unbeugsam', n => 'Den Brutrax auf der höchsten Stufe zerlegen'], ['ausbau', 1, 'Waffenmeister', n => 'Einen Waffeneffekt einbauen'], ['ausbau', 20, 'Rüstkammer', n => '20 Waffeneffekte besitzen'], ['crew', 8, 'Volle Stube', n => 'Alle acht weiteren Crewleute anwerben'], ['kgesch', 20, 'Geschützsammler', n => '20 Geschütze vom Brutrax schießen'],
].map(([k, z, name, t]) => ({ id: k + z, k, z, name, text: t(), ta: z === 1 ? 50 : 200, ki: z === 1 ? 0 : 1 }));
export function ordenCheck(S) { S.orden ??= []; const r = ORDEN.filter(o => !S.orden.includes(o.id) && (S.z[o.k] || 0) >= o.z); for (const o of r) { S.orden.push(o.id); S.taler += o.ta; S.kis += o.ki; } return r; }
// ---------- Tuning ----------
export const TUNE = { f: [['Panzerung', 'Mehr Trefferpunkte'], ['Motor', 'Mehr Tempo'], ['Ketten', 'Schnelleres Wenden'], ['Fähigkeit', 'Fähigkeit lädt schneller']], w: [['Munition', 'Mehr Schaden'], ['Ladewerk', 'Schneller nachladen'], ['Treibladung', 'Schnellere, weitere Schüsse']] }, TMAX = 5, tPreis = n => [80, 160, 280, 440, 640][n];
export const tuneVon = (S, f = S.fahr, w = S.waffe) => ({ f: S.tu[f] || [0, 0, 0, 0], w: S.tu[w] || [0, 0, 0] }), tuneSumme = t => [...t.f, ...t.w].reduce((a, b) => a + b, 0);
export function tuneBot(n, w = Math.random) { const t = { f: [0, 0, 0, 0], w: [0, 0, 0] }; while (n > 0) { const i = w() * 7 | 0, a = i < 4 ? t.f : t.w, k = i < 4 ? i : i - 4; if (a[k] < TMAX) { a[k]++; n--; } } return t; }
// ---------- Spielstand ----------
export function pruefe(S, k = kalender()) {
  S.taler ??= 150; S.kis ??= 2; S.hab ??= [...START]; S.tu ??= {}; S.z ??= {}; S.pech ??= 0; S.orden ??= []; S.spur ??= 0; S.knall ??= 0; if (!S.pass || S.pass.se !== k.season) S.pass = { se: k.season, sp: 0, ork: 0, geholt: [] };
  S.qu ??= {}; for (const [a, n] of [['tag', k.tag], ['woche', k.woche], ['season', k.season]]) if (S.qu[a]?.n !== n) S.qu[a] = { n, basis: { ...S.z }, fertig: [] };
  for (const [a, f, n] of [['l', 'lack', 0], ['d', 'deck', 0], ['s', 'spur', 0], ['k', 'knall', 0]]) if (!S.hab.includes(a + S[f])) S[f] = n; return S;
}
export const stand = (S, a, q) => Math.min(q.z, Math.floor((S.z[q.k] || 0) - (S.qu[a].basis[q.k] || 0)));
export function zaehl(S, k, n = 1) { S.z[k] = (S.z[k] || 0) + n; }
export function abrechnen(S, k = kalender()) { const r = []; for (const [a, L] of Object.entries(auftraege(k))) for (const q of L) if (!S.qu[a].fertig.includes(q.id) && stand(S, a, q) >= q.z) { S.qu[a].fertig.push(q.id); S.pass.sp += q.sp; S.taler += q.ta; r.push(q); } return r; }
export function gib(S, l) { if (!l) return null; if (typeof l === 'string') { const w = WARE[l]; if (S.hab.includes(l)) { S.taler += STUFE[w.se].wert; return { w, doppelt: STUFE[w.se].wert }; } S.hab.push(l); return { w }; } if (l.k) S.kis += l.k; if (l.t) S.taler += l.t; return l; }
// Preis zum Direktkauf und Fundort, für die Vorschau
export const KAUF = [200, 450, 1100, 3000];
export function woher(S, id) { for (let i = 1; i <= PASS; i++) for (const o of [0, 1]) if (lohn(S.pass.se, i, o) === id) return `Feldzug Stufe ${i}${o ? ' (Orkan-Reihe)' : ''} oder Nachschubkiste`; return 'In Nachschubkisten'; }
export function holPass(S) { const n = passStufe(S), r = []; for (let i = 1; i <= n; i++) for (const o of [0, 1]) { const id = (o ? 'o' : 'f') + i; if (o && !S.pass.ork || S.pass.geholt.includes(id)) continue; S.pass.geholt.push(id); const g = gib(S, lohn(S.pass.se, i, o)); if (g) r.push(g); } return r; }
export const passOffen = S => { let c = 0; for (let i = 1; i <= passStufe(S); i++) for (const o of [0, 1]) if ((!o || S.pass.ork) && !S.pass.geholt.includes((o ? 'o' : 'f') + i) && lohn(S.pass.se, i, o)) c++; return c; };
export function kisteAuf(S, w = Math.random) { if (S.kis < 1) return null; S.kis--; S.pech++; let se, r = w() * 100; se = r < STUFE[3].p || S.pech >= PECH ? 3 : r < 12 ? 2 : r < 40 ? 1 : 0; if (se === 3) S.pech = 0; const L = WAREN.filter(x => x.se === se && !START.includes(x.id)); return { ...gib(S, L[w() * L.length | 0].id), se }; }
