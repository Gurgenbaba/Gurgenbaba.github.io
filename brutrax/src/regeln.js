// BRUTRAX – alle Werte, Namen und Texte
export const FAHR = {
  kiebitz: { name: 'Viper', art: 'leicht', flink: 1.2, hp: 196, tempo: 16.5, acc: 8.4, wend: 1.5, m: 1.4, g: .88, kraft: 'Notschub', kraftText: 'Der Motor geht kurz über die Grenze und drückt ihn nach vorn', cd: 7, text: 'Spähpanzer. Schnell, lädt zügig nach, dünnes Blech.' },
  dachs: { name: 'Keiler', art: 'mittel', hp: 128, tempo: 13, acc: 6, wend: 1.18, m: 2.3, g: 1, kraft: 'Reaktivschild', kraftText: 'Drei Sekunden lang prallen Geschosse ab', cd: 12, text: 'Kampfpanzer. Ausgewogen, verzeiht Fehler.' },
  walross: { name: 'Amboss', art: 'schwer', hp: 184, tempo: 10.4, acc: 4.5, wend: .94, m: 3.8, g: 1.16, kraft: 'Nahbereichsladung', kraftText: 'Sprengladungen rund um die Wanne werfen alles in der Nähe zurück', cd: 11, text: 'Durchbruchspanzer. Dicke Front, langer Anlauf.' },
  flunder: { name: 'Phantom', art: 'Luftkissen', schwebt: 1, hp: 170, tempo: 15.5, acc: 6.6, wend: 1.5, m: 1.5, g: .96, kraft: 'Nebelwand', kraftText: 'Viereinhalb Sekunden unsichtbar für alles, was weiter weg ist', cd: 12, text: 'Landungsfahrzeug. Fährt über Wasser, rutscht weit.' },
  schakal: { name: 'Schakal', art: 'Jäger', ruhig: .5, hp: 150, tempo: 12.4, acc: 5.4, wend: 1.02, m: 2.1, g: .98, kraft: 'Wuchtladung', kraftText: 'Zweieinhalb Sekunden lang doppelter Schaden', cd: 13, text: 'Jagdpanzer. Flach, schießt nur halb so breit gestreut.' },
  bollwerk: { name: 'Bollwerk', art: 'überschwer', hp: 174, tempo: 8.2, acc: 3.3, wend: .72, m: 6, g: 1.3, lahm: .8, kraft: 'Feldreparatur', kraftText: 'Flickt beide Ketten sofort und in vier Sekunden einen Teil der Panzerung', cd: 17, text: 'Siebzig Tonnen. Träger Turm, kaum zu stoppen.' },
};
// wucht: Stoß beim Einschlag, dreh: Turm in Bogenmaß pro Sekunde
export const WAFFE = {
  donner: { name: 'Haupt\u00adgeschütz', text: 'Sprenggranate mit breiter Splitterwirkung', dmg: 36, rad: 5, v: 78, g: 16, lade: 1.7, stoss: 10, wucht: 2.6, dreh: 1.35, streu: .03, weit: 48, reich: 'mittel' },
  hagel: { name: 'Maschinen\u00adkanone', text: 'Dauerfeuer, Querschläger treffen auch um die Ecke', dmg: 3.7, rad: 0, v: 96, g: 6, lade: .105, stoss: .35, wucht: .05, dreh: 1.8, streu: .016, weit: 34, reich: 'mittel', hitze: .036 },
  haken: { name: 'Harpune', text: 'Stahlhaken am Seil, schleift Gegner heran', dmg: 46, rad: 0, v: 105, g: 0, lade: 1.9, stoss: 4, wucht: 2, dreh: 1.7, streu: .016, weit: 30, reich: '58 m' },
  boe: { name: 'Sturm\u00admörser', text: 'Kurzes Rohr, gewaltige Druckwelle. Reißt Teile ab und wirft Geschosse zurück', dmg: 41, rad: 0, v: 0, g: 0, lade: 1.25, stoss: 9, wucht: 0, dreh: 1.6, streu: 0, weit: 13, reich: 'kurz' },
  blitz: { name: 'Feuerleit\u00adwerfer', text: 'Haftender Peilsender, eine Sekunde später schlägt Artillerie ein', dmg: 68, rad: 6, v: 82, g: 9, lade: 2.5, stoss: 4, wucht: .6, dreh: 1.4, streu: .024, weit: 50, reich: 'weit' },
  kugel: { name: 'Thermit\u00adwerfer', text: 'Langsamer Brandsatz, der alles in der Nähe versengt und am Ende platzt', dmg: 13.5, platz: 28, rad: 5, v: 30, g: 0, lade: 2.3, stoss: 4, wucht: .8, dreh: 1.5, streu: .012, weit: 24, dps: 23, reich: 'mittel' },
  pak: { name: 'Langrohr', text: 'Wuchtgeschoss, fast ohne Flugzeit. Ein Schuss muss sitzen', dmg: 71, rad: 0, v: 185, g: 3, lade: 3.1, stoss: 15, wucht: 5, dreh: 1.02, streu: .05, weit: 64, reich: 'sehr weit' },
  rak: { name: 'Raketen\u00adwerfer', text: 'Vier Raketen in schneller Folge, streuen breit', dmg: 22, rad: 4, v: 58, g: 7, lade: 4, salve: 4, takt: .17, stoss: 2.2, wucht: 1.1, dreh: 1.25, streu: .05, weit: 40, reich: 'mittel' },
};
// Anbauteile. w: Gewicht, hp: hält aus, sch: Anteil vom Treffer, den das Teil schluckt, einmal: frisst einen Treffer, r: Reichweite, max: so viele wirken
export const TRAG = { r: 10, t: 6 }, STUECK = 12;
export const TEIL = {
  blech: { name: 'Stahlplatte', text: 'Schluckt 60 % vom Treffer, bis sie abfällt', art: 'schutz', w: 2, hp: 36, sch: .6, r: .55 },
  zusatz: { name: 'Verbund\u00adpanzerung', text: 'Schluckt 70 % und hält lange, wiegt aber viel', art: 'schutz', w: 4, hp: 68, sch: .7, r: .55 },
  kachel: { name: 'Reaktiv\u00adkachel', text: 'Explodiert nach außen und frisst einen schweren Treffer', art: 'schutz', w: 2, hp: 1, einmal: 26, r: .42 },
  gitter: { name: 'Gitter\u00adkäfig', text: 'Leicht und groß, schluckt 35 % vom Treffer', art: 'schutz', w: 1, hp: 24, sch: .35, r: .7 },
  sack: { name: 'Sandsäcke', text: 'Billig und überall zu haben. Schlucken 40 %', art: 'schutz', w: 1, hp: 22, sch: .4, r: .5 },
  schuerze: { name: 'Ketten\u00adschürze', text: 'Schützt die Kette dahinter', art: 'schutz', w: 2, hp: 48, sch: .3, kette: 1, r: .95 },
  schaufel: { name: 'Räumschild', text: 'Schwere Platte für den Bug, schluckt 55 %', art: 'schutz', w: 4, hp: 84, sch: .55, r: .8 },
  ersatz: { name: 'Ersatz\u00adkette', text: 'Gerissene Kette ist 30 % schneller geflickt', art: 'kraft', w: 1, hp: 20, sch: .3, r: .5, max: 2 },
  flick: { name: 'Reparatur\u00adkiste', text: 'Repariert langsam, wenn dich fünf Sekunden keiner trifft', art: 'kraft', w: 2, hp: 14, r: .4, max: 2 },
  mg: { name: 'Dach-MG', text: 'Feuert von allein auf Gegner bis 34 Meter', art: 'kraft', w: 3, hp: 18, r: .4, max: 2 },
  optik: { name: 'Zieloptik', text: 'Schüsse streuen 18 % weniger', art: 'kraft', w: 1, hp: 10, r: .35, max: 2 },
  lader: { name: 'Lade\u00adautomat', text: 'Lädt 4 % schneller nach', art: 'kraft', w: 3, hp: 16, r: .45, max: 2 },
  stachel: { name: 'Rammdorn', text: 'Rammen richtet 35 % mehr Schaden an', art: 'kraft', w: 2, hp: 30, r: .4, max: 3 },
  duese: { name: 'Turbolader', text: '3,5 % mehr Tempo, Flammen aus dem Auspuff', art: 'kraft', w: 3, hp: 14, r: .4, max: 2 },
  ableiter: { name: 'Störsender', text: 'Artillerie und Blitz tun 15 % weniger weh', art: 'kraft', w: 1, hp: 10, r: .35, max: 2 },
  horn: { name: 'Rammbügel', p: 0 }, blau: { name: 'Such\u00adscheinwerfer', p: 0 }, rohr: { name: 'Auspuffrohr', p: 0 }, reifen: { name: 'Ersatz\u00adlaufrolle', p: 0 }, fahne: { name: 'Standarte', p: 0 }, grill: { name: 'Kanister', p: 60 }, toaster: { name: 'Munitions\u00adkisten', p: 80 }, pfanne: { name: 'Spaten und Axt', p: 60 }, glocke: { name: 'Abschleppseil', p: 60 }, stuhl: { name: 'Tarnnetz', p: 80 }, megafon: { name: 'Funkmast', p: 60 }, becher: { name: 'Nebelbecher', p: 80 }, peri: { name: 'Winkelspiegel', p: 60 }, schuessel: { name: 'Radar\u00adschüssel', p: 90 }, wanne: { name: 'Feldgepäck', p: 120 }, propeller: { name: 'Lüfterhaube', p: 120 }, box: { name: 'Werkzeug\u00adkasten', p: 120 }, schaedel: { name: 'Stahlschädel', p: 180 }, saege: { name: 'Stacheldraht', p: 180 },
};
for (const k in TEIL) { const t = TEIL[k]; t.art ||= 'spass'; t.w ||= 0; t.hp ||= 9; t.r ||= .35; t.text ||= 'Reine Ausrüstung, kein Vorteil im Kampf.'; }
// Der Brutrax ist nicht aufzählbar, damit er nie in Menüs, Kisten oder bei Bots auftaucht
for (const [o, k, v] of [[TEIL, 'kgesch', { name: 'Geschützturm', text: '', art: 'koloss', w: 0, hp: 225, sch: 1, r: .5 }], [TEIL, 'kplatte', { name: 'Bordwand', text: '', art: 'koloss', w: 0, hp: 190, sch: .9, r: .62 }], [TEIL, 'kschlot', { name: 'Schornstein', text: '', art: 'koloss', w: 0, hp: 110, sch: .6, r: .5 }]]) Object.defineProperty(o, k, { value: v });
// se: Seltenheit 0 bis 3, mu: Muster im Lack (0 glatt, 1 Streifen, 2 Flecken, 3 Hagelkörner, 4 Blitzadern, 5 Polarlicht, 6 Glut, 7 Eis, 8 Gold)
export const LACK = [
  ['Feldoliv', 0x565c3a, 0x2c3022], ['Mennige', 0x7a3322, 0x2a2624], ['Küstengrau', 0x56656c, 0x2d3639], ['Waldgrün', 0x3c4f33, 0x1f2a1e], ['Winterweiß', 0xb9bdb8, 0x5d6464], ['Ziegelstaub', 0x6a4436, 0x33241f], ['Rost', 0x6e4128, 0x38332f], ['Nachtschwarz', 0x24272a, 0x4a4f52],
  ['Streifentarn Sand', 0x9a8a62, 0x4e4a34, 1, 1], ['Streifentarn See', 0x5c7078, 0x2c393f, 1, 1], ['Schlamm', 0x5c4c34, 0x352c1f, 1, 2], ['Wintertarn', 0xb4b8b4, 0x3c4444, 1, 2], ['Splitter Grau', 0x5a666c, 0x8c979b, 1, 3], ['Splitter Braun', 0x7a5c44, 0x3a2c22, 1, 3], ['Tigerstreifen', 0x86703c, 0x1f1d18, 1, 1], ['Waldtarn', 0x4c5a34, 0x2b2419, 1, 2],
  ['Kurzschluss', 0x20262e, 0x6fb4d8, 2, 4], ['Frostbrand', 0x8ba3ae, 0xdde8ec, 2, 7], ['Glutkern', 0x1c1816, 0xff5a14, 2, 6], ['Polarnacht', 0x18233a, 0x3fd6a4, 3, 5], ['Giftgas', 0x2a3a22, 0xb8c83a, 2, 4], ['Hochofen', 0x1a1210, 0xe02a10, 3, 6], ['Messing', 0xa8802e, 0x4a3415, 3, 8], ['Gletscher', 0x5f8ea6, 0xe8f4fa, 3, 7], ['Nadelstreif Stahl', 0x6a6e70, 0x2a2e31, 2, 1],
].map(([name, a, b, se = 0, mu = 0]) => ({ name, a, b, se, mu }));
export const DECK = [['Windmesser', 0], ['Kommandantenluke', 0], ['Kuppel-MG', 1], ['Sonnensegel', 1], ['Richtfunk', 2], ['Scheinwerferpaar', 1], ['Ehrenhelm', 3], ['Warnleuchte', 2], ['Rundumradar', 3]].map(([name, se]) => ({ name, se }));
export const SPUR = [['Staub', 0], ['Funkenflug', 1], ['Ruß', 1], ['Ascheregen', 1], ['Glutspur', 2], ['Brandspur', 2], ['Lichtbogen', 3]].map(([name, se]) => ({ name, se }));
export const KNALL = [['Explosion', 0], ['Stichflamme', 1], ['Munitionsbrand', 2], ['Phosphorregen', 2], ['Feuersäule', 3]].map(([name, se]) => ({ name, se }));
export const SCHWER = [
  { name: 'Rekrut', fehler: 4.2, reakt: .9, dmg: .55, feuer: .55 },
  { name: 'Soldat', fehler: 2.1, reakt: .5, dmg: .8, feuer: .8 },
  { name: 'Veteran', fehler: .8, reakt: .22, dmg: 1, feuer: 1 },
];
export const NAMEN = ['Rabe', 'Granit', 'Eisen 3', 'Wolf 2', 'Natter', 'Sichel', 'Bär 7', 'Habicht', 'Kobalt', 'Stahl 6', 'Nordwand', 'Schatten', 'Donner 2', 'Klinge', 'Sturm 9', 'Graf'];
// Innenleben: hp hält aus, t Sekunden kaputt
export const MODUL = { motor: { hp: 36, t: 6, aus: 'Motor brennt', tipp: 'Im Wasser geht das Feuer aus' }, turm: { hp: 58, t: 4, aus: 'Turm klemmt', tipp: 'Mit dem ganzen Panzer zielen' }, lade: { hp: 38, t: 6, aus: 'Ladewerk beschädigt', tipp: 'Nachladen dauert doppelt so lang' } };
export const PANZERUNG = { bug: .9, seite: 1.1, heck: 1.4, dach: 1.15 };
export const KOLOSS = { F: { name: 'Der Brutrax', hp: 1350, g: 4, m: 60, tempo: 6, acc: 4, wend: .4, cd: 99, kraft: '', text: '' }, W: { name: 'Hauptgeschütz', dmg: 26, lade: 99, rad: 5, v: 60, g: 0, stoss: 0, dreh: .7, streu: 0, weit: 60 } };
export const TOD = {
  koloss: ['{b} stand im Sperrfeuer des Brutrax', 'Der Brutrax hat {b} vernichtet'],
  stampf: ['{b} wurde vom Brutrax überrollt', 'Der Brutrax hat {b} zermalmt'],
  feuer: ['{a} hat {b} in Brand geschossen', '{b} ist ausgebrannt ({a})'],
  donner: ['{a} hat {b} zerstört', '{b} von {a} getroffen und vernichtet'],
  hagel: ['{a} hat {b} zersiebt', '{b} wurde von {a} durchlöchert'],
  mg: ['{a} hat {b} mit dem MG erledigt'],
  pak: ['{a} hat {b} durchschlagen', 'Volltreffer: {a} gegen {b}'],
  rak: ['{a} hat {b} mit Raketen eingedeckt', '{b} lag in der Salve von {a}'],
  haken: ['{a} hat {b} aufgespießt', '{b} hing am Seil von {a}'],
  ramme: ['{a} hat {b} gerammt und zerquetscht', '{b} wurde von {a} überfahren'],
  boe: ['{a} hat {b} zerfetzt', '{b} stand zu nah am Mörser von {a}'],
  blitz: ['{a} hat Artillerie auf {b} gelenkt', '{b} war markiert ({a})'],
  kugel: ['{a} hat {b} verbrannt', '{b} ist im Thermit geschmolzen ({a})'],
  ari: ['{b} ist im Sperrfeuer geblieben', '{b} wurde von Artillerie getroffen'],
  jabo: ['{b} lag unter dem Bombenteppich', '{b} wurde aus der Luft vernichtet'],
  zone: ['{b} blieb außerhalb der Linie', '{b} ist im Sturm verloren gegangen'],
  lawine: ['{b} wurde von der Lawine begraben'],
  bombe: ['{a} hat {b} weggesprengt'],
  sturz: ['{b} ist abgestürzt', '{b} hat den Aufprall nicht überstanden'],
  tornado: ['{b} wurde vom Tornado erfasst'],
  wetter: ['{b} wurde vom Blitz getroffen'],
  wasser: ['{b} ist abgesoffen', '{b} ist gesunken'],
  umfall: ['{b} wurde erschlagen', '{b} liegt unter den Trümmern'],
};
export const FUNK = {
  start: ['An alle: Feind in Sicht. Feuer frei.', 'Hier Kommando. Die Stellung wird gehalten.', 'Funkstille aufgehoben. Motoren an.'],
  tornado: ['Achtung, Tornado im Kampfgebiet. Abstand halten.'],
  gewitter: ['Gewitterfront direkt über uns. Runter von den Höhen.'],
  flut: ['Sturmflut. Wer im Tal steht, säuft ab.'],
  eis: ['Blitzeis. Die Ketten greifen nicht mehr.'],
  lawine: ['Lawine löst sich. Sofort auf die Höhen.'],
  imauge: ['Vierzehn Panzer, keiner hilft dir. Bleib in der Linie.'],
  ari: ['Feindliche Artillerie. In Bewegung bleiben.', 'Sperrfeuer kommt rein. Nicht stehen bleiben.'],
  jabo: ['Jagdbomber im Anflug. Runter von der Straße.', 'Luftangriff. Deckung suchen.'],
  finale: ['Letzte Minute. Alles, was noch schießt, schießt.'],
  auge: ['Die Feuerleitstelle ist besetzbar. Wer sie holt, lenkt die Artillerie.'],
  serie: ['{a} räumt auf. Haltet ihn auf.', '{a} ist nicht zu stoppen.'],
  koloss: ['Großes Ziel aus Richtung Rand. Das ist der Brutrax.', 'Kontakt. Das ist kein Panzer, das ist eine Festung.'],
  wut: ['Alle Geschütze ausgeschaltet. Der Ofen liegt offen. Feuer.'],
  jagdaus: ['Keine Reserve mehr. Die Stellung ist gefallen.', 'Der Brutrax rollt weiter.'],
  jagdsieg: ['Der Brutrax brennt. Gute Arbeit.', 'Ziel vernichtet. Sammeln und nachladen.'],
  sieg: ['Stellung gehalten. Gut gekämpft.', 'Das Feld gehört uns.'],
  pleite: ['Rückzug. Wir kommen wieder.', 'Die Stellung ist verloren.'],
};
export const KISTE = { flick: 'Reparatur', wumms: 'Wuchtmunition', turbo: 'Notleistung', platte: 'Zusatzpanzerung', stufe: 'Bessere Munition', auge: 'Feuerleitstelle' };
