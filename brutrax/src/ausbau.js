// Waffen-Ausbau und Crew: Werte und Texte. Was sie im Kampf tun, steht in kern.js
import { WAFFE } from './regeln.js';
// f: Farbe der Leuchtspur und der Karte
export const EFFEKT = {
  brand: { name: 'Brandmunition', text: 'Setzt das Ziel drei Sekunden in Brand', f: 0xff6a1a },
  pen: { name: 'Hartkern', text: 'Prallt nie ab, und Anbauteile schlucken nur halb so viel', f: 0xe8f0ff },
  kett: { name: 'Kettenbrecher', text: 'Doppelter Schaden an Ketten und Reifen', f: 0xffc23a },
  dopp: { name: 'Doppelschuss', text: 'Gleich danach folgt ein zweiter Schuss mit 30 % Schaden', f: 0xffb060 },
  split: { name: 'Splittermantel', text: 'Zerlegt sich beim Einschlag in acht Splitter', f: 0xffe08a },
  flink: { name: 'Schnellverschluss', text: 'Lädt 12 % schneller nach', f: 0x9fd8a0 },
  wucht: { name: 'Wuchtkern', text: '8 % mehr Schaden, wirft das Ziel doppelt so stark zurück', f: 0xffffff },
  emp: { name: 'Störladung', text: 'Bremst das Ziel zwei Sekunden und verzögert seine Fähigkeit', f: 0x6ab8ff },
  berg: { name: 'Bergung', text: '12 % vom Schaden flicken deinen Panzer', f: 0x5ae08a },
  quer: { name: 'Querschläger', text: 'Geschosse prallen bis zu dreimal ab', f: 0xffd070 },
  rad: { name: 'Große Ladung', text: '25 % größerer Explosionsradius', f: 0xff8a3a },
  glut: { name: 'Glutfeld', text: 'Der Boden brennt am Einschlag vier Sekunden weiter', f: 0xff4a10 },
  lenk: { name: 'Suchkopf', text: 'Erfasst Gegner fast doppelt so schnell. Die Flak lernt damit das Lenken', f: 0xb0ff8a },
  kuehl: { name: 'Wassermantel', text: 'Überhitzt 30 % später', f: 0x8ad0ff },
  weit: { name: 'Langer Lauf', text: 'Geschosse fliegen 20 % schneller und weiter', f: 0xd8e0ff },
  krit: { name: 'Präzisionslauf', text: 'Jeder sechste Treffer macht doppelten Schaden', f: 0xff3a5a },
};
// Drei Stufen je Waffe, in jeder Stufe zwei Effekte. Einer davon ist eingebaut
export const AUSBAU = {
  donner: [['flink', 'rad'], ['brand', 'split'], ['dopp', 'glut']], hagel: [['kuehl', 'kett'], ['quer', 'brand'], ['krit', 'berg']], haken: [['weit', 'kett'], ['emp', 'berg'], ['krit', 'brand']], boe: [['weit', 'wucht'], ['kett', 'brand'], ['dopp', 'emp']],
  blitz: [['flink', 'rad'], ['emp', 'kett'], ['split', 'glut']], kugel: [['weit', 'rad'], ['glut', 'berg'], ['emp', 'split']], pak: [['flink', 'weit'], ['pen', 'kett'], ['krit', 'dopp']], rak: [['lenk', 'rad'], ['brand', 'kett'], ['split', 'glut']],
  zwil: [['kuehl', 'rad'], ['kett', 'emp'], ['lenk', 'brand']], rail: [['flink', 'wucht'], ['emp', 'kett'], ['krit', 'berg']], mine: [['rad', 'weit'], ['kett', 'emp'], ['glut', 'split']], flamm: [['kuehl', 'weit'], ['glut', 'berg'], ['emp', 'krit']],
};
export const STUFENPREIS = [150, 350, 700];
export const ausbauVon = (S, w = S.waffe) => { const a = (S.wa ??= {})[w] ||= { hab: [], an: [null, null, null] }; return a; };
export const aktiv = (S, w = S.waffe) => ausbauVon(S, w).an.filter(Boolean);
export const ausbauBot = (w, n, z = Math.random) => AUSBAU[w].slice(0, n).map(p => p[z() * 2 | 0]);
// ---------- Crew ----------
export const SITZ = { k: 'Kommandant', r: 'Richtschütze', l: 'Ladeschütze', f: 'Fahrer' };
export const CREW = {
  weber: { name: 'Ruth Weber', sitz: 'k', p: 0, gabe: 'Lageblick', text: n => `Sieht Gegner auf der Karte ${Math.round(50 * n)} % weiter` },
  kessler: { name: 'Jan Kessler', sitz: 'k', p: 300, gabe: 'Direkter Draht', text: n => `Artillerie schon nach zwei statt drei Abschüssen, Fähigkeit lädt ${Math.round(4 * n)} % schneller` },
  arslan: { name: 'Emre Arslan', sitz: 'k', p: 600, gabe: 'Angriffsbefehl', text: n => `Fähigkeit lädt ${Math.round(14 * n)} % schneller` },
  novak: { name: 'Petra Novak', sitz: 'r', p: 0, gabe: 'Schwachstellen', text: n => `${Math.round(10 * n)} % mehr Schaden an Seite und Heck` },
  lindt: { name: 'Karl Lindt', sitz: 'r', p: 300, gabe: 'Vorhalt', text: n => `Geschosse fliegen ${Math.round(12 * n)} % schneller` },
  sorokin: { name: 'Mila Sorokin', sitz: 'r', p: 600, gabe: 'Kettenjägerin', text: n => `${Math.round(35 * n)} % mehr Schaden an Ketten und Reifen` },
  brandt: { name: 'Otto Brandt', sitz: 'l', p: 0, gabe: 'Flinke Hände', text: n => `Lädt ${Math.round(5 * n)} % schneller nach` },
  okafor: { name: 'Grace Okafor', sitz: 'l', p: 300, gabe: 'Erster Schuss', text: n => `Nach fünf Sekunden Feuerpause ${Math.round(25 * n)} % mehr Schaden` },
  haas: { name: 'Nils Haas', sitz: 'l', p: 600, gabe: 'Letzte Reserve', text: n => `Unter 40 % Panzerung lädt er ${Math.round(14 * n)} % schneller` },
  krueger: { name: 'Lena Krüger', sitz: 'f', p: 0, gabe: 'Bleifuß', text: n => `${Math.round(5 * n)} % mehr Tempo und ${Math.round(12 * n)} % mehr Antritt` },
  petrov: { name: 'Ivan Petrov', sitz: 'f', p: 300, gabe: 'Mechaniker', text: n => `Ketten und Schäden sind ${Math.round(30 * n)} % schneller behoben` },
  yildiz: { name: 'Deniz Yıldız', sitz: 'f', p: 600, gabe: 'Walze', text: n => `Wendet ${Math.round(9 * n)} % schneller und rammt ${Math.round(25 * n)} % härter` },
};
const SCHWELLE = [0, 4, 10, 20, 35];
export const crewStufe = r => { let n = 1; for (let i = 1; i < 5; i++) if (r >= SCHWELLE[i]) n = i + 1; return n; }, crewKraft = st => 1 + .12 * (st - 1), crewNaechst = r => SCHWELLE.find(x => x > r) ?? null;
export function crewVon(S) { const C = S.crew ??= {}; C.hab ??= ['weber', 'novak', 'brandt', 'krueger']; C.an ??= { k: 'weber', r: 'novak', l: 'brandt', f: 'krueger' }; C.r ??= {}; return C; }
export const crewListe = S => { const C = crewVon(S); return Object.fromEntries(Object.values(C.an).filter(i => CREW[i]).map(i => [i, crewKraft(crewStufe(C.r[i] || 0))])); };
export const crewBot = (kraft, z = Math.random) => Object.fromEntries(Object.keys(SITZ).map(s => { const L = Object.keys(CREW).filter(i => CREW[i].sitz === s); return [L[z() * L.length | 0], kraft]; }));
export const crewMittel = S => { const a = Object.values(crewListe(S)); return a.reduce((x, y) => x + y, 0) / (a.length || 1); };
for (const w in WAFFE) if (!AUSBAU[w]) throw Error('Ausbau fehlt: ' + w);
