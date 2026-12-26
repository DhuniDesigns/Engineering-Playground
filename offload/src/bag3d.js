/* The bag, in real time 3D. Everything here is modelled in code: no downloaded models or pictures.
   Build: npx esbuild src/bag3d.js --bundle --minify --format=iife --global-name=Bag3D --outfile=bag3d.js */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const N = 3.1, RIM = 1.08, SLOT = { copies: -.64, caches: -.36, installers: -.04, screenshots: .26, logs: .5, big: .7, camera: -.36, film: .5, polaroid: .1 };
export const KEYS = ['caches', 'logs', 'copies', 'installers', 'screenshots', 'big', 'camera', 'film', 'polaroid'];

/* ---------- light: a small studio with three softboxes ---------- */
function studio() {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x8c93a4, side: THREE.BackSide })));
  for (const [x, y, z, w, h, p] of [[-5, 6, 5, 7, 4, 7], [7, 2, 3, 2, 8, 4], [0, 8, -4, 9, 3, 4], [1, 3.2, 9, 7, 2.4, 2.6]]) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(p), side: THREE.DoubleSide }));
    b.position.set(x, y, z); b.lookAt(0, 0, 0); s.add(b);
  }
  return s;
}

/* ---------- surfaces drawn on a canvas ---------- */
function paint(w, h, f, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
const plaid = () => paint(512, 512, (g, S) => {
  g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'multiply';
  const u = S / 44; const band = (at, w, c, a) => { g.globalAlpha = a; g.fillStyle = c; g.fillRect((at - w / 2) * u, 0, w * u, S); g.fillRect(0, (at - w / 2) * u, S, w * u); };
  band(8, 7.5, '#d42342', .82); band(27, 10.5, '#2450c4', .82); band(39.5, 2, '#2450c4', .55); band(16.5, 1.2, '#d42342', .45);
  g.globalCompositeOperation = 'source-over'; const n = 44;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.globalAlpha = (x + y) % 2 ? .1 : .07; g.fillStyle = (x + y) % 2 ? '#fff' : '#0b1640'; g.fillRect(x * S / n, y * S / n, S / n, S / n); }
});
const weave = () => paint(256, 256, (g, S) => { const n = 22, k = S / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const up = (x + y) % 2, r = up ? g.createLinearGradient(x * k, 0, (x + 1) * k, 0) : g.createLinearGradient(0, y * k, 0, (y + 1) * k); r.addColorStop(0, '#333'); r.addColorStop(.5, up ? '#fff' : '#bbb'); r.addColorStop(1, '#333'); g.fillStyle = r; g.fillRect(x * k, y * k, k, k); } }, false);
const webbing = () => paint(64, 256, (g, w, h) => { g.fillStyle = '#1c3f9f'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = y % 16 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)'; g.fillRect(0, y, w, 8); } g.fillStyle = '#dfe7fb'; for (let y = 4; y < h; y += 32) { g.fillRect(8, y, 5, 19); g.fillRect(w - 13, y, 5, 19); } });

/* ---------- the six objects, one per group ---------- */
const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .42, clearcoat: .35, clearcoatRoughness: .35, ...o });
const box = (w, h, d, r, m) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), m);
const pill = (r, l, m, axis = 'x') => { const x = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 8, 20), m); if (axis === 'x') x.rotation.z = Math.PI / 2; return x; };
const at = (m, x, y, z = 0, rz = 0) => { m.position.set(x, y, z); if (rz) m.rotation.z += rz; return m; };
const MAKE = {
  copies() { const g = new THREE.Group(); for (const [c, x, z, r] of [[0x6a4bd8, -.1, -.08, .16], [0xa78bfa, .07, .06, -.08]]) { const p = new THREE.Group(), w = mat(0xffffff); p.add(box(.52, .72, .07, .035, mat(c))); if (z > 0) { p.add(at(pill(.022, .24, w), -.03, .19, .04), at(pill(.022, .24, w), -.03, .07, .04), at(pill(.022, .13, w), -.085, -.05, .04)); } p.position.set(x, .36, z); p.rotation.z = r; g.add(p); } return g; },
  caches() {
    const g = new THREE.Group(), o = mat(0xf59a23, { roughness: .8, clearcoat: 0, sheen: 1, sheenRoughness: .5, sheenColor: new THREE.Color(0xffd9a0) }), d = o.clone(); d.color.set(0xc86a08); const w = o.clone(); w.color.set(0xfffaf0);
    const path = new THREE.CatmullRomCurve3([V(-.08, .78, 0), V(-.08, .5, 0), V(-.07, .3, 0), V(.02, .15, 0), V(.17, .09, 0), V(.27, .08, 0)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 40, .155, 24), o)); const toe = new THREE.Mesh(new THREE.SphereGeometry(.17, 24, 18), d); toe.position.set(.28, .08, 0); g.add(toe); const heel = new THREE.Mesh(new THREE.SphereGeometry(.165, 24, 18), d); heel.position.set(-.055, .135, 0); g.add(heel);
    for (const [y, m, t] of [[.74, w, .062], [.65, o, .045], [.58, w, .05]]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.135, t, 14, 36), m); r.rotation.x = Math.PI / 2; r.position.set(-.08, y, 0); g.add(r); } return g; },
  installers() { const g = new THREE.Group(), b = new THREE.Group(); b.add(box(.6, .56, .5, .045, mat(0x22a565, { roughness: .6, clearcoat: .1 })), at(box(.17, .575, .515, .02, mat(0xeafff3)), 0, 0)); b.add(at(box(.17, .1, .53, .01, mat(0xeafff3)), 0, .15)); const a = new THREE.Mesh(new THREE.ConeGeometry(.055, .08, 3), mat(0x15774a)); a.rotation.set(0, 0, Math.PI); b.add(at(a, -.19, -.12, .255)); b.add(at(box(.035, .08, .03, .01, mat(0x15774a)), -.19, -.05, .255)); b.position.y = .32; b.rotation.y = -.5; g.add(b); return g; },
  screenshots() { const g = new THREE.Group(), p = new THREE.Group(); p.add(box(.62, .7, .1, .05, mat(0xf0568d)), at(box(.48, .5, .03, .015, mat(0xffe6ee, { clearcoat: 1 })), 0, .04, .045)); const sun = new THREE.Mesh(new THREE.SphereGeometry(.052, 20, 14), mat(0xf59a23)); sun.scale.z = .5; p.add(at(sun, .12, .17, .065)); const hill = (x, y, r, c) => { const s = new THREE.Shape(); s.moveTo(-r, 0); s.absarc(0, 0, r, Math.PI, 0, true); s.lineTo(-r, 0); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .025, bevelSize: .008, bevelThickness: .008, bevelSegments: 3, curveSegments: 24 }), mat(c)); return at(m, x, y, .055); }; p.add(hill(-.08, -.19, .14, 0xc12f6b), hill(.115, -.19, .1, 0xe0709b)); p.position.y = .38; g.add(p); return g; },
  logs() { const g = new THREE.Group(), r = mat(0xe8b531), i = mat(0xb07a12); g.add(at(box(.42, .58, .05, .02, mat(0xffe7a8, { roughness: .8, clearcoat: 0 })), 0, .42)); for (const y of [.75, .1]) g.add(at(pill(.072, .42, r), 0, y, .03)); for (const [y, l] of [[.56, .2], [.45, .2], [.34, .1]]) g.add(at(pill(.018, l, i), l === .1 ? -.05 : 0, y, .03)); return g; },
  camera() { const g = new THREE.Group(), b = mat(0xf59a23), k = mat(0x1a1d26, { roughness: .25, clearcoat: 1 }), w = mat(0xfff6e6); g.add(at(box(.66, .44, .26, .08, b), 0, .3), at(box(.24, .14, .2, .05, b), -.02, .54), at(box(.13, .07, .1, .03, w), .2, .54)); for (const [r, z, m, d] of [[.17, .14, w, .06], [.125, .175, k, .06]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 36), m); c.rotation.x = Math.PI / 2; g.add(at(c, -.02, .3, z)); } const l = new THREE.Mesh(new THREE.SphereGeometry(.075, 24, 18), mat(0x4f7fe8, { roughness: .08, clearcoat: 1 })); l.scale.z = .4; g.add(at(l, -.02, .3, .2)); return g; },
  film() { const g = new THREE.Group(), b = mat(0x14957f), w = mat(0xf3fffb), k = mat(0x0d5a4d); g.add(at(box(.72, .5, .14, .05, b), 0, .34), at(box(.5, .22, .02, .04, w), 0, .4, .072)); for (const x of [-.12, .12]) { const c = new THREE.Mesh(new THREE.TorusGeometry(.055, .02, 12, 28), k); g.add(at(c, x, .4, .088)); } g.add(at(pill(.02, .3, w), 0, .2, .07)); return g; },
  polaroid() { const g = new THREE.Group(), w = mat(0xe3e8f3, { roughness: .6, clearcoat: .1 }); for (const [c, h, x, z, r] of [[0x8fc3f7, 0x3a78d8, .1, -.07, -.18], [0xffd27a, 0xe0703a, -.05, .05, .09]]) { const p = new THREE.Group(); p.add(box(.52, .64, .05, .025, w), at(box(.42, .42, .02, .01, mat(c)), 0, .065, .024), at(box(.42, .15, .022, .01, mat(h)), 0, -.07, .026)); p.position.set(x, .36, z); p.rotation.z = r; g.add(p); } return g; },
  big() { const g = new THREE.Group(), m = mat(0x6b7ea6, { metalness: .25, roughness: .3 }), b = new THREE.Mesh(new THREE.SphereGeometry(.3, 40, 28), m); b.scale.set(1, .94, .82); b.position.y = .29; g.add(b); const c = new THREE.CatmullRomCurve3([V(-.17, .46, 0), V(-.2, .62, 0), V(-.13, .75, 0), V(.13, .75, 0), V(.2, .62, 0), V(.17, .46, 0)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 40, .058, 16), m)); return g; },
};

