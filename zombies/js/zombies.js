// ---------- Zombis: malla con esqueleto, animación procedural y daño por zonas ----------
const BN = ['hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'];
const BI = Object.fromEntries(BN.map((n, i) => [n, i]));
// posición de cada articulación en reposo (metros) y su padre
const REST = { hips: [0, .95, 0, null], spine: [0, 1.07, 0, 'hips'], chest: [0, 1.27, 0, 'spine'], neck: [0, 1.5, -.005, 'chest'], head: [0, 1.6, .01, 'neck'], armL: [.185, 1.43, 0, 'chest'], foreL: [.2, 1.15, 0, 'armL'], handL: [.205, .9, 0, 'foreL'], armR: [-.185, 1.43, 0, 'chest'], foreR: [-.2, 1.15, 0, 'armR'], handR: [-.205, .9, 0, 'foreR'], thighL: [.095, .91, 0, 'hips'], shinL: [.095, .49, 0, 'thighL'], footL: [.095, .08, 0, 'shinL'], thighR: [-.095, .91, 0, 'hips'], shinR: [-.095, .49, 0, 'thighR'], footR: [-.095, .08, 0, 'shinR'] };
const SKIN = 0, CLOTH = .5, EYE = 1;

class SkinB {
  constructor() { this.p = []; this.c = []; this.i = []; this.si = []; this.sw = []; }
  vert(x, y, z, col, flag, b) { this.p.push(x, y, z); this.c.push(col.r, col.g, col.b, flag); const a = b[0], d = b[1] || [0, 0]; this.si.push(a[0], d[0], 0, 0); this.sw.push(a[1], d[1], 0, 0); return this.p.length / 3 - 1; }
  tube(rings, { seg = 14, pow = 2, map, flag = CLOTH, cap0, cap1, col } = {}) {
    let prev = null; const cc = new THREE.Color();
    rings.forEach((R, k) => {
      const row = []; for (let j = 0; j < seg; j++) { const a = j / seg * 2 * PI, c = Math.cos(a), s = Math.sin(a), e = 2 / pow; let v = [(R.x || 0) + Math.sign(c) * Math.abs(c) ** e * R.rx, R.y + (R.rag ? (hash2(j, k, 5) - .5) * R.rag : 0), (R.z || 0) + Math.sign(s) * Math.abs(s) ** e * R.rz]; if (map) v = map(v); cc.set(col ? col(R.y, a, R) : R.c); row.push(this.vert(...v, cc, flag, R.b)); }
      if (prev) for (let j = 0; j < seg; j++) { const n = (j + 1) % seg; this.i.push(prev[j], row[j], prev[n], prev[n], row[j], row[n]); }
      if ((k === 0 && cap0) || (k === rings.length - 1 && cap1)) { const m = row.map(q => [this.p[q * 3], this.p[q * 3 + 1], this.p[q * 3 + 2]]), ctr = [0, 1, 2].map(q => m.reduce((s, v) => s + v[q], 0) / seg); cc.set((k ? cap1 : cap0)); const id = this.vert(...ctr, cc, flag, R.b); for (let j = 0; j < seg; j++) { const n = (j + 1) % seg; k ? this.i.push(row[j], id, row[n]) : this.i.push(row[j], row[n], id); } }
      prev = row;
    });
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 4)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); g.setIndex(this.i); g.computeVertexNormals(); return g; }
}
const G3 = (d, x, y, z, s) => Math.exp(-((d[0] - x) ** 2 + (d[1] - y) ** 2 + (d[2] - z) ** 2) / (s * s));

