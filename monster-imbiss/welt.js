/* Monster-Imbiss: die 3D-Welt (Monster, Rakete, Planeten, Schilder, Licht, Zeiger).
   Die Minispiele stehen in spiele.js, Aufgaben und Einstufung in index.html. */
const W = (() => {
  const T = THREE, W = { ok: false, tempo: 1, zeit: 0 };
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const rnd = (a, b) => a + Math.random() * (b - a);
  let R, S, K, sonne, env, buehne = null, fahrten = [], leben = [], staub = [];
  W.V = V; W.rnd = rnd;

  /* Himmel oben, Horizont, Boden, Boden dunkel, Pflanzen */
  W.PALETTEN = [
    ['#12306b', '#ff9f7a', '#ffb84a', '#e0762a', '#1fc79a', '#8f4aa0'], ['#38185c', '#ff86b4', '#c79bf5', '#7b45cc', '#ffd23f', '#a83f96'],
    ['#064a5c', '#9af2cf', '#7be08a', '#2b9c5c', '#ff6b57', '#1c9a94'], ['#1c2c78', '#9fd8ff', '#a5e2f5', '#4b98d0', '#ff7fa8', '#4f7fd6']];

  /* ---------- Fototexturen (bilder.js) und berechnete Oberflächen ---------- */
  const roh = {}, fertig = new Map();
  W.laden = () => Promise.all(Object.entries(window.BILDER || {}).map(([n, u]) => new Promise(ok => { const i = new Image(); i.onload = () => { roh[n] = i; ok(); }; i.onerror = ok; i.src = u; })));
  const tex = (n, x = 1, y = x, farbe = true) => { const k = [n, x, y, farbe].join(); if (fertig.has(k)) return fertig.get(k); if (!roh[n]) return null; const t = new T.Texture(roh[n]); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); if (farbe) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; t.fest = true; fertig.set(k, t); return t; };
  const malen = (w, h, f, farbe = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (farbe) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.fest = true; return t; };
  /* kachelbares Rauschen */
  const gitter = Array.from({ length: 4096 }, () => Math.random());
  const rausch2 = (x, y, n) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), g = (p, q) => gitter[(((p % n + n) % n) * 61 + ((q % n + n) % n) * 157 + n * 13) & 4095]; return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; };
  const wolken = (x, y, n, okt) => { let s = 0, a = .5; for (let i = 0; i < okt; i++) { s += a * rausch2(x * n, y * n, n); n *= 2; a *= .5; } return s; };
  const pixel = (g, f, farbe) => malen(g, g, x => { const d = x.createImageData(g, g); for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) { const q = f(i / g, j / g), k = (j * g + i) * 4; if (q.length) { d.data[k] = q[0]; d.data[k + 1] = q[1]; d.data[k + 2] = q[2]; } else d.data[k] = d.data[k + 1] = d.data[k + 2] = q * 255; d.data[k + 3] = 255; } x.putImageData(d, 0, 0); }, farbe);
  const F = {};
  const flaechen = () => {
    F.fleck = pixel(256, (x, y) => .72 + .3 * wolken(x, y, 6, 4), true); F.korn = pixel(256, (x, y) => wolken(x, y, 32, 3), false);
    F.poren = pixel(256, (x, y) => { const w = wolken(x, y, 24, 3), q = Math.max(0, w - .56) * 5; return Math.max(.2, 1 - q); }, false);
    F.porenF = pixel(256, (x, y) => { const w = wolken(x, y, 24, 3), q = Math.min(1, Math.max(0, w - .56) * 4), h = .9 + wolken(x, y, 5, 3) * .2; return [246 * h - q * 60, 218 * h - q * 75, 165 * h - q * 80]; }, true);
    F.haut = pixel(256, (x, y) => { let m = 9, m2 = 9; const n = 14, i = Math.floor(x * n), j = Math.floor(y * n); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const p = (i + a + n) % n, q = (j + b + n) % n, d = Math.hypot(i + a + gitter[(p * 61 + q * 157) & 4095] - x * n, j + b + gitter[(p * 97 + q * 31 + 7) & 4095] - y * n); if (d < m) { m2 = m; m = d; } else if (d < m2) m2 = d; } return Math.min(1, (m2 - m) * 2.6); }, false);
    F.apfel = malen(512, 256, (x, w, h) => { x.fillStyle = '#c3202a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const p = Math.random() * w; x.strokeStyle = `rgba(${200 + Math.random() * 45},${60 + Math.random() * 120},40,${Math.random() * .22})`; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); x.moveTo(p, h * Math.random() * .6); x.lineTo(p + rnd(-6, 6), h * (.4 + Math.random() * .6)); x.stroke(); } const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(214,190,60,.95)'); g.addColorStop(.16, 'rgba(214,150,50,0)'); g.addColorStop(.9, 'rgba(214,150,50,0)'); g.addColorStop(1, 'rgba(200,180,70,.7)'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.fillStyle = 'rgba(255,225,170,.5)'; x.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); } });
    F.waffel = malen(256, 256, (x, w, h) => { x.fillStyle = '#d89a4e'; x.fillRect(0, 0, w, h); x.lineWidth = 9; for (let i = -256; i < 512; i += 42.67) { x.strokeStyle = '#a5662a'; x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.moveTo(i + 256, 0); x.lineTo(i, 256); x.stroke(); } });
    F.zitrus = malen(256, 256, (x, w) => { const c = w / 2; x.fillStyle = '#ff8f12'; x.fillRect(0, 0, w, w); x.fillStyle = '#ffe9bd'; x.beginPath(); x.arc(c, c, c * .9, 0, 7); x.fill(); for (let i = 0; i < 10; i++) { x.save(); x.translate(c, c); x.rotate(i * Math.PI / 5); const g = x.createLinearGradient(0, 0, 0, c * .8); g.addColorStop(0, '#ffc04a'); g.addColorStop(1, '#ff9a1c'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 8); x.quadraticCurveTo(-c * .27, c * .7, 0, c * .82); x.quadraticCurveTo(c * .27, c * .7, 0, 8); x.fill(); x.restore(); } });
    F.gurke = malen(128, 128, (x, w) => { const c = w / 2; x.fillStyle = '#2f7a2c'; x.fillRect(0, 0, w, w); const g = x.createRadialGradient(c, c, 4, c, c, c * .9); g.addColorStop(0, '#eef6c4'); g.addColorStop(.55, '#d4ea9c'); g.addColorStop(1, '#a9d468'); x.fillStyle = g; x.beginPath(); x.arc(c, c, c * .9, 0, 7); x.fill(); x.fillStyle = '#f7f7d8'; for (let i = 0; i < 12; i++) { x.beginPath(); x.ellipse(c + Math.cos(i * .52) * c * .42, c + Math.sin(i * .52) * c * .42, 6, 3, i * .52, 0, 7); x.fill(); } });
    F.melone = malen(512, 512, (x, w) => { const c = w / 2, g = x.createRadialGradient(c, c, 20, c, c, c); g.addColorStop(0, '#e8323c'); g.addColorStop(.78, '#ee4a4c'); g.addColorStop(.87, '#f7b7a0'); g.addColorStop(.92, '#eef3cf'); g.addColorStop(.965, '#d7eaa8'); g.addColorStop(1, '#2c7a34'); x.fillStyle = g; x.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { const a = Math.random() * 7, q = Math.random() * c * .8; x.fillStyle = Math.random() < .5 ? 'rgba(255,150,140,.22)' : 'rgba(150,10,25,.18)'; x.fillRect(c + Math.cos(a) * q, c + Math.sin(a) * q, 3, 5); } });
    F.meloneR = malen(512, 128, (x, w, h) => { x.fillStyle = '#5aa845'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f5f2a'; for (let i = 0; i < 12; i++) { x.beginPath(); const p = i * w / 12; x.moveTo(p, 0); for (let y = 0; y <= h; y += 8) x.lineTo(p + rnd(-4, 4), y); for (let y = h; y >= 0; y -= 8) x.lineTo(p + 20 + rnd(-5, 5), y); x.fill(); } });
    F.schein = malen(128, 128, (x, w) => { const c = w / 2, g = x.createRadialGradient(c, c, 0, c, c, c); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.75)'); g.addColorStop(.45, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
    /* Raketenhaut: Bleche, Nieten, Ruß */
    const haut = (x, w, h, hoehe) => {
      x.fillStyle = hoehe ? '#808080' : '#ece6d8'; x.fillRect(0, 0, w, h); const zeilen = [0, .13, .27, .43, .58, .74, .88, 1];
      if (!hoehe) for (let i = 0; i < 46; i++) { const p = Math.floor(Math.random() * 16), q = Math.floor(Math.random() * 7); x.fillStyle = `rgba(${Math.random() < .5 ? '90,80,66' : '255,255,255'},${.03 + Math.random() * .08})`; x.fillRect(p * w / 16, zeilen[q] * h, w / 16, (zeilen[q + 1] - zeilen[q]) * h); }
      if (!hoehe) { x.fillStyle = '#c42c1e'; x.fillRect(0, h * .1, w, h * .035); x.fillRect(0, h * .885, w, h * .05); x.fillStyle = '#23323a'; x.fillRect(0, h * .15, w, h * .008); for (let i = 0; i < 32; i++) if (i % 2) { x.fillStyle = '#23323a'; x.fillRect(i * w / 32, h * .885, w / 32, h * .025); } else { x.fillStyle = '#23323a'; x.fillRect(i * w / 32, h * .91, w / 32, h * .025); } x.fillStyle = '#b3271a'; x.font = `700 ${h * .043}px Andika, sans-serif`; x.textAlign = 'center'; [0, .5, 1].forEach(q => x.fillText('MONSTER-IMBISS', q * w, h * .362)); }
      x.strokeStyle = hoehe ? '#2a2a2a' : 'rgba(60,50,40,.55)'; x.lineWidth = hoehe ? 5 : 2.5; zeilen.forEach(z => { x.beginPath(); x.moveTo(0, z * h); x.lineTo(w, z * h); x.stroke(); }); for (let q = 0; q < 7; q++) for (let i = 0; i < 16; i += 2) { const p = (i + q % 2) * w / 16; x.beginPath(); x.moveTo(p, zeilen[q] * h); x.lineTo(p, zeilen[q + 1] * h); x.stroke(); }
      x.fillStyle = hoehe ? '#ffffff' : 'rgba(80,70,60,.5)'; zeilen.forEach(z => { for (let i = 0; i < 128; i++) { x.beginPath(); x.arc((i + .5) * w / 128, z * h + 11, hoehe ? 3.6 : 2.6, 0, 7); x.fill(); } });
      if (!hoehe) { for (let i = 0; i < 160; i++) { const p = Math.random() * w, q = zeilen[Math.floor(Math.random() * 7)] * h, l = 20 + Math.random() * 90, g = x.createLinearGradient(0, q, 0, q + l); g.addColorStop(0, `rgba(70,50,35,${Math.random() * .3})`); g.addColorStop(1, 'rgba(70,50,35,0)'); x.fillStyle = g; x.fillRect(p, q, 1 + Math.random() * 5, l); } const g = x.createLinearGradient(0, h, 0, h * .78); g.addColorStop(0, 'rgba(25,20,18,.75)'); g.addColorStop(1, 'rgba(25,20,18,0)'); x.fillStyle = g; x.fillRect(0, h * .78, w, h * .22); }
    };
    F.rakete = malen(2048, 1024, (x, w, h) => haut(x, w, h, false)); F.raketeH = malen(2048, 1024, (x, w, h) => haut(x, w, h, true), false); F.rakete.offset.x = F.raketeH.offset.x = .5;
  };
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .42, metalness: 0, ...o });
  /* natürliche Oberfläche: leicht fleckig und rau */
  const real = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .5, map: F.fleck, bumpMap: F.korn, bumpScale: .6, ...o });
  const lack = (c, o = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: .4, clearcoat: .85, clearcoatRoughness: .12, bumpMap: F.korn, bumpScale: .25, ...o });
  const netz = (geo, m, x = 0, y = 0, z = 0, s = 1) => { const n = new T.Mesh(geo, m); n.position.set(x, y, z); Array.isArray(s) ? n.scale.set(...s) : n.scale.setScalar(s); n.castShadow = true; n.receiveShadow = true; return n; };
  W.mat = mat; W.netz = netz; W.real = (c, o) => real(c, o); W.lack = (c, o) => lack(c, o);
  const verform = (g, f) => { const p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); f(v, i); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
  /* gleiche Punkte an der Naht bekommen dieselbe Normale */
  const naht = g => { const p = g.attributes.position, n = g.attributes.normal, m = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(q => Math.round(q * 1e4)).join(); (m.get(k) || m.set(k, []).get(k)).push(i); } const v = V(); m.forEach(l => { if (l.length < 2) return; v.set(0, 0, 0); l.forEach(i => { v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i); }); v.normalize(); l.forEach(i => n.setXYZ(i, v.x, v.y, v.z)); }); return g; };
  const r3 = (x, y, z) => { const h = (a, b, c) => { const q = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return q - Math.floor(q); }, i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k, s = t => t * t * (3 - 2 * t), l = (a, b, t) => a + (b - a) * t, U = s(u), B = s(v), C = s(w); return l(l(l(h(i, j, k), h(i + 1, j, k), U), l(h(i, j + 1, k), h(i + 1, j + 1, k), U), B), l(l(h(i, j, k + 1), h(i + 1, j, k + 1), U), l(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), U), B), C); };
  const f3 = (x, y, z, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * r3(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= .5; } return s; };
  /* Schlauch mit veränderlicher Dicke und kantigem Querschnitt */
  const schlauch = (pt, dicke, form = () => 1, seg = 48, kant = 0) => { const kurve = new T.CatmullRomCurve3(pt.map(q => V(...q))), g = new T.TubeGeometry(kurve, seg, 1, 20), p = g.attributes.position, c = V(), v = V(); for (let i = 0; i < p.count; i++) { const ring = Math.floor(i / 21), t = ring / seg, w = i % 21 / 20 * Math.PI * 2; kurve.getPointAt(Math.min(1, t), c); v.fromBufferAttribute(p, i).sub(c).multiplyScalar(dicke * form(t) * (1 + kant * Math.cos(w * 5))).add(c); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return naht(g); };
  const G = { kugel: new T.SphereGeometry(1, 36, 26), klein: new T.SphereGeometry(1, 14, 10), kegel: new T.ConeGeometry(1, 1, 24), zyl: new T.CylinderGeometry(1, 1, 1, 40), ring: new T.TorusGeometry(1, .16, 16, 56) };
  /* Felsbrocken mit Dellen */
  G.fels = [3, 11, 27, 40].map(q => naht(verform(new T.SphereGeometry(1, 48, 34), v => { const n = v.clone(); let d = .62 + f3(n.x * 1.5 + q, n.y * 1.5, n.z * 1.5, 5) * .72; for (let i = 0; i < 5; i++) { const c = V(Math.sin(q + i * 2.1), Math.cos(q * 2 + i * 1.7), Math.sin(q * 3 + i * 2.9)).normalize(), a = n.distanceTo(c), w = .34 + (i % 3) * .1; if (a < w) d -= (1 - (a / w) ** 2) * .16; else if (a < w * 1.35) d += .035 * (1 - (a - w) / (w * .35)); } v.multiplyScalar(d); })));
  G.stein = G.fels[0]; Object.values(G).flat().forEach(g => g.fest = true); W.G = G;
  const M = {}; W.M = M;
  const stoffe = () => {
    Object.assign(M, { weiss: mat('#fff8ec', { roughness: .32, bumpMap: F.korn, bumpScale: .15 }), pupille: mat('#0c1216', { roughness: .08 }), mund: mat('#4a0f1a', { roughness: .35, bumpMap: F.haut, bumpScale: 1 }), zahn: lack('#ffffff', { vertexColors: true, roughness: .3, bumpScale: 0 }), gaumen: lack('#d4707a', { roughness: .32, bumpScale: .4 }), zunge: lack('#e07a86', { bumpMap: F.korn, bumpScale: .9, clearcoat: .5 }), creme: real('#efe0c0', { roughness: .45 }),
      rot: new T.MeshPhysicalMaterial({ color: '#d8301f', metalness: .15, roughness: .38, clearcoat: .7, clearcoatRoughness: .2, roughnessMap: tex('metall', 2, 2, false), bumpMap: F.korn, bumpScale: .25 }), gelb: mat('#d8a03a', { metalness: .92, roughness: .5, roughnessMap: tex('metall', 2, 2, false) }), dunkel: mat('#1f2f38', { metalness: .55, roughness: .55, bumpMap: F.korn, bumpScale: .3 }),
      holz: mat('#ffffff', { map: tex('holz', 1, 1), normalMap: tex('holzn', 1, 1, false), roughness: .75 }), metall: mat('#c4cace', { metalness: .95, roughness: .5, roughnessMap: tex('metall', 2, 2, false) }), stahl: mat('#4a4744', { metalness: .9, roughness: .5, roughnessMap: tex('metall', 3, 3, false) }), stoffW: mat('#f2ece0', { normalMap: tex('stoffn', 1, 1, false), roughness: .95 }), stoffR: mat('#c02a20', { normalMap: tex('stoffn', 1, 1, false), roughness: .95 }),
      glas: new T.MeshPhysicalMaterial({ color: '#e8fbff', transparent: true, opacity: .2, roughness: .03, clearcoat: 1, depthWrite: false }), schleim: lack('#46cf4a', { roughness: .12, transparent: true, opacity: .93, emissive: '#0d4a12', emissiveIntensity: .5 }), schleim10: lack('#149a5a', { roughness: .12, emissive: '#04391e', emissiveIntensity: .5 }), alt: lack('#f09a14', { roughness: .12, emissive: '#5a3000', emissiveIntensity: .4 }), glanz: new T.MeshBasicMaterial({ color: '#fff' }), stern: mat('#ffc83a', { metalness: .85, roughness: .24, emissive: '#c46a00', emissiveIntensity: .45 }),
      fels: mat('#ffffff', { map: tex('fels', 2, 1), bumpMap: tex('fels', 2, 1), bumpScale: 3, roughness: .95 }), asteroid: mat('#d8cfc4', { map: tex('mond', 1, 1), bumpMap: tex('mond', 1, 1), bumpScale: 5, roughness: 1 }), moos: mat('#ffffff', { map: tex('moos', 2, 1), bumpMap: tex('moos', 2, 1), bumpScale: 3, roughness: .95 }), porzellan: new T.MeshPhysicalMaterial({ color: '#fbf7ee', roughness: .22, clearcoat: 1, clearcoatRoughness: .04, side: T.DoubleSide }), randblau: lack('#3f74b8', { bumpScale: 0 }), rinde: mat('#ffffff', { map: tex('rinde', 1, 1), normalMap: tex('rinden', 1, 1, false), roughness: .9 }) });
    Object.values(M).forEach(m => m.fest = true);
  };
  const scheinM = new Map();
  /* weiches Leuchten */
  W.schein = (farbe, g = 1, st = 1) => { const k = farbe + st; if (!scheinM.has(k)) { const m = new T.SpriteMaterial({ map: F.schein, color: farbe, blending: T.AdditiveBlending, transparent: true, opacity: st, depthWrite: false, fog: false, toneMapped: false }); m.fest = true; scheinM.set(k, m); } const q = new T.Sprite(scheinM.get(k)); q.scale.setScalar(g); return q; };

  /* ---------- Bewegung ---------- */
  W.sanft = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
  W.feder = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
  W.fahr = (ms, f, ease = W.sanft) => new Promise(ok => fahrten.push({ t: 0, d: ms / 1000, f, ease, ok }));
  W.bogen = (o, nach, ms, hoch = 2, dreh = 6) => { const a = o.position.clone(); return W.fahr(ms, t => { o.position.lerpVectors(a, nach, t); o.position.y += Math.sin(t * Math.PI) * hoch; o.rotation.x += dreh * .02; }, t => t); };

  /* ---------- Schrift auf Schildern ---------- */
  /* Bildzeichen für Kinder, die noch nicht lesen: Farbkleckse und Formen (Feld 100 x 100) */
  const KLECKS = 'M50 6a44 44 0 1 0 .01 0Z';
  W.ZEICHEN = { '#rot': [KLECKS, '#e8261c'], '#blau': [KLECKS, '#1f62e0'], '#gelb': [KLECKS, '#ffd000'], '#gruen': [KLECKS, '#25a83a'],
    '#stern': ['M50 6 63 36 95 39 71 60 78 92 50 75 22 92 29 60 5 39 37 36Z', '#7a45d8'], '#herz': ['M50 90C20 66 6 50 6 32 6 17 17 9 29 9c9 0 17 5 21 13C54 14 62 9 71 9c12 0 23 8 23 23 0 18-14 34-44 58Z', '#7a45d8'], '#kreis': ['M50 8a42 42 0 1 0 .01 0Z', '#7a45d8'],
    '#mond': ['M66 8A43 43 0 1 0 92 66 36 36 0 0 1 66 8Z', '#7a45d8'], '#viereck': ['M12 12H88V88H12Z', '#7a45d8'], '#dreieck': ['M50 9 94 88H6Z', '#7a45d8'] };
  W.textur = (text, { w = 256, h = 256, bg = '#fff6e0', fg = '#17303a', punkte = 0, grau = false } = {}) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
    const zn = W.ZEICHEN[text]; if (zn) { const m = Math.min(w, h) * .8; x.translate((w - m) / 2, (h - m) / 2); x.scale(m / 100, m / 100); const q = new Path2D(zn[0]); x.lineJoin = 'round'; x.lineWidth = 7; x.strokeStyle = grau ? '#8c9aa2' : '#17303a'; x.fillStyle = grau ? '#b4bfc5' : zn[1]; x.fill(q); x.stroke(q); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
    let g = h * (punkte ? .62 : .8); const f = () => x.font = `700 ${g}px Andika, "Arial Rounded MT Bold", sans-serif`; f();
    const b = x.measureText(text).width; if (b > w * .86) { g *= w * .86 / b; f(); }
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(text, w / 2, h * (punkte ? .4 : .5) + g * .36);
    if (punkte) for (let i = 0; i < punkte; i++) { const r = h * .042, n = Math.min(5, punkte - Math.floor(i / 5) * 5); x.fillStyle = '#f2452f'; x.beginPath(); x.arc(w / 2 + (i % 5 - (n - 1) / 2) * r * 2.7, h * (.77 + Math.floor(i / 5) * .12), r, 0, 7); x.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  /* große Leuchtschrift ohne Schild, für Zahlenbrocken */
  W.schrift = (text, punkte = 0) => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.textAlign = 'center'; x.lineJoin = 'round'; const g = String(text).length > 1 ? 140 : 160; x.font = `700 ${g}px Andika, sans-serif`; const y = punkte ? 140 : 178; x.strokeStyle = 'rgba(8,14,24,.92)'; x.lineWidth = 26; x.strokeText(text, 128, y); x.fillStyle = '#fff'; x.fillText(text, 128, y); for (let i = 0; i < punkte; i++) { const n = Math.min(5, punkte - Math.floor(i / 5) * 5), px = 128 + (i % 5 - (n - 1) / 2) * 32, py = 184 + Math.floor(i / 5) * 32; x.fillStyle = 'rgba(8,14,24,.92)'; x.beginPath(); x.arc(px, py, 15, 0, 7); x.fill(); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(px, py, 10, 0, 7); x.fill(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; return s; };
  const kasten = new Map();
  W.box = (w, h, d, r = .12) => { const k = [w, h, d, r].join(); if (!kasten.has(k)) { const g = new T.RoundedBoxGeometry(w, h, d, 4, Math.min(r, d / 2.01, h / 2.01)); g.fest = true; kasten.set(k, g); } return kasten.get(k); };
  W.tafel = (text, w = 1, h = 1, o = {}) => {
    const g = new T.Group(); g.add(netz(W.box(w, h, .16), mat(o.rand || '#f2452f')));
    const p = new T.Mesh(new T.PlaneGeometry(w * .86, h * .84), new T.MeshBasicMaterial({ map: W.textur(text, { w: Math.round(256 * Math.min(4, w / h)), ...o }), toneMapped: false })); p.position.z = .1; g.add(p); g.text = text; return g;
  };

  /* ---------- Monster ---------- */
  const FARBE = ['#d9702a', '#8a5cd0', '#3a9fc4', '#d9527c', '#7fae2e', '#e0a21e', '#c8402c', '#4478cc', '#2fa87c', '#b85cba', '#c98046', '#5cb8a4'];
  const IRIS = ['#5a8f2c', '#d9a41c', '#d95f1c', '#3a8fd0', '#c97a14', '#3f7fc4', '#e0b020', '#c9741c', '#c4452c', '#4aa060', '#4a86c0', '#8a5a2c'];
  const ART = [0, 5, 2, 3, 1, 0, 4, 5, 4, 3, 0, 2]; /* 0 Zottel, 1 Zyklop, 2 Frosch, 3 Nager, 4 Dino, 5 Dreiauge */
  const GLATT = [2, 4, 6, 8, 11];
  const koerper = new Map(), LAGEN = 18, SS = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, GA = (d, w) => Math.exp(-d * d / (2 * w * w));
  const lies = (t, A) => new A(Uint8Array.from(atob(t), c => c.charCodeAt(0)).buffer);
  
  function leib(i, fell) {
    const key = i + (fell ? 'f' : ''); if (koerper.has(key)) return koerper.get(key);
    const A = KOERPER[ART[i]], D = fell ? A.grob : A.fein, P = lies(D.p, Int16Array), Z = lies(D.a, Uint8Array), n = P.length / 3, pos = new Float32Array(P.length); for (let k = 0; k < P.length; k++) pos[k] = P[k] / 32767 * 2.9;
    const g = new T.BufferGeometry(), idx = lies(D.i, Uint16Array), dup = D.d ? lies(D.d, Uint16Array) : [], n0 = n - dup.length; g.setIndex(new T.BufferAttribute(idx, 1)); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const N8 = lies(D.n, Int8Array), nor = new Float32Array(n * 3); for (let k = 0; k < nor.length; k++) nor[k] = N8[k] / 127; g.setAttribute('normal', new T.BufferAttribute(nor, 3));
    if (D.u) { const U = lies(D.u, Uint16Array), uv = new Float32Array(n * 2); for (let k = 0; k < n; k++) { uv[k * 2] = U[k] / 65535 * 8; uv[k * 2 + 1] = pos[k * 3 + 1] * 1.15; } g.setAttribute('uv', new T.BufferAttribute(uv, 2)); }
    /* Farbe: Muster, heller Bauch, dunkle Falten, Lippen, Rachen */
    const c = new T.Color(FARBE[i]), hell = c.clone().lerp(new T.Color('#ffeccb'), .62), dkl = c.clone().multiplyScalar(.42), lip = c.clone().multiplyScalar(.72).lerp(new T.Color('#c0525c'), .38), rosa = new T.Color('#f0a0a8'), wange = new T.Color('#ff7a8c'), rachen = new T.Color(), q = new T.Color(), col = new Float32Array(n * 3), haar = new Float32Array(n), art = A.name, my = A.mund[0];
    for (let k = 0; k < n; k++) {
      const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2], ao = Z[k * 4] / 255, inn = Z[k * 4 + 1] / 255, li = Z[k * 4 + 2] / 255, au = Z[k * 4 + 3] / 255; q.copy(c); const m = f3(x * 2.1 + i * 7, y * 2.1, z * 2.1, 3), fein = r3(x * 11, y * 11, z * 11);
      const bauch = SS(.62, .3, Math.hypot(x / .95, (y - .5) / 1.05)) * SS(-.05, .3, z), schn = SS(.42, .15, Math.hypot(x * .8, y - my)) * SS(.25, .5, z);
      if (art === 'dino') q.lerp(dkl, SS(.52, .62, .5 + .5 * Math.sin(y * 13 + x * x * 5 + z * 2)) * SS(.25, -.1, z) * .75);
      else if (art === 'frosch') q.lerp(dkl, SS(.52, .57, m) * .7 * (1 - bauch));
      else if (art === 'zyklop') q.lerp(dkl, SS(.5, .6, m) * .45 * (1 - bauch));
      else if (art === 'dreiauge') q.lerp(dkl, SS(.3, .55, .5 + .5 * Math.sin(y * 10 + m * 5)) * .5 * SS(.3, -.05, z));
      else q.lerp(dkl, SS(.5, .6, m) * .5 * SS(.4, 0, z));
      q.lerp(hell, Math.max(bauch * .85, li * .95, A.schn ? 0 : schn * .5)); q.lerp(wange, .55 * GA(Math.abs(x) - A.mund[1] - (A.schn ? .2 : .15), .085) * GA(y - my - .1, .075) * SS(.1, .3, z)); if (art === 'nager' && y > 1.86 && z > -.06 && ao < .8) q.lerp(rosa, .8);
      q.multiplyScalar(.88 + fein * .24); q.multiplyScalar(.6 + ao * .44);
      col.set([q.r, q.g, q.b], k * 3); haar[k] = Math.max(0, 1 - Math.max(li * 1.1, au * 1.05)) * (1 - bauch * .15) * (art === 'nager' && y > 1.86 ? .45 : 1);
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('haar', new T.BufferAttribute(haar, 1));
    if (fell) g.setAttribute('schicht', new T.InstancedBufferAttribute(new Float32Array(LAGEN).map((_, k) => (k + 1) / LAGEN), 1));
    /* Oberfläche abtasten, damit Nase, Zähne und Brauen genau aufsitzen */
    g.vorn = (x, y) => { let b = 1e9, z = 0; for (let k = 0; k < n; k++) { if (pos[k * 3 + 2] < .05 || Z[k * 4 + 1] > 60 || nor[k * 3 + 2] < .05) continue; const d = (pos[k * 3] - x) ** 2 + (pos[k * 3 + 1] - y) ** 2 - pos[k * 3 + 2] * .0008; if (d < b) { b = d; z = pos[k * 3 + 2]; } } return z; };
    /* weich gemittelte Oberfläche für den Mund */
    g.haut = (x, y) => { let s = 0, w = 0; for (let k = 0; k < n; k++) { if (pos[k * 3 + 2] < .1 || nor[k * 3 + 2] < .02) continue; const d = (pos[k * 3] - x) ** 2 + (pos[k * 3 + 1] - y) ** 2; if (d > .03) continue; const e = Math.exp(-d / .0014); s += e * pos[k * 3 + 2]; w += e; } return w > 1e-6 ? s / w : g.vorn(x, y); };
    g.hinten = y => { let b = 1e9, z = 0; for (let k = 0; k < n; k++) { if (pos[k * 3 + 2] > 0 || pos[k * 3 + 2] < -.75) continue; const d = pos[k * 3] ** 2 + (pos[k * 3 + 1] - y) ** 2; if (d < b) { b = d; z = pos[k * 3 + 2]; } } return z; };
    g.breit = y => { let m = 0; for (let k = 0; k < n; k++) if (Math.abs(pos[k * 3 + 1] - y) < .04 && Math.abs(pos[k * 3 + 2]) < .15) m = Math.max(m, Math.abs(pos[k * 3])); return m; };
    if (!fell) {
      const NY = 48, NA = 48, K = g.karte = { NY, NA, y0: -.12, h: .06, R: new Float32Array(NY * NA) };
      const punkt = (x, y, z) => { if (z < -.68) return; const j = Math.round((y - K.y0) / K.h); if (j < 0 || j >= NY) return; const a = Math.round((Math.atan2(x, z) / 6.28319 + .5) * NA) % NA, q = j * NA + a, d = Math.hypot(x, z); if (d > K.R[q]) K.R[q] = d; };
      for (let k = 0; k < n; k++) punkt(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]);
      for (const [x, y, z, e] of A.augen) for (let u = 0; u < 16; u++) for (let v = 0; v <= 8; v++) { const a = u * .3927, b = v * .3927; punkt(x + e * Math.sin(b) * Math.cos(a), y + e * Math.cos(b), z + .05 + e * Math.sin(b) * Math.sin(a)); }
      if (A.name === 'zottel') for (const q of [-1, 1]) for (let u = 0; u < 12; u++) { const t = u / 11; punkt(q * (.36 + .4 * t), 1.68 + .2 * t, 0); punkt(q * (.36 + .4 * t), 1.68 + .2 * t, .1); }
      for (let runde = 0; runde < 3; runde++) { const c2 = K.R.slice(); for (let j = 0; j < NY; j++) for (let a = 0; a < NA; a++) if (!c2[j * NA + a]) K.R[j * NA + a] = Math.max(c2[j * NA + (a + 1) % NA], c2[j * NA + (a + NA - 1) % NA], j ? c2[(j - 1) * NA + a] * .98 : 0); }
    }
    g.fest = true; koerper.set(key, g); return g;
  }
  /* Biegsamer Rumpf: Becken bleibt stehen, nach oben hin dreht, neigt und beugt sich der Körper immer stärker.
     Dieselbe Formel rechnet einmal im Shader (Haut, Fell, Mund) und einmal hier (Augen, Schultern, Hände). */
  const DREH = .55, BIEG = `uniform vec3 uBieg;uniform vec2 uOhr;uniform float uBauch;
    mat3 bM(float y){vec3 a=uBieg*smoothstep(.3,1.15,y);vec3 c=cos(a),s=sin(a);
      return mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x)*mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y);}
    vec3 bP(vec3 p,float y){float b=exp(-(y-.52)*(y-.52)/.09);p.xz*=1.+uBauch*b;p.y-=uBauch*b*.1;float o=smoothstep(1.86,2.75,y);p.x+=uOhr.x*o*o*1.1+uOhr.x*o*.25;p.z+=uOhr.y*o*o*1.1+uOhr.y*o*.25;p.y-=(abs(uOhr.x)+abs(uOhr.y))*o*o*.35;return bM(y)*(p-vec3(0.,.55,0.))+vec3(0.,.55,0.);}\n`;
  const biegsam = (m, u) => {
    const alt = m.onBeforeCompile, key = m.customProgramCacheKey?.() || ''; m.onBeforeCompile = (q, R2) => { alt?.call(m, q, R2); Object.assign(q.uniforms, u); q.vertexShader = BIEG + q.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal=bM(position.y)*objectNormal;').replace('#include <project_vertex>', 'transformed=bP(transformed,position.y);\n#include <project_vertex>'); };
    m.customProgramCacheKey = () => 'bieg' + (alt ? key : ''); return m;
  };
  /* Feder mit Masse: schwingt nach, statt einfach stehen zu bleiben */
  const feder = (o, v, k, ziel, w, z, dt) => { let n = Math.max(1, Math.ceil(dt * 90)), h = dt / n; while (n--) { v[k] = ((v[k] || 0) + (ziel - o[k]) * w * w * h) / (1 + 2 * z * w * h + w * w * h * h); o[k] += v[k] * h; } };
  /* Fell aus vielen dünnen Schichten; jede zeigt nur die Haarspitzen, die so weit reichen */
  const zeitU = { value: 0 };
  function fell(geo, farbe, dicht, lang, gesicht, lagen = LAGEN) {
    const m = new T.MeshStandardMaterial({ color: '#fff', vertexColors: gesicht, roughness: .85 }); if (farbe) m.color = farbe; m.alphaToCoverage = true;
    m.userData.sk = { value: 1 }; m.onBeforeCompile = s => {
      s.uniforms.uZeit = zeitU; s.uniforms.uSk = m.userData.sk; s.uniforms.uDicht = { value: dicht }; s.uniforms.uLang = { value: lang };
      s.vertexShader = 'attribute float schicht,haar;varying float vS,vH;varying vec3 vRest;uniform float uZeit,uLang,uSk;\n' + s.vertexShader.replace('#include <morphtarget_vertex>', `#include <morphtarget_vertex>
        vS=min(1.,schicht*uSk);vH=haar;vRest=position;float l=uLang*vS*(.35+.65*haar);transformed+=normal*l;transformed.y-=l*vS*.55;transformed.x+=sin(uZeit*2.1+position.y*3.)*l*vS*.14;`);
      s.fragmentShader = `varying float vS,vH;varying vec3 vRest;uniform float uDicht;
        float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        {float zl=vRest.y*uDicht+atan(vRest.x,vRest.z)*1.3;float ru=floor(zl);float n=max(5.,floor(6.2831*length(vRest.xz)*uDicht));float a=(atan(vRest.x,vRest.z)/6.2831+.5)*n+hs(vec2(ru,3.))*7.;
        vec2 id=vec2(floor(a),ru);float h=hs(id+.5),h2=hs(id+9.7);vec2 q=vec2(fract(a),fract(zl))-.5-(vec2(h,h2)-.5)*.35;float len=.5+.5*h;
        len*=smoothstep(.12,.75,vH);if(vH<.1)discard;
        float dk=.54*(1.-vS/max(len,.01)*.82);float ka=(vS>len)?0.:1.-smoothstep(dk*.72,dk+.03,length(q));if(ka<.06)discard;diffuseColor.a=ka;diffuseColor.rgb*=mix(.62,1.45,vS)*(.84+.32*h2);}`);
    };
    m.customProgramCacheKey = () => 'fell' + gesicht;
    const o = new T.InstancedMesh(geo, m, lagen), e = new T.Matrix4(); for (let i = 0; i < lagen; i++) o.setMatrixAt(i, e); o.receiveShadow = true; o.frustumCulled = false; o.fell = n => { n = Math.min(n, lagen); o.count = n; m.userData.sk.value = lagen / n; }; if (W.sparsam) o.fell(6); return o;
  }
  const armGeo = new T.SphereGeometry(1, 18, 14); armGeo.setAttribute('haar', new T.BufferAttribute(new Float32Array(armGeo.attributes.position.count).fill(1), 1)); armGeo.setAttribute('schicht', new T.InstancedBufferAttribute(new Float32Array(10).map((_, q) => (q + 1) / 10), 1)); armGeo.fest = true;
  const augenM = new Map();
  function augenHaut(i) {
    if (augenM.has(i)) return augenM.get(i);
    const t = malen(1024, 512, (x, w, h) => {
      x.fillStyle = '#fffdf8'; x.fillRect(0, 0, w, h); const cx = w * .25, cy = h * .5, R1 = 158, c = new T.Color(IRIS[i]).lerp(new T.Color('#5a3a28'), .25), st = '#' + c.getHexString();
      x.fillStyle = '#24160f'; x.beginPath(); x.arc(cx, cy, R1, 0, 7); x.fill();
      let g = x.createRadialGradient(cx, cy + R1 * .75, 10, cx, cy + R1 * .55, R1 * 1.05); g.addColorStop(0, st); g.addColorStop(.55, st + 'aa'); g.addColorStop(1, st + '00'); x.save(); x.beginPath(); x.arc(cx, cy, R1 * .9, 0, 7); x.clip(); x.fillStyle = g; x.fillRect(0, 0, w, h); x.restore();
      x.fillStyle = '#120b08'; x.beginPath(); x.arc(cx, cy, R1 * .6, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + 52, cy - 58, 42, 0, 7); x.fill(); x.beginPath(); x.arc(cx - 56, cy + 58, 19, 0, 7); x.fill();
    });
    const m = new T.MeshPhysicalMaterial({ map: t, roughness: .4, clearcoat: .5, clearcoatRoughness: .15 }); m.fest = true; augenM.set(i, m); return m;
  }
  const halb = new T.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); halb.fest = true;
  const HUETE = {
    koch: () => { const g = new T.Group(); g.add(netz(G.zyl, M.stoffW, 0, .18, 0, [.5, .4, .5])); for (let i = 0; i < 6; i++) g.add(netz(G.kugel, M.stoffW, Math.cos(i * 1.047) * .34, .52, Math.sin(i * 1.047) * .34, .3)); g.add(netz(G.kugel, M.stoffW, 0, .68, 0, .36)); return g; },
    party: () => { const g = new T.Group(); g.add(netz(G.kegel, mat('#4ccbe6'), 0, .45, 0, [.42, .95, .42])); for (let i = 0; i < 3; i++) g.add(netz(G.ring, M.gelb, 0, .15 + i * .24, 0, [.38 - i * .1, .38 - i * .1, .38]).rotateX(Math.PI / 2)); g.add(netz(G.klein, M.rot, 0, .95, 0, .13)); return g; },
    krone: () => { const g = new T.Group(), m = mat('#ffc92e', { metalness: .7, roughness: .22 }); g.add(netz(G.zyl, m, 0, .12, 0, [.5, .24, .5])); for (let i = 0; i < 7; i++) { const a = i * .8976; g.add(netz(G.kegel, m, Math.cos(a) * .42, .4, Math.sin(a) * .42, [.13, .4, .13])); g.add(netz(G.klein, i % 2 ? M.rot : W.M.schleim, Math.cos(a) * .42, .62, Math.sin(a) * .42, .07)); } return g; },
    propeller: () => { const g = new T.Group(); g.add(netz(halb, M.rot, 0, 0, 0, [.52, .4, .52])); g.add(netz(G.zyl, M.gelb, 0, .5, 0, [.04, .3, .04])); const p = new T.Group(); p.position.y = .66; p.add(netz(G.kugel, mat('#5d9bff'), .32, 0, 0, [.32, .04, .1]), netz(G.kugel, M.gelb, -.32, 0, 0, [.32, .04, .1])); g.add(p); g.dreh = p; return g; },
    zylinder: () => { const g = new T.Group(); g.add(netz(G.zyl, M.pupille, 0, .04, 0, [.72, .06, .72]), netz(G.zyl, M.pupille, 0, .4, 0, [.46, .72, .46]), netz(G.zyl, M.rot, 0, .15, 0, [.47, .16, .47])); return g; }
  };
  W.HUTFOLGE = [null, 'party', 'propeller', 'zylinder', 'krone'];

  /* ---------- Gliedmaßen ---------- */
  const O = V(0, 1, 0);
  const faerben = (g, c) => { c = new T.Color(c); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
  const teil = (g, c, p = [0, 0, 0], q = [1, 1, 1], d = [0, 0, 0]) => { g = g.clone(); g.fest = false; g.deleteAttribute('schicht'); g.scale(...q); g.rotateX(d[0]); g.rotateY(d[1]); g.rotateZ(d[2]); g.translate(...p); return faerben(g, c); };
  const bund = l => { const g = T.mergeGeometries(l.map(q => q.index ? q.toNonIndexed() : q)); g.fest = true; return g; };
  const kap = new T.CapsuleGeometry(.5, 1, 5, 12); kap.fest = true;
  /* Knochen: Länge 1 entlang y, oben und unten rund */
  const knochen = (a, b) => { const g = new T.LatheGeometry([[.0001, -a], [a * .7, -a * .7], [a, 0], [(a + b) / 2, .5], [b, 1], [b * .7, 1 + b * .7], [.0001, 1 + b]].map(q => new T.Vector2(...q)), 16); g.fest = true; return g; };
  const KN = { oberarm: knochen(.12, .1), unterarm: knochen(.1, .085), schenkel: knochen(.15, .12), wade: knochen(.12, .1) };
  const HAND = bund([teil(G.kugel, '#fff', [0, .1, 0], [.15, .15, .1]), ...[-.085, 0, .085].map((x, q) => teil(kap, '#fff', [x * 1.25, .27, 0], [.075, .1, .075], [0, 0, -x * 2.4])), teil(kap, '#fff', [.14, .1, .03], [.07, .075, .07], [0, 0, -1.05])]);
  const ZEHEN = bund([teil(G.kugel, '#fff', [0, .02, .07], [.17, .12, .25]), ...[-.1, 0, .1].map(x => teil(G.kugel, '#fff', [x, -.01, .27 - Math.abs(x) * .4], [.075, .075, .095])), ...[-.1, 0, .1].map(x => teil(G.kegel, '#f6e8c8', [x, .0, .37 - Math.abs(x) * .4], [.035, .09, .035], [1.6, 0, 0]))]);
  const turnschuh = c => bund([teil(G.kugel, c, [0, .05, .09], [.17, .15, .28]), teil(G.zyl, c, [0, .13, -.04], [.13, .16, .14]), teil(G.kugel, '#f7f4ea', [0, -.075, .09], [.185, .055, .3]), teil(G.kugel, '#f7f4ea', [0, .0, .27], [.14, .1, .12]), ...[0, 1, 2].map(q => teil(kap, '#f7f4ea', [0, .19 - q * .035, .1 + q * .065], [.035, .12, .03], [0, 0, 1.57]))]);
  const stiefel = c => bund([teil(G.kugel, c, [0, .02, .1], [.16, .14, .27]), teil(G.zyl, c, [0, .2, -.03], [.165, .34, .175]), teil(G.ring, '#fff4d0', [0, .37, -.03], [.16, .165, .2], [Math.PI / 2, 0, 0]), teil(G.kugel, '#3a3028', [0, -.08, .09], [.175, .05, .285])]);
  const FUESSE = [ZEHEN]; const fussForm = i => { if (FUESSE.length === 1) FUESSE.push(turnschuh('#d8402c'), stiefel('#f0b81e'), turnschuh('#3a7fd0'), stiefel('#4a9a4a')); return FUESSE[[1, 0, 2, 3, 0, 1, 4, 3, 0, 2, 1, 0][i]]; };
  const socken = [['#f4efe2', '#d8402c'], ['#f7d24a', '#3a5fb0'], ['#f4efe2', '#3f8a4a'], ['#e88aa8', '#7a3a9a']], sockM = [];
  const socke = i => sockM[i] || (sockM[i] = Object.assign(new T.MeshStandardMaterial({ roughness: .95, map: malen(16, 128, (x, w, h) => { x.fillStyle = socken[i][0]; x.fillRect(0, 0, w, h); x.fillStyle = socken[i][1]; for (let q = 0; q < 5; q++) x.fillRect(0, q * 25.6, w, 12.8); }), normalMap: tex('stoffn', 1, 1, false) }), { fest: true }));
  const strecke = (m, a, b) => { const d = b.clone().sub(a), l = d.length() || .001; m.position.copy(a); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(O, d.divideScalar(l)); };
  /* Zwei Knochen vom Ansatz a zum Ziel c; knick zeigt, wohin Knie oder Ellbogen ausweicht */
  const gelenk = (o, u, e, a, c, l1, l2, knick) => { const d = c.clone().sub(a); let l = d.length(); const max = l1 + l2 - .002; if (l > max) { c = a.clone().addScaledVector(d, max / l); l = max; } d.normalize(); const x = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = knick.clone().addScaledVector(d, -knick.dot(d)); p.normalize(); const k = a.clone().addScaledVector(d, x).addScaledVector(p, h); strecke(o, a, k); strecke(u, k, c); if (e) { e.position.copy(c); e.quaternion.copy(u.quaternion); } return c; };

  /* Ellbogen zu einem Schwenkwinkel um die Linie Schulter-Hand */
  const ELL = V(), ED = V(), EP = V(), EQ = V();
  const ellbogen = (a, c, l1, l2, knick, w) => { ED.subVectors(c, a); const l = Math.max(.05, ED.length()); ED.divideScalar(l); const x = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); EP.copy(knick).addScaledVector(ED, -knick.dot(ED)).normalize(); EQ.crossVectors(ED, EP); return ELL.copy(a).addScaledVector(ED, x).addScaledVector(EP, h * Math.cos(w)).addScaledVector(EQ, h * Math.sin(w)); };

  /* ---------- Mimik ----------
     auf: Mund auf, br: Mundbreite, ku: Mundwinkel, bh: Brauen hoch, bw: Brauen schräg (+ = böse), lo/lu: Lider oben/unten, zu: Zunge raus, au: Augengröße, sc: schielen */
  const MIMIK = {
    normal: { auf: .03, br: .37, ku: .09, bh: 0, bw: 0, lo: 0, lu: .1, zu: 0, au: 1, sc: 0 }, lachen: { auf: .78, br: .42, ku: .13, bh: .07, bw: -.1, lo: 0, lu: .34, zu: 0, au: 1, sc: 0 }, grinsen: { auf: .24, br: .44, ku: .19, bh: .04, bw: -.05, lo: 0, lu: .2, zu: 0, au: 1, sc: 0 },
    staunen: { auf: .72, br: .23, ku: 0, bh: .16, bw: -.15, lo: -.2, lu: 0, zu: 0, au: 1.08, sc: 0 }, wut: { auf: .2, br: .36, ku: -.12, bh: -.06, bw: .42, lo: .32, lu: .25, zu: 0, au: .98, sc: 0 }, pressen: { auf: 0, br: .28, ku: -.1, bh: -.08, bw: .32, lo: 1.1, lu: .8, zu: 0, au: .95, sc: 0 },
    doof: { auf: .42, br: .36, ku: .08, bh: .1, bw: -.25, lo: .4, lu: 0, zu: 1, au: 1, sc: .5 }, baeh: { auf: .55, br: .37, ku: -.02, bh: .02, bw: .25, lo: .35, lu: .6, zu: 1, au: 1, sc: 0 }, muede: { auf: .05, br: .34, ku: -.02, bh: .04, bw: -.25, lo: 1.1, lu: .2, zu: 0, au: 1, sc: 0 }, traurig: { auf: .03, br: .32, ku: -.13, bh: .07, bw: -.4, lo: .35, lu: .1, zu: 0, au: 1.03, sc: 0 }
  };
  /* ---------- Bewegungen ----------
     p: Pose, t: Sekunden seit Beginn, a: Anteil 0..1. Hände in Körperkoordinaten, Füße am Boden. */
  const takt = () => W.zeit * (W.bpm || 124) / 60 * Math.PI;
  const S1 = Math.sin, C1 = Math.cos, plus = q => Math.max(0, q);
  const AKT = {
    umsehen: (p, t, a) => { const q = a < .4 ? -1 : a < .8 ? 1 : 0; p.ry = q * .28; p.blick = q * 1.3; p.rx = .16 * Math.abs(q); p.bz = q * .1; p.x = q * .08; p.mi = 'normal'; }, kratz: (p, t) => { p.h[1].set(.5, 1.95 + S1(t * 26) * .05, .35 + C1(t * 26) * .05); p.rz = -.12; p.mi = 'doof'; }, bauch: (p, t) => { p.h[0].set(-.3 + C1(t * 5) * .14, .5 + S1(t * 5) * .12, 1.05); p.h[1].set(.3 + C1(t * 5) * .14, .5 + S1(t * 5) * .12, 1.05); p.mi = 'grinsen'; p.sx = 1.05; },
    tippel: (p, t) => { p.f[1].y = plus(S1(t * 15)) * .1; p.fp[1] = -plus(S1(t * 15)) * .35; p.h[0].set(-.95, .62, .35); p.h[1].set(.95, .62, .35); p.mi = 'wut'; p.rz = .05; }, gaehn: (p, t, a) => { const g = S1(a * Math.PI); p.rx = -.22 * g; p.auf = .1 + g * .95; p.mi = 'muede'; p.h[1].lerp(V(.3, 1.02, 1.12), g); p.h[0].lerp(V(-1.25, 1.9, 0), g); },
    po: (p, t, a) => { const q = a < .15 ? a / .15 : a > .85 ? (1 - a) / .15 : 1; p.ry = Math.PI * q; if (q === 1) { p.x = S1(t * 16) * .13; p.rz = S1(t * 16) * .16; p.y = -.08; p.rx = .25; } p.h[0].set(-.9, 1.2, .2); p.h[1].set(.9, 1.2, .2); p.mi = 'lachen'; }, hampel: (p, t) => { const q = (1 - C1(t * 9)) / 2; p.hoch = plus(S1(t * 9)) * .22; p.f[0].x = -.3 - q * .22; p.f[1].x = .3 + q * .22; p.h[0].set(-1 + q * .5, .55 + q * 1.75, .1); p.h[1].set(1 - q * .5, .55 + q * 1.75, .1); p.mi = 'lachen'; },
    kopfstand: (p, t, a) => { const q = Math.min(1, a / .2, (1 - a) / .2), u = q * q * (3 - 2 * q); p.kipp = Math.PI * u; p.hoch = 2.62 * u; p.f[0].set(-.36 + S1(t * 8) * .1 * u, .12 * u, S1(t * 8) * .3 * u); p.f[1].set(.36 - S1(t * 8) * .1 * u, .12 * u, -S1(t * 8) * .3 * u); p.h[0].set(-.75, 2.02 * u + .5 * (1 - u), .2); p.h[1].set(.75, 2.02 * u + .5 * (1 - u), .2); p.mi = 'staunen'; },
    zunge: (p, t) => { p.mi = 'baeh'; p.h[0].set(-.72, 1.62, .1 + S1(t * 14) * .12); p.h[1].set(.72, 1.62, .1 - S1(t * 14) * .12); p.rz = S1(t * 7) * .12; }, pirouette: (p, t, a) => { p.ry = W.sanft(plus(a - .12) / .88) * Math.PI * 4 - S1(Math.min(1, a / .14) * Math.PI) * .5; p.y = a < .12 ? -.12 : 0; p.f[1].set(.22, .42, .15); p.h[0].set(-.35, 2.15, .1); p.h[1].set(.35, 2.15, .1); p.f[0].x = -.06; p.x = -.06; p.sy = 1.06; p.mi = 'grinsen'; },
    stolper: (p, t, a) => { const q = a < .22 ? (a / .22) ** 2 : a < .62 ? 1 : 1 - (a - .62) / .38; p.rx = 1.42 * q; p.y = -.3 * q; p.z = .5 * q; p.h[0].set(-.9, 1.6, .5); p.h[1].set(.9, 1.6, .5); p.f[0].z = -.2 * q; p.f[1].z = -.3 * q; p.f[1].y = .25 * q; p.mi = a < .22 ? 'staunen' : a < .62 ? 'pressen' : 'doof'; },
    schreck: (p, t, a) => { p.hoch = plus(S1(Math.min(1, a * 4) * Math.PI)) * .55; p.h[0].set(-.42, .82, 1.02); p.h[1].set(.42, .82, 1.02); p.x = S1(t * 45) * .025; p.mi = 'staunen'; }, winken: (p, t) => { p.h[1].set(1.0 + S1(t * 11) * .2, 1.98, .3); p.rz = .08; p.mi = 'lachen'; },
    floss: (p, t) => { const q = S1(takt()); p.x = q * .2; p.rz = q * .14; p.bz = -q * .26; p.y = -.04; p.blick = -q * .35; p.h[0].set(-.72 - q * .38, .42, q * .85); p.h[1].set(.72 - q * .38, .42, q * .85); p.mi = 'grinsen'; }, disko: (p, t) => { const q = S1(takt() / 2) > 0 ? 1 : -1; p.x = q * .17; p.rz = q * .16; p.bz = -q * .2; p.blick = q * .7; p.h[1].set(q > 0 ? 1.05 : .15, q > 0 ? 2.1 : .5, q > 0 ? .5 : 1.0); p.h[0].set(-.95, .6, .3); p.f[q > 0 ? 0 : 1].y = plus(S1(takt())) * .1; p.y = -Math.abs(S1(takt())) * .06; p.mi = 'grinsen'; },
    cancan: (p, t) => { const q = S1(takt() / 2), b = q > 0 ? 0 : 1; p.f[b].set((b ? 1 : -1) * .34, Math.abs(q) * .42, Math.abs(q) * .85); p.fp[b] = -Math.abs(q) * .8; p.h[0].set(-.95, .62, .3); p.h[1].set(.95, .62, .3); p.y = Math.abs(q) * .04; p.mi = 'lachen'; }, welle: (p, t) => { const q = takt() / 2; p.sy = 1 + S1(q * 2) * .1; p.sx = 1 - S1(q * 2) * .07; p.h[0].set(-1.05, 1.15 + S1(q) * .7, .2); p.h[1].set(1.05, 1.15 + S1(q + 2) * .7, .2); p.x = S1(q) * .12; p.rz = -S1(q) * .12; p.bz = S1(q + .9) * .3; p.mi = 'lachen'; }, huehner: (p, t) => { const q = S1(takt()); p.h[0].set(-.75, .95 + q * .18, .35); p.h[1].set(.75, .95 + q * .18, .35); p.rx = .15 + q * .12; p.y = -.12 + q * .05; p.f[q > 0 ? 0 : 1].y = .1; p.mi = 'doof'; },
    laufen: (p, t, a, g) => { const q = g.strecke ? 2 * Math.PI * g.strecke * W.sanft(a) / 1.15 : t * 9; [0, 1].forEach(b => { const w = q + b * Math.PI; p.f[b].x *= .7; p.f[b].z = .06 + S1(w) * .3; p.f[b].y = plus(C1(w)) * .19; p.fp[b] = C1(w) > 0 ? .45 * S1(w - .6) * -1 : S1(w) > .5 ? -.35 * (S1(w) - .5) : .5 * plus(-S1(w) - .4); p.h[b].set((b ? 1 : -1) * .82, .52 + plus(-S1(w)) * .28, .18 - S1(w) * .5); }); p.x = -C1(q) * .05; p.y = -.035 + Math.abs(S1(q)) * .0 - Math.abs(S1(q)) * .05; p.rz = C1(q) * .1; p.bz = -C1(q) * .13; p.blick = -S1(q) * .28; p.rx = .1; p.mi = 'grinsen'; },
    jubel: (p, t, a) => { const h = Math.abs(S1(a * Math.PI * 3)); p.hoch = h * .75; p.sy = .88 + h * .2; p.sx = 1.1 - h * .14; p.ry = W.sanft(Math.min(1, plus(a - .33) * 3)) * Math.PI * 2; p.h[0].set(-.8, 2.05, .2); p.h[1].set(.8, 2.05, .2); if (h > .3) { p.f[0].set(-.42, .12, -.1); p.f[1].set(.42, .12, .1); } p.mi = 'lachen'; }, ruelps: (p, t, a) => { if (a < .35) { const q = a / .35; p.sx = 1 + q * .24; p.sy = 1 - q * .06; p.mi = 'pressen'; p.h[0].set(-.4, .5, 1.1); p.h[1].set(.4, .5, 1.1); } else { const q = (a - .35) / .65; p.sx = 1 - S1(q * 30) * (1 - q) * .1; p.sy = 1 + S1(q * 30) * (1 - q) * .1; p.rx = -.16 * (1 - q); p.auf = 1 * (1 - q * .6); p.mi = q > .75 ? 'grinsen' : 'staunen'; } },
    lila: (p, t, a) => { p.rz = S1(t * 26) * .16 * (1 - a); p.mi = 'doof'; p.h[0].set(-.65, 1.75, .3); p.h[1].set(.65, 1.75, .3); }, pups: (p, t, a) => { if (a < .32) { const q = a / .32; p.sy = 1 - q * .24; p.sx = 1 + q * .16; p.y = -.22 * q; p.x = S1(t * 50) * .02 * q; p.mi = 'pressen'; p.h[0].set(-.6, .55, .8); p.h[1].set(.6, .55, .8); } else { const q = (a - .32) / .68; p.hoch = S1(Math.min(1, q * 1.15) * Math.PI) * 2.3; p.rx = q < .87 ? q / .87 * Math.PI * 2 : 0; p.mi = q > .85 ? 'doof' : 'staunen'; p.h[0].set(-1.1, 1.8 + S1(t * 30) * .2, 0); p.h[1].set(1.1, 1.8 - S1(t * 30) * .2, 0); p.f[0].set(-.35, .05, S1(t * 24) * .3); p.f[1].set(.35, .05, -S1(t * 24) * .3); if (q > .85) p.sy = .84; } },
    schlag: (p, t, a) => { p.rx = -.35 * S1(a * Math.PI); p.h[0].set(-.9, 1.5, .4); p.h[1].set(.9, 1.5, .4); p.mi = a < .5 ? 'staunen' : 'lachen'; }, wurf: (p, t, a) => { const q = a < .45 ? -a / .45 : (a - .45) / .55; p.h[1].set(.75, 1.7 + (1 - Math.abs(q)) * .3, q * 1.1); p.ry = -q * .25; p.mi = 'grinsen'; }, bitte: (p, t) => { p.h[0].set(-.5, .95 + S1(t * 6) * .06, 1.2); p.h[1].set(.5, .95 + S1(t * 6) * .06, 1.2); p.mi = 'traurig'; p.rx = .1; }
  };
  Object.assign(AKT, {
    /* Guckguck: Augen zuhalten, dann Überraschung */
    guckguck: (p, t, a) => { if (a < .6) { p.h[0].set(-.24, 1.5, .78); p.h[1].set(.24, 1.5, .78); p.rx = .22; p.y = -.1; p.bz = S1(t * 5) * .08; p.mi = 'grinsen'; } else { const q = S1(Math.min(1, (a - .6) / .18) * Math.PI); p.hoch = plus(q) * .2; p.h[0].set(-1.05, 1.75, .45); p.h[1].set(1.05, 1.75, .45); p.rx = -.12; p.mi = 'lachen'; } },
    /* neugierig nach vorn beugen und den Kopf schief legen */
    neugier: (p, t, a) => { const q = Math.min(1, a / .2, (1 - a) / .2), u = q * q * (3 - 2 * q); p.rx = .42 * u; p.y = -.07 * u; p.z = .08 * u; p.bz = (S1(t * 2.2) > 0 ? .3 : -.3) * u; p.h[0].set(-.6, .5, .35 - u * .7); p.h[1].set(.6, .5, .35 - u * .7); p.mi = 'staunen'; p.auf = .12; },
    /* Anlauf holen und kleine Hopser */
    hopser: (p, t, a) => { const n = (a * 3) % 1, h = n < .3 ? 0 : S1((n - .3) / .7 * Math.PI); p.hoch = h * .34; p.y = n < .3 ? -.16 * S1(n / .3 * Math.PI) : 0; p.h[0].set(-.95, .5 + h * .9, n < .3 ? -.25 : .25); p.h[1].set(.95, .5 + h * .9, n < .3 ? -.25 : .25); p.rx = n < .3 ? .2 : -.05; p.bz = (Math.floor(a * 3) % 2 ? 1 : -1) * .1; p.mi = 'lachen'; },
    /* strecken und recken */
    strecken: (p, t, a) => { const q = S1(a * Math.PI); p.sy = 1 + q * .07; p.sx = 1 - q * .03; p.h[0].set(-.55 - q * .2, .5 + q * 1.75, .1); p.h[1].set(.55 + q * .2, .5 + q * 1.75, .1); p.rx = -.2 * q; p.bz = S1(a * Math.PI * 2) * .28; p.mi = 'muede'; p.auf = q * .4; }
  });
  const DAUER = { guckguck: 2.6, neugier: 2.8, hopser: 2.1, strecken: 2.6,  umsehen: 3, kratz: 1.8, bauch: 2.2, tippel: 2, gaehn: 2.4, po: 2.4, hampel: 2.8, kopfstand: 3.4, zunge: 1.8, pirouette: 1.9, stolper: 2.4, schreck: 1.2, winken: 1.8, jubel: 1.3, ruelps: 1.2, lila: 1.4, pups: 1.7, floss: 4, disko: 4, cancan: 4, welle: 4, huehner: 4, schlag: .6, wurf: .55, bitte: 2 };
  W.TAENZE = ['floss', 'disko', 'cancan', 'welle', 'huehner', 'hampel']; W.QUATSCH = ['umsehen', 'kratz', 'bauch', 'tippel', 'gaehn', 'po', 'hampel', 'guckguck', 'neugier', 'hopser', 'strecken', 'zunge', 'pirouette', 'winken', 'umsehen', 'neugier'];

  const wulst = (pt, seg = 48, n = 30) => new T.LatheGeometry(new T.SplineCurve(pt.map(a => new T.Vector2(...a))).getPoints(n), seg);
  const BEIN = .5, MASS = .96;
  /* Mund: eine weiche Fläche auf der Schnauze. Form, Zunge und Zähnchen rechnet der Shader, mit etwas Tiefe je nach Blickwinkel.
     Zähne: 0 keine, 1 ein weiches Band, 2 zwei Hasenzähne, 3 ein Zähnchen, 4 zwei kleine Eckzähnchen */
  const ZAEHNE = [3, 3, 0, 2, 1, 1], mundG = new Map();
  const mundNetz = art => {
    if (mundG.has(art)) return mundG.get(art); const A = KOERPER[art], geo = leib(ART.indexOf(art)), [my, mw] = A.mund, B = mw * 1.75, O1 = mw * .8, U1 = mw * 1.75, g = new T.PlaneGeometry(1, 1, 26, 26), a = g.attributes.position;
    for (let k = 0; k < a.count; k++) { const x = a.getX(k) * 2 * B, y = my + (a.getY(k) > 0 ? a.getY(k) * 2 * O1 : a.getY(k) * 2 * U1); a.setXYZ(k, x, y, geo.haut(x, y) + .014); }
    g.computeVertexNormals(); g.fest = true; mundG.set(art, g); return g;
  };
  const mundStoff = art => {
    const u = { mA: { value: 0 }, mW: { value: .25 }, mK: { value: .1 }, mZ: { value: ZAEHNE[art] }, mY: { value: KOERPER[art].mund[0] }, mB: { value: KOERPER[art].mund[1] } };
    const m = new T.MeshPhysicalMaterial({ color: '#fff', roughness: .5, transparent: true, depthWrite: false }); m.uM = u;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u); s.vertexShader = 'varying vec3 vMp,vMv;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMp=position;vMv=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;');
      s.fragmentShader = `varying vec3 vMp,vMv;uniform float mA,mW,mK,mZ,mY,mB;
        float mo(float x){float s=clamp(abs(x)/mW,0.,1.);return mK*mW*1.5*s*s;}
        float mr(float x){float s=clamp(abs(x)/mW,0.,1.);return sqrt(max(0.,1.-s*s));}
        float ka(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        {vec2 p=vec2(vMp.x,vMp.y-mY);vec3 v=normalize(vMv);vec2 pa=v.xy/max(.35,v.z);float W=mW,H=mB*1.32*mA;
        float r=mr(p.x),oben=mo(p.x)+.011*r+H*.1*r,unten=mo(p.x)-.011*r-H*pow(r,1.15);
        float d=max(max(p.y-oben,unten-p.y),abs(p.x)-W);float ru=length(vec2(max(0.,abs(p.x)-W),p.y-mo(p.x)))-.011;d=min(d,ru);
        float aa=max(fwidth(p.y),.0015);float form=1.-smoothstep(-aa,aa,d);
        float t=clamp((oben-p.y)/max(.02,H*1.1),0.,1.);vec3 c=mix(vec3(.16,.018,.05),vec3(.36,.05,.1),t);c=mix(vec3(.13,.02,.035),c,smoothstep(.02,.12,H));
        vec2 z=p-pa*.05;float tl=W*.66,th=max(.001,H*.5);vec2 zq=(z-vec2(0.,-H*.98))/vec2(tl,th);float zd=length(zq)-1.;
        float zu=1.-smoothstep(-.03,.03,zd);vec3 zc=mix(vec3(.93,.27,.36),vec3(1.,.46,.52),smoothstep(-1.,.2,zq.y));zc*=1.-.22*exp(-zq.x*zq.x*60.)*smoothstep(1.,.2,zq.y);c=mix(c,zc,zu*smoothstep(.03,.09,H));
        vec2 q=p-pa*.012;float zz=1.,k=min(1.,.0+H/.1),rand=mo(q.x)+H*.1*mr(q.x)+.02;
        if(mZ>3.5){float b=.034;zz=ka(vec2(abs(q.x)-W*.42,q.y-rand+.03),vec2(b,.055),.026);}
        else if(mZ>2.5)zz=ka(vec2(q.x-W*.3,q.y-rand+.03),vec2(.05,.065),.03);
        else if(mZ>1.5)zz=ka(vec2(abs(q.x)-.041,q.y-rand+.04),vec2(.038,.085),.026);
        else if(mZ>.5){float bh=min(.055,H*.3);zz=ka(vec2(q.x,q.y-rand+.02),vec2(W*.74,bh+.005),min(.045,bh));}
        float zf=1.-smoothstep(-aa,aa,zz);vec3 wz=mix(vec3(.9,.86,.78),vec3(1.,.985,.95),smoothstep(.0,-.03,zz));
        float hase=(mZ>1.5&&mZ<2.5)?1.:0.;float inn=hase>.5?step(q.y,rand-.012):form*smoothstep(.04,.1,H);c=mix(c,wz,zf*inn);float al=max(form,hase*zf*inn);
        float schat=.3*(1.-smoothstep(0.,.028,d));diffuseColor.rgb=mix(vec3(.2,.04,.05),c,al);diffuseColor.a=max(al,schat*(1.-al));if(diffuseColor.a<.01)discard;}`);
    };
    m.customProgramCacheKey = () => 'mund'; return m;
  };
  const zungeGeo = naht(verform(new T.SphereGeometry(1, 28, 20), v => { v.y -= Math.exp(-(v.x * v.x) / .035) * .28 * plus(v.y); v.x *= 1 - plus(v.z) * .12; })); zungeGeo.fest = true;
  const NASE = [[1.25, .105, .075, .07, '#4a2c2c'], [0], [0], [1.25, .07, .05, .05, '#e8708a'], [0], [1.19, .075, .055, .055, '#7a4a6a']];

  W.monster = (i, { hut, klein } = {}) => {
    i %= 12;
    const g = new T.Group(), innen = new T.Group(), k = new T.Group(); g.add(innen); innen.add(k); innen.scale.setScalar(MASS); k.position.y = BEIN;
    const art = ART[i], A = KOERPER[art], geo = leib(i), [my, mw, mz] = A.mund, c = new T.Color(FARBE[i]), glatt = GLATT.includes(i);
    const haut = glatt ? new T.MeshPhysicalMaterial({ vertexColors: true, roughness: art === 2 ? .3 : .46, clearcoat: art === 2 ? .8 : .4, clearcoatRoughness: .28, bumpMap: F.haut, bumpScale: .22 }) : mat('#fff', { vertexColors: true, roughness: .8 });
    const glied = glatt ? new T.MeshPhysicalMaterial({ color: c.clone().multiplyScalar(.8), roughness: .42, clearcoat: .5, clearcoatRoughness: .3, bumpMap: F.haut, bumpScale: .2 }) : real(c.clone().multiplyScalar(.9), { roughness: .8, bumpMap: F.haut, bumpScale: .5 });
    const gliedV = glied.clone(); gliedV.vertexColors = true; gliedV.map = null;
    const UB = { uBieg: { value: V() }, uOhr: { value: new T.Vector2() }, uBauch: { value: 0 } }; biegsam(haut, UB);
    /* alles, was am Kopf sitzt, hängt an diesem Gelenk */
    const gelenkK = new T.Group(), kopf = new T.Group(); gelenkK.position.y = DREH; gelenkK.rotation.order = 'ZXY'; kopf.position.y = -DREH; gelenkK.add(kopf); k.add(gelenkK);
    const leibN = netz(geo, haut); leibN.customDepthMaterial = biegsam(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), UB); k.add(leibN);
    const BE = new T.Euler(0, 0, 0, 'ZXY'), biege = v => { const q = SS(.3, 1.15, v.y), b = UB.uBieg.value; BE.set(b.x * q, b.y * q, b.z * q, 'ZXY'); v.y -= DREH; v.applyEuler(BE); v.y += DREH; return v; };
    if (!glatt) { const q = fell(leib(i, true), haut.color, art === 0 ? 17 : 20, art === 0 ? .15 : art === 3 ? .085 : .12, true); biegsam(q.material, UB); k.add(q); }
    const vorn = geo.vorn;
    /* Arme und Beine */
    const kn = (g2, m) => { const n = netz(g2, m); innen.add(n); return n; }, formF = fussForm(i), beschuht = formF !== ZEHEN, schuhM = beschuht ? (W.schuhM = W.schuhM || Object.assign(new T.MeshStandardMaterial({ vertexColors: true, roughness: .45, bumpMap: F.korn, bumpScale: .3 }), { fest: true })) : gliedV;
    const arme = [0, 1].map(b => { const o = { o: kn(KN.oberarm, glied), u: kn(KN.unterarm, glied), e: kn(HAND, gliedV) }; if (!glatt) [[o.o, .128, .66], [o.u, .108, .6]].forEach(([wo, d, l]) => { const q = fell(armGeo, c.clone(), 5.5, .55, false, 10); q.position.y = .5; q.scale.set(d, l, d); wo.add(q); }); if (!b) o.e.scale.x = -1; return o; });
    const beine = [0, 1].map(() => ({ o: glatt ? kn(KN.schenkel, glied) : (n => { const q = fell(armGeo, c.clone(), 5.5, .5, false, 10); q.position.y = .4; q.scale.set(.165, .72, .165); n.add(q); return n; })(kn(KN.schenkel, glied)), u: kn(KN.wade, beschuht ? socke(i % 4) : glied), e: kn(formF, schuhM) }));
    const pendel = [];
    /* Augen liegen in den Höhlen, die Lider klappen darüber */
    const aug = [], lidM = new T.MeshStandardMaterial({ color: c.clone().multiplyScalar(.95), roughness: .75 }), saumM = new T.MeshStandardMaterial({ color: c.clone().multiplyScalar(.3), roughness: .8 }); if (!KN.saum) { KN.saum = new T.TorusGeometry(1, .035, 8, 40).rotateX(Math.PI / 2); KN.saum.fest = true; }
    A.augen.forEach(([x, y, z, q]) => { const a = new T.Group(); a.position.set(x, y, z + .05); const p2 = netz(G.kugel, augenHaut(i), 0, 0, 0, q), l = netz(halb, lidM, 0, 0, 0, q * 1.055), u = netz(halb, lidM, 0, 0, 0, q * 1.045); p2.castShadow = false; l.add(netz(KN.saum, saumM)); a.add(p2, l, u); kopf.add(a); aug.push({ a, p: p2, l, u, r: q, x }); });
    /* buschige Brauen bei den Pelzigen */
    const brauen = []; if (!glatt) { const bm = real(c.clone().multiplyScalar(.4), { roughness: .95 }); (art === 5 ? [[0, 1.55, .225]] : A.augen.map(q => [q[0], q[1], q[3]])).forEach(([x, y, q]) => { if (!KN.braue) { KN.braue = naht(schlauch([[-.42, -.05, -.02], [-.15, .05, .02], [.15, .05, .02], [.42, -.05, -.02]], .085, t => .45 + .55 * Math.sin(t * Math.PI), 20)); KN.braue.fest = true; }; const n = netz(KN.braue, bm, x * 1.04, y + q * 1.36, 0, q * 1.25); n.position.z = vorn(x, y + q * 1.3) + .07; n.y0 = n.position.y; n.x0 = x; kopf.add(n); brauen.push(n); }); }
    /* Mund und herausgestreckte Zunge */
    const mundM = mundStoff(art), maul = netz(mundNetz(art), mundM); maul.castShadow = false; maul.renderOrder = 2; biegsam(mundM, UB); k.add(maul); const UM = mundM.uM, zz = geo.haut(0, my - mw * .3);
    const zunge = netz(zungeGeo, M.zunge, 0, my, zz, .01); zunge.castShadow = false; zunge.visible = false; kopf.add(zunge);
    /* Nase */
    const ns = NASE[art];
    if (ns[0]) { const [ny, nx, nh, nz, nf] = ns, z = vorn(0, ny) + nz * .35, nm = lack(nf || c.clone().lerp(new T.Color('#c8342c'), .5), { roughness: .22, bumpMap: F.haut, bumpScale: .5 }); kopf.add(netz(naht(verform(new T.SphereGeometry(1, 30, 22), v => { v.x *= 1 + plus(v.y) * .18; if (v.y < 0) v.y *= .85; })), nm, 0, ny, z, [nx, nh, nz])); }
    else { const [ny, nx] = art === 1 ? [1.17, .055] : art === 2 ? [1.42, .07] : [1.42, .12]; [-1, 1].forEach(q => kopf.add(netz(G.klein, M.pupille, q * nx, ny, vorn(q * nx, ny) - .005, [.028, .02, .022]))); }
    if (art === 3) [-1, 1].forEach(q => [0, 1, 2].forEach(n => kopf.add(netz(schlauch([[q * .2, 1.16 + n * .035, .66], [q * .48, 1.2 + n * .09, .68], [q * .74, 1.16 + n * .14, .6]], .006, t => 1 - t * .7, 8), M.creme))));
    /* Hörner, Fühler, Zacken */
    const oben = A.oben, horn = (pt, d) => kopf.add(netz(schlauch(pt, d, t => (1 - t * .93) * (1 + .07 * Math.sin(t * 46)), 40), M.creme));
    if (hut) { const h = HUETE[hut](); h.position.y = oben - .1; h.rotation.z = -.06; if (art === 2) h.position.set(0, 1.9, .02); if (art === 3) { h.scale.setScalar(.46); h.dreh?.scale.setScalar(.6); h.position.set(0, oben - .03, .05); h.rotation.z = 0; } kopf.add(h); g.hut = h; h.r0 = h.rotation.z; }
    else if (art === 0) [-1, 1].forEach(q => horn(i === 0 ? [[q * .36, 1.74, 0], [q * .52, 1.93, 0], [q * .55, 2.16, .06], [q * .46, 2.32, .1]] : [[q * .42, 1.68, -.02], [q * .72, 1.8, -.04], [q * .82, 2.0, .04], [q * .7, 2.12, .14]], .105));
    else if (art === 5) [-1, 1].forEach(q => { const f = new T.Group(); f.position.set(q * .16, 1.88, 0); f.add(netz(schlauch([[0, 0, 0], [q * .04, .24, .04], [q * .17, .42, .02]], .032, t => 1 - t * .3, 14), glied), netz(G.kugel, lack(IRIS[i], { emissive: IRIS[i], emissiveIntensity: .3 }), q * .19, .47, .02, .095)); kopf.add(f); pendel.push(f); });
    else if (art === 1) [[0, 2.0, .16], [.2, 1.95, .12], [-.2, 1.95, .12]].forEach(([x, y, l]) => horn([[x, y - .08, 0], [x * 1.2, y + l * .6, 0], [x * 1.25, y + l * 1.5, .02]], .06));
    if (art === 4) { const zg = []; for (let n = 0; n < 7; n++) { const y = 1.86 - n * .2, q = .16 - Math.abs(n - 2.5) * .012, z = netz(G.kegel, null, 0, y, geo.hinten(Math.min(1.8, y)) - .06, [q * .32, q * 1.9, q * .9]).rotateX(-.9 - n * .1); z.updateMatrix(); const e = G.kegel.clone(); e.fest = false; e.applyMatrix4(z.matrix); zg.push(e); } k.add(netz(T.mergeGeometries(zg), biegsam(lack(c.clone().multiplyScalar(.4), { roughness: .4 }), UB))); }
    if (klein) { g.traverse(o => { o.fell?.(6); }); innen.traverse(o => { if (o.isMesh) o.castShadow = false; }); leibN.castShadow = true; }

    Object.assign(g, { kopf, beine, mund: null, wink: false, kau: 0, k, farbe: FARBE[i], nr: i, ideen: W.QUATSCH, tanzt: false });
    g.mundPos = () => k.localToWorld(biege(V(0, my - .08, zz + .03))); g.kopfPos = () => k.localToWorld(biege(V(0, 2.1, 0)));
    /* Kollision: Punkt aus dem Figurenraum in den geraden Körper zurückrechnen und mit dem Umriss vergleichen */
    const KA = geo.karte, MI4 = new T.Matrix4(), PELZ = art === 0 ? .1 : glatt ? .015 : .07, DICKE = .105, TP = V(), ebenen = []; let schwenk = [0, 0];
    const gerade = p => { p.applyMatrix4(MI4); const b = UB.uBieg.value, y0 = p.y; for (let n = 0, sy = p.y; n < 2; n++) { const q = SS(.3, 1.15, sy); let x = p.x, y = y0 - DREH, z = p.z, c = Math.cos(b.z * q), d = Math.sin(b.z * q), u = x * c + y * d; y = -x * d + y * c; x = u; c = Math.cos(b.x * q); d = Math.sin(b.x * q); u = y * c + z * d; z = -y * d + z * c; y = u; c = Math.cos(b.y * q); d = Math.sin(b.y * q); u = x * c - z * d; z = x * d + z * c; x = u; if (n) return p.set(x, y + DREH, z); sy = y + DREH; } };
    const umriss = p => { const v = (p.y - KA.y0) / KA.h; if (v < 0 || v > KA.NY - 1.01) return 0; const w = ((Math.atan2(p.x, p.z) / 6.28319 + .5) * KA.NA + KA.NA) % KA.NA, j = v | 0, a = w | 0, f = v - j, e = w - a, R = KA.R, N = KA.NA, a2 = (a + 1) % N; return (R[j * N + a % N] * (1 - e) + R[j * N + a2] * e) * (1 - f) + (R[(j + 1) * N + a % N] * (1 - e) + R[(j + 1) * N + a2] * e) * f; };
    /* wie tief steckt der Punkt im Körper oder im Bereich eines Nachbarn (0 = frei) */
    const tief = (x, y, z, rand) => { let t = 0; for (const e of ebenen) t = Math.max(t, x * e.x + z * e.z - e.l); gerade(TP.set(x, y, z)); const R = umriss(TP); return R ? Math.max(t, R + rand - Math.hypot(TP.x, TP.z)) : t; };
    const HP = V();
    const armKosten = (a, e, c) => { let k = 0; for (const [p, q, t] of [[a, e, .6], [a, e, .85], [e, c, .05], [e, c, .35], [e, c, .7]]) { const d = tief(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, p.z + (q.z - p.z) * t, DICKE + PELZ * .6); if (d > 0) k += d * d; } return k; };
    /* Hand nach außen schieben, bis sie frei ist; Reichweite bleibt erhalten */
    const freiHand = (c, a) => { for (let n = 0; n < 5; n++) { const d = HP.subVectors(c, a), l = d.length(); if (l > .92) c.copy(a).addScaledVector(d, .92 / l); for (const e of ebenen) { const t = c.x * e.x + c.z * e.z - e.l; if (t > 0) { c.x -= e.x * t; c.z -= e.z * t; } } gerade(TP.copy(c)); const R = umriss(TP); if (!R) return c; const rr = Math.hypot(TP.x, TP.z) || .001, soll = R + .15 + PELZ * .7; if (rr >= soll) { if (l <= .921) return c; continue; } TP.x *= soll / rr; TP.z *= soll / rr; c.copy(biege(TP).applyMatrix4(k.matrix)); } return c; };
    /* letzter Schliff: steckt ein Stück Arm noch im Körper, wandern Ellbogen und Hand nach außen */
    const RP = V(), rausum = (p, w) => { gerade(TP.copy(p)); const l = Math.hypot(TP.x, TP.z) || .001; TP.x *= 1 + w / l; TP.z *= 1 + w / l; p.copy(biege(TP).applyMatrix4(k.matrix)); };
    const glaette = (a, e, c) => { for (let n = 0; n < 6; n++) { let gut = true; for (const [p, q, t, we, wc] of [[a, e, .75, 1, 0], [a, e, 1, 1, 0], [e, c, .3, .9, .3], [e, c, .65, .5, .8], [e, c, 1, 0, 1]]) { RP.copy(p).lerp(q, t); for (const o of ebenen) { const d = RP.x * o.x + RP.z * o.z - o.l; if (d > .005) { gut = false; e.x -= o.x * d * we; e.z -= o.z * d * we; c.x -= o.x * d * wc; c.z -= o.z * d * wc; } } gerade(TP.copy(RP)); const R = umriss(TP), d = R ? R + DICKE + PELZ * .5 - Math.hypot(TP.x, TP.z) : 0; if (d > .005) { gut = false; if (we) rausum(e, d * we); if (wc) rausum(c, d * wc); } } if (gut) break; } };
    g.pruef = () => { let m = 0; [0, 1].forEach(b => { const o = arme[b], a = o.o.position, e = o.u.position, c = o.e.position; for (const [p, q, t] of [[a, e, .7], [a, e, 1], [e, c, .4], [e, c, .75], [e, c, 1]]) m = Math.max(m, tief(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, p.z + (q.z - p.z) * t, .085)); }); return m; };
    const farbe0 = haut.color.clone(), phase = rnd(0, 6), g0 = { ...MIMIK.normal }, neu = () => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, hoch: 0, kipp: 0, f: [V(-.32, 0, .06), V(.32, 0, .06)], fp: [0, 0], h: [V(-.92, .42, .26), V(.92, .42, .26)], mi: 'normal', auf: null, blick: null });
    const P = neu(), VB = geo.breit(.98) - .03, KP = { rx: 0, rz: 0, x: 0, y: 0, z: 0, sx: 1, sy: 1, kb: 0, kk: 0, nx: 0, nz: 0, hx: 0, hz: 0, sq: 0, ba: 0, ox: 0, oz: 0 }, Fv = {}, Hv = [{}, {}], fuesse = [{ g: 0, s: 1, a: 0, z: 0 }, { g: 0, s: 1, a: 0, z: 0 }], alt = { r: null, p: V(), hoch: 0, v: 0, vx: 0, vz: 0 }, YA = V(0, 1, 0); let neig = 0, neigZ = 0, nickZ = 0; let akt = null, blinz = rnd(1, 4), idee = rnd(1.5, 6), schau = 0, schauZ = 0;
    g.mach = (was, d) => new Promise(ok => { if (akt) akt.ok(); akt = { was, t: 0, d: (d || (DAUER[was] || 2) * 1000) / 1000, ok }; });
    g.stopp = () => { if (akt) { akt.ok(); akt = null; } };
    g.tick = dt => {
      const t = W.zeit + phase, z = neu(), atem = Math.sin(t * 2.1); dt = Math.min(dt, .1); if (dt <= 0) return;
      /* Ruhe: atmen, Gewicht von einem Bein aufs andere, Arme hängen locker */
      const last = Math.sin(t * .75) * (.6 + .4 * Math.sin(t * .31)); z.x = last * .075; z.y = -Math.abs(last) * .015; z.rz = -last * .05; z.bz = last * .09; z.h[0].x += last * .05; z.h[1].x += last * .05; z.h[0].z += Math.sin(t * .75 + .8) * .06; z.h[1].z -= Math.sin(t * .75 + .8) * .06; z.h[0].y += atem * .025; z.h[1].y += atem * .025;
      /* von allein blödeln */
      if (!akt && !g.wink && !g.beschaeftigt && !g.redet && !g.ruhig) { if (g.tanzt) g.mach(W.TAENZE[Math.floor(Math.random() * W.TAENZE.length)], rnd(3000, 5500)); else if (g.ideen?.length && (idee -= dt) < 0) { idee = rnd(2.5, 8); const w = g.ideen[Math.floor(Math.random() * g.ideen.length)]; g.mach(w); g.idee?.(w); } }
      if (akt) { akt.t += dt; const a = Math.min(1, akt.t / akt.d); const b0 = z.bz; z.x = z.y = z.rz = 0; AKT[akt.was]?.(z, akt.t, a, g); z.bz = z.bz === b0 ? null : z.bz; if (a >= 1) { const q = akt; akt = null; q.ok(); } }
      if (g.wink) { z.h[0].set(-.72 + Math.sin(t * 9) * .1, 2.12, .3); z.h[1].set(.72 + Math.sin(t * 9) * .1, 2.12, .3); z.mi = akt ? z.mi : 'lachen'; }
      if (g.haelt) { const q = g.haelt === true ? .5 : g.haelt; if (g.haelt === true) { z.h[0].set(-.5, 1.35, .75); z.h[1].set(.5, 1.35, .75); } else { z.h[0].set(-q - .13, .7, 1.0); z.h[1].set(q + .13, .7, 1.0); } z.rx = Math.min(0, z.rx); }
      /* Wird die Figur gedreht, bleibt der Körper erst zurück: Kopf zuerst, dann Rumpf, die Füße machen Schritte */
      if (alt.r == null) { alt.r = g.rotation.y; alt.p.copy(g.position); } let dr = g.rotation.y - alt.r; alt.r = g.rotation.y; dr -= Math.round(dr / (2 * Math.PI)) * 2 * Math.PI; if (dr) { KP.kb -= dr; KP.kk -= dr; fuesse.forEach(f => { f.g -= dr; f.a -= dr; }); }
      const wirbel = akt && /pirou|jubel/.test(akt.was), roll = akt && /pups|stolper/.test(akt.was) || Math.abs(z.rx) > .7;
      if (!akt) { const n = Math.round(KP.kb / (2 * Math.PI)) * 2 * Math.PI; if (n) { KP.kb -= n; KP.kk -= n; fuesse.forEach(f => { f.g -= n; f.a -= n; }); } }
      const umsch = akt ? (z.blick || 0) * .5 : schau * 1.5 + (g.blick?.x || 0) * .8; feder(KP, Fv, 'kk', z.ry + umsch, wirbel ? 26 : 13, .75, dt); feder(KP, Fv, 'kb', z.ry, wirbel ? 24 : 8.5, .8, dt); KP.kk = KP.kb + Math.max(-1, Math.min(1, KP.kk - KP.kb));
      /* Trägheit aus der Bewegung über den Boden */
      const wd = V().subVectors(g.position, alt.p); alt.p.copy(g.position); wd.y = 0; if (wd.length() > 1.2) wd.set(0, 0, 0); wd.divideScalar(dt * (g.scale.x || 1)).applyAxisAngle(YA, -g.rotation.y); const vx = wd.x + (Fv.x || 0), vz = wd.z + (Fv.z || 0), kl = (a, b) => Math.max(-b, Math.min(b, a));
      const w = 1; feder(KP, Fv, 'x', z.x, 11, .7, dt); feder(KP, Fv, 'y', z.y, 14, .6, dt); feder(KP, Fv, 'z', z.z, 11, .7, dt); feder(KP, Fv, 'sx', z.sx, 17, .5, dt); feder(KP, Fv, 'sy', z.sy, 17, .5, dt);
      if (roll) { KP.rx = z.rx; Fv.rx = 0; } else feder(KP, Fv, 'rx', z.rx * .3 + kl(vz * .05, .16), 11, .65, dt); if (Math.abs(KP.rx) > Math.PI) KP.rx -= Math.sign(KP.rx) * 2 * Math.PI;
      feder(KP, Fv, 'rz', z.rz * .4, 11, .65, dt);
      /* Oberkörper folgt später und schwingt über */
      if (!akt && blinz > 1 && Math.random() < dt * .35) { neigZ = rnd(-.16, .16); nickZ = rnd(-.1, .12); } neig += (akt ? 0 : neigZ - neig) * Math.min(1, dt * 3); if (akt) neig *= .9;
      feder(KP, Fv, 'nx', (roll ? 0 : z.rx * .95) + (akt ? 0 : nickZ) + (g0.auf > .3 && !roll ? -(g0.auf - .3) * .22 : 0) + atem * .012 - (g.blick?.y ? -g.blick.y * .5 : 0) - kl(vz * .03, .12), 10, .45, dt);
      feder(KP, Fv, 'nz', (z.bz == null ? z.rz * 1.1 : z.bz) + neig + (g.redet ? Math.sin(t * 4.3) * .05 : 0) + kl(vx * .07, .25), 10, .42, dt);
      /* Springen: strecken in der Luft, zusammendrücken bei der Landung */
      const vh = (P.hoch - alt.hoch) / dt; P.hoch = z.hoch; P.kipp = z.kipp; const vn = (P.hoch - alt.hoch) / dt; if (alt.hoch > .03 && P.hoch <= .03) Fv.sq = (Fv.sq || 0) + kl(alt.v * .55, 3.2); alt.hoch = P.hoch; alt.v = vn; feder(KP, Fv, 'sq', kl(Math.abs(vn) * .022, .12), 17, .28, dt); KP.sq = kl(KP.sq, .24);
      feder(KP, Fv, 'ba', kl(-KP.sq * .5 + (KP.sy < .95 ? .06 : 0), .16) + atem * .012, 14, .22, dt);
      /* Ohren, Fühler und Hut wippen hinterher */
      const tw = KP.kk - KP.kb; feder(KP, Fv, 'ox', kl(-(Fv.nz || 0) * -.09 - vx * .09 - Math.sin(t * 1.3) * .01, .42), 12, .2, dt); feder(KP, Fv, 'oz', kl(-(Fv.nx || 0) * .1 - vz * .07 - vn * .0 - Math.abs(KP.sq) * .8, .42), 12, .2, dt);
      const lg = 1 + KP.sq, kn2 = Math.min(0, KP.sq) * .55;
      [0, 1].forEach(b => { const h = P.h[b], v = Hv[b]; ['x', 'y', 'z'].forEach(q => feder(h, v, q, z.h[b][q], g.haelt ? 18 : 15 - b * 1.2, .55, dt)); P.f[b].lerp(z.f[b], Math.min(1, dt * 20)); P.fp[b] += (z.fp[b] - P.fp[b]) * Math.min(1, dt * 20); });
      { const d = P.h[1].x - P.h[0].x; if (d < .3 && P.h[0].distanceTo(P.h[1]) < .3) { P.h[0].x -= (.3 - d) / 2; P.h[1].x += (.3 - d) / 2; } }
      if (g.haelt) { KP.nx = Math.min(.06, KP.nx); KP.ba = Math.min(0, KP.ba); }
      UB.uBieg.value.set(KP.nx, tw, KP.nz); UB.uOhr.value.set(KP.ox, KP.oz); UB.uBauch.value = KP.ba; gelenkK.rotation.set(KP.nx, tw, KP.nz); pendel.forEach((f, n) => f.rotation.set(-KP.oz * 1.5 + Math.sin(t * 1.7 + n * 2) * .05, 0, KP.ox * -1.5 + Math.sin(t * 1.4 + n) * .05)); if (g.hut) { g.hut.rotation.z = (g.hut.r0 || 0) - KP.ox * .22; g.hut.rotation.x = -KP.oz * .22; }
      innen.position.y = P.hoch * MASS; innen.rotation.z = P.kipp; k.position.set(KP.x, BEIN + KP.y + kn2, KP.z); k.rotation.set(KP.rx, KP.kb, KP.rz); k.scale.set(KP.sx * (1 - KP.sq * .45), KP.sy * lg, KP.sx * (1 - KP.sq * .45)); k.updateMatrix();
      const M4 = k.matrix, luft = P.hoch > .05, quer = V(Math.cos(tw * .8), 0, -Math.sin(tw * .8)).applyQuaternion(k.quaternion);
      MI4.copy(M4).invert(); ebenen.length = 0; if (g.parent) for (const m of g.parent.children) if (m !== g && m.nr != null && m.visible && Math.abs(m.position.y - g.position.y) < 1.5) { const dx = m.position.x - g.position.x, dz = m.position.z - g.position.z, D = Math.hypot(dx, dz), sa = g.scale.x, sb = m.scale.x; if (D < .1 || D > 2.6 * (sa + sb) / 2 + .3) continue; const c = Math.cos(-g.rotation.y), q = Math.sin(-g.rotation.y); ebenen.push({ x: (dx * c + dz * q) / D, z: (-dx * q + dz * c) / D, l: D * sa / (sa + sb) / (sa * MASS) - .15 }); }
      /* Schritte beim Drehen: immer ein Fuß nach dem anderen */
      fuesse.forEach((f, b) => { const an = fuesse[1 - b]; if (luft || wirbel || akt?.was === 'laufen') { f.g += (KP.kb - f.g) * Math.min(1, dt * 25); f.s = 1; } else if (f.s < 1) { f.s = Math.min(1, f.s + dt / .17); const q = W.sanft(f.s); f.g = f.a + (f.z - f.a) * q; } else if (Math.abs(KP.kb - f.g) > .22 && an.s >= 1) { f.a = f.g; f.z = f.g + kl(KP.kb - f.g + kl((Fv.kb || 0) * .12, .5), 1.1); f.s = 0; } });
      [0, 1].forEach(b => { const s = b ? 1 : -1, fg = fuesse[b], hu = V(s * .32, .16, 0).applyMatrix4(M4), fz = P.f[b].clone(); fz.y += .13 + (fg.s < 1 ? Math.sin(fg.s * Math.PI) * .13 : 0); const fuss = V(fz.x, 0, fz.z).applyAxisAngle(O, fg.g).setY(fz.y); if (luft) { fuss.x += KP.x; fuss.y += KP.y; fuss.y -= Math.min(.1, P.hoch * .25); } if (akt?.was === 'pups' && luft) fuss.copy(V(s * .34, -.32, P.f[b].z).applyMatrix4(M4)); const e = gelenk(beine[b].o, beine[b].u, null, hu, fuss, .27, .27, V(s * .25, .1, 1).applyAxisAngle(O, fg.g)); beine[b].e.position.copy(e); beine[b].e.rotation.set(P.fp[b] + (fg.s < 1 ? Math.sin(fg.s * Math.PI) * .3 : 0), fg.g + s * .28, 0, 'YXZ');
        const sch = biege(V(s * (VB + .01), .98, .02)).applyMatrix4(M4), ha = freiHand(biege(P.h[b].clone()).applyMatrix4(M4), sch), knick = quer.clone().multiplyScalar(s * .8).add(V(0, -.55, -.35));
        const lf = Math.max(1, sch.distanceTo(ha) / .78); let best = 1e9, wahl = 0; for (let n = 0; n < 16; n++) { const q = (n % 2 ? 1 : -1) * Math.ceil(n / 2) * .39, w = armKosten(sch, ellbogen(sch, ha, .42 * lf, .4 * lf, knick, q), ha) * 60 + (1 - Math.cos(q)) * .025 + Math.abs(q - schwenk[b]) * .006; if (w < best) { best = w; wahl = q; } }
        schwenk[b] += (wahl - schwenk[b]) * Math.min(1, dt * 22); const el = ellbogen(sch, ha, .42 * lf, .4 * lf, knick, schwenk[b]).clone(); glaette(sch, el, ha); strecke(arme[b].o, sch, el); strecke(arme[b].u, el, ha); arme[b].e.position.copy(ha); arme[b].e.quaternion.copy(arme[b].u.quaternion); if (g.haelt > 0 && g.haelt !== true) { arme[b].e.quaternion.setFromRotationMatrix(M4); arme[b].e.rotateX(-.28); arme[b].e.rotateZ(s * .35); } const hv = Hv[b]; arme[b].e.rotateX(kl((hv.z || 0) * -.05, .5)); arme[b].e.rotateZ(kl((hv.x || 0) * .06, .5)); });
      /* Gesicht */
      const ml = { ...MIMIK[g.gesicht || z.mi] }; if (g.mund != null) { ml.auf = g.mund * .8; } if (z.auf != null) ml.auf = z.auf; if (g.kau > 0) { g.kau -= dt; ml.auf = .02 + Math.abs(Math.sin(t * 13)) * .3; ml.ku = .1; ml.lu = .3; } else if (g.redet) { const q = W.pegel ? W.pegel() : null; ml.auf = q != null ? .04 + Math.min(.85, q * 2.7) : .1 + Math.abs(Math.sin(t * 11)) * .6; ml.br += Math.sin(t * 5) * .04; ml.bh += Math.sin(t * 3.1) * .06; }
      const wm = Math.min(1, dt * (g.redet || g.kau > 0 ? 26 : 13)); for (const q in g0) g0[q] += (ml[q] - g0[q]) * wm;
      UM.mA.value = Math.max(0, Math.min(1.12, (g0.auf - .06) * 1.12)); UM.mW.value = mw * (.42 + .58 * g0.br / .37); UM.mK.value = g0.ku * 3.4;
      const raus = g0.zu; zunge.visible = raus > .06; if (zunge.visible) { zunge.position.set(0, my - UM.mA.value * mw * .6 - raus * mw * .55, zz + .035); zunge.rotation.set(1.35 + Math.sin(t * 8) * .08, 0, Math.sin(t * 6) * .16); zunge.scale.set(mw * .46, .05, .02 + raus * mw * .75); }
      blinz -= dt; const zu = blinz < .12; if (blinz < 0) { blinz = rnd(1.2, 4.5); schauZ = rnd(-.35, .35); } schau += (schauZ - schau) * .08; const bx = Math.max(-.42, Math.min(.42, g.blick?.x ?? z.blick ?? schau)), by = g.blick?.y ?? 0;
      aug.forEach((q, n) => { q.a.scale.setScalar(q.a.scale.x + (g0.au - q.a.scale.x) * .3); q.l.rotation.x = zu ? .62 : -1.5 + g0.lo * 1.05; q.l.rotation.z = -Math.sign(q.x || 0) * g0.bw * .35; q.u.rotation.x = zu ? -2.5 : -1.72 - g0.lu * 1.0; const sch = g0.sc * (aug.length > 1 ? -Math.sign(q.x) : 0); q.p.rotation.y += (bx + sch - q.p.rotation.y) * .25; q.p.rotation.x += (by - q.p.rotation.x) * .25; });
      brauen.forEach(n => { const s = Math.sign(n.x0); n.position.y = n.y0 + g0.bh; n.rotation.z = s ? s * g0.bw * .8 : Math.sin(t) * .06; n.position.y -= Math.max(0, g0.bw) * .05; }); if (g.hut?.dreh) g.hut.dreh.rotation.y += dt * (akt ? 26 : 8);
    };
    /* Reaktionen aus den Spielen */
    g.tu = async was => {
      g.beschaeftigt = true;
      if (was === 'huepf') { await g.mach(Math.random() < .55 ? 'jubel' : ['hampel', 'floss', 'pirouette', 'po'][Math.floor(Math.random() * 4)], 1500); }
      else if (was === 'ruelps') { const q = g.mach('ruelps'); W.fahr(430, () => {}).then(() => { W.rauch(g.mundPos(), '#b8e05a', 9, 2, .8); W.puff(g.mundPos(), '#cfe88a', 7, 1.6, .06); }); await q; }
      else if (was === 'lila') { const q = g.mach('lila'), p = new T.Color('#9a4dff'); W.fahr(1400, t => haut.color.lerpColors(farbe0, p, Math.sin(t * Math.PI))).then(() => haut.color.copy(farbe0)); await q; }
      else if (was === 'pups') { const q = g.mach('pups'); W.fahr(550, () => {}).then(() => { const p = g.getWorldPosition(V()).add(V(0, .5, -.4)); W.rauch(p, '#b5c94a', 16, 2.4, 1.3); W.wackel = .15; }); await q; W.rauch(g.getWorldPosition(V()), '#d8c8b0', 5, 1.4, .6); }
      else await g.mach(was);
      g.beschaeftigt = false;
    };
    /* zu Fuß irgendwohin */
    g.geh = async (ziel, ms) => { const a = g.position.clone(), d = ziel.clone().sub(a); g.beschaeftigt = true; const r0 = g.rotation.y, r1 = Math.atan2(d.x, d.z); g.strecke = d.length() / ((g.scale.x || 1) * MASS); g.rotation.y = r1; g.mach('laufen', ms); await W.fahr(ms, t => { g.position.lerpVectors(a, ziel, t); }); g.rotation.y = r0; g.strecke = 0; g.beschaeftigt = false; };
    leben.push(g); return g;
  };

  /* ---------- Rakete ---------- */
  const flammeS = { vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 vUv;uniform float uZeit;uniform vec3 uA,uB;float n(vec2 p){return sin(p.x*3.+sin(p.y*2.3+uZeit*9.))*sin(p.y*4.1-uZeit*31.)*.5+.5;}
    void main(){float y=vUv.y;float f=n(vec2(vUv.x*12.,y*9.))*.6+n(vec2(vUv.x*25.+4.,y*21.))*.4;float a=pow(y,1.5)*(.55+f*.65);vec3 c=mix(uA,uB,clamp(y*1.25-.15+f*.2,0.,1.));gl_FragColor=vec4(c*a*1.5,a);}` };
  const zeitF = { value: 0 };
  const flamme = (r, h, a, b) => { const g = new T.ConeGeometry(r, h, 28, 8, true); const m = new T.Mesh(g, new T.ShaderMaterial({ ...flammeS, uniforms: { uZeit: zeitF, uA: { value: new T.Color(a) }, uB: { value: new T.Color(b) } }, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); m.scale.y = -1; m.rotation.y = Math.random() * 6; m.position.y = -h / 2; const q = g.attributes.uv; for (let i = 0; i < q.count; i++) q.setY(i, 1 - q.getY(i)); return m; };
  W.rakete = () => {
    const g = new T.Group();
    const huelle = new T.MeshPhysicalMaterial({ map: F.rakete, bumpMap: F.raketeH, bumpScale: 3, metalness: .35, roughness: .5, roughnessMap: tex('metall', 6, 3, false), clearcoat: .35, clearcoatRoughness: .3 });
    g.add(netz(wulst([[.72, 0], [.95, .25], [1.18, 1], [1.24, 2], [1.12, 3], [.86, 3.8]], 72, 48), huelle), netz(G.zyl, M.stahl, 0, .02, 0, [.71, .06, .71]));
    g.add(netz(wulst([[.88, 3.76], [.62, 4.35], [.3, 4.85], [.05, 5.12]], 64, 20), M.rot), netz(G.ring, M.metall, 0, 3.78, 0, [.87, .87, .6]).rotateX(Math.PI / 2), netz(G.zyl, M.metall, 0, 5.35, 0, [.025, .6, .025]), netz(G.klein, M.rot, 0, 5.66, 0, .05), netz(G.zyl, M.metall, 0, 5.12, 0, [.09, .1, .09]));
    for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; g.add(netz(G.klein, M.metall, Math.cos(a) * .94, 3.7, Math.sin(a) * .94, .03)); }
    /* Triebwerke */
    [[0, 0, 1], [.48, .28, .52], [-.48, .28, .52], [0, -.55, .52]].forEach(([x, z, q]) => { const d = netz(wulst([[.2, .1], [.24, -.1], [.4, -.38], [.5, -.62]], 36, 16), new T.MeshStandardMaterial({ color: '#5a5048', metalness: .95, roughness: .42, side: T.DoubleSide }), x, 0, z, q); g.add(d); for (let k = 0; k < 4; k++) g.add(netz(G.ring, M.stahl, x, (-.14 - k * .12) * q, z, [(.29 + k * .068) * q, (.29 + k * .068) * q, .12 * q]).rotateX(Math.PI / 2)); });
    /* Flossen mit Metallkante */
    const fl = new T.Shape(); fl.moveTo(0, 1.55); fl.bezierCurveTo(.5, 1.35, 1, .5, 1.1, -.6); fl.lineTo(.86, -.62); fl.quadraticCurveTo(.55, -.12, 0, .06);
    const fg = new T.ExtrudeGeometry(fl, { depth: .09, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3, curveSegments: 20 }); fg.translate(0, 0, -.045);
    const kante = new T.TubeGeometry(new T.CubicBezierCurve3(V(.02, 1.6, 0), V(.52, 1.4, 0), V(1.05, .52, 0), V(1.15, -.62, 0)), 24, .05, 10);
    for (let i = 0; i < 4; i++) { const h = new T.Group(); h.rotation.y = i * Math.PI / 2 + Math.PI / 4; h.add(netz(fg, M.rot, .88, 0, 0), netz(kante, M.metall, .88, 0, 0), netz(G.zyl, M.stahl, 2, -.62, 0, [.11, .1, .11])); for (let q = 0; q < 5; q++) h.add(netz(G.klein, M.metall, 1.18, 1.05 - q * .22, .1, .022), netz(G.klein, M.metall, 1.18, 1.05 - q * .22, -.1, .022)); g.add(h); }
    /* Bullauge */
    g.add(netz(G.ring, M.metall, 0, 2.95, 1.15, [.42, .42, .55]).rotateX(-.22), netz(G.kugel, new T.MeshPhysicalMaterial({ color: '#123340', roughness: .03, metalness: .2, clearcoat: 1 }), 0, 2.95, 1.05, [.39, .39, .16]).rotateX(-.22)); for (let i = 0; i < 10; i++) g.add(netz(G.klein, M.stahl, Math.cos(i * .628) * .42, 2.95 + Math.sin(i * .628) * .42, 1.23 - Math.sin(i * .628) * .09, .028));
    /* Imbissfenster: Rahmen, warmes Licht, Tresen, Stoffmarkise */
    g.add(netz(W.box(1.62, .92, .22, .05), M.metall, 0, 1.45, 1.12), netz(W.box(1.44, .74, .1, .03), new T.MeshStandardMaterial({ color: '#2a1608', emissive: '#ff9a3c', emissiveIntensity: .55, roughness: .8 }), 0, 1.45, 1.2), netz(W.box(1.8, .1, .5, .03), M.holz, 0, 1.0, 1.3));
    [-.45, 0, .45].forEach((x, i) => g.add(netz(G.zyl, [M.rot, M.gelb, M.schleim][i], x, 1.16, 1.3, [.055, .22, .055]), netz(G.kegel, M.weiss, x, 1.3, 1.3, [.04, .08, .04])));
    for (let i = 0; i < 9; i++) { const x = (i - 4) * .205, q = i % 2 ? M.stoffW : M.stoffR, n = netz(W.box(.206, .035, .82, .012), q, x, 1.98, 1.45); n.rotation.x = .48; g.add(n, netz(W.box(.2, .17, .03, .012), q, x, 1.72, 1.82), netz(G.zyl, q, x, 1.635, 1.82, [.1, .03, .1]).rotateX(Math.PI / 2)); }
    [-1, 1].forEach(q => { const n = netz(G.zyl, M.stahl, q * .86, 1.62, 1.5, [.018, .72, .018]); n.rotation.x = 1.15; g.add(n); });
    /* Bordkanonen */
    g.rohre = []; [-1, 1].forEach(q => { const k = new T.Group(); k.position.set(q * 1.42, 2.35, .25); k.add(netz(W.box(.42, .16, .2, .04), M.dunkel, -q * .2, -.1, 0), netz(wulst([[.02, -.5], [.17, -.44], [.2, 0], [.16, .42], [.1, .5]], 28, 18), M.stahl), netz(G.ring, M.gelb, 0, .05, 0, [.2, .2, .22]).rotateX(Math.PI / 2)); [-.065, .065].forEach(x => { k.add(netz(G.zyl, M.metall, x, .85, 0, [.042, .8, .042]), netz(G.zyl, M.stahl, x, 1.25, 0, [.062, .14, .062])); }); const m = new T.Object3D(); m.position.y = 1.36; k.add(m); g.rohre.push(m); g.add(k); });
    const feuer = new T.Group(); feuer.position.y = -.5; feuer.add(flamme(.52, 2.6, '#ff3a08', '#ff9a2a'), flamme(.36, 1.9, '#ff8a1c', '#ffe27a'), flamme(.2, 1.15, '#7fb6ff', '#ffffff')); const s1 = W.schein('#ff8a2c', 3, .8); s1.position.y = -.35; feuer.add(s1);
    feuer.visible = false; g.add(feuer); g.feuer = feuer; g.tick = () => { if (feuer.visible) feuer.scale.set(rnd(.94, 1.06), rnd(.88, 1.16), rnd(.94, 1.06)); }; leben.push(g); return g;
  };
  /* Fliegende Untertasse mit Pilot */
  W.ufo = i => {
    const g = new T.Group(), k = new T.Group(); g.add(k); k.add(netz(wulst([[.02, -.24], [.5, -.2], [1.3, .02], [1.42, .1], [1.3, .17], [.7, .34], [.62, .4]], 64, 40), new T.MeshStandardMaterial({ color: '#aeb6bc', metalness: .92, roughness: .42, roughnessMap: tex('metall', 6, 2, false) })), netz(G.ring, M.stahl, 0, .1, 0, [1.4, 1.4, .3]).rotateX(Math.PI / 2), netz(G.ring, M.gelb, 0, .4, 0, [.62, .62, .4]).rotateX(Math.PI / 2));
    const l = new T.MeshBasicMaterial({ color: '#ffef9a' }); for (let q = 0; q < 14; q++) { const a = q * .4488, n = netz(G.klein, l, Math.cos(a) * 1.12, .1, Math.sin(a) * 1.12, .07); n.castShadow = false; k.add(n); if (q % 2) k.add(Object.assign(W.schein('#ffcf5a', .5, .7), {})).children.at(-1).position.copy(n.position); }
    const m = W.monster(i); m.scale.setScalar(.4); m.position.y = -.05; m.wink = true; g.add(m); g.pilot = m; const gl = netz(G.kugel, M.glas, 0, .4, 0, [.6, .74, .6]); gl.castShadow = false; g.add(gl); const u = W.schein('#7dffb0', 2.2, .55); u.position.y = -.35; g.add(u); g.dreh = k; return g;
  };
  W.brocken = (r = 1) => { const n = netz(G.fels[Math.floor(Math.random() * 4)], M.asteroid, 0, 0, 0, r); n.rotation.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); n.r = r; return n; };

  /* ---------- Essen und Dosen ---------- */
  const instanzen = (geo, m, liste) => { const o = new T.InstancedMesh(geo, m, liste.length), d = new T.Object3D(); liste.forEach((q, i) => { d.position.set(...q.p); d.rotation.set(...(q.r || [0, 0, 0])); d.scale.set(...q.s); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (q.c) o.setColorAt(i, new T.Color(q.c)); }); o.castShadow = o.receiveShadow = true; return o; };
  const kapsel = new T.CapsuleGeometry(.5, 1, 4, 8); kapsel.fest = true;
  const blatt = (l, b, welle, c1, c2) => { const g = new T.PlaneGeometry(1, 1, 14, 14), p = g.attributes.position, col = [], a = new T.Color(c1), z = new T.Color(c2), n = new T.Color(); for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) + .5, br = Math.sin(Math.min(1, v * 1.06 + .05) * Math.PI) ** .55, rand = Math.abs(u); p.setXYZ(i, u * br * b * (1 + Math.sin(v * 26 + u) * .05 * rand), v * l, Math.sin(v * 21 + u * 4) * welle * rand * rand + rand * rand * b * .35 - v * v * l * .25); n.copy(a).lerp(z, Math.min(1, rand * .9 + v * .35)); if (rand < .1) n.lerp(a, .6); col.push(n.r, n.g, n.b); } g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; };
  const FEST = new Map();
  /* fertige Modelle merken und nur kopieren, die Formen sind aufwendig */
  W.essen = n => { if (n === 'rakete' || n === 'monster') return kochen(n); if (!FEST.has(n)) { const g = kochen(n); g.traverse(o => { if (o.geometry) o.geometry.fest = true; if (o.material) o.material.fest = true; }); FEST.set(n, g); } return FEST.get(n).clone(); };
  function kochen(n) {
    const g = new T.Group(), a = (...x) => g.add(...x.filter(Boolean)), mat = real, gruen = real('#3f7d2a', { side: T.DoubleSide }), blattM = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .42, bumpMap: F.haut, bumpScale: .6 });
    const rund = (c, r, h, y = 0, o) => netz(G.zyl, mat(c, o), 0, y + h / 2, 0, [r, h, r]);
    const keramik = (c, o) => new T.MeshPhysicalMaterial({ color: c, roughness: .22, clearcoat: 1, clearcoatRoughness: .05, side: T.DoubleSide, ...o });
    const schale = c => a(netz(wulst([[.001, .03], [.26, .03], [.3, .07], [.48, .22], [.575, .45], [.55, .46], [.45, .24], [.2, .1], [.001, .1]], 56, 60), keramik(c)));
    const viele = (z, f) => { for (let i = 0; i < z; i++) { const w = i * 2.39996, r = Math.sqrt((i + .5) / z); f(Math.cos(w) * r, Math.sin(w) * r, r, i); } };
    const huegel = (r, h, y, m, rauh = .12, o = 3) => netz(naht(verform(new T.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), v => { const d = 1 + (f3(v.x * o + 5, v.y * o, v.z * o, 4) - .47) * rauh * 4; v.multiplyScalar(d); })), m, 0, y, 0, [r, h, r]);
    if (n === 'eis') {
      const w = netz(new T.ConeGeometry(.25, .72, 36, 1, true), mat('#fff', { map: F.waffel.clone(), bumpMap: F.waffel, bumpScale: -3, roughness: .8, side: T.DoubleSide }), 0, .36, 0); w.material.map.repeat.set(4, 2); w.material.map.needsUpdate = true; w.rotation.x = Math.PI; a(w);
      [['#e58a9c', -.13, .8, .02, 1], ['#f3e2b4', .14, .81, 0, 2], ['#5e3420', 0, 1.06, 0, 3]].forEach(([c, x, y, z, q]) => a(netz(naht(verform(new T.SphereGeometry(1, 48, 34), v => { const k = v.y < -.25 ? .13 : 0, d = 1 + (f3(v.x * 5 + q * 9, v.y * 5, v.z * 5, 4) - .47) * .22 + k * r3(v.x * 6 + q, 3, v.z * 6); v.multiplyScalar(d); })), mat(c, { roughness: .55, bumpScale: 1.6 }), x, y, z, .215)));
      viele(16, (x, z, r, i) => a(netz(kapsel, mat(['#d9364a', '#f0b429', '#3f8fd0', '#f5f0e6'][i % 4], { map: null }), x * .15, 1.06 + Math.sqrt(1 - r * r * .5) * .215, z * .15, [.014, .028, .014]).rotateZ(i).rotateX(i * 2)));
    }
    if (n === 'brot') { const form = q => { const f = new T.Shape(); f.moveTo(-.36 * q, .02); f.lineTo(.36 * q, .02); f.lineTo(.37 * q, .4); f.bezierCurveTo(.62 * q, .5, .5 * q, .82 * q, 0, .8 * q); f.bezierCurveTo(-.5 * q, .82 * q, -.62 * q, .5, -.37 * q, .4); return f; }, laib = new T.Group(), kr = mat('#9a5622', { roughness: .75, bumpScale: 2 }), kru = new T.MeshStandardMaterial({ map: F.porenF, bumpMap: F.poren, bumpScale: 3, roughness: .95 });
      for (let i = 0; i < 4; i++) { const z = .3 - i * .22, e = new T.ExtrudeGeometry(form(1), { depth: .13, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, curveSegments: 24 }), v = new T.ExtrudeGeometry(form(.9), { depth: .012, bevelEnabled: false, curveSegments: 24 }), s = new T.Group(); s.add(netz(e, kr, 0, 0, -.13), netz(v, kru, 0, .035, .022)); s.position.z = z; s.rotation.x = i ? 0 : .1; laib.add(s); } laib.rotation.y = -.5; a(laib); }
    if (n === 'fisch' && window.FISCH) { const q = (t, A) => new A(Uint8Array.from(atob(t), c => c.charCodeAt(0)).buffer), e = new T.BufferGeometry(); e.setAttribute('position', new T.BufferAttribute(q(FISCH.p, Float32Array), 3)); e.setAttribute('normal', new T.BufferAttribute(q(FISCH.n, Float32Array), 3)); e.setAttribute('uv', new T.BufferAttribute(q(FISCH.u, Float32Array), 2)); e.setIndex(new T.BufferAttribute(q(FISCH.i, Uint16Array), 1)); const tx = (k, f) => { const t = new T.Texture(roh[k]); t.flipY = false; if (f) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; }; const f = netz(e, new T.MeshPhysicalMaterial({ map: tx('fisch', true), normalMap: tx('fischn'), roughness: .32, metalness: 0, clearcoat: .8, clearcoatRoughness: .2 }), 0, .1, 0, 2.05); f.rotation.y = -Math.PI / 2 + .12; a(f); }
    if (n === 'kaese') { const s = new T.Shape(); s.moveTo(-.55, 0); s.quadraticCurveTo(0, -.24, .48, -.4); s.quadraticCurveTo(.56, 0, .48, .4); s.quadraticCurveTo(0, .24, -.55, 0); const e = new T.ExtrudeGeometry(s, { depth: .42, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, curveSegments: 16 }); e.rotateX(-Math.PI / 2); g.rotation.set(.42, .5, 0); a(netz(e, mat('#f9cb48', { roughness: .4, bumpScale: .15, emissive: '#6a3d00', emissiveIntensity: .35 }), 0, .05, 0)); const loch = mat('#a8720f', { roughness: .6 }); [[.0, .3, .245, .085], [.27, .17, .35, .07], [-.22, .16, .155, .055], [.3, .37, .355, .05], [.12, .12, .29, .045], [-.12, .4, .195, .04], [.02, .492, -.05, .08], [.33, .492, .1, .06], [.25, .492, -.2, .05], [-.25, .492, 0, .045]].forEach(([x, y, z, q]) => a(netz(G.klein, loch, x, y, z, [q, q, .02].map((v, k) => y > .45 ? [q, .02, q][k] : v)).rotateY(y > .45 ? 0 : -.39))); }
    if (n === 'apfel') { const l = netz(blatt(.3, .1, .02, '#7fb04a', '#3f7d2a'), blattM, .02, .8, 0); l.rotation.set(.4, .6, -1.1); a(netz(naht(verform(wulst([[.001, .09], [.1, .03], [.25, .05], [.41, .27], [.445, .5], [.36, .72], [.2, .8], [.08, .75], [.001, .68]], 56, 60), v => { const w = Math.atan2(v.z, v.x), q = 1 + Math.cos(w * 5) * .025 * Math.max(0, .5 - v.y); v.x *= q; v.z *= q; })), new T.MeshPhysicalMaterial({ map: F.apfel, roughness: .32, clearcoat: .7, clearcoatRoughness: .12 })), netz(schlauch([[0, .66, 0], [.01, .82, 0], [.07, .96, .02]], .022, t => 1 + t * .5, 12), M.rinde), l); }
    if (n === 'banane') { const b = netz(schlauch([[-.62, .6, 0], [-.52, .4, 0], [-.3, .2, 0], [0, .14, 0], [.3, .22, 0], [.52, .44, 0], [.6, .66, 0]], .135, t => t < .05 ? .32 + t * 4 : t > .84 ? Math.max(.27, 1 - (t - .84) * 7) : Math.min(1, .55 + (t - .05) * 3.5), 64, .05), new T.MeshStandardMaterial({ color: '#ffffff', roughness: .5, bumpMap: F.korn, bumpScale: .4, map: malen(512, 128, (x, w, h) => { const q = x.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#3b2a14'); q.addColorStop(.035, '#6b5a1c'); q.addColorStop(.08, '#c7bb2c'); q.addColorStop(.2, '#f2c91e'); q.addColorStop(.75, '#f4cd22'); q.addColorStop(.88, '#c9bf33'); q.addColorStop(.97, '#8a7a24'); q.addColorStop(1, '#3b2a14'); x.fillStyle = q; x.fillRect(0, 0, w, h); for (let i = 0; i < 130; i++) { x.fillStyle = `rgba(90,55,15,${.12 + Math.random() * .4})`; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 1 + Math.random() * 7, 1 + Math.random() * 1.6, 0, 0, 7); x.fill(); } }) })); a(b); }
    if (n === 'ei') a(netz(wulst([[.001, 0], [.2, .06], [.33, .28], [.335, .44], [.25, .7], [.12, .85], [.001, .89]], 48, 50), mat('#e9bd94', { roughness: .6, bumpScale: .08 })));
    if (n === 'moehre') { const c = new T.Group(); c.add(netz(naht(verform(wulst([[.001, 0], [.02, .05], [.09, .35], [.15, .7], [.185, .95], [.16, 1.05], [.06, 1.08], [.001, 1.06]], 40, 90), v => { const k = 1 + (r3(v.x * 2, v.y * 26, v.z * 2) - .5) * .13; v.x *= k; v.z *= k; })), mat('#e8731a', { roughness: .55, bumpScale: 1.4 }))); for (let i = 0; i < 13; i++) { const w = i * 2.4, q = .1 + (i % 4) * .05; c.add(netz(schlauch([[0, 1.04, 0], [Math.cos(w) * q * .6, 1.25, Math.sin(w) * q * .6], [Math.cos(w) * q * 1.8, 1.48 + (i % 3) * .06, Math.sin(w) * q * 1.8]], .014, () => 1, 10), gruen)); for (let k = 0; k < 4; k++) { const l = netz(blatt(.16, .05, .015, '#5e9a3a', '#2f6a22'), blattM, Math.cos(w) * q * (1 + k * .22), 1.3 + k * .06, Math.sin(w) * q * (1 + k * .22)); l.rotation.set(k - 1, w + k * 2, k); c.add(l); } } c.rotation.z = 1.32; c.position.set(.62, .2, 0); a(c); }
    if (n === 'saft') { a(netz(wulst([[.27, .02], [.3, .06], [.36, .84], [.345, .84], [.285, .08], [.001, .06]], 48, 40), M.glas), netz(wulst([[.001, .08], [.27, .08], [.325, .72], [.001, .72]], 48, 40), new T.MeshPhysicalMaterial({ color: '#ff9a12', roughness: .25, clearcoat: 1, emissive: '#a34a00', emissiveIntensity: .35 }))); [[-.1, .7, .1], [.12, .72, -.08]].forEach(q => { const e = netz(W.box(.17, .17, .17, .03), new T.MeshPhysicalMaterial({ color: '#eaf7ff', transparent: true, opacity: .5, roughness: .08, clearcoat: 1 }), ...q); e.rotation.set(q[0] * 9, 1, .5); a(e); }); const h = netz(G.zyl, new T.MeshStandardMaterial({ roughness: .4, map: malen(64, 128, (x, w, q) => { x.fillStyle = '#f7f2e8'; x.fillRect(0, 0, w, q); x.fillStyle = '#d03224'; for (let i = -2; i < 4; i++) { x.beginPath(); x.moveTo(0, i * 42); x.lineTo(w, i * 42 + 42); x.lineTo(w, i * 42 + 63); x.lineTo(0, i * 42 + 21); x.fill(); } }) }), .1, .74, 0, [.033, 1, .033]); h.rotation.z = -.26; const s = netz(G.zyl, new T.MeshStandardMaterial({ map: F.zitrus, roughness: .35, bumpMap: F.zitrus, bumpScale: 1 }), -.32, .84, .04, [.22, .045, .22]); s.rotation.x = Math.PI / 2 - .1; a(h, s); }
    if (n === 'milch') { a(netz(wulst([[.001, .02], [.27, .02], [.31, .08], [.31, .56], [.27, .68], [.15, .84], [.14, .98], [.17, 1], [.17, 1.04], [.12, 1.04]], 48, 70), new T.MeshPhysicalMaterial({ color: '#fbf8f0', roughness: .08, clearcoat: 1, clearcoatRoughness: .02 })), netz(G.zyl, M.metall, 0, 1.07, 0, [.175, .06, .175]), netz(new T.CylinderGeometry(.316, .316, .34, 48, 1, true), new T.MeshStandardMaterial({ roughness: .7, map: malen(1024, 256, (x, w, h) => { x.fillStyle = '#2f6fb8'; x.fillRect(0, 0, w, h); x.fillStyle = '#4d9a3f'; x.fillRect(0, h * .72, w, h * .3); [0, w].forEach(m => [-250, 0, 250, 500].forEach(d => { x.save(); x.translate(m + d, h * .56); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(0, 0, 66, 36, 0, 0, 7); x.fill(); x.fillRect(-50, 18, 13, 48); x.fillRect(36, 18, 13, 48); x.beginPath(); x.ellipse(76, -22, 26, 19, .4, 0, 7); x.fill(); x.fillStyle = '#2a2522'; x.beginPath(); x.ellipse(-18, -10, 23, 15, .3, 0, 7); x.ellipse(32, 9, 14, 11, 0, 0, 7); x.fill(); x.beginPath(); x.arc(80, -27, 3.5, 0, 7); x.fill(); x.fillStyle = '#e8a0a0'; x.beginPath(); x.ellipse(94, -13, 11, 9, 0, 0, 7); x.fill(); x.restore(); })); }) }), 0, .34, 0)); }
    if (n === 'nudeln') { g.rotation.x = .16; schale('#2f62a8'); const nm = mat('#ecc665', { roughness: .32, bumpScale: .2 }); for (let i = 0; i < 34; i++) { const w = i * 2.4, r = .1 + (i % 6) * .055, h = .5 + (1 - r / .4) * .17; const pt = []; for (let k = 0; k < 7; k++) { const q = w + k * 1.05, d = r + Math.sin(k * 1.7 + i) * .09; pt.push([Math.cos(q) * d, h + Math.sin(k * 2.1 + i * 3) * .05 - d * .2, Math.sin(q) * d]); } a(netz(schlauch(pt, .021, () => 1, 34), nm)); } a(huegel(.25, .15, .63, lack('#b5301a', { roughness: .35, bumpScale: 2.5 }), .3, 6)); viele(11, (x, z, r, i) => a(netz(G.fels[i % 4], mat('#6a3018', { roughness: .7 }), x * .19, .75 - r * .05, z * .19, .045))); [0, 2.2].forEach(w => { const l = netz(blatt(.2, .07, .01, '#5a9a34', '#2f7a24'), blattM, Math.cos(w) * .03, .78, Math.sin(w) * .03); l.rotation.set(-1.2, w, 0); a(l); }); }
    if (n === 'salat') { g.rotation.x = .16; schale('#efe6d2'); for (let i = 0; i < 26; i++) { const w = i * 2.4, r = Math.sqrt(i / 26), l = netz(blatt(.36, .15, .045, '#dcebaa', ['#4f9a2c', '#6fb53a', '#2f7a2a', '#8a3a4a'][i % 7 === 6 ? 3 : i % 3]), blattM, Math.cos(w) * r * .28, .4 + (1 - r) * .06, Math.sin(w) * r * .28); l.scale.setScalar(1.12); l.rotation.set(-.25 - r * .95, Math.atan2(-Math.cos(w), -Math.sin(w)), 0, 'YXZ'); a(l); } [[.24, .62, .22], [-.24, .63, .2], [.03, .75, .06], [-.08, .66, -.25]].forEach(q => a(netz(G.kugel, lack('#d02a1a', { roughness: .2 }), ...q, .085))); [[.02, .62, .34, .5], [-.3, .66, -.02, .2], [.27, .68, -.06, -.3]].forEach(([x, y, z, q]) => { const k = netz(G.zyl, new T.MeshStandardMaterial({ map: F.gurke, roughness: .3 }), x, y, z, [.12, .022, .12]); k.rotation.set(.8, q, q); a(k); }); }
    if (n === 'suppe') { g.rotation.x = .3; schale('#b23a22'); a(netz(G.zyl, new T.MeshPhysicalMaterial({ color: '#e08a1c', roughness: .15, clearcoat: 1, clearcoatRoughness: .04, bumpMap: F.fleck, bumpScale: 2 }), 0, .37, 0, [.52, .03, .52])); viele(15, (x, z, r, i) => { const k = i % 3; a(k === 0 ? netz(G.zyl, mat('#e06a1a'), x * .42, .39, z * .42, [.07, .03, .07]) : k === 1 ? netz(W.box(.09, .08, .09, .02), mat('#efd58a'), x * .42, .395, z * .42).rotateY(i) : netz(G.klein, mat('#5a9a34'), x * .42, .395, z * .42, .035)); }); viele(22, (x, z, r, i) => { const l = netz(blatt(.05, .02, .004, '#6fb53a', '#3f8a2a'), blattM, z * .4, .4, x * .4); l.rotation.set(-1.5, i, 0); a(l); }); const f = new T.Group(); f.add(netz(schlauch([[0, 0, 0], [.12, .3, 0], [.34, .72, 0]], .026, t => .8 + t * .6, 16), M.metall), netz(G.kugel, M.metall, 0, -.02, 0, [.12, .03, .09])); f.position.set(.22, .4, -.12); a(f); for (let i = 0; i < 6; i++) { const d = W.schein('#ffffff', .26 + i * .04, .13); d.position.set(-.12 + (i % 2) * .2, .6 + i * .09, 0); a(d); } }
    if (n === 'reis') { schale('#2a6a4c'); a(huegel(.49, .33, .4, mat('#efeadc', { roughness: .9 }), .04)); const l = []; viele(560, (x, z, r, i) => l.push({ p: [x * .49, .4 + Math.sqrt(Math.max(0, 1 - r * r)) * .34, z * .49], r: [i * 1.7, i * 2.3, i * .9], s: [.017, .026, .017], c: i % 3 ? '#fbf8ee' : '#ebe4d0' })); a(instanzen(kapsel, mat('#fff', { map: null, roughness: .55 }), l)); [-.05, .06].forEach(x => { const s = netz(new T.CylinderGeometry(.024, .014, 1.05, 12), mat('#7a2a1c', { roughness: .3 }), .24 + x, .78, .08); s.rotation.z = -.95 + x * .6; a(s); }); }
    if (n === 'wurst') { a(netz(schlauch([[-.6, .52, 0], [-.42, .27, 0], [0, .16, 0], [.42, .27, 0], [.6, .52, 0]], .155, t => Math.sqrt(Math.min(1, Math.min(t, 1 - t) * 14 + .02)), 60), new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .34, clearcoat: .7, clearcoatRoughness: .25, bumpMap: F.korn, bumpScale: 1.2, map: malen(512, 256, (x, w, h) => { x.fillStyle = '#9a3f22'; x.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(225,130,70,.12)' : 'rgba(60,18,8,.14)'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 14 * Math.random(), 9 * Math.random(), 0, 0, 7); x.fill(); } for (let i = 0; i < 6; i++) { x.save(); x.translate(70 + i * 75, h / 2); x.rotate(.12); const q = x.createLinearGradient(-15, 0, 15, 0); q.addColorStop(0, 'rgba(25,10,5,0)'); q.addColorStop(.5, 'rgba(25,10,5,.9)'); q.addColorStop(1, 'rgba(25,10,5,0)'); x.fillStyle = q; x.fillRect(-15, -h, 30, h * 2); x.restore(); } }) }))); [[-.63, .57], [.63, .57]].forEach(([x, y]) => a(netz(G.kegel, mat('#6d2a16'), x, y, 0, [.035, .1, .035]).rotateZ(x > 0 ? 2.6 : -2.6))); }
    if (n === 'birne') { const l = netz(blatt(.28, .09, .02, '#7fb04a', '#3f7d2a'), blattM, 0, 1.05, 0); l.rotation.set(.3, -.5, -1.2); a(netz(wulst([[.001, .05], [.12, .02], [.3, .08], [.42, .3], [.36, .55], [.22, .78], [.17, .94], [.09, 1.01], [.001, 1]], 52, 60), new T.MeshPhysicalMaterial({ roughness: .4, clearcoat: .4, clearcoatRoughness: .25, bumpMap: F.korn, bumpScale: .5, map: malen(512, 256, (x, w, h) => { x.fillStyle = '#b8c23a'; x.fillRect(0, 0, w, h); const q = x.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(214,120,40,.55)'); q.addColorStop(.3, 'rgba(214,150,40,0)'); q.addColorStop(.85, 'rgba(214,150,40,0)'); q.addColorStop(1, 'rgba(214,120,40,.55)'); x.fillStyle = q; x.fillRect(0, 0, w, h); for (let i = 0; i < 1300; i++) { x.fillStyle = `rgba(110,85,25,${.15 + Math.random() * .4})`; x.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); } }) })), netz(schlauch([[0, .97, 0], [.01, 1.1, 0], [.06, 1.22, 0]], .022, t => 1 + t * .4, 12), M.rinde), l); }
    if (n === 'tomate') { a(netz(naht(verform(wulst([[.001, .03], [.14, .02], [.36, .12], [.48, .36], [.42, .58], [.22, .7], [.08, .69], [.001, .65]], 72, 56), v => { const w = Math.atan2(v.z, v.x), q = 1 + (Math.abs(Math.cos(w * 3 + .4)) ** .6 - .7) * .09 * Math.min(1, v.y * 1.6); v.x *= q; v.z *= q; })), lack('#cf2415', { roughness: .22, bumpScale: .1 }))); for (let i = 0; i < 6; i++) { const l = netz(blatt(.3, .055, .02, '#6a9a3c', '#3f7a28'), blattM, 0, .69, 0); l.rotation.set(-1.35, i * 1.047, 0, 'YXZ'); a(l); } a(netz(schlauch([[0, .66, 0], [.01, .78, 0], [.05, .88, .01]], .024, () => 1, 10), gruen)); }
    if (n === 'melone') { const k = new T.Group(), h = new T.SphereGeometry(.62, 48, 30, 0, Math.PI); k.add(netz(h, new T.MeshPhysicalMaterial({ map: F.meloneR, roughness: .35, clearcoat: .5 }), 0, 0, 0).rotateY(Math.PI), netz(new T.CircleGeometry(.62, 56), new T.MeshPhysicalMaterial({ map: F.melone, roughness: .35, clearcoat: .6, clearcoatRoughness: .3, bumpMap: F.korn, bumpScale: 1 }), 0, 0, .002)); viele(15, (x, y, r, i) => { const s = netz(G.klein, M.pupille, x * .42, y * .42, .012, [.026, .042, .014]); s.rotation.z = Math.atan2(y, x) - Math.PI / 2; k.add(s); }); k.position.set(0, .62, 0); k.rotation.x = -.12; a(k); }
    if (n === 'keks') { const k = new T.Group(), e = naht(verform(wulst([[.001, -.06], [.38, -.055], [.465, -.01], [.44, .05], [.25, .085], [.001, .09]], 72, 60), v => { const q = f3(v.x * 5, v.y * 5, v.z * 5 + 3, 4) - .47; v.y += v.y > 0 ? q * .12 : 0; const l = 1 + q * .1; v.x *= l; v.z *= l; })); k.add(netz(e, mat('#c08142', { roughness: .92, bumpScale: 3 }))); viele(14, (x, z, r, i) => k.add(netz(G.fels[i % 4], lack('#3a1c0e', { roughness: .35 }), x * .38, .075 - r * .015, z * .38, [.062, .045, .055]).rotateY(i))); k.rotation.x = Math.PI / 2 - .22; k.position.y = .5; a(k); }
    if (n === 'kuchen') { const rip = e => naht(verform(e, v => { const w = Math.atan2(v.z, v.x), r = Math.hypot(v.x, v.z); if (r > .24) { const q = 1 + (Math.abs(Math.sin(w * 7 + v.y * 1.6)) - .5) * .15 * Math.min(1, (r - .24) * 5); v.x *= q; v.z *= q; } })); a(netz(rip(wulst([[.12, .1], [.2, .02], [.5, .02], [.58, .18], [.5, .4], [.33, .52], [.2, .49], [.13, .36], [.12, .1]], 112, 60)), mat('#a8642a', { roughness: .8, bumpScale: 2 })), netz(rip(wulst([[.13, .38], [.2, .505], [.33, .54], [.44, .485], [.49, .43]], 112, 30)), new T.MeshPhysicalMaterial({ color: '#fffaf0', roughness: .35, clearcoat: .6, side: T.DoubleSide }))); for (let i = 0; i < 14; i++) { const w = i * .4488 + .2, l = .07 + (i * 7 % 5) * .025; a(netz(kapsel, M.weiss, Math.cos(w) * .515, .4 - l * .4, Math.sin(w) * .515, [.05, l, .04])); } viele(34, (x, z, r, i) => { const w = i * 2.4, q = .23 + (i % 5) * .045; a(netz(kapsel, mat(['#d9364a', '#3f8fd0', '#f0b429', '#4fa045'][i % 4], { map: null }), Math.cos(w) * q, .545, Math.sin(w) * q, [.011, .022, .011]).rotateZ(1.5).rotateY(i)); }); }
    if (n === 'torte') { const teig = new T.MeshStandardMaterial({ map: F.porenF, bumpMap: F.poren, bumpScale: 3, color: '#e8b878', roughness: .95 }), sahne = mat('#fff6ea', { roughness: .5, map: null, bumpScale: .4 }), rosa = mat('#e58a9c', { map: null }); a(netz(G.zyl, keramik('#f4f0e6'), 0, .02, 0, [.66, .03, .66]), netz(G.zyl, teig, 0, .12, 0, [.52, .16, .52]), netz(G.zyl, rosa, 0, .23, 0, [.53, .06, .53]), netz(G.zyl, teig, 0, .33, 0, [.52, .15, .52]), netz(naht(verform(new T.CylinderGeometry(.54, .54, .1, 72, 2), v => { if (v.y < .04) v.y -= Math.max(0, Math.sin(Math.atan2(v.z, v.x) * 11)) * .06; })), sahne, 0, .45, 0)); const tupf = naht(verform(wulst([[.09, 0], [.1, .03], [.06, .08], [.02, .13], [.001, .15]], 40, 20), v => { const w = Math.atan2(v.z, v.x) + v.y * 14, q = 1 + Math.cos(w * 6) * .16; v.x *= q; v.z *= q; })), beere = wulst([[.001, 0], [.03, .015], [.065, .09], [.055, .14], [.001, .16]], 24, 20), bm = lack('#c81e24', { bumpMap: F.haut, bumpScale: 3, roughness: .3 }); for (let i = 0; i < 9; i++) { const w = i * .698, x = Math.cos(w) * .41, z = Math.sin(w) * .41; a(netz(tupf, sahne, x, .5, z), netz(beere, bm, x, .57, z)); } a(netz(G.zyl, new T.MeshStandardMaterial({ color: '#4a8fd0', roughness: .6 }), 0, .66, 0, [.032, .34, .032]), netz(G.zyl, M.pupille, 0, .85, 0, [.006, .06, .006])); const f = netz(G.kugel, new T.MeshBasicMaterial({ color: '#fff0b0' }), 0, .92, 0, [.025, .06, .025]), s = W.schein('#ffae3c', .45, .8); s.position.y = .92; a(f, s); }
    if (n === 'hut') { const h = HUETE.zylinder(); h.scale.setScalar(.9); a(h); }
    if (n === 'rakete') { const h = W.rakete(); h.scale.setScalar(.22); h.position.y = .18; a(h); }
    if (n === 'monster') { const h = W.monster(3); h.scale.setScalar(.5); a(h); }
    return g;
  }
  W.kenntDing = n => 'eis brot fisch kaese apfel banane ei moehre saft milch nudeln salat suppe reis wurst birne tomate melone keks kuchen torte hut rakete monster'.split(' ').includes(n);
  W.schluessel = t => t.toLowerCase().replace('ä', 'ae').replace('ö', 'oe').replace('ü', 'ue');
  W.dose = (text, farbe) => { const g = new T.Group(); g.add(netz(G.zyl, M.metall, 0, .5, 0, [.5, 1, .5]), netz(G.ring, M.metall, 0, 1, 0, [.47, .47, .25]).rotateX(Math.PI / 2)); const e = new T.CylinderGeometry(.515, .515, .66, 40, 1, true, -1.15, 2.3); g.add(new T.Mesh(e, new T.MeshStandardMaterial({ map: W.textur(text, { w: 512, h: 300, bg: farbe }), roughness: .5 }))); g.children[2].position.y = .5; const r = netz(new T.CylinderGeometry(.514, .514, .66, 40, 1, true, 1.15, Math.PI * 2 - 2.3), mat(farbe), 0, .5, 0); g.add(r); return g; };
  let wurfTorte = null;
  W.torte = () => { if (!wurfTorte) { const g = wurfTorte = new T.Group(); const sahne = real('#fff6ea', { roughness: .5, map: null }); g.add(netz(wulst([[.001, 0], [.36, 0], [.47, .17], [.44, .2], [.38, .14], [.001, .14]], 48, 40), real('#b8732f', { roughness: .85, bumpScale: 2 })), netz(naht(verform(new T.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), v => { const w = Math.atan2(v.z, v.x) + v.y * 5, q = 1 + Math.cos(w * 7) * .07 * (1 - v.y * .6); v.x *= q; v.z *= q; v.y *= 1 + Math.sin(v.y * 16) * .03; })), sahne, 0, .15, 0, [.4, .3, .4]), netz(G.kugel, lack('#b8141c', { roughness: .15 }), 0, .5, 0, .085)); g.traverse(o => { if (o.geometry) o.geometry.fest = true; if (o.material) o.material.fest = true; }); } return wurfTorte.clone(); };
  const sternForm = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .22 : .5, a = i * Math.PI / 5 + Math.PI / 2; sternForm[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const sternGeo = new T.ExtrudeGeometry(sternForm, { depth: .12, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2 }); sternGeo.center(); sternGeo.fest = true;
  W.stern = () => netz(sternGeo, M.stern);

  /* ---------- Teilchen ---------- */
  W.puff = (pos, farbe, n = 12, wucht = 2, groesse = .2) => { const m = new T.MeshStandardMaterial({ color: farbe, transparent: true, roughness: .35 }); for (let i = 0; i < n; i++) { const q = new T.Mesh(G.klein, m); q.position.copy(pos); q.v = V(rnd(-1, 1), rnd(-.2, 1.4), rnd(-.4, 1)).multiplyScalar(wucht); q.r = rnd(.4, 1.1) * groesse; q.l = 1; S.add(q); staub.push(q); } };
  /* Rauch und Staubwolken aus weichen Flecken */
  W.rauch = (pos, farbe, n = 10, wucht = 1.5, groesse = 1) => { for (let i = 0; i < n; i++) { const q = new T.Sprite(new T.SpriteMaterial({ map: F.schein, color: farbe, transparent: true, opacity: .5, depthWrite: false })); q.position.copy(pos); q.v = V(rnd(-1, 1), rnd(-.1, .7), rnd(-.6, .8)).multiplyScalar(wucht); q.r = rnd(.6, 1.3) * groesse; q.l = 1; q.weich = 1; S.add(q); staub.push(q); } };
  W.explosion = (pos, g = 1, stuecke = true) => {
    [['#ffffff', 5, .28], ['#ffb03c', 7, .55], ['#ff4a12', 9, .8]].forEach(([c, r, d]) => { const q = new T.Sprite(new T.SpriteMaterial({ map: F.schein, color: c, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false })); q.position.copy(pos); S.add(q); q.blitz = r * g; q.l = 1; q.d = d; q.v = V(); staub.push(q); });
    W.rauch(pos, '#5a4a44', 7, 1.8 * g, 1.7 * g); for (let i = 0; i < 16; i++) { const q = W.schein('#ffc05a', .3, 1); q.position.copy(pos); q.v = V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(4, 10) * g); q.r = rnd(.14, .34); q.l = 1; q.funke = 1; S.add(q); staub.push(q); }
    if (stuecke) for (let i = 0; i < 9; i++) { const q = new T.Mesh(G.fels[i % 4], M.asteroid); q.position.copy(pos); q.v = V(rnd(-1, 1), rnd(-.7, 1), rnd(-.6, 1)).normalize().multiplyScalar(rnd(2.5, 6) * g); q.r = rnd(.12, .34) * g; q.l = 1.3; q.stueck = V(rnd(-6, 6), rnd(-6, 6), 0); S.add(q); staub.push(q); }
  };
  W.konfetti = pos => ['#ff6f9c', '#ffd23f', '#4ccbe6', '#7be08a'].forEach(c => W.puff(pos, c, 8, 4, .1));

  /* ---------- Kulissen ---------- */
  const luft = (farbe, r) => { const m = new T.Mesh(G.kugel, new T.ShaderMaterial({ uniforms: { c: { value: new T.Color(farbe) } }, vertexShader: 'varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=dot(n,normalize(-p.xyz));gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;varying float f;void main(){float a=pow(clamp(f+1.,0.,1.),1.)*pow(clamp(-f*1.9,0.,1.),2.2);gl_FragColor=vec4(c*a,a);}', side: T.BackSide, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); m.scale.setScalar(r * 1.16); return m; };
  const planet = (name, x, y, z, r, o = {}) => { const g = new T.Group(); g.position.set(x, y, z); const k = new T.Mesh(new T.SphereGeometry(r, 64, 40), new T.MeshStandardMaterial({ map: tex(name), bumpMap: name === 'erde' ? null : tex(name), bumpScale: 4, roughness: .95, fog: false, color: o.farbe || '#fff', emissive: '#fff', emissiveMap: tex(name), emissiveIntensity: .05 })); k.rotation.set(.3, o.dreh || 0, .2); g.add(k); g.kugel = k; if (o.luft) g.add(luft(o.luft, r)); if (o.ring) { const q = new T.RingGeometry(r * 1.35, r * 2.3, 96, 1), u = q.attributes.uv, p = q.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) / r - 1.35) / .95, .5); const t = malen(256, 4, (c, w, h) => { for (let i = 0; i < w; i++) { const d = .25 + .6 * wolken(i / w, .3, 18, 3) * (Math.abs(i / w - .62) < .03 ? .1 : 1.4); c.fillStyle = `rgba(226,205,170,${Math.min(.95, d)})`; c.fillRect(i, 0, 1, h); } }); const m = new T.Mesh(q, new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide, fog: false, depthWrite: false })); m.rotation.set(1.25, .35, 0); g.add(m); } return g; };
  const sterne = (n, unten) => { const p = [], c = []; for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), h = rnd(unten ? -1 : .02, 1), r = Math.sqrt(1 - h * h), q = Math.random() ** 3 * .9 + .15; p.push(Math.cos(a) * r * 86, h * 86, Math.sin(a) * r * 86); const w = Math.random(); c.push(q * (w < .3 ? 1 : .85), q * .92, q * (w > .5 ? 1 : .8)); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return new T.Points(g, new T.PointsMaterial({ vertexColors: true, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, depthWrite: false, toneMapped: false })); };
  function himmel(nr, raum) {
    const g = new T.Group();
    if (raum || nr === 3) {
      const d = new T.Mesh(new T.SphereGeometry(92, 48, 32), new T.MeshBasicMaterial({ map: tex('milch'), side: T.BackSide, fog: false, depthWrite: false, toneMapped: false, color: '#77778a' })); d.rotation.set(raum ? -.75 : .5, 1.62, raum ? .55 : .35, 'YXZ'); g.add(d, sterne(1500, raum));
      if (raum) g.add(planet(['io', 'erde', 'europa', 'ganymed'][nr], -13, -25, -62, 9, { luft: ['#ffb060', '#5aa8ff', '#9fd8ff', '#cfd6e6'][nr], dreh: 2 }), planet(['ganymed', 'io', 'io', 'erde'][nr], 17, -36, -66, 5, { ring: nr !== 3, luft: '#ffd9a0', dreh: 1 }), planet('mond', 44, -20, -62, 6), planet('europa', -50, -34, -56, 7, { luft: '#9fd8ff', farbe: '#ffd9b8' }));
      else g.add(planet('erde', 12, 19, -60, 6.5, { luft: '#5aa8ff', dreh: 2.4 }));
    } else {
      const d = new T.Mesh(new T.SphereGeometry(90, 40, 20, Math.PI, Math.PI, Math.PI * .16, Math.PI * .36), new T.MeshBasicMaterial({ map: tex('himmel' + nr), side: T.BackSide, fog: false, depthWrite: false, toneMapped: false })); d.scale.x = -1; d.material.side = T.DoubleSide; g.add(d);
      const oben = new T.Mesh(new T.SphereGeometry(91, 24, 16), new T.MeshBasicMaterial({ color: ['#6f6f9c', '#3f6f9c', '#7f97ad'][nr], side: T.BackSide, fog: false, depthWrite: false, toneMapped: false })); oben.renderOrder = -2; d.renderOrder = -1; g.add(oben);
      if (nr === 0) g.add(planet('ganymed', 20, 34, -72, 6, { ring: true, farbe: '#e8c9c4' })); if (nr === 1) g.add(planet('mond', -19, 36, -72, 5, { farbe: '#cfe0f0' })); if (nr === 2) g.add(planet('io', 19, 33, -70, 6, { luft: '#cfe4ff', farbe: '#e8dccf' }));
    }
    return g;
  }
  const NEBEL = ['#c98a70', '#a9c4d8', '#d9d2c4', '#07090f'];
  const grund = nr => new T.MeshStandardMaterial({ map: tex('boden' + nr, 13, 10), normalMap: tex('boden' + nr + 'n', 13, 10, false), normalScale: new T.Vector2(1.3, 1.3), vertexColors: true, roughness: nr === 2 ? .7 : .97 });
  const kakteen = [0, 1].map(q => { const g = naht(verform(wulst([[.001, 0], [.2, .02], [.24, .4], [.24, 1], [.16, 1.25], [.001, 1.32]], 60, 40), v => { const w = Math.atan2(v.z, v.x), k = 1 + (Math.abs(Math.cos(w * 6)) - .5) * .22; v.x *= k; v.z *= k; })); g.fest = true; return g; });
  function boden(nr) {
    const g = new T.Group(), geo = new T.PlaneGeometry(100, 88, 120, 104); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -19);
    const p = geo.attributes.position, col = [], loch = Array.from({ length: 15 }, () => [rnd(-26, 26), rnd(-34, -5), rnd(1, 3.6)]).filter(q => Math.abs(q[0]) > q[2] + 4 || q[1] < -9);
    const hoehe = (x, z0) => { const z = Math.min(z0, 1), fern = Math.min(1, Math.max(0, (Math.hypot(x * .72, z - 1) - 6.5) / 10)), f = fern * fern * (3 - 2 * fern); let h = f * ((f3(x * .085 + nr * 9, 2, z * .085, 5) - .28) * [8.5, 7.5, 9, 6.5][nr]) + (f3(x * .7, 1, z * .7, 3) - .45) * .14 * Math.min(1, .35 + fern); if (nr === 0) h += f * Math.abs(Math.sin(x * .22 + z * .1)) * .9; if (nr === 3) loch.forEach(([a, b, r]) => { const d = Math.hypot(x - a, z - b) / r; if (d < 1) h -= (1 - d * d) * r * .32; else if (d < 1.4) h += (1.4 - d) * r * .22; }); return h - Math.max(0, -z - 26) * .12; };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = hoehe(x, z); p.setY(i, h); const q = Math.min(1.25, .78 + h * .09 + (f3(x * .3, 5, z * .3, 3) - .45) * .5); col.push(q * [1.06, 1, 1, 1][nr], q * [.94, 1, 1.01, 1][nr], q * [.84, .95, 1.05, 1.02][nr]); }
    geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); const m = new T.Mesh(geo, grund(nr)); m.receiveShadow = true; g.add(m);
    const stein = [M.fels, M.moos, M.fels, M.asteroid][nr], belegt = [], ort = (i, n0 = 4.2, w = 11, ra = .5) => { const s = i % 2 ? 1 : -1; for (let v = 0; v < 60; v++) { const x = s * (n0 + ra * .5 + Math.random() ** 1.4 * (w + v * .1)), z = rnd(-15, -.5); if (belegt.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + ra + .08)) continue; belegt.push([x, z, ra]); return [x, hoehe(x, z), z]; } return [0, -50, 0]; }, streu = (o, id) => { o.streu = id; return o; };
    for (let i = 0; i < 26; i++) { const q = Math.random() ** 2 * 1.3 + .22, [x, y, z] = ort(i, 4.2, 11, q * 1.05), n = netz(G.fels[i % 4], stein, x, y + q * .12, z, [q, q * .72, q * .85]); n.rotation.set(rnd(-.4, .4), rnd(0, 6), rnd(-.4, .4)); g.add(streu(n, 's' + i)); if (nr === 2 && q > .5) g.add(streu(netz(G.fels[(i + 1) % 4], M.weiss, x, y + q * .36, z, [q * .84, q * .52, q * .72]), 's' + i)); }
    const kies = Array.from({ length: 240 }, (_, i) => { const x = rnd(-13, 13), z = rnd(-13, 4.5), q = rnd(.02, .09); return { p: [x, hoehe(x, z) + q * .3, z], r: [i, i * 2, i * 3], s: [q, q * .7, q] }; }); g.add(instanzen(new T.IcosahedronGeometry(1, 1), stein, kies));
    if (nr === 0) for (let i = 0; i < 9; i++) { const q = rnd(.8, 1.7), [x, y, z] = ort(i, 4.8, 11, q * .55), c = real('#5c7f3c', { roughness: .8, bumpScale: 1.5 }), k = new T.Group(); k.add(netz(kakteen[0], c)); if (i % 3) [-1, 1].forEach(s => { const e = netz(schlauch([[0, 0, 0], [s * .34, .02, 0], [s * .42, .18, 0], [s * .42, .5, 0]], .1, t => t > .9 ? Math.sqrt(Math.max(.02, 1 - ((t - .9) * 10) ** 2)) : 1, 26, .06), c, s * .14, .5 + s * .1, 0); k.add(e); }); k.position.set(x, y - .05, z); k.scale.setScalar(q); k.rotation.y = rnd(0, 6); g.add(streu(k, 'k' + i)); }
    if (nr === 1) { const halm = new T.ConeGeometry(.5, 1, 3, 1); halm.translate(0, .5, 0); g.add(instanzen(halm, mat('#fff', { roughness: .8, side: T.DoubleSide }), Array.from({ length: 1500 }, (_, i) => { const b = Math.floor(i / 12), s = b % 2 ? 1 : -1, bx = s * (3 + (b * 37 % 100) / 100 * 10), bz = -13 + (b * 61 % 100) / 100 * 15, x = bx + rnd(-.3, .3), z = bz + rnd(-.3, .3); return { p: [x, hoehe(x, z) - .02, z], r: [rnd(-.35, .35), rnd(0, 6), rnd(-.35, .35)], s: [.035, rnd(.2, .55), .035], c: ['#5f8a2a', '#87a83a', '#48701f'][i % 3] }; })));
      for (let i = 0; i < 12; i++) { const q = rnd(.5, 1.5), [x, y, z] = ort(i, 4.4, 11, q * .58), k = new T.Group(); k.add(netz(wulst([[.17, 0], [.12, .2], [.09, .7], [.1, 1]], 24, 20), real('#e9dec4', { bumpScale: 2 })), netz(naht(verform(wulst([[.001, 1.28], [.2, 1.25], [.45, 1.08], [.55, .92], [.5, .9], [.3, .97], [.08, .98]], 40, 40), v => { const n = 1 + (f3(v.x * 3, v.y * 3, v.z * 3) - .47) * .12; v.x *= n; v.z *= n; })), lack('#a8281a', { roughness: .35, side: T.DoubleSide }))); for (let j = 0; j < 14; j++) { const w = j * 2.4, r = .08 + Math.sqrt(j / 14) * .36; k.add(netz(G.fels[j % 4], M.weiss, Math.cos(w) * r, 1.285 - r * r * 1.35, Math.sin(w) * r, [.045, .022, .045])); } k.position.set(x, y - .04, z); k.scale.setScalar(q); k.rotation.set(rnd(-.14, .14), rnd(0, 6), rnd(-.14, .14)); g.add(streu(k, 'p' + i)); } }
    if (nr === 2 || nr === 3) { const kr = new T.MeshPhysicalMaterial(nr === 2 ? { color: '#a8d8ee', roughness: .08, clearcoat: 1, transparent: true, opacity: .82, flatShading: true, emissive: '#1a5a7a', emissiveIntensity: .25 } : { color: '#6a8cff', roughness: .1, clearcoat: 1, flatShading: true, emissive: '#2a4cff', emissiveIntensity: .7 }), spitz = new T.CylinderGeometry(.6, 1, 1, 6); for (let i = 0; i < (nr === 2 ? 10 : 6); i++) { const [x, y, z] = ort(i, 4.6, 11, .85), k = new T.Group(); for (let j = 0; j < 6; j++) { const h = rnd(.4, 1.5), d = rnd(.1, .2), n = netz(spitz, kr, 0, h / 2, 0, [d, h, d]), s = netz(new T.ConeGeometry(.6, 1, 6), kr, 0, h + d * .7, 0, [d, d * 1.4, d]), u = new T.Group(); u.add(n, s); u.position.set(rnd(-.35, .35), -.1, rnd(-.35, .35)); u.rotation.set(rnd(-.5, .5), rnd(0, 6), rnd(-.5, .5)); k.add(u); } if (nr === 3) { const s = W.schein('#4a6aff', 3, .5); s.position.y = .6; k.add(s); } k.position.set(x, y, z); g.add(streu(k, 'e' + i)); } }
    return g;
  }
  /* Staub, Pollen, Schnee oder Funken in der Luft */
  function luftTeilchen(nr) {
    const n = [60, 90, 260, 70][nr], g = new T.BufferGeometry(), p = new Float32Array(n * 3), q = new Float32Array(n * 2); for (let i = 0; i < n; i++) { p.set([rnd(-9, 9), rnd(0, 8), rnd(-9, 5)], i * 3); q.set([Math.random() * 6.28, rnd(.5, 1.5)], i * 2); } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('q', new T.BufferAttribute(q, 2));
    const art = [['#ffdca0', 4, .15, .3], ['#fdffc0', 5, .12, .4], ['#ffffff', 7, -.55, .9], ['#9ab8ff', 6, .1, .8]][nr];
    const m = new T.ShaderMaterial({ uniforms: { z: zeitU, c: { value: new T.Color(art[0]) }, g: { value: art[1] }, v: { value: art[2] }, a: { value: art[3] } }, transparent: true, depthWrite: false, blending: nr === 2 ? T.NormalBlending : T.AdditiveBlending,
      vertexShader: 'attribute vec2 q;uniform float z,g,v;varying float f;void main(){vec3 p=position;p.y=mod(p.y+z*v*q.y,8.);p.x+=sin(z*.5*q.y+q.x)*.6;p.z+=cos(z*.37*q.y+q.x)*.4;vec4 e=modelViewMatrix*vec4(p,1.);f=(.55+.45*sin(z*1.7*q.y+q.x*3.))*smoothstep(0.,.8,p.y)*smoothstep(8.,6.5,p.y);gl_PointSize=g*q.y*11./-e.z*1.6;gl_Position=projectionMatrix*e;}', fragmentShader: 'uniform vec3 c;uniform float a;varying float f;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,smoothstep(.5,.05,d)*f*a);}' });
    const o = new T.Points(g, m); o.frustumCulled = false; return o;
  }
  /* faserige Wolke: viele weiche Tupfer entlang verbogener Bahnen */
  const nebelT = [], nebelBild = k => nebelT[k] = nebelT[k] || malen(512, 512, (x, w) => { x.clearRect(0, 0, w, w); x.globalCompositeOperation = 'lighter'; for (let s = 0; s < 46; s++) { let a = Math.random() * 6.28, r = Math.random() * 90, u = w / 2 + Math.cos(a) * r, v = w / 2 + Math.sin(a) * r * .7, dr = rnd(-.09, .09); for (let i = 0; i < 46; i++) { a += dr + rnd(-.16, .16); u += Math.cos(a) * 5; v += Math.sin(a) * 4; const e = Math.hypot(u - w / 2, (v - w / 2) * 1.2) / (w / 2), q = Math.max(0, 1 - e * 1.12); if (!q) break; const R = 6 + 40 * Math.random() * q, g = x.createRadialGradient(u, v, 0, u, v, R); g.addColorStop(0, `rgba(255,255,255,${.045 * q})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(u - R, v - R, R * 2, R * 2); } } });
  /* farbige Nebel im Weltall */
  function nebel(nr) { const g = new T.Group(), f = [['#7a2fa0', '#2a5fc0', '#c04a6a'], ['#1f7a90', '#5a3ab0', '#2f9a7a'], ['#2f5fc0', '#8a4fc0', '#3fa0c0'], ['#a03a5a', '#5a3aa0', '#c07a3a']][nr]; for (let i = 0; i < 24; i++) { const m = new T.SpriteMaterial({ map: nebelBild(i % 3), color: f[i % 3], transparent: true, opacity: rnd(.3, .6), blending: T.AdditiveBlending, depthWrite: false, fog: false, rotation: rnd(0, 6) }), q = new T.Sprite(m); q.position.set(rnd(-46, 46), rnd(-52, -4), -74); q.scale.set(rnd(22, 52), rnd(14, 34), 1); g.add(q); } return g; }
  /* Lichterkette zwischen Punkten */
  const LAMPE = ['#ffcf6a', '#ff7a5a', '#7adfff', '#9aff8a', '#ff8ad0'];
  W.lichterkette = (von, nach, hang = .5, n = 9) => { const g = new T.Group(), pt = Array.from({ length: 21 }, (_, i) => { const t = i / 20; return [von.x + (nach.x - von.x) * t, von.y + (nach.y - von.y) * t - Math.sin(t * Math.PI) * hang, von.z + (nach.z - von.z) * t]; }); g.add(netz(schlauch(pt, .014, () => 1, 40), M.dunkel)); for (let i = 1; i <= n; i++) { const t = i / (n + 1), f = LAMPE[i % 5], x = von.x + (nach.x - von.x) * t, y = von.y + (nach.y - von.y) * t - Math.sin(t * Math.PI) * hang, z = von.z + (nach.z - von.z) * t, b = netz(G.klein, birne(f), x, y - .12, z, [.062, .082, .062]); b.castShadow = false; const s = W.schein(f, .5, .5); s.position.copy(b.position); g.add(netz(G.zyl, M.dunkel, x, y - .035, z, [.03, .06, .03]), b, s); } return g; };
  const birnen = new Map(), birne = f => { if (!birnen.has(f)) birnen.set(f, Object.assign(new T.MeshBasicMaterial({ color: new T.Color(f).multiplyScalar(2.2) }), { fest: true })); return birnen.get(f); }; W.birne = birne;
  /* Holzpfosten, Kiste, Fass, Teller */
  W.pfosten = (h = 3, d = .09) => { const g = new T.Group(); g.add(netz(G.zyl, M.rinde, 0, h / 2, 0, [d, h, d]), netz(G.kugel, M.gelb, 0, h + .02, 0, d * 1.3)); return g; };
  W.kiste = (b = .8) => { const g = new T.Group(); g.add(netz(W.box(b, b * .8, b, .03), M.holz, 0, b * .4, 0)); [-1, 1].forEach(s => { g.add(netz(W.box(b * 1.04, b * .12, b * 1.04, .02), M.rinde, 0, b * (.4 + s * .33), 0)); }); return g; };
  W.fass = (h = 1) => { const g = new T.Group(); g.add(netz(wulst([[.0001, 0], [.3, 0], [.38, .3], [.4, .5], [.38, .7], [.3, 1], [.0001, 1]].map(([a, b]) => [a * h, b * h]), 36, 40), M.holz)); [.16, .5, .84].forEach(y => g.add(netz(G.ring, M.stahl, 0, y * h, 0, [(.355 + (y === .5 ? .045 : 0)) * h, (.355 + (y === .5 ? .045 : 0)) * h, .2 * h]).rotateX(Math.PI / 2))); return g; };
  let tellerG = null; W.teller = () => { tellerG = tellerG || Object.assign(wulst([[.0001, .03], [.36, .03], [.42, .05], [.58, .11], [.63, .14], [.62, .155], [.56, .13], [.4, .075], [.0001, .055]], 64, 50), { fest: true }); const n = netz(tellerG, M.porzellan); const g = new T.Group(); g.add(n, netz(G.ring, M.randblau, 0, .148, 0, [.6, .6, .07]).rotateX(Math.PI / 2)); return g; };
  /* Leuchtschild */
  W.neon = (text, b = 3, farbe = '#ff6a4a') => { const g = new T.Group(), t = malen(1024, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = '170px Lilita, Andika, sans-serif'; const m = Math.min(1, w * .9 / x.measureText(text).width); x.font = `${170 * m}px Lilita, Andika, sans-serif`; x.textAlign = 'center'; x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.lineWidth = 14; x.strokeText(text, w / 2, h * .5 + 60 * m); x.globalCompositeOperation = 'destination-out'; x.fillText(text, w / 2, h * .5 + 60 * m); }); const q = new T.Mesh(new T.PlaneGeometry(b * .94, b * .235), new T.MeshBasicMaterial({ map: t, color: new T.Color(farbe).multiplyScalar(3), transparent: true })); q.position.z = .1; g.add(netz(W.box(b, b * .27, .14, .06), M.dunkel), q); const s = W.schein(farbe, b * 1.1, .22); s.scale.y = b * .55; s.position.z = .3; g.add(s); g.tick = () => { q.material.opacity = Math.sin(W.zeit * 37) > .985 ? .35 : 1; }; leben.push(g); return g; };
  /* Topfpflanze */
  W.pflanze = () => { const g = new T.Group(), gr = new T.MeshPhysicalMaterial({ color: '#3f9a3c', roughness: .45, clearcoat: .3, side: T.DoubleSide }); g.add(netz(wulst([[.0001, 0], [.2, 0], [.27, .34], [.3, .36], [.3, .42], [.25, .42], [.24, .36], [.0001, .35]], 40, 40), lack('#e8743c', { roughness: .5 }))); const bl = new T.SphereGeometry(1, 16, 12); for (let i = 0; i < 15; i++) { const a = i * 2.4, n = .35 + (i % 5) * .22, q = netz(bl, gr, Math.sin(a) * n * .3, .5 + (1.4 - n) * .3, Math.cos(a) * n * .3, [.085, .3, .02]); q.rotation.set(n * .95, a, 0, 'YXZ'); g.add(q); } [[.1, .98, .12, '#ff6f9c'], [-.16, .9, .1, '#ffd23f']].forEach(([x, y, z, f]) => { for (let k = 0; k < 6; k++) g.add(netz(G.klein, lack(f), x + Math.cos(k * 1.047) * .07, y + Math.sin(k * 1.047) * .07, z, [.045, .045, .025])); g.add(netz(G.klein, M.gelb, x, y, z + .02, .035)); }); return g; };
  /* Kreidetafel mit Speisekarte */
  W.karte = (zeilen, b = 1.3) => { const g = new T.Group(), t = malen(512, 640, (x, w, h) => { x.fillStyle = '#22302c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .03})`; x.fillRect(Math.random() * w, Math.random() * h, 60 * Math.random(), 3); } x.textAlign = 'center'; zeilen.forEach((z, i) => { x.fillStyle = ['#ffe08a', '#f4f4ec', '#ffb0a0', '#b8f0c0'][i % 4]; x.font = `${i ? 52 : 74}px Lilita, Andika, sans-serif`; x.fillText(z, w / 2, 110 + i * 96); }); }); const q = new T.Mesh(new T.PlaneGeometry(b * .9, b * 1.12), new T.MeshStandardMaterial({ map: t, roughness: .95 })); q.position.z = .052; g.add(netz(W.box(b, b * 1.24, .09, .03), M.holz), q); return g; };
  /* Kraterrand im Boden des Planeten */
  W.krater = nr => { const g = netz(naht(verform(wulst([[.78, -.12], [.85, .1], [.95, .19], [1.1, .13], [1.35, .0], [1.5, -.05]], 72, 30), v => { v.y += (f3(v.x * 4, v.y, v.z * 4, 4) - .47) * .22; })), new T.MeshStandardMaterial({ map: tex('boden' + nr, 4, .6), normalMap: tex('boden' + nr + 'n', 4, .6, false), roughness: .97, color: ['#e8cfae', '#e6eddc', '#f0f5ff', '#e6e6ea'][nr], side: T.DoubleSide })); return g; };

  /* Bühne: bleibt stehen, solange dasselbe Spiel weiterläuft */
  const raus = o => { o.traverse(n => { if (n.geometry && !n.geometry.fest) n.geometry.dispose(); const m = n.material; if (m && !m.fest) { if (m.map && !m.map.fest) m.map.dispose(); m.dispose(); } }); o.parent?.remove(o); };
  W.leer = g => [...g.children].forEach(raus);
  /* Nichts wächst durch Fässer, Kisten, Krater oder Podeste: was im Weg steht, kommt weg */
  function aufraeumen(b, bod, vorher) {
    b.g.updateMatrixWorld(true); const kasten = [], q = new T.Box3(), m = new T.Matrix4(), v = V(), leer = new T.Matrix4().makeScale(0, 0, 0);
    b.g.children.forEach(o => { if (!vorher.has(o) && !o.isLight) { const k = new T.Box3().setFromObject(o); if (!k.isEmpty() && k.min.y < 2.2) kasten.push(k.expandByScalar(.06)); } });
    const weg = new Set(); bod.children.forEach(o => { if (o.streu) { q.setFromObject(o); if (kasten.some(k => k.intersectsBox(q))) weg.add(o.streu); } });
    [...bod.children].forEach(o => { if (o.streu && weg.has(o.streu)) bod.remove(o); else if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); v.setFromMatrixPosition(m); if (kasten.some(k => k.containsPoint(v))) o.setMatrixAt(i, leer); } o.instanceMatrix.needsUpdate = true; } });
  }
  W.buehne = (name, planet, bau) => {
    W.zeiger = {}; fahrten = [];
    if (buehne?.name === name + planet) { W.leer(buehne.auf); buehne.tick = null; W.passe(); return buehne; }
    if (buehne) raus(buehne.g); staub.forEach(q => S.remove(q)); staub = [];
    const nr = planet % 4, pal = W.PALETTEN[nr], raum = name === 'flug', b = buehne = { name: name + planet, g: new T.Group(), auf: new T.Group(), pal, nr };
    S.add(b.g); b.himmel = himmel(nr, raum); b.g.add(b.himmel, b.auf); const bod = raum ? null : boden(nr); if (bod) b.g.add(bod);
    b.unscharf = raum ? 0 : 1; if (NB.ende) { NB.ende.uniforms.schatten.value.set(STIMMUNG[nr][0]); NB.ende.uniforms.licht.value.set(STIMMUNG[nr][1]); } S.fog = raum ? null : new T.Fog(NEBEL[nr], nr === 3 ? 40 : 16, nr === 3 ? 90 : 62); licht(nr, raum);
    if (!raum) b.g.add(luftTeilchen(nr)); else b.g.add(nebel(nr)); b.blick = { w: 6, h: 6, ziel: V(0, 2, 0), hoch: .22 }; const vorher = new Set(b.g.children); bau(b); if (bod) aufraeumen(b, bod, vorher); W.passe(); return b;
  };
  /* Kamera so stellen, dass der Bereich w x h um das Ziel immer ganz zu sehen ist */
  W.passe = () => {
    if (!buehne) return; const c = R.domElement, w = innerWidth, h = innerHeight; R.setSize(w, h, false); nbGroesse(); K.aspect = w / h;
    const flach = h < 520, b = { ...buehne.blick }; if (flach) { b.h *= 1.24; b.ziel = b.ziel.clone().add(V(0, b.h * .085, 0)); } const tan = Math.tan(K.fov * Math.PI / 360), d = Math.max(b.h / 2 / tan, b.w / 2 / (tan * K.aspect));
    K.position.set(b.ziel.x, b.ziel.y + Math.sin(b.hoch) * d, b.ziel.z + Math.cos(b.hoch) * d); K.lookAt(b.ziel); const seite = K.aspect > 1.1 && b.quer; if (seite) K.setViewOffset(w, h, -w * b.quer, 0, w, h); else K.clearViewOffset(); K.updateProjectionMatrix(); W.hochkant = K.aspect < .8;
    W.halbBreite = tan * d * K.aspect; W.kam0 = K.position.clone(); buehne.fokus = d + 1.2;
  };
  W.wackel = 0;

  /* ---------- Zeiger ---------- */
  const ray = new T.Raycaster(), p2 = new T.Vector2(); W.zeiger = {};
  const strahl = e => { p2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(p2, K); return ray; };
  W.treffer = (e, liste) => { strahl(e); let best = null, bd = 1e9; const v = V(); for (const o of liste) { o.getWorldPosition(v); if (o.mitte) v.y += o.mitte; const d = ray.ray.distanceToPoint(v); if (d < (o.griff || .7) && d < bd) { bd = d; best = o; } } return best; };
  W.aufEbene = (e, z) => { strahl(e); return ray.ray.intersectPlane(new T.Plane(V(0, 0, 1), -z), V()) || V(0, 0, z); };
  /* Bildschirmpunkt eines Objekts, z. B. für den Zeigefinger */
  W.schirm = p => { const v = p.clone().project(K); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; };

  const UMGEBUNG = {}; let hemi, kante;
  /* Licht passend zum Himmel: Spiegelungen kommen aus dem echten Himmelsfoto */
  function licht(nr, raum) {
    const dunkel = raum || nr === 3, k = dunkel ? 'raum' : 'licht' + nr;
    if (!UMGEBUNG[k]) { const pm = new T.PMREMGenerator(R); if (dunkel) UMGEBUNG[k] = pm.fromScene(new T.RoomEnvironment(), .04).texture; else { const t = new T.Texture(roh[k]); t.mapping = T.EquirectangularReflectionMapping; t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; UMGEBUNG[k] = pm.fromEquirectangular(t).texture; } pm.dispose(); }
    S.environment = UMGEBUNG[k]; S.environmentIntensity = dunkel ? .42 : [.92, .95, .8][nr];
    sonne.color.set(raum ? '#fff4e2' : ['#ffd2a0', '#fff2d8', '#ffeacc', '#fff6e8'][nr]); sonne.intensity = raum ? 3.6 : [3.7, 3.6, 3, 4][nr];
    kante.color.set(raum ? '#7fa8ff' : ['#ff7a4a', '#bfe0ff', '#ffe0b0', '#5a86ff'][nr]); kante.intensity = raum ? 2.8 : 3.1; hemi.intensity = dunkel ? .25 : .35;
  }
  /* kleines Porträt für Knöpfe und Anzeigen */
  const bilder = new Map();
  W.portrait = i => {
    i %= 12; if (bilder.has(i)) return bilder.get(i); const q = 144, sz = new T.Scene(), k = new T.PerspectiveCamera(26, 1, .1, 20), l = new T.DirectionalLight('#fff4e0', 2.6), rt = new T.WebGLRenderTarget(q, q, { samples: 4 }), m = W.monster(i), hoch = ART[i] === 3 ? .16 : 0; leben.pop();
    m.ideen = null; for (let n = 0; n < 26; n++) m.tick(.04); m.gesicht = 'lachen'; for (let n = 0; n < 40; n++) m.tick(.025); sz.environment = S.environment; sz.environmentIntensity = .8; l.position.set(-3, 4, 6); sz.add(m, l, new T.HemisphereLight('#fff', '#ba9', .9)); k.position.set(0, 1.62 + hoch, 5.1 + hoch * 5); k.lookAt(0, 1.58 + hoch, 0);
    const farbe = new T.Color(); R.getClearColor(farbe); const a0 = R.getClearAlpha(); R.setClearColor(0, 0); R.setRenderTarget(rt); R.clear(); R.render(sz, k); const px = new Uint8Array(q * q * 4); R.readRenderTargetPixels(rt, 0, 0, q, q, px); R.setRenderTarget(null); R.setClearColor(farbe, a0);
    const c = document.createElement('canvas'); c.width = c.height = q; const x = c.getContext('2d'), d = x.createImageData(q, q); for (let y = 0; y < q; y++) for (let e = 0; e < q; e++) { const u = ((q - 1 - y) * q + e) * 4, v = (y * q + e) * 4; for (let n = 0; n < 3; n++) d.data[v + n] = 255 * (px[u + n] / 255) ** .4545; d.data[v + 3] = px[u + 3]; } x.putImageData(d, 0, 0); rt.dispose(); const url = c.toDataURL(); bilder.set(i, url); return url;
  };
  /* Tanzlicht mit Spiegelkugel */
  W.disko = b => { const g = new T.Group(), k = netz(new T.IcosahedronGeometry(.62, 3), new T.MeshStandardMaterial({ color: '#e8eef4', metalness: 1, roughness: .12, flatShading: true, envMapIntensity: 2.4 }), 0, 6.1, .6); g.add(k, netz(G.zyl, M.stahl, 0, 7.7, .6, [.02, 2.6, .02])); const l = ['#ff3a8a', '#2ad8ff', '#ffd02a'].map((c, i) => { const p = new T.PointLight(c, 60, 14, 1.6), s = W.schein(c, 2, .35); g.add(p, s); return { p, s, i }; }); g.tick = dt => { k.rotation.y += dt * 1.2; l.forEach(({ p, s, i }) => { const a = W.zeit * 1.6 + i * 2.09; p.position.set(Math.cos(a) * 3.4, 2.6 + Math.sin(a * 1.7) * 1.4, 2.6 + Math.sin(a) * 1.6); s.position.copy(p.position); p.intensity = !g.an ? 0 : 4 + 6 * Math.max(0, Math.sin(takt() * 2 + i)); }); }; g.setze = an => { g.an = an; k.visible = g.children[1].visible = an; l.forEach(q => { q.s.visible = an; if (!an) q.p.intensity = 0; }); }; g.setze(false); leben.push(g); b.auf.add(g); return g; };
  /* ---------- Nachbearbeitung: Leuchten, Kontaktschatten, weicher Hintergrund, Farbstimmung ---------- */
  const NB = { an: true, fein: true }; W.NB = NB;
  function nbBau() {
    const hf = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }; NB.a = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }); NB.a.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); NB.b = new T.WebGLRenderTarget(4, 4, hf); NB.c = NB.b.clone(); NB.d = NB.b.clone(); NB.e = NB.b.clone();
    NB.szene = new T.Scene(); NB.kam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); NB.feld = new T.Mesh(new T.PlaneGeometry(2, 2)); NB.feld.frustumCulled = false; NB.szene.add(NB.feld);
    const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', st = (fs, un, tm) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false, toneMapped: !!tm });
    NB.hell = st('varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*px;c+=min(texture2D(t,u+o).rgb,vec3(6.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.92,1.7,l),1.);}', { t: { value: null }, px: { value: new T.Vector2() } });
    NB.weich = st('varying vec2 u;uniform sampler2D t;uniform vec2 r;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+r*1.385).rgb+texture2D(t,u-r*1.385).rgb)*.316;c+=(texture2D(t,u+r*3.231).rgb+texture2D(t,u-r*3.231).rgb)*.0702;gl_FragColor=vec4(c,1.);}', { t: { value: null }, r: { value: new T.Vector2() } });
    NB.ende = st(`varying vec2 u;uniform sampler2D t,b1,b2,z;uniform vec2 px;uniform float nah,fern,fokus,unscharf,fein,zeit;uniform vec3 schatten,licht;
      float tiefe(vec2 p){float q=texture2D(z,p).x;return nah*fern/(fern-q*(fern-nah));}
      void main(){vec3 c=texture2D(t,u).rgb;
      if(fein>.5){float d=tiefe(u);float ko=unscharf*smoothstep(fokus*1.3,fokus*2.9,d);float rausch=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5);
        if(ko>.04){vec3 s=c;float w=1.;for(int i=1;i<17;i++){float f=float(i);float a=f*2.39996+rausch*.7;vec2 o=vec2(cos(a),sin(a))*sqrt(f/16.)*ko*px*7.5;float e=tiefe(u+o);float g=smoothstep(fokus*1.12,fokus*1.5,e);vec3 q=texture2D(t,u+o).rgb;g*=1.+min(2.,max(q.r,max(q.g,q.b)));s+=q*g;w+=g;}c=s/w;}
        if(d<70.){float oc=0.;float ra=clamp(.5/d,.004,.09);for(int i=0;i<12;i++){float f=float(i)+.5;float a=f*2.39996+rausch*6.283;vec2 o=vec2(cos(a),sin(a)*px.y/px.x)*sqrt(f/12.)*ra;float q=d-tiefe(u+o);oc+=smoothstep(.02+d*.002,.1+d*.004,q)*(1.-smoothstep(.35,.8,q));}c*=mix(vec3(1.),vec3(.34,.27,.36),clamp(oc/12.*1.15-.06,0.,1.)*.8*(1.-smoothstep(14.,34.,d)));}}
      c+=texture2D(b1,u).rgb*.42+texture2D(b2,u).rgb*.38;
      float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.02);c*=mix(schatten,licht,smoothstep(.02,.75,l));vec2 v=u-.5;c*=1.-dot(v,v)*.62;
      gl_FragColor=vec4(max(c,0.),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(27.1,61.7)))*43758.5)-.5)/255.;}`, { t: { value: null }, b1: { value: null }, b2: { value: null }, z: { value: null }, px: { value: new T.Vector2() }, nah: { value: .6 }, fern: { value: 200 }, fokus: { value: 12 }, unscharf: { value: 1 }, fein: { value: 1 }, zeit: { value: 0 }, schatten: { value: new T.Color(1, 1, 1) }, licht: { value: new T.Color(1, 1, 1) } }, true);
  }
  const nbGroesse = () => { if (!NB.a) return; const v = R.getDrawingBufferSize(new T.Vector2()), w = v.x, h = v.y; NB.a.setSize(w, h); NB.b.setSize(w >> 2, h >> 2); NB.c.setSize(w >> 2, h >> 2); NB.d.setSize(Math.max(4, w >> 4), Math.max(4, h >> 4)); NB.e.setSize(Math.max(4, w >> 4), Math.max(4, h >> 4)); };
  function malBild() {
    if (!NB.an) { R.setRenderTarget(null); R.render(S, K); return; }
    const zug = (m, ziel) => { NB.feld.material = m; R.setRenderTarget(ziel); R.render(NB.szene, NB.kam); }, U = NB.ende.uniforms, w = NB.a.width, h = NB.a.height;
    R.setRenderTarget(NB.a); R.render(S, K); W.letzte = { t: R.info.render.triangles, c: R.info.render.calls };
    NB.hell.uniforms.t.value = NB.a.texture; NB.hell.uniforms.px.value.set(1.2 / w, 1.2 / h); zug(NB.hell, NB.b); const B = NB.weich.uniforms;
    B.t.value = NB.b.texture; B.r.value.set(4 / w, 0); zug(NB.weich, NB.c); B.t.value = NB.c.texture; B.r.value.set(0, 4 / h); zug(NB.weich, NB.b);
    B.t.value = NB.b.texture; B.r.value.set(16 / w, 0); zug(NB.weich, NB.d); B.t.value = NB.d.texture; B.r.value.set(0, 16 / h); zug(NB.weich, NB.e); B.t.value = NB.e.texture; B.r.value.set(26 / w, 0); zug(NB.weich, NB.d); B.t.value = NB.d.texture; B.r.value.set(0, 26 / h); zug(NB.weich, NB.e);
    U.t.value = NB.a.texture; U.b1.value = NB.b.texture; U.b2.value = NB.e.texture; U.z.value = NB.a.depthTexture; U.px.value.set(1.5 / w * (h / 900), 1.5 / 900); U.fokus.value = buehne?.fokus || 12; U.unscharf.value = buehne?.unscharf ?? 1; U.fein.value = NB.fein ? 1 : 0;
    zug(NB.ende, null);
  }
  /* Farbstimmung je Planet: Schatten kühl, Lichter warm */
  const STIMMUNG = [['#dde2ff', '#f6fbff'], ['#dcecff', '#fffbe6'], ['#d8e6ff', '#fff6ec'], ['#d6dcff', '#fdfaff']];
  W.init = async c => {
    try { R = new T.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
    let dichte = Math.min(devicePixelRatio || 1, 1.75); R.setPixelRatio(dichte); R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    S = new T.Scene(); K = new T.PerspectiveCamera(38, 1, .6, 200); W.kamera = K; W.R = R;
    await W.laden(); if (!roh.boden0) { R.dispose(); return false; } flaechen(); stoffe(); try { nbBau(); } catch (e) { NB.an = false; }
    hemi = new T.HemisphereLight('#dfe9ff', '#8a6a50', .35); S.add(hemi); sonne = new T.DirectionalLight('#fff1d6', 2.7); sonne.position.set(-6, 11, 9); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); const s = sonne.shadow.camera; s.left = -8; s.right = 8; s.top = 9; s.bottom = -6; s.far = 40; sonne.shadow.bias = -.0006; sonne.shadow.normalBias = .03; S.add(sonne);
    kante = new T.DirectionalLight('#7fc8ff', 1.5); kante.position.set(6, 5, -8); S.add(kante);
    ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach(n => c.addEventListener(n, e => { if (n === 'pointerdown') { try { c.setPointerCapture(e.pointerId); } catch (x) {} } W.zeiger[{ pointerdown: 'ab', pointermove: 'zieh', pointerup: 'los', pointercancel: 'los' }[n]]?.(e); }));
    addEventListener('resize', W.passe); let weg = false; c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!weg) { weg = true; setTimeout(() => location.reload(), 300); } });
    let alt = performance.now(), lang = 0, nr = 0;
    R.setAnimationLoop(jetzt => {
      const roh = (jetzt - alt) / 1000; alt = jetzt; if (document.hidden) return;
      if (W.tempo === 1 && ++nr > 40) { lang = lang * .97 + roh * .03; if (lang > .03 && dichte > .8) { if (dichte > 1.3) dichte = 1.3; else if (!W.sparsam) { W.sparsam = true; S.traverse(o => o.fell?.(7)); } else if (NB.fein) NB.fein = false; else if (dichte > 1) dichte = 1; else if (NB.an) NB.an = false; else if (R.shadowMap.enabled) { R.shadowMap.enabled = false; S.traverse(o => o.material && (o.material.needsUpdate = true)); } else dichte = .75; R.setPixelRatio(dichte); W.passe(); nr = 0; lang = 0; } }
      const dt = Math.min(.05, roh) * W.tempo; W.zeit += dt; zeitU.value = zeitF.value = W.zeit;
      const f = fahrten; fahrten = []; const rest = f.filter(q => { q.t += dt / q.d; q.f(q.ease(Math.min(1, q.t)), Math.min(1, q.t)); if (q.t >= 1) q.ok(); return q.t < 1; }); fahrten = [...rest, ...fahrten];
      leben = leben.filter(o => { let q = o; while (q.parent) q = q.parent; if (q !== S) return o.neu !== 1 && !(o.war); o.war = true; o.tick(dt); return true; });
      staub = staub.filter(q => { q.position.addScaledVector(q.v, dt);
        if (q.blitz) { q.l -= dt / q.d; q.scale.setScalar(q.blitz * (1.25 - q.l * .75)); q.material.opacity = Math.max(0, q.l); }
        else if (q.weich) { q.l -= dt * .8; q.v.multiplyScalar(1 - dt * 1.4); q.scale.setScalar(q.r * (2.4 - q.l * 1.4)); q.material.opacity = Math.max(0, q.l) * .45; }
        else if (q.funke) { q.l -= dt * 1.3; q.v.multiplyScalar(1 - dt * 1.2); q.scale.setScalar(q.r * Math.max(.01, q.l)); }
        else if (q.stueck) { q.l -= dt * .8; q.rotation.x += q.stueck.x * dt; q.rotation.y += q.stueck.y * dt; q.scale.setScalar(q.r * Math.max(.01, Math.min(1, q.l * 2.5))); }
        else { q.l -= dt * 1.1; q.v.y -= dt * 4; q.scale.setScalar(q.r * (1.6 - q.l * .6) * Math.max(.01, Math.min(1, q.l * 2))); }
        if (q.l <= 0) { S.remove(q); if (q.blitz || q.weich) q.material.dispose(); } return q.l > 0; });
      buehne?.tick?.(dt);
      if (W.wackel > 0) { W.wackel -= dt; K.position.copy(W.kam0).add(V(rnd(-1, 1), rnd(-1, 1), 0).multiplyScalar(.05)); }
      malBild();
    });
    return W.ok = true;
  };
  return W;
})();
