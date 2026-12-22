// 3D спортшы: қадамдар тізімінен қозғалыс құрастырады және көрсетеді.
import * as THREE from './lib/three.module.min.js';
const RAD = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/* ---------- Қалыптар ----------
   Дене жүйесі: side = солға (+), fwd = алға (+). Оң жақ үшін side айнаға түседі. */
const STANCE = { // front/back: [side, fwd, табан бұрышы], h: жамбас биіктігі, f: жамбас ығысуы
  naranhi: { front: [.14, 0, 0], back: [-.14, 0, 0], h: .945, f: 0 },
  moa: { front: [.06, 0, 0], back: [-.06, 0, 0], h: .95, f: 0 },
  apseogi: { front: [.07, .3, 0], back: [-.07, -.3, -25], h: .9, f: 0 },
  apgubi: { front: [.12, .48, 0], back: [-.12, -.5, -28], h: .75, f: .08 },
  juchum: { front: [.42, 0, 0], back: [-.42, 0, 0], h: .72, f: 0 },
  dwitgubi: { front: [0, .4, 0], back: [0, -.26, -85], h: .8, f: -.13 },
  beom: { front: [.04, .24, 0, 35], back: [-.07, -.1, -28], h: .8, f: -.07 },
};
// Қол нысанасы (сол қол үшін): жұдырық [side, y, fwd] иық ортасынан, e = шынтақ бағыты
const REST = { p: [.21, -.36, .02], e: [.25, -.3, -1] };
const HAND = {
  arae: { p: [.16, -.47, .3], e: [.5, -.1, -.5], w: [-.14, -.03, .2], we: [.4, -.8, .4] },
  an: { p: [.01, -.03, .37], e: [.35, -1, .1], w: [.44, .04, .06], we: [.7, -.8, -.2] },
  bakkat: { p: [.25, -.02, .36], e: [.3, -1, 0], w: [-.12, -.34, .22], we: [.6, -.4, .3] },
  eolgul: { p: [-.07, .33, .24], e: [1, .25, .35], w: [-.12, -.36, .22], we: [.6, -.3, .3] },
  jireugi: { p: [.02, -.13, .6], e: [.4, -.6, -.2], w: REST.p, we: REST.e },
  olgulji: { p: [.02, .14, .6], e: [.4, -.7, -.2], w: REST.p, we: REST.e },
  junbi: { p: [.075, -.43, .24], e: [.8, -.2, -.3], w: [.1, -.12, .22], we: [.8, -.5, -.1] },
  guard: { p: [.12, -.12, .3], e: [.4, -1, 0] },
};
const mirror = (a, side) => side === 'L' ? a : [-a[0], a[1], a[2]];
const clone = p => structuredClone(p), other = s => s === 'L' ? 'R' : 'L';
const rot = (yaw, side, fwd) => [Math.sin(yaw) * fwd + Math.cos(yaw) * side, Math.cos(yaw) * fwd - Math.sin(yaw) * side];

function place(prev, yaw, st, front, pivot) {
  const d = STANCE[st], F = front || 'L', off = {};
  for (const s of 'LR') {
    const o = s === F ? d.front : d.back, m = F === 'L' ? 1 : -1;
    off[s] = { side: o[0] * m, fwd: o[1], yaw: yaw + o[2] * RAD * m, pitch: (o[3] || 0) * RAD };
  }
  let cx = 0, cz = 0;
  if (prev) { const [x, z] = rot(yaw, off[pivot].side, off[pivot].fwd); cx = prev['f' + pivot][0] - x; cz = prev['f' + pivot][2] - z; }
  const p = { yaw, tw: 0, lean: 0 };
  for (const s of 'LR') { const [x, z] = rot(yaw, off[s].side, off[s].fwd); p['f' + s] = [cx + x, .085 + Math.sin(off[s].pitch) * .1, cz + z, off[s].yaw, off[s].pitch]; }
  const [x, z] = rot(yaw, 0, d.f); p.pel = [cx + x, d.h, cz + z];
  return p;
}
function hand(p, s, h, wind) { p['h' + s] = mirror(wind ? h.w : h.p, s); p['e' + s] = mirror(wind ? h.we : h.e, s); }

