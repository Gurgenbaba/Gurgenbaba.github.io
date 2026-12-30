/* Monster-Imbiss: die Minispiele.
   Jedes bekommt eine Aufgabe A und das Hilfsobjekt h:
   h.gut(figur)      geschafft
   h.daneben(figur)  Patzer; liefert true, wenn jetzt geholfen werden soll
   h.lebt()          false, sobald ein anderer Bildschirm offen ist
   h.hud             HTML-Ebene über dem Bild, h.fx Geräusche, h.sag Stimme, h.warte Pause */
const MINI = (() => {
  const { V, rnd, netz, M, G } = W;
  const FARBEN = ['#ff9fb8', '#7bcfe0', '#a5d94c', '#ffc23a'];
  const KNOPF = '<svg viewBox="0 0 24 24"><path d="m4 13 5.500 5.500L20 6" fill="none" stroke="#17303a" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const glueh = (o, an) => { o.gl = an; };
  const puls = (o, basis = 1) => o.scale.setScalar(basis * (1 + (o.gl ? Math.abs(Math.sin(W.zeit * 5)) * .16 : 0)));

  /* ===== 1. Schleimschleuder: genau so viele Kugeln in den Tank schießen ===== */
  function tank(A, h) {
    const TX = .75, SZ = 3.7, SY = 1.35;
    const b = W.buehne('tank', h.planet, b => {
      b.blick = { w: 6.3, h: 7.5, ziel: V(0, 2.8, 0), hoch: .14 };
      const r = W.rakete(); r.position.set(W.hochkant ? 2.6 : 5.2, .2, -7.5); r.scale.setScalar(1.35); r.rotation.y = -.25; b.g.add(r);
      b.chef = W.monster(4, { hut: 'koch' }); b.chef.scale.setScalar(.88); b.chef.position.set(-2.4, 0, 1.15); b.chef.rotation.y = .35; b.g.add(b.chef);
      const t = new THREE.Group(); t.position.set(TX, 0, 0); b.g.add(t);
      t.add(netz(W.box(3.5, .3, 1, .14), M.rot, 0, .5, 0), netz(W.box(.3, .5, .6), M.dunkel, -1.3, .2, 0), netz(W.box(.3, .5, .6), M.dunkel, 1.3, .2, 0));
      const glas = netz(W.box(3.3, 3.6, .85, .16), M.glas, 0, 2.45, 0); glas.castShadow = false; t.add(glas);
      [-1.68, 1.68].forEach(x => t.add(netz(W.box(.14, 3.7, .95, .06), M.gelb, x, 2.45, 0)));
      [[0, .46], [0, -.46]].forEach(([, z]) => t.add(netz(W.box(3.5, .16, .12, .05), M.gelb, 0, 4.3, z)));
      const rohr = (pt, d = .11) => t.add(netz(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt.map(q => V(...q))), 40, d, 16), M.metall)); rohr([[1.7, .7, -.1], [2.25, .72, -.2], [2.5, 1.3, -.5], [2.4, 2.6, -1.6], [1.9, 3.1, -3]]); rohr([[-1.7, 1.1, -.1], [-2.05, 1.1, -.1], [-2.1, 2.2, -.1], [-2.1, 3.6, -.1], [-1.72, 3.75, -.1]], .075);
      [[1.72, .7, -.1], [2.42, 2.55, -1.55]].forEach(q => t.add(netz(G.ring, M.gelb, ...q, [.15, .15, .3]).rotateY(Math.PI / 2))); for (const x of [-1.68, 1.68]) for (let y = .8; y < 4.3; y += .5) t.add(netz(G.klein, M.stahl, x, y, .5, .035));
      /* Manometer und Drehrad */
      const mano = new THREE.Group(); mano.add(netz(G.zyl, M.gelb, 0, 0, 0, [.3, .1, .3]).rotateX(Math.PI / 2), netz(G.zyl, M.weiss, 0, 0, .04, [.25, .05, .25]).rotateX(Math.PI / 2)); b.zeiger = netz(W.box(.03, .2, .02, .008), M.rot, 0, .07, .08); const za = new THREE.Group(); za.add(b.zeiger); mano.add(za); b.nadel = za; mano.position.set(-2.1, 2.35, .06); t.add(mano); const rad = new THREE.Group(); rad.add(netz(G.ring, M.rot, 0, 0, 0, [.24, .24, .3]), netz(W.box(.44, .04, .04, .015), M.rot), netz(W.box(.04, .44, .04, .015), M.rot)); rad.position.set(-2.06, 1.35, .1); t.add(rad); b.rad = rad;
      const f1 = W.fass(1); f1.position.set(-3.7, 0, -1.6); f1.scale.setScalar(1.3); const f2 = W.fass(1); f2.position.set(-4.7, 0, -.9); const k1 = W.kiste(1); k1.position.set(4.6, 0, -.6); k1.rotation.y = .5; const k2 = W.kiste(.7); k2.position.set(4.5, .8, -.6); k2.rotation.y = .2; b.g.add(f1, f2, k1, k2);
      /* Schleuder */
      const s = new THREE.Group(); s.position.set(TX, 0, SZ); b.g.add(s);
      s.add(netz(G.zyl, M.holz, 0, .4, 0, [.13, .8, .13])); [-1, 1].forEach(q => { const n = netz(G.zyl, M.holz, q * .27, 1.1, 0, [.1, .85, .1]); n.rotation.z = -q * .55; s.add(n, netz(G.klein, M.gelb, q * .5, 1.48, 0, .13)); });
      b.gummi = [-1, 1].map(q => { const n = netz(G.zyl, mat2, 0, 0, 0, [.05, 1, .05]); n.seite = q; b.g.add(n); return n; });
    });
    const da = A.da; const klein = A.frueh || 0; let k = Array(da).fill(1), kugeln = [], fliegt = 0, sperre = false, zug = null, ball = null, hilfe = false;
    const summe = () => k.reduce((a, c) => a + c, 0);
    const platz = i => V(TX + (i % 5 - 2) * .61, 1.0 + Math.floor(i / 5) * .57, 0);
    const setze = () => { kugeln.forEach(q => b.auf.remove(q)); kugeln = []; k.forEach((v, j) => { for (let q = 0; q < v; q++) { const n = netz(G.kugel, v === 10 ? M.schleim10 : j < da ? M.alt : M.schleim, 0, 0, 0, .28); n.position.copy(platz(kugeln.length)); b.auf.add(n); kugeln.push(n); } }); };
    const HAND = V(TX, SY, SZ + .1);
    const neuerBall = () => { ball = netz(G.kugel, M.schleim, 0, 0, 0, .34); ball.position.copy(HAND); ball.griff = 1.1; b.auf.add(ball); W.fahr(220, t => ball?.scale.setScalar(.34 * t), W.feder); };
    /* Für die Kleinen: durchsichtige Kugeln zeigen, wie viele hineingehören */
    if (klein) for (let i = 0; i < A.ziel; i++) { const n = netz(G.kugel, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .6, depthWrite: false }), 0, 0, 0, .27); n.position.copy(platz(i)); n.castShadow = false; b.auf.add(n); }
    setze(); neuerBall();
    h.hud.innerHTML = `<div class="ziel"><div class="schild">${A.ziel}${klein ? '<div class="punkte">' + '<i></i>'.repeat(A.ziel) + '</div>' : ''}</div></div><div class="ecke"${klein === 1 ? ' hidden' : ''}>${A.zehner ? '<button class="karte quelle" id="q10" aria-label="Zehn Kugeln auf einmal"><div class="zehn">' + '<i></i>'.repeat(10) + '</div></button>' : ''}<button class="karte fertig" id="ok" aria-label="Fertig">${KNOPF}</button></div>`;

    async function schuss(v, zielX = TX, o = null) {
      if (h.zu() || sperre && !o?.hilfe || summe() + v > 30 || klein === 1 && summe() + fliegt >= A.ziel) return;
      const n = v === 10 ? netz(G.kugel, M.schleim10, 0, 0, 0, .55) : ball; if (v === 10) { n.position.copy(HAND); b.auf.add(n); } else { ball = null; setTimeout(() => { if (h.lebt() && !ball && !h.zu()) neuerBall(); }, 260); }
      h.fx.schuss(); fliegt++;
      const rein = Math.abs(zielX - TX) < 1.75;
      await W.bogen(n, V(rein ? Math.max(TX - 1.2, Math.min(TX + 1.2, zielX)) : zielX, rein ? 4.3 : .3, rein ? 0 : -2.5), 520, rein ? 1.6 : 3.4);
      if (!h.lebt()) return;
      if (!rein) { h.fx.platsch(); W.puff(n.position, '#5fe079', 12, 2); b.auf.remove(n); fliegt--; b.chef.mach('schreck'); h.ruf('daneben', b.chef); return; }
      k.push(v); const j = k.length - 1; k.sort((a, c) => c - a); const ziel = platz(Math.min(29, summe() - v)); const a = n.position.clone();
      await W.fahr(200, t => n.position.lerpVectors(a, ziel, t), t => t * t); fliegt--; if (!h.lebt()) return;
      b.auf.remove(n); setze(); h.fx.plopp(); const l = kugeln[kugeln.length - 1]; W.fahr(260, t => l.scale.set(.28 * (1.35 - .35 * t), .28 * (.6 + .4 * t), .28), W.feder);
      if (b.chef.blick === undefined) b.chef.blick = null;
      if (klein && !o?.hilfe) { const da2 = summe(); if (klein === 2) h.hud.querySelector('#ok').classList.toggle('tipp', da2 === A.ziel); b.chef.redet = true; await h.sag({ id: 'zahl-' + da2, t: String(da2), w: -1 }); b.chef.redet = false; if (h.lebt() && klein === 1 && da2 === A.ziel) h.gut(b.chef); }
    }
    const gummi = () => { const p = ball && zug ? ball.position : HAND; b.gummi.forEach(n => { const o = V(TX + n.seite * .5, 1.48, SZ), d = p.clone().sub(o); n.position.copy(o).addScaledVector(d, .5); n.scale.y = d.length(); n.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }); };
    b.tick = dt => { gummi(); const v = Math.min(1, summe() / 20); b.nadel.rotation.z += ((1.9 - v * 3.2) - b.nadel.rotation.z) * Math.min(1, dt * 4); b.rad.rotation.z = -b.nadel.rotation.z; };
    W.zeiger = {
      ab: e => { h.beruehrt(); if (h.zu() || sperre) return; if (ball && W.treffer(e, [ball])) { zug = { x: e.clientX, y: e.clientY }; return; } const p = W.aufEbene(e, .4); if (Math.abs(p.x - TX) < 1.8 && p.y > .7 && p.y < 4.4 && k.length > da && !fliegt) { k.pop(); setze(); h.fx.weg(); } },
      zieh: e => { if (!zug || !ball) return; const p = W.aufEbene(e, SZ).sub(HAND); p.z = 0; if (p.length() > 1.25) p.setLength(1.25); ball.position.copy(HAND).add(p); ball.position.z += p.length() * .3; },
      los: () => { if (!zug || !ball) return; zug = null; const p = ball.position.clone().sub(HAND); ball.position.copy(HAND); schuss(1, p.length() < .25 ? TX : TX - p.x * 2.6); }
    };
    const fertig = async () => {
      if (h.zu() || sperre || fliegt) return;
      if (summe() === A.ziel) return h.gut(b.chef);
      if (!h.daneben(b.chef)) return;
      sperre = true; await h.warte(1900); if (!h.lebt()) return; k = Array(da).fill(1); setze();
      while (summe() < A.ziel) { const v = A.zehner && A.ziel - summe() >= 10 ? 10 : 1; if (!ball) neuerBall(); await schuss(v, TX, { hilfe: 1 }); if (!h.lebt()) return; h.sag({ id: 'zahl-' + summe(), t: String(summe()), w: -1 }); await h.warte(420); if (!h.lebt()) return; }
      h.gut(b.chef);
    };
    h.hud.querySelector('#ok').onclick = fertig; const q = h.hud.querySelector('#q10'); if (q) q.onclick = () => schuss(10);
    h.finger('zieh', HAND); h.figur(b.chef);
    return { test: { loese: async () => { const n = A.ziel - summe(); for (let r = n; r > 0;) { const v = A.zehner && r >= 10 ? 10 : 1; while (v === 1 && !ball) await h.warte(200); await schuss(v); r -= v; } await fertig(); }, patze: async () => { fertig(); await h.warte(100); fertig(); } } };
  }
  const mat2 = W.mat('#7a2c1c', { roughness: .6 }); mat2.fest = true;

  /* ===== 2. Tortenschlacht: das richtige Schild zweimal treffen ===== */
  const lang = w => W.ZEICHEN[w] ? 1 : w.length;
  function koffer(A, h) {
    const klein = A.frueh || 0;
    const b = W.buehne('torte', h.planet, b => {
      b.blick = { w: 6.6, h: 7.7, ziel: V(0, .75, -.75), hoch: .7 }; b.loch = [];
      for (let i = 0; i < 6; i++) {
        const x = (i % 3 - 1) * 2.15, z = i < 3 ? -3.5 : .4, g = new THREE.Group(); g.position.set(x, 0, z); b.g.add(g);
        g.add(W.krater(b.nr));
        const d = new THREE.Mesh(new THREE.CircleGeometry(.9, 32), new THREE.MeshBasicMaterial({ color: '#0d0808' })); d.rotation.x = -Math.PI / 2; d.position.y = .05; g.add(d);
        const m = W.monster([0, 7, 1, 8, 9, 2][i]); m.scale.setScalar(.82); m.position.y = -2.8; m.visible = false; m.haelt = true; m.beine.forEach(q => { q.o.visible = q.u.visible = q.e.visible = false; }); m.ideen = ['zunge', 'umsehen']; g.add(m);
        const l = { g, m, hoch: 0, griff: 1.05, mitte: .8, getWorldPosition: v => g.getWorldPosition(v) }; b.loch.push(l);
      }
    });
    if (!b.deko) { b.deko = 1; const ti = new THREE.Group(); ti.add(netz(W.box(1.5, .1, .8, .03), M.holz, 0, .75, 0)); [-1, 1].forEach(x => [-1, 1].forEach(z => ti.add(netz(G.zyl, M.rinde, x * .62, .37, z * .28, [.05, .75, .05])))); for (let i = 0; i < 4; i++) { const t = W.torte(); t.position.set((i % 3 - 1) * .5, .8 + (i === 3 ? .34 : 0), (i % 2) * .1); t.scale.setScalar(.58); ti.add(t); } ti.position.set(W.hochkant ? .55 : -5.6, 0, W.hochkant ? 4.3 : 2.4); ti.rotation.y = W.hochkant ? -.2 : .5; b.g.add(ti); [-1, 1].forEach(x => { const p = W.pfosten(3.6); p.position.set(x * 4.1, 0, -5.4); b.g.add(p); }); b.g.add(W.lichterkette(V(-4.1, 3.5, -5.4), V(4.1, 3.5, -5.4), .7, 13)); }
    b.werfer = W.monster(A.w); b.werfer.scale.setScalar(.8); b.werfer.position.set(W.hochkant ? -1.5 : -4, 0, W.hochkant ? 3.9 : 2.2); b.werfer.rotation.y = .5; b.auf.add(b.werfer);
    b.loch.forEach(l => { l.hoch = 0; l.m.position.y = -2.8; l.m.haelt = true; l.m.visible = false; if (l.schild) l.m.k.remove(l.schild); if (l.sahne) l.m.kopf.remove(l.sahne); l.schild = l.sahne = null; l.voll = l.trifft = false; });
    let treffer = 0, hilfe = false, wurf = false; const opt = A.opt, richtig = opt.find(o => o.ok).wert, tot = new Set();
    h.hud.innerHTML = '<div class="ziel sterne"><i></i><i></i></div>';
    const hebe = async (l, wert, dauer) => {
      if (l.voll) return; l.voll = true; if (l.schild) l.m.k.remove(l.schild); if (l.sahne) { l.m.kopf.remove(l.sahne); l.sahne = null; }
      const s = W.tafel(wert, lang(wert) > 2 ? 1.95 : lang(wert) > 1 ? 1.6 : 1.35, 1.12, { rand: klein ? '#4a5a66' : FARBEN[opt.findIndex(o => o.wert === wert) % 4] }); s.position.set(0, .71, 1.14); s.rotation.x = -.28; s.scale.setScalar(.01); s.visible = false; l.m.k.add(s); l.wert = wert; l.m.haelt = true; l.m.visible = true;
      await W.fahr(380, t => l.m.position.y = -2.8 + t * 2.42, W.feder); if (!h.lebt()) return; l.m.haelt = (lang(wert) > 2 ? 1.95 : lang(wert) > 1 ? 1.6 : 1.35) * .43; s.visible = true; await W.fahr(200, t => s.scale.setScalar(.86 * Math.max(.01, t)), W.feder); if (!h.lebt()) return; l.schild = s; l.hoch = 1;
      const bis = W.zeit + dauer; while (W.zeit < bis && l.hoch && h.lebt() && !h.zu()) await h.warte(120);
      if (!h.lebt()) return; while (l.trifft) { await h.warte(100); if (!h.lebt()) return; }
      l.hoch = 0; l.schild = null; l.m.haelt = true; await W.fahr(130, t => s.scale.setScalar(.86 * (1.01 - t)), t => t); l.m.k.remove(s); await W.fahr(280, t => l.m.position.y = -.38 - 2.42 * t, t => t * t); l.m.visible = false; l.voll = false;
    };
    (async () => {
      await h.warte(500);
      while (h.lebt() && !h.zu()) {
        const oben = b.loch.filter(l => l.voll), frei = b.loch.filter((l, i) => !l.voll && !(klein === 1 && [1, 3, 5].includes(i))); /* beim Farbenspiel keine blauen und grünen Schildträger */
        const falsch = opt.filter(o => !o.ok && !tot.has(o.wert)).map(o => o.wert);
        if (!oben.some(l => l.wert === richtig) && frei.length) hebe(frei[Math.floor(Math.random() * frei.length)], richtig, klein ? 14 : 6);
        else if (!hilfe && oben.length < (klein ? 3 : 4) && frei.length && falsch.length) hebe(frei[Math.floor(Math.random() * frei.length)], falsch[Math.floor(Math.random() * falsch.length)], klein ? 9 : 5);
        await h.warte(hilfe ? 400 : 650);
      }
    })();
    b.tick = () => b.loch.forEach(l => l.schild && puls(l.schild, .86));
    async function wirf(l) {
      if (wurf || h.zu() || !l.hoch || l.trifft) return; if (hilfe && l.wert !== richtig) return;
      wurf = true; l.trifft = true; const t = W.torte(); t.scale.setScalar(1.15); t.position.copy(b.werfer.position).add(V(.3, 1.5, 0)); b.auf.add(t); b.werfer.mach('wurf'); h.fx.schuss();
      const z = l.g.position.clone().add(V(0, .85, .8)); await W.bogen(t, z, 430, 1.6, 9); if (!h.lebt()) return; b.auf.remove(t); wurf = false; h.fx.platsch(); W.puff(z, '#fffaf0', 26, 2.8, .13); W.wackel = .12;
      const s = new THREE.Group(); for (let i = 0; i < 9; i++) s.add(netz(G.klein, M.weiss, rnd(-.42, .42), 1.25 + rnd(-.32, .32), .85 + rnd(-.05, .1), rnd(.1, .2))); l.m.kopf.add(s); l.sahne = s;
      if (l.wert === richtig) {
        h.hud.querySelectorAll('.sterne i')[treffer]?.classList.add('an'); treffer++; h.fx.treffer(); W.konfetti(z); l.m.tu('schlag'); h.ruf('torte', l.m);
        if (treffer >= 2) { l.trifft = false; return h.gut(b.werfer, A.name); }
        await h.warte(650); l.trifft = false; l.hoch = 0;
      } else {
        tot.add(l.wert); hilfe = h.daneben(l.m, klein ? l.wert : undefined); if (hilfe) b.loch.forEach(q => { if (q.wert !== richtig) q.hoch = 0; else if (q.schild) glueh(q.schild, 1); });
        await h.warte(1000); l.trifft = false; l.hoch = 0;
      }
    }
    W.zeiger = { ab: e => { h.beruehrt(); const l = W.treffer(e, b.loch.filter(q => q.hoch)); if (l) wirf(l); } };
    h.figur(b.werfer);
    const suche = async ok => { for (;;) { const l = b.loch.find(q => q.hoch && !q.trifft && (q.wert === richtig) === ok); if (l && !wurf) return l; await h.warte(100); if (!h.lebt()) return null; } };
    return { test: { loese: async () => { while (h.lebt() && treffer < 2) { const l = await suche(true); if (l) await wirf(l); else return; } }, patze: async () => { for (let i = 0; i < 2; i++) await wirf(await suche(false)); while (h.lebt() && treffer < 2) await wirf(await suche(true)); }, loch: () => b.loch.find(q => q.hoch && q.wert === richtig)?.g.position } };
  }

  /* ===== 3. Monster füttern: ziehen oder werfen ===== */
  function dose(A, h) {
    const Z = 2.7, Y = 1.12;
    const b = W.buehne('theke', h.planet, b => {
      b.blick = { w: 5.7, h: 6.6, ziel: V(0, 2.5, 1), hoch: .13 };
      const q = W.hochkant ? 0 : .75; b.blick = { w: 5.7, h: 6.6 + q, ziel: V(0, W.hochkant ? 3.25 : 2.84, 1), hoch: .13 }; const g = b.g, add = (n, x, y, z, ry = 0, s = 1) => { n.position.set(x, y, z); n.rotation.y = ry; n.scale.setScalar(s); g.add(n); return n; };
      /* Tresen: Holzplatte mit Metallkante, darunter glänzende Kacheln */
      for (let i = -3; i < 4; i++) g.add(netz(W.box(2.5, .16, 1.5, .03), M.holz, i * 2.5, 1.03, Z)); g.add(netz(W.box(18, .1, .09, .04), M.metall, 0, 1.0, Z + .78), netz(W.box(18, 2.4, .3, .05), M.stahl, 0, -.3, Z + .42)); const ka = [W.lack('#d8301f', { bumpScale: .1, roughness: .25 }), W.lack('#fff3e0', { bumpScale: .1, roughness: .25 })];
      for (let i = -12; i < 13; i++) for (let k = 0; k < 6; k++) g.add(netz(W.box(.47, .29, .08, .035), ka[(i + k + 24) % 2], i * .49, .78 - k * .31, Z + .6));
      /* Vordach mit Stoffstreifen und Lichterkette */
      const oben = W.hochkant ? 5.35 : 5.0; [-1, 1].forEach(k => { const x = k * (W.hochkant ? 2.95 : 5.3); g.add(netz(G.zyl, M.rinde, x, 2.6, Z - .3, [.13, 5.6, .13])); }); g.add(netz(W.box(16, .26, .3, .08), M.holz, 0, oben + .42, Z - .3)); for (let i = -14; i < 15; i++) { const m = i % 2 ? M.stoffW : M.stoffR, l = netz(W.box(.44, .5, .05, .02), m, i * .44, oben + .1, Z - .1); g.add(l, netz(G.zyl, m, i * .44, oben - .15, Z - .1, [.22, .05, .22]).rotateX(Math.PI / 2)); }
      const br = W.hochkant ? 2.8 : 5.2; g.add(W.lichterkette(V(-br, oben - .1, Z - .35), V(0, oben + .05, Z - .35), .32, W.hochkant ? 5 : 8), W.lichterkette(V(0, oben + .05, Z - .35), V(br, oben - .1, Z - .35), .32, W.hochkant ? 5 : 8));
      /* Kram auf dem Tresen, links und rechts neben den Tellern */
      const flasche = f => { const n = new THREE.Group(); n.add(netz(G.zyl, W.lack(f, { roughness: .3 }), 0, .24, 0, [.12, .48, .12]), netz(G.kegel, M.weiss, 0, .58, 0, [.07, .22, .07])); return n; }; add(flasche('#c8281c'), -3.35, 1.1, Z - .1); add(flasche('#e8b01c'), -3.68, 1.1, Z + .15); const st = new THREE.Group(); for (let i = 0; i < 6; i++) { const t = W.teller(); t.position.y = i * .075; t.rotation.y = i; st.add(t); } add(st, 3.7, 1.1, Z, 0, .72); add(W.pflanze(), -4.6, 1.1, Z - .15); add(W.fass(1), 5.2, 0, Z - 1.6, 0, 1.35); add(W.kiste(.9), -5.4, 0, Z - 1.7, .4); add(W.pflanze(), 4.75, 1.1, Z - .15, 1);
      /* zwei warme Lampen über dem Tresen */
      [-1.9, 1.9].forEach(x => { if (W.hochkant) x *= .72; const l = new THREE.Group(); l.add(netz(G.zyl, M.dunkel, 0, .45, 0, [.015, .9, .015]), netz(new THREE.LatheGeometry([[.05, .1], [.12, .05], [.3, -.16], [.31, -.18]].map(q => new THREE.Vector2(...q)), 32), W.mat('#2f6f5a', { metalness: .4, roughness: .35, side: THREE.DoubleSide }))); const bi = netz(G.klein, W.birne('#ffd27a'), 0, -.12, 0, .1); bi.castShadow = false; const sc = W.schein('#ffb84a', 1.5, .45); sc.position.y = -.14; l.add(bi, sc); l.position.set(x, oben - .75, Z - .45); g.add(l); }); const wl = new THREE.PointLight('#ffc890', 7, 7, 1.8); wl.position.set(0, 3.1, Z + 1.3); g.add(wl);
    });
    const w = W.monster(A.w); w.scale.setScalar(1.6); w.position.set(-5, .3, -.2); b.auf.add(w); w.ideen = ['bauch', 'umsehen', 'zunge', 'kratz', 'bitte', 'tippel']; W.fahr(900, () => {}).then(() => { if (!A.wortschild) w.mach('bitte'); });
    if (A.wortschild) { const s = W.tafel(A.wortschild, 2.9, .95, { rand: '#ffc21f' }), oben = W.hochkant ? 5.35 : 5.0; s.position.set(0, oben + 1.2, Z + .12); s.rotation.x = .04; b.auf.add(s); W.fahr(650, t => s.position.y = oben + 1.2 - 1.2 * t, t => 1 + Math.pow(2, -9 * t) * Math.sin((t * 8 - .75) * 2.1) * -1); w.wink = true; }
    W.fahr(900, t => { w.position.x = -5 + 5 * t; w.position.y = .3 + Math.abs(Math.sin(t * Math.PI * 3)) * .6; }, t => t);
    const dinge = A.opt.map((o, i) => { const g = new THREE.Group(), mass = /\+$/.test(o.wert) ? 1.38 : /-$/.test(o.wert) ? .62 : 1.08, x = (i - (A.opt.length - 1) / 2) * (A.opt.length < 3 ? 2.1 : 1.75); g.add(W.essen(W.schluessel(o.wert.replace(/[+-]$/, '')))); const t = W.teller(); t.position.set(x, Y - .02, Z); b.auf.add(t); if (A.stufe === 1) { const s = W.tafel(o.wert, 1.3, .44, { rand: FARBEN[i] }); s.position.set(x * .88, .66, Z + .78); b.auf.add(s); } g.position.set(x, Y + .05, Z); g.haus = g.position.clone(); g.o = o; g.griff = .85; g.mitte = .5; g.basis = mass; g.scale.setScalar(g.basis); b.auf.add(g); return g; });
    h.hud.innerHTML = A.zettel ? `<div class="ziel"><div class="zettel">${A.zettel}</div></div>` : '';
    let zug = null, hilfe = false, isst = false;
    b.tick = () => { dinge.forEach(d => { if (d !== zug?.d && !d.weg) puls(d, d.basis); }); if (zug) { const p = zug.d.position; w.blick = { x: p.x * .25, y: (1.9 - p.y) * .2 }; } else w.blick = null; };
    async function futter(d) {
      if (isst || h.zu() || d.weg) return; if (hilfe && !d.o.ok) return; isst = true; d.weg = true; w.mund = 1.7; h.fx.schuss();
      const a = d.basis; W.fahr(420, t => d.scale.setScalar(a * (1 - t * .55)), t => t); await W.bogen(d, w.mundPos().add(V(0, -.25, .15)), 420, .9, 0); if (!h.lebt()) return;
      d.visible = false; w.kau = 1; w.mund = null; h.fx.mampf(); W.puff(w.mundPos(), d.o.ok ? '#ffd23f' : '#b0c040', 9, 1.6, .1); await h.warte(850); if (!h.lebt()) return;
      if (d.o.ok) { W.konfetti(w.mundPos()); return h.gut(w, A.zettel || /[+-]$/.test(d.o.wert) ? null : A.wortschild || d.o.wert); }
      d.visible = true; w.mund = 1.7; d.position.copy(w.mundPos()); w.mund = null; hilfe = h.daneben(w, d.o.wert); W.fahr(700, t => d.scale.setScalar(a * (.45 + t * .3)), t => t); await W.bogen(d, V(d.haus.x * 3 + (d.haus.x ? 0 : 5), -.5, 5), 700, 2.5, 14); if (!h.lebt()) return; d.visible = false; w.mund = null;
      if (hilfe) dinge.forEach(q => { if (q.o.ok) glueh(q, 1); }); isst = false;
    }
    W.zeiger = {
      ab: e => { h.beruehrt(); if (h.zu() || isst) return; const d = W.treffer(e, dinge.filter(q => !q.weg && (!hilfe || q.o.ok))); if (d) { zug = { d }; h.fx.plopp(); W.zeiger.zieh(e); } },
      zieh: e => { if (!zug) return; const p = W.aufEbene(e, Z), t = Math.min(1, Math.max(0, (p.y - Y - .4) / 2.4)); zug.d.position.set(p.x * (1 - t * .15), Math.max(Y, p.y - .45), Z - t * 1.2 + .25); zug.d.scale.setScalar(zug.d.basis * 1.1); },
      los: () => { if (!zug) return; const { d } = zug; zug = null; if (d.position.y > Y + .7 || d.position.distanceTo(d.haus) < .75) futter(d); else { const a = d.position.clone(); W.fahr(250, t => d.position.lerpVectors(a, d.haus, t)); } }
    };
    h.finger('hoch', V(.87, Y + .5, Z)); h.figur(w);
    return { test: { loese: () => futter(dinge.find(d => d.o.ok)), patze: async () => { for (const d of dinge.filter(d => !d.o.ok)) { await futter(d); } await futter(dinge.find(d => d.o.ok)); } } };
  }

  /* ===== 4. Zungenfang: schwebende Buchstaben schnappen ===== */
  function schild(A, h) {
    const b = W.buehne('zunge', h.planet, b => {
      b.blick = { w: 6, h: 7.4, ziel: V(0, 3.15, 0), hoch: .06 };
      const r = W.rakete(); r.position.set(W.hochkant ? 2.4 : 6.6, .4, -9); r.scale.setScalar(1.3); b.g.add(r);
      b.chef = W.monster(4, { hut: 'koch' }); b.chef.position.set(0, 0, .3); b.chef.scale.setScalar(.95); b.g.add(b.chef);
      b.zunge = netz(G.zyl, M.zunge, 0, 0, 0, [.1, 1, .1]); b.spitze = netz(G.kugel, M.zunge, 0, 0, 0, .2); b.zunge.visible = b.spitze.visible = false; b.g.add(b.zunge, b.spitze); [-1, 1].forEach(x => { const p = W.pfosten(5.4, .1); p.position.set(x * 4.4, 0, -1.6); b.g.add(p); }); b.g.add(W.lichterkette(V(-4.4, 5.3, -1.6), V(4.4, 5.3, -1.6), .8, 13)); const f = W.fass(1); f.position.set(-4, 0, -.7); const k = W.kiste(.9); k.position.set(4.3, 0, .2); k.rotation.y = .4; b.g.add(f, k);
    });
    const n = A.wort.length, klein = A.frueh || 0, gr = klein ? 1.1 : Math.min(.92, 5.15 / n), BY = 5.75, wort = A.wort, platz = i => V((i - (n - 1) / 2) * gr, BY, .2);
    b.auf.add(netz(W.box(n * gr + .35, gr + .4, .3, .14), M.dunkel, 0, BY, 0)); [-1, 1].forEach(s => b.auf.add(netz(G.klein, M.gelb, s * (n * gr / 2 + .05), BY + gr / 2 + .08, .16, .08)));
    const bild = W.schluessel(A.name || ''); if (!klein && W.kenntDing(bild)) { const g = new THREE.Group(), x = -Math.min(1.75, W.halbBreite - .9); const fa = W.fass(1); fa.scale.set(1.5, .62, 1.5); const te = W.teller(); te.position.y = .6; te.scale.setScalar(1.35); g.add(fa, te); const d = W.essen(bild); d.scale.setScalar(1.35); d.position.y = .67; g.add(d); g.position.set(x, 0, .9); b.auf.add(g); b.chef.position.x = .55; } else b.chef.position.x = 0;
    const kachel = (c, i, f) => { const t = W.tafel(c, gr * .92, gr * .96, { rand: f }); t.position.copy(platz(i)); b.auf.add(t); return t; };
    wort.forEach((c, i) => { if (A.leer.includes(i)) { const m = netz(W.box(gr * .88, gr * .92, .1, .08), W.mat('#0b2a34'), 0, 0, 0); m.position.copy(platz(i)); b.auf.add(m); if (klein) { const v = W.tafel(c, gr * .92, gr * .96, { rand: '#8c9aa2', bg: '#dfe5e8', fg: '#a5b1b8', grau: true }); v.position.copy(platz(i)); v.position.z += .06; b.auf.add(v); } } else kachel(c, i, '#fff6e0'); });
    const drin = {}, halbB = () => Math.min(3.6, W.halbBreite - .65);
    const blasen = A.steine.map((c, i) => {
      const g = new THREE.Group(), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: W.textur(c, { bg: null, fg: '#17303a' }), toneMapped: false, fog: false, depthWrite: false, depthTest: false })), ku = netz(G.kugel, W.mat(W.ZEICHEN[c] ? '#fff3d6' : FARBEN[i % 4], { roughness: .15 }), 0, 0, -.1, .47); s.scale.setScalar(.8); s.position.z = -.1; s.renderOrder = 6; g.add(ku, s);
      g.position.set(rnd(-1, 1) * halbB(), rnd(2.75, 4.5), .3); g.v = V(rnd(-.5, .5), rnd(-.35, .35), 0).multiplyScalar(klein ? .5 : 1); g.c = c; g.griff = .62; b.auf.add(g); return g;
    });
    h.hud.innerHTML = '';
    let zu = false, hilfe = false; const naechste = () => A.leer.find(i => !drin[i]);
    const zeige = () => { blasen.forEach(q => glueh(q, 0)); const c = wort[naechste()], q = blasen.find(q => !q.weg && q.c === c); if (q) glueh(q, 1); };
    b.tick = dt => { const hb = halbB(), fr = blasen.filter(q => !q.weg); fr.forEach((q, i) => { q.position.addScaledVector(q.v, dt); if (Math.abs(q.position.x) > hb) { q.position.x = Math.sign(q.position.x) * hb; q.v.x *= -1; } if (q.position.y > 4.65) { q.position.y = 4.65; q.v.y = -Math.abs(q.v.y); } if (q.position.y < 2.6) { q.position.y = 2.6; q.v.y = Math.abs(q.v.y); } fr.slice(i + 1).forEach(r => { const d = r.position.clone().sub(q.position); d.z = 0; const l = d.length() || .01; if (l < .98) { d.multiplyScalar((.98 - l) / l * .3); q.position.sub(d); r.position.add(d); } }); puls(q, 1); }); const z = blasen.find(q => q.holt); if (!z && fr[0]) b.chef.blick = null; };
    const strecke = p => { const a = b.chef.mundPos().add(V(0, -.05, .1)), d = p.clone().sub(a); b.zunge.position.copy(a).addScaledVector(d, .5); b.zunge.scale.y = d.length(); b.zunge.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); b.spitze.position.copy(p); b.zunge.visible = b.spitze.visible = true; };
    async function schnapp(q) {
      if (zu || h.zu() || q.weg) return; const i = naechste(); if (i === undefined || hilfe && q.c !== wort[i]) return;
      zu = true; q.weg = true; b.chef.stopp(); b.chef.ruhig = true; b.chef.mund = 1.5; h.fx.schnalz(); const a = b.chef.mundPos(), ziel = q.position.clone();
      await W.fahr(170, t => strecke(a.clone().lerp(ziel, t)), t => t); if (!h.lebt()) return; W.puff(ziel, '#ffffff', 7, 1.2, .09);
      const nach = platz(i); await W.fahr(330, t => { q.position.lerpVectors(ziel, nach, t); q.position.z += Math.sin(t * Math.PI) * .6; strecke(q.position); }); if (!h.lebt()) return;
      q.visible = false; b.zunge.visible = b.spitze.visible = false; b.chef.mund = null; b.chef.ruhig = false; drin[i] = { q, t: kachel(q.c, i, '#ffc92e') }; h.fx.plopp(); W.fahr(250, t => drin[i]?.t.scale.setScalar(.6 + .4 * t), W.feder); zu = false;
      if (naechste() !== undefined) { if (hilfe) zeige(); return; }
      if (wort.every((c, j) => !A.leer.includes(j) || drin[j].q.c === c)) { W.konfetti(V(0, BY, .5)); return h.gut(b.chef); }
      zu = true; const hh = h.daneben(b.chef); await h.warte(500); if (!h.lebt()) return;
      await Promise.all(A.leer.filter(j => drin[j].q.c !== wort[j]).map(async j => { const d = drin[j]; await W.bogen(d.t, V(d.t.position.x + rnd(-1, 1), 2.8, .4), 450, .3, 8); if (!h.lebt()) return; b.auf.remove(d.t); d.q.position.copy(d.t.position); d.q.visible = true; d.q.weg = false; delete drin[j]; }));
      zu = false; if (hh) { hilfe = true; zeige(); }
    }
    W.zeiger = { ab: e => { h.beruehrt(); const q = W.treffer(e, blasen.filter(q => !q.weg)); if (q) schnapp(q); } };
    h.figur(b.chef);
    const hole = async c => { const q = blasen.find(q => !q.weg && q.c === c); if (q) await schnapp(q); };
    return { test: { loese: async () => { for (const i of A.leer) await hole(wort[i]); }, patze: async () => { for (let r = 0; r < 40 && h.lebt() && !h.zu(); r++) { const i = naechste(); if (i === undefined) { await h.warte(100); continue; } const q = hilfe ? blasen.find(q => !q.weg && q.c === wort[i]) : blasen.find(q => !q.weg && q.c !== wort[i]) || blasen.find(q => !q.weg); if (q) await schnapp(q); } } } };
  }

  /* ===== 5. Raketenflug: Sterne sammeln, Brocken und UFOs abschießen, dann in Ruhe rechnen ===== */
  const laserM = new THREE.MeshBasicMaterial({ color: '#d8ffe0', toneMapped: false }); laserM.fest = true;
  function sitz(A, h) {
    const b = W.buehne('flug', h.planet, b => {
      b.blick = { w: 6.6, h: 8.5, ziel: V(0, .7, W.hochkant ? -3 : -1.7), hoch: .5 }; b.rak = new THREE.Group(); const r = W.rakete(); r.rotation.x = -Math.PI / 2 + .25; r.scale.setScalar(.42); r.position.z = 1; r.feuer.visible = true; b.rak.add(r); b.modell = r; b.rak.position.set(0, .3, 2.2); b.g.add(b.rak); b.x = 0; b.zeug = []; b.schuesse = []; b.strom = new THREE.Group(); b.g.add(b.strom); b.takt = 0; b.tempo = 1; b.runden = 0;
      b.streif = Array.from({ length: 34 }, () => { const n = new THREE.Mesh(W.box(.02, .02, 1.6, .008), new THREE.MeshBasicMaterial({ color: '#cfe3ff', transparent: true, opacity: .4 })); n.position.set(rnd(-10, 10), rnd(-5, 5), rnd(-50, 8)); b.g.add(n); return n; });
    });
    const S3 = () => Math.min(2.25, W.halbBreite * .62), breit = () => S3() * (W.hochkant ? .82 : 1.15);
    let ziele = [], phase = 'frei', bis = W.zeit + (b.runden++ ? 12 : 16), hilfe = false, dreh = 0, feuert = false, ladung = 0, gewartet = 0, ufos = 0, wartet = false; b.takt = .6; b.schuesse.forEach(q => b.strom.remove(q)); b.schuesse = [];
    h.hud.innerHTML = '<div class="ziel" id="rechen" hidden>' + A.szene + '</div>';
    const lenke = x => { b.x = Math.max(-breit(), Math.min(breit(), x)); };
    /* Schuss aus beiden Rohren; ziel gesetzt = Torpedo auf einen Zahlenbrocken */
    const schuss = ziel => {
      h.fx.laser(); b.modell.rohre.forEach(m => { const p = m.getWorldPosition(V()), g = new THREE.Group(), k = netz(W.box(.07, .07, ziel ? 1.2 : .9, .03), laserM); k.castShadow = false; g.add(k, W.schein(ziel ? '#ff9a3c' : '#4dff8a', ziel ? 1.5 : .9, .9)); g.position.copy(p); if (ziel) { g.ziel = ziel; g.v = ziel.position.clone().sub(p).normalize().multiplyScalar(30); g.lookAt(ziel.position); } else g.v = V(0, 0, -44); b.strom.add(g); b.schuesse.push(g); const bl = W.schein('#c8ffd8', 1.1, 1); bl.position.copy(p); b.strom.add(bl); W.fahr(90, t => bl.scale.setScalar(1.1 * (1 - t) + .01), t => t).then(() => b.strom.remove(bl)); });
      W.fahr(110, t => b.modell.position.z = 1 + Math.sin(t * Math.PI) * .12, t => t);
    };
    const spalte = () => [-1, 0, 1][Math.floor(Math.random() * 3)] * S3() * .95;
    const streue = () => {
      const w = Math.random(), x = spalte();
      if (w < .4) for (let i = 0; i < 3; i++) { const s = W.stern(); s.scale.setScalar(.85); s.position.set(x, .4, -48 - i * 2.2); s.art = 's'; b.strom.add(s); b.zeug.push(s); }
      else if (w < .82 || ufos > 1 || !h.lebt()) { const q = rnd(.62, 1.05), s = W.brocken(q); s.position.set(x, .4, -48); s.art = 'b'; s.hp = q > .85 ? 2 : 1; b.strom.add(s); b.zeug.push(s); }
      else { ufos++; const s = W.ufo([0, 2, 5, 8][Math.floor(Math.random() * 4)]); s.scale.setScalar(.62); s.position.set(x, .6, -48); s.art = 'u'; s.hp = 3; s.ph = rnd(0, 6); b.strom.add(s); b.zeug.push(s); }
    };
    const weg = s => { b.strom.remove(s); s.tot = true; };
    const zerlege = s => {
      const p = s.position.clone(); W.explosion(p, s.art === 'u' ? 1 : s.r, s.art !== 'u'); h.fx.wumm(); W.wackel = .16; const n = s.art === 'u' ? 5 : 1; for (let i = 0; i < n; i++) h.stern();
      if (s.art === 'u') { const m = s.pilot, q = V(); m.getWorldPosition(q); b.strom.add(m); m.position.copy(q); m.scale.setScalar(.42); W.fahr(2600, t => { m.position.set(q.x + t * 5 * Math.sign(q.x || 1), q.y + t * 5, q.z + t * 6); m.rotation.set(t * 9, t * 4, t * 7); }, t => t).then(() => b.strom.remove(m)); h.sag({ id: 'ufo-weg', t: 'Aaah! Ich komm wieder!', w: 2 }); } weg(s);
    };
    /* Rechnen ohne Zeitdruck: die Zahlenbrocken schweben vor der Rakete und warten */
    const stelle = () => {
      W.leer(b.auf); ziele = []; const o = A.opt; feuert = false;
      o.forEach((w, i) => { if (w.aus) return; const g = new THREE.Group(), x = (i - (o.length - 1) / 2) * S3() * 1.02, R0 = Math.min(1, S3() * .5); g.position.set(x, .9, -46); const f = W.brocken(R0 * 1.12); g.add(f); g.fels = f; if (A.groesse) f.scale.setScalar(w.wert === 'gross' ? 1.35 : .5); else { const t = W.schrift(w.wert, w.wert <= 10 ? w.wert : 0); t.scale.setScalar(R0 * 2.05); g.add(t); } const s = W.schein('#ffd23f', R0 * 4, .5); s.visible = false; g.add(s); g.licht = s; g.w = w; g.x0 = x; g.griff = R0 * 1.15; g.dr = rnd(-.3, .3); b.auf.add(g); ziele.push(g); });
      phase = 'rechnen'; wartet = false; gewartet = 0; if (hilfe) ziele.forEach(t => t.gl = 1); h.hud.querySelector('#rechen').hidden = false; h.nochmal();
    };
    let gewaehlt = null;
    const waehle = async t => {
      if (h.zu() || phase !== 'rechnen' || gewaehlt || !wartet || t.weg) return; gewaehlt = t; lenke(t.x0); gewartet = 0;
      await W.fahr(260, () => {}); if (!h.lebt()) return; for (let i = 0; i < 3; i++) { schuss(t); await W.fahr(130, () => {}); if (!h.lebt()) return; } await W.fahr(330, () => {}); if (!h.lebt()) return;
      const p = t.position.clone();
      if (t.w.ok) { t.weg = true; b.auf.remove(t); W.explosion(p, 1.35); h.fx.wumm(); W.wackel = .35; for (let i = 0; i < 3; i++) h.stern(); const e = h.hud.querySelector('.gleich'); if (e) e.textContent = e.textContent.replace('?', t.w.wert); phase = 'durch'; h.gut(null, null, true); return; }
      /* falsche Zahl: Schutzschild, der Brocken trudelt davon */
      const sch = netz(G.kugel, new THREE.MeshBasicMaterial({ color: '#6ac8ff', transparent: true, opacity: .5, depthWrite: false }), p.x, p.y, p.z, 1.3); sch.castShadow = false; b.auf.add(sch); W.fahr(500, q => { sch.scale.setScalar(1.2 + q * .5); sch.material.opacity = .5 * (1 - q); }).then(() => b.auf.remove(sch)); h.fx.prall();
      t.w.aus = true; t.weg = true; hilfe = h.daneben(null); W.fahr(1500, q => { t.position.set(p.x + Math.sign(p.x || 1) * q * 7, p.y + q * 5, p.z - q * 14); t.fels.rotation.x += .1; }, q => q * q).then(() => b.auf.remove(t));
      if (hilfe) ziele.forEach(q => { if (q.w.ok) q.gl = 1; }); await h.warte(700); gewaehlt = null;
    };
    b.tick = dt => {
      const r = b.rak, zielT = phase === 'rechnen' ? .1 : 1; b.tempo += (zielT - b.tempo) * Math.min(1, dt * 2.2); const v = 13 * b.tempo;
      b.streif.forEach(n => { n.position.z += dt * 36 * b.tempo; n.scale.z = .15 + b.tempo * .85; if (n.position.z > 10) { n.position.z = -50; n.position.x = rnd(-10, 10); } }); b.himmel.children.forEach(k => { if (k.kugel) k.kugel.rotation.y += dt * .03; });
      const dx = b.x - r.position.x; r.position.x += dx * Math.min(1, dt * 8); r.rotation.z = -dx * .3 + dreh; r.rotation.y = -dx * .12; r.position.y = .3 + Math.sin(W.zeit * 2.4) * .07; b.modell.feuer.scale.multiplyScalar(.6 + b.tempo * .4);
      ladung -= dt; if (feuert && phase === 'frei' && ladung < 0) { ladung = .24; schuss(); }
      if (phase === 'frei') { b.takt -= dt; if (b.takt < 0 && W.zeit < bis - 3.5) { b.takt = rnd(.75, 1.15); streue(); } if (W.zeit > bis - 1 && !b.zeug.length) stelle(); }
      b.schuesse = b.schuesse.filter(q => {
        q.position.addScaledVector(q.v, dt); if (q.ziel) { if (q.position.z < q.ziel.position.z + .7 || q.ziel.weg) { W.puff(q.position, '#ffd9a0', 4, 2, .06); b.strom.remove(q); return false; } return true; }
        for (const s of b.zeug) if (!s.tot && s.art !== 's' && Math.abs(q.position.z - s.position.z) < 1.1 && Math.abs(q.position.x - s.position.x) < (s.art === 'u' ? 1.15 : s.r + .28)) { b.strom.remove(q); s.hp -= .5; W.puff(q.position, '#ffd9a0', 4, 2.4, .06); h.fx.tick(); if (s.hp <= 0) zerlege(s); return false; }
        if (q.position.z < -46) { b.strom.remove(q); return false; } return true;
      });
      b.zeug = b.zeug.filter(s => {
        if (s.tot) return false; s.position.z += dt * v * (s.art === 'u' ? (s.position.z > -17 && s.position.z < -12 ? .22 : 1.15) : 1);
        if (s.art === 'u') { s.ph += dt; s.position.x = Math.sin(s.ph * 1.1) * S3(); s.position.y = .7 + Math.sin(s.ph * 3) * .15; s.rotation.z = -Math.cos(s.ph * 1.1) * .25; s.dreh.rotation.y += dt * 2.4; } else { s.rotation.y += dt * (s.art === 's' ? 3 : .7); if (s.art === 'b') s.rotation.x += dt * .5; }
        if (Math.abs(s.position.z - r.position.z) < .9 && Math.abs(s.position.x - r.position.x) < .95) { if (s.art === 's') { h.stern(); const g = W.schein('#ffd23f', 1.6, .9); g.position.copy(s.position); b.strom.add(g); W.fahr(260, t => g.scale.setScalar(1.6 + t * 1.4 - t * t * 3)).then(() => b.strom.remove(g)); } else { h.fx.bums(); W.explosion(s.position.clone(), .5, s.art === 'b'); W.wackel = .3; W.fahr(700, t => dreh = Math.sin(t * Math.PI * 2) * .7 * (1 - t)); } weg(s); return false; }
        if (s.position.z > 9) { weg(s); return false; } return true;
      });
      if (phase === 'rechnen') {
        let da = true; ziele.forEach((t, i) => { if (t.weg) return; const z = W.hochkant ? -3.6 : -3.4; if (t.position.z < z - .05) { t.position.z += (z - t.position.z) * Math.min(1, dt * 2.4); if (t.position.z < z - .8) da = false; } t.position.y = .9 + Math.sin(W.zeit * 1.2 + i * 2) * .1; t.fels.rotation.y += dt * t.dr; t.fels.rotation.x += dt * .08; t.licht.visible = !!t.gl; puls(t, 1); });
        wartet = da; if (da && !gewaehlt) { gewartet += dt; if (gewartet > 20) { gewartet = 0; h.nochmal(); } }
      }
    };
    let an = false; const zeig = e => { if (phase === 'frei') lenke(W.aufEbene(e, 1.5).x); };
    W.zeiger = { ab: e => { h.beruehrt(); if (phase === 'rechnen') { const t = W.treffer(e, ziele.filter(q => !q.weg)); if (t) waehle(t); return; } an = feuert = true; zeig(e); }, zieh: e => { if (an || e.pointerType === 'mouse') zeig(e); }, los: () => { an = feuert = false; } };
    W.taste = (d, unten) => { if (d === 0) feuert = unten; else if (unten) lenke(b.x + d * S3() * .5); };
    h.finger('wisch', b.rak.position);
    const auf = async ok => { while (!(phase === 'rechnen' && wartet && !gewaehlt)) { await h.warte(80); if (!h.lebt()) return; } const t = ziele.find(t => !t.weg && !!t.w.ok === ok); if (t) await waehle(t); };
    return { test: { loese: () => auf(true), patze: async () => { await auf(false); await auf(false); await auf(true); }, orte: () => ziele.filter(t => !t.weg).map(t => ({ ok: !!t.w.ok, ...W.schirm(t.position) })), stand: () => ({ phase, wartet, frei: !gewaehlt, zeug: b.zeug.filter(s => !s.tot).map(s => ({ art: s.art, x: s.position.x, z: s.position.z })) }) } };
  }

  /* ===== Zwischenszenen ===== */
  async function start(planet, lebt, zaehlen) {
    let r; const b = W.buehne('start', planet, b => { b.blick = { w: 6.5, h: 9, ziel: V(0, 3.4, 0), hoch: .08 }; r = b.r = W.rakete(); r.position.set(0, .7, 0); b.g.add(r); }); r = b.r; r.feuer.visible = false; let kraft = 0;
    /* Solange gezählt wird, bleibt sie stehen: erst Qualm, bei jeder Zahl ruckelt sie stärker */
    const st = setInterval(() => { if (!lebt()) return clearInterval(st); r.position.x = Math.sin(W.zeit * 80) * .016 * kraft; W.rauch(V(rnd(-1, 1), .3, .6), '#e8ddd0', kraft > 2 ? 3 : 1, 1.2 + kraft * .45, 1.3); }, 90);
    await zaehlen(n => { kraft = 4 - n; W.wackel = .15 * kraft; W.fahr(220, t => { const q = Math.sin(t * Math.PI) * .03 * kraft; r.scale.set(1 + q, 1 - q, 1 + q); }, t => t); if (n === 1) r.feuer.visible = true; });
    clearInterval(st); if (!lebt()) return; r.feuer.visible = true; r.position.x = 0; W.wackel = 1.5; W.rauch(V(0, .3, .8), '#e8ddd0', 26, 3.4, 1.8); await W.fahr(1700, t => { r.position.y = .7 + t * t * 20; }, t => t);
  }
  async function landung(planet, lebt) {
    const b = W.buehne('landung', planet, b => { b.blick = { w: 6.5, h: 9, ziel: V(0, 3.4, 0), hoch: .08 }; b.r = W.rakete(); b.g.add(b.r); }); b.r.feuer.visible = true;
    await W.fahr(1800, t => { b.r.position.set(Math.sin(t * 9) * .4 * (1 - t), .7 + (1 - t) * (1 - t) * 16, 0); b.r.rotation.z = Math.sin(t * 9) * .08 * (1 - t); }, t => t); if (!lebt()) return;
    b.r.feuer.visible = false; W.wackel = .4; W.rauch(V(0, .3, .8), '#e8ddd0', 26, 3.4, 1.8);
  }
  function gruppe(planet, liste, neu) {
    const b = W.buehne('gruppe', planet, b => { const quer = !neu && innerWidth > innerHeight * 1.1; b.blick = quer ? { w: 11, h: 7.9, ziel: V(0, 2.95, 0), hoch: .1, quer: .17 } : innerWidth > innerHeight * 1.1 ? { w: 9, h: 6.6, ziel: V(0, 2.05, 0), hoch: .1 } : { w: 7.7, h: 11.4, ziel: V(0, 2.2, 0), hoch: .1 }; const r = W.rakete(); r.position.set(0, 1.45, -2.6); r.scale.setScalar(1.12); b.g.add(r); b.rak = r; const g = b.g; g.add(netz(G.zyl, M.stahl, 0, .16, -2.6, [3.1, .4, 3.1]), netz(G.zyl, M.metall, 0, .55, -2.6, [2.45, .5, 2.45]), netz(G.ring, M.gelb, 0, .8, -2.6, [2.42, 2.42, .4]).rotateX(Math.PI / 2), netz(G.ring, M.gelb, 0, .37, -2.6, [3.0, 3.0, .4]).rotateX(Math.PI / 2)); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, l = netz(G.klein, W.birne(i % 2 ? '#ff6a4a' : '#ffd27a'), Math.cos(a) * 3.08, .2, -2.6 + Math.sin(a) * 3.08, .075); l.castShadow = false; g.add(l); } [[-4.3, -2.2], [4.3, -2.2], [-5.4, 1.2], [5.4, 1.2]].forEach(([x, z]) => { const p = W.pfosten(4.1, .1); p.position.set(x, 0, z); g.add(p); }); g.add(W.lichterkette(V(-4.3, 4, -2.2), V(-.9, 5.0, -2.3), .55, 7), W.lichterkette(V(.9, 5.0, -2.3), V(4.3, 4, -2.2), .55, 7), W.lichterkette(V(-5.4, 4, 1.2), V(-4.3, 4, -2.2), .5, 6), W.lichterkette(V(4.3, 4, -2.2), V(5.4, 4, 1.2), .5, 6)); [[W.fass(1), -4.6, -.75, 1.1], [W.fass(1), -5.5, -.35, .9], [W.kiste(1), 4.75, -.75, 1.05], [W.kiste(.7), 5.85, -.35, 1], [W.kiste(.62), 4.75, -.75, 1, .86]].forEach(([o, x, z, q, y]) => { o.position.set(x, y || 0, z); o.rotation.y = x * 1.3; o.scale.setScalar(q); g.add(o); }); const kt = W.karte(['MENÜ', 'Nudeln', 'Suppe', 'Eis', 'Quatsch'], 1.15); kt.position.set(4.75, .95, 2.2); kt.rotation.set(-.12, -.35, 0); g.add(kt); const wl = new THREE.PointLight('#ffb45a', 9, 9, 1.7); wl.position.set(0, 3.4, 1.2); g.add(wl); });
    W.leer(b.auf); b.licht = null; const n = liste.length; b.alle = liste.map((m, i) => { const g = W.monster(m.i, { hut: m.hut, klein: i > 0 }), reihe = i ? Math.floor((i - 1) / 6) : 0, j = (i - 1) % 6, s = j % 2 ? 1 : -1; if (!i) g.position.set(0, 0, 2.05); else { const e = Math.floor(j / 2), a = reihe ? .43 + e * .23 : .3 + e * .275, ra = reihe ? 5.35 : 4.05; g.position.set(s * Math.sin(a) * ra, 0, -2.6 + Math.cos(a) * ra); } g.scale.setScalar(i ? .64 : .96); g.griff = .9; g.mitte = .9; b.auf.add(g); return g; });
    if (neu) { b.alle[0].position.y = 6; W.fahr(700, t => b.alle[0].position.y = 6 * (1 - t), t => 1 - Math.abs(Math.cos(t * Math.PI * 1.5)) * (1 - t)).then(() => b.alle[0].tu('huepf')); W.konfetti(V(0, 3, 1)); }
    b.licht = W.disko(b); b.feiern = an => { b.licht.setze(an); b.alle.forEach(m => { m.stopp(); m.wink = false; m.tanzt = an; }); };
    W.zeiger = { ab: e => { const m = W.treffer(e, b.alle); if (m && !m.beschaeftigt) b.tipp?.(m, b.alle.indexOf(m)); } }; return b;
  }
  return { tank, koffer, dose, schild, sitz, start, landung, gruppe };
})();