function zombieGeo(o) {
  const B = new SkinB(), b = BI, C = h => new THREE.Color(h), mix = (a, c, t) => C(a).lerp(C(c), clamp(t, 0, 1));
  const f = o.fat || 1, belly = o.belly || 0, m = o.limb || 1, sk = o.skin, gore = 0x2a0402;
  // Torso con ropa
  const T = [[.8, .184, .13, 'hips'], [.88, .183, .13, 'hips'], [.97, .173, .122, 'hips'], [1.07, .162, .112, 'spine'], [1.18, .17, .114, 'spine'], [1.28, .186, .122, 'chest'], [1.37, .196, .12, 'chest'], [1.44, .182, .104, 'chest'], [1.485, .118, .084, 'chest'], [1.52, .061, .064, 'neck']];
  B.tube(T.map(([y, rx, rz, bn], i) => { const g = belly * Math.exp(-((y - 1.08) ** 2) / .03), n = T[i + 1]; return { y, rx: (rx + g * .5) * (y < 1.47 ? f : 1), rz: (rz + g * .8) * (y < 1.47 ? f : 1), z: g * .6 + (y > 1.4 ? -.008 : 0), rag: i ? 0 : .09, b: n && n[3] !== bn ? [[b[bn], .6], [b[n[3]], .4]] : [[b[bn], 1]] }; }).slice(o.tuck ? 2 : 0), { seg: 22, pow: 2.5, col: (y, a) => o.top(y, Math.sin(a) > 0 ? Math.cos(a) : 9, a) });
  // Pelvis y piernas
  B.tube([[1.02, .165, .115], [.93, .178, .125], [.85, .176, .12], [.8, .12, .09]].map(([y, rx, rz]) => ({ y, rx: rx * f + belly * .2, rz: rz * f + belly * .2, z: belly * .1, b: [[b.hips, 1]], c: o.pants })), { seg: 18, pow: 2.3, cap1: o.pants });
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R', th = b['thigh' + S], sh = b['shin' + S], ft = b['foot' + S], hip = b.hips, bare = o.shorts;
    const leg = [[.93, .096, .105, [[hip, .6], [th, .4]]], [.84, .097, .106, [[th, .85], [hip, .15]]], [.72, .086, .094, [[th, 1]]], [.6, .074, .081, [[th, 1]]], [.53, .068, .076, [[th, .75], [sh, .25]]], [.48, .066, .073, [[th, .45], [sh, .55]]], [.42, .064, .07, [[sh, .9], [th, .1]]], [.33, .066, .072, [[sh, 1]]], [.2, .062, .066, [[sh, 1]]], [.1, .063, .068, [[sh, 1]]]];
    const cut = bare ? 5 : 10; B.tube(leg.slice(0, cut).map(([y, rx, rz, w], i) => ({ y, x: s * .095 * (f * .5 + .5), rx: rx * m * (i === cut - 1 ? 1.12 : 1), rz: rz * m * (i === cut - 1 ? 1.12 : 1), z: y < .5 ? -.008 : 0, b: w, rag: i === cut - 1 ? .07 : 0, c: mix(o.pants, 0x1d1712, y < .3 ? .5 : 0) })), { seg: 14 });
    B.tube([[.56, .055, .062, [[th, .8], [sh, .2]]], [.49, .05, .056, [[th, .5], [sh, .5]]], [.4, .048, .054, [[sh, 1]]], [.32, .052, .06, [[sh, 1]]], [.2, .038, .045, [[sh, 1]]], [.08, .034, .04, [[sh, 1]]]].map(([y, rx, rz, w]) => ({ y, x: s * .095 * (f * .5 + .5), rx: rx * m, rz: rz * m, b: w, c: sk })), { seg: 12, flag: SKIN });
    // Zapato
    B.tube([[-.085, .02, .02], [-.07, .036, .04], [-.02, .041, .05], [.04, .043, .042], [.1, .049, .033], [.15, .044, .026], [.18, .022, .014]].map(([y, rx, rz]) => ({ y, rx: rx * (m * .4 + .6), rz, b: [[ft, 1]], c: o.shoe })), { seg: 12, pow: 2.6, cap0: o.shoe, cap1: o.shoe, map: ([x, t, h]) => [x + s * (.095 * (f * .5 + .5) + t * .12), Math.max(.045 + h - Math.max(t, 0) * .08, .002), t] });
    // Brazo
    const X = s * .19 * f, ar = b['arm' + S], fo = b['fore' + S], ha = b['hand' + S], ch = b.chest, lng = o.sleeve === 'long';
    const slv = lng ? [[1.485, .05, .062, -.055], [1.46, .066, .074, -.02], [1.4, .062, .07, 0], [1.3, .055, .06, .004], [1.2, .051, .055, .008], [1.14, .05, .053, .01], [1.05, .047, .05, .012], [.95, .047, .048, .015]] : [[1.485, .05, .062, -.055], [1.46, .066, .074, -.02], [1.4, .063, .071, 0], [1.32, .061, .066, .003], [1.24, .064, .068, .005]];
    const wA = y => y > 1.44 ? [[ch, .65], [ar, .35]] : y > 1.38 ? [[ar, .8], [ch, .2]] : y > 1.2 ? [[ar, 1]] : y > 1.12 ? [[ar, .5], [fo, .5]] : y > .92 ? [[fo, 1]] : [[ha, 1]];
    if (o.sleeve !== 'none') B.tube(slv.map(([y, rx, rz, dx], i) => ({ y, x: X + s * dx, rx: rx * m, rz: rz * m, b: wA(y), rag: i === slv.length - 1 ? .05 : 0 })), { seg: 14, col: (y, a) => o.slv || o.top(y, 9, a) });
    B.tube([[1.48, .04, .05, -.05], [1.45, .055, .06, -.015], [1.38, .049, .053, 0], [1.28, .044, .047, .004], [1.18, .037, .041, .008], [1.13, .036, .04, .01], [1.07, .039, .04, .012], [.98, .03, .031, .014], [.91, .023, .026, .015]].map(([y, rx, rz, dx]) => ({ y, x: X + s * dx, rx: rx * m, rz: rz * m, b: wA(y), c: mix(sk, gore, (1.02 - y) * 3) })), { seg: 12, flag: SKIN, pow: 2 });
    const hx = X + s * .015, hc = mix(sk, gore, .45), hb = [[ha, 1]], q = m * .3 + .7;
    B.tube([[.925, .024, .024], [.89, .034, .019], [.85, .042, .017], [.825, .04, .014]].map(([y, rx, rz]) => ({ y, x: hx, rx: rx * q, rz: rz * q, b: hb, c: hc })), { seg: 10, flag: SKIN, cap1: hc });
    for (let k = 0; k < 4; k++) { const fx = hx + (k - 1.5) * .02 * q, L = [.8, .92, 1, .86][k]; B.tube([[.84, 0, .0095], [.8, .002, .0095], [.8 - .024 * L, -.008, .0085], [.8 - .044 * L, -.024, .008], [.8 - .055 * L, -.042, .004]].map(([y, z, r]) => ({ y, x: fx + (k - 1.5) * (.84 - y) * .12, z, rx: r * q, rz: r * q, b: hb, c: y < .765 ? gore : hc })), { seg: 6, flag: SKIN, cap1: gore }); }
    B.tube([[.885, 0, .011], [.86, -.012, .011], [.835, -.026, .009], [.82, -.036, .005]].map(([y, z, r], i) => ({ y, x: hx - s * (.03 + i * .009) * q, z, rx: r * q, rz: r * q, b: hb, c: hc })), { seg: 6, flag: SKIN, cap1: gore });
  }
  // Cuello y muñón interno
  B.tube([[1.46, .075, .07, [[b.chest, 1]]], [1.51, .064, .064, [[b.neck, 1]]], [1.56, .057, .06, [[b.neck, 1]]], [1.61, .05, .055, [[b.neck, .4], [b.head, .6]]], [1.65, .046, .05, [[b.head, 1]]]].map(([y, rx, rz, w]) => ({ y, z: (y - 1.46) * .06, rx: rx * m, rz: rz * m, b: w, c: sk })), { seg: 14, flag: SKIN });
  B.tube([[1.5, .045, .048], [1.565, .042, .046], [1.578, .018, .02]].map(([y, rx, rz]) => ({ y, rx, rz, b: [[b.neck, 1]], c: 0x4a0503 })), { seg: 10, flag: SKIN, cap1: 0x8a7a68 });
  // Cabeza esculpida
  const NX = 44, NY = 34, hd = [[b.head, 1]], start = B.p.length / 3, cc = new THREE.Color();
  const head = (d) => {
    let r = 1; const ax = Math.abs(d[0]), a = [ax, d[1], d[2]];
    r -= .2 * G3(a, .36, .1, .93, .2); r += .07 * G3(a, .3, .33, .9, .2) + .3 * G3(d, 0, -.1, 1, .13) + .13 * G3(d, 0, .08, 1, .12); r += .07 * G3(a, .62, -.1, .74, .2); r -= .12 * G3(a, .6, -.42, .66, .24);
    r -= .2 * G3([ax * .75, d[1], d[2]], 0, -.52, .86, .15); r += .08 * G3([ax * .6, d[1], d[2]], 0, -.36, .93, .1) + .13 * G3([ax * .7, d[1], d[2]], 0, -.78, .62, .2); r += .16 * G3(a, 1, 0, -.12, .16); r -= .05 * G3(a, .85, .2, .5, .3);
    const jaw = d[1] < 0 ? 1 - .3 * (-d[1]) ** 1.3 : 1;
    return [d[0] * r * .079 * jaw, 1.712 + d[1] * r * .122, .012 + d[2] * r * (.1 - (d[1] < 0 && d[2] < 0 ? -d[1] * .035 : 0))];
  };
  for (let j = 0; j <= NY; j++) for (let i = 0; i < NX; i++) {
    const t = j / NY * PI, a = i / NX * 2 * PI, d = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)], ax = Math.abs(d[0]), v = head(d); cc.set(sk);
    cc.lerp(C(0x1c0f0e), clamp(G3([ax, d[1], d[2]], .36, .08, .93, .24) * .95, 0, 1)); const mo = G3([ax * .72, d[1], d[2]], 0, -.52, .86, .15); cc.lerp(C(0x140102), clamp(mo * 1.6, 0, 1)); cc.lerp(C(0x3a0604), clamp(G3([ax * .6, d[1], d[2]], .1, -.72, .7, .3) * .85, 0, .8));
    B.vert(...v, cc, SKIN, hd);
  }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const n = (i + 1) % NX, a = start + j * NX, c = a + NX; B.i.push(a + i, a + n, c + i, a + n, c + n, c + i); }
  // Ojos y dientes
  for (const s of [-1, 1]) B.tube([[-1, .15], [-.7, .72], [0, 1], [.7, .72], [1, .15]].map(([y, r]) => ({ y: 1.7225 + y * .013, x: s * .0305, z: .0775, rx: r * .0128, rz: r * .012, b: hd, c: 0xa89c70 })), { seg: 10, flag: EYE });
  for (const [y, h, n] of [[1.667, .012, 8], [1.64, .009, 6]]) for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * .0068; B.tube([[0, .003], [1, .0022]].map(([t, r]) => ({ y: y - t * h * (y > 1.65 ? 1 : -1) * (.75 + hash2(k, 3, 7) * .5), x, z: .088 - x * x * 14, rx: r, rz: .002, b: hd, c: 0xa8946a })), { seg: 4, flag: SKIN }); }
  // Pelo
  if (o.hair) { const st = B.p.length / 3, n = 30, r = 16, lim = o.long ? 2.5 : 1.75; for (let j = 0; j <= r; j++) for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, front = Math.max(Math.sin(a), 0), t = j / r * (1 + (hash2(i, 9, 2) - .5) * .22) * (lim - front * (lim - .8)), d = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)], v = head(d), k = 1.02 + hash2(i, j, 3) * .06 + (o.long && t > 1.6 ? .12 : 0); const y = 1.712 + (v[1] - 1.712) * k - (o.long && t > 1.7 ? (t - 1.7) * .13 : 0); cc.set(o.hair).multiplyScalar(.6 + hash2(i, 1, 4) * .7); B.vert(v[0] * k, y, .012 + (v[2] - .012) * k, cc, CLOTH, hd); } for (let j = 0; j < r; j++) for (let i = 0; i < n; i++) { const q = (i + 1) % n, a = st + j * n, c = a + n; B.i.push(a + i, a + q, c + i, a + q, c + q, c + i); } }
  if (o.helmet) { const st = B.p.length / 3, n = 24; for (let j = 0; j <= 10; j++) for (let i = 0; i < n; i++) { const t = j / 10 * (1.36 + .1 * Math.sin(-i / n * 2 * PI)), a = i / n * 2 * PI; cc.set(o.helmet); B.vert(Math.sin(t) * Math.cos(a) * .108, 1.725 + Math.cos(t) * .132, .004 + Math.sin(t) * Math.sin(a) * .125, cc, CLOTH, hd); } for (let j = 0; j < 10; j++) for (let i = 0; i < n; i++) { const q = (i + 1) % n, a = st + j * n, c = a + n; B.i.push(a + i, a + q, c + i, a + q, c + q, c + i); } }
  // Herida abierta con costillas
  if (o.ribs) { for (let k = 0; k < 4; k++) B.tube([[0, .004], [.5, .009], [1, .004]].map(([t, r]) => ({ y: 1.17 + k * .035, x: .03 + t * .095, z: (.127 - t * .035) * f, rx: .02, rz: r, b: [[b.chest, .5], [b.spine, .5]], c: 0x9a8a70 })), { seg: 6, flag: SKIN, map: ([x, y, z]) => [x, y + (x - .08) * .2, z] }); }
  return B.geo();
}
const solid = c => () => c;
const LOOKS = [
  { skin: 0x8a9076, top: solid(0x5d6b78), pants: 0x2b3442, shoe: 0x1a1512, hair: 0x1e1610, sleeve: 'short', ribs: 1 },
  { skin: 0x9a8f7c, top: (y, q) => q !== 9 && Math.abs(q) < .3 - (1.45 - y) * .55 ? (Math.abs(q) < .07 ? 0x5c1414 : 0xc9c3b4) : 0x23262b, pants: 0x202328, shoe: 0x0e0c0b, hair: 0x4a4038, sleeve: 'long' },
  { skin: 0x7d8a78, top: solid(0x7a2f2a), pants: 0x3d3a34, shoe: 0x4a4038, sleeve: 'long', hair: 0x0f0d0c },
  { skin: 0xa39683, top: solid(0xaebfc0), pants: 0xa3b4b6, shoe: 0x8a8a88, hair: 0x3a2214, long: 1, sleeve: 'short', limb: .9, fat: .93 },
  { skin: 0x6e7468, top: (y) => (y > 1.1 && y < 1.15) || (y > 1.28 && y < 1.34) ? 0xb8bcb4 : 0xb0561c, pants: 0x2a3038, shoe: 0x3a2c1c, helmet: 0xb89a2a, sleeve: 'long', slv: 0x4a4a46 },
  { skin: 0x88806c, top: solid(0x1f2a3a), pants: 0x161c28, shoe: 0x0b0b0b, hair: 0x2a2018, sleeve: 'short', tuck: 1 },
  { skin: 0x9c9a86, top: (y) => (y * 25 | 0) % 2 ? 0x4b5a44 : 0x8f8a74, pants: 0x55606a, shorts: 1, shoe: 0x6a6660, hair: 0x5a3a1c, long: 1, sleeve: 'short', limb: .92 },
];
const BIG = { brute: { skin: 0x7a7466, top: solid(0x3a332c), pants: 0x24211e, shoe: 0x0e0c0a, sleeve: 'none', fat: 1.5, limb: 1.62, belly: .06, ribs: 1 }, bloat: { skin: 0x7f8a5a, top: solid(0x8a8468), pants: 0x3a3a30, shoe: 0x141210, hair: 0x1c1814, sleeve: 'short', fat: 1.3, limb: 1.15, belly: .26 }, boss: { skin: 0x6a5a50, top: (y, q) => q !== 9 && Math.abs(q) < .75 && y < 1.36 ? 0x8a7a68 : 0x2a2622, pants: 0x1c1a18, shoe: 0x0a0908, sleeve: 'none', fat: 1.55, limb: 1.75, belly: .1 } };