/* ---------- geometry that can be reshaped every frame ---------- */
class Grid extends THREE.BufferGeometry { constructor(c, r) { super(); this.c = c; this.r = r; this.setAttribute('position', new THREE.BufferAttribute(new Float32Array(c * r * 3), 3)); this.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(c * r * 2), 2)); const i = []; for (let y = 0; y < r - 1; y++) for (let x = 0; x < c - 1; x++) { const a = y * c + x; i.push(a, a + 1, a + c, a + 1, a + c + 1, a + c); } this.setIndex(i); }
  fill(f, uv) { const p = this.attributes.position, t = this.attributes.uv; let i = 0; for (let y = 0; y < this.r; y++) for (let x = 0; x < this.c; x++, i++) { const v = f(x / (this.c - 1), y / (this.r - 1), x, y); p.setXYZ(i, v.x, v.y, v.z); if (uv) { const q = uv(x / (this.c - 1), y / (this.r - 1), v); t.setXY(i, q[0], q[1]); } } p.needsUpdate = t.needsUpdate = true; this.computeVertexNormals(); this.computeBoundingSphere(); } }
class Rope extends Grid { constructor(n, side = 14) { super(side + 1, n); this.n = n; }
  along(points, r, ref) { const T = V(), A = V(), B = V(), o = V(); let last = -1; this.fill((s, _t, _x, y) => { if (y !== last) { last = y; T.subVectors(points[Math.min(y + 1, this.n - 1)], points[Math.max(y - 1, 0)]).normalize(); A.crossVectors(ref, T).normalize(); B.crossVectors(T, A); } const a = -s * Math.PI * 2; return o.copy(points[y]).addScaledVector(A, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r); }, (s, t) => [s, t * 6]); } }

