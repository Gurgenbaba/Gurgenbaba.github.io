// Alles selbst erzeugt: Geräusche und Musik kommen aus Rauschen und Schwingungen, keine Tondateien.
export class Ton {
  constructor() { this.laut = .8; this.mus = .45; this.kraft = 0; this.schritt = 0; this.menue = true; }
  an() {
    if (this.c) { this.c.resume?.(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(); const k = c.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 5; k.connect(c.destination); this.aus = c.createGain(); this.aus.gain.value = this.laut; this.aus.connect(k); this.mg = c.createGain(); this.mg.gain.value = this.mus; this.mg.connect(k);
    const n = c.sampleRate * 2, b = this.r = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const br = this.br = c.createBuffer(1, n, c.sampleRate), e = br.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = (l + .02 * d[i]) / 1.02; e[i] = l * 3.4; }
    const H = this.hall = c.createConvolver(), hb = c.createBuffer(2, c.sampleRate * 2.2, c.sampleRate); for (let q = 0; q < 2; q++) { const x = hb.getChannelData(q); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 3.2); } H.buffer = hb; const hg = c.createGain(); hg.gain.value = .33; H.connect(hg); hg.connect(this.aus);
    const schl = (buf, f, q, typ) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; const fl = c.createBiquadFilter(); fl.type = typ; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(this.aus); s.start(); return { g, f: fl }; };
    this.wind = schl(this.r, 420, 2.5, 'bandpass'); this.regen = schl(this.r, 3800, .4, 'highpass'); this.dreh = schl(this.br, 170, 1, 'lowpass');
    const mf = c.createBiquadFilter(); mf.type = 'lowpass'; mf.frequency.value = 300; const mg = c.createGain(); mg.gain.value = 0; mf.connect(mg); mg.connect(this.aus); this.mot = { g: mg, f: mf, o: [[1, 'sawtooth'], [.5, 'square'], [1.51, 'sawtooth']].map(([m, t]) => { const o = c.createOscillator(); o.type = t; o.frequency.value = 40; o.m = m; o.connect(mf); o.start(); return o; }) };
    this.next = c.currentTime + .1; setInterval(() => this.musik(), 60);
  }
  lauts(a, m) { this.laut = a; this.mus = m; if (this.c) { this.aus.gain.value = a; this.mg.gain.value = m; } }
  ort(x, z, cam) { if (x === undefined || !cam) return [1, 0]; const dx = x - cam.position.x, dz = z - cam.position.z, d = Math.hypot(dx, dz), e = cam.matrixWorld.elements; return [1 / (1 + d * .045), d < 1 ? 0 : Math.max(-.8, Math.min(.8, (dx * e[0] + dz * e[2]) / d))]; }
  ras(o) { const { l = .3, f0 = 1000, f1 = 200, q = .8, v = .5, typ = 'lowpass', buf = this.r, a = .003, pan = 0, hall = 0, t = 0 } = o, c = this.c; if (!c || v < .004) return; const n = c.currentTime + t, s = c.createBufferSource(); s.buffer = buf; s.loop = true; const f = c.createBiquadFilter(); f.type = typ; f.Q.value = q; f.frequency.setValueAtTime(f0, n); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), n + l); const g = c.createGain(); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + a); g.gain.exponentialRampToValueAtTime(.001, n + l); const p = c.createStereoPanner(); p.pan.value = pan; s.connect(f); f.connect(g); g.connect(p); p.connect(this.aus); if (hall) p.connect(this.hall); s.start(n, Math.random()); s.stop(n + l + .05); }
  piep(o) { const { l = .2, f0 = 400, f1 = 200, v = .3, typ = 'sine', pan = 0, hall = 0, t = 0, ziel = this.aus } = o, c = this.c; if (!c || v < .004) return; const n = c.currentTime + t, s = c.createOscillator(); s.type = typ; s.frequency.setValueAtTime(f0, n); s.frequency.exponentialRampToValueAtTime(Math.max(15, f1), n + l); const g = c.createGain(); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + l); const p = c.createStereoPanner(); p.pan.value = pan; s.connect(g); g.connect(p); p.connect(ziel); if (hall) p.connect(this.hall); s.start(n); s.stop(n + l + .05); }
  ereignis(e, cam, ich) {
    if (!this.c) return; const q = e.x !== undefined ? e : e.o || e.p?.p || {}, [d, pan] = this.ort(q.x, q.z, cam), R = o => this.ras({ pan, ...o, v: o.v * d }), P = o => this.piep({ pan, ...o, v: o.v * d });
    switch (e.a) {
      case 'schuss': if (e.w === 'donner') { R({ l: .5, f0: 1800, f1: 70, v: .9, hall: 1 }); P({ l: .35, f0: 130, f1: 34, v: .9 }); } else if (e.w === 'hagel') { R({ l: .07, f0: 5200, f1: 1600, v: .2, typ: 'bandpass' }); P({ l: .05, f0: 900, f1: 300, v: .09, typ: 'square' }); } else if (e.w === 'haken') { R({ l: .25, f0: 2600, f1: 500, v: .4, typ: 'bandpass' }); P({ l: .2, f0: 210, f1: 70, v: .5, typ: 'triangle' }); } else if (e.w === 'boe') { R({ l: .6, f0: 300, f1: 1500, v: .9, a: .02, typ: 'bandpass' }); P({ l: .4, f0: 85, f1: 34, v: .9 }); } else { P({ l: .3, f0: 1500, f1: 160, v: .22, typ: 'sawtooth' }); R({ l: .2, f0: 5000, f1: 900, v: .3 }); } break;
      case 'einschlag': if (e.w === 'donner') this.boom(R, P, .8); else if (e.w === 'haken') { P({ l: .25, f0: 1200, f1: 700, v: .2, typ: 'triangle' }); R({ l: .1, f0: 4000, f1: 900, v: .4 }); } break;
      case 'eis': R({ l: .06, f0: 7000, f1: 4000, v: .08, typ: 'highpass' }); break;
      case 'prall': P({ l: .3, f0: 700, f1: 1500, v: .2, typ: 'triangle' }); break;
      case 'tot': this.boom(R, P, 1.2); if (e.von === ich && e.p !== ich) { this.piep({ f0: 660, f1: 660, l: .12, v: .16, typ: 'triangle' }); this.piep({ f0: 990, f1: 990, l: .22, v: .16, typ: 'triangle', t: .09 }); } break;
      case 'treffer': if (e.von === ich && e.p !== ich && e.n > 1) this.piep({ f0: 1700, f1: 1200, l: .05, v: .1, typ: 'square' }); if (e.p === ich && e.n > 3) { this.ras({ l: .16, f0: 1300, f1: 180, v: .5 }); } break;
      case 'blitz': this.ras({ l: .12, f0: 9000, f1: 3000, v: .9 * d, typ: 'highpass', pan, hall: 1 }); this.ras({ l: 2.6, f0: 900, f1: 50, v: .5 + .6 * d, buf: this.br, pan, hall: 1, t: .03 }); break;
      case 'kleb': P({ l: .09, f0: 1400, f1: 1400, v: .2, typ: 'square' }); for (let i = 1; i < 6; i++) P({ l: .05, f0: 1500 + i * 180, f1: 1500 + i * 180, v: .13, typ: 'square', t: 1 - .75 ** i * 1 }); break;
      case 'bombe': this.boom(R, P, 1.3); break; case 'kraft': R({ l: .6, f0: 400, f1: 2600, v: .5, typ: 'bandpass' }); if (e.p.fahr === 'dachs') P({ l: .5, f0: 220, f1: 660, v: .2, typ: 'triangle' }); break;
      case 'rums': R({ l: .2, f0: 900, f1: 110, v: Math.min(.7, e.n * .05) }); P({ l: .15, f0: 160, f1: 60, v: Math.min(.5, e.n * .035), typ: 'triangle' }); break;
      case 'platsch': R({ l: .4, f0: 1400, f1: 400, v: .4 * e.n, a: .02 }); break; case 'kaputt': this.boom(R, P, .7); for (let i = 0; i < 6; i++) R({ l: .1, f0: 2600, f1: 700, v: .3, t: .1 + Math.random() * .7 }); break;
      case 'kippt': for (let i = 0; i < 4; i++) P({ l: 1.3, f0: 210 - i * 24, f1: 60, v: .17, typ: 'sawtooth', t: i * .35, hall: 1 }); break; case 'umfall': this.boom(R, P, 1.9); break;
      case 'kiste': if (e.p === ich) [523, 659, 784, 1046].forEach((f, i) => this.piep({ f0: f, f1: f, l: .16, v: .14, typ: 'triangle', t: i * .06 })); break; case 'heiss': if (e.p === ich) this.ras({ l: .9, f0: 6000, f1: 1400, v: .3, typ: 'highpass' }); break;
      case 'muh': if (e.n > .5 || Math.random() < .4) { const f = 130 + Math.random() * 70; P({ l: .75, f0: f, f1: f * 1.28, v: .3, typ: 'sawtooth' }); P({ l: .8, f0: f * 1.01, f1: f * .72, v: .3, typ: 'triangle', t: .3 }); } R({ l: .15, f0: 600, f1: 90, v: .5 * e.n }); break;
      case 'boing': for (let i = 0; i < 5; i++) P({ l: .16, f0: 170 + i * 60, f1: 420 + i * 70, v: .26 / (1 + i * .4), t: i * .09 }); break;
      case 'stampf': R({ l: .5, f0: 500, f1: 40, v: 1.1 }); for (const t of [.1, .28]) P({ l: .13, f0: 640, f1: 430, v: .22, typ: 'sawtooth', t }); break;
      case 'bonus': if (e.p === ich) [660, 880, 1100, 1320].forEach((f, i) => this.piep({ f0: f, f1: f, l: .14, v: .14, typ: 'square', t: i * .07 })); break;
      case 'rolle': for (let i = 0; i < 6; i++) P({ l: .5, f0: 90, f1: 50, v: .4, typ: 'triangle', t: i * .4 }); break;
      case 'lage': for (const t of [0, .7]) this.piep({ f0: 310, f1: 470, l: .65, v: .22, typ: 'sawtooth', t, hall: 1 }); break; case 'auge': [392, 587, 880].forEach((f, i) => this.piep({ f0: f, f1: f, l: .5, v: .12, t: i * .12, hall: 1 })); break;
    }
  }
  boom(R, P, s) { R({ l: .9 * s, f0: 2600, f1: 45, v: 1.1 * s, hall: 1 }); R({ l: 1.3 * s, f0: 260, f1: 40, v: 1.1 * s, buf: this.br }); P({ l: .55 * s, f0: 105, f1: 26, v: 1 * s }); }
  donner() { this.ras({ l: 3, f0: 300, f1: 45, v: .45, buf: this.br, a: .2, hall: 1, t: .5 + Math.random() * 1.2, pan: Math.random() - .5 }); }
  lauf(p, K, cam) { if (!this.c) return; const n = this.c.currentTime, S = (a, v) => a.setTargetAtTime(v, n, .08), no = (K.stufe - 6) / 7; S(this.wind.g.gain, this.menue ? .1 : .1 + no * .2); S(this.wind.f.frequency, 320 + no * 380 + Math.sin(n * .7) * 160 + Math.sin(n * 1.9) * 80); S(this.regen.g.gain, .012 + no * .03); const T = K.tornado, [d] = T ? this.ort(T.x, T.z, cam) : [0]; S(this.dreh.g.gain, d * d * 2.4); if (!p || p.tot || this.menue) { S(this.mot.g.gain, 0); return; } const g = Math.abs(p.ein.gas), v = p.v.length(), f = (34 + v * 3.6 + g * 16) / p.g; for (const o of this.mot.o) S(o.frequency, f * o.m); S(this.mot.f.frequency, 170 + g * 330 + v * 16); S(this.mot.g.gain, .055 + g * .05); }
  // Eigene Musik: 132 Schläge, d-Moll, Spuren kommen mit dem Sturm dazu
  musik() {
    const c = this.c; if (!c || c.state !== 'running') return; const st = 60 / (this.menue ? 96 : 132) / 4; if (this.next < c.currentTime - .5) this.next = c.currentTime + .05;
    while (this.next < c.currentTime + .18) {
      const t = this.next - c.currentTime, i = this.schritt++, s = i % 16, b = (i / 16 | 0), T = (b / 4 | 0) % 8, ak = [[38, 53, 57, 62], [34, 53, 58, 62], [41, 53, 57, 60], [36, 52, 55, 60]][b % 4], hz = m => 440 * 2 ** ((m - 69) / 12), Z = { ziel: this.mg, t }, k = this.kraft, tief = this.menue ? 0 : 1;
      const rh = (o) => { const n = c.createGain(); n.connect(this.mg); const a = this.aus; this.aus = n; const h = this.hall; this.ras({ ...o, t }); this.aus = a; };
      if (tief) { if (s % 8 === 0 || k > .5 && (s === 6 || s === 14 && b & 1)) { this.piep({ ...Z, f0: 150, f1: 38, l: .22, v: .75 }); } if (s % 8 === 4) rh({ l: .17, f0: 3400, f1: 900, v: .32 }); if (k > .25 && s % 2 === 0 || k > .75) rh({ l: .04, f0: 9000, f1: 7000, v: s % 4 === 2 ? .13 : .07, typ: 'highpass' }); }
      const bm = [1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0]; if (tief ? bm[(s + (T > 5 ? 2 : 0)) % 16] : s === 0 || s === 10) this.piep({ ...Z, f0: hz(ak[0] + (s === 11 || s === 14 ? 12 : 0)), f1: hz(ak[0] + (s === 11 || s === 14 ? 12 : 0)) * .995, l: tief ? .16 : .9, v: tief ? .23 : .3, typ: tief ? 'sawtooth' : 'triangle' });
      if (s === 0) for (const a of ak.slice(1)) for (const de of [.996, 1.004]) this.piep({ ...Z, f0: hz(a) * de, f1: hz(a) * de, l: st * 15, v: .035 + (tief ? 0 : .02), typ: 'sawtooth' });
      const me = [[0, 62], [3, 65], [6, 69], [8, 67], [11, 65], [14, 60]], me2 = [[0, 69], [4, 72], [6, 70], [10, 67], [12, 65]]; if ((k > .6 || !tief && b % 8 > 3) && T % 2 === 1) for (const [q, m] of b & 1 ? me2 : me) if (q === s) this.piep({ ...Z, f0: hz(m + (tief ? 0 : 12)), f1: hz(m + (tief ? 0 : 12)), l: .32, v: .09, typ: 'square' });
      if (k > .4 && tief) { const m = ak[1 + (i * 5 >> 1) % 3] + 12 * (1 + (s >> 2 & 1)); this.piep({ ...Z, f0: hz(m), f1: hz(m), l: .08, v: .035, typ: 'square' }); }
      this.next += st;
    }
  }
}