function zombieMat(seed) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide });
  m.userData.hit = { value: 0 };
  m.onBeforeCompile = s => {
    s.uniforms.uSeed = { value: seed };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;uniform float uSeed;float blood;' + GLSL_NOISE)
      .replace('#include <color_fragment>', `
        vec3 q=vB+uSeed*3.7;float fl=vColor.a;diffuseColor.rgb*=vColor.rgb;diffuseColor.a=1.;
        float g=f3(q*9.),fine=f3(q*55.);
        if(fl<.25){float vein=smoothstep(.05,.0,abs(f3(q*vec3(24.,14.,24.))-.5));diffuseColor.rgb*=.62+g*.75;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.5,.42,.6),vein*.6);float rot=smoothstep(.58,.72,f3(q*7.+5.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.025,.018),rot*.75);}
        else if(fl<.75){diffuseColor.rgb*=.55+g*.6+fine*.35;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.035,.025),smoothstep(.5,.75,f3(q*5.+11.))*.7);}
        blood=smoothstep(.55,.66,f3(q*vec3(8.,5.,8.)+21.)+fine*.07-abs(vB.y-1.35)*.16)*(1.-step(.9,fl));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.004,.003)*(.6+fine),blood*.93);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=fl<.25?.62:fl>.9?.15:.93;roughnessFactor=mix(roughnessFactor,.52,blood);')
      .replace('#include <normal_fragment_maps>', `
        {float w=fl<.25?f3(q*46.)*.0035+f3(q*14.)*.006:(f3(vec3(q.x*16.,q.y*7.,q.z*16.))*.022+fine*.002);if(fl>.9)w=0.;
        vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1);vec3 gr=sign(de)*(dFdx(w)*r1+dFdy(w)*r2);normal=normalize(abs(de)*normal-gr);}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(fl>.9)totalEmissiveRadiance+=vec3(.5,.42,.24)*.07;');
  };
  return m;
}
let zGeos = {}, zMats = [];
function buildZombies() { LOOKS.forEach((l, i) => { zGeos['n' + i] = zombieGeo(l); }); for (const k in BIG) zGeos[k] = zombieGeo(BIG[k]); for (let i = 0; i < 5; i++) zMats.push(zombieMat(i + 1)); }

