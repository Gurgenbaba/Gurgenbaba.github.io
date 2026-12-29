// Baukasten: runde Teile mit Eckfarben und Materialwerten, zu einer Geometrie verschmolzen.
import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const C = new T.Color(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler();
// Materialwerte: Rauheit, Metall, Struktur, Eigenlicht
export const X = { haut: [.52, 0, .5, 0], stoff: [.92, 0, 1.6, 0], glatt: [.28, 0, .25, 0], lack: [.16, 0, .1, 0], holz: [.55, 0, 1.2, 0], metall: [.24, .95, .4, 0], gummi: [.75, 0, .5, 0], licht: [.5, 0, 0, 2.6], haar: [.6, 0, 1.3, 0], stein: [.9, 0, 1.8, 0], nass: [.1, 0, .4, 0] };
let cur = X.glatt; export const mit = (m, ...l) => l; // nur Lesehilfe
export function part(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, m = X.glatt) {
  g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  g.applyMatrix4(M.compose(new T.Vector3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s)));
  C.set(color); const n = g.attributes.position.count, a = new Float32Array(n * 3), b = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b; b.set(m, i * 4); }
  g.setAttribute('color', new T.BufferAttribute(a, 3)); g.setAttribute('mr', new T.BufferAttribute(b, 4)); return g;
}
export const box = (m, c, w, h, d, x, y, z, rx, ry, rz, r = .12) => part(new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * Math.min(.49, r)), c, x, y, z, rx, ry, rz, 1, m);
export const cyl = (m, c, r1, r2, h, x, y, z, rx, ry, rz, n = 28) => { const e = Math.min(h * .2, Math.min(r1, r2) * .16), p = [[0, -h / 2], [r2 - e, -h / 2], [r2, -h / 2 + e], [r1, h / 2 - e], [Math.max(0, r1 - e), h / 2], [0, h / 2]].map(q => new T.Vector2(Math.max(0, q[0]), q[1])); return part(eck(new T.LatheGeometry(p, n)), c, x, y, z, rx, ry, rz, 1, m); };
const eck = g => { g = g.toNonIndexed(); return g; };
export const sph = (m, c, r, x, y, z, s = 1, n = 28) => part(new T.SphereGeometry(r, n, Math.ceil(n * .7)), c, x, y, z, 0, 0, 0, s, m);
export const cone = (m, c, r, h, x, y, z, rx, ry, rz, n = 24) => part(new T.ConeGeometry(r, h, n), c, x, y, z, rx, ry, rz, 1, m);
export const tor = (m, c, r, t, x, y, z, rx, ry, rz, s = 1, arc = 6.2832) => part(new T.TorusGeometry(r, t, 12, 40, arc), c, x, y, z, rx, ry, rz, s, m);
export const cap = (m, c, r, h, x, y, z, rx, ry, rz) => part(new T.CapsuleGeometry(r, h, 8, 20), c, x, y, z, rx, ry, rz, 1, m);
export const tube = (m, c, pts, r, n = 40) => part(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, r, 12), c, 0, 0, 0, 0, 0, 0, 1, m);
export const lathe = (m, c, pts, x = 0, y = 0, z = 0, n = 40, rx, ry, rz) => part(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n), c, x, y, z, rx, ry, rz, 1, m);
export const form = (m, c, sh, d, x = 0, y = 0, z = 0, rx, ry, rz, b = 1.5) => part(new T.ExtrudeGeometry(sh, { depth: Math.max(.01, d - 2 * b), bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 4, curveSegments: 20 }).translate(0, 0, -d / 2 + b), c, x, y, z, rx, ry, rz, 1, m);
export const merge = l => mergeGeometries(l.flat(9).filter(Boolean));
export const glatt = g => { const h = mergeVertices(g, 1e-3); h.computeVertexNormals(); return h; };
