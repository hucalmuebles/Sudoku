// ---------- Utilidades, ruido, texturas procedurales y armado de geometría ----------
const V3 = THREE.Vector3, PI = Math.PI;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(b, a, Math.exp(-k * dt));
const angDiff = (a, b) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const COARSE = matchMedia('(pointer:coarse)').matches;
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
function rngOf(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function hash2(x, y, s) { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }
// Ruido que se repite sin costura cada "p" celdas
function tileNoise(u, v, p, s) {
  const x = u * p, y = v * p, x0 = Math.floor(x), y0 = Math.floor(y);
  let fx = x - x0, fy = y - y0; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const w = n => (n % p + p) % p, a = w(x0), b = w(x0 + 1), c = w(y0), d = w(y0 + 1);
  return lerp(lerp(hash2(a, c, s), hash2(b, c, s), fx), lerp(hash2(a, d, s), hash2(b, d, s), fx), fy);
}
function fbm(u, v, p, o, s) { let r = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { r += a * tileNoise(u, v, p, s + i); t += a; a *= .5; p *= 2; } return r / t; }

// fn(u,v) -> [r,g,b (0-255), altura 0-1, rugosidad 0-1]. Genera color, relieve y rugosidad.
function makeTex(size, meters, relief, fn) {
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = size; return c; };
  const cs = [mk(), mk(), mk()], xs = cs.map(c => c.getContext('2d')), im = xs.map(x => x.createImageData(size, size));
  const H = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const o = fn(x / size, y / size), i = y * size + x, j = i * 4;
    im[0].data[j] = o[0]; im[0].data[j + 1] = o[1]; im[0].data[j + 2] = o[2]; im[0].data[j + 3] = 255;
    H[i] = o[3]; im[2].data[j] = 0; im[2].data[j + 1] = o[4] * 255; im[2].data[j + 2] = 0; im[2].data[j + 3] = 255;
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const g = (a, b) => H[((b + size) % size) * size + (a + size) % size];
    const dx = (g(x - 1, y) - g(x + 1, y)) * relief, dy = (g(x, y + 1) - g(x, y - 1)) * relief, l = 1 / Math.hypot(dx, dy, 1), j = (y * size + x) * 4;
    im[1].data[j] = (dx * l * .5 + .5) * 255; im[1].data[j + 1] = (dy * l * .5 + .5) * 255; im[1].data[j + 2] = (l * .5 + .5) * 255; im[1].data[j + 3] = 255;
  }
  const ts = cs.map((c, i) => { xs[i].putImageData(im[i], 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / meters, 1 / meters); t.anisotropy = 8; return t; });
  ts[0].colorSpace = THREE.SRGBColorSpace;
  return { map: ts[0], normalMap: ts[1], roughnessMap: ts[2] };
}
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