const ZT = {
  walker: { hp: 100, sp: [.9, 1.5], dmg: 11, cash: 12, sc: [.95, 1.06], r: .3, reach: 1.25 },
  runner: { hp: 75, sp: [3.4, 4.5], dmg: 9, cash: 18, sc: [.94, 1.02], r: .3, reach: 1.25, run: 1 },
  crawler: { hp: 60, sp: [1.1, 1.7], dmg: 8, cash: 14, sc: [.95, 1.02], r: .35, reach: 1.35, crawl: 1 },
  bloat: { hp: 170, sp: [1.1, 1.5], dmg: 8, cash: 26, sc: [1.02, 1.1], r: .42, reach: 1.5, geo: 'bloat', boom: 1 },
  brute: { hp: 650, sp: [1.7, 2.1], dmg: 28, cash: 70, sc: [1.22, 1.3], r: .55, reach: 1.9, geo: 'brute' },
  boss: { hp: 4200, sp: [2.2, 2.4], dmg: 38, cash: 500, sc: [1.6, 1.6], r: .75, reach: 2.6, geo: 'boss', boss: 1 },
};
const zombies = [], zPool = {}, corpses = [];
function newZombie(geo) {
  const bones = BN.map(n => { const b = new THREE.Bone(); b.name = n; return b; });
  BN.forEach((n, i) => { const [x, y, z, p] = REST[n]; if (p) { const q = REST[p]; bones[i].position.set(x - q[0], y - q[1], z - q[2]); bones[BI[p]].add(bones[i]); } else bones[i].position.set(x, y, z); });
  const mesh = new THREE.SkinnedMesh(zGeos[geo], pick(zMats)); mesh.add(bones[0]); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones)); mesh.castShadow = true; mesh.receiveShadow = true; mesh.boundingSphere = new THREE.Sphere(new V3(0, .9, 0), 2.3);
  const g = new THREE.Group(), tilt = new THREE.Group(); g.add(tilt); tilt.add(mesh); const B = {}; BN.forEach((n, i) => B[n] = bones[i]); return { g, tilt, mesh, B, geo };
}
function spawnZombie(type, x, z, hpMul = 1, spMul = 1) {
  const T = ZT[type], geo = T.geo || 'n' + (Math.random() * LOOKS.length | 0), Z = (zPool[geo] ||= []).pop() || newZombie(geo);
  Object.assign(Z, { type, T, x, z, y: 0, yaw: Math.random() * 6, hp: T.hp * hpMul, max: T.hp * hpMul, sp: rand(...T.sp) * spMul, sc: rand(...T.sc), ph: Math.random() * 9, st: 'walk', t: 0, cd: 0, stag: 0, tw: 0, vx: 0, vz: 0, crawl: T.crawl ? 1 : 0, leg: 0, dead: false, head: true, armUp: rand(.2, 1.35), limp: rand(.5, 1), lean: rand(-.12, .12), hd: rand(-.25, .25), snd: rand(1, 6), los: false, lt: Math.random() * .4, stuck: 0, dir: new V3(), rush: 0, rushCd: 5 });
  for (const n of BN) { Z.B[n].scale.setScalar(1); Z.B[n].rotation.set(0, 0, 0); } if (Z.crawl) Z.B.shinL.scale.setScalar(.001);
  Z.mesh.material = pick(zMats); Z.g.scale.setScalar(Z.sc); Z.g.position.set(x, groundY(x, z), z); Z.tilt.rotation.set(0, 0, 0); Z.tilt.position.set(0, 0, 0); game.scene.add(Z.g); zombies.push(Z); return Z;
}
function recycle(Z) { game.scene.remove(Z.g); zPool[Z.geo].push(Z); }
function clearZombies() { for (const Z of zombies) recycle(Z); for (const Z of corpses) recycle(Z); zombies.length = corpses.length = 0; }