const ROWS = []; for (const s of [0, .35, .7, 1]) ROWS.push([0, s, 0]); for (let i = 1; i <= 6; i++) ROWS.push([1, 1, i / 6 * Math.PI / 2]); for (let i = 1; i <= 30; i++) ROWS.push([2, 1, i / 30]);
const CR = .2;
/* The zip. HALF: from the cloth's edge to the middle. TILT: how far the zip leans towards you. */
const HALF = .185, BIG = 1.24, TILT = .36, SIN = Math.sin(TILT), COS = Math.cos(TILT), PITCH = .072, FROM = -RIM + .27, TO = RIM - .25, TEETH = Math.floor((TO + .1 - FROM + .1) / PITCH);
const along2 = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const slab = (shape, depth, bevel = .006, seg = 3) => { const g = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: 10 }); g.translate(0, 0, -(depth - bevel * 2) / 2); return g; };

/* One stamped tooth: a clamp that grips the tape, a narrow neck, and a head with a dimple that sits in the neck of the tooth opposite. x runs along the zip, y points at the other side. */
function toothGeometry() {
  const s = new THREE.Shape(), a = .0165, n = .0095, h = .0165;
  s.moveTo(-a, -.034); s.lineTo(a, -.034); s.lineTo(a, .004); s.quadraticCurveTo(a, .012, n, .017); s.lineTo(n, .025); s.quadraticCurveTo(h, .028, h, .038); s.quadraticCurveTo(h, .052, 0, .053); s.quadraticCurveTo(-h, .052, -h, .038); s.quadraticCurveTo(-h, .028, -n, .025); s.lineTo(-n, .017); s.quadraticCurveTo(-a, .012, -a, .004); s.closePath();
  const g = slab(s, .05, .0065, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); if (z > 0) p.setZ(i, z + .009 * Math.exp(-Math.pow((y - .04) / .008, 2)) - .006 * Math.exp(-Math.pow((y - .021) / .007, 2))); } g.computeVertexNormals(); g.scale(BIG, BIG, BIG); return g;
}
const twill = () => paint(128, 256, (g, w, h) => { g.fillStyle = '#173685'; g.fillRect(0, 0, w, h); g.lineWidth = 2.2; for (let i = -w; i < h + w; i += 8) for (let c = 0; c < 8; c++) { const x = c * 16, up = c % 2; g.strokeStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(x, up ? i : i + 7); g.lineTo(x + 16, up ? i + 7 : i); g.stroke(); g.strokeStyle = 'rgba(0,4,30,.3)'; g.beginPath(); g.moveTo(x, (up ? i : i + 7) + 4); g.lineTo(x + 16, (up ? i + 7 : i) + 4); g.stroke(); } g.fillStyle = '#cfdbf8'; for (let y = 4; y < h; y += 32) { g.fillStyle = 'rgba(0,4,30,.5)'; g.fillRect(24, y + 3, 8, 20); g.fillStyle = '#cfdbf8'; g.fillRect(22, y, 7, 20); } const e = g.createLinearGradient(w * .7, 0, w, 0); e.addColorStop(0, 'rgba(0,4,30,0)'); e.addColorStop(1, 'rgba(0,4,30,.55)'); g.fillStyle = e; g.fillRect(0, 0, w, h); });
/* Fine scratches and finger wear, so the metal is never perfectly even. */
const wear = () => paint(256, 256, (g, S) => { g.fillStyle = '#8c8c8c'; g.fillRect(0, 0, S, S); let q = 7; const R = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 60; i++) { const x = R() * S, y = R() * S, z = 14 + R() * 40, c = g.createRadialGradient(x, y, 0, x, y, z), v = R() > .5 ? 255 : 40; c.addColorStop(0, `rgba(${v},${v},${v},.16)`); c.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = c; g.fillRect(0, 0, S, S); } for (let i = 0; i < 420; i++) { const x = R() * S, y = R() * S, a = R() * 6.3, l = 6 + R() * 38; g.strokeStyle = R() > .4 ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.28)'; g.lineWidth = .4 + R() * .9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }, false);
const stamp = () => paint(128, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.translate(w / 2, h / 2); g.rotate(Math.PI / 2); g.font = '800 62px Geist, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '7px'; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText('OFFLOAD', 0, 5); g.fillStyle = 'rgba(28,33,46,.85)'; g.fillText('OFFLOAD', 0, 0); });

/* The slider: two plates joined by a wedge, a bridge on top, and the pull tab that hangs off it. x is the way it closes, z is up off the zip. */
function slider(metal, dark, top) {
  const g = new THREE.Group(), body = new THREE.Group(), add = (geo, m, p = body) => { const x = new THREE.Mesh(geo, m); x.castShadow = x.receiveShadow = true; p.add(x); return x; };
  const plate = (k = 1) => { const s = new THREE.Shape(); s.moveTo(-.16, -.078 * k); s.quadraticCurveTo(-.172, 0, -.16, .078 * k); s.bezierCurveTo(-.1, .092 * k, -.02, .098 * k, .05, .132 * k); s.quadraticCurveTo(.13, .15 * k, .158, .098 * k); s.quadraticCurveTo(.172, .04, .128, 0); s.quadraticCurveTo(.172, -.04, .158, -.098 * k); s.quadraticCurveTo(.13, -.15 * k, .05, -.132 * k); s.bezierCurveTo(-.02, -.098 * k, -.1, -.092 * k, -.16, -.078 * k); return s; };
  add(slab(plate(), .03, .011, 4), top).position.z = .056; add(slab(plate(.98), .026, .009, 3), metal).position.z = -.05;
  for (const s of [1, -1]) { const w = add(slab(along2([[-.158, .078 * s], [-.02, .098 * s], [.07, .135 * s], [.07, .117 * s], [-.02, .08 * s], [-.158, .06 * s]]), .056, .005, 2), metal); w.position.z = .02; }
  add(slab(along2([[.13, 0], [.06, .05], [-.03, 0], [.06, -.05]]), .09, .006, 2), dark);
  const bridge = new THREE.CatmullRomCurve3([V(-.118, 0, .062), V(-.112, 0, .1), V(-.07, 0, .135), V(-.005, 0, .142), V(.05, 0, .13), V(.078, 0, .098), V(.082, 0, .062)]), b = add(new THREE.TubeGeometry(bridge, 40, .0165, 14), metal); b.scale.y = 1.55;
  for (const x of [-.118, .082]) { const f = add(new THREE.CylinderGeometry(.03, .036, .014, 24), metal); f.rotation.x = Math.PI / 2; f.position.set(x, 0, .074); }
  g.add(body);
  const tab = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-.036, .036); s.quadraticCurveTo(-.05, .02, -.046, -.03); s.bezierCurveTo(-.05, -.12, -.07, -.18, -.072, -.34); s.quadraticCurveTo(-.07, -.4, 0, -.402); s.quadraticCurveTo(.07, -.4, .072, -.34); s.bezierCurveTo(.07, -.18, .05, -.12, .046, -.03); s.quadraticCurveTo(.05, .02, .036, .036); s.quadraticCurveTo(0, .05, -.036, .036);
  const eye = new THREE.Path(); eye.moveTo(-.022, .012); eye.quadraticCurveTo(-.022, .024, 0, .024); eye.quadraticCurveTo(.022, .024, .022, .012); eye.lineTo(.022, -.036); eye.quadraticCurveTo(.022, -.05, 0, -.05); eye.quadraticCurveTo(-.022, -.05, -.022, -.036); eye.closePath(); s.holes.push(eye);
  add(slab(s, .03, .009, 4), metal, tab);
  const words = new THREE.MeshStandardMaterial({ map: stamp(), transparent: true, roughness: .5, metalness: .4, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const z of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.075, .27), words); m.position.set(0, -.235, z * .0156); if (z < 0) m.rotation.y = Math.PI; tab.add(m); }
  tab.position.set(-.005, 0, .125); g.add(tab); g.scale.setScalar(1.36); return { g, tab };
}

