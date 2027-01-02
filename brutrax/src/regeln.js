// BRUTRAX – alle Werte, Namen und Texte
export const FAHR = {
  kiebitz: { name: 'Kiebitz', art: 'leicht', flink: 1.22, hp: 146, tempo: 18, acc: 16, wend: 2.05, m: 1, g: .88, kraft: 'Rückenwind', kraftText: 'Schub nach vorn, auch in der Luft', cd: 6, text: 'Schnell, lädt 22 % flotter nach, hält nichts aus.' },
  dachs: { name: 'Dachs', art: 'mittel', hp: 121, tempo: 14.5, acc: 12.5, wend: 1.65, m: 1.6, g: 1, kraft: 'Einigeln', kraftText: 'Drei Sekunden Schild, das Geschosse zurückwirft', cd: 11, text: 'Kann alles. Beschwert sich dabei.' },
  walross: { name: 'Walross', art: 'schwer', hp: 193, tempo: 11.5, acc: 10, wend: 1.3, m: 2.6, g: 1.16, kraft: 'Arschbombe', kraftText: 'Hochspringen, plattmachen', cd: 9, text: 'Bremsweg: ja.' },
  flunder: { name: 'Flunder', art: 'Luftkissen', schwebt: 1, hp: 134, tempo: 17, acc: 11, wend: 1.95, m: 1.1, g: .96, kraft: 'Nebelbank', kraftText: 'Viereinhalb Sekunden unsichtbar für alles, was weiter weg ist', cd: 12, text: 'Schwebt, auch über Wasser. Kurven sind Verhandlungssache.' },
};
export const WAFFE = {
  donner: { name: 'Donnerbüchse', text: 'Dicke Granate mit Explosion', dmg: 30, rad: 5, v: 74, g: 16, lade: 1.45, stoss: 7, dreh: 2, streu: .03, weit: 48, reich: 'mittel' },
  hagel: { name: 'Hagelwerfer', text: 'Eiskörner im Dauerfeuer, prallen einmal ab', dmg: 3.65, rad: 0, v: 88, g: 6, lade: .105, stoss: .35, dreh: 2.7, streu: .016, weit: 34, reich: 'mittel', hitze: .036 },
  haken: { name: 'Enterhaken', text: 'Zieht Gegner zu dir oder dich zur Wand', dmg: 41, rad: 0, v: 105, g: 0, lade: 1.7, stoss: 2, dreh: 2.6, streu: .016, weit: 30, reich: '58 m' },
  boe: { name: 'Böenkanone', text: 'Luftstoß, wirft Gegner und Geschosse weg', dmg: 54, rad: 0, v: 0, g: 0, lade: 1, stoss: 5, dreh: 2.6, streu: 0, weit: 13, reich: 'kurz' },
  blitz: { name: 'Blitzmarker', text: 'Klebt fest, eine Sekunde später schlägt der Blitz ein', dmg: 52, rad: 6, v: 82, g: 9, lade: 2.3, stoss: 3, dreh: 2.1, streu: .024, weit: 50, reich: 'weit' },
  kugel: { name: 'Kugelblitz', text: 'Langsame Blitzkugel, die alles in der Nähe zappt und am Ende platzt', dmg: 16, platz: 30, rad: 5, v: 30, g: 0, lade: 2.2, stoss: 2.5, dreh: 2.3, streu: .012, weit: 24, dps: 26, reich: 'mittel' },
};
// Anbauteile. w: Gewicht, hp: hält aus, sch: Anteil vom Treffer, den das Teil schluckt, einmal: frisst einen Treffer, r: Reichweite, max: so viele wirken
export const TRAG = { r: 10, t: 6 }, STUECK = 12;
export const TEIL = {
  blech: { name: 'Stahlplatte', text: 'Schluckt 60 % vom Treffer, bis sie abfällt', art: 'schutz', w: 2, hp: 36, sch: .6, r: .55 },
  kachel: { name: 'Knallkachel', text: 'Explodiert nach außen und frisst einen dicken Treffer', art: 'schutz', w: 2, hp: 1, einmal: 26, r: .42 },
  sack: { name: 'Sandsäcke', text: 'Billig, staubig, hilft trotzdem', art: 'schutz', w: 1, hp: 22, sch: .4, r: .5 },
  schuerze: { name: 'Ketten\u00adschürze', text: 'Schützt die Kette dahinter', art: 'schutz', w: 2, hp: 48, sch: .3, kette: 1, r: .95 },
  ersatz: { name: 'Ersatzkette', text: 'Gerissene Kette ist 30 % schneller geflickt', art: 'kraft', w: 1, hp: 20, sch: .3, r: .5, max: 2 },
  flick: { name: 'Flickkiste', text: 'Repariert langsam, wenn dich fünf Sekunden keiner trifft', art: 'kraft', w: 2, hp: 14, r: .4, max: 2 },
  stachel: { name: 'Rammdorn', text: 'Rammen tut 35 % mehr weh', art: 'kraft', w: 2, hp: 30, r: .4, max: 3 },
  duese: { name: 'Nachbrenner', text: '3,5 % mehr Tempo, Flammen inklusive', art: 'kraft', w: 3, hp: 14, r: .4, max: 2 },
  ableiter: { name: 'Blitzableiter', text: 'Blitze tun 15 % weniger weh', art: 'kraft', w: 1, hp: 10, r: .35, max: 2 },
  horn: { name: 'Hörner', p: 0 }, schaedel: { name: 'Blechschädel', p: 150 }, blau: { name: 'Blaulicht', p: 0 }, megafon: { name: 'Megafon', p: 60 }, rohr: { name: 'Qualmrohr', p: 0 }, reifen: { name: 'Ersatzreifen', p: 0 }, grill: { name: 'Kugelgrill', p: 120 }, toaster: { name: 'Toaster', p: 80 }, stuhl: { name: 'Gartenstuhl', p: 80 }, glocke: { name: 'Kuhglocke', p: 60 }, schuessel: { name: 'Sat-Schüssel', p: 90 }, wanne: { name: 'Badewanne', p: 260 }, propeller: { name: 'Propeller', p: 140 }, saege: { name: 'Kettensäge', p: 220 }, box: { name: 'Boombox', p: 180 }, pfanne: { name: 'Bratpfanne', p: 60 }, fahne: { name: 'Fahne', p: 0 },
};
for (const k in TEIL) { const t = TEIL[k]; t.art ||= 'spass'; t.w ||= 0; t.hp ||= 9; t.r ||= .35; t.text ||= 'Bringt nichts. Sieht gut aus.'; }
// Der Brutrax ist nicht aufzählbar, damit er nie in Menüs, Kisten oder bei Bots auftaucht
for (const [o, k, v] of [[TEIL, 'kgesch', { name: 'Geschützturm', text: '', art: 'koloss', w: 0, hp: 225, sch: 1, r: .5 }], [TEIL, 'kplatte', { name: 'Bordwand', text: '', art: 'koloss', w: 0, hp: 190, sch: .9, r: .62 }], [TEIL, 'kschlot', { name: 'Schornstein', text: '', art: 'koloss', w: 0, hp: 110, sch: .6, r: .5 }]]) Object.defineProperty(o, k, { value: v });
// se: Seltenheit 0 bis 3, mu: Muster im Lack (0 glatt, 1 Streifen, 2 Flecken, 3 Hagelkörner, 4 Blitzadern, 5 Polarlicht, 6 Glut, 7 Eis, 8 Gold)
export const LACK = [
  ['Ölzeug', 0xf2b90f, 0x23282b], ['Seenot', 0xd9401f, 0xe9e4d6], ['Tiefdruck', 0x2f6f86, 0xe0dccb], ['Moosfrosch', 0x5d7a35, 0xe6c34a], ['Möwe', 0xdcdcd2, 0xc7391e], ['Pflaume', 0x6d3558, 0xf0b44a], ['Rostlaube', 0x8c4a26, 0x3c5a5e], ['Nachtschicht', 0x25292d, 0xff7a1f],
  ['Baustellenbake', 0xe8e4da, 0xd8341c, 1, 1], ['Liegestuhl', 0x2f8f9c, 0xf2ead2, 1, 1], ['Matschepampe', 0x6c5836, 0x3c3322, 1, 2], ['Kuhweide', 0xe6e3d8, 0x1d1f20, 1, 2], ['Hagelschaden', 0x4a6f8c, 0xd6ecf4, 1, 3], ['Streuselkuchen', 0xe9b7a2, 0x9a3c52, 1, 3], ['Wespennest', 0xf0b012, 0x17191a, 1, 1], ['Flecktarnung Balkon', 0x7a9a3e, 0xd05a78, 1, 2],
  ['Kurzschluss', 0x20262e, 0x7fd0ff, 2, 4], ['Gefrierfach', 0x9fd3e4, 0xeefaff, 2, 7], ['Grillabend', 0x1c1816, 0xff5a14, 2, 6], ['Polarnacht', 0x18233a, 0x54ffc0, 3, 5], ['Pollenflug', 0x2c5a34, 0xffe45a, 2, 4], ['Vulkanlampe', 0x2a1030, 0xff3d7a, 3, 6], ['Goldener Herbst', 0xd79a1e, 0x6d3b10, 3, 8], ['Eisbein', 0x6fb4d8, 0xffffff, 3, 7], ['Steuererklärung', 0xb9b7ad, 0x3a5a8a, 2, 1],
].map(([name, a, b, se = 0, mu = 0]) => ({ name, a, b, se, mu }));
export const DECK = [['Windmesser', 0], ['Wetterhahn', 0], ['Gummiente', 1], ['Regenschirm', 1], ['Gartenzwerg', 2], ['Kaktus', 1], ['Wanderpokal', 3], ['Mini-Leuchtturm', 2], ['Diskokugel', 3]].map(([name, se]) => ({ name, se }));
export const SPUR = [['Staub', 0], ['Funkenflug', 1], ['Seifenblasen', 1], ['Schneegestöber', 1], ['Regenbogen', 2], ['Glühwürmchen', 2], ['Blitzspur', 3]].map(([name, se]) => ({ name, se }));
export const KNALL = [['Normaler Rums', 0], ['Konfetti', 1], ['Feuerwerk', 2], ['Goldregen', 2], ['Gummienten-Regen', 3]].map(([name, se]) => ({ name, se }));
export const SCHWER = [
  { name: 'Laues Lüftchen', fehler: 4.2, reakt: .9, dmg: .55, feuer: .55 },
  { name: 'Steife Brise', fehler: 2.1, reakt: .5, dmg: .8, feuer: .8 },
  { name: 'Voller Orkan', fehler: .8, reakt: .22, dmg: 1, feuer: 1 },
];
export const NAMEN = ['Orkan-Olaf', 'Böen-Berta', 'Hagel-Holger', 'Nieselregine', 'Tief Detlef', 'Graupel-Günther', 'Windhosen-Willi', 'Schauer-Sabine', 'Föhn-Friedel', 'Donner-Doris', 'Pfützen-Paul', 'Kaltfront-Karin', 'Sturm-Uwe', 'Isobaren-Ingo', 'Nebel-Norbert', 'Platzregen-Petra'];
// Innenleben: hp hält aus, t Sekunden kaputt
export const MODUL = { motor: { hp: 36, t: 6, aus: 'Motor brennt', tipp: 'Ab ins Wasser, das löscht' }, turm: { hp: 58, t: 4, aus: 'Turm klemmt', tipp: 'Mit dem ganzen Panzer zielen' }, lade: { hp: 38, t: 6, aus: 'Ladewerk kaputt', tipp: 'Nachladen dauert gerade doppelt so lang' } };
export const PANZERUNG = { bug: .9, seite: 1.1, heck: 1.4, dach: 1.15 };
export const KOLOSS = { F: { name: 'Der Brutrax', hp: 1500, g: 4, m: 60, tempo: 6, acc: 4, wend: .4, cd: 99, kraft: '', text: '' }, W: { name: 'Hauptgeschütz', dmg: 26, lade: 99, rad: 5, v: 60, g: 0, stoss: 0, dreh: .7, streu: 0, weit: 60 } };
export const TOD = {
  koloss: ['{b} stand im Granatteppich', 'Der Brutrax hat {b} zugedeckt'],
  stampf: ['{b} ist jetzt ein Bodenbelag', '{b} wurde vom Brutrax plattgemacht'],
  feuer: ['{a} hat {b} den Motor angezündet', '{b} ist durchgebraten ({a})'],
  donner: ['{a} hat {b} zum Donnerwetter geschickt', '{b} wurde von {a} verteilt'],
  hagel: ['{a} hat {b} schockgefrostet', '{b} hatte keine Hagelversicherung ({a})'],
  haken: ['{a} hat {b} an Land gezogen', '{b} hing an {a}'],
  ramme: ['{a} hat {b} auf die Hörner genommen', '{b} wurde von {a} zusammengefaltet'],
  boe: ['{a} hat {b} einfach weggepustet', '{b} ist vom Winde verweht ({a})'],
  blitz: ['{a} hat {b} geerdet', '{b} war der höchste Punkt ({a})'],
  kugel: ['{a} hat {b} aufgeladen, bis nichts mehr ging', '{b} hat in die Kugel gefasst ({a})'],
  kuh: ['{b} wurde von einer Kuh getroffen. Die Kuh ist wohlauf', '{a} hat {b} eine Kuh geschickt', '{b} hat die Milch umgekippt'],
  ente: ['{b} wurde plattgequakt', '{b} hat der Ente die Vorfahrt genommen'],
  rad: ['{b} ist unter die Räder gekommen. Unter eins, aber groß'],
  zone: ['{b} blieb zu lange draußen', '{b} wurde vom Sturm eingesammelt'],
  lawine: ['{b} kann kein Snowboard', '{b} ist jetzt ein Schneemann'],
  bombe: ['{a} hat sich auf {b} gesetzt'],
  tornado: ['{b} wollte nur kurz lüften', '{b} ist jetzt in Dänemark'],
  wetter: ['{b} stand beim Gewitter unterm Baum', '{b} hat den Wetterbericht ignoriert'],
  wasser: ['{b} ist doch kein U-Boot', '{b} hat Seepferdchen nicht bestanden'],
  kaventsmann: ['{b} stand Kapitän Kaventsmann im Weg'],
  umfall: ['{b} wurde vom Fortschritt erschlagen', 'Holz! Äh, Stahl! {b} ist platt'],
};
export const FUNK = {
  start: ['Hier ist der Wetterdienst: Bitte bleiben Sie zu Hause. Ach, Sie sind schon draußen.', 'Heiter bis tödlich. Viel Spaß.', 'Regenschirme sind heute reine Deko.'],
  tornado: ['Tornado! Lose Gegenstände sichern. Zum Beispiel sich selbst.', 'Da dreht einer durch. Es ist die Luft.', 'Wer schwindelfrei ist, bitte links einsteigen.'],
  gewitter: ['Gewitter! Nicht der höchste Punkt sein. Viel Glück mit der Antenne.', 'Der Himmel macht Fotos. Bitte lächeln.'],
  flut: ['Sturmflut! Wer unten parkt, zahlt mit dem Motor.', 'Das Wasser kommt. Badehose liegt im Handschuhfach.'],
  eis: ['Blitzeis! Bremsen ist ab jetzt ein Vorschlag.', 'Winterreifen? Sie haben Ketten. Hilft auch nicht.'],
  lawine: ['Lawine! Bitte nicht jodeln. Zu spät.', 'Der Berg kommt jetzt zu Ihnen. Ganz ohne Skipass.'],
  imauge: ['Vierzehn rein, einer raus. Der Rest darf laufen.', 'Bitte innerhalb des Auges bleiben. Draußen ist es ungemütlich.'],
  kuh: ['Kuhregen. Ja, richtig gehört. Nein, wir haben auch keine Erklärung.', 'Vereinzelt Kühe, später auch in Herden.'],
  ente: ['Achtung, Riesenente auf der Fahrbahn. Bitte nicht füttern.', 'Eine Ente. Fünf Meter hoch. Schlechte Laune.'],
  schwer: ['Die Schwerkraft macht kurz Pause. Mahlzeit.', 'Schwerkraft wegen Wartung außer Betrieb. Bitte festhalten, woran auch immer.'],
  rad: ['Das Riesenrad hat gekündigt. Es rollt jetzt nach Hause.'],
  finale: ['WINDSTÄRKE 13. Die Skala geht nur bis 12. Uns doch egal.'],
  auge: ['Das Auge des Sturms liegt in der Mitte. Wer es holt, macht das Wetter.'],
  serie: ['{a} hat einen Lauf. Kann mal jemand das Fenster zumachen?', '{a} ist jetzt ein eigenes Tiefdruckgebiet.'],
  koloss: ['Da kommt was Großes. Nein, größer. Das ist der Brutrax persönlich.', 'Der Brutrax hat Feierabend gemacht. Bei Ihnen.'],
  wut: ['Alle Geschütze ab. Jetzt ist er sauer und vorn ist die Heizung offen.'],
  jagdaus: ['Der Brutrax hat gewonnen. Er parkt jetzt, wo er will.', 'Keine Panzer mehr übrig. Der Nächste nimmt bitte den Bus.'],
  jagdsieg: ['Der Brutrax ist Schrott. Abholung durch den Sperrmüll ab Dienstag.', 'Vierzig Tonnen Altmetall, frisch zerlegt. Saubere Arbeit.'],
  sieg: ['Aufklarend. Gut gemacht.', 'Sie sind jetzt offiziell ein Naturereignis.'],
  pleite: ['Dauerregen. Morgen wird es besser. Vielleicht.', 'Es lag am Wetter. Es liegt immer am Wetter.'],
};
export const KISTE = { flick: 'Flickzeug', wumms: 'Doppelter Wumms', turbo: 'Turbo-Tee', platte: 'Extra-Blech', stufe: 'Wumms-Stufe', auge: 'Auge des Sturms' };