const _t = new V3();
function updateZombies(dt, active) {
  const P = player.pos;
  for (let i = zombies.length - 1; i >= 0; i--) {
    const Z = zombies[i], T = Z.T, dx = P.x - Z.x, dz = P.z - Z.z, dist = Math.hypot(dx, dz) || .01; Z.t += dt; Z.cd -= dt; Z.stag = Math.max(0, Z.stag - dt); Z.tw = damp(Z.tw, 0, 7, dt);
    Z.lt -= dt; if (Z.lt < 0) { Z.lt = .35; Z.los = dist < 26 && losClear(Z.x, Z.z, P.x, P.z); }
    if (active) { Z.snd -= dt; if (Z.snd < 0) { Z.snd = rand(3, 9); if (dist < 28) sfx.groan(Z.x, Z.z, T, dist < 5); } }
    let sp = Z.sp * (Z.crawl && !T.crawl ? .7 : 1);
    if (Z.st === 'walk') {
      if (active) { if (Z.los) Z.dir.set(dx / dist, 0, dz / dist); else flowDir(Z.x, Z.z, Z.dir); } else { Z.dir.set(Math.sin(Z.wy ?? Z.yaw), 0, Math.cos(Z.wy ?? Z.yaw)); }
      if (T.boss && active) { Z.rushCd -= dt; if (Z.rush > 0) { Z.rush -= dt; sp *= 2.7; } else if (Z.rushCd < 0 && Z.los && dist > 6) { Z.rush = 1.7; Z.rushCd = rand(6, 9); sfx.roar(Z.x, Z.z); } }
      if (Z.stag > 0) sp *= .15;
      let ax = Z.dir.x, az = Z.dir.z; for (const O of zombies) if (O !== Z) { const ex = Z.x - O.x, ez = Z.z - O.z, d = ex * ex + ez * ez, m = T.r + O.T.r + .12; if (d < m * m && d > 1e-4) { const q = Math.sqrt(d); ax += ex / q * (m - q) * 3.2; az += ez / q * (m - q) * 3.2; } }
      const tx = ax * sp, tz = az * sp; Z.vx = damp(Z.vx, tx, 6, dt); Z.vz = damp(Z.vz, tz, 6, dt); const ox = Z.x, oz = Z.z; _t.set(Z.x + Z.vx * dt, 0, Z.z + Z.vz * dt);
      pushOut(_t, T.r); const md = T.r + .35, ddx = _t.x - P.x, ddz = _t.z - P.z, dd = Math.hypot(ddx, ddz); if (active && dd < md && dd > .01) { _t.x = P.x + ddx / dd * md; _t.z = P.z + ddz / dd * md; }
      Z.x = _t.x; Z.z = _t.z; const mv = Math.hypot(Z.x - ox, Z.z - oz); if (active) { Z.stuck = mv < sp * dt * .25 && dist > 3 ? Z.stuck + dt : 0; if (Z.stuck > 1.2) { Z.los = false; Z.lt = 1.5; Z.vx += rand(-2, 2); Z.vz += rand(-2, 2); Z.stuck = 0; } }
      Z.yaw += angDiff(Z.yaw, Math.atan2(dist < 3 && active ? dx : Z.dir.x, dist < 3 && active ? dz : Z.dir.z)) * Math.min(1, dt * (T.run ? 8 : 4)); Z.ph += dt * (T.run ? 2.55 * Z.sp + .8 : 3.1 * sp + .9) / Z.sc;
      if (active && dist < T.reach + (Z.rush > 0 ? .5 : 0) && Z.cd < 0 && Z.stag <= 0) { Z.st = 'atk'; Z.t = 0; Z.hitDone = false; sfx.groan(Z.x, Z.z, T, true); }
    } else if (Z.st === 'atk') {
      const dur = T.boss || T.geo === 'brute' ? 1 : .75; Z.yaw += angDiff(Z.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 7);
      if (!Z.hitDone && Z.t > dur * .45) { Z.hitDone = true; if (dist < T.reach + .45) { if (T.boom) { hurtZombie(Z, 1e5, 'torso', new V3(0, 1, 0), false); continue; } hurtPlayer(T.dmg * game.dmgMul, Z.x, Z.z); } }
      if (Z.t > dur) { Z.st = 'walk'; Z.cd = .25; }
    }
    Z.y = damp(Z.y, groundY(Z.x, Z.z), 12, dt); Z.g.position.set(Z.x, Z.y, Z.z); Z.g.rotation.y = Z.yaw; poseZombie(Z, dt, dist);
  }
  for (let i = corpses.length - 1; i >= 0; i--) {
    const Z = corpses[i]; Z.t += dt; if (!Z.settled) poseDeath(Z, dt); if (Z.t > 9) { Z.g.position.y -= dt * .25; if (Z.t > 12) { recycle(Z); corpses.splice(i, 1); } }
  }
}
function poseZombie(Z, dt, dist) {
  const B = Z.B, s = Math.sin(Z.ph), c = Math.cos(Z.ph), run = Z.T.run, A = run ? .95 : clamp(.2 + Z.sp * .17, .3, .55), stg = Z.stag > 0 ? Math.sin(Z.stag * 9) * .35 : 0;
  let L = [0, 0, 0, 0]; const atk = Z.st === 'atk' ? Math.sin(clamp(Z.t / (Z.T.geo ? 1 : .75), 0, 1) * PI) : 0;
  if (Z.crawl) {
    Z.tilt.rotation.x = damp(Z.tilt.rotation.x, 1.42, 5, dt); Z.tilt.position.set(0, damp(Z.tilt.position.y, .17, 5, dt), damp(Z.tilt.position.z, -1.1, 5, dt));
    B.armL.rotation.set(-2.5 + s * .55, 0, .3); B.armR.rotation.set(-2.5 - s * .55, 0, -.3); B.foreL.rotation.x = -.5 - c * .4; B.foreR.rotation.x = -.5 + c * .4; B.spine.rotation.set(-.18, s * .12, s * .16); B.chest.rotation.set(-.2 - atk * .5, 0, s * .1); B.head.rotation.set(-.85, 0, Z.hd); B.neck.rotation.x = -.3; B.thighL.rotation.set(-.1 + s * .25, 0, .12); B.thighR.rotation.set(-.1 - s * .3, 0, -.12); B.shinR.rotation.x = .3 + c * .2; return;
  }
  Z.tilt.rotation.x = damp(Z.tilt.rotation.x, 0, 6, dt);
  const lA = A * (run ? 1 : Z.limp); B.thighL.rotation.set(-s * A - .08, 0, .03); B.thighR.rotation.set(s * lA - .08, 0, -.03 - (1 - Z.limp) * .15);
  B.shinL.rotation.x = Math.max(0, c * -A * 1.5) + .12 + (run ? .25 : 0); B.shinR.rotation.x = Math.max(0, c * lA * 1.5) + .12 + (run ? .25 : 0) - 0; B.footL.rotation.x = s * A * .4 - .05; B.footR.rotation.x = -s * lA * .4 - .05;
  B.hips.position.y = REST.hips[1] - Math.abs(s) * A * .07 - (run ? .04 : .01); B.hips.rotation.set(0, s * .12, c * .05 * (2 - Z.limp));
  B.spine.rotation.set((run ? .28 : .13) + stg * .4 + atk * .2, -s * .1 + Z.tw * .5, Z.lean + Math.sin(Z.ph * .5) * .06); B.chest.rotation.set((run ? .15 : .1) + atk * .2, Z.tw, -Z.lean * .5 - c * .04);
  B.neck.rotation.x = run ? -.15 : .06; B.head.rotation.set((run ? -.2 : -.12) + Math.sin(Z.ph * .7) * .07 - stg * .6, Z.tw * -.6 + Math.sin(Z.ph * .33) * .12, Z.hd);
  const near = clamp((9 - dist) / 6, 0, 1), up = run ? .5 : lerp(Z.armUp * .45, 1.25, near);
  if (run) { B.armL.rotation.set(s * .9 - .5 - near * .6 - atk * .7, 0, .16); B.armR.rotation.set(-s * .9 - .5 - near * .6 - atk * .7, 0, -.16); B.foreL.rotation.x = B.foreR.rotation.x = -1.05 + near * .5; }
  else { B.armL.rotation.set(-up + s * .16 - atk * .9 + stg, .12 * near, .13 - atk * .15); B.armR.rotation.set(-up * .86 - s * .16 - atk * .75 - stg, -.12 * near, -.13 + atk * .15); B.foreL.rotation.x = -.3 - near * .15 + atk * .3 + c * .06; B.foreR.rotation.x = -.38 + atk * .3 - c * .06; }
  B.handL.rotation.x = .25 + s * .15; B.handR.rotation.x = .3 - s * .12;
}
function poseDeath(Z, dt) {
  const B = Z.B, k = clamp(Z.t / Z.fallT, 0, 1), e = k * k, q = Math.min(1, dt * 7);
  if (Z.crawl) { Z.tilt.rotation.x = lerp(Z.tilt.rotation.x, PI / 2, q); Z.tilt.position.y = lerp(Z.tilt.position.y, .12, q); B.head.rotation.x = lerp(B.head.rotation.x, 0, q); B.armL.rotation.x = lerp(B.armL.rotation.x, -2.2, q); }
  else {
    const b = k >= 1 ? Math.sin(Math.min((Z.t - Z.fallT) * 14, PI)) * .06 : 0; Z.tilt.rotation.x = Z.fd * (e * PI / 2 - b); Z.tilt.rotation.z = Z.fz * e; Z.tilt.position.y = e * (Z.fd > 0 ? .11 : .1) * (Z.T.geo ? 1.5 : 1); Z.tilt.position.z = -Z.fd * e * .45;
    const bend = Math.sin(k * PI) * .7; B.thighL.rotation.x = lerp(B.thighL.rotation.x, -bend - Z.k1, q); B.shinL.rotation.x = lerp(B.shinL.rotation.x, bend * 1.5 + Z.k1 * 1.6, q); B.thighR.rotation.x = lerp(B.thighR.rotation.x, -bend * .7, q); B.shinR.rotation.x = lerp(B.shinR.rotation.x, bend * 1.3 + Z.k2, q);
    B.spine.rotation.x = lerp(B.spine.rotation.x, 0, q); B.chest.rotation.x = lerp(B.chest.rotation.x, 0, q); B.head.rotation.set(lerp(B.head.rotation.x, 0, q), lerp(B.head.rotation.y, Z.k2, q), 0);
    B.armL.rotation.set(lerp(B.armL.rotation.x, Z.fd * -.2, q), 0, lerp(B.armL.rotation.z, .5 + Z.k1, q)); B.armR.rotation.set(lerp(B.armR.rotation.x, Z.fd * -.1, q), 0, lerp(B.armR.rotation.z, -.4 - Z.k2, q)); B.foreL.rotation.x = lerp(B.foreL.rotation.x, -.3, q); B.foreR.rotation.x = lerp(B.foreR.rotation.x, -.15, q);
  }
  if (Z.t > Z.fallT && !Z.thud) { Z.thud = 1; const h = Z.fd * .7; decal(Z.x + Math.sin(Z.yaw) * h, Z.z + Math.cos(Z.yaw) * h, rand(1, 1.7) * Z.sc); sfx.thud(Z.x, Z.z); }
  if (Z.t > 2) Z.settled = true;
}
// ---------- Impactos ----------
const PARTS = [['head', 'head', null, .125, [0, .11, .01]], ['torso', 'hips', 'neck', .19], ['limb', 'armL', 'foreL', .068], ['limb', 'foreL', 'handL', .06], ['limb', 'armR', 'foreR', .068], ['limb', 'foreR', 'handR', .06], ['legL', 'thighL', 'shinL', .092], ['legL', 'shinL', 'footL', .078], ['legR', 'thighR', 'shinR', .092], ['legR', 'shinR', 'footR', .078]];
const _a = new V3(), _b = new V3(), _u = new V3(), _w = new V3();
function rayZombie(Z, o, d, max) {
  _a.set(Z.x, Z.y + (Z.crawl ? .3 : .95) * Z.sc, Z.z).sub(o); const al = _a.dot(d); if (al < -1.5 || al > max + 1.5 || _a.lengthSq() - al * al > (1.35 * Z.sc) ** 2) return null;
  let best = null; const f = (Z.T.geo ? 1.45 : 1) * Z.sc;
  for (const [part, p, q, r, off] of PARTS) {
    if (part === 'head' && !Z.head) continue; const B = Z.B[p]; if (B.scale.x < .1) continue; _a.setFromMatrixPosition(B.matrixWorld); if (q) _b.setFromMatrixPosition(Z.B[q].matrixWorld); else { _a.set(...off).applyMatrix4(B.matrixWorld); _b.copy(_a); }
    const R = r * (part === 'head' ? Z.sc : f); _u.subVectors(_b, _a); _w.subVectors(o, _a); const b = d.dot(_u), c = _u.dot(_u), e = d.dot(_w), g = _u.dot(_w), D = c - b * b; let sc = D < 1e-6 ? 0 : clamp((g - b * e) / D, 0, 1); if (c < 1e-6) sc = 0; const t = b * sc - e; if (t < 0 || t > max) continue;
    _w.copy(_a).addScaledVector(_u, sc); const px = o.x + d.x * t - _w.x, py = o.y + d.y * t - _w.y, pz = o.z + d.z * t - _w.z, dd = px * px + py * py + pz * pz; if (dd > R * R) continue; const tt = t - Math.sqrt(R * R - dd); if (!best || tt < best.t || (part === 'head' && tt < best.t + .12)) best = { t: tt, part, Z };
  }
  return best;
}
function hurtZombie(Z, dmg, part, dir, byGun = true) {
  if (Z.dead) return false; Z.hp -= dmg; const big = Z.T.geo; if (!big || dmg > Z.max * .12) Z.stag = Math.max(Z.stag, big ? .15 : .28); Z.tw += rand(-.5, .5) * (big ? .3 : 1); if (!Z.T.boss) { const k = clamp(dmg / Z.max, 0, 1) * 2.4; Z.vx += dir.x * k; Z.vz += dir.z * k; }
  if (Z.hp > 0) { if (!Z.crawl && !big && (part === 'legL' || part === 'legR')) { Z.leg += dmg; if (Z.leg > Z.max * .38) { Z.crawl = 1; Z.B[part === 'legL' ? 'shinL' : 'shinR'].scale.setScalar(.001); burst(_t.set(Z.x, .5, Z.z), 26); } } return false; }
  Z.dead = true; zombies.splice(zombies.indexOf(Z), 1); corpses.push(Z); Z.t = 0; Z.settled = false; Z.thud = 0; Z.fallT = rand(.55, .8) * Math.sqrt(Z.sc); Z.fz = rand(-.25, .25); Z.k1 = rand(0, .5); Z.k2 = rand(0, .7);
  Z.fd = Math.sin(Z.yaw) * dir.x + Math.cos(Z.yaw) * dir.z > .2 ? 1 : -1; if (byGun && part !== 'head' && Math.random() < .3) Z.fd = 1;
  const hs = part === 'head' && byGun; if (hs && !Z.T.boss && dmg > 55) { Z.head = false; Z.B.head.updateWorldMatrix(true, false); _t.setFromMatrixPosition(Z.B.head.matrixWorld); Z.B.head.scale.setScalar(.001); burst(_t, 46, 1); sfx.splat(Z.x, Z.z); }
  if (Z.T.boom) { Z.B.spine.scale.setScalar(.01); explode(new V3(Z.x, 1, Z.z), 4.2, 160, 34, true); }
  if (corpses.length > 14) corpses[0].t = Math.max(corpses[0].t, 9); onKill(Z, hs); return true;
}
