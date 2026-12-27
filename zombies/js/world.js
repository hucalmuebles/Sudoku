// ---------- Ciudad: edificios, autos, utilería, cielo y luces ----------
const ROAD = 7, HW = 11, CROSS = 9, CROAD = 5.5, ZEND = 60, XEND = 45;
const SIGNS = [['FARMACIA', '#e8f3ea', '#17633c'], ['HOTEL CENTRAL', '#f3e6c8', '#5c1d1a'], ['PANADERÍA', '#fff1d6', '#8a4a1d'], ['BAR', '#f6d7d2', '#7d1420'], ['LAVANDERÍA', '#e7f1f8', '#1f4e7a'], ['MUEBLERÍA', '#efe4d2', '#3a2a1e'], ['CINE ASTOR', '#ffe9c4', '#6e1022'], ['FERRETERÍA', '#fbe3b0', '#263238'], ['KIOSCO 24 H', '#fff', '#a3231d'], ['LIBRERÍA', '#e9e4d4', '#24443f'], ['BANCO', '#e6e6e0', '#28313a'], ['PELUQUERÍA', '#f8e6ea', '#5a2a4a']];
const GRAF = ['NO ENTREN', 'AYUDA', 'ESTÁN ADENTRO', 'NO QUEDA NADIE', 'CORRAN', 'DIOS NOS PERDONE'];
let signMats, grafMats;
const world = { group: null, obs: [], lamps: [], fires: [], barrels: [], spawns: [], flashers: [] };

function groundY(x, z) { return Math.abs(x) > ROAD && Math.abs(z) > CROAD ? .15 : 0; }
function addObs(x, z, hx, hz, ry, h, soft) { world.obs.push({ x, z, hx, hz, c: Math.cos(ry), s: Math.sin(ry), h, r: Math.hypot(hx, hz), soft }); }

