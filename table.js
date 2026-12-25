// The 3D table: lighting, cards, props, particles and motion.
import * as T from './three.module.min.js';
import { drawFace, drawBack, drawScene, drawTable } from './themes.js';
import { face } from './engine.js';
import { canvas, rng } from './art.js';

const V = (x, y, z) => new T.Vector3(x, y, z), CW = 1, CH = 1.5, TH = .016, HALF = Math.PI / 2;
const Q = (x, y, z, o = 'YXZ') => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, o));
const ease = { out: t => 1 - (1 - t) ** 3, inout: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, back: t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2 };
const calm = matchMedia('(prefers-reduced-motion: reduce)');

function cardShape(w = CW, h = CH, r = .075) { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function faceGeo() { const g = new T.ShapeGeometry(cardShape(), 6), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / CW + .5, p.getY(i) / CH + .5); return g; }

export class Table {
  constructor(el) {
    this.r = new T.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' });
    this.r.toneMapping = T.NeutralToneMapping; this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFSoftShadowMap;
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(56, 1, .1, 60);
    this.gFace = faceGeo(); this.gEdge = new T.ExtrudeGeometry(cardShape(), { depth: TH, bevelEnabled: false, curveSegments: 5 }); this.gEdge.translate(0, 0, -TH / 2);
    this.mEdge = new T.MeshStandardMaterial({ color: '#f3ead8', roughness: .8 });
    this.cards = new Map(); this.mats = new Map(); this.time = 0; this.speed = 1; this.sway = 0; this.shake = 0; this.night = 0; this.nightTo = 0; this.lift = -1; this.dir = 1; this.spin = 0;
    this.key = new T.SpotLight('#fff', 260, 40, .62, .75, 2); this.key.position.set(-2.6, 10.5, 3.4); this.key.target.position.set(0, 0, -.6); this.key.castShadow = true; this.key.shadow.mapSize.set(1024, 1024); this.key.shadow.radius = 5; this.key.shadow.bias = -.0006; this.key.shadow.camera.near = 4; this.key.shadow.camera.far = 18;
    this.hemi = new T.HemisphereLight('#fff', '#221a14', .9); this.acc = new T.PointLight('#f80', 14, 9, 1.6); this.acc.position.set(2.4, 1.5, -1.4); this.fillL = new T.DirectionalLight('#fff', .7); this.fillL.position.set(1, 4, 8);
    this.scene.add(this.key, this.key.target, this.hemi, this.acc, this.fillL);
    this.world = new T.Group(); this.scene.add(this.world);
    this.deck = new T.Group(); this.deckBody = new T.Mesh(this.gEdge, this.mEdge); this.deckTop = new T.Mesh(this.gFace, this.mEdge); this.deck.scale.set(1.25, 1, 1.25); this.deck.add(this.deckBody, this.deckTop); this.deck.position.set(-.98, 0, .1); this.deckBody.castShadow = this.deckBody.receiveShadow = true; this.scene.add(this.deck);
    this.ring = new T.Mesh(new T.PlaneGeometry(3.7, 3.7), new T.MeshBasicMaterial({ map: this.ringTex(), transparent: true, depthWrite: false, opacity: .85 })); this.ring.rotation.x = -HALF; this.ring.position.set(.8, .012, .1); this.scene.add(this.ring);
    this.fx = []; this.initParticles(); this.ray = new T.Raycaster();
    this.clock = performance.now(); this.running = true;
    const loop = now => { if (this.running) { const dt = Math.min(.05, (now - this.clock) / 1000); this.clock = now; this.tick(dt); } requestAnimationFrame(loop); };
    this.start = () => requestAnimationFrame(loop);
  }
  ringTex() { const v = canvas(512, 512), c = v.getContext('2d'); c.translate(256, 256); c.strokeStyle = '#fff'; c.lineWidth = 5; c.globalAlpha = .9; c.beginPath(); c.arc(0, 0, 232, 0, 7); c.stroke(); c.globalAlpha = .35; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 214, 0, 7); c.stroke(); c.globalAlpha = .95; for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); c.translate(0, -223); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-20, -20); c.lineTo(18, 0); c.lineTo(-20, 20); c.lineTo(-9, 0); c.fill(); c.restore(); } const t = new T.CanvasTexture(v); t.colorSpace = T.SRGBColorSpace; return t; }
  tex(v, rep) { const t = new T.CanvasTexture(v); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); } return t; }

  setTheme(th) {
    if (this.theme === th) return; this.theme = th;
    this.mats.forEach(m => { m.map?.dispose(); m.dispose(); }); this.mats.clear();
    this.world.traverse(o => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.bumpMap?.dispose(); m.dispose(); } }); this.world.clear(); this.flames = [];
    const w = this.world, L = th.light, t = th.table;
    this.key.color.set(L.key); this.acc.color.set(L.acc); this.hemi.color.set(L.sky); this.scene.background = new T.Color(th.ui.bg);
    // reflections: a tiny studio in the theme's colours
    const env = new T.Scene(); env.background = new T.Color(L.sky).multiplyScalar(.35); const pane = (c, i, x, y, z, a, b) => { const m = new T.Mesh(new T.PlaneGeometry(a, b), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    pane(L.key, 7, -4, 7, 2, 4, 3); pane(L.acc, 4, 7, 3, -3, 2, 5); pane('#ffffff', 1.6, 0, 5, -8, 12, 3); const pm = new T.PMREMGenerator(this.r); this.scene.environment?.dispose(); this.scene.environment = pm.fromScene(env, .03).texture; this.scene.environmentIntensity = .55; pm.dispose();
    const back = new T.Mesh(new T.PlaneGeometry(17, 7.8), new T.MeshBasicMaterial({ map: this.tex(drawScene(th)), toneMapped: false })); back.position.set(0, -.9, -10); back.scale.setScalar(this.backScale || 1); this.backdrop = back; w.add(back);
    const tv = drawTable(th), tt = this.tex(tv, 1), bump = new T.CanvasTexture(tv); const shiny = { gloss: .16, deco: .2, tile: .14 }[t.kind] ?? .46;
    const top = new T.Mesh(new T.CircleGeometry(4.9, 72), new T.MeshPhysicalMaterial({ map: tt, bumpMap: bump, bumpScale: t.kind === 'tile' ? 3 : 1.4, roughness: shiny, clearcoat: shiny < .3 ? .7 : .35, clearcoatRoughness: .25 })); top.rotation.x = -HALF; top.receiveShadow = true; w.add(top);
    const rim = new T.Mesh(new T.TorusGeometry(4.98, .17, 16, 90), new T.MeshStandardMaterial({ color: t.rim, roughness: .3, metalness: .55 })); rim.rotation.x = HALF; rim.position.y = -.03; w.add(rim);
    const skirt = new T.Mesh(new T.CylinderGeometry(4.95, 4.5, 1.6, 60, 1, true), new T.MeshStandardMaterial({ color: t.b, roughness: .7 })); skirt.position.y = -.9; w.add(skirt);
    this.props(th); const bm = new T.MeshStandardMaterial({ map: this.tex(drawBack(th)), roughness: .42 }); this.mats.set('back', bm); this.deckTop.material = bm;
    for (const c of this.cards.values()) { c.back.material = bm; if (c.k) c.front.material = this.mat(c.k, c.dim); }
    this.setFx(th.fx);
  }
  mat(k, dim) {
    const key = [k.s, k.k, k.v, k.b || 0, this.isNight ? 1 : 0].join(); let m = this.mats.get(key);
    if (!m) { m = new T.MeshStandardMaterial({ map: this.tex(drawFace(this.theme, k, this.isNight)), roughness: .4, metalness: k.k === 'num' ? 0 : .12, emissive: '#ffffff', emissiveIntensity: this.isNight ? .55 : .3 }); m.emissiveMap = m.map; this.mats.set(key, m); }
    if (!dim) return m; let d = this.mats.get(key + 'd'); if (!d) { d = m.clone(); d.color.set('#9a9aa4'); d.emissiveIntensity *= .42; this.mats.set(key + 'd', d); } return d;
  }
  clear() { for (const c of this.cards.values()) this.scene.remove(c.g); this.cards.clear(); }
  // ---- props built from simple solids ----
  props(th) {
    const w = this.world, kind = th.props, S = th.suits.map(s => s.c), put = (g, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; w.add(o); return o; };
    const M = (c, r = .5, m = 0, x = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...x }), lathe = (...p) => new T.LatheGeometry(p.map(q => new T.Vector2(q[0], q[1])), 36);
    const glass = () => new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .04, transparent: true, opacity: .28, clearcoat: 1, side: T.DoubleSide, depthWrite: false, envMapIntensity: 2 });
    const L = -2.35, R = 2.4;
    const flame = (x, y, z) => { const s = new T.Sprite(new T.SpriteMaterial({ map: this.glow('#fff0b8', '#ff8a1e'), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); s.position.set(x, y, z); s.scale.set(.42, .7, 1); w.add(s); this.flames.push(s); };
    if (kind === 'candles') for (const [x, z, h, r] of [[R, -1.5, 1.05, .17], [R + .42, -1.0, .6, .2], [L - .1, -1.4, .8, .18], [L - .45, -.8, .42, .22]]) { put(lathe([0, 0], [r * 1.9, 0], [r * 2, .06], [r * 1.2, .09], [0, .09]), M('#a8782c', .3, .8), x, 0, z); put(lathe([0, 0], [r, 0], [r * .96, h * .9], [r * .8, h], [r * .5, h * .95], [0, h * .93]), M('#f6e4bc', .6, 0, { emissive: '#a8541a', emissiveIntensity: .35 }), x, .08, z); flame(x, h + .26, z); }
    if (kind === 'blocks') { const b = new T.BoxGeometry(.5, .5, .5), cy = new T.CylinderGeometry(.25, .25, .5, 28), cone = new T.ConeGeometry(.38, .42, 4); for (const [g, c, x, y, z, r] of [[b, 0, R, .25, -1.4, .3], [b, 1, R + .5, .25, -1.1, -.2], [cy, 2, R + .05, .75, -1.4, 0], [cone, 3, R + .05, 1.21, -1.4, .8], [b, 3, L, .25, -1.3, .5], [cy, 1, L - .5, .25, -.9, 0], [b, 0, L - .05, .75, -1.32, .1], [cone, 2, L - .5, .71, -.9, .3]]) put(g, M(S[c], .42), x, y, z, 0, r); }
    if (kind === 'desk') { put(lathe([0, 0], [.32, 0], [.34, .7], [.3, .7], [.28, .08], [0, .08]), M('#ff6fa0', .25), R + .1, 0, -1.2); put(new T.TorusGeometry(.2, .05, 12, 24), M('#ff6fa0', .25), R + .48, .36, -1.2); put(new T.CylinderGeometry(.29, .29, .02, 30), M('#3a1c10', .1), R + .1, .6, -1.2); put(new T.BoxGeometry(.6, .06, 1.1), M('#141420', .15, .4), L - .1, .04, -1.0, 0, .35); put(new T.PlaneGeometry(.53, 1.02), new T.MeshBasicMaterial({ color: '#7dffcf' }), L - .1, .075, -1.0, -HALF, 0, .35); for (let i = 0; i < 3; i++) put(new T.BoxGeometry(.34, .03, .34), M(['#ffd54a', '#7dffcf', '#ff8fc0'][i]), R - .1 + i * .06, .02 + i * .03, -.35 - i * .04, 0, i * .3); }
    if (kind === 'glass' || kind === 'coupes') {
      if (kind === 'glass') { const g = lathe([0, 0], [.26, 0], [.3, .55], [.27, .55], [.24, .08], [0, .08]); put(g, glass(), R, 0, -1.2); put(new T.CylinderGeometry(.25, .235, .24, 30), M('#c8701a', .05, 0, { transparent: true, opacity: .85 }), R, .21, -1.2); put(lathe([0, 0], [.34, 0], [.4, .3], [.36, .62], [.12, .8], [.11, 1.1], [.17, 1.14]), glass(), R + .55, 0, -1.7); put(new T.CylinderGeometry(.35, .31, .36, 30), M('#a84f12', .05, 0, { transparent: true, opacity: .85 }), R + .55, .2, -1.7); put(new T.SphereGeometry(.15, 24, 16), glass(), R + .55, 1.28, -1.7); const env = put(new T.BoxGeometry(.95, .02, .62), M('#efe2c4', .8), L, .02, -1.1, 0, .4); env.add(Object.assign(new T.Mesh(new T.CylinderGeometry(.1, .11, .03, 20), M('#a32a38', .3)), {})).children[0].position.y = .02; put(new T.TorusGeometry(.09, .025, 10, 24), M('#cf9a4a', .25, .9), L + .35, .03, -.5, HALF); put(new T.CylinderGeometry(.022, .022, .45, 10), M('#cf9a4a', .25, .9), L + .1, .03, -.42, 0, .3, HALF); }
      else { for (const [x, z, c, s] of [[R + .05, -1.2, '#ff8a3a', 1], [L - .05, -1.3, '#ff5cab', 1.05]]) { put(lathe([0, 0], [.24, 0], [.22, .03], [.03, .06], [.025, .5], [.12, .58], [.36, .74], [.4, .86]).scale(s, s, s), glass(), x, 0, z); put(lathe([0, .57], [.11, .58], [.33, .73], [.345, .78], [0, .78]).scale(s, s, s), M(c, .08, 0, { transparent: true, opacity: .88, emissive: c, emissiveIntensity: .35 }), x, 0, z); put(new T.SphereGeometry(.07, 18, 12), M('#c4122e', .2), x + .16, .86 * s, z + .05); } for (const [x, z, r] of [[R - .1, -.45, .4], [R + .28, -.3, 1]]) { const d = put(new T.BoxGeometry(.22, .22, .22), M('#ff3f9a', .15), x, .11, z, 0, r); for (const [a, b] of [[-.05, -.05], [.05, .05], [0, 0]]) { const q = new T.Mesh(new T.CircleGeometry(.018, 10), new T.MeshBasicMaterial({ color: '#fff' })); q.position.set(a, .112, b); q.rotation.x = -HALF; d.add(q); } } }
    }
    if (kind === 'reel') { const sh = new T.Shape(); sh.absarc(0, 0, .56, 0, 7); for (let i = 0; i < 5; i++) { const h = new T.Path(); h.absarc(Math.cos(i * 1.257) * .33, Math.sin(i * 1.257) * .33, .13, 0, 7); sh.holes.push(h); } const g = new T.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: false }); const m = M('#c9ccd2', .22, .95); put(g, m, R + .15, .05, -1.2, -HALF); put(g, m, R + .15, .22, -1.2, -HALF); put(new T.CylinderGeometry(.42, .42, .15, 40), M('#121214', .3), R + .15, .15, -1.2); put(new T.BoxGeometry(.9, .06, .66), M('#161616', .5), L - .05, .04, -1.1, 0, .35); for (let i = 0; i < 5; i++) put(new T.BoxGeometry(.18, .07, .16), M(i % 2 ? '#111' : '#f4f0e4', .5), L - .37 + i * .17, .06, -1.42 - i * .062, 0, .35); }
    if (kind === 'globe') { const v = canvas(512, 256), c = v.getContext('2d'), r = rng('globe'); c.fillStyle = '#1a6a84'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#d9b070'; for (let i = 0; i < 9; i++) { c.beginPath(); const x = r() * 512, y = 50 + r() * 150; for (let a = 0; a < 6.3; a += .3) c.lineTo(x + Math.cos(a) * (30 + r() * 26), y + Math.sin(a) * (20 + r() * 20)); c.fill(); } const g = put(new T.SphereGeometry(.42, 36, 24), new T.MeshStandardMaterial({ map: this.tex(v), roughness: .3 }), R + .15, .66, -1.3); this.globe = g; put(new T.TorusGeometry(.48, .022, 10, 40, 3.6), M('#c9963c', .2, .95), R + .15, .66, -1.3, 0, 0, -1.4); put(lathe([0, 0], [.3, 0], [.28, .05], [.05, .1], [.04, .2]), M('#c9963c', .25, .9), R + .15, 0, -1.3); put(new T.CylinderGeometry(.3, .32, .1, 40), M('#c9963c', .2, .95), L, .05, -1.1); put(new T.CylinderGeometry(.26, .26, .02, 40), M('#fbf3df', .5), L, .1, -1.1); put(new T.ConeGeometry(.045, .22, 4), M('#c4322a', .4), L, .125, -1.2, -HALF); put(new T.ConeGeometry(.045, .22, 4), M('#22313f', .4), L, .125, -1.0, HALF); }
    else this.globe = null;
  }
  glow(a, b) { const v = canvas(64, 96), c = v.getContext('2d'); c.scale(1, 1.5); const g = c.createRadialGradient(32, 38, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.2, a); g.addColorStop(.45, b); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(v); t.colorSpace = T.SRGBColorSpace; return t; }

  // ---- particles ----
  initParticles() {
    const n = this.N = 240, g = new T.BufferGeometry(); this.pp = new Float32Array(n * 3); this.pc = new Float32Array(n * 3); this.pv = Array.from({ length: n }, () => ({ life: 0, max: 1, v: V(0, 0, 0), amb: false }));
    g.setAttribute('position', new T.BufferAttribute(this.pp, 3)); g.setAttribute('color', new T.BufferAttribute(this.pc, 3)); this.pts = new T.Points(g, new T.PointsMaterial({ size: .16, vertexColors: true, transparent: true, depthWrite: false })); this.pts.frustumCulled = false; this.scene.add(this.pts); this.pi = 0;
  }
  setFx(kind) {
    this.kind = kind; const v = canvas(64, 64), c = v.getContext('2d'), soft = () => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, '#fff'); g.addColorStop(.35, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); };
    c.fillStyle = c.strokeStyle = '#fff'; if (kind === 'chips') { c.translate(32, 32); c.rotate(.5); c.fillRect(-14, -20, 28, 40); } else if (kind === 'pixels') c.fillRect(12, 12, 40, 40); else if (kind === 'petals') { c.beginPath(); c.moveTo(32, 6); c.quadraticCurveTo(60, 34, 32, 58); c.quadraticCurveTo(4, 34, 32, 6); c.fill(); } else if (kind === 'bubbles') { c.lineWidth = 5; c.beginPath(); c.arc(32, 32, 24, 0, 7); c.stroke(); c.globalAlpha = .25; c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(23, 22, 6, 0, 7); c.fill(); } else soft();
    const m = this.pts.material; m.map?.dispose(); m.map = new T.CanvasTexture(v); m.blending = ['embers', 'dust', 'pixels'].includes(kind) ? T.AdditiveBlending : T.NormalBlending; m.size = { embers: .1, dust: .055, chips: .13, pixels: .1, petals: .15, bubbles: .15 }[kind]; m.opacity = kind === 'dust' ? .55 : .9; m.needsUpdate = true;
    this.cols = { embers: ['#ffb040', '#ff6a1e', '#ffe08a'], dust: ['#fff0d0', '#d8d0c0'], chips: ['#e8c48c', '#c39458', '#fff0d0'], pixels: ['#7dffcf', '#ff6fa0', '#b9a4ff'], petals: ['#ffc4d6', '#fff0f4', '#f7a0bb'], bubbles: ['#d8fbff', '#ffd0ea', '#ffffff'] }[kind].map(x => new T.Color(x)); this.pv.forEach(p => p.life = 0);
  }
  emit(x, y, z, vx, vy, vz, life, col, amb) { const i = this.pi = (this.pi + 1) % this.N, p = this.pv[i]; p.life = p.max = life; p.v.set(vx, vy, vz); p.amb = amb; p.c = col || this.cols[Math.random() * this.cols.length | 0]; this.pp.set([x, y, z], i * 3); }
  burst(at, n = 24, col, pow = 1) { if (calm.matches) return; const c = col && new T.Color(col), up = { chips: 2.4, bubbles: 1.6, pixels: 1.4, petals: 1.2, dust: .7, embers: 1.5 }[this.kind] * pow; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = (.6 + Math.random() * 1.8) * pow; this.emit(at.x + Math.cos(a) * .45, at.y + .06, at.z + Math.sin(a) * .6, Math.cos(a) * s, up * (.4 + Math.random()), Math.sin(a) * s, .5 + Math.random() * .8, Math.random() < .6 ? c : null); } }
  tickFx(dt) {
    const k = this.kind; if (k && !calm.matches && Math.random() < dt * ({ chips: 1.5, pixels: 7 }[k] || 13)) { const x = (Math.random() - .5) * 8, z = -5 + Math.random() * 7; if (k === 'embers' || k === 'bubbles') this.emit(x, .05, z, 0, .35 + Math.random() * .5, 0, 5, null, 1); else if (k === 'petals') this.emit(x - 2, 4.5, z, .5, -.55, .2, 7, null, 1); else this.emit(x, .3 + Math.random() * 3.5, z, (Math.random() - .5) * .2, k === 'pixels' ? .2 : -.05, 0, 5, null, 1); }
    for (let i = 0; i < this.N; i++) { const p = this.pv[i], j = i * 3; if (p.life <= 0) { this.pp[j + 1] = -50; continue; } p.life -= dt; if (!p.amb) { p.v.y -= { chips: 7, dust: 1, embers: 1.2, bubbles: -.6, petals: 1.6, pixels: 3 }[k] * dt; p.v.multiplyScalar(1 - 1.4 * dt); } const w = p.amb ? Math.sin(this.time * 1.6 + i) * .25 : 0; this.pp[j] += (p.v.x + w) * dt; this.pp[j + 1] = Math.max(.03, this.pp[j + 1] + p.v.y * dt); this.pp[j + 2] += (p.v.z + w * .5) * dt; const f = Math.min(1, p.life * 2, (p.max - p.life) * 5 + .2); this.pc[j] = p.c.r * f; this.pc[j + 1] = p.c.g * f; this.pc[j + 2] = p.c.b * f; }
    this.pts.geometry.attributes.position.needsUpdate = this.pts.geometry.attributes.color.needsUpdate = true;
  }

  // ---- layout ----
  resize(w, h, safeB = 0) {
    this.w = w; this.h = h; this.safeB = safeB; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.r.setSize(w, h, false); const a = w / h; this.cam.aspect = a; this.cam.fov = a < .62 ? 56 : a < 1 ? 50 : 46; this.cam.updateProjectionMatrix(); this.backScale = Math.max(1, a * 1.32); this.backdrop?.scale.setScalar(this.backScale); this.shifted = null; this.placeCam(); if (this.S) this.sync(this.S, this.opt);
  }
  placeCam() {
    const narrow = this.w / this.h < .62, t = this.time, s = calm.matches ? 0 : 1, k = this.shake * (Math.random() - .5) * .12;
    this.cam.position.set(Math.sin(t * .21) * .1 * s + k, (narrow ? 6.9 : 6.2) + Math.sin(t * .17) * .06 * s + k, (narrow ? 6.9 : 6.1)); this.cam.lookAt(0, 0, narrow ? -.55 : -.2); this.cam.updateMatrixWorld();
  }
  seats(n) { return n === 2 ? [V(0, .5, -3.3)] : n === 3 ? [V(-1.35, .5, -3.1), V(1.35, .5, -3.1)] : [V(-1.75, .5, -2.35), V(0, .5, -3.6), V(1.75, .5, -2.35)]; }
  seatOf(p) { const n = this.S.players.length, v = this.opt.view; return p === v ? null : this.seats(n)[(p - v - 1 + n) % n]; }
  screen(v) { const q = v.clone().project(this.cam); return [(q.x + 1) / 2 * this.w, (1 - q.y) / 2 * this.h]; }
  handSpot(i, n, up) {
    const D = 3.4, vh = 2 * D * Math.tan(this.cam.fov * Math.PI / 360), vw = vh * this.cam.aspect, use = Math.min(vw * .97, vh * .95), per = n <= 9 ? n : n <= 20 ? Math.ceil(n / 2) : Math.ceil(n / 3), row = Math.floor(i / per), rows = Math.ceil(n / per), inr = Math.min(per, n - row * per), col = i - row * per;
    const cw = Math.min(use * .245, vh * .15) * (rows > 2 ? .82 : 1), gap = Math.min(cw * .9, (use - cw) / Math.max(1, inr - 1)), u = col - (inr - 1) / 2, fan = Math.min(.05, .24 / inr);
    const bottom = -vh / 2 + vh * (this.safeB + 10) / this.h + cw * .78, y = bottom + (rows - 1 - row) * cw * .62 - Math.abs(u) * Math.abs(u) * fan * gap * .5 + (up === 2 ? cw * .34 : up === 1 ? cw * .1 : 0);
    const p = V(u * gap, y, -D + row * .06 + col * .004 + (up === 2 ? .12 : 0)).applyMatrix4(this.cam.matrixWorld); return { p, q: this.cam.quaternion.clone().multiply(Q(-.04, 0, -u * fan)), s: cw * (up === 2 ? 1.12 : 1) };
  }
  make(id) {
    const g = new T.Group(), front = new T.Mesh(this.gFace, this.mEdge), back = new T.Mesh(this.gFace, this.mats.get('back')), edge = new T.Mesh(this.gEdge, this.mEdge); front.position.z = TH / 2 + .0012; back.position.z = -TH / 2 - .0012; back.rotation.y = Math.PI; edge.castShadow = true; front.receiveShadow = true; g.add(front, back, edge); front.userData.id = id;
    const r = rng('c' + id), c = { id, g, front, back, edge, jit: [(r() - .5) * .14, (r() - .5) * .14, (r() - .5) * .5], t: 1, d: 1, p0: V(0, 0, 0), p1: V(0, 0, 0), q0: Q(0, 0, 0), q1: Q(0, 0, 0), s0: 1, s1: 1, where: '' };
    g.position.copy(this.deck.position).setY(this.deckH || .5); g.quaternion.copy(Q(HALF, 0, 0)); this.scene.add(g); this.cards.set(id, c); return c;
  }
  // Move every card to where the rules say it is. opt: view, show, legal(Set), lifted, delay, picked
  sync(S, opt) {
    this.S = S; this.opt = opt; const seen = new Set(), n = S.players.length; let stag = 0; const pileAt = V(.8, 0, .1);
    this.deckH = Math.max(.02, S.draw.length * TH * .32); this.deckBody.scale.set(1, 1, this.deckH / TH); this.deckBody.position.y = this.deckH / 2; this.deckBody.rotation.x = HALF; this.deckTop.position.y = this.deckH + .003; this.deckTop.rotation.x = -HALF; this.deck.visible = S.draw.length > 0;
    const go = (c, where, p, q, s, o = {}) => {
      if (c.where === where && c.p1.distanceToSquared(p) < 1e-7 && Math.abs(c.s1 - s) < 1e-5 && c.q1.angleTo(q) < 1e-4) return; const moved = c.where.split(':')[0] !== where.split(':')[0];
      c.p0.copy(c.g.position); c.q0.copy(c.g.quaternion); c.s0 = c.g.scale.x; c.p1.copy(p); c.q1.copy(q); c.s1 = s; c.t = 0; c.d = (moved ? o.d || .55 : .24) / this.speed; c.wait = moved && !o.now ? stag++ * .055 / this.speed : 0; c.style = moved ? o.style || 'arc' : 'glide0'; c.land = moved && o.land; c.where = where; if (calm.matches) { c.d = .12; c.style = 'glide0'; }
    };
    S.players.forEach((P, p) => {
      const me = p === opt.view, seat = me ? null : this.seatOf(p); const hand = me ? opt.order || P.hand : P.hand;
      hand.forEach((raw, i) => {
        seen.add(raw.id); const c = this.cards.get(raw.id) || this.make(raw.id);
        if (me) { const f = face(S, raw), dim = opt.show && opt.legal && !opt.legal.has(raw.id); this.paint(c, f, dim); const up = opt.lifted === raw.id || opt.picked?.has(raw.id) ? 2 : opt.legal?.has(raw.id) ? 1 : 0, h = this.handSpot(i, hand.length, up); if (!opt.show) h.q.multiply(Q(0, Math.PI, 0)); go(c, 'h' + p + ':' + i + up, h.p, h.q, h.s); c.edge.castShadow = false; }
        else { const m = Math.min(hand.length, 14), j = Math.min(i, m - 1), u = j - (m - 1) / 2, sp = Math.min(.2, 1.35 / m), z = n > 3 ? .62 : .72; go(c, 'h' + p + ':' + i, V(seat.x + u * sp, seat.y - u * u * .006, seat.z + j * .012), Q(.42, Math.PI, u * .055), z); c.edge.castShadow = true; if (i >= m) c.g.visible = false; else c.g.visible = true; }
      });
    });
    const base = S.pile.length - Math.min(14, S.pile.length); S.pile.slice(base).forEach((raw, i, a) => {
      seen.add(raw.id); const c = this.cards.get(raw.id) || this.make(raw.id); c.g.visible = true; const up = S.mode !== 'smoke' || opt.reveal?.has(raw.id), j = c.jit; let x = pileAt.x + j[0], z = pileAt.z + j[1], ry = j[2];
      if (opt.reveal?.has(raw.id)) { const m = [...opt.reveal].indexOf(raw.id) - (opt.reveal.size - 1) / 2; x = m * 1.42; z = .7; ry = 0; }
      if (up) this.paint(c, face(S, raw), false); go(c, 'pile' + (opt.reveal?.has(raw.id) ? 'r' : ''), V(x, .02 + i * TH * 1.15 + (opt.reveal?.has(raw.id) ? .5 : 0), z), up ? Q(-HALF, 0, ry, 'YXZ').premultiply(Q(0, 0, 0)) : Q(HALF, 0, ry), 1.36, { d: .72, style: this.theme.move, land: i === a.length - 1, now: true }); c.edge.castShadow = true;
    });
    for (const [id, c] of this.cards) if (!seen.has(id)) { this.scene.remove(c.g); this.cards.delete(id); }
  }
  paint(c, f, dim) { c.k = f; c.dim = dim; if (!c.flip) c.front.material = this.mat(f, dim); }
  eclipse(night) { this.isNight = night; this.nightTo = night ? 1 : 0; for (const c of this.cards.values()) c.flip = .0001; this.shakeIt(.5); }
  shakeIt(k) { if (!calm.matches) this.shake = Math.max(this.shake, k); }
  setSuit(col, dir) { this.ringCol = new T.Color(col); this.dir = dir; }
  busy() { for (const c of this.cards.values()) if (c.t < 1 && c.where.startsWith('pile')) return true; return false; }
  pick(x, y) { this.ray.setFromCamera(new T.Vector2(x / this.w * 2 - 1, 1 - y / this.h * 2), this.cam); const fr = []; for (const c of this.cards.values()) if (c.where.startsWith('h' + this.opt.view + ':')) fr.push(c.front); const h = this.ray.intersectObjects(fr)[0]; if (h) return { card: h.object.userData.id }; const d = this.ray.intersectObjects([this.deckBody, this.deckTop]); if (d.length) return { deck: true }; return null; }

  // How a card travels to the pile is part of each theme's character.
  travel(c, t) {
    const g = c.g, st = c.style, e = ease.out(t), io = ease.inout(t); let k = e, lift = 0, sx = 0, spin = null, sc = 1;
    if (st === 'arc') { k = io; lift = Math.sin(io * Math.PI) * .55; }
    if (st === 'float') { k = io; lift = Math.sin(io * Math.PI) * 1.5; sx = Math.sin(io * Math.PI * 2) * .7; spin = Q(Math.sin(io * 6.28) * .35, 0, io * Math.PI * 2 * (1)); if (t < .95 && !calm.matches) this.emit(g.position.x, g.position.y, g.position.z, 0, -.2, 0, .6); }
    if (st === 'drop') { k = Math.min(1, t / .5); k = ease.out(k); lift = t < .5 ? 2.4 * Math.sin(k * HALF) : t < .74 ? 2.4 * (1 - ((t - .5) / .24) ** 2) : Math.sin((t - .74) / .26 * Math.PI) * .22; if (t >= .74 && !c.hit) { c.hit = 1; this.shakeIt(.35); this.burst(c.p1, 14); } }
    if (st === 'glitch') { const s = Math.floor(t * 6) / 6; k = t > .92 ? 1 : ease.out(s); if (t < .92) { sx = ((Math.floor(t * 12) * 7) % 5 - 2) * .16; lift = ((Math.floor(t * 12) * 3) % 4) * .14; sc = 1 + ((Math.floor(t * 12) * 5) % 3 - 1) * .1; } }
    if (st === 'slide') { k = ease.out(Math.min(1, t * 1.02)); lift = Math.sin(k * Math.PI) * .22; }
    if (st === 'flip') { k = io; lift = Math.sin(io * Math.PI) * 1.7; spin = Q(0, io * Math.PI * 4, 0); }
    if (st === 'glide') { k = io; lift = Math.sin(io * Math.PI) * 1.3 + Math.sin(io * Math.PI * 3) * .12; sx = Math.sin(io * Math.PI) * 1.3; spin = Q(0, Math.sin(io * Math.PI) * -.9, Math.sin(io * Math.PI * 2) * .3); }
    if (st === 'spin') { k = io; lift = Math.sin(io * Math.PI) * 1.1; spin = Q(0, 0, e * Math.PI * 4); }
    g.position.lerpVectors(c.p0, c.p1, k); g.position.y += lift; g.position.x += sx * (t < 1 ? 1 : 0); g.quaternion.slerpQuaternions(c.q0, c.q1, k); if (spin && t < 1) g.quaternion.multiply(spin); g.scale.setScalar((c.s0 + (c.s1 - c.s0) * k) * sc);
  }
  tick(dt) {
    this.time += dt; this.shake = Math.max(0, this.shake - dt * 1.8);
    const sh = this.shift || 0; this.shift = sh + ((this.shiftTo || 0) - sh) * Math.min(1, dt * 5); if (Math.abs(this.shift - this.shiftTo) < .001) this.shift = this.shiftTo; if (this.shift !== this.shifted && this.w) { this.shifted = this.shift; this.shift ? this.cam.setViewOffset(this.w, this.h, 0, this.h * this.shift, this.w, this.h) : this.cam.clearViewOffset(); }
    this.placeCam();
    for (const c of this.cards.values()) {
      if (c.wait > 0) { c.wait -= dt; continue; }
      if (c.t < 1) { c.t = Math.min(1, c.t + dt / c.d); this.travel(c, c.t); if (c.t === 1) { c.hit = 0; c.g.position.copy(c.p1); c.g.quaternion.copy(c.q1); c.g.scale.setScalar(c.s1); if (c.land) { this.onLand?.(); if (c.style !== 'drop') this.burst(c.p1, 20, c.k && c.k.s >= 0 ? this.theme.suits[c.k.s].c : null); } } }
      if (c.flip) { c.flip = Math.min(1, c.flip + dt * 1.25 * this.speed); const f = ease.inout(c.flip); if (c.flip > .5 && c.k) c.front.material = this.mat(c.k, c.dim); c.g.quaternion.copy(c.q1).multiply(Q(0, f * Math.PI * 2, 0)); c.g.position.copy(c.p1).y += Math.sin(f * Math.PI) * .5; if (c.flip === 1) { c.flip = 0; c.g.quaternion.copy(c.q1); c.g.position.copy(c.p1); } }
    }
    this.night += (this.nightTo - this.night) * Math.min(1, dt * 2.2); const n = this.night, fl = 1 + Math.sin(this.time * 9) * .05 + Math.sin(this.time * 23) * .04;
    if (this.theme) { const L = this.theme.light; this.key.color.set(L.key).lerp(new T.Color('#7a8cff'), n * .75); this.key.intensity = 330 - n * 60; this.hemi.intensity = 1 - n * .35; this.backdrop.material.color.setScalar(1).lerp(new T.Color('#4a4a90'), n); this.acc.intensity = (this.flames.length ? 16 * fl : 14) * (1 + n * .5); }
    this.flames?.forEach((f, i) => { f.scale.set(.4 + Math.sin(this.time * 11 + i * 2) * .03, .7 + Math.sin(this.time * 8 + i) * .07, 1); }); if (this.globe) this.globe.rotation.y += dt * .25;
    if (this.ringCol) this.ring.material.color.lerp(this.ringCol, Math.min(1, dt * 5)); this.spin -= this.dir * dt * (calm.matches ? 0 : .35); this.ring.rotation.z = this.spin; this.ring.scale.set(1, this.dir, 1);
    this.tickFx(dt); this.r.render(this.scene, this.cam);
  }
}