export class Scene {
  constructor(host, { pr = Math.min(Math.max(devicePixelRatio, 1.5), 2) } = {}) {
    const r = this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    r.setPixelRatio(pr); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.16; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.domElement.setAttribute('aria-hidden', 'true'); host?.prepend(r.domElement);
    const s = this.s = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(studio(), .03).texture; s.environmentIntensity = .62; pm.dispose();
    const key = this.key = new THREE.DirectionalLight(0xfff6ea, 2.1); key.position.set(-2.6, 6, 4.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 7; key.shadow.bias = -.0014; key.shadow.normalBias = .03; Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 3.2, bottom: -2.2, near: 1, far: 14 }); key.target.position.set(0, .8, 0); s.add(key, key.target);
    this.cam = new THREE.PerspectiveCamera(20.5, 1, .1, 40); this.cam.position.set(0, 4.8, 8.5); this.cam.lookAt(0, 1.13, 0);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), this.floor = new THREE.ShadowMaterial({ opacity: .2, color: 0x14204a })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 2.3), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: paint(256, 256, (g, S) => { const q = g.createRadialGradient(S / 2, S / 2, S * .2, S / 2, S / 2, S / 2); q.addColorStop(0, 'rgba(16,26,66,.5)'); q.addColorStop(.5, 'rgba(16,26,66,.16)'); q.addColorStop(1, 'rgba(16,26,66,0)'); g.fillStyle = q; g.fillRect(0, 0, S, S); }) })); pool.rotation.x = -Math.PI / 2; pool.position.y = .004; this.pool = pool; s.add(pool);

    const bag = this.bag = new THREE.Group(); s.add(bag); const add = (geo, m, sh = true) => { const x = new THREE.Mesh(geo, m); x.castShadow = sh; x.receiveShadow = true; x.frustumCulled = false; bag.add(x); return x; };
    const cloth = new THREE.MeshPhysicalMaterial({ map: plaid(), bumpMap: weave(), bumpScale: .9, roughness: .5, clearcoat: .22, clearcoatRoughness: .5, side: THREE.FrontSide }); cloth.bumpMap.repeat.set(2, 2); cloth.shadowSide = THREE.DoubleSide;
    this.body = new Grid(129, ROWS.length); add(this.body, cloth); add(this.body, new THREE.MeshStandardMaterial({ color: 0x1a2552, roughness: .9, side: THREE.BackSide, envMapIntensity: .5 }), false);
    const blue = mat(0x1c3f9f, { roughness: .5 }), web = new THREE.MeshPhysicalMaterial({ map: webbing(), roughness: .6, side: THREE.DoubleSide, clearcoat: .1 });
    this.straps = []; for (const z of [1, -1]) for (const k of [-.46, .46]) { const g = new Grid(7, 34); add(g, web, false); this.straps.push([g, k, z]); }
    this.lips = [1, -1].map((z) => { const g = new Rope(61); add(g, blue); return [g, z]; }); this.sideRopes = [1, -1].map((k) => { const g = new Rope(36, 10); add(g, blue, false); return [g, k]; });
    this.handles = [1, -1].map((z) => { const g = new Rope(49); add(g, blue); return [g, z]; });
    this.studs = this.handles.flatMap(([, z]) => [-1, 1].map((x) => { const m = add(new THREE.SphereGeometry(.052, 20, 14), mat(0xe6e9ef, { metalness: .95, roughness: .24, envMapIntensity: 1.8 })); return [m, x, z]; }));
    const scratches = wear(), silver = this.silver = new THREE.MeshPhysicalMaterial({ color: 0xe6e9ef, metalness: 1, roughness: .38, roughnessMap: scratches, bumpMap: scratches, bumpScale: .1, envMapIntensity: 2.1, clearcoat: .25, clearcoatRoughness: .3 }), old = new THREE.MeshStandardMaterial({ color: 0x6d7482, metalness: 1, roughness: .5, envMapIntensity: 1.3 });
    scratches.repeat.set(8, 8);
    const tape = new THREE.MeshStandardMaterial({ map: twill(), roughness: .85, side: THREE.DoubleSide }); this.tapes = [1, -1].map((z) => { const g = new Grid(5, 120); add(g, tape); return [g, z]; });
    this.beads = [1, -1].map((z) => { const g = new Rope(120, 8); add(g, blue, false); return [g, z]; });
    const tg = toothGeometry(), steel = silver.clone(); steel.bumpMap = null; steel.roughness = .34; steel.roughnessMap = null; this.teeth = [1, -1].map((z) => { const m = new THREE.InstancedMesh(tg, steel, TEETH); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; bag.add(m); const c = new THREE.Color(); for (let i = 0; i < TEETH; i++) m.setColorAt(i, c.setScalar(.86 + .14 * Math.abs(Math.sin(i * 12.9898 + z) * 43758.5453 % 1))); return [m, z]; });
    const top = silver.clone(); top.color.set(0x9aa1ae); top.envMapIntensity = 1.35; top.clearcoat = 0; top.roughness = .5; this.slider = slider(silver, old, top); bag.add(this.slider.g);
    const claw = slab(along2([[-.026, -.062], [.026, -.062], [.026, .062], [-.026, .062]]), .075, .013, 4), clip = slab(along2([[-.026, -.034], [.026, -.034], [.026, .034], [-.026, .034]]), .066, .012, 4);
    this.stopL = add(claw, silver); this.stopsR = [1, -1].map((z) => [add(clip, silver), z]);
    const end = mat(0x1c3f9f, { roughness: .7, clearcoat: 0 }); this.ends = [-1, 1].map((x) => [add(new RoundedBoxGeometry(.1, .055, .44, 4, .024), end), x]);

    /* face */
    const ink = this.ink = mat(0x11131a, { roughness: .18, clearcoat: 1, clearcoatRoughness: .08 }), white = mat(0xffffff, { roughness: .2, clearcoat: 1, clearcoatRoughness: .1 });
    this.eyes = [-1, 1].map((x) => { const g = new THREE.Group(), ball = new THREE.Mesh(new THREE.SphereGeometry(.2, 36, 26), white), pupil = new THREE.Group(), p = new THREE.Mesh(new THREE.SphereGeometry(.108, 28, 20), ink), glint = new THREE.Mesh(new THREE.SphereGeometry(.03, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })); ball.scale.z = .5; ball.castShadow = true; p.scale.z = .42; glint.position.set(.035, .045, .042); pupil.add(p, glint); const curve = (pts, r = .026) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 12), ink); const arc = curve([V(-.105, -.03, .085), V(-.06, .045, .105), V(0, .068, .115), V(.06, .045, .105), V(.105, -.03, .085)]), lid = curve([V(-.105, .02, .085), V(-.05, -.012, .11), V(0, -.022, .118), V(.05, -.012, .11), V(.105, .02, .085)]), brow = new THREE.Mesh(new THREE.CapsuleGeometry(.029, .17, 6, 14), ink); brow.rotation.z = Math.PI / 2 + x * -.3; brow.position.set(x * .02, .285, .05); g.add(ball, pupil, arc, lid, brow); bag.add(g); return { g, x, pupil, arc, lid, brow }; });
    const rub = (pts, r) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 14), ink), ends = (m, a, b, r) => { const g = new THREE.Group(); g.add(m); for (const p of [a, b]) { const e = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), ink); e.position.copy(p); g.add(e); } return g; };
    const M = { calm: [V(-.14, .035, 0), V(-.07, -.02, .02), V(0, -.038, .025), V(.07, -.02, .02), V(.14, .035, 0)], look: [V(-.07, .0, 0), V(0, -.018, .015), V(.07, 0, 0)], stuffed: [V(-.17, -.03, 0), V(-.09, .025, .02), V(0, -.015, .025), V(.09, .025, .02), V(.17, -.03, 0)] };
    const plate = mat(0xffffff, { roughness: .35 }); this.mouth = new THREE.Group(); this.mouth.scale.setScalar(1.18); this.mouths = {};
    for (const [k, p] of Object.entries(M)) { const g = new THREE.Group(), back = ends(rub(p, .062), p[0], p.at(-1), .062); back.traverse((o) => { if (o.isMesh) o.material = plate; }); back.scale.z = .4; back.position.z = .0; const f = ends(rub(p, .032), p[0], p.at(-1), .032); f.position.z = .03; g.add(back, f); this.mouths[k] = g; }
    const D = new THREE.Shape(); D.moveTo(-.2, .06); D.quadraticCurveTo(0, .03, .2, .06); D.bezierCurveTo(.2, -.12, .1, -.2, 0, -.2); D.bezierCurveTo(-.1, -.2, -.2, -.12, -.2, .06); const big = new THREE.Mesh(new THREE.ExtrudeGeometry(D, { depth: .03, bevelSize: .022, bevelThickness: .022, bevelSegments: 5, curveSegments: 24 }), ink), tongue = new THREE.Mesh(new THREE.SphereGeometry(.105, 24, 18), mat(0xf0705f, { roughness: .4 })); tongue.scale.set(1, .52, .35); tongue.position.set(0, -.125, .05); this.mouths.happy = new THREE.Group(); this.mouths.happy.add(big, tongue);
    for (const g of Object.values(this.mouths)) this.mouth.add(g); bag.add(this.mouth);

    this.items = {}; for (const k of KEYS) { const g = new THREE.Group(), m = MAKE[k](); m.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); g.add(m); bag.add(g); this.items[k] = g; }
    this.host = host; this.sig = '';
  }
  resize(w, h) { this.w = w; this.h = h; this.r.setSize(w, h); this.cam.aspect = w / h; const k = Math.min(1, (w / h) / .98); this.cam.fov = 2 * Math.atan(Math.tan(20.5 * Math.PI / 360) / k) * 180 / Math.PI; this.cam.updateProjectionMatrix(); }
  /* The bag's skin. k runs -1..1 across, q is the front (+) or back (-), v runs 0..1 up the wall. */
  shape(f, z) {
    const H = 1.72 + .16 * f, zx = lerp(FROM, TO, z), span = TO + .13 - zx, db = .5 + .3 * f, slack = 1 - f;
    this.H = H; this.zx = zx;
    const lens = (x) => { if (x <= zx || x >= zx + span) return 0; const t = (x - zx) / span; return Math.pow(Math.max(0, 4 * t * (1 - t)), .75); };
    const gap = Math.min(.34, span * .22) * smooth(.12, .4, span), out = V(0, 0, 0);
    const dip = (l, sd) => (sd > 0 ? .1 : -.03) * l * Math.min(1, span) + sd * HALF * SIN;       // The front lip sinks as the bag opens, and always sits lower than the back.
    this.rim = (x, side) => { const l = lens(x); return V(x, H - dip(l, side) + .012 * Math.cos(x * 3), side * (gap * l + HALF * COS)); };
    /* Which way the tape points: flat to the middle when shut, standing up when open. */
    this.lean = (x, side) => { const o = smooth(0, .6, lens(x)) * smooth(.15, .5, span) * .8; return V(0, lerp(side * SIN, .93, o), lerp(-side * COS, -side * .32, o)).normalize(); };
    this.wall = (k, q, v, inset = 0, y = v * H, to = out) => {
      const w = RIM + (.06 + .2 * f) * Math.sin(Math.PI * Math.pow(v, .85)) + .05 * (1 - v), d = db * (1 - .4 * v * v * v), x = k * (w - inset), t = smooth(.5, 1, v), sd = Math.sign(q) || 1;
      const l = lens(k * RIM), near = Math.min(1, Math.abs(q) * 6), rz = sd * (gap * l + HALF * COS) * near;
      let zz = lerp(q * (d - inset), rz, t * t * .55 + t * .45); const m = Math.sin(Math.PI * clamp(v)) * Math.abs(q);
      zz += sd * m * (slack * .034 * Math.sin(k * 7 + v * 6 + sd) + .016 * Math.sin(k * 13 - v * 11)) ;
      const yy = y - t * (dip(l, sd) * near - .012 * Math.cos(x * 3)) - slack * .03 * Math.sin(k * 4 + 1) * Math.sin(Math.PI * v);
      return to.set(x, yy, zz);
    };
    this.front = (k, v, side = 1) => { const q = side * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(k), N)), 1 / N); return this.wall(k, q, v, 0, v * H, V()); };
  }
  rebuild(f, z) {
    this.shape(f, z); const H = this.H, o = V();
    this.body.fill((u, _v, _x, y) => { const a = u * Math.PI * 2 - Math.PI / 2, c = -Math.cos(a), s = Math.sin(a), k = Math.sign(c) * Math.pow(Math.abs(c), 2 / N), q = Math.sign(s) * Math.pow(Math.abs(s), 2 / N), [kind, sc, t] = ROWS[y];
      if (kind === 0) { this.wall(k, q, 0, CR, 0, o); o.x *= sc; o.z *= sc; o.y = 0; return o; }
      if (kind === 1) return this.wall(k, q, CR * (1 - Math.cos(t)) / H, CR * (1 - Math.sin(t)), CR * (1 - Math.cos(t)), o);
      const yy = lerp(CR, H, t); return this.wall(k, q, yy / H, 0, yy, o); },
    (u, t, v) => { const a = u * Math.PI * 2 - Math.PI / 2, c = -Math.cos(a), s = Math.sin(a), k = Math.sign(c) * Math.pow(Math.abs(c), 2 / N), q = Math.sign(s) * Math.pow(Math.abs(s), 2 / N); const side = (1 - Math.abs(q)) * Math.sign(k) * .5; const row = ROWS[Math.round(t * (ROWS.length - 1))]; return [(k * RIM + side) / .74 + .5, (row[0] === 0 ? -(1 - row[1]) * .5 : v.y) / .74 + .08]; });
    const e = .002, P = (k, v, s, lift) => { const p = this.front(k, v, s), a = this.front(k + e, v, s).sub(p), b = this.front(k, Math.min(1, v + e), s).sub(this.front(k, v - e, s)), n = a.cross(b).normalize().multiplyScalar(s); return { p: p.addScaledVector(n, lift), n }; }; this.P = P;
    for (const [g, k, s] of this.straps) g.fill((a, b) => P(k + (a - .5) * .15 * s, lerp(.09, .985, b), s, .014 + .012 * Math.sin(a * Math.PI)).p, (a, b) => [a, b * 2.6]);
    const up = V(0, 1, 0), Z = V(0, 0, 1);
    for (const [g, s] of this.lips) g.along(Array.from({ length: 61 }, (_, i) => this.rim(lerp(-RIM, RIM, i / 60), s)), .03, up);
    for (const [g, k] of this.sideRopes) g.along(Array.from({ length: 36 }, (_, i) => { const v = lerp(.1, 1, i / 35); return this.wall(k, 0, v, -.012, v * H, V()); }), .026, Z);
    for (const [g, s] of this.handles) { const a = this.rim(-.46 * RIM, s), b = this.rim(.46 * RIM, s), h = .58 + .06 * f; g.along(Array.from({ length: 49 }, (_, i) => { const t = i / 48, w = Math.sin(Math.PI * t); return V(lerp(a.x, b.x, .5 - .5 * Math.cos(Math.PI * t)) , lerp(a.y, b.y, t) - .05 + (h + .05) * Math.pow(w, .72), lerp(a.z, b.z, t) + s * (.05 + (s > 0 ? .2 : .1) * w)); }), .05, Z); }
    for (const [m, x, s] of this.studs) { const { p } = P(x * .46, .93, s, .035); m.position.copy(p); m.scale.set(1, 1, .5); }
    const D = HALF - .022 * BIG, edge = (x, s) => this.rim(x, s).addScaledVector(this.lean(x, s), D), X = V(), Y = V(), W = V(), M = new THREE.Matrix4();
    const frame = (x, s) => { const p = edge(x, s); X.subVectors(edge(x + .004, s), edge(x - .004, s)).normalize(); Y.copy(this.lean(x, s)); Y.addScaledVector(X, -Y.dot(X)).normalize(); W.crossVectors(X, Y); if (s < 0) { X.negate(); } else { W.negate(); X.negate(); } W.crossVectors(X, Y); if (W.y < -.2 || (Math.abs(W.y) <= .2 && W.z * s < 0)) { X.negate(); W.negate(); } return M.makeBasis(X, Y, W).setPosition(p); };
    const a0 = -RIM + .04, a1 = RIM - .04;
    for (const [g, s] of this.tapes) g.fill((a, b) => { const x = lerp(a0, a1, b); return this.rim(x, s).addScaledVector(this.lean(x, s), D * a).add(V(0, .012 * Math.sin(a * Math.PI), 0)); }, (a, b) => [a, b * 7.6]);
    for (const [g, s] of this.beads) g.along(Array.from({ length: 120 }, (_, i) => edge(lerp(a0, a1, i / 119), s)), .0165, up);
    // Teeth inside the slider can't be seen, so they are left out and never poke through it.
    for (const [m, s] of this.teeth) { for (let i = 0; i < TEETH; i++) { const x = FROM - .1 + (i + (s > 0 ? .5 : 0)) * PITCH, t = frame(x, s); if (x > this.zx - .12 && x < this.zx + .17) t.scale(X.setScalar(.001)); m.setMatrixAt(i, t); } m.instanceMatrix.needsUpdate = true; }
    const flat = (m, x, y = .012, z = 0) => { m.position.set(x, H + y * COS - z * SIN + .012 * Math.cos(x * 3), y * SIN + z * COS); m.rotation.set(TILT, 0, 0); };
    flat(this.slider.g, this.zx, .008); this.slider.g.rotation.set(TILT - Math.PI / 2, 0, 0);
    flat(this.stopL, FROM - .205, .006); this.stopL.rotation.x = TILT - Math.PI / 2;
    for (const [m, s] of this.stopsR) { m.matrixAutoUpdate = false; m.matrix.copy(frame(TO + .212, s)); m.matrixWorldNeedsUpdate = true; }
    for (const [m, x] of this.ends) flat(m, x * (RIM - .025), .0);
    const look = V(); for (const { g, x } of this.eyes) { const { p, n } = P(x * .245, .6, 1, -.015); g.position.copy(p); g.lookAt(look.copy(p).add(n.lerp(Z, .45))); }
    const { p, n } = P(0, .4, 1, .012); this.mouth.position.copy(p); this.mouth.lookAt(look.copy(p).add(n.lerp(Z, .3)));
  }
  update({ full, zip, items, hop, mood, blink, look, turn, tug = 0, sway = 0 }) {
    const f = clamp(full, 0, 1.12), z = clamp(zip); const sig = f.toFixed(4) + z.toFixed(4); if (sig !== this.sig) { this.sig = sig; this.bag.rotation.set(0, 0, 0); this.bag.position.set(0, 0, 0); this.bag.scale.set(1, 1, 1); this.bag.updateMatrixWorld(true); this.rebuild(f, z); }
    this.pose(tug, sway);
    for (const e of this.eyes) { const happy = mood === 'happy'; e.arc.visible = happy; e.lid.visible = blink && !happy; e.pupil.visible = !happy && !blink; e.brow.visible = mood === 'stuffed'; const lx = look[0] * .085, ly = -look[1] * .075; e.pupil.position.set(lx, ly, Math.sqrt(Math.max(.2, 1 - (lx * lx + ly * ly) / .04)) * .1 - .012); }
    for (const k in this.mouths) this.mouths[k].visible = k === mood;
    KEYS.forEach((k, i) => { const g = this.items[k], p = items[k] ?? 0, x = SLOT[k], cover = smooth(x - .16, x + .1, this.zx); g.visible = p > .02 && cover < .995; if (!g.visible) return; const tall = { copies: .23, caches: .33, installers: .16, screenshots: .23, logs: .36, big: .3, camera: .2, film: .16, polaroid: .24 }[k]; const s = (k === 'big' ? .86 : 1.02) * smooth(0, .3, p) * (1 - .3 * cover); g.scale.setScalar(s); g.position.set(x * (1 - .06 * cover), this.H - .4 + tall * .55 + (1 - p) * 1.5 - cover * .95, -.2 * cover + { copies: -.02, caches: .02, installers: -.02, screenshots: .04, logs: -.14, big: -.03, camera: .03, film: .02, polaroid: -.17 }[k]); g.rotation.set(-.04, (1 - p) * 1.6 + [.25, -.2, .15, .1, -.18, -.3, .22, -.2, .1][i], [.12, -.12, .1, .03, -.07, -.16, .1, -.12, -.03][i] + (1 - p) * .5); });
    const sq = hop * .0009; this.bag.position.y = Math.max(0, hop) / 150; this.bag.scale.set(1 - sq, 1 + sq * 1.6, 1 - sq); this.bag.rotation.set(turn[1], -.3 + turn[0], turn[2] || 0);
    this.pool.scale.setScalar(1 - Math.max(0, hop) / 320 + .04 * f); this.r.render(this.s, this.cam);
  }
  /* tug 0: the tab lies over the front lip. tug 1: it points the way you pull. sway swings it on its hinge. */
  pose(tug, sway) {
    const basis = (len, wide) => { const y = len.normalize().negate(), x = wide.addScaledVector(y, -wide.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, V().crossVectors(x, y))); };
    const hang = basis(V(Math.sin(sway), -.93 * Math.cos(sway), -.2), V(1, 0, 0)), t = Math.sign(tug || 1), pull = basis(V(t, -.36, .3), V(0, .86 * t, .5)); this.slider.tab.quaternion.copy(hang).slerp(pull, clamp(Math.abs(tug)));
  }
  project(p) { const v = p.clone().applyMatrix4(this.bag.matrixWorld).project(this.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
  grip() { this.bag.updateMatrixWorld(true); const c = this.project(V(this.zx, this.H + .05, .02)), e = this.slider.tab.localToWorld(V(0, -.36, 0)).project(this.cam), t = [(e.x + 1) / 2 * this.w, (1 - e.y) / 2 * this.h]; return { c, t }; }
  track() { const a = this.project(V(FROM, this.H, 0)), b = this.project(V(TO, this.H, 0)); return [b[0] - a[0], b[1] - a[1]]; }
  dark(on) { this.floor.opacity = on ? .45 : .2; this.floor.color.set(on ? 0 : 0x14204a); this.pool.material.color.set(on ? 0 : 0xffffff); this.s.environmentIntensity = on ? .55 : .62; }
  /* Each object photographed once, for the list. */
  portraits(px = 128) {
    const old = this.r.getSize(new THREE.Vector2()), pr = this.r.getPixelRatio(), out = {}, cam = new THREE.PerspectiveCamera(20, .8, .1, 20); cam.position.set(0, 1.05, 3.55); cam.lookAt(0, .41, 0);
    const vis = [this.bag, this.pool, this.floor]; this.bag.visible = this.pool.visible = false; this.r.setPixelRatio(1); this.r.setSize(px * .8, px, false);
    for (const k of KEYS) { const m = MAKE[k](); m.rotation.y = { installers: .1, big: -.3, caches: .1 }[k] ?? -.32; this.s.add(m); this.r.render(this.s, cam); out[k] = this.r.domElement.toDataURL(); this.s.remove(m); m.traverse((o) => { o.geometry?.dispose(); }); }
    this.bag.visible = this.pool.visible = true; this.r.setPixelRatio(pr); this.r.setSize(old.x, old.y); return out;
  }
}