const GLSL_NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f3(vec3 p){return n3(p)*.55+n3(p*2.1+7.)*.3+n3(p*4.3+3.)*.15;}`;

// ---------- Materiales ----------
const MAT = {};
const wetU = { value: 0 };
function buildMaterials() {
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  const g = (v, r = 1, gg = 1, b = 1) => [v * r, v * gg, v * b];
  MAT.asphalt = std({ ...makeTex(512, 5, 5, (u, v) => {
    const grain = tileNoise(u, v, 256, 3), mid = fbm(u, v, 8, 4, 11), cr = Math.abs(fbm(u, v, 5, 5, 40) - .5);
    const crack = cr < .006 ? 1 - cr / .006 : 0; const c = 74 + grain * 42 + mid * 34 - crack * 55;
    return [...g(c, 1, .99, .97), grain * .5 + mid * .4 - crack * .9, .82 + grain * .15];
  }) });
  // Charcos y manchas en coordenadas de mundo para que la textura no se note repetida
  MAT.asphalt.onBeforeCompile = s => {
    s.uniforms.uWet = wetU;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;uniform float uWet;float pud;' + GLSL_NOISE)
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat big=f3(vec3(vWp.xz*.16,1.));pud=smoothstep(.62-uWet*.26,.7-uWet*.2,f3(vec3(vWp.xz*.33,9.)))*step(.01,uWet);diffuseColor.rgb*=(.55+big*.85)*mix(1.,.62,uWet)*mix(1.,.5,pud);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.5,uWet*.8),.04,pud);')
      .replace('#include <normal_fragment_maps>', 'vec3 flatN=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,flatN,pud*.93));');
  };
  MAT.walk = std(makeTex(512, 3, 5, (u, v) => {
    const a = (u * 2) % 1, b = (v * 2) % 1, e = Math.min(a, b, 1 - a, 1 - b), j = e < .012 ? 1 : 0;
    const n = fbm(u, v, 16, 4, 5), st = fbm(u, v, 4, 4, 77), t = hash2(u * 2 | 0, v * 2 | 0, 8) * 16;
    const c = 120 + n * 45 + t - st * 40 - j * 70; return [...g(c, 1, .98, .94), n * .35 - j, .85];
  }));
  MAT.brick = std(makeTex(512, 2.1, 6, (u, v) => {
    const rows = 28, row = Math.floor(v * rows), cu = u * 9 + (row % 2) * .5, col = Math.floor(cu) % 9, a = cu % 1, b = (v * rows) % 1;
    const e = Math.min(Math.min(a, 1 - a) * 233, Math.min(b, 1 - b) * 75), m = clamp((e - 3) / 4, 0, 1), id = hash2(col, row, 2), n = fbm(u, v, 32, 3, 9), st = fbm(u, v, 3, 4, 21);
    const k = (118 + id * 70 + n * 50) * (.7 + st * .5); return [lerp(105 + n * 30, k, m), lerp(100 + n * 30, k * .72, m), lerp(94 + n * 28, k * .62, m), m * .8 + n * .25, .9];
  }));
  MAT.plaster = std(makeTex(512, 5, 5, (u, v) => {
    const n = fbm(u, v, 24, 4, 31), st = fbm(u, v * .5, 6, 5, 51), dr = tileNoise(u, 0, 60, 4) * fbm(u, v, 3, 3, 8), cr = Math.abs(fbm(u, v, 4, 5, 91) - .5) < .004 ? 1 : 0;
    const chip = st > .66 ? 1 : 0; const c = 172 + n * 40 - dr * 80 - cr * 70 - chip * 42; return [...g(c, 1, .98, .93), n * .35 - cr - chip * .5, .92];
  }));
  MAT.metal = std({ ...makeTex(256, 1.6, 2, (u, v) => { const n = fbm(u, v, 8, 5, 61), r = n > .56 ? clamp((n - .56) * 14, 0, 1) : 0, s = tileNoise(u, v, 128, 2) * 16; return [lerp(178 + s, 105 + s * 2, r), lerp(178 + s, 62 + s, r), lerp(178 + s, 38, r), n * .5 + r * .3, lerp(.42, .95, r)]; }), metalness: .45 });
  MAT.paint = std({ ...makeTex(256, 2.2, .8, (u, v) => { const n = fbm(u, v, 6, 5, 71), sp = tileNoise(u, v, 128, 6), d = clamp((n - .42) * 3, 0, 1); const c = 235 - d * 105 - (sp > .93 ? 50 : 0); return [c, c * .96, c * .9, n * .3, .24 + d * .55]; }), metalness: .35 });
  MAT.wood = std(makeTex(256, 1.2, 3, (u, v) => { const n = fbm(u * .25, v, 24, 4, 81), l = Math.sin((v * 14 + n * 3) * 6.28) * .5 + .5, k = 110 + l * 45 + n * 55; return [k * 1.05, k * .82, k * .58, l * .5 + n * .3, .85]; }));
  MAT.shutter = std({ ...makeTex(256, 1, 14, (u, v) => { const w = Math.sin(v * 6.28 * 9) * .5 + .5, n = fbm(u, v, 5, 4, 17), r = n > .6 ? 1 : 0, c = 135 + w * 30 - n * 45; return [c + r * 15, c - r * 28, c - r * 48, w, .6 + r * .3]; }), metalness: .4 });
  MAT.matte = std({ roughness: .88 });
  MAT.rubber = std({ roughness: .75 });
  MAT.glass = std({ roughness: .08, metalness: .1, envMapIntensity: 1.6 });
  MAT.chrome = std({ roughness: .22, metalness: .95 });
  MAT.glow = new THREE.MeshBasicMaterial({ vertexColors: true });
  MAT.room = new THREE.MeshBasicMaterial({ vertexColors: true, map: canvasTex(64, 96, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#8a7a66'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(60,35,20,.75)'; x.fillRect(0, 0, 14, h); x.fillRect(w - 12, 0, 12, h); x.fillStyle = 'rgba(30,20,14,.8)'; x.fillRect(20, 66, 26, 30);
  }) });
  MAT.sil = new THREE.MeshBasicMaterial({ vertexColors: true });
  MAT.fence = std({ transparent: false, alphaTest: .4, side: THREE.DoubleSide, metalness: .6, roughness: .5, map: (() => { const t = canvasTex(64, 64, x => { x.strokeStyle = '#b9bcbc'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 32); x.lineTo(32, 0); x.lineTo(64, 32); x.lineTo(32, 64); x.closePath(); x.stroke(); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); return t; })() });
  // Marcas viales y manchas: transparentes sobre el asfalto
  MAT.mark = std({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, roughness: .8, map: (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256);
    for (let i = 0; i < 65536; i++) { const n = fbm((i % 256) / 256, (i >> 8) / 256, 12, 4, 33); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 255; d.data[i * 4 + 3] = clamp((n - .34) * 6, 0, 1) * 205; }
    x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.3, .3); return t; })() });
  MAT.splat = std({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: .55, map: canvasTex(256, 256, (x) => {
    x.fillStyle = '#fff'; const r = rngOf(9);
    for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = Math.pow(r(), 1.6) * 105, s = (1 - d / 125) * 34 * r() + 2; x.beginPath(); x.ellipse(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, s * (1 + r()), s, a, 0, 7); x.fill(); }
  }) });
  // Materiales de las armas y manos
  const fine = makeTex(256, .12, .35, (u, v) => { const n = fbm(u, v, 64, 2, 13), s = fbm(u, v * .12, 40, 3, 14); const c = 200 + n * 30 + s * 22; return [c, c, c, n * .6, .36 + s * .28]; });
  MAT.gun = std({ ...fine, metalness: .82 });
  MAT.poly = std({ ...fine, metalness: 0, roughness: 1.35 });
  MAT.cloth = std(makeTex(128, .05, 5, (u, v) => { const a = Math.sin(u * 6.28 * 16) * Math.sin(v * 6.28 * 16) * .5 + .5, n = fbm(u, v, 4, 4, 15); const c = 165 + a * 40 + n * 40; return [c, c, c, a * .6 + n * .7, .95]; }));
  MAT.lens = new THREE.MeshStandardMaterial({ color: 0x3a1a2a, roughness: .04, metalness: .3, transparent: true, opacity: .22, depthWrite: false });
}

// ---------- Kit: acumula piezas por material y las une en pocas mallas ----------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color(), _n3 = new THREE.Matrix3(), _v = new V3(), _s = new V3(), _p = new V3();
class Kit {
  constructor() { this.b = {}; this.M = new THREE.Matrix4(); }
  add(mat, geo, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], c = 0xffffff, fn } = {}) {
    const B = this.b[mat] ||= { p: [], n: [], u: [], c: [] };
    _m.compose(_p.set(...p), _q.setFromEuler(_e.set(...r)), typeof s === 'number' ? _s.setScalar(s) : _s.set(...s)).premultiply(this.M); _n3.getNormalMatrix(_m);
    const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, I = geo.index, n = I ? I.count : P.count; _c.set(c);
    for (let k = 0; k < n; k++) {
      const i = I ? I.getX(k) : k;
      _v.fromBufferAttribute(P, i); const sh = fn ? fn(_v) : 1; _v.applyMatrix4(_m); B.p.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(N, i).applyMatrix3(_n3).normalize(); B.n.push(_v.x, _v.y, _v.z);
      B.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); B.c.push(_c.r * sh, _c.g * sh, _c.b * sh);
    }
    return this;
  }
  // Caja con UV en metros
  box(mat, w, h, d, x, y, z, c = 0xffffff, r = [0, 0, 0]) {
    const g = new THREE.BoxGeometry(w, h, d), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)); U.setXY(i, nx > .5 ? P.getZ(i) : P.getX(i), ny > .5 ? P.getZ(i) : P.getY(i) + y); }
    return this.add(mat, g, { p: [x, y, z], r, c });
  }
  cyl(mat, r1, r2, h, x, y, z, c, r = [0, 0, 0], seg = 14) { return this.add(mat, new THREE.CylinderGeometry(r1, r2, h, seg), { p: [x, y, z], r, c }); }
  rod(mat, a, b, r, c, seg = 8, r2 = r) {
    const A = new V3(...a), B = new V3(...b), L = A.distanceTo(B), q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), B.clone().sub(A).normalize()), e = new THREE.Euler().setFromQuaternion(q);
    return this.add(mat, new THREE.CylinderGeometry(r2, r, L, seg), { p: A.add(B).multiplyScalar(.5).toArray(), r: [e.x, e.y, e.z], c });
  }
  cap(mat, a, b, r, c, seg = 8) {
    const A = new V3(...a), B = new V3(...b), L = A.distanceTo(B), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), B.clone().sub(A).normalize()));
    return this.add(mat, new THREE.CapsuleGeometry(r, L, 4, seg), { p: A.add(B).multiplyScalar(.5).toArray(), r: [e.x, e.y, e.z], c });
  }
  // Perfil lateral [adelante, arriba] extruido a lo ancho; "adelante" queda en -Z
  ext(mat, pts, w, c, { bevel = .002, x = 0, holes = [], fn, seg = 2 } = {}) {
    const sh = pts instanceof THREE.Shape ? pts : new THREE.Shape(pts.map(p => new THREE.Vector2(...p)));
    for (const h of holes) sh.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(...p))));
    const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(w - bevel * 2, .0005), bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, bevelEnabled: bevel > 0, curveSegments: 10 });
    g.translate(0, 0, -(w - bevel * 2) / 2); g.rotateY(PI / 2);
    if (fn) { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i); fn(_v); P.setXYZ(i, _v.x, _v.y, _v.z); } g.computeVertexNormals(); }
    return this.add(mat, g, { p: [x, 0, 0], c });
  }
  build(parent, { cast = false, receive = true, noCast = [] } = {}) {
    const G = parent || new THREE.Group();
    for (const k in this.b) {
      const B = this.b[k], g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3));
      const m = new THREE.Mesh(g, MAT[k]); m.castShadow = cast && !noCast.includes(k); m.receiveShadow = receive; G.add(m);
    }
    this.b = {}; return G;
  }
}
