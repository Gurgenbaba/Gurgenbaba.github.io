/* Stickeralbum für alle Games der Daddelbude.
   Liest nur die Spielstände im selben Browser, zählt erreichte Meilensteine und merkt sie sich unter "db-album".
   Jeder Meilenstein = eine Tüte, jede Tüte = garantiert ein neuer Sticker. Geöffnet wird in /daddelbude/#album. */
(() => {
  const roh = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const lies = k => { try { return JSON.parse(roh(k)) || {}; } catch { return {}; } };
  const an = o => Object.values(o || {}).filter(Boolean).length;
  const SPIELE = [['doener', 'One Giant Döner', 'one-giant-doener'], ['mauer', '1000 Wege', '1000-wege'], ['kaff', 'Kaff ohne Ende', 'kaff-ohne-ende'], ['pfleg', 'Pfleg los!', 'pfleglos1'], ['furz', 'Furz-Clicker', 'db-furz'], ['handtuch', 'Handtuchkrieg', 'handtuchkrieg1'], ['neun', '9 Spieler online', 'neun-admin-1'], ['wg', 'WG der Abgesetzten', 'wg-abgesetzt2'], ['terlik', 'Terlik!', 'terlik-mama'], ['kemer', 'Kemer!', 'kemer-baba'], ['nuss', 'Nussknall', 'nussknall-1'], ['mampf', 'Mampfred', 'mampfred-1'], ['wind', 'BRUTRAX', 'windstaerke-13'], ['pott', 'Pottentat', 'pottentat-1']];
  // [Kennung, Spiel, Text, Ziel, Zähler]. Kennungen nie ändern, nur hinten anfügen.
  const ZIELE = [
    ['d1', 0, '50 Kunden bedient', 50, s => s.served], ['d2', 0, '25 Volltreffer geschnitten', 25, s => s.crits], ['d3', 0, '10 Erfolge geholt', 10, s => an(s.ach)], ['d4', 0, '1.000 Kunden bedient', 1000, s => s.served],
    ['d5', 0, '3 Gegner besiegt', 3, s => an(s.beaten)], ['d6', 0, 'Einen Boss geplättet', 1, s => s.bossWins], ['d7', 0, '5 Trophäen gesammelt', 5, s => an(s.troph)], ['d8', 0, 'Einmal wiedergeboren', 1, s => s.reborn],
    ['m1', 1, '10 Wege über die Mauer', 10, s => an([...String(s.way || '')].map(Number))], ['m2', 1, '20-mal auf die Fresse geflogen', 20, s => s.crashes], ['m3', 1, '100 Bananen gesammelt', 100, s => s.bananas], ['m4', 1, '10 Erfolge geholt', 10, s => an(s.ach)],
    ['m5', 1, '100 Wege über die Mauer', 100, s => an([...String(s.way || '')].map(Number))], ['m6', 1, '100-mal abgehoben', 100, s => s.flights], ['m7', 1, '300 Wege über die Mauer', 300, s => an([...String(s.way || '')].map(Number))], ['m8', 1, 'Einmal gewonnen', 1, s => s.wins],
    ['k1', 2, '100 Sachen zerdeppert', 100, s => s.rek?.kaputt], ['k2', 2, '5 Wunderkisten geknackt', 5, s => s.rek?.kisten], ['k3', 2, '3-mal im Gurkenrausch', 3, s => s.rek?.rausch], ['k4', 2, '3 Medaillen geholt', 3, s => (s.medal?.r || 0) + (s.medal?.p || 0) + (s.medal?.f || 0)], ['k5', 2, '5 Kapitel geschafft', 5, s => s.story],
    ['k6', 2, '2.000 Sachen zerdeppert', 2000, s => s.rek?.kaputt], ['k7', 2, '30 Wunderkisten geknackt', 30, s => s.rek?.kisten], ['k8', 2, '12 Urkunden gesammelt', 12, s => s.urk?.length], ['k9', 2, 'Einmal eingelegt', 1, s => s.gold], ['k10', 2, '9 Medaillen geholt', 9, s => (s.medal?.r || 0) + (s.medal?.p || 0) + (s.medal?.f || 0)],
    ['p1', 3, '25 Handgriffe erledigt', 25, s => s.done], ['p2', 3, '3 goldene Pfirsiche erwischt', 3, s => s.gold], ['p3', 3, '5-mal eskaliert', 5, s => s.esk], ['p4', 3, '1 Mio € verdient', 1e6, s => s.all], ['p5', 3, '500 Handgriffe erledigt', 500, s => s.done],
    ['p6', 3, '100 Noten beim Tanztee', 100, s => s.tanz], ['p7', 3, '10 Erfolge geholt', 10, s => s.ach?.length], ['p8', 3, '25 goldene Pfirsiche erwischt', 25, s => s.gold], ['p9', 3, 'Eine Revolution angezettelt', 1, s => s.rev], ['p10', 3, 'Einen Fluch besiegt', 1, s => s.siegel?.length],
    ['f1', 4, '500 Fürze gelassen', 500, s => s.g], ['f2', 4, '100.000 Fürze gelassen', 1e5, s => s.g], ['f3', 4, '50 Sachen im Furzladen gekauft', 50, s => (s.w || []).reduce((a, b) => a + (+b || 0), 0)], ['f4', 4, '100 Mio. Fürze gelassen', 1e8, s => s.g],
    ['h1', 5, '50 Liegen belegt', 50, s => s.st?.beds], ['h2', 5, '10 Rivalen in den Pool geklatscht', 10, s => s.st?.slaps], ['h3', 5, 'Brite Barry versenkt', 11, s => s.max], ['h4', 5, '5 Cocktails geschnappt', 5, s => s.st?.drinks],
    ['h5', 5, 'Einmal den nächsten Sommer gebucht', 1, s => s.runs], ['h6', 5, '10 Sammelhandtücher', 10, s => s.tw?.length], ['h7', 5, 'Tag 50 erreicht', 50, s => s.max], ['h8', 5, 'DAS SCHILD zugedeckt', 1, s => s.won],
    ['n1', 6, '5 Tickets bearbeitet', 5, s => s.tickets], ['n2', 6, 'Eine RP-Szene gespielt', 1, s => s.szenen], ['n3', 6, '10 Leute gebannt', 10, s => s.bann], ['n4', 6, '8 Leute eingestellt', 8, s => s.crew?.length],
    ['n5', 6, 'Jean-Pascal besiegt', 1, s => s.boss], ['n6', 6, '12 Protz-Plakate umgedreht', 12, s => s.fakt?.length], ['n7', 6, '3 Ragequits überlebt', 3, s => s.rage], ['n8', 6, 'Alle drei Bosse besiegt', 3, s => s.boss],
    ['w1', 7, 'Eine Folge geschafft', 1, s => s.folgen], ['w2', 7, '200 Wände eingerissen', 200, s => s.z?.waende], ['w3', 7, '3 Kombis entdeckt', 3, s => an(s.kombis)], ['w4', 7, '5 Memes gepostet', 5, s => s.z?.memes],
    ['w5', 7, 'Renate geplättet', 1, s => s.z?.renate], ['w6', 7, '10 Folgen geschafft', 10, s => s.folgen], ['w7', 7, '5 Chaostage ausgelöst', 5, s => s.z?.tage], ['w8', 7, 'Alle 14 Kombis entdeckt', 14, s => an(s.kombis)],
    ['t1', 8, '100 Volltreffer mit dem Schlappen', 100, s => s.treffer], ['t2', 8, 'Den ersten Boss verhauen', 1, s => s.paschas], ['t3', 8, '25 fliegende Liegen abgeschossen', 25, s => s.z?.liege], ['t4', 8, 'Tag 5 erreicht', 5, s => s.tagMax],
    ['t5', 8, '3 Mega-Terliks abgeworfen', 3, s => s.z?.mega], ['t6', 8, '20 Döner-Raketen erwischt', 20, s => s.z?.doener], ['t7', 8, 'Tag 15 erreicht', 15, s => s.tagMax], ['t8', 8, 'Einmal Bayram gefeiert', 1, s => s.bayram],
    ['b1', 9, '100 Treffer mit dem Gürtel', 100, s => s.treffer], ['b2', 9, 'Den ersten Boss verhauen', 1, s => s.paschas], ['b3', 9, '5 Zettel von Ayşe erledigt', 5, s => s.zettel], ['b4', 9, '25 Knoblauchknollen erwischt', 25, s => s.z?.knoblauch],
    ['b5', 9, 'Tag 6 erreicht', 6, s => s.tagMax], ['b6', 9, '100 Schaben rausgeworfen', 100, s => (s.z?.schabe || 0) + (s.z?.flugschabe || 0)], ['b7', 9, 'Alle zehn Bosse verhauen', 10, s => [...'abcdefghij'].filter(x => s.z?.['boss' + x]).length], ['b8', 9, 'Einmal Bayram gefeiert', 1, s => s.bayram],
    ['e1', 10, '50 Nüsse geknackt', 50, s => s.nuesse], ['e2', 10, 'Den ersten Boss zerlegt', 1, s => s.bosse], ['e3', 10, '10 Tuningteile eingebaut', 10, s => s.z?.teile], ['e4', 10, 'Einmal Absolutes Kino', 1, s => s.kino],
    ['e5', 10, '30 Schraubenmuttern geknackt', 30, s => s.z?.mutter], ['e6', 10, '5 goldene Nüsse erwischt', 5, s => s.z?.goldnuss], ['e7', 10, 'Bis nach Bielefeld gekommen', 10, s => s.etappeMax], ['e8', 10, 'Einmal Winterschlaf gehalten', 1, s => s.schlaf],
    ['x1', 11, '100 Bissen genommen', 100, s => s.bisse], ['x2', 11, '5 Sachen umgelegt', 5, s => s.z?.um], ['x3', 11, 'Ein Rezept entdeckt', 1, s => an(s.rez)], ['x4', 11, 'Eine Bauchexplosion', 1, s => s.z?.knall],
    ['x5', 11, '25 Augen verschluckt', 25, s => s.z?.auge], ['x6', 11, '10 Rezepte entdeckt', 10, s => an(s.rez)], ['x7', 11, 'Den eigenen Magen erreicht', 8, s => s.etappeMax], ['x8', 11, 'Ein Zahnwechsel', 1, s => s.wechsel],
    ['v1', 12, '10 Gegner umgepustet', 10, s => s.z?.kills], ['v2', 12, 'Eine Runde gewonnen', 1, s => s.z?.siege], ['v3', 12, '10-mal auf der Hüpfburg gesprungen', 10, s => s.z?.boing], ['v4', 12, '3-mal Kühe oder Ente gerufen', 3, s => s.z?.ruf],
    ['v5', 12, 'Kapitän Kaventsmann versenkt', 1, s => s.z?.boss], ['v6', 12, 'Als Letzter im Auge geblieben', 1, s => s.z?.augesieg], ['v7', 12, '100 Gegner umgepustet', 100, s => s.z?.kills], ['v8', 12, '50 Dinge zerlegt', 50, s => s.z?.kaputt],
    ['q1', 13, '50 Gäste erleichtert', 50, s => s.gaeste], ['q2', 13, '25 Kabinen geschrubbt', 25, s => s.putz], ['q3', 13, '3 Große Spülungen', 3, s => s.gross], ['q4', 13, 'Kloria weggespült', 1, s => s.duelle],
    ['q5', 13, '3 Spione erwischt', 3, s => s.spione], ['q6', 13, '5 Endgegner ausgesessen', 5, s => s.bosse], ['q7', 13, 'Die Hölle erreicht', 7, s => s.ortMax], ['q8', 13, 'Einmal alles runtergespült', 1, s => s.neustart]
  ];
  const stand = () => { const a = lies('db-album'); const nur = x => Array.isArray(x) ? [...new Set(x)] : []; return { s: nur(a.s).filter(i => Number.isInteger(i) && i >= 0 && i < ZIELE.length), m: nur(a.m).filter(i => ZIELE.some(z => z[0] === i)), t: +a.t || 0 }; };
  const merk = a => { try { localStorage.setItem('db-album', JSON.stringify(a)); } catch { } };
  /* Neue Meilensteine einsammeln, einmal erreicht bleibt erreicht. */
  const pruef = () => { const a = stand(), sp = SPIELE.map(s => lies(s[2])); let neu = 0; for (const [id, g, , ziel, f] of ZIELE) if (!a.m.includes(id)) { let n = 0; try { n = +f(sp[g]) || 0; } catch { } if (n >= ziel) { a.m.push(id); neu++; } } if (neu) merk(a); return a; };
  /* Nächstes offenes Ziel pro Spiel, mit Fortschritt. */
  const naechste = () => { const a = pruef(); return SPIELE.map((s, g) => { const sp = lies(s[2]); const z = ZIELE.filter(z => z[1] === g && !a.m.includes(z[0])).map(z => { let n = 0; try { n = +z[4](sp) || 0; } catch { } return { text: z[2], ist: Math.floor(n), ziel: z[3] }; }).sort((x, y) => y.ist / y.ziel - x.ist / x.ziel)[0]; return { spiel: s[1], pfad: s[0], ...z }; }); };
  const tuete = () => { const a = pruef(), frei = ZIELE.map((_, i) => i).filter(i => !a.s.includes(i)); if (a.m.length <= a.s.length || !frei.length) return -1; const i = frei[Math.floor(Math.random() * frei.length)]; a.s.push(i); a.t = Math.max(a.t, a.m.length); merk(a); return i; };
  /* Tagesaufgaben: jeden Tag drei Stück aus drei verschiedenen Games, für alle gleich. Jede bringt einen Stempel, jeder Stempel +1 % Einnahmen in allen Games (höchstens 50).
     Gespeichert unter "db-tag": d Tag, z Aufgaben, b Stand am Morgen, k erledigt, s Stempel, l letzter voller Tag, r Serie. Aufgaben nur hinten anfügen. */
  const TAGE = [
    [0, '40 Kunden bedienen', 40, s => s.served], [0, '15 Volltreffer schneiden', 15, s => s.crits], [0, '80 Kunden bedienen', 80, s => s.served],
    [1, '8-mal abheben', 8, s => s.flights], [1, '30 Bananen einsammeln', 30, s => s.bananas], [1, '5-mal gegen die Mauer klatschen', 5, s => s.crashes],
    [2, '200 Sachen zerdeppern', 200, s => s.rek?.kaputt], [2, '3 Wunderkisten knacken', 3, s => s.rek?.kisten], [2, '3 Aufträge erledigen', 3, s => s.rek?.auftrag], [2, '10 Leute anpöbeln', 10, s => s.rek?.poebel],
    [3, '40 Handgriffe erledigen', 40, s => s.done], [3, '3-mal ans Klingeln gehen', 3, s => s.bells], [3, '5-mal plaudern', 5, s => s.talk],
    [5, '80 Liegen belegen', 80, s => s.st?.beds], [5, '15 Rivalen klatschen', 15, s => s.st?.slaps], [5, '2 Cocktails schnappen', 2, s => s.st?.drinks], [5, '300 Handtücher werfen', 300, s => s.st?.throws],
    [6, '5 Tickets bearbeiten', 5, s => s.tickets], [6, '2 RP-Szenen spielen', 2, s => s.szenen], [6, '3 Leute bannen', 3, s => s.bann], [6, '4-mal /me benutzen', 4, s => s.me],
    [7, '2 Folgen schaffen', 2, s => s.folgen], [7, '60 Möbel zerlegen', 60, s => s.z?.moebel], [7, '2 Memes posten', 2, s => s.z?.memes], [7, '60 Knöpfe drücken', 60, s => s.z?.spezial],
    [8, '60 Treffer landen', 60, s => s.treffer], [8, '2 Bosse verhauen', 2, s => s.paschas], [8, '10 Liegen abschießen', 10, s => s.z?.liege], [8, '2 Mega-Terliks abwerfen', 2, s => s.z?.mega],
    [9, '60 Treffer mit dem Gürtel', 60, s => s.treffer], [9, '3 Zettel von Ayşe erledigen', 3, s => s.zettel], [9, '12 Knoblauchknollen erwischen', 12, s => s.z?.knoblauch], [9, '2 Bosse verhauen', 2, s => s.paschas],
    [10, '40 Nüsse knacken', 40, s => s.nuesse], [10, '5-mal Vollgas geben', 5, s => s.vollgas], [10, '3 Bosse zerlegen', 3, s => s.bosse], [10, '3 Aufträge von Horst erledigen', 3, s => s.z?.auftrag],
    [11, '150 Bissen nehmen', 150, s => s.bisse], [11, '8 Sachen umlegen', 8, s => s.z?.um], [11, '10 Kräfte schlucken', 10, s => s.z?.kraft], [11, '10-mal rülpsen', 10, s => s.z?.ruelps],
    [12, '6 Gegner umpusten', 6, s => s.z?.kills], [12, '2 Runden im Sturm überstehen', 2, s => s.z?.runden], [12, '5 Dinge zerlegen', 5, s => s.z?.kaputt], [12, '4 Kisten vom Himmel holen', 4, s => s.z?.kiste],
    [13, '60 Gäste durchschleusen', 60, s => s.gaeste], [13, '20 Kabinen schrubben', 20, s => s.putz], [13, '3 Große Spülungen auslösen', 3, s => s.gross], [13, '4 Aufträge erledigen', 4, s => s.z?.auftrag]
  ];
  const PFAD = { doener: 'one-giant-doener', mauer: '1000-wege', kaff: 'kaff-ohne-ende', pfleg: 'pfleg-los', handtuch: 'handtuchkrieg', neun: 'neun-spieler-online', wg: 'wg-der-abgesetzten', terlik: 'terlik', kemer: 'kemer', nuss: 'nussknall', mampf: 'mampfred', wind: 'brutrax', pott: 'pottentat' };
  const tagNr = t => { const d = new Date(t); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); };
  const zahl = (g, f) => { try { return +f(lies(SPIELE[g][2])) || 0; } catch { return 0; } };
  const tag = () => {
    const h = tagNr(Date.now()), a = lies('db-tag'); let neu = 0, um = 0;
    a.s = Math.max(0, Math.floor(+a.s || 0)); a.r = Math.max(0, Math.floor(+a.r || 0));
    if (a.d !== h || ![a.z, a.b, a.k].every(x => Array.isArray(x) && x.length === 3) || a.z.some(i => !TAGE[i])) {
      let x = h; const w = n => { x = (Math.imul(x ^ x >>> 15, 2246822519) + 1013904223) >>> 0; return ((x ^ x >>> 13) >>> 0) % n; };
      const sp = [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13]; a.z = [0, 1, 2].map(() => { const g = sp.splice(w(sp.length), 1)[0], l = TAGE.map((_, i) => i).filter(i => TAGE[i][0] === g); return l[w(l.length)]; });
      a.d = h; a.b = a.z.map(i => zahl(TAGE[i][0], TAGE[i][3])); a.k = [0, 0, 0]; um = 1;
    }
    const auf = a.z.map((i, n) => { const [g, text, ziel, f] = TAGE[i], v = zahl(g, f); if (v < a.b[n]) { a.b[n] = v; um = 1; } if (!a.k[n] && v - a.b[n] >= ziel) { a.k[n] = 1; a.s++; neu++; } return { spiel: SPIELE[g][1], pfad: PFAD[SPIELE[g][0]], text, ziel, ist: a.k[n] ? ziel : Math.floor(v - a.b[n]), fertig: !!a.k[n] }; });
    if (a.k.every(Boolean) && a.l !== h) { a.r = a.l === tagNr(Date.now() - 864e5) ? a.r + 1 : 1; a.l = h; }
    if (neu || um) try { localStorage.setItem('db-tag', JSON.stringify(a)); } catch { }
    if (neu) dispatchEvent(new Event('gb-stempel'));
    return { auf, neu, stempel: a.s, bonus: Math.min(50, a.s), serie: a.l === h || a.l === tagNr(Date.now() - 864e5) ? a.r : 0 };
  };
  window.GBAlbum = { ZIELE, stand, pruef, naechste, tuete, tag };

  /* In den Spielen: kurze Meldung, blockiert nichts. */
  if (document.currentScript?.dataset.still !== undefined) return;
  const zettel = (titel, text) => {
    const d = document.createElement('div'); d.setAttribute('role', 'status'); const eng = innerWidth < 600, flach = innerHeight < 520; d.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + ' + (eng ? 124 : flach ? 8 : 14) + 'px);transform:translateX(-50%) rotate(-1.5deg);z-index:2147483000;pointer-events:none;background:#ff2e88;color:#fff;border:4px solid #210b2c;border-radius:14px;padding:' + (eng || flach ? '6px 14px 8px;font:800 15px' : '9px 16px 11px;font:800 17px') + '/1.25 system-ui,sans-serif;text-align:center;width:max-content;max-width:min(330px,88vw);box-shadow:0 6px 0 #210b2c';
    d.textContent = titel; const k = document.createElement('div'); k.style.cssText = 'font-weight:600;font-size:.88em'; k.textContent = text; d.append(k); document.body.append(d); try { if (!matchMedia('(prefers-reduced-motion:reduce)').matches) d.animate([{ opacity: 0, translate: '0 -40px' }, { opacity: 1, translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(.2,1.5,.4,1)' }); } catch { } setTimeout(() => d.remove(), 4500);
  };
  const melde = () => {
    if (document.hidden) return; const t = tag(); if (t.neu) return zettel(t.auf.every(x => x.fertig) ? 'Alle Tagesaufgaben geschafft!' : 'Tagesaufgabe geschafft!', t.stempel > 50 ? 'Stempel Nummer ' + t.stempel : 'Stempel kassiert: +' + t.bonus + ' % in allen Games');
    const a = pruef(), n = a.m.length - a.t; if (n <= 0) return; a.t = a.m.length; merk(a); zettel(n > 1 ? n + ' Stickertüten verdient!' : 'Stickertüte verdient!', 'Aufreißen in der Daddelbude');
  };
  setTimeout(melde, 9000); setInterval(melde, 15000);
})();