const HOLD = .75;
export function compile(steps, startMoa) {
  const keys = [], marks = []; let t = 0, yaw = 0;
  const key = (dt, p, ease) => { t += dt; keys.push({ t, p, ease }); return p; };
  let cur = place(null, 0, startMoa ? 'moa' : 'naranhi');
  hand(cur, 'L', startMoa ? { p: [.24, -.55, .03], e: REST.e } : HAND.junbi); hand(cur, 'R', startMoa ? { p: [.24, -.55, .03], e: REST.e } : HAND.junbi);
  key(0, cur); marks.push({ t0: 0, hit: 0 }); t += HOLD; key(0, cur); marks[0].t1 = t;
  for (const st of steps) {
    const t0 = t, from = cur; yaw += st.turn * RAD;
    const mv = st.foot, pivot = mv ? other(mv) : 'R';
    const to = place(from, yaw, st.stance, st.front, pivot), A = st.hand || 'L', B = other(A);
    const kick = st.move === 'chagi' || st.move === 'chaji';
    const mid = clone(to); // аралық қалып
    for (const k of ['pel', 'fL', 'fR']) mid[k] = to[k].map((v, i) => (v + from[k][i]) / 2);
    mid.yaw = (from.yaw + yaw) / 2;
    if (mv) { mid['f' + mv][1] = .16; mid['f' + mv][4] = .25; const q = from['f' + pivot]; // аяқ тірек аяқтың жанынан өтеді
      mid['f' + mv][0] = mid['f' + mv][0] * .6 + (q[0] + rot(mid.yaw, mv === 'L' ? .13 : -.13, 0)[0]) * .4; mid['f' + mv][2] = mid['f' + mv][2] * .6 + (q[2] + rot(mid.yaw, mv === 'L' ? .13 : -.13, 0)[1]) * .4; }
    if (st.move === 'none') { for (const s of 'LR') { hand(to, s, REST); hand(mid, s, REST); } key(.55, mid); key(.35, to, 'out'); }
    else if (st.move === 'junbi' || st.move === 'baro') { for (const s of 'LR') { hand(to, s, HAND.junbi); hand(mid, s, HAND.junbi, 1); } key(.65, mid); key(.5, to, 'out'); }
    else {
      const H = HAND[st.move] || HAND.jireugi, punch = H === HAND.jireugi || H === HAND.olgulji, sg = A === 'L' ? -1 : 1;
      hand(to, A, H); hand(to, B, REST); to.tw = (punch ? .28 : .12) * sg;
      hand(mid, A, H, 1); mid.tw = -to.tw * .7;
      mid['h' + B] = mirror(punch ? [.05, -.16, .42] : [.03, -.22, .4], B); mid['e' + B] = mirror([.4, -.7, -.1], B);
      if (kick) {
        const q = from['f' + pivot], [bx, bz] = rot(yaw, pivot === 'L' ? -.08 : .08, .02), k = clone(from);
        k.yaw = yaw; k.tw = 0; k.pel = [q[0] + bx, .955, q[2] + bz]; k['f' + pivot] = [q[0], .085, q[2], yaw + (pivot === 'L' ? 25 : -25) * RAD, 0];
        for (const s of 'LR') hand(k, s, HAND.guard);
        const leg = (f, y, pt) => { const [x, z] = rot(yaw, mv === 'L' ? .07 : -.07, f); return [k.pel[0] + x, y, k.pel[2] + z, yaw, pt]; };
        k['f' + mv] = leg(.26, .72, .5); k.lean = -.06; key(.42, k);
        const e = clone(k); e['f' + mv] = leg(.8, 1.27, -.85); e.lean = -.2; key(.17, e, 'out'); marks.push({ t0, kick: t }); key(.12, e);
        key(.2, clone(k));
        if (st.move === 'chagi') { for (const s of 'LR') hand(to, s, HAND.guard); to.tw = 0; key(.3, to, 'out'); }
        else { mid.pel = to.pel.map((v, i) => i === 1 ? v : v * .7 + k.pel[i] * .3); mid['f' + mv] = to['f' + mv].slice(); mid['f' + mv][1] = .13; mid['f' + pivot] = to['f' + pivot]; mid.yaw = yaw; key(.26, mid); key(.18, to, 'out'); }
      } else { key(mv ? .55 : .3, mid); key(.2, to, 'out'); }
    }
    const m = kick ? marks[marks.length - 1] : (marks.push({ t0 }), marks[marks.length - 1]);
    m.hit = t; m.pel = to.pel; t += HOLD; key(0, to); m.t1 = t; cur = to;
  }
  return { keys, marks, dur: t };
}
const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k;
export function poseAt(c, t) {
  const K = c.keys; let i = 1; while (i < K.length - 1 && K[i].t < t) i++;
  const a = K[i - 1], b = K[i], u = b.t > a.t ? Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))) : 1;
  const k = b.ease === 'out' ? 1 - (1 - u) ** 3 : u * u * (3 - 2 * u), o = {};
  for (const n in a.p) o[n] = mix(a.p[n], b.p[n], k);
  return o;
}