function buildSignMats() {
  const grime = (x, w, h, n) => { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${30 + Math.random() * 40},${22 + Math.random() * 20},15,${Math.random() * .22})`; const a = Math.random() * w; x.fillRect(a, Math.random() * h * .5, 1 + Math.random() * 7, h * Math.random()); } };
  signMats = SIGNS.map(([t, f, b]) => { const m = canvasTex(512, 96, (x, w, h) => { x.fillStyle = b; x.fillRect(0, 0, w, h); x.strokeStyle = f; x.globalAlpha = .6; x.lineWidth = 3; x.strokeRect(8, 8, w - 16, h - 16); x.globalAlpha = 1; x.fillStyle = f; x.font = '700 60px "Saira Condensed","Arial Narrow",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, w / 2, h / 2 + 4); grime(x, w, h, 90); }); return new THREE.MeshStandardMaterial({ map: m, roughness: .6, emissive: 0xffffff, emissiveMap: m, emissiveIntensity: .12 }); });
  grafMats = GRAF.map(t => new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .8, polygonOffset: true, polygonOffsetFactor: -3, map: canvasTex(512, 128, (x, w, h) => { x.fillStyle = Math.random() < .5 ? '#a51d18' : '#e8e4da'; x.font = '700 78px "Permanent Marker","Saira Condensed",cursive'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(w / 2, h / 2); x.rotate(-.03); x.fillText(t, 0, 0, w - 30); x.restore(); for (let i = 0; i < 12; i++) x.fillRect(40 + Math.random() * (w - 80), h / 2, 2.5, 10 + Math.random() * 48); }) }));
}
const plane = (mat, w, h, M, x, y, z, rx = 0, rz = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.matrixAutoUpdate = false; m.matrix.compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), new V3(1, 1, 1)).premultiply(M); m.receiveShadow = true; world.group.add(m); return m; };

function facade(K, x, z, ry, w, floors, st, r, lit) {
  K.M.makeRotationY(ry).setPosition(x, .15, z);
  const M = K.M.clone(), trim = st.trim, H = 4.2 + floors * 3.3;
  // Planta baja
  K.box('plaster', w, .5, .14, 0, .25, .07, 0x6d675f);
  K.box('plaster', w, .28, .3, 0, 4.15, .15, trim); K.box('plaster', w, .1, .42, 0, 4.33, .2, trim);
  const bays = Math.max(1, Math.round(w / 4.4)), bw = w / bays, door = r() * bays | 0;
  for (let i = 0; i <= bays; i++) { const px = -w / 2 + i * bw; K.box('plaster', .5, 4, .26, clamp(px, -w / 2 + .25, w / 2 - .25), 2, .13, trim); }
  for (let i = 0; i < bays; i++) {
    const cx = -w / 2 + (i + .5) * bw, sw = bw - .5, k = r();
    if (i === door) {
      K.box('wood', sw, 3.4, .04, cx, 1.9, .01, 0x2a2420); K.box('wood', 1.1, 2.3, .1, cx, 1.2, .05, st.door); K.box('glass', .7, 1, .04, cx, 1.65, .1, 0x0c1114);
      K.box('chrome', .04, .26, .06, cx + .42, 1.15, .13, 0xb8a070); K.box('metal', 1.5, .1, 1, cx, 2.75, .5, 0x4a4a48); K.box('plaster', 1.6, .15, .5, cx, .02, .3, 0x8a857c);
    } else if (k < .38) {
      K.box('shutter', sw, 3.1, .08, cx, 1.75, .02, st.shut); K.box('metal', sw + .1, .35, .3, cx, 3.45, .1, 0x5a5a58);
      if (r() < .55) plane(pick(grafMats), Math.min(sw * .95, 3.2), .9, M, cx, 1.6, .075);
    } else {
      K.box('glass', sw, 2.75, .03, cx, 1.95, .02, 0x10181b); K.box('metal', sw, .1, .1, cx, .55, .07, 0x33363a); K.box('metal', sw, .08, .1, cx, 3.35, .07, 0x33363a);
      for (const q of [-.5, 0, .5]) K.box('metal', .07, 2.8, .1, cx + q * (sw - .07), 1.95, .07, 0x33363a);
      if (k > .72) for (let j = 0; j < 5; j++) K.box('wood', sw * (.85 + r() * .2), .2, .035, cx + (r() - .5) * .2, .95 + j * .48 + r() * .1, .14 + j * .003, 0xffffff, [0, 0, (r() - .5) * .22]);
      if (r() < .45) { const c = pick([0x7a1f1c, 0x24503f, 0x2a3f5e, 0x8a7a55]); for (let j = 0; j < 8; j++) K.box('cloth2' in MAT ? 'cloth2' : 'matte', sw / 8, .03, 1.25, cx - sw / 2 + (j + .5) * sw / 8, 3.15, .62, j % 2 ? c : 0xb9b0a0, [.42, 0, 0]); }
    }
  }
  if (r() < .85) { const s = plane(signMats[r() * signMats.length | 0], Math.min(w * .62, 5.2), .75, M, 0, 3.86, .32); K.box('metal', Math.min(w * .62, 5.2) + .1, .85, .08, 0, 3.86, .27, 0x2a2a2a); s.userData.sign = 1; }
  // Pisos superiores
  const n = Math.max(2, Math.round(w / 2.5)), ww = 1.15, wh = st.tall ? 2 : 1.6;
  for (let f = 0; f < floors; f++) {
    const y = 4.2 + f * 3.3 + 1.75;
    if (st.band) K.box('plaster', w, .14, .12, 0, 4.2 + f * 3.3 + .1, .06, trim);
    for (let i = 0; i < n; i++) {
      const cx = -w / 2 + (i + .5) * w / n, on = r() < lit, brk = r() < .13;
      if (on) K.add('room', new THREE.PlaneGeometry(ww, wh), { p: [cx, y, .015], c: pick([0xffb566, 0xffc98a, 0xe8a45c, 0xbfd0ff]) });
      else K.box('glass', ww, wh, .02, cx, y, .005, brk ? 0x020202 : 0x141c20);
      for (const s of [-1, 1]) K.box('plaster', .1, wh + .2, .14, cx + s * (ww / 2 + .04), y, .07, trim);
      K.box('plaster', ww + .4, .2, .18, cx, y + wh / 2 + .12, .09, trim); K.box('plaster', ww + .36, .12, .3, cx, y - wh / 2 - .08, .13, trim);
      K.box('wood', .05, wh, .05, cx, y, .03, 0x9a9488); K.box('wood', ww, .06, .06, cx, y + .05, .03, 0x9a9488);
      if (r() < .09) { K.box('metal', .75, .5, .55, cx, y - wh / 2 + .3, .3, 0xaaa89e); K.box('matte', .6, .36, .01, cx, y - wh / 2 + .3, .58, 0x1a1a1a); }
      else if (brk && r() < .5) for (let j = 0; j < 3; j++) K.box('wood', ww + .3, .18, .03, cx, y - .5 + j * .5, .16, 0xffffff, [0, 0, (r() - .5) * .4]);
    }
  }
  K.box('plaster', w + .2, .35, .5, 0, H, .25, trim); K.box('plaster', w + .3, .14, .7, 0, H + .22, .35, trim);
  for (let i = 0; i < w / .7; i++) K.box('plaster', .16, .25, .3, -w / 2 + .35 + i * .7, H - .28, .15, trim);
  // Escalera de incendios
  if (st.esc && w > 8) {
    const ex = w * .22, c = 0x2c2523;
    for (let f = 0; f < floors; f++) {
      const y = 4.2 + f * 3.3 + .75; K.box('metal', 3, .05, 1.1, ex, y, .62, c);
      for (const q of [.55, 1]) { K.box('metal', 3, .035, .035, ex, y + q, 1.16, c); for (const s of [-1.5, 1.5]) K.box('metal', .035, .035, 1.1, ex + s, y + q, .62, c); }
      for (let j = 0; j <= 10; j++) K.box('metal', .02, 1, .02, ex - 1.5 + j * .3, y + .5, 1.16, c);
      if (f < floors - 1) for (const s of [0, .55]) K.rod('metal', [ex - 1.2, y, .45 + s], [ex + 1.1, y + 3.3, .45 + s], .03, c, 5);
      if (f < floors - 1) for (let j = 1; j < 11; j++) K.box('metal', .2, .02, .55, ex - 1.2 + j * .21, y + j * .3, .72, c);
    }
  }
  // Caño de desagüe
  K.rod('metal', [-w / 2 + .3, .1, .16], [-w / 2 + .3, H, .16], .06, 0x55524c, 6);
}
function building(K, B, x, z, sx, sz, floors, st) {
  const H = 4.4 + floors * 3.3; B.M.identity();
  B.box(st.wall, sx, H, sz, x, H / 2 + .15, z, st.c); B.box('matte', sx - .5, .6, sz - .5, x, H + .2, z, 0x3a3835);
  addObs(x, z, sx / 2, sz / 2, 0, H + 1);
}

// Autos
const taper = v => { if (v.y > .93) v.x *= 1 - .24 * (v.y - .93) / .5; };
function car(K, x, z, ry, type, r, tilt = 0) {
  K.M.makeRotationFromEuler(new THREE.Euler(0, ry, tilt)).setPosition(x, groundY(x, z) + Math.abs(tilt) * .8, z);
  const burnt = type === 'burnt', van = type === 'van', cop = type === 'cop', mat = burnt ? 'metal' : 'paint';
  const c = burnt ? 0x3a2a22 : van ? 0xe8e6de : cop ? 0x16191d : pick([0x8a2622, 0x2c4a63, 0x9a9c98, 0x32383a, 0xb7a88a, 0x3f5244, 0xc9c6bd]);
  const L = van ? 2.6 : 2.2, W = van ? 1.95 : 1.8, wx = van ? 1.7 : 1.36, sh = new THREE.Shape();
  sh.moveTo(-L, .34); sh.lineTo(-wx - .4, .28); sh.absarc(-wx, .34, .39, PI, 0, true); sh.lineTo(wx - .39, .26); sh.absarc(wx, .34, .39, PI, 0, true); sh.lineTo(L - .03, .32);
  if (van) { sh.lineTo(L, .75); sh.quadraticCurveTo(L - .05, 1.12, L - .55, 1.2); sh.lineTo(1.35, 2.05); sh.quadraticCurveTo(1.2, 2.25, .9, 2.27); sh.lineTo(-L + .1, 2.27); sh.lineTo(-L, 2.1); }
  else { sh.quadraticCurveTo(L + .05, .55, L - .08, .74); sh.quadraticCurveTo(L - .3, .86, 1, .95); sh.lineTo(-1.62, .98); sh.quadraticCurveTo(-L + .05, .97, -L, .86); }
  sh.closePath();
  const dent = v => { const n = Math.sin(v.x * 5 + x) * Math.sin(v.z * 3 + z) * .025; v.x += n * Math.sign(v.x) * -1; v.y += n * .5; };
  K.ext(mat, sh, W, c, { bevel: .07, seg: 3, fn: v => { if (van && v.y > 1.2) v.x *= 1 - .1 * (v.y - 1.2); dent(v); } });
  if (van) {
    K.box('glass', W * .8, .72, .03, 0, 1.63, -1.78, 0x0b1013, [-.755, 0, 0]);
    for (const s of [-1, 1]) { K.box('glass', .02, .55, .8, s * .985, 1.55, -.95, 0x0b1013); K.box('matte', .012, .22, 4.2, s * 1.05, 1.05, .3, 0xa3231d); K.box('matte', .012, .5, .16, s * .99, 1.65, .9, 0xa3231d); K.box('matte', .012, .16, .5, s * .99, 1.65, .9, 0xa3231d); }
    K.box('chrome', 1.3, .12, .3, 0, 2.36, -.7, 0x888888);
  } else {
    const gl = burnt ? 0x050505 : 0x0b1114;
    if (!burnt) K.ext('glass', [[1, .93], [.28, 1.39], [-.95, 1.41], [-1.6, .95]], 1.56, gl, { bevel: .01, fn: taper });
    for (const s of [-1, 1]) K.ext(mat, [[1.1, .92], [.3, 1.43], [-.98, 1.45], [-1.72, .95]], .05, c, { x: 0, bevel: .008, holes: [[[.85, .97], [-.16, .97], [-.16, 1.36], [.26, 1.35]], [[-.26, .97], [-1.4, .98], [-.92, 1.37], [-.26, 1.36]]], fn: v => { v.x += s * .79; taper(v); } });
    K.ext(mat, [[.34, 1.4], [.1, 1.455], [-.75, 1.47], [-1, 1.42]], 1.24, c, { bevel: .02 });
    if (cop) { K.box('matte', .012, .42, 1.25, .915, .62, .1, 0xe6e4dc); K.box('matte', .012, .42, 1.25, -.915, .62, .1, 0xe6e4dc); K.box('chrome', 1.05, .05, .26, 0, 1.5, .25, 0x444444); K.box('glow', .42, .1, .22, -.29, 1.56, .25, 0x3a0605); K.box('glow', .42, .1, .22, .29, 1.56, .25, 0x050a3a); }
  }
  for (const s of [-1, 1]) for (const f of [-1, 1]) {
    const flat = r() < .3 ? .06 : 0; K.cyl('rubber', .33 - flat * .4, .33 - flat * .4, .22, s * (W / 2 - .1), .33 - flat, f * wx, 0x121212, [0, 0, PI / 2], 18);
    if (!burnt) { K.cyl('chrome', .2, .2, .02, s * (W / 2 + .015), .33 - flat, f * wx, 0x777777, [0, 0, PI / 2], 14); for (let j = 0; j < 5; j++) K.box('matte', .02, .1, .05, s * (W / 2 + .025), .33 - flat + Math.cos(j * 1.257) * .12, f * wx + Math.sin(j * 1.257) * .12, 0x080808, [j * 1.257, 0, 0]); }
  }
  K.box('matte', W * .55, .16, .05, 0, .56, -L - .03, 0x0a0a0a); K.box('matte', W + .06, .16, .12, 0, .36, -L - .02, 0x1b1b1b); K.box('matte', W + .06, .16, .12, 0, .38, L + .03, 0x1b1b1b);
  if (!burnt) for (const s of [-1, 1]) {
    K.box('glass', .36, .15, .05, s * (W / 2 - .27), .66, -L + .0, 0xbfc4c0); K.box('glass', .32, .15, .05, s * (W / 2 - .24), .75, L + .02, 0x5c0a08);
    K.box(mat, .16, .11, .1, s * (W / 2 + .1), van ? 1.35 : 1.02, van ? -1.25 : -.72, c); if (!van) for (const q of [-.35, .55]) K.box('chrome', .02, .03, .14, s * (W / 2 + .015), .8, q, 0x777777);
  }
  K.box('matte', .46, .12, .02, 0, .45, L + .1, 0xd8d6cc);
  addObs(x, z, W / 2 + .08, L + .12, ry, van ? 2.3 : 1.2);
  if (cop) world.flashers.push(new V3(x, 1.75, z));
  if (burnt) world.fires.push({ x, y: .9, z, s: 1 });
}

function lampPost(K, x, z, dir, on) {
  K.M.makeRotationY(dir).setPosition(x, .15, z); const c = 0x2f3432;
  K.cyl('metal', .1, .16, .7, 0, .35, 0, c); K.cyl('metal', .055, .08, 6, 0, 3.6, 0, c, [0, 0, 0], 10);
  K.rod('metal', [0, 6.5, 0], [0, 7, .5], .045, c); K.rod('metal', [0, 7, .5], [0, 7.1, 1.7], .04, c); K.box('metal', .26, .12, .7, 0, 7.1, 1.95, c); K.box('glow', .19, .03, .5, 0, 7.03, 1.95, on ? 0xffe2b0 : 0x181715);
  addObs(x, z, .12, .12, 0, 7);
  if (on) { const p = new V3(0, 6.85, 1.95).applyMatrix4(K.M); world.lamps.push({ x: p.x, y: p.y, z: p.z, c: 0xffbb70, i: 95, f: Math.random() < .3 ? 1 : 0, cone: 1 }); }
}
function tree(K, x, z, r) {
  K.M.identity(); const c = 0x4a3d32;
  const go = (a, dir, len, rad, d) => { const b = a.clone().addScaledVector(dir, len); K.rod('wood', a.toArray(), b.toArray(), rad, c, d > 2 ? 7 : 4, rad * .68); if (!d) return; const n = d > 2 ? 3 : 2; for (let i = 0; i < n; i++) go(b, dir.clone().add(new V3(r() - .5, r() * .35, r() - .5).multiplyScalar(1.5)).normalize(), len * (.62 + r() * .2), rad * .62, d - 1); };
  go(new V3(x, .1, z), new V3((r() - .5) * .15, 1, (r() - .5) * .15).normalize(), 2.3, .15, 4);
  K.box('metal', 1.3, .04, 1.3, x, .16, z, 0x35322e); addObs(x, z, .16, .16, 0, 5);
}
function jersey(K, x, z, ry) { K.M.makeRotationY(ry + PI / 2).setPosition(x, groundY(x, z), z); const g = new THREE.Shape([[-.3, 0], [.3, 0], [.3, .1], [.13, .35], [.09, .85], [-.09, .85], [-.13, .35], [-.3, .1]].map(p => new THREE.Vector2(...p))); K.ext('plaster', g, 2.4, 0xb8b2a6, { bevel: .015 }); addObs(x, z, 1.2, .3, ry, .85); }
function dumpster(K, x, z, ry) { K.M.makeRotationY(ry).setPosition(x, groundY(x, z), z); const c = 0x2f4f3f; K.box('metal', 1.9, 1, 1.05, 0, .65, 0, c); for (let i = 0; i < 5; i++) K.box('metal', .06, .95, 1.12, -.85 + i * .425, .65, 0, c); K.box('rubber', .95, .06, 1.15, -.48, 1.2, 0, 0x151515, [.1, 0, 0]); K.box('rubber', .95, .06, 1.15, .48, 1.42, -.32, 0x151515, [.95, 0, 0]); for (const s of [-.8, .8]) K.cyl('rubber', .09, .09, .08, s, .1, .4, 0x111111, [0, 0, PI / 2]); addObs(x, z, .97, .56, ry, 1.25); }
function trash(K, x, z, r) { K.M.identity(); const n = 2 + r() * 4 | 0; for (let i = 0; i < n; i++) { const g = new THREE.IcosahedronGeometry(.3 + r() * .14, 3), P = g.attributes.position; for (let j = 0; j < P.count; j++) { _v.fromBufferAttribute(P, j); const q = 1 + (Math.sin(_v.x * 17 + i) * Math.sin(_v.y * 19) * Math.sin(_v.z * 15 + i)) * .16; P.setXYZ(j, _v.x * q, _v.y * q * .78, _v.z * q); } g.computeVertexNormals(); K.add('glass', g, { p: [x + (r() - .5) * .9, groundY(x, z) + .22 + (i > 2 ? .35 : 0), z + (r() - .5) * .9], c: 0x0d0e0f }); } }
function hydrant(K, x, z) { K.M.identity(); K.cyl('paint', .1, .12, .55, x, .42, z, 0x9c1f18); K.add('paint', new THREE.SphereGeometry(.11, 12, 8), { p: [x, .7, z], c: 0x9c1f18 }); K.cyl('paint', .05, .05, .34, x, .52, z, 0x9c1f18, [0, 0, PI / 2]); K.cyl('paint', .14, .14, .05, x, .18, z, 0x9c1f18); addObs(x, z, .12, .12, 0, .8); }
function bench(K, x, z, ry) { K.M.makeRotationY(ry).setPosition(x, .15, z); for (let i = 0; i < 4; i++) K.box('wood', 1.7, .04, .1, 0, .45, -.18 + i * .12, 0xffffff); for (let i = 0; i < 3; i++) K.box('wood', 1.7, .1, .035, 0, .62 + i * .13, -.27 - i * .03, 0xffffff); for (const s of [-.7, .7]) { K.box('metal', .05, .45, .42, s, .22, 0, 0x222222); K.box('metal', .05, .5, .05, s, .7, -.28, 0x222222, [-.2, 0, 0]); } addObs(x, z, .87, .32, ry, .9); }
function sandbags(K, x, z, ry, n) { K.M.makeRotationY(ry).setPosition(x, groundY(x, z), z); for (let row = 0; row < 4; row++) for (let i = 0; i < n - (row % 2); i++) K.add('cloth2', new THREE.SphereGeometry(.3, 10, 8), { p: [(i - (n - 1 - row % 2) / 2) * .5, .1 + row * .19, (Math.random() - .5) * .05], s: [.98, .42, .62], c: 0x8f8263, r: [0, (Math.random() - .5) * .2, 0] }); addObs(x, z, n * .26, .24, ry, .85); }

function makeBarrel(x, z) {
  const K = new Kit(); K.cyl('paint', .29, .29, .86, 0, .44, 0, 0xa32018, [0, 0, 0], 20); for (const y of [.02, .3, .58, .87]) K.cyl('metal', .305, .305, .03, 0, y, 0, 0x7a1a14, [0, 0, 0], 20); K.cyl('matte', .292, .292, .17, 0, .44, 0, 0xd9c9a0, [0, 0, 0], 20);
  const m = K.build(null, { cast: true }); m.position.set(x, groundY(x, z), z); world.group.add(m); const o = { x, z, hx: .3, hz: .3, c: 1, s: 0, h: .9, r: .42 }; world.obs.push(o); const b = { x, z, hp: 40, m, o }; o.barrel = b; world.barrels.push(b);
}

// ---------- Cielo ----------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sun: { value: new THREE.Color() }, dir: { value: new V3(0, 1, 0) }, stars: { value: 0 }, cloud: { value: .5 }, moon: { value: 0 }, t: { value: 0 } },
  vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 top,hor,sun,dir;uniform float stars,cloud,moon,t;${GLSL_NOISE}
  void main(){vec3 n=normalize(d);float h=max(n.y,0.);vec3 c=mix(hor,top,pow(h,.45));float s=max(dot(n,dir),0.);
  c+=sun*(pow(s,6.)*.25+pow(s,60.)*.6);
  vec2 q=n.xz/(h+.12);float k=f3(vec3(q*1.3+t*.01,t*.01));k=k*.65+f3(vec3(q*3.7,4.))*.35;float cl=smoothstep(.62-cloud*.35,.85-cloud*.2,k)*smoothstep(.0,.18,h);
  vec3 sg=n*150.,sc=floor(sg);float sr=h31(sc);vec3 so=fract(sg)-.5-(vec3(h31(sc+1.),h31(sc+2.),h31(sc+3.))-.5)*.5;float st=step(.985,sr)*smoothstep(.16,.0,length(so))*stars*(1.-cl)*smoothstep(.05,.3,h);c+=st*(.3+.9*h31(sc+5.));
  c=mix(c,mix(hor*.75,top*1.4,.4)+sun*pow(s,3.)*.5,cl*.75);
  float m=smoothstep(.9988,.9991,s)*moon;c=mix(c,vec3(1.5,1.5,1.35)*(.7+.4*f3(n*60.)),m*(1.-cl*.8));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), skyMat); sky.frustumCulled = false; sky.renderOrder = -5;

let coneMat;
function buildWorld(scene, L) {
  if (world.group) { scene.remove(world.group); world.group.traverse(o => o.geometry && o.geometry.dispose()); }
  MAT.cloth2 ||= (() => { const m = MAT.cloth.clone(); for (const k of ['map', 'normalMap', 'roughnessMap']) { m[k] = MAT.cloth[k].clone(); m[k].repeat.set(3, 3); m[k].needsUpdate = true; } return m; })();
  if (!signMats) buildSignMats();
  const G = world.group = new THREE.Group(); scene.add(G);
  for (const k of ['obs', 'lamps', 'fires', 'barrels', 'spawns', 'flashers']) world[k] = [];
  const r = rngOf(L.seed), K = new Kit(), B = new Kit(), A = new Kit();
  // Suelo
  const g = new THREE.PlaneGeometry(240, 240); g.rotateX(-PI / 2); { const U = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, P.getX(i), P.getZ(i)); }
  A.add('asphalt', g);
  for (const s of [-1, 1]) for (const q of [-1, 1]) {
    A.box('walk', 18, .15, 95 - CROAD, s * (ROAD + 9), .075, q * (CROAD + 95) / 2); A.box('walk', 62, .15, 14, s * (ROAD + 18 + 31), .075, q * (CROAD + 7));
    A.box('plaster', .22, .17, 95 - CROAD, s * (ROAD + .1), .085, q * (CROAD + 95) / 2, 0x9a958a); A.box('plaster', 80, .17, .22, s * (ROAD + 40), .085, q * (CROAD + .1), 0x9a958a);
  }
  // Marcas viales
  const mark = (w, d, x, z, c = 0xd8d4c8) => { const p = new THREE.PlaneGeometry(w, d); p.rotateX(-PI / 2); const U = p.attributes.uv, P = p.attributes.position; for (let i = 0; i < 4; i++) U.setXY(i, P.getX(i) + x, P.getZ(i) + z); A.add('mark', p, { p: [x, .012, z], c }); };
  for (const q of [-1, 1]) { for (const o of [-.12, .12]) { mark(.12, 80, o, q * 51, 0xc79a2e); mark(70, .12, q * 47, o, 0xc79a2e); } for (let z = 13; z < 90; z += 5) for (const s of [-1, 1]) mark(.13, 2.4, s * 3.6, q * z); for (let i = 0; i < 11; i++) mark(.6, 2.6, -6.2 + i * 1.24, q * 7.6); for (let i = 0; i < 9; i++) mark(2.6, .6, q * 9.1, -4.8 + i * 1.2); mark(6.4, .4, q * 3.4, q * 10); }
  for (let i = 0; i < 7; i++) { const x = (r() - .5) * 11, z = (r() - .5) * 110; A.M.identity(); A.cyl('metal', .42, .42, .03, x, .005, z, 0x4a4744, [0, 0, 0], 20); }
  // Edificios
  const style = () => { const b = r() < .58; return { wall: b ? 'brick' : 'plaster', c: b ? pick2(r, [0xffffff, 0xd8c0b0, 0xb8a8a0, 0xe0b8a0]) : pick2(r, [0xb8a88c, 0x8f979a, 0xa88a72, 0xc2bcae, 0x7d8a80]), trim: pick2(r, [0xa89c88, 0x8a8378, 0xc4b9a2, 0x6d6660]), door: pick2(r, [0x6a3528, 0x33503f, 0x2e4256]), shut: pick2(r, [0xffffff, 0xa8b8b0, 0xc0a890]), esc: b && r() < .75, tall: r() < .5, band: r() < .5 }; };
  function pick2(r, a) { return a[r() * a.length | 0]; }
  for (const s of [-1, 1]) for (const q of [-1, 1]) {
    let st = style(), f = 3 + r() * 4 | 0; const ry = -s * PI / 2, rc = q > 0 ? PI : 0;
    building(K, B, s * (HW + 7), q * (CROSS + 7), 14, 14, f, st); facade(K, s * HW, q * (CROSS + 7), ry, 14, f, st, r, L.lit); facade(K, s * (HW + 7), q * CROSS, rc, 14, f, st, r, L.lit);
    let z = 26.4; while (z < 92) { const w = 9 + r() * 6; st = style(); f = 2 + r() * 5 | 0; building(K, B, s * (HW + 7), q * (z + w / 2), 14, w, f, st); facade(K, s * HW, q * (z + w / 2), ry, w, f, st, r, L.lit); z += w; }
    let x = 25; while (x < 72) { const w = 9 + r() * 6; st = style(); f = 2 + r() * 5 | 0; building(K, B, s * (x + w / 2), q * (CROSS + 6), w, 12, f, st); facade(K, s * (x + w / 2), q * CROSS, rc, w, f, st, r, L.lit); x += w; }
    // Callejón
    B.M.identity(); B.box('brick', .4, 9, 3.6, s * 25.2, 4.6, q * 24.7, 0xa09088); addObs(s * 25.2, q * 24.7, .3, 1.8, 0, 9);
    dumpster(K, s * 21, q * 23.75, 0); trash(K, s * 18.5, q * 25.7, r); world.spawns.push([s * 23, q * 25.2]);
    K.M.identity(); K.box('metal', .3, .2, .3, s * 13, 4.2, q * 23.2, 0x333333); K.box('glow', .2, .08, .2, s * 13, 4.06, q * 23.25, 0xffd9a0); world.lamps.push({ x: s * 13, y: 3.9, z: q * 23.9, c: 0xffa860, i: 14, f: 1 });
    // Mobiliario urbano
    for (const lz of [14, 32, 50]) lampPost(K, s * 7.6, q * lz + s * 2, ry, L.lamps && r() < L.lamps);
    for (const tz of [20.5, 39, 56]) if (r() < .7) tree(K, s * 7.9, q * tz, r);
    if (r() < .8) hydrant(K, s * 7.6, q * 11.5); if (r() < .8) bench(K, s * 8.3, q * (28 + r() * 2), ry); if (r() < .7) dumpster(K, s * 9.9, q * (43 + r() * 4), PI / 2); trash(K, s * 10, q * (34 + r() * 3), r); trash(K, s * 10, q * (52 + r() * 3), r);
    // Semáforo
    K.M.makeRotationY(q > 0 ? PI : 0).setPosition(s * 7.5, .15, q * 6); K.cyl('metal', .07, .1, 5.6, 0, 2.8, 0, 0x2f3432); const d = q > 0 ? s : -s; K.rod('metal', [0, 5.4, 0], [d * 3.6, 5.7, 0], .05, 0x2f3432); for (const e of [3.4, .0]) { K.box('metal', .34, .95, .28, d * e, 5.2 - (e ? 0 : 1.9), -.05, 0x1c1c1a); for (let j = 0; j < 3; j++) K.cyl(j === 1 && L.lamps ? 'glow' : 'matte', .1, .1, .04, d * e, 5.5 - j * .3 - (e ? 0 : 1.9), -.2, [0x2a0a08, 0xffa020, 0x08200e][j], [PI / 2, 0, 0]); } addObs(s * 7.5, q * 6, .12, .12, 0, 6);
  }
  // Cables
  K.M.identity(); for (let i = 0; i < 7; i++) { const z = -52 + i * 17 + r() * 4, y = 8 + r() * 2; let p = null; for (let j = 0; j <= 12; j++) { const t = j / 12, n = [lerp(-HW, HW, t), y - Math.sin(t * PI) * 1.1, z + t * 3]; if (p) K.rod('matte', p, n, .015, 0x0c0c0c, 4); p = n; } }
  // Barricadas en los extremos
  for (const q of [-1, 1]) {
    for (const x of [-8.6, -4.6, 1.2, 4.2, 8.8]) jersey(K, x, q * (ZEND - .5 + r()), (r() - .5) * .4); K.M.identity();
    K.add('fence', new THREE.PlaneGeometry(22, 3), { p: [0, 1.5, q * (ZEND + 2)], c: 0xffffff }); for (let x = -11; x <= 11; x += 2.2) K.cyl('metal', .04, .04, 3.2, x, 1.6, q * (ZEND + 2), 0x777777); for (const y of [3.15, 3.3]) K.rod('metal', [-11, y, q * (ZEND + 2)], [11, y, q * (ZEND + 2)], .012, 0x777777, 4);
    addObs(0, q * (ZEND + 2.3), 12, .3, 0, 3);
    for (const z of [-6.3, -2.6, 1.8, 6]) jersey(K, q * (XEND + r()), z, PI / 2 + (r() - .5) * .3); addObs(q * (XEND + 1.5), 0, .3, 10, 0, 3); K.M.identity(); K.add('fence', new THREE.PlaneGeometry(18, 3), { p: [q * (XEND + 1.5), 1.5, 0], r: [0, PI / 2, 0] });
    world.spawns.push([-7, q * 57], [0, q * 57.5], [7, q * 57], [q * 42, -5], [q * 42, 5], [q * 43, 0]);
  }
  // Autos abandonados
  const kinds = ['a', 'a', 'a', 'burnt', 'van', 'cop', 'a', 'burnt', 'a', 'a', 'cop', 'a'], spots = [];
  for (let i = 0; i < 12; i++) for (let t = 0; t < 20; t++) {
    const main = i < 9, s = r() < .5 ? -1 : 1, wild = r() < .4; let x, z, a;
    if (main) { x = wild ? (r() - .5) * 7 : s * 5.7; z = (r() < .5 ? -1 : 1) * (11 + r() * 42); a = (s > 0 ? 0 : PI) + (wild ? (r() - .5) * 2.6 : (r() - .5) * .1); }
    else { x = s * (15 + r() * 24); z = (r() < .5 ? -1 : 1) * (wild ? 2 : 4.3); a = PI / 2 + (wild ? (r() - .5) * 1.2 : 0); }
    if (spots.some(p => Math.hypot(p[0] - x, p[1] - z) < 6.6)) continue; spots.push([x, z]); car(K, x, z, a, kinds[i], r); break;
  }
  sandbags(K, 3.5, 5, .3, 6); sandbags(K, -4, -4.6, -.25, 6);
  // Tambores con fuego y barriles explosivos
  for (const [x, z] of [[-9.6, 12.5], [9.4, -30], [30, 7.4]]) { K.M.identity(); K.cyl('metal', .3, .3, .85, x, .58, z, 0x5a3a2a, [0, 0, 0], 18); addObs(x, z, .3, .3, 0, .9); world.fires.push({ x, y: 1.05, z, s: .55 }); }
  for (let i = 0; i < 9; i++) { let x, z, t = 0; do { x = (r() < .5 ? -1 : 1) * (1 + r() * 8.5); z = (r() - .5) * 104; } while (t++ < 20 && (Math.hypot(x, z) < 8 || Math.abs(z) < 6 || Math.abs(Math.abs(x) - 7) < .7 || hitCircle(x, z, .6))); makeBarrel(x, z); }
  // Papeles y escombros
  K.M.identity(); for (let i = 0; i < 260; i++) { const x = (r() - .5) * 21, z = (r() - .5) * 118, y = groundY(x, z) + .012; if (r() < .6) { const p = new THREE.PlaneGeometry(.21, .29); p.rotateX(-PI / 2); K.add('matte', p, { p: [x, y + r() * .01, z], r: [(r() - .5) * .16, r() * 6, 0], c: pick2(r, [0xc9c4b4, 0xa8a290, 0x8f8a78]) }); } else K.add('plaster', new THREE.DodecahedronGeometry(.03 + r() * .09), { p: [x, y, z], r: [r() * 3, r() * 3, 0], c: 0x7d766c }); }
  for (let i = 0; i < 26; i++) { const x = (r() - .5) * 20, z = (r() - .5) * 112, s = .8 + r() * 2.4, p = new THREE.PlaneGeometry(s, s); p.rotateX(-PI / 2); K.add('splat', p, { p: [x, groundY(x, z) + .014, z], r: [0, r() * 6, 0], c: 0x2a0503 }); }
  // Horizonte
  for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283, d = 125 + r() * 60, h = 14 + r() * 42; A.M.identity(); A.box('sil', 10 + r() * 14, h, 12, Math.cos(a) * d, h / 2, Math.sin(a) * d, L.sil, [0, -a + PI / 2, 0]); }
  A.build(G, { cast: false }); B.build(G, { cast: true }); K.build(G, { cast: true, noCast: ['plaster', 'glow', 'room', 'glass', 'splat', 'brick', 'shutter', 'fence'] });
  // Conos de luz
  coneMat ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, uniforms: { k: { value: 1 } }, vertexShader: 'varying float y;varying vec3 n,v;void main(){y=uv.y;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float y;varying vec3 n,v;uniform float k;void main(){float e=pow(abs(dot(n,v)),2.);gl_FragColor=vec4(vec3(1.,.68,.36)*e*y*y*.16*k,1.);}' });
  const cg = new THREE.CylinderGeometry(.18, 3, 6.8, 24, 1, true);
  for (const l of world.lamps) if (l.cone) { const m = new THREE.Mesh(cg, coneMat); m.position.set(l.x, 3.5, l.z); G.add(m); l.mesh = m; }
  coneMat.uniforms.k.value = L.cone ?? 1;
  G.traverse(o => { if (o.isMesh && !o.parent.userData.dyn) { o.updateMatrixWorld(); } });
  buildGrid();
}

// ---------- Colisiones, rayos y navegación ----------
function hitCircle(x, z, rad) { for (const o of world.obs) { const dx = x - o.x, dz = z - o.z; if (Math.abs(dx) > o.r + rad || Math.abs(dz) > o.r + rad) continue; const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c, ex = Math.max(Math.abs(lx) - o.hx, 0), ez = Math.max(Math.abs(lz) - o.hz, 0); if (ex * ex + ez * ez < rad * rad) return o; } return null; }
function pushOut(p, rad) {
  for (const o of world.obs) {
    const dx = p.x - o.x, dz = p.z - o.z; if (Math.abs(dx) > o.r + rad || Math.abs(dz) > o.r + rad) continue;
    let lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c; const ax = Math.abs(lx), az = Math.abs(lz), sx = lx < 0 ? -1 : 1, sz = lz < 0 ? -1 : 1;
    if (ax >= o.hx + rad || az >= o.hz + rad) continue;
    if (ax <= o.hx || az <= o.hz) { if (o.hx + rad - ax < o.hz + rad - az) lx = sx * (o.hx + rad); else lz = sz * (o.hz + rad); }
    else { const ex = ax - o.hx, ez = az - o.hz, d = Math.hypot(ex, ez); if (d >= rad || d < 1e-5) continue; lx = sx * (o.hx + ex / d * rad); lz = sz * (o.hz + ez / d * rad); }
    p.x = o.x + lx * o.c + lz * o.s; p.z = o.z - lx * o.s + lz * o.c;
  }
  p.x = clamp(p.x, -XEND, XEND); p.z = clamp(p.z, -ZEND, ZEND);
}
// Devuelve distancia, normal y obstáculo del primer impacto con el escenario
function rayWorld(o, d, max) {
  let best = max, n = null, hit = null;
  if (d.y < 0) { let t = -o.y / d.y; const x = o.x + d.x * t, z = o.z + d.z * t; if (groundY(x, z)) t = (.15 - o.y) / d.y; if (t < best) { best = t; n = new V3(0, 1, 0); } }
  for (const b of world.obs) {
    const rx = b.x - o.x, rz = b.z - o.z, along = rx * d.x + rz * d.z; if (along < -b.r || along - b.r > best) continue;
    const ox = -(rx * b.c - rz * b.s), oz = -(rx * b.s + rz * b.c), dx = d.x * b.c - d.z * b.s, dz = d.x * b.s + d.z * b.c;
    let t0 = 0, t1 = best, ax = -1, sg = 0;
    const slab = (p, v, lo, hi, a) => { if (Math.abs(v) < 1e-7) { if (p < lo || p > hi) t1 = -1; return; } let a0 = (lo - p) / v, a1 = (hi - p) / v, s = -1; if (a0 > a1) { [a0, a1] = [a1, a0]; s = 1; } if (a0 > t0) { t0 = a0; ax = a; sg = s; } if (a1 < t1) t1 = a1; };
    slab(ox, dx, -b.hx, b.hx, 0); slab(oz, dz, -b.hz, b.hz, 2); slab(o.y, d.y, 0, b.h + .15, 1);
    if (t0 <= t1 && ax >= 0 && t0 < best) { best = t0; hit = b; n = ax === 1 ? new V3(0, sg, 0) : ax === 0 ? new V3(sg * b.c, 0, -sg * b.s) : new V3(sg * b.s, 0, sg * b.c); }
  }
  return { t: best, n, hit };
}
const GW = 92, GH = 124, grid = new Uint8Array(GW * GH), flow = new Int16Array(GW * GH), queue = new Int32Array(GW * GH);
const cell = (x, z) => clamp(Math.floor(z + 62), 0, GH - 1) * GW + clamp(Math.floor(x + 46), 0, GW - 1);
function walkable(x, z) { const a = Math.abs(x), b = Math.abs(z); return (a < HW && b < ZEND + 1) || (b < CROSS && a < XEND + .5) || (a < 25 && b > 23 && b < 26.4); }
function buildGrid() { for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = i - 45.5, z = j - 61.5; grid[j * GW + i] = !walkable(x, z) || hitCircle(x, z, .4) ? 1 : 0; } }
const NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function updateFlow(px, pz) {
  flow.fill(-1); let h = 0, t = 0, s = cell(px, pz);
  if (grid[s]) { let bd = 99; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const c = cell(px + i, pz + j); if (!grid[c] && Math.hypot(i, j) < bd) { bd = Math.hypot(i, j); s = c; } } }
  flow[s] = 0; queue[t++] = s;
  while (h < t) { const c = queue[h++], x = c % GW, y = c / GW | 0; for (let k = 0; k < 8; k++) { const i = x + NB[k][0], j = y + NB[k][1]; if (i < 0 || j < 0 || i >= GW || j >= GH) continue; const m = j * GW + i; if (flow[m] >= 0 || grid[m]) continue; if (k > 3 && (grid[y * GW + i] || grid[j * GW + x])) continue; flow[m] = flow[c] + 1; queue[t++] = m; } }
}
function flowDir(x, z, out) {
  const c = cell(x, z), cx = c % GW, cy = c / GW | 0; let bv = flow[c] < 0 ? 1e4 : flow[c], bi = cx, bj = cy, bd = 1e9;
  for (const [a, b] of NB) { const i = cx + a, j = cy + b; if (i < 0 || j < 0 || i >= GW || j >= GH) continue; const v = flow[j * GW + i]; if (v < 0) continue; if (a && b && (grid[cy * GW + i] || grid[j * GW + cx])) continue; const d = Math.hypot(i - 45.5 - player.pos.x, j - 61.5 - player.pos.z); if (v < bv || (v === bv && d < bd)) { bv = v; bi = i; bj = j; bd = d; } }
  out.set(bi - 45.5 - x, 0, bj - 61.5 - z).normalize(); return out;
}
function losClear(x0, z0, x1, z1) { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d * 2); for (let i = 1; i < n; i++) if (grid[cell(lerp(x0, x1, i / n), lerp(z0, z1, i / n))]) return false; return true; }
