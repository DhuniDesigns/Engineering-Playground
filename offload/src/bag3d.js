/* The bag, in real time 3D. Everything here is modelled in code: no downloaded models or pictures.
   Build: npx esbuild src/bag3d.js --bundle --minify --format=iife --global-name=Bag3D --outfile=bag3d.js */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const N = 3.1, RIM = 1.08, SLOT = { copies: -.64, caches: -.36, installers: -.04, screenshots: .26, logs: .5, big: .7 };
export const KEYS = ['caches', 'logs', 'copies', 'installers', 'screenshots', 'big'];

/* ---------- light: a small studio with three softboxes ---------- */
function studio() {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x8c93a4, side: THREE.BackSide })));
  for (const [x, y, z, w, h, p] of [[-5, 6, 5, 7, 4, 7], [7, 2, 3, 2, 8, 4], [0, 8, -4, 9, 3, 4]]) {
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
  big() { const g = new THREE.Group(), m = mat(0x6b7ea6, { metalness: .25, roughness: .3 }), b = new THREE.Mesh(new THREE.SphereGeometry(.3, 40, 28), m); b.scale.set(1, .94, .82); b.position.y = .29; g.add(b); const c = new THREE.CatmullRomCurve3([V(-.17, .46, 0), V(-.2, .62, 0), V(-.13, .75, 0), V(.13, .75, 0), V(.2, .62, 0), V(.17, .46, 0)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 40, .058, 16), m)); return g; },
};

/* ---------- geometry that can be reshaped every frame ---------- */
class Grid extends THREE.BufferGeometry { constructor(c, r) { super(); this.c = c; this.r = r; this.setAttribute('position', new THREE.BufferAttribute(new Float32Array(c * r * 3), 3)); this.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(c * r * 2), 2)); const i = []; for (let y = 0; y < r - 1; y++) for (let x = 0; x < c - 1; x++) { const a = y * c + x; i.push(a, a + 1, a + c, a + 1, a + c + 1, a + c); } this.setIndex(i); }
  fill(f, uv) { const p = this.attributes.position, t = this.attributes.uv; let i = 0; for (let y = 0; y < this.r; y++) for (let x = 0; x < this.c; x++, i++) { const v = f(x / (this.c - 1), y / (this.r - 1), x, y); p.setXYZ(i, v.x, v.y, v.z); if (uv) { const q = uv(x / (this.c - 1), y / (this.r - 1), v); t.setXY(i, q[0], q[1]); } } p.needsUpdate = t.needsUpdate = true; this.computeVertexNormals(); this.computeBoundingSphere(); } }
class Rope extends Grid { constructor(n, side = 14) { super(side + 1, n); this.n = n; }
  along(points, r, ref) { const T = V(), A = V(), B = V(), o = V(); let last = -1; this.fill((s, _t, _x, y) => { if (y !== last) { last = y; T.subVectors(points[Math.min(y + 1, this.n - 1)], points[Math.max(y - 1, 0)]).normalize(); A.crossVectors(ref, T).normalize(); B.crossVectors(T, A); } const a = -s * Math.PI * 2; return o.copy(points[y]).addScaledVector(A, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r); }, (s, t) => [s, t * 6]); } }

const ROWS = []; for (const s of [0, .35, .7, 1]) ROWS.push([0, s, 0]); for (let i = 1; i <= 6; i++) ROWS.push([1, 1, i / 6 * Math.PI / 2]); for (let i = 1; i <= 30; i++) ROWS.push([2, 1, i / 30]);
const CR = .2;