/* ---------- Сахна ---------- */
const GOLD = '#d2a33f';
export class Stage {
  constructor() {
    const r = this.r = new THREE.WebGLRenderer({ antialias: true });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    this.canvas = r.domElement;
    const s = this.s = new THREE.Scene(); s.background = new THREE.Color('#1b150e'); s.fog = new THREE.Fog('#1b150e', 5.5, 12);
    this.cam = new THREE.PerspectiveCamera(36, 1, .1, 40);
    s.add(new THREE.HemisphereLight('#fff1d6', '#3a2a12', 1.35));
    const key = this.key = new THREE.DirectionalLight('#fff4e0', 2.6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.normalBias = .02;
    Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, top: 1.9, bottom: -1.9, near: .5, far: 9 }); s.add(key, key.target);
    this.rim = new THREE.DirectionalLight('#ffb84a', 1.5); s.add(this.rim, this.rim.target);
    this.floor(); this.body();
    this.az = 28; this.el = 9; this.zoom = 1; this.belt('#f2c21a');
  }
  floor() {
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
    g.fillStyle = '#3a1512'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#411814'; g.fillRect(0, 0, 256, 256); g.fillRect(256, 256, 256, 256);
    g.strokeStyle = '#260c0a'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); g.strokeRect(256, 256, 256, 256); g.strokeRect(0, 0, 512, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10); t.anisotropy = 8;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ map: t, roughness: .92 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; this.s.add(f);
    this.lines = new THREE.Group(); this.s.add(this.lines);
  }
  setLines(L) { // L: [[x1,z1,x2,z2],...]
    this.lines.clear(); const m = new THREE.MeshBasicMaterial({ color: '#b98a2e', transparent: true, opacity: .75, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const [a, b, c, d] of L || []) { const w = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(c - a) + .05, Math.abs(d - b) + .05), m); w.rotation.x = -Math.PI / 2; w.position.set((a + c) / 2, .004, (b + d) / 2); this.lines.add(w); }
  }
  body() {
    const cloth = new THREE.MeshStandardMaterial({ color: '#f4efe4', roughness: .88, side: THREE.DoubleSide }), skin = new THREE.MeshStandardMaterial({ color: GOLD, roughness: .42, metalness: .35 }), dark = new THREE.MeshStandardMaterial({ color: '#15110d', roughness: .7 });
    this.beltMat = new THREE.MeshStandardMaterial({ roughness: .65 }); this.stripeMat = new THREE.MeshStandardMaterial({ roughness: .65 }); this.collarMat = dark;
    const add = (g, m, p = this.s) => { const x = new THREE.Mesh(g, m); x.castShadow = true; x.receiveShadow = true; p.add(x); return x; };
    const limb = (r1, r2, m) => { const g = new THREE.CylinderGeometry(r2, r1, 1, 20, 1); g.translate(0, .5, 0); return add(g, m); }, ball = (r, m, p) => add(new THREE.SphereGeometry(r, 20, 16), m, p);
    this.m = {};
    for (const s of 'LR') this.m[s] = {
      ua: limb(.064, .06, cloth), sh: ball(.066, cloth), el: ball(.062, cloth), fa: limb(.062, .078, cloth), wr: limb(.032, .03, skin), fist: this.fist(skin),
      th: limb(.1, .082, cloth), hip: ball(.102, cloth), kn: ball(.082, cloth), sn: limb(.082, .1, cloth), an: limb(.042, .038, skin), foot: this.foot(skin),
    };
    const lathe = pts => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 36); g.scale(1, 1, .66); g.computeVertexNormals(); return g; };
    const chest = this.chest = new THREE.Group(), hips = this.hips = new THREE.Group(); this.s.add(chest, hips); // бастауы: белбеу деңгейі
    add(lathe([[.0, -.02], [.155, -.02], [.165, .08], [.185, .2], [.198, .3], [.18, .37], [.12, .415], [.06, .435], [0, .44]]), cloth, chest);
    const skirt = add(lathe([[.158, .03], [.17, -.05], [.195, -.17], [.21, -.27], [.2, -.272], [0, -.2]]), cloth, hips); skirt.scale.z = 1.08;
    const band = add(new THREE.TorusGeometry(.163, .023, 10, 40), this.beltMat, hips); band.rotation.x = Math.PI / 2; band.scale.set(1, .7, 1.35);
    const knot = add(new THREE.BoxGeometry(.06, .05, .045), this.beltMat, hips); knot.position.set(0, 0, .135);
    for (const d of [1, -1]) { const t = new THREE.Group(); t.position.set(0, -.01, .145); t.rotation.set(-.16, 0, d * .26); hips.add(t); const b = add(new THREE.BoxGeometry(.038, .27, .012), this.beltMat, t); b.position.y = -.14; const c = add(new THREE.BoxGeometry(.04, .03, .014), this.stripeMat, t); c.position.y = -.235; }
    // жаға
    for (const d of [1, -1]) { const c = new THREE.CatmullRomCurve3([V(d * .055, .435, -.03), V(d * .075, .405, .055), V(d * .045, .32, .118), V(0, .2, .128)]); add(new THREE.TubeGeometry(c, 20, .013, 8), dark, chest); }
    const neck = add(new THREE.CylinderGeometry(.046, .052, .12, 18), skin, chest); neck.position.y = .455;
    const head = this.head = new THREE.Group(); head.position.y = .59; chest.add(head);
    const h = ball(.1, skin, head); h.scale.set(.86, 1.16, .98);
    const jaw = ball(.07, skin, head); jaw.position.set(0, -.055, .02); jaw.scale.set(.86, .95, .95);
    const nose = add(new THREE.ConeGeometry(.013, .04, 8), skin, head); nose.position.set(0, -.012, .098); nose.rotation.x = -.35;
    const hair = add(new THREE.SphereGeometry(.107, 28, 18, 0, Math.PI * 2, 0, Math.PI * .5), dark, head); hair.scale.set(.88, 1.14, 1); hair.rotation.x = -.62; hair.position.set(0, .012, -.006);
    for (const d of [1, -1]) { const e = ball(.018, skin, head); e.position.set(d * .086, -.012, 0); e.scale.set(.5, 1.2, .8); const b = add(new THREE.BoxGeometry(.026, .005, .006), dark, head); b.position.set(d * .032, .02, .091); b.rotation.y = d * .3; const y = ball(.0075, dark, head); y.position.set(d * .032, .004, .0905); }
    // арқадағы жазу
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#15110d'; g.font = '900 84px "Hw Slab",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HWARANG', 256, 66, 490);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const bg = new THREE.CylinderGeometry(.199, .19, .075, 24, 1, true, Math.PI - .85, 1.7); bg.scale(1, 1, .67);
    const back = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: .9 })); back.position.y = .26; chest.add(back);
  }
  fist(m) { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.SphereGeometry(.046, 16, 12), m); a.scale.set(.95, .85, 1.1); const b = new THREE.Mesh(new THREE.BoxGeometry(.074, .058, .05), m); b.position.z = .02; a.castShadow = b.castShadow = true; g.add(a, b); this.s.add(g); return g; }
  foot(m) { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.SphereGeometry(.05, 18, 12), m); a.scale.set(.86, .62, 2.1); a.position.set(0, -.05, .07); const h = new THREE.Mesh(new THREE.SphereGeometry(.042, 14, 12), m); h.position.set(0, -.038, -.015); a.castShadow = h.castShadow = true; g.add(a, h); this.s.add(g); return g; }
  belt(a, b) { this.beltMat.color.set(a); this.stripeMat.color.set(b || a); }
  pose(p) {
    const up = V(0, 1, 0), bone = (m, a, b, from = 0, to = 1) => { const d = b.clone().sub(a), l = d.length(); m.position.copy(a).addScaledVector(d, from); m.scale.set(1, l * (to - from), 1); m.quaternion.setFromUnitVectors(up, d.normalize()); };
    const ik = (a, b, l1, l2, pole) => { const d = b.clone().sub(a); let l = d.length(); const mx = (l1 + l2) * .998; if (l > mx) { d.multiplyScalar(mx / l); b.copy(a).add(d); l = mx; } d.normalize(); const x = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), n = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(); return a.clone().addScaledVector(d, x).addScaledVector(n, h); };
    const pel = V(...p.pel), hq = new THREE.Quaternion().setFromEuler(new THREE.Euler(p.lean * .5, p.yaw + p.tw * .5, 0, 'YXZ')), cq = new THREE.Quaternion().setFromEuler(new THREE.Euler(p.lean, p.yaw + p.tw, 0, 'YXZ'));
    this.hips.position.copy(pel).add(V(0, .13, 0)); this.hips.quaternion.copy(hq); this.chest.position.copy(this.hips.position); this.chest.quaternion.copy(cq); this.head.rotation.y = -p.tw;
    const base = V(0, .36, 0).applyQuaternion(cq).add(this.chest.position);
    for (const s of 'LR') {
      const m = this.m[s], k = s === 'L' ? 1 : -1, sh = V(.172 * k, -.005, 0).applyQuaternion(cq).add(base);
      const fq = p.lean ? cq : cq, aim = V(p['h' + s][0], p['h' + s][1], p['h' + s][2]);
      const tgt = aim.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(p.lean, p.yaw + p.tw * .35, 0, 'YXZ'))).add(base), el = ik(sh, tgt, .28, .29, V(...p['e' + s]).applyQuaternion(fq));
      m.sh.position.copy(sh); m.el.position.copy(el); bone(m.ua, sh, el); bone(m.fa, el, tgt, 0, .74); bone(m.wr, el, tgt, .7, .97);
      m.fist.position.copy(tgt); m.fist.quaternion.setFromUnitVectors(V(0, 0, 1), tgt.clone().sub(el).normalize());
      const hip = V(.088 * k, 0, 0).applyQuaternion(hq).add(pel), f = p['f' + s], an = V(f[0], f[1], f[2]);
      const ky = (f[3] + p.yaw) / 2, kn = ik(hip, an, .44, .44, V(Math.sin(ky), .1 + Math.max(0, f[1] - .2) * 3, Math.cos(ky)));
      m.hip.position.copy(hip); m.kn.position.copy(kn); bone(m.th, hip, kn); bone(m.sn, kn, an, 0, .84); bone(m.an, kn, an, .8, 1);
      m.foot.position.copy(an); m.foot.rotation.set(f[4], f[3], 0, 'YXZ');
    }
    this.p = p;
  }
  size(w, h, dpr = Math.min(devicePixelRatio || 1, 2)) { this.w = w; this.h = h; this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  // follow: 0..1, камера спортшыны қаншалық тез қуады
  render(follow = 1, lift = 0) {
    const p = this.p.pel; this.tx = this.tx == null || follow === 1 ? p[0] : this.tx + (p[0] - this.tx) * follow; this.tz = this.tz == null || follow === 1 ? p[2] : this.tz + (p[2] - this.tz) * follow;
    const a = this.az * RAD, e = this.el * RAD, half = Math.tan(18 * RAD), need = Math.max(1.13 / half, .78 / (half * this.cam.aspect)), d = need * this.zoom, x = this.tx, z = this.tz, y = .88 - lift;
    this.cam.position.set(x + Math.sin(a) * Math.cos(e) * d, y + Math.sin(e) * d, z + Math.cos(a) * Math.cos(e) * d); this.cam.lookAt(x, y, z);
    const b = a + .7; this.key.position.set(x + Math.sin(b) * 2.4, 4.2, z + Math.cos(b) * 2.4); this.key.target.position.set(x, .8, z);
    this.rim.position.set(x - Math.sin(a - .5) * 3, 2.2, z - Math.cos(a - .5) * 3); this.rim.target.position.set(x, 1, z);
    this.s.fog.near = d + .8; this.s.fog.far = d + 7;
    this.r.render(this.s, this.cam);
  }
}
