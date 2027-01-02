// Bild zu Skills und Eroberung: kleine Zeichen am Panzer, Kreise am Boden
import * as T from 'three';
import { SKILL, ERO_R, FAHNE_R } from './skills.js';
const zz = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export class Magie {
  constructor(G) { this.G = G; this.g = new T.Group(); G.s.add(this.g); }
  leer() { for (const o of this.ero || []) { this.g.remove(o); o.traverse(m => { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } }); } this.ero = null; for (const o of this.fa || []) { this.g.remove(o); o.traverse(m => { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } }); } this.fa = null; }
  netz(g, m) { const e = new T.Mesh(g, m); e.frustumCulled = false; return e; }
  // Ring, der auf dem Gelände liegt
  band(n, f, a = 1) { const g = new T.BufferGeometry(), I = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3).setUsage(T.DynamicDrawUsage)); for (let i = 0; i < n - 1; i++) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } g.setIndex(I); const m = this.netz(g, new T.MeshBasicMaterial({ color: new T.Color(f).multiplyScalar(1.6), transparent: true, opacity: a, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); m.renderOrder = 3; m.n = n; return m; }
  legRing(m, K, x, z, r, b = .35) { const p = m.geometry.attributes.position; for (let i = 0; i < m.n; i++) { const a = i / (m.n - 1) * 6.2832, s = Math.sin(a), c = Math.cos(a); for (const q of [0, 1]) { const u = x + s * (r - q * b), w = z + c * (r - q * b); p.setXYZ(i * 2 + q, u, Math.max(K.k.hoch(u, w), K.wasser) + .22, w); } } p.needsUpdate = true; }
  lauf(K, dt) {
    const G = this.G;
    // Bei der Reparatur sprüht das Schweißgerät
    if (dt) for (const p of K.pz) if (!p.tot && p.mag) { if (p.rep > 0 && Math.random() < dt * 14) G.P(1, p.p.x + zz(-1.2, 1.2), p.p.y + zz(.2, 1), p.p.z + zz(-1.2, 1.2), zz(-2, 2), zz(1, 4), zz(-2, 2), zz(.2, .5), .035, .015, 0xffd090, 6, 12); }
    if (K.fa) { const F = [0x1fae9c, 0xd8341a]; this.fa ||= K.fa.map((f, i) => { const o = new T.Group(), st = m => { m.castShadow = true; return m; }; o.r = this.band(65, F[i], .85); this.legRing(o.r, K, f.hx, f.hz, FAHNE_R, .5); o.m = new T.Group(); o.m.add(st(this.netz(new T.CylinderGeometry(.07, .09, 6, 8).translate(0, 3, 0), new T.MeshStandardMaterial({ color: 0x8a8f90, roughness: .4, metalness: .8 }))), st(this.netz(new T.CylinderGeometry(.9, 1.15, .3, 20), new T.MeshStandardMaterial({ color: 0x33372f, roughness: .8 })))); o.tu = st(this.netz(new T.PlaneGeometry(3, 1.8, 14, 6).translate(1.55, 5, 0), new T.MeshStandardMaterial({ color: F[i], emissive: F[i], emissiveIntensity: .35, roughness: .85, side: T.DoubleSide }))); o.v = o.tu.geometry.attributes.position.array.slice(); o.m.add(o.tu); o.add(o.r, o.m); this.g.add(o); return o; });
      K.fa.forEach((f, i) => { const o = this.fa[i], p = o.tu.geometry.attributes.position, t = G.zeit; for (let j = 0; j < p.count; j++) { const x = o.v[j * 3]; p.setZ(j, Math.sin(x * 2.3 - t * 7) * .16 * x + Math.sin(x * 1.1 - t * 4 + o.v[j * 3 + 1]) * .07 * x); } p.needsUpdate = true; if (!o.nr || dt) { o.tu.geometry.computeVertexNormals(); o.nr = 1; } if (f.tr && !f.tr.tot) { const q = G.pz[f.tr.id], s = f.tr.g; if (q) { o.m.position.set(0, .75 * s, -1.9 * s).applyQuaternion(q.quaternion).add(q.position); o.m.quaternion.copy(q.quaternion); } } else { o.m.position.set(f.x, f.y, f.z); o.m.rotation.set(0, K.wind ? Math.atan2(-K.wind.z, K.wind.x) * .3 : 0, f.liegt ? .5 : 0); } o.m.children[1].visible = !f.tr && !f.liegt; }); }
    if (K.ero) { const F = [0x2ad0bc, 0xff4a28]; this.ero ||= K.ero.map(e => { const o = new T.Group(); o.r = this.band(65, 0xffffff, .8); o.p = this.band(65, 0xffffff, .9); o.add(o.r, o.p); this.g.add(o); this.legRing(o.r, K, e.x, e.z, ERO_R, .4); this.legRing(o.p, K, e.x, e.z, ERO_R - .6, 1.1); return o; }); K.ero.forEach((e, i) => { const o = this.ero[i], f = e.o < 0 ? 0xbfc4c0 : F[e.o]; o.r.material.color.set(f).multiplyScalar(e.str ? 1 + Math.sin(G.zeit * 14) * .8 : 1.3); o.p.material.color.set(F[e.f < 0 ? 0 : 1]).multiplyScalar(1.5); o.p.geometry.setDrawRange(0, Math.round(Math.abs(e.f) * 64) * 6); }); }
  }
  ereignis(e) {
    const G = this.G, { x, y, z } = e;
    if (e.a === 'skill') for (let i = 0; i < 10; i++) { const a = zz(6.28); G.P(1, x + Math.cos(a) * 1.8, y, z + Math.sin(a) * 1.8, 0, zz(2, 5), 0, zz(.3, .6), .045, .02, SKILL[e.k].f, 5); }
    if (e.a === 'fahne' && e.n === 'punkt') { G.P(4, x, y + .6, z, 0, 0, 0, .7, 2, 14, e.t ? 0x40e0cc : 0xff5a30, 1.2); for (let i = 0; i < 40; i++) { const a = zz(6.28); G.P(1, x + Math.cos(a) * 3, y, z + Math.sin(a) * 3, 0, zz(6, 15), 0, zz(.6, 1.2), .07, .02, e.t ? 0x40e0cc : 0xff5a30, 7); } }
    if (e.a === 'erobert') G.P(4, x, y + .6, z, 0, 0, 0, .6, 2, 11, e.t ? 0xff5a30 : 0x40e0cc, 1.1);
  }
}