export class Scene {
  constructor(host, { pr = Math.min(devicePixelRatio, 2) } = {}) {
    const r = this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    r.setPixelRatio(pr); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.16; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.domElement.setAttribute('aria-hidden', 'true'); host?.prepend(r.domElement);
    const s = this.s = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(studio(), .03).texture; s.environmentIntensity = .62; pm.dispose();
    const key = this.key = new THREE.DirectionalLight(0xfff6ea, 2.1); key.position.set(-2.6, 6, 4.2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 7; key.shadow.bias = -.0006; key.shadow.normalBias = .03; Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 3.2, bottom: -2.2, near: 1, far: 14 }); key.target.position.set(0, .8, 0); s.add(key, key.target);
    this.cam = new THREE.PerspectiveCamera(24, 1, .1, 40); this.cam.position.set(0, 3.5, 9); this.cam.lookAt(0, 1.24, 0);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), this.floor = new THREE.ShadowMaterial({ opacity: .2, color: 0x14204a })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 2.3), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: paint(256, 256, (g, S) => { const q = g.createRadialGradient(S / 2, S / 2, S * .2, S / 2, S / 2, S / 2); q.addColorStop(0, 'rgba(16,26,66,.5)'); q.addColorStop(.5, 'rgba(16,26,66,.16)'); q.addColorStop(1, 'rgba(16,26,66,0)'); g.fillStyle = q; g.fillRect(0, 0, S, S); }) })); pool.rotation.x = -Math.PI / 2; pool.position.y = .004; this.pool = pool; s.add(pool);

    const bag = this.bag = new THREE.Group(); s.add(bag); const add = (geo, m, sh = true) => { const x = new THREE.Mesh(geo, m); x.castShadow = sh; x.receiveShadow = true; x.frustumCulled = false; bag.add(x); return x; };
    const cloth = new THREE.MeshPhysicalMaterial({ map: plaid(), bumpMap: weave(), bumpScale: .9, roughness: .5, clearcoat: .22, clearcoatRoughness: .5, side: THREE.FrontSide }); cloth.bumpMap.repeat.set(2, 2); cloth.shadowSide = THREE.DoubleSide;
    this.body = new Grid(129, ROWS.length); add(this.body, cloth); add(this.body, new THREE.MeshStandardMaterial({ color: 0x1a2552, roughness: .9, side: THREE.BackSide, envMapIntensity: .5 }), false);
    const blue = mat(0x1c3f9f, { roughness: .5 }), web = new THREE.MeshPhysicalMaterial({ map: webbing(), roughness: .6, side: THREE.DoubleSide, clearcoat: .1 });
    this.straps = []; for (const z of [1, -1]) for (const k of [-.46, .46]) { const g = new Grid(7, 34); add(g, web, false); this.straps.push([g, k, z]); }
    this.lips = [1, -1].map((z) => { const g = new Rope(61); add(g, blue); return [g, z]; }); this.sideRopes = [1, -1].map((k) => { const g = new Rope(36, 10); add(g, blue, false); return [g, k]; });
    this.handles = [1, -1].map((z) => { const g = new Rope(49); add(g, blue); return [g, z]; });
    this.studs = this.handles.flatMap(([, z]) => [-1, 1].map((x) => { const m = add(new THREE.SphereGeometry(.052, 20, 14), mat(0xf3d27a, { metalness: .85, roughness: .25 })); return [m, x, z]; }));
    const tooth = new RoundedBoxGeometry(.022, .035, .06, 2, .008); this.teeth = [1, -1].map((z) => { const m = new THREE.InstancedMesh(tooth, mat(0xf2f5fc, { metalness: .2, roughness: .3 }), 54); m.frustumCulled = false; bag.add(m); return [m, z]; });
    this.runner = add(new RoundedBoxGeometry(.15, .09, .17, 4, .035), mat(0xe9edf6, { metalness: .9, roughness: .22 }));
    this.stops = [-1, 1].map((x) => [add(new THREE.SphereGeometry(.062, 20, 16), blue), x]);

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
  resize(w, h) { this.w = w; this.h = h; this.r.setSize(w, h); this.cam.aspect = w / h; const k = Math.min(1, (w / h) / .98); this.cam.fov = 2 * Math.atan(Math.tan(24 * Math.PI / 360) / k) * 180 / Math.PI; this.cam.updateProjectionMatrix(); }
  /* The bag's skin. k runs -1..1 across, q is the front (+) or back (-), v runs 0..1 up the wall. */
  shape(f, z) {
    const H = 1.72 + .16 * f, zx = lerp(-RIM + .1, RIM, z), span = RIM - zx, db = .5 + .3 * f, slack = 1 - f;
    this.H = H; this.zx = zx;
    const lens = (x) => { if (x <= zx || span < .02) return 0; const t = (x - zx) / span; return Math.pow(Math.max(0, 4 * t * (1 - t)), .75); };
    const gap = Math.min(.36, span * .22), out = V(0, 0, 0);
    this.rim = (x, side) => { const l = lens(x); return V(x, H - (side > 0 ? .085 : -.03) * l * Math.min(1, span) + .012 * Math.cos(x * 3), side * (gap * l + .03)); };
    this.wall = (k, q, v, inset = 0, y = v * H, to = out) => {
      const w = RIM + (.06 + .2 * f) * Math.sin(Math.PI * Math.pow(v, .85)) + .05 * (1 - v), d = db * (1 - .4 * v * v * v), x = k * (w - inset), t = smooth(.5, 1, v), sd = Math.sign(q) || 1;
      const l = lens(k * RIM), rz = sd * (gap * l + .03) * Math.min(1, Math.abs(q) * 6);
      let zz = lerp(q * (d - inset), rz, t * t * .55 + t * .45); const m = Math.sin(Math.PI * clamp(v)) * Math.abs(q);
      zz += sd * m * (slack * .034 * Math.sin(k * 7 + v * 6 + sd) + .016 * Math.sin(k * 13 - v * 11)) ;
      const yy = y - t * ((sd > 0 ? .085 : -.03) * l * Math.min(1, span) - .012 * Math.cos(x * 3)) - slack * .03 * Math.sin(k * 4 + 1) * Math.sin(Math.PI * v);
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
    for (const [g, s] of this.lips) g.along(Array.from({ length: 61 }, (_, i) => this.rim(lerp(-RIM, RIM, i / 60), s)), .036, up);
    for (const [g, k] of this.sideRopes) g.along(Array.from({ length: 36 }, (_, i) => { const v = lerp(.1, 1, i / 35); return this.wall(k, 0, v, -.012, v * H, V()); }), .026, Z);
    for (const [g, s] of this.handles) { const a = this.rim(-.46 * RIM, s), b = this.rim(.46 * RIM, s), h = .8 + .06 * f; g.along(Array.from({ length: 49 }, (_, i) => { const t = i / 48, w = Math.sin(Math.PI * t); return V(lerp(a.x, b.x, .5 - .5 * Math.cos(Math.PI * t)) , lerp(a.y, b.y, t) - .05 + (h + .05) * Math.pow(w, .72), lerp(a.z, b.z, t) + s * (.045 + (s > 0 ? .24 : .1) * w)); }), .05, Z); }
    for (const [m, x, s] of this.studs) { const { p } = P(x * .46, .93, s, .035); m.position.copy(p); m.scale.set(1, 1, .5); }
    for (const [m, x] of this.stops) m.position.copy(this.rim(x * (RIM - .005), 1)).setZ(0);
    const q = new THREE.Matrix4(); for (const [m, s] of this.teeth) { for (let i = 0; i < 54; i++) { const x = lerp(-RIM + .05, RIM - .05, (i + (s > 0 ? .5 : 0)) / 54), p = this.rim(x, s); q.makeTranslation(p.x, p.y + .03, p.z - s * (p.z * s > .05 ? .035 : .022)); m.setMatrixAt(i, q); } m.instanceMatrix.needsUpdate = true; }
    const r = this.rim(this.zx, 1); this.runner.position.set(this.zx, r.y + .035, 0);
    const look = V(); for (const { g, x } of this.eyes) { const { p, n } = P(x * .245, .6, 1, -.015); g.position.copy(p); g.lookAt(look.copy(p).add(n.lerp(Z, .45))); }
    const { p, n } = P(0, .4, 1, .012); this.mouth.position.copy(p); this.mouth.lookAt(look.copy(p).add(n.lerp(Z, .3)));
  }
  update({ full, zip, items, hop, mood, blink, look, turn }) {
    const f = clamp(full, 0, 1.12), z = clamp(zip); const sig = f.toFixed(4) + z.toFixed(4); if (sig !== this.sig) { this.sig = sig; this.bag.rotation.set(0, 0, 0); this.bag.position.set(0, 0, 0); this.bag.scale.set(1, 1, 1); this.bag.updateMatrixWorld(true); this.rebuild(f, z); }
    for (const e of this.eyes) { const happy = mood === 'happy'; e.arc.visible = happy; e.lid.visible = blink && !happy; e.pupil.visible = !happy && !blink; e.brow.visible = mood === 'stuffed'; const lx = look[0] * .085, ly = -look[1] * .075; e.pupil.position.set(lx, ly, Math.sqrt(Math.max(.2, 1 - (lx * lx + ly * ly) / .04)) * .1 - .012); }
    for (const k in this.mouths) this.mouths[k].visible = k === mood;
    KEYS.forEach((k, i) => { const g = this.items[k], p = items[k], x = SLOT[k], cover = smooth(x - .16, x + .1, this.zx); g.visible = p > .02 && cover < .995; if (!g.visible) return; const tall = { copies: .23, caches: .33, installers: .16, screenshots: .23, logs: .36, big: .3 }[k]; const s = (k === 'big' ? .86 : 1.02) * smooth(0, .3, p); g.scale.setScalar(s); g.position.set(x * (1 - .06 * cover), this.H - .4 + tall * .55 + (1 - p) * 1.5 - cover * 1.05, { copies: -.02, caches: .02, installers: -.02, screenshots: .04, logs: -.14, big: -.03 }[k]); g.rotation.set(-.04, (1 - p) * 1.6 + [.25, -.2, .15, .1, -.18, -.3][i], [.12, -.12, .1, .03, -.07, -.16][i] + (1 - p) * .5); });
    const sq = hop * .0009; this.bag.position.y = Math.max(0, hop) / 150; this.bag.scale.set(1 - sq, 1 + sq * 1.6, 1 - sq); this.bag.rotation.set(turn[1], -.3 + turn[0], turn[2] || 0);
    this.pool.scale.setScalar(1 - Math.max(0, hop) / 320 + .04 * f); this.r.render(this.s, this.cam);
  }
  project(p) { const v = p.clone().applyMatrix4(this.bag.matrixWorld).project(this.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
  pull() { const a = this.rim(this.zx, 1); return this.project(V(this.zx, a.y + .05, .02)); }
  track() { const a = this.project(V(-RIM + .1, this.H, 0)), b = this.project(V(RIM, this.H, 0)); return [b[0] - a[0], b[1] - a[1]]; }
  dark(on) { this.floor.opacity = on ? .45 : .2; this.floor.color.set(on ? 0 : 0x14204a); this.pool.material.color.set(on ? 0 : 0xffffff); this.s.environmentIntensity = on ? .55 : .62; }
  /* Each object photographed once, for the list. */
  portraits(px = 128) {
    const old = this.r.getSize(new THREE.Vector2()), pr = this.r.getPixelRatio(), out = {}, cam = new THREE.PerspectiveCamera(20, .8, .1, 20); cam.position.set(0, 1.05, 3.55); cam.lookAt(0, .41, 0);
    const vis = [this.bag, this.pool, this.floor]; this.bag.visible = this.pool.visible = false; this.r.setPixelRatio(1); this.r.setSize(px * .8, px, false);
    for (const k of KEYS) { const m = MAKE[k](); m.rotation.y = { installers: .1, big: -.3, caches: .1 }[k] ?? -.32; this.s.add(m); this.r.render(this.s, cam); out[k] = this.r.domElement.toDataURL(); this.s.remove(m); m.traverse((o) => { o.geometry?.dispose(); }); }
    this.bag.visible = this.pool.visible = true; this.r.setPixelRatio(pr); this.r.setSize(old.x, old.y); return out;
  }
}
