// ---------- Niveles ----------
// sky: [cenit, horizonte, sol], dir: dirección del sol/luna, sun: [color, intensidad], hemi: [cielo, suelo, intensidad]
const LEVELS = [
  { name: 'Último atardecer', desc: 'La evacuación terminó hace dos horas. Tú no llegaste.', seed: 11, sky: [0x24364f, 0xc97a4a, 0xff9a50], cloud: .75, dir: [-.32, .3, -.9], sun: [0xffa566, 3.4], hemi: [0xa8aebc, 0x7a6250, 1.9], fog: [0x9c6448, .011], sil: 0x5c4038, lamps: .3, lit: .1, cone: .25, exp: 1, waves: ['8w', '11w', '13w 2r'] },
  { name: 'Toque de queda', desc: 'Cae la noche y algunos todavía corren.', seed: 23, sky: [0x0a1526, 0x2c4460, 0x8fb0d0], cloud: .5, stars: 1, moon: 1, dir: [.45, .55, -.6], sun: [0x9ab8e0, 1.1], hemi: [0x4a648c, 0x26221f, .85], fog: [0x1c2c40, .017], sil: 0x101a28, lamps: .85, lit: .16, exp: 1.5, waves: ['10w 2r', '12w 4r', '13w 7r'] },
  { name: 'Tormenta', desc: 'La lluvia tapa los pasos. No te acerques a los hinchados.', seed: 37, sky: [0x0b0f16, 0x26303a, 0x4a5a6a], cloud: 1, dir: [.3, .8, .4], sun: [0x8aa0b8, .75], hemi: [0x465666, 0x1e1e20, .85], fog: [0x18202a, .024], sil: 0x10161d, lamps: .9, lit: .1, wet: 1, rain: 1, exp: 1.55, waves: ['12w 3r', '12w 4r 2b', '12w 8r 3b'] },
  { name: 'El Carnicero', desc: 'Algo enorme arrastra los autos en la avenida.', seed: 41, sky: [0x1a1420, 0x6a3c34, 0xb04a30], cloud: .9, dir: [-.5, .5, .5], sun: [0xd07a60, 1.1], hemi: [0x8a7480, 0x4a3a34, 1.7], fog: [0x3c2624, .018], sil: 0x261616, lamps: .8, lit: .1, wet: .4, exp: 1.8, waves: ['12w 5r', '10w 6r 2b 1g', '8w 4r 1B'] },
  { name: 'Niebla', desc: 'No se ve a quince metros. Escucha, y mira el suelo.', seed: 53, sky: [0x7d878c, 0x99a09f, 0xc0c4c0], cloud: 1, dir: [.2, .9, .3], sun: [0xc8d0d0, 1], hemi: [0xaab4b8, 0x6a6660, 1.7], fog: [0x8f9797, .055], sil: 0x8f9797, lamps: .4, lit: .04, cone: .5, wet: .3, exp: .82, waves: ['10w 6c', '10w 6c 5r', '14w 6c 8r 2g'] },
  { name: 'Apagón', desc: 'Se cortó la luz en toda la ciudad. Solo te queda la linterna.', seed: 67, sky: [0x020306, 0x070b12, 0x202a38], cloud: .8, stars: .5, dir: [.3, .8, .4], sun: [0x5a7098, .22], hemi: [0x3a5070, 0x1e1c1a, .75], fog: [0x05080d, .03], sil: 0x030508, lamps: 0, lit: 0, wet: .5, exp: 1.7, torch: 1, waves: ['12w 5r', '12w 8r 4c 2b', '12w 12r 3b 2g'] },
  { name: 'Ciudad en llamas', desc: 'El fuego los empuja a todos hacia ti.', seed: 79, sky: [0x2c1a18, 0xc06a38, 0xff8a3a], cloud: 1, dir: [.7, .22, .6], sun: [0xffa268, 3], hemi: [0xb89484, 0x6a4a3a, 2.1], fog: [0x8a4a28, .016], sil: 0x4a2818, lamps: .15, lit: .2, fire: 1, ash: 1, exp: 1.15, waves: ['12w 10r 2b', '10w 12r 4b 2g', '12w 14r 4b 3g'] },
  { name: 'Amanecer', desc: 'El helicóptero llega con la primera luz. Aguanta.', seed: 97, sky: [0x3a5272, 0xd8a08c, 0xffc890], cloud: .6, dir: [.35, .2, -.9], sun: [0xffc49a, 2.9], hemi: [0x98a8c0, 0x5c4c44, 1.1], fog: [0xa88478, .013], sil: 0x6c5a5c, lamps: .4, lit: .06, cone: .3, wet: .5, exp: 1, waves: ['14w 12r 3b', '12w 14r 4b 3g 6c', '10w 12r 3b 2g 2B'] },
];
const CODE = { w: 'walker', r: 'runner', c: 'crawler', b: 'bloat', g: 'brute', B: 'boss' };
const $ = id => document.getElementById(id);

// ---------- Partida guardada y ajustes ----------
const KEY = 'ultima-calle-v1', SET = 'ultima-calle-ajustes-v1';
const fresh = () => ({ lvl: 0, max: 0, cash: 0, own: ['pistola'], up: {}, nades: 2, med: 1, armor: 0, best: 0, kills: 0 });
const load = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch { return d; } };
let save = load(KEY, fresh()), cfg = load(SET, { sens: 1, vol: .8, q: 'auto', autofire: COARSE });
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); localStorage.setItem(SET, JSON.stringify(cfg)); } catch { } };
const upL = (id, k) => save.up[id + k] || 0;
const stat = w => ({ dmg: w.dmg * (1 + .18 * upL(w.id, 'dmg')), mag: Math.round(w.mag * (1 + .25 * upL(w.id, 'mag'))), rel: w.reload * Math.pow(.84, upL(w.id, 'rel')) });

const player = { pos: new V3(0, 0, 0), vel: new V3(), yaw: 0, pitch: 0, hp: 100, armor: 0, y: 0, vy: 0, bob: 0, stepAt: 0, hurtT: 9, kickP: 0, kickY: 0, ads: 0, run: false, dead: false, stam: 1 };
const game = { state: 'load', scene: null, t: 0, wave: 0, queue: [], total: 0, killed: 0, spawnT: 0, breakT: 0, dmgMul: 1, hpMul: 1, L: LEVELS[0], endless: 0, score: 0, combo: 0, comboT: 0, earned: 0, heads: 0, shots: 0, hits: 0, shake: 0 };
const gun = { i: 0, ammo: {}, cd: 0, rel: 0, relT: 0, sw: 0, next: -1, kz: 0, kr: 0, bolt: 0, melee: 0, empty: 0, heat: 0 };
const W = () => WEAPONS[gun.i];

// ---------- Render ----------
let renderer, scene, camera, vcam, sun, hemi, torch, points = [], flashL, boomL, vHemi, vSun, vFlash, flashSpr, pm, envRT, lowQ = COARSE, pr = 1;
const post = {};
function initRender() {
  renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.autoClear = false;
  scene = game.scene = new THREE.Scene(); scene.add(sky); camera = new THREE.PerspectiveCamera(72, 1, .06, 600); camera.rotation.order = 'YXZ'; scene.add(camera); vcam = new THREE.PerspectiveCamera(55, 1, .01, 10);
  sun = new THREE.DirectionalLight(); sun.castShadow = true; const sc = sun.shadow.camera; sc.left = sc.bottom = -30; sc.right = sc.top = 30; sc.near = 1; sc.far = 130; sun.shadow.bias = -.0004; sun.shadow.normalBias = .04; scene.add(sun, sun.target); hemi = new THREE.HemisphereLight(); scene.add(hemi);
  torch = new THREE.SpotLight(0xfff0d8, 0, 45, .42, .55, 1.6); torch.shadow.mapSize.set(1024, 1024); torch.shadow.bias = -.002; torch.shadow.camera.near = .3; camera.add(torch, torch.target); torch.position.set(.18, -.12, 0); torch.target.position.set(0, -.02, -1);
  for (let i = 0; i < (COARSE ? 3 : 6); i++) { const p = new THREE.PointLight(0xffffff, 0, 24, 1.9); scene.add(p); points.push(p); }
  flashL = new THREE.PointLight(0xffb060, 0, 18, 1.8); boomL = new THREE.PointLight(0xff8a3a, 0, 40, 1.6); scene.add(flashL, boomL);
  vHemi = new THREE.HemisphereLight(); vSun = new THREE.DirectionalLight(); vFlash = new THREE.PointLight(0xffb060, 0, 3, 1.5); const vKey = new THREE.DirectionalLight(0xfff2e2, 1.1); vKey.position.set(-.5, 1.2, 1); vmScene.add(vHemi, vSun, vFlash, vKey);
  const ft = canvasTex(128, 128, x => { x.translate(64, 64); for (let i = 0; i < 9; i++) { x.save(); x.rotate(i * .698 + Math.random() * .3); const L = 34 + Math.random() * 28, g = x.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(255,240,200,.95)'); g.addColorStop(.4, 'rgba(255,170,70,.6)'); g.addColorStop(1, 'rgba(255,90,20,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, -9); x.quadraticCurveTo(L * .5, -7, L, 0); x.quadraticCurveTo(L * .5, 7, 0, 9); x.fill(); x.restore(); } const g = x.createRadialGradient(0, 0, 0, 0, 0, 30); g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(1, 'rgba(255,150,50,0)'); x.fillStyle = g; x.fillRect(-64, -64, 128, 128); });
  flashSpr = new THREE.Mesh(new THREE.PlaneGeometry(.2, .2), new THREE.MeshBasicMaterial({ map: ft, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); flashSpr.visible = false; vmScene.add(flashSpr);
  pm = new THREE.PMREMGenerator(renderer);
  // Posproceso: resplandor, viñeta, grano y daño
  const q = new THREE.PlaneGeometry(2, 2), vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', mk = (fs, un) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 u;' + fs, uniforms: un, depthTest: false, depthWrite: false });
  post.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); post.mesh = new THREE.Mesh(q, null); post.mesh.frustumCulled = false; post.sc = new THREE.Scene(); post.sc.add(post.mesh);
  post.bright = mk('uniform sampler2D a;void main(){vec3 c=min(texture2D(a,u).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,1.8,l),1.);}', { a: { value: null } });
  post.blur = mk('uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+d*1.385).rgb+texture2D(a,u-d*1.385).rgb)*.316;c+=(texture2D(a,u+d*3.23).rgb+texture2D(a,u-d*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}', { a: { value: null }, d: { value: new THREE.Vector2() } });
  post.comp = mk(`uniform sampler2D a,b,b2;uniform float t,hurt,low,calm;void main(){vec2 k=u-.5;float r=dot(k,k);vec3 c;vec2 o=k*r*.0035*(1.+hurt*9.);c.r=texture2D(a,u+o).r;c.g=texture2D(a,u).g;c.b=texture2D(a,u-o).b;
    c+=texture2D(b,u).rgb*.35+texture2D(b2,u).rgb*.45;float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l),.1+low*.65);c=mix(c*vec3(.95,1.,1.07),c*vec3(1.05,1.,.94),smoothstep(0.,.6,l));c*=1.-smoothstep(.1,.62,r)*.62;c=mix(c,vec3(.35,.0,.0)*(l+.12),clamp(hurt*smoothstep(.05,.4,r)*1.7,0.,.9));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    float n=fract(sin(dot(gl_FragCoord.xy+fract(t)*91.,vec2(12.9898,78.233)))*43758.5453);gl_FragColor.rgb+=(n-.5)*.045*calm;}`, { a: { value: null }, b: { value: null }, b2: { value: null }, t: { value: 0 }, hurt: { value: 0 }, low: { value: 0 }, calm: { value: CALM ? .3 : 1 } });
  setQuality(); addEventListener('resize', resize);
}
function setQuality() { lowQ = cfg.q === 'low' || (cfg.q === 'auto' && COARSE); torch.castShadow = !lowQ; const s = lowQ ? 1024 : 2048; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } pr = Math.min(devicePixelRatio || 1, lowQ ? 1.25 : 1.75); resize(); }
function resize() {
  const w = innerWidth, h = innerHeight; if (!w || !h) return; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = vcam.aspect = w / h; vcam.fov = w < h ? 80 : 55; vcam.updateProjectionMatrix();
  for (const k of ['rt', 'h1', 'h2', 'q1', 'q2']) post[k]?.dispose(); if (lowQ) { post.rt = null; return; }
  const W2 = Math.round(w * pr), H2 = Math.round(h * pr), o = { type: THREE.HalfFloatType }; post.rt = new THREE.WebGLRenderTarget(W2, H2, { ...o, samples: 4 }); post.h1 = new THREE.WebGLRenderTarget(W2 >> 2, H2 >> 2, o); post.h2 = post.h1.clone(); post.q1 = new THREE.WebGLRenderTarget(W2 >> 4, H2 >> 4, o); post.q2 = post.q1.clone();
}
function draw() {
  renderer.setRenderTarget(post.rt || null); renderer.clear(); renderer.render(scene, camera);
  if (game.state === 'play' && !player.dead && !(W().scope && player.ads > .85)) { renderer.clearDepth(); const s = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.render(vmScene, vcam); renderer.shadowMap.autoUpdate = s; }
  if (!post.rt) return;
  const pass = (m, to) => { post.mesh.material = m; renderer.setRenderTarget(to); renderer.render(post.sc, post.cam); }, bl = (a, b, src) => { const U = post.blur.uniforms; U.a.value = src.texture; U.d.value.set(1 / a.width, 0); pass(post.blur, b); U.a.value = b.texture; U.d.value.set(0, 1 / a.height); pass(post.blur, a); };
  post.bright.uniforms.a.value = post.rt.texture; pass(post.bright, post.h1); bl(post.h1, post.h2, post.h1); bl(post.q1, post.q2, post.h1); bl(post.q1, post.q2, post.q1);
  const U = post.comp.uniforms; U.a.value = post.rt.texture; U.b.value = post.h1.texture; U.b2.value = post.q1.texture; U.t.value = game.t; pass(post.comp, null);
}

// ---------- Partículas, trazas, marcas y casquillos ----------
class Particles {
  constructor(n, add) {
    this.n = n; this.i = 0; this.d = Array.from({ length: n }, () => ({ l: 0, p: new V3(), v: new V3() })); const g = this.g = new THREE.BufferGeometry(); this.P = new Float32Array(n * 3); this.C = new Float32Array(n * 4); this.S = new Float32Array(n);
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.C, 4)); g.setAttribute('size', new THREE.BufferAttribute(this.S, 1));
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { h: { value: 800 } }, vertexShader: 'attribute vec4 col;attribute float size;varying vec4 c;uniform float h;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(size*h/max(-p.z,.1),420.);gl_Position=projectionMatrix*p;}', fragmentShader: `varying vec4 c;void main(){vec2 q=gl_PointCoord-.5;float r=length(q);float a=smoothstep(.5,.08,r);if(a*c.a<.004)discard;gl_FragColor=vec4(c.rgb,c.a*a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); this.m.frustumCulled = false; scene.add(this.m);
  }
  add(p, v, life, s0, s1, r, g, b, a, grav = 0, drag = 0) { const d = this.d[this.i = (this.i + 1) % this.n]; d.p.copy(p); d.v.copy(v); d.l = d.L = life; Object.assign(d, { s0, s1, r, g, b, a, grav, drag }); }
  update(dt) { this.m.material.uniforms.h.value = innerHeight * pr / (2 * Math.tan(camera.fov * PI / 360)); this.d.forEach((d, i) => { if (d.l <= 0) { this.S[i] = 0; return; } d.l -= dt; d.v.y -= d.grav * dt; if (d.drag) d.v.multiplyScalar(Math.exp(-d.drag * dt)); d.p.addScaledVector(d.v, dt); if (d.p.y < .03 && d.grav) { d.p.y = .03; d.v.set(0, 0, 0); } const k = clamp(d.l / d.L, 0, 1); d.p.toArray(this.P, i * 3); this.S[i] = d.l > 0 ? lerp(d.s1, d.s0, k) : 0; this.C[i * 4] = d.r; this.C[i * 4 + 1] = d.g; this.C[i * 4 + 2] = d.b; this.C[i * 4 + 3] = d.a * Math.min(1, k * 2.2); }); for (const k in this.g.attributes) this.g.attributes[k].needsUpdate = true; }
}
let smoke, sparks, tracers = [], decals, holes, shells = [], rain, nades = [], drops = [];
const _d = new V3(), _r = new V3(), rv = s => _r.set(rand(-s, s), rand(-s, s), rand(-s, s));
function initFx() {
  smoke = new Particles(COARSE ? 350 : 700); sparks = new Particles(COARSE ? 200 : 400, 1);
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.012, .012, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.9, .8), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.visible = false; scene.add(m); tracers.push(m); }
  const ring = (n, geo, mat) => { const m = new THREE.InstancedMesh(geo, mat, n); m.count = n; m.frustumCulled = false; const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) m.setMatrixAt(i, z); m.k = 0; m.receiveShadow = true; scene.add(m); return m; };
  const wh = g => { g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); return g; }, sp = MAT.splat.clone(); sp.color.set(0x3a0503); decals = ring(70, wh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2)), sp);
  holes = ring(80, new THREE.PlaneGeometry(.09, .09), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, map: canvasTex(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.3, 'rgba(8,8,8,.95)'); g.addColorStop(.42, 'rgba(90,84,76,.6)'); g.addColorStop(1, 'rgba(80,76,70,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }) }));
  const sg = wh(new THREE.CylinderGeometry(.005, .005, .024, 8)), sm = new THREE.MeshStandardMaterial({ color: 0xc09a48, metalness: .9, roughness: .3 }); for (let i = 0; i < 22; i++) { const m = new THREE.Mesh(sg, sm); m.visible = false; scene.add(m); shells.push({ m, v: new V3(), l: 0 }); }
  const n = COARSE ? 700 : 1600, P = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = rand(0, 24), y = rand(0, 14), z = rand(0, 24); P.set([x, y, z, x, y, z], i * 6); } const E = new Float32Array(n * 2); for (let i = 0; i < n; i++) E[i * 2 + 1] = 1; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('e', new THREE.BufferAttribute(E, 1));
  rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, o: { value: new V3() } }, vertexShader: 'attribute float e;uniform float t;uniform vec3 o;varying float a;void main(){vec3 p=position;p.y-=t*15.;p.x+=t*1.5;p=mod(p-o,vec3(24.,14.,24.))-vec3(12.,5.,12.)+o;p.y+=e*.5;p.x-=e*.05;a=e;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(.62,.7,.8,.2*a);}' })); rain.frustumCulled = false; scene.add(rain);
}
const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _S = new V3();
function decal(x, z, s) { _M.compose(_p.set(x, groundY(x, z) + .016 + decals.k % 10 * .0006, z), _Q.setFromEuler(_e.set(0, Math.random() * 6, 0)), _S.set(s, 1, s)); decals.setMatrixAt(decals.k++ % 70, _M); decals.instanceMatrix.needsUpdate = true; }
function hole(p, n) { _Q.setFromUnitVectors(_d.set(0, 0, 1), n); _M.compose(_p.copy(p).addScaledVector(n, .008), _Q, _S.setScalar(rand(.8, 1.3))); holes.setMatrixAt(holes.k++ % 80, _M); holes.instanceMatrix.needsUpdate = true; }
function burst(p, n, big) { for (let i = 0; i < n; i++) smoke.add(p, rv(big ? 2.6 : 1.7).setY(rand(-.4, big ? 3.4 : 1.8)), rand(.4, .9), rand(.025, big ? .11 : .07), .02, .1, .004, .003, .95, 9.8); for (let i = 0; i < (big ? 6 : 2); i++) smoke.add(p, rv(.5), .45, .2, .7, .13, .008, .006, .4); }
function tracer(a, b) { const m = tracers.find(m => !m.visible) || tracers[0], L = a.distanceTo(b); if (L < 2) return; m.position.lerpVectors(a, b, .5); m.scale.set(1, 1, L); m.lookAt(b); m.visible = true; m.userData.l = .045; m.material.opacity = .5; }
function explode(p, R, dmg, pd, gore) {
  sfx.boom(p.x, p.z); boomL.position.copy(p).setY(p.y + .8); boomL.color.set(gore ? 0x8a9a30 : 0xff8a3a); boomL.intensity = gore ? 60 : 500; const pdist = Math.hypot(p.x - player.pos.x, p.z - player.pos.z); game.shake = Math.max(game.shake, clamp(1.3 - pdist / 18, 0, 1));
  if (gore) { burst(p, 70, 1); for (let i = 0; i < 14; i++) smoke.add(p, rv(2.2), rand(.8, 1.6), .5, 2, .16, .15, .03, .45, 0, 2); decal(p.x, p.z, 4); }
  else { for (let i = 0; i < 26; i++) sparks.add(p, rv(4.5).setY(rand(.5, 5.5)), rand(.25, .6), .9, 2.2, 2.2, .75, .18, .8, 0, 3); for (let i = 0; i < 50; i++) sparks.add(p, rv(11).setY(rand(1, 12)), rand(.4, 1.1), .07, .02, 3, 1.4, .4, 1, 12); for (let i = 0; i < 26; i++) smoke.add(p, rv(2.6).setY(rand(.5, 3)), rand(1.4, 3), 1, 3.6, .035, .032, .03, .5, -.4, 1.4); }
  for (const Z of [...zombies]) { const d = Math.hypot(Z.x - p.x, Z.z - p.z); if (d < R && !Z.dead) hurtZombie(Z, dmg * (1.15 - d / R), 'torso', new V3(Z.x - p.x, 0, Z.z - p.z).normalize(), false); }
  for (const b of [...world.barrels]) if (Math.hypot(b.x - p.x, b.z - p.z) < R) hurtBarrel(b, 100, .12 + Math.random() * .15); if (pdist < R) hurtPlayer(pd * (1 - pdist / R * .7), p.x, p.z);
}
function hurtBarrel(b, d, delay = 0) { if (b.hp <= 0) return; b.hp -= d; if (b.hp > 0) return; world.barrels.splice(world.barrels.indexOf(b), 1); b.fuse = delay; game.fuses.push(b); }
game.fuses = [];

// ---------- Interfaz ----------
let hudC = {};
const setT = (id, v) => { if (hudC[id] !== v) { hudC[id] = v; $(id).textContent = v; } };
const money = n => '$' + Math.round(n).toLocaleString('es');
function hud() {
  const w = W(), a = gun.ammo[w.id] || { m: 0, r: 0 }; setT('ammo', a.m); setT('res', w.res === Infinity ? '∞' : a.r); setT('wname', gun.rel ? 'Recargando' : w.name); setT('hpn', Math.ceil(player.hp)); setT('cash', money(save.cash)); setT('nadeN', save.nades); setT('medN', save.med);
  const left = game.queue.length + zombies.length; setT('wave', game.breakT > 0 ? (game.wave ? 'Llegan más en ' : 'Llegan en ') + Math.ceil(game.breakT) : `Oleada ${game.wave + 1} de ${game.waves.length}`); setT('left', game.breakT > 0 ? '' : left === 1 ? 'Queda 1' : `Quedan ${left}`);
  $('hpb').style.transform = `scaleX(${player.hp / 100})`; $('arb').style.transform = `scaleX(${player.armor / 100})`; $('ammo').classList.toggle('low', a.m <= stat(w).mag * .25); $('hp').classList.toggle('low', player.hp < 35);
  const boss = zombies.find(z => z.T.boss); $('boss').hidden = !boss; if (boss) $('bossb').style.transform = `scaleX(${boss.hp / boss.max})`;
  const sp = 7 + (gun.spread || 0) * 520; $('xh').style.setProperty('--g', sp.toFixed(1) + 'px'); $('xh').style.opacity = player.ads > .5 || gun.rel || player.run ? 0 : 1; $('scope').hidden = !(w.scope && player.ads > .85); $('tip').hidden = !(a.m === 0 && a.r === 0);
}
const rad = { x: null };
function radar() {
  const c = $('radar'), x = rad.x ||= c.getContext('2d'), R = 60; x.setTransform(2, 0, 0, 2, 120, 120); x.clearRect(-60, -60, 120, 120); x.fillStyle = 'rgba(12,12,11,.55)'; x.beginPath(); x.arc(0, 0, 58, 0, 7); x.fill(); x.strokeStyle = 'rgba(233,226,211,.22)'; x.lineWidth = 1; x.stroke(); x.save(); x.clip(); x.rotate(player.yaw); x.fillStyle = 'rgba(233,226,211,.13)';
  const k = 1.7, px = player.pos.x, pz = player.pos.z; for (const o of world.obs) if (Math.hypot(o.x - px, o.z - pz) < 34 + o.r) { x.save(); x.translate((o.x - px) * k, (o.z - pz) * k); x.rotate(-Math.atan2(o.s, o.c)); x.fillRect(-o.hx * k, -o.hz * k, o.hx * 2 * k, o.hz * 2 * k); x.restore(); }
  for (const Z of zombies) { x.fillStyle = Z.T.geo ? '#ff8a70' : '#e0402f'; x.beginPath(); x.arc((Z.x - px) * k, (Z.z - pz) * k, Z.T.geo ? 3.6 : 2.3, 0, 7); x.fill(); } x.fillStyle = '#e9e2d3'; for (const d of drops) x.fillRect((d.x - px) * k - 1.8, (d.z - pz) * k - 1.8, 3.6, 3.6); x.restore(); x.fillStyle = '#e9e2d3'; x.beginPath(); x.moveTo(0, -5); x.lineTo(3.6, 4); x.lineTo(-3.6, 4); x.fill();
}
let noteT; function note(t, s = '', ms = 2600) { $('noteT').textContent = t; $('noteS').textContent = s; $('note').classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => $('note').classList.remove('on'), ms); }
function feed(t) { const d = document.createElement('div'); d.textContent = t; $('feed').prepend(d); while ($('feed').children.length > 4) $('feed').lastChild.remove(); setTimeout(() => d.remove(), 1900); }
function marker(kill, head) { const m = $('hm'); m.className = ''; void m.offsetWidth; m.className = 'on' + (kill ? ' kill' : '') + (head ? ' head' : ''); }
function show(id) { for (const s of document.querySelectorAll('.scr')) s.hidden = s.id !== id; document.body.classList.toggle('playing', !id); }

// ---------- Jugador ----------
function hurtPlayer(d, x, z) {
  if (player.dead || game.state !== 'play') return; const ab = Math.min(player.armor, d * .6); player.armor -= ab; save.armor = player.armor; player.hp -= d - ab; player.hurtT = 0; game.shake = Math.max(game.shake, .35); sfx.hurt(); navigator.vibrate?.(40);
  const a = Math.atan2(x - player.pos.x, z - player.pos.z) - player.yaw, e = $('dir'); e.style.transform = `rotate(${(PI - a) * 180 / PI}deg)`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on');
  if (player.hp <= 0) { player.hp = 0; player.dead = true; player.deadT = 0; document.exitPointerLock?.(); sfx.roar(x, z); }
}
function onKill(Z, head) {
  save.kills++; game.killed++; game.combo++; game.comboT = 2.6; if (head) game.heads++; const c = Math.round(Z.T.cash * (head ? 1.5 : 1) * (1 + Math.min(game.combo - 1, 10) * .05)); save.cash += c; game.earned += c; game.score += c; marker(1, head); feed(`${head ? 'Tiro a la cabeza' : Z.T.boss ? 'Carnicero abatido' : 'Zombi abatido'}  +${c}${game.combo > 2 ? `  racha de ${game.combo}` : ''}`);
  const k = Math.random(); if (k < .11 || Z.T.geo === 'brute') drop(Z.x, Z.z, 'ammo'); else if (k < .15 && player.hp < 75) drop(Z.x, Z.z, 'med');
}
function drop(x, z, kind) {
  const K = new Kit(); if (kind === 'ammo') { K.box('metal', .34, .2, .2, 0, .12, 0, 0x4c5638); K.box('metal', .36, .04, .22, 0, .23, 0, 0x3a442c); K.box('chrome', .1, .02, .03, 0, .26, 0, 0x888888); K.box('matte', .345, .05, .1, 0, .12, 0, 0xc8b868); } else { K.box('poly', .32, .2, .16, 0, .12, 0, 0xc9c4b8); K.box('matte', .12, .035, .165, 0, .12, 0, 0xb01c18); K.box('matte', .035, .12, .165, 0, .12, 0, 0xb01c18); K.box('poly', .1, .03, .03, 0, .24, 0, 0x333333); }
  const m = K.build(null, { cast: true }); m.position.set(x, groundY(x, z), z); m.rotation.y = Math.random() * 6; scene.add(m); drops.push({ x, z, kind, m, t: 0 });
}
function giveAmmo(f) { for (const id of save.own) { const w = WEAPONS.find(w => w.id === id); if (w.res !== Infinity) gun.ammo[id].r = Math.min(w.res, gun.ammo[id].r + Math.ceil(w.res * f)); } }
function heal() { if (save.med > 0 && player.hp < 100 && !player.dead) { save.med--; player.hp = Math.min(100, player.hp + 60); sfx.pick(); feed('Botiquín usado'); } }
function throwNade() { if (save.nades < 1 || player.dead || gun.nadeCd > 0) return; save.nades--; gun.nadeCd = .8; gun.melee = Math.max(gun.melee, .25); const K = new Kit(); K.add('gun', new THREE.SphereGeometry(.042, 14, 10), { s: [1, 1.2, 1], c: 0x3c4a2c }); K.cyl('gun', .014, .016, .03, 0, .058, 0, GD); K.box('gun', .012, .07, .006, .02, .035, 0, 0x8a8a80, [0, 0, .2]); const m = K.build(); camera.getWorldDirection(_d); const v = _d.clone().multiplyScalar(13).add(new V3(player.vel.x, 3.4, player.vel.z)); m.position.copy(camera.position).addScaledVector(_d, .4); scene.add(m); nades.push({ m, v, t: 1.9 }); sfx.click(1800, .3); }
function reload() { const w = W(), a = gun.ammo[w.id]; if (gun.rel || gun.sw > 0 || a.m >= stat(w).mag || a.r <= 0) { return; } gun.rel = 1; gun.relT = 0; gun.sndK = 0; }
function swap(i) { if (i === gun.i || !save.own.includes(WEAPONS[i]?.id) || gun.next === i) return; gun.next = i; gun.sw = .42; gun.rel = 0; sfx.metal(.16); }
function cycle(d) { let i = gun.next >= 0 ? gun.next : gun.i; do i = (i + d + WEAPONS.length) % WEAPONS.length; while (!save.own.includes(WEAPONS[i].id)); swap(i); }
function melee() { if (gun.melee > 0 || player.dead) return; gun.melee = .5; gun.rel = 0; sfx.step(1); camera.getWorldDirection(_d); let best = null; for (const Z of zombies) { const dx = Z.x - player.pos.x, dz = Z.z - player.pos.z, d = Math.hypot(dx, dz); if (d < 2.1 + (Z.T.r - .3) && (dx * _d.x + dz * _d.z) / d > .6 && (!best || d < best.d)) best = { Z, d }; } if (best) { const Z = best.Z, D = _d.clone().setY(0).normalize(); sfx.splat(Z.x, Z.z); burst(_t.set(Z.x - D.x * .2, 1.35 * Z.sc, Z.z - D.z * .2), 10); marker(0); hurtZombie(Z, 80, 'torso', D, false); if (!Z.T.boss && !Z.dead) { Z.vx += D.x * 4; Z.vz += D.z * 4; Z.stag = .5; } } }

const _o = new V3(), _dir = new V3(), _mz = new V3(), _right = new V3(), _up = new V3();
function fire() {
  const w = W(), a = gun.ammo[w.id], s = stat(w); if (gun.cd > 0 || gun.sw > 0 || gun.melee > .1 || player.dead) return; if (gun.rel) { if (w.shells && a.m > 0) gun.rel = 0; else return; }
  if (a.m <= 0) { if (!gun.empty) { sfx.click(1500, .3); gun.empty = 1; } if (a.r > 0) reload(); else { const i = save.own.map(id => WEAPONS.findIndex(w => w.id === id)).reverse().find(i => gun.ammo[WEAPONS[i].id].m + gun.ammo[WEAPONS[i].id].r > 0 || WEAPONS[i].res === Infinity); if (i !== undefined) swap(i); } return; }
  a.m--; gun.cd = 60 / w.rpm; game.shots++; gun.heat = Math.min(1, gun.heat + .16); camera.updateMatrixWorld(); _o.copy(camera.position); camera.getWorldDirection(_dir); _right.setFromMatrixColumn(camera.matrixWorld, 0); _up.setFromMatrixColumn(camera.matrixWorld, 1);
  const G = vm.guns[w.id]; _mz.copy(_o).addScaledVector(_dir, .75).addScaledVector(_right, .1 * (1 - player.ads)).addScaledVector(_up, -.09); let any = 0; const dmgBy = new Map();
  for (let k = 0; k < (w.pel || 1); k++) {
    const sp = w.pel ? w.spr * (1 - player.ads * .3) : gun.spread, r = Math.sqrt(Math.random()) * sp, an = Math.random() * 6.283, d = _dir.clone().addScaledVector(_right, Math.cos(an) * r).addScaledVector(_up, Math.sin(an) * r).normalize(), W0 = rayWorld(_o, d, 120);
    const hs = []; for (const Z of zombies) { const h = rayZombie(Z, _o, d, W0.t); if (h) hs.push(h); } hs.sort((x, y) => x.t - y.t); let end = W0.t, pen = w.pen;
    for (const h of hs) { if (pen-- <= 0) break; const P = _o.clone().addScaledVector(d, h.t), fall = w.pel ? clamp(1.25 - h.t / 26, .25, 1) : w.scope ? 1 : clamp(1.15 - h.t / 110, .6, 1), m = h.part === 'head' ? (w.pel ? 1.8 : 3.1) : h.part === 'torso' ? 1 : .62; any = 1; const e = dmgBy.get(h.Z) || { d: 0, head: 0, part: h.part, P }; e.d += s.dmg * m * fall; if (h.part === 'head') { e.head = 1; e.P = P; } dmgBy.set(h.Z, e); if (k < 4) { burst(P, 5); smoke.add(P, d.clone().multiplyScalar(1.4), .3, .07, .4, .14, .008, .006, .55); } if (h.t < 9 && Math.random() < .3) decal(P.x + d.x * 1.2, P.z + d.z * 1.2, rand(.3, .8)); if (pen <= 0) end = h.t; }
    if (end === W0.t && W0.n && W0.t < 119) { const P = _o.clone().addScaledVector(d, W0.t); if (W0.hit?.barrel) { hurtBarrel(W0.hit.barrel, s.dmg); } hole(P, W0.n); for (let i = 0; i < 4; i++) sparks.add(P, rv(1.8).addScaledVector(W0.n, 2.4), rand(.12, .3), .022, .008, 3, 1.6, .6, 1, 9); for (let i = 0; i < 3; i++) smoke.add(P, rv(.35).addScaledVector(W0.n, .8), rand(.4, .9), .06, .42, .24, .22, .2, .4, 0, 2); if (k < 2) sfx.ric(P.x, P.z); }
    if (k < 5) tracer(_mz, _o.clone().addScaledVector(d, end));
  }
  for (const [Z, e] of dmgBy) { sfx.hit(e.head); marker(0, e.head); hurtZombie(Z, e.d, e.head ? 'head' : e.part, _dir); } if (any) game.hits++;
  sfx.shot(w.snd); const kk = w.kick * (1 - player.ads * .3); player.kickP += .011 * kk; player.kickY += rand(-.006, .006) * kk; gun.kz = Math.min(gun.kz + .022 * Math.sqrt(kk) + .008, .075); gun.kr = Math.min(gun.kr + .035 * kk, .22); gun.bolt = 1; if (!CALM) game.shake = Math.max(game.shake, .05 * kk);
  flashSpr.visible = true; flashSpr.userData.l = .04; flashSpr.position.copy(G.mz).applyMatrix4(G.g.matrixWorld); flashSpr.rotation.z = Math.random() * 6; flashSpr.scale.setScalar(rand(.7, 1.15) * (w.pel ? 1.4 : 1) * (1 - player.ads * .35)); vFlash.position.copy(flashSpr.position); vFlash.intensity = 1.4; flashL.position.copy(_mz).addScaledVector(_dir, .5); flashL.intensity = 34; for (let i = 0; i < 2; i++) smoke.add(_mz, _dir.clone().multiplyScalar(1.6).add(rv(.25)), rand(.35, .7), .05, .45, .32, .31, .3, .11, -.4, 2);
  if (!w.pel) eject(); if (a.m === 0 && a.r > 0) setTimeout(() => { if (W() === w && a.m === 0) reload(); }, 220); for (const Z of zombies) Z.lt = Math.min(Z.lt, .1);
}
function eject() { const s = shells.reduce((a, b) => a.l < b.l ? a : b); s.l = 2.5; s.m.visible = true; s.b = 0; s.m.scale.setScalar(W().pel ? 2.2 : 1); s.m.position.copy(camera.position).addScaledVector(_dir, .42).addScaledVector(_right, .12 * (1 - player.ads) + .03).addScaledVector(_up, -.09); s.v.copy(_right).multiplyScalar(rand(1.3, 2.1)).addScaledVector(_up, rand(1.2, 2)).addScaledVector(_dir, rand(-.4, .2)); }

// ---------- Entrada ----------
const keys = {}, inp = { fire: 0, ads: 0, mx: 0, my: 0, jx: 0, jy: 0, edge: 0, auto: 0, tap: 0 };
let touch = COARSE, locked = false;
const look = (dx, dy, k = 1) => { if (game.state !== 'play' || player.dead) return; const s = .0022 * cfg.sens * k * (camera.fov / 72); player.yaw -= dx * s; player.pitch = clamp(player.pitch - dy * s, -1.45, 1.45); };
function lock() { if (touch) return; try { const p = $('c').requestPointerLock?.(); p?.catch?.(() => { }); } catch { } }
function initInput() {
  const c = $('c');
  addEventListener('keydown', e => { if (e.target.matches?.('input,select')) return; if (game.state === 'play' && ['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (e.repeat) return; keys[e.code] = 1; if (e.code === 'Escape' || e.code === 'KeyP') { if (game.state === 'play') pause(); else if (game.state === 'pause' && e.code === 'KeyP') resume(); return; } if (game.state !== 'play') return; const m = { KeyR: reload, KeyG: throwNade, KeyH: heal, KeyV: melee, KeyQ: () => cycle(1), KeyF: () => { game.torchOn = !game.torchOn; sfx.click(2600, .2); } }; m[e.code]?.(); if (/^Digit[1-6]$/.test(e.code)) swap(+e.code[5] - 1); });
  addEventListener('keyup', e => { keys[e.code] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; inp.fire = 0; });
  c.addEventListener('mousedown', e => { if (touch || game.state !== 'play') return; if (!locked) lock(); if (e.button === 0) { inp.fire = 1; inp.tap = 1; } if (e.button === 2) inp.ads = 1; }); addEventListener('mouseup', e => { if (touch) return; if (e.button === 0) { inp.fire = 0; gun.empty = 0; } if (e.button === 2) inp.ads = 0; });
  addEventListener('contextmenu', e => e.preventDefault());
  // Sin captura del puntero (algunos marcos la bloquean) se apunta moviendo el mouse y girando en los bordes
  addEventListener('mousemove', e => { if (touch || game.state !== 'play') return; look(clamp(e.movementX, -180, 180), clamp(e.movementY, -180, 180), locked ? 1 : 1.5); inp.edge = locked ? 0 : e.clientX < innerWidth * .06 ? -1 : e.clientX > innerWidth * .94 ? 1 : 0; });
  document.addEventListener('pointerlockchange', () => { const was = locked; locked = document.pointerLockElement === c; inp.edge = 0; if (was && !locked && game.state === 'play' && !player.dead) pause(); });
  addEventListener('wheel', e => { if (game.state === 'play') cycle(e.deltaY > 0 ? 1 : -1); }, { passive: true }); document.addEventListener('visibilitychange', () => { if (document.hidden && game.state === 'play') pause(); });
  // Táctil: mitad izquierda mueve, mitad derecha apunta
  addEventListener('touchstart', () => { if (!touch) { touch = true; document.body.classList.add('touch'); } }, { passive: true }); document.body.classList.toggle('touch', touch);
  let mv = null, lk = null; const T = e => e.changedTouches;
  const start = (t, fireBtn) => { if (lk === null) lk = { id: t.identifier, x: t.clientX, y: t.clientY, f: fireBtn }; };
  c.addEventListener('touchstart', e => { e.preventDefault(); for (const t of T(e)) { if (t.clientX < innerWidth * .45 && !mv) { mv = { id: t.identifier, x: t.clientX, y: t.clientY }; const j = $('joy'); j.style.left = t.clientX + 'px'; j.style.top = t.clientY + 'px'; j.classList.add('on'); } else start(t); } }, { passive: false });
  addEventListener('touchmove', e => { if (game.state === 'play' && e.cancelable) e.preventDefault(); for (const t of T(e)) { if (mv && t.identifier === mv.id) { const dx = t.clientX - mv.x, dy = t.clientY - mv.y, l = Math.hypot(dx, dy), m = Math.min(l, 52) / 52, a = Math.atan2(dy, dx); inp.jx = Math.cos(a) * m; inp.jy = Math.sin(a) * m; $('knob').style.transform = `translate(${inp.jx * 42}px,${inp.jy * 42}px)`; } else if (lk && t.identifier === lk.id) { look(t.clientX - lk.x, t.clientY - lk.y, 2.6); lk.x = t.clientX; lk.y = t.clientY; } } }, { passive: false });
  const end = e => { for (const t of T(e)) { if (mv && t.identifier === mv.id) { mv = null; inp.jx = inp.jy = 0; $('joy').classList.remove('on'); $('knob').style.transform = ''; } if (lk && t.identifier === lk.id) lk = null; } }; addEventListener('touchend', end); addEventListener('touchcancel', end);
  const btn = (id, dn, up) => { const b = $(id); b.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); b.classList.add('dn'); dn(); if (id === 'bFire') start(T(e)[0], 1); }, { passive: false }); const u = () => { b.classList.remove('dn'); up?.(); }; b.addEventListener('touchend', u); b.addEventListener('touchcancel', u); };
  btn('bFire', () => { inp.fire = 1; inp.tap = 1; }, () => { inp.fire = 0; gun.empty = 0; }); btn('bAds', () => { inp.ads = inp.ads ? 0 : 1; $('bAds').classList.toggle('act', !!inp.ads); }); btn('bRel', reload); btn('bSwap', () => cycle(1)); btn('bNade', throwNade); btn('bMed', heal); btn('bMelee', melee); btn('bPause', pause); $('bPause').addEventListener('click', pause);
}

// ---------- Flujo ----------
function applyLevel(L) {
  buildWorld(scene, L); const U = skyMat.uniforms; U.top.value.set(L.sky[0]); U.hor.value.set(L.sky[1]); U.sun.value.set(L.sky[2]); U.dir.value.set(...L.dir).normalize(); U.stars.value = L.stars || 0; U.moon.value = L.moon || 0; U.cloud.value = L.cloud;
  scene.fog = new THREE.FogExp2(L.fog[0], L.fog[1]); vmScene.fog = null; sun.color.set(L.sun[0]); sun.intensity = L.sun[1]; hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2]; renderer.toneMappingExposure = L.exp; wetU.value = L.wet || 0; rain.visible = !!L.rain; game.torchOn = !!L.torch;
  vHemi.color.set(L.hemi[0]).lerp(_c.set(0xffffff), .3); vHemi.groundColor.set(L.hemi[1]); vHemi.intensity = L.hemi[2] * 1.3 + .7; vSun.color.set(L.sun[0]); vSun.intensity = Math.min(L.sun[1] * .6 + .35, 1.5);
  const es = new THREE.Scene(), s2 = new THREE.Mesh(sky.geometry, skyMat); s2.scale.setScalar(.1); es.add(s2); const gnd = new THREE.Mesh(new THREE.CircleGeometry(39, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(L.hemi[1]).multiplyScalar(.35) })); gnd.rotation.x = -PI / 2; gnd.position.y = -2; es.add(gnd); const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; envRT?.dispose(); envRT = pm.fromScene(es, 0, .1, 100); renderer.toneMapping = tm; scene.environment = vmScene.environment = envRT.texture;
  const zero = new THREE.Matrix4().makeScale(0, 0, 0); for (const m of [decals, holes]) { for (let i = 0; i < m.count; i++) m.setMatrixAt(i, zero); m.instanceMatrix.needsUpdate = true; } for (const p of [smoke, sparks]) for (const d of p.d) d.l = 0; for (const n of nades) scene.remove(n.m); for (const d of drops) scene.remove(d.m); nades.length = drops.length = game.fuses.length = 0;
}
function parseWave(s) { const a = []; for (const p of s.split(' ')) { const t = CODE[p.slice(-1)]; for (let i = 0; i < parseInt(p); i++) a.push(t); } for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } const b = a.findIndex(t => t === 'boss'); if (b > 3) a.splice(3, 0, a.splice(b, 1)[0]); return a; }
function endlessWaves(n) { const k = n - 1, f = v => Math.round(v); return [0, 1, 2].map(i => { const m = k * 3 + i; return `${8 + f(m * 1.1)}w ${f(m * .9)}r ${f(m * .3)}c ${f(m * .28)}b ${f(m * .16)}g` + (i === 2 && n % 3 === 0 ? ` ${n / 3}B` : ''); }); }
function startLevel(n, endless = 0) {
  sfx.init(); lock(); if (!touch) window.focus(); game.endless = endless; game.n = n; if (!endless) save.lvl = n; const L = game.L = endless ? LEVELS[(endless * 3 + 4) % LEVELS.length] : LEVELS[n], hard = endless ? endless - 1 : n; if (endless === 1) game.score = 0;
  clearZombies(); applyLevel(L); game.waves = (endless ? endlessWaves(endless) : L.waves); game.hpMul = 1 + hard * .09; game.dmgMul = 1 + hard * .06; game.spMul = 1 + Math.min(hard * .025, .3); Object.assign(game, { wave: 0, killed: 0, earned: 0, heads: 0, shots: 0, hits: 0, combo: 0, breakT: 3.5, queue: [], shake: 0 });
  player.pos.set(0, 0, 3); pushOut(player.pos, .4); player.vel.set(0, 0, 0); Object.assign(player, { yaw: 0, pitch: 0, hp: 100, armor: save.armor, dead: false, y: 0, vy: 0, kickP: 0, kickY: 0, ads: 0, hurtT: 9, stam: 1 }); inp.fire = inp.ads = 0; $('bAds').classList.remove('act');
  gun.ammo = {}; for (const w of WEAPONS) gun.ammo[w.id] = { m: stat(w).mag, r: w.res === Infinity ? Infinity : w.res }; const best = WEAPONS.findIndex(w => w.id === (save.last || '')); gun.i = best >= 0 && save.own.includes(WEAPONS[best].id) ? best : Math.max(...save.own.map(id => WEAPONS.findIndex(w => w.id === id))); Object.assign(gun, { rel: 0, sw: 0, next: -1, cd: 0, melee: 0, nadeCd: 0 }); setGun(); game.state = 'play'; show(null); sfx.ambient(L); sfx.horn(); note(endless ? `Supervivencia, ronda ${endless}` : L.name, endless ? L.name : L.desc, 4200); updateFlow(player.pos.x, player.pos.z); if (!touch) setTimeout(() => { if (!locked && game.state === 'play') feed('Haz clic en la pantalla para apuntar'); }, 700);
}
function setGun() { for (const k in vm.guns) vm.guns[k].g.visible = false; vm.cur = vm.guns[W().id]; vm.cur.g.visible = true; save.last = W().id; }
function pause() { if (game.state !== 'play') return; game.state = 'pause'; inp.fire = 0; document.exitPointerLock?.(); sfx.pause(true); syncCfg(); show('pause'); }
function resume() { game.state = 'play'; sfx.pause(false); show(null); lock(); clock = performance.now(); }
function win() {
  game.state = 'shop'; document.exitPointerLock?.(); sfx.stopAmb(); const bonus = 150 + (game.endless ? game.endless * 40 : game.n * 60), acc = game.shots ? Math.round(game.hits / game.shots * 100) : 0; save.cash += bonus; save.armor = player.armor; const end = !game.endless && game.n === LEVELS.length - 1;
  if (game.endless) save.best = Math.max(save.best, game.endless); else { save.max = Math.max(save.max, Math.min(game.n + 1, LEVELS.length - 1)); if (end) save.done = 1; } persist();
  $('shopT').textContent = end ? 'Llegó el helicóptero' : 'Calle despejada'; $('shopS').textContent = `${game.killed} abatidos, ${game.heads} a la cabeza, ${acc} % de puntería. Ganaste ${money(game.earned + bonus)}.` + (end ? ' Terminaste la campaña: sigue en supervivencia.' : ''); game.after = end ? null : game.endless ? () => startLevel(0, game.endless + 1) : () => startLevel(game.n + 1); $('goNext').textContent = end ? 'Volver al inicio' : game.endless ? `Ronda ${game.endless + 1}` : `Siguiente: ${LEVELS[game.n + 1].name}`; shop(); show('shop');
}
function lose() { game.state = 'dead'; sfx.stopAmb(); if (game.endless) save.best = Math.max(save.best, game.endless - 1); save.armor = 0; persist(); $('deadS').textContent = `${game.killed} abatidos en ${game.endless ? 'la ronda ' + game.endless : '«' + game.L.name + '»'}. Conservas tus armas y ${money(save.cash)}.`; show('dead'); }
function shop() {
  $('shopC').textContent = money(save.cash); const bar = (l, v) => `<i><span>${l}</span><b><u style="width:${clamp(v, 4, 100)}%"></u></b></i>`;
  $('guns').innerHTML = WEAPONS.map((w, i) => { const own = save.own.includes(w.id), s = stat(w); return `<article class="${own ? 'own' : ''}"><img alt="" src="${thumbs[w.id] || ''}"><h3>${w.name}</h3><p>${w.info}</p><div class="st">${bar('Daño', s.dmg * (w.pel || 1) / 2.6)}${bar('Cadencia', w.rpm / 8.5)}${bar('Cargador', s.mag / 1.2)}</div>${own ? `<div class="ups">${UPS.map(([k, n, d]) => { const l = upL(w.id, k), c = upCost(w, l); return `<button data-up="${i},${k}" ${l > 2 || save.cash < c ? 'disabled' : ''}><span>${n} ${d}</span><em>${l > 2 ? 'Máximo' : money(c)}</em><s>${'<q></q>'.repeat(l)}${'<q class="o"></q>'.repeat(3 - l)}</s></button>`; }).join('')}</div>` : `<button class="buy" data-buy="${i}" ${save.cash < w.price ? 'disabled' : ''}>${save.cash < w.price ? 'Faltan ' + money(w.price - save.cash) : 'Comprar por ' + money(w.price)}</button>`}</article>`; }).join('');
  $('gear').innerHTML = [['nades', 'Granada', 60, 6, save.nades], ['med', 'Botiquín', 90, 5, save.med], ['armor', 'Chaleco', 180, 100, Math.round(save.armor)]].map(([k, n, c, m, v]) => `<button data-gear="${k},${c}" ${v >= m || save.cash < c ? 'disabled' : ''}><span>${n}</span><em>${v >= m ? 'Completo' : money(c)}</em><small>${k === 'armor' ? v + ' %' : v + ' de ' + m}</small></button>`).join('');
}
const upCost = (w, l) => Math.round((90 + w.price * .22) * (l + 1) / 10) * 10;
function menu() { game.state = 'menu'; sfx.stopAmb(); clearZombies(); applyLevel({ ...LEVELS[1], seed: 23, exp: 1.7 }); game.torchOn = true; player.dead = false; for (let i = 0; i < 15; i++) { const Z = spawnZombie(i % 6 === 5 ? 'brute' : 'walker', rand(-2, 5), rand(-20, 4.5)); Z.wy = rand(-.25, .25); Z.yaw = Z.wy; Z.sp = rand(.35, .8); } drawMenu(); show('menu'); }
function drawMenu() { $('play').textContent = save.kills ? `Continuar: ${LEVELS[save.max].name}` : 'Empezar'; $('endless').textContent = save.best ? `Supervivencia, récord ronda ${save.best}` : 'Supervivencia'; $('lv').innerHTML = LEVELS.map((l, i) => `<button data-lv="${i}" ${i > save.max ? 'disabled' : ''}><b>${i + 1}</b><span>${l.name}</span></button>`).join(''); $('reset').hidden = !save.kills; }
function syncCfg() { $('sens').value = cfg.sens; $('vol').value = cfg.vol; $('qual').value = cfg.q; $('autof').checked = cfg.autofire; }
let thumbs = {};
function makeThumbs() { // fotos de cada arma para la armería, hechas con el propio modelo
  const w = 480, h = 200, rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, colorSpace: THREE.SRGBColorSpace }), cam = new THREE.PerspectiveCamera(22, w / h, .05, 10), buf = new Uint8Array(w * h * 4), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); vHemi.intensity = 1.1; vSun.intensity = 2.2; vSun.color.set(0xffffff); vHemi.color.set(0xdfe6ee); vSun.position.set(2, 3, 1); renderer.toneMappingExposure = 1.2;
  for (const g of WEAPONS) { const G = vm.guns[g.id]; for (const k in vm.guns) vm.guns[k].g.visible = false; G.g.visible = true; G.hand.visible = false; const hid = []; G.g.traverse(o => { if (o.material === MAT.cloth) { o.visible = false; hid.push(o); } }); const box = new THREE.Box3(); G.g.updateMatrixWorld(true); G.g.traverseVisible(o => { if (o.isMesh) box.expandByObject(o); }); const m = box.getCenter(new V3()), L = box.max.z - box.min.z; cam.position.set(m.x + Math.max(L * 1.22, (box.max.y - box.min.y) * 2.9, .62), m.y + .1, m.z - .12); cam.lookAt(m); renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(vmScene, cam); renderer.readRenderTargetPixels(rt, 0, 0, w, h, buf); const im = x.createImageData(w, h); for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const a = ((h - 1 - y) * w + i) * 4, b = (y * w + i) * 4; for (let q = 0; q < 3; q++) { const v = buf[a + q] / 255; im.data[b + q] = 255 * Math.pow(v, .4545); } im.data[b + 3] = buf[a + 3]; } x.putImageData(im, 0, 0); thumbs[g.id] = c.toDataURL('image/png'); hid.forEach(o => o.visible = true); G.hand.visible = true; G.g.visible = false; }
  renderer.setRenderTarget(null); rt.dispose();
}

// ---------- Actualización ----------
function pickSpawn() { let best = null, bs = -1; for (let i = 0; i < 10; i++) { const s = pick(world.spawns), d = Math.hypot(s[0] - player.pos.x, s[1] - player.pos.z); if (d < 13) continue; const vis = d < 40 && losClear(s[0], s[1], player.pos.x, player.pos.z), front = (-(Math.sin(player.yaw)) * (s[0] - player.pos.x) - Math.cos(player.yaw) * (s[1] - player.pos.z)) / d > .4, sc = Math.random() * 30 - Math.abs(d - 30) * .5 - (vis && front ? 40 : 0) + 100; if (sc > bs) { bs = sc; best = s; } } return best || world.spawns[4]; }
function updateGame(dt) {
  if (game.breakT > 0) { game.breakT -= dt; if (game.breakT <= 0) { game.queue = parseWave(game.waves[game.wave]); game.spawnT = 0; if (game.queue.includes('boss')) { note('El Carnicero', 'Apunta a la cabeza y no dejes que te embista'); sfx.horn(); } else if (game.wave) { note(`Oleada ${game.wave + 1}`); sfx.horn(); } } }
  else if (game.queue.length) { game.spawnT -= dt; const cap = (COARSE ? 12 : 20) + Math.min((game.endless || game.n) * 1.2 | 0, 5); if (game.spawnT <= 0 && zombies.length < cap) { const s = pickSpawn(); spawnZombie(game.queue.shift(), s[0] + rand(-.8, .8), s[1] + rand(-.5, .5), game.hpMul, game.spMul); game.spawnT = rand(.35, 1.25) * (zombies.length < 5 ? .5 : 1); } }
  else if (!zombies.length) { game.wave++; if (game.wave >= game.waves.length) { if (!game.winT) { game.winT = 2.2; note('Calle despejada', 'Rumbo a la armería', 2100); } } else { game.breakT = 6; giveAmmo(.25); feed('Munición repuesta'); } if (game.winT) game.wave = game.waves.length - 1; }
  if (game.winT) { game.winT -= dt; if (game.winT <= 0) { game.winT = 0; win(); return; } }
  game.flowT = (game.flowT || 0) - dt; if (game.flowT < 0) { game.flowT = .3; updateFlow(player.pos.x, player.pos.z); } game.comboT -= dt; if (game.comboT < 0) game.combo = 0;
  for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.t += dt; d.m.rotation.y += dt * .8; d.m.position.y = groundY(d.x, d.z) + .06 + Math.sin(d.t * 2.5) * .05; if (Math.hypot(d.x - player.pos.x, d.z - player.pos.z) < 1.15) { if (d.kind === 'ammo') { giveAmmo(.3); feed('Munición recogida'); } else { player.hp = Math.min(100, player.hp + 35); feed('Vendas  +35 de salud'); } sfx.pick(); d.t = 99; } if (d.t > 40) { scene.remove(d.m); drops.splice(i, 1); } }
}
function updatePlayer(dt) {
  const P = player; if (P.dead) { P.deadT += dt; camera.position.y = damp(camera.position.y, .3, 3, dt); camera.rotation.z = damp(camera.rotation.z, 1.1, 2.5, dt); if (P.deadT > 2.1) lose(); return; }
  let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + inp.jx, mz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + inp.jy; const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
  const want = (keys.ShiftLeft || keys.ShiftRight || inp.jy < -.9) && mz < -.5 && !inp.ads && !inp.fire && !gun.rel; P.stam = clamp(P.stam + (P.run ? -dt / 7 : dt / 4), 0, 1); P.run = want && (P.run ? P.stam > 0 : P.stam > .25);
  const w = W(), sp = (P.run ? 6.3 : 4) * (w.slow || 1) * (1 - P.ads * .4), s = Math.sin(P.yaw), c = Math.cos(P.yaw), tx = (mx * c + mz * s) * sp, tz = (-mx * s + mz * c) * sp; P.vel.x = damp(P.vel.x, tx, 11, dt); P.vel.z = damp(P.vel.z, tz, 11, dt);
  P.pos.x += P.vel.x * dt; P.pos.z += P.vel.z * dt; pushOut(P.pos, .36); if (keys.Space && P.y === 0 && P.vy === 0) P.vy = 4.1; if (P.vy || P.y > 0) { P.vy -= 12 * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = P.vy = 0; sfx.step(1); } }
  if (inp.edge) P.yaw -= inp.edge * dt * 1.9; const v = Math.hypot(P.vel.x, P.vel.z); if (P.y === 0) P.bob += v * dt * 1.55; if (Math.floor(P.bob / PI) !== P.stepAt && v > .8) { P.stepAt = Math.floor(P.bob / PI); sfx.step(P.run); }
  P.hurtT += dt; if (P.hurtT > 6 && P.hp < 45) P.hp = Math.min(45, P.hp + dt * 5); if (P.hp < 30) { game.hb = (game.hb || 0) - dt; if (game.hb < 0) { game.hb = .95; sfx.heart(); } }
  P.ads = damp(P.ads, inp.ads && !gun.rel && !P.run && gun.sw <= 0 && gun.melee <= 0 ? 1 : 0, 13, dt); P.kickP = damp(P.kickP, 0, 7, dt); P.kickY = damp(P.kickY, 0, 7, dt); game.shake = damp(game.shake, 0, 5, dt);
  const b = CALM ? 0 : Math.min(v / 6, 1) * (1 - P.ads * .8), sh = CALM ? 0 : game.shake; P.gy = damp(P.gy ?? 0, groundY(P.pos.x, P.pos.z), 12, dt); camera.position.set(P.pos.x + Math.cos(P.yaw) * Math.cos(P.bob) * .025 * b, P.gy + 1.66 + P.y - Math.abs(Math.sin(P.bob)) * .05 * b, P.pos.z - Math.sin(P.yaw) * Math.cos(P.bob) * .025 * b);
  camera.rotation.set(P.pitch + P.kickP + (Math.random() - .5) * sh * .06, P.yaw + P.kickY + (Math.random() - .5) * sh * .06, Math.cos(P.bob) * .004 * b + (Math.random() - .5) * sh * .04 + (P.hurtT < .3 ? (.3 - P.hurtT) * .12 : 0)); const f = lerp(innerWidth < innerHeight ? 84 : 72, w.fov, P.ads) + (P.run ? 5 : 0); camera.fov = damp(camera.fov, f, 14, dt); camera.updateProjectionMatrix();
  // Ayuda de puntería y disparo automático para pantallas táctiles
  inp.auto = 0; if (touch || cfg.autofire) { camera.updateMatrixWorld(); camera.getWorldDirection(_dir); let bz = null, ba = .13; for (const Z of zombies) { _b.set(Z.x, Z.y + (Z.crawl ? .35 : 1.4) * Z.sc, Z.z).sub(camera.position); const d = _b.length(), an = _b.normalize().angleTo(_dir); if (d < 32 && an < ba && (Z.los || losClear(Z.x, Z.z, P.pos.x, P.pos.z))) { ba = an; bz = { Z, d, dir: _b.clone() }; } } if (bz) { if (touch) { const ty = Math.atan2(-bz.dir.x, -bz.dir.z), tp = Math.asin(bz.dir.y); P.yaw += angDiff(P.yaw, ty) * Math.min(1, dt * 3); P.pitch += (tp - P.pitch) * Math.min(1, dt * 3); } if (cfg.autofire && ba < .035 + .25 / bz.d && bz.d < (w.pel ? 11 : w.scope ? 32 : 26)) inp.auto = 1; } }
}
const _vp = new V3(), ez = t => t * t * (3 - 2 * t), seg = (k, a, b) => ez(clamp((k - a) / (b - a), 0, 1));
function updateGun(dt) {
  gun.cd -= dt; gun.nadeCd -= dt; gun.melee = Math.max(0, gun.melee - dt); gun.kz = damp(gun.kz, 0, 13, dt); gun.kr = damp(gun.kr, 0, 11, dt); gun.heat = damp(gun.heat, 0, 2.6, dt); const w = W(), a = gun.ammo[w.id], P = player, v = Math.hypot(P.vel.x, P.vel.z); gun.bolt = damp(gun.bolt, 0, w.pel ? 5.5 : 22, dt);
  gun.spread = lerp(w.spr * (1 + v * .14 + (P.y > 0 ? 1.5 : 0)) + gun.heat * .022, w.ads ?? w.spr * .16 + gun.heat * .004, P.ads);
  if (gun.sw > 0) { const was = gun.sw; gun.sw -= dt; if (was > .21 && gun.sw <= .21 && gun.next >= 0) { gun.i = gun.next; gun.next = -1; setGun(); } }
  const s = stat(W());
  if (gun.rel) { const cw = W(); gun.relT += dt; const k = gun.relT / s.rel; if (cw.shells) { if (k >= 1) { a.m++; a.r--; gun.relT = 0; sfx.click(1300, .34); if (a.m >= s.mag || a.r <= 0) { gun.rel = 0; gun.bolt = 1; sfx.metal(.35); } } } else { if (gun.sndK === 0 && k > .2) { gun.sndK = 1; sfx.click(1200, .35); } if (gun.sndK === 1 && k > .6) { gun.sndK = 2; sfx.metal(.34); } if (gun.sndK === 2 && k > .84) { gun.sndK = 3; sfx.metal(.42); gun.bolt = 1; } if (k >= 1) { const n = Math.min(s.mag - a.m, a.r); a.m += n; a.r -= n; gun.rel = 0; } } }
  if ((inp.fire && (W().auto || inp.tap)) || inp.auto) { fire(); inp.tap = 0; }
  // Pose del arma
  const G = vm.cur, g = G.g, cw = W(), k = gun.rel ? gun.relT / s.rel : 0, rl = gun.rel ? cw.shells ? 1 : seg(k, 0, .15) * (1 - seg(k, .85, 1)) : 0; gun.rl = damp(gun.rl || 0, rl, 14, dt); gun.rn = damp(gun.rn || 0, P.run ? 1 : 0, 9, dt); const sw = gun.sw > 0 ? 1 - Math.abs(gun.sw - .21) / .21 : 0, ml = gun.melee > 0 ? Math.sin(clamp((.5 - gun.melee) / .5, 0, 1) * PI) : 0, ad = ez(P.ads), h = 1 - ad;
  P.sx = damp(P.sx || 0, clamp(angDiff(P.ly ?? P.yaw, P.yaw) / Math.max(dt, .001), -4, 4), 9, dt); P.sy = damp(P.sy || 0, clamp((P.pitch - (P.lp ?? P.pitch)) / Math.max(dt, .001), -3, 3), 9, dt); P.ly = P.yaw; P.lp = P.pitch; const bb = (CALM ? .2 : 1) * Math.min(v / 5, 1.2), pt = innerWidth < innerHeight ? .45 : 1;
  _vp.set(G.pos.x * pt * h, lerp(G.pos.y, -G.sy, ad), lerp(G.pos.z, G.az, ad)); _vp.x += Math.cos(P.bob) * .009 * bb * (h * .9 + .1) + P.sx * .006 * h; _vp.y += -Math.abs(Math.sin(P.bob)) * .01 * bb * (h * .9 + .1) + Math.sin(game.t * 1.7) * .0018 * h - P.sy * .005 * h - sw * .22 - gun.rn * .03 - gun.rl * .015 + gun.kr * .02 * h; _vp.z += gun.kz * (1 - ad * .45) - ml * .2;
  g.position.copy(_vp); g.rotation.set(gun.kr * (.55 - ad * .5) - gun.rn * .32 + gun.rl * .28 - sw * .5 - P.sy * .02 * h + ml * .25, .02 * h + gun.rn * .62 + P.sx * .02 * h + ml * .55 + gun.rl * .22, gun.rl * -.42 + Math.cos(P.bob) * .012 * bb * h - P.sx * .025 * h + ml * .5);
  if (G.pump) { const t = clamp(1 - gun.bolt, 0, 1), pz = Math.sin(clamp((t - .12) / .75, 0, 1) * PI) * G.pump; G.bolt.position.z = pz; G.hand.position.set(G.hp[0], G.hp[1], G.hp[2] + pz); if (gun.rel) { const q = Math.sin(clamp(k, 0, 1) * PI); G.hand.position.set(-.02 * q, -.02 - q * .07, G.hp[2] + .14 + q * .06); } if (gun.lastB > .8 && gun.bolt <= .8 && !gun.rel) { sfx.metal(.32); eject(); } gun.lastB = gun.bolt; }
  else { G.bolt.position.z = (a.m === 0 && !gun.rel && gun.next < 0 ? 1 : gun.bolt) * G.slide; let mo = 0, hm = 0; if (gun.rel) { mo = seg(k, .15, .32) * (1 - seg(k, .45, .62)); hm = seg(k, .06, .16) * (1 - seg(k, .68, .84)); } G.mag.position.set(-mo * .05, -mo * .28, mo * .04); G.hand.position.set(G.hp[0] - mo * .05 - hm * .01, G.hp[1] - hm * .1 - mo * .26, lerp(G.hp[2], -.07, hm)); G.hand.rotation.x = hm * .5; }
  g.updateMatrixWorld(true); vSun.position.set(...game.L.dir).applyQuaternion(_Q.copy(camera.quaternion).invert());
}
function updateFx(dt) {
  const tt = game.t; sky.position.copy(camera.position); skyMat.uniforms.t.value = tt; rain.material.uniforms.t.value = tt % 1000; rain.material.uniforms.o.value.copy(camera.position);
  _p.copy(camera.position).addScaledVector(camera.getWorldDirection(_d).setY(0).normalize(), 14); const tx = 60 / sun.shadow.mapSize.x * 4; _p.x = Math.round(_p.x / tx) * tx; _p.z = Math.round(_p.z / tx) * tx; _p.y = 0; sun.target.position.copy(_p); sun.position.copy(_p).addScaledVector(_d.set(...game.L.dir).normalize(), 65);
  torch.intensity = !game.torchOn || player.dead ? 0 : game.state === 'menu' ? 75 : game.L.torch ? 230 : 130; torch.target.position.x = game.state === 'menu' ? -.12 : 0;
  // Las luces reales se asignan a las farolas y fuegos más cercanos
  const src = world.lights ||= []; src.length = 0; const add = (o, y, c, i) => { const d = Math.hypot(o.x - camera.position.x, o.z - camera.position.z); if (d < 48) src.push({ o, y, c, i, d }); };
  for (const l of world.lamps) { const f = l.f ? (Math.sin(tt * 13 + l.x) * Math.sin(tt * 7.3 + l.z) > -.55 ? 1 : .12) : 1; add(l, l.y, l.c, l.i * f); if (l.mesh) l.mesh.visible = f > .5; } for (const f of world.fires) add(f, f.y + .9, 0xff7a2a, (38 + Math.sin(tt * 17 + f.x) * 8 + Math.sin(tt * 29) * 6) * (f.s + .3)); for (const f of world.flashers) add(f, f.y + .6, Math.sin(tt * 9 + f.x) > 0 ? 0xff1a10 : 0x1a40ff, 46 * Math.abs(Math.sin(tt * 9 + f.x)));
  src.sort((a, b) => a.d - b.d); points.forEach((p, i) => { const s = src[i]; if (!s) { p.intensity = 0; return; } p.position.set(s.o.x, s.y, s.o.z); p.color.set(s.c); p.intensity = s.i * clamp((48 - s.d) / 12, 0, 1); });
  for (const f of world.fires) if (Math.hypot(f.x - camera.position.x, f.z - camera.position.z) < 45 && Math.random() < dt * 34) { _p.set(f.x + rand(-.25, .25) * f.s * 2, f.y, f.z + rand(-.3, .3) * f.s * 3); sparks.add(_p, _r.set(rand(-.15, .15), rand(.9, 1.9), rand(-.15, .15)), rand(.4, .85), .55 * f.s + .2, .08, 1.5, .42, .07, .5); if (Math.random() < .3) smoke.add(_p.setY(f.y + .9), _r.set(rand(.1, .4), rand(1, 1.7), 0), rand(2, 3.6), .4, 2.4, .03, .028, .026, .3); }
  if (game.L.ash && Math.random() < dt * 40) sparks.add(_p.copy(camera.position).add(rv(11).setY(rand(0, 6))), _r.set(rand(-.8, .2), rand(-.4, .3), rand(-.5, .5)), rand(1.5, 3), .035, .02, 2.4, .7, .15, .9);
  for (const m of tracers) if (m.visible && (m.userData.l -= dt) <= 0) m.visible = false; if (flashSpr.visible && (flashSpr.userData.l -= dt) <= 0) flashSpr.visible = false; flashL.intensity = damp(flashL.intensity, 0, 32, dt); vFlash.intensity = damp(vFlash.intensity, 0, 32, dt); boomL.intensity = damp(boomL.intensity, 0, 7, dt);
  for (const s of shells) if (s.l > 0) { s.l -= dt; const p = s.m.position; s.v.y -= 9.8 * dt; p.addScaledVector(s.v, dt); s.m.rotation.x += dt * 18 * (s.b ? .1 : 1); s.m.rotation.z += dt * 13 * (s.b ? 0 : 1); const g = groundY(p.x, p.z) + .006; if (p.y < g) { p.y = g; if (!s.b) sfx.shell(); s.b = 1; s.v.multiplyScalar(.35).y *= -1; } if (s.l <= 0) s.m.visible = false; }
  for (let i = nades.length - 1; i >= 0; i--) { const n = nades[i], p = n.m.position; n.t -= dt; n.v.y -= 11 * dt; const L = n.v.length() * dt; if (L > 1e-4) { const h = rayWorld(p, _d.copy(n.v).normalize(), L + .05); if (h.n) { const vn = n.v.dot(h.n); n.v.addScaledVector(h.n, -1.45 * vn).multiplyScalar(.62); if (Math.abs(vn) > 1.5) sfx.click(900, .16); } else p.addScaledVector(n.v, dt); } n.m.rotation.x += n.v.length() * dt * 2; if (n.t < 0) { scene.remove(n.m); nades.splice(i, 1); explode(p.clone().setY(p.y + .3), 7, 330, 45); } }
  for (let i = game.fuses.length - 1; i >= 0; i--) { const b = game.fuses[i]; if ((b.fuse -= dt) < 0) { game.fuses.splice(i, 1); world.group.remove(b.m); const j = world.obs.indexOf(b.o); if (j >= 0) world.obs.splice(j, 1); grid[cell(b.x, b.z)] = 0; explode(new V3(b.x, .6, b.z), 6.5, 300, 48); } }
  smoke.update(dt); sparks.update(dt); const U = post.comp.uniforms; U.hurt.value = Math.max(clamp(1 - player.hurtT * 1.6, 0, 1), player.dead ? 1 : 0, player.hp < 30 && game.state === 'play' ? .35 : 0); U.low.value = game.state === 'play' ? clamp((35 - player.hp) / 35, 0, 1) : 0; if (lowQ) $('hurt').style.opacity = U.hurt.value;
}
let clock = 0, slow = 0, fc = 0, menuT = 0;
function step(dt) {
  game.t += dt;
  if (game.state === 'play') { updatePlayer(dt); if (game.state !== 'play') return; if (!player.dead) updateGun(dt); updateGame(dt); if (game.state !== 'play') return; updateZombies(dt, !player.dead); updateFx(dt); hud(); if (fc++ % 3 === 0) radar(); }
  else if (game.state !== 'pause') { if (game.state === 'menu') { menuT += dt; const p = innerWidth < innerHeight; camera.position.set((p ? 1.6 : .4) + Math.sin(menuT * .1) * .8, 1.45, 8.6); camera.rotation.set(p ? -.04 : .02, (p ? 0 : .2) + Math.sin(menuT * .07) * .05, 0); camera.fov = p ? 62 : 46; camera.updateProjectionMatrix(); for (const Z of zombies) if (Z.z > 6.2) { Z.z = -26; Z.x = rand(-2, 5); } player.pos.set(0, 0, 60); } updateZombies(dt, false); updateFx(dt); }
}
function loop(now) {
  requestAnimationFrame(loop); const raw = (now - clock) / 1000; clock = now; const dt = clamp(raw, .001, .05); if (game.state === 'pause') return; step(dt); draw();
  // Si el equipo no llega, baja la resolución de a poco
  if (cfg.q === 'auto' && raw < .5) { slow = raw > 1 / 40 ? slow + raw : Math.max(0, slow - raw * .7); if (slow > 1.5 && pr > .65) { slow = 0; pr = Math.max(.65, pr * .85); if (pr < .9) torch.castShadow = false; resize(); } }
}
async function boot() {
  const bar = async (t, p) => { $('loadT').textContent = t; $('loadB').style.width = p + '%'; await new Promise(r => setTimeout(r, 20)); };
  try {
    await bar('Preparando materiales', 10); try { await Promise.race([Promise.all([document.fonts.load('700 40px "Saira Condensed"'), document.fonts.load('40px "Permanent Marker"')]), new Promise(r => setTimeout(r, 1500))]); } catch { } initRender(); buildMaterials(); await bar('Despertando a los muertos', 40); buildZombies(); await bar('Cargando el arsenal', 60); buildGuns(); initFx(); initInput(); await bar('Levantando la ciudad', 80); applyLevel(LEVELS[1]); makeThumbs(); menu(); await bar('Listo', 100); $('load').hidden = true;
  } catch (e) { console.error(e); $('loadT').textContent = 'Este navegador no pudo iniciar los gráficos 3D. Prueba con Chrome, Edge o Safari actualizados.'; return; }
  $('play').onclick = () => startLevel(save.max); $('endless').onclick = () => startLevel(0, 1); $('lv').onclick = e => { const b = e.target.closest('[data-lv]'); if (b) startLevel(+b.dataset.lv); }; $('armory').onclick = () => { $('shopT').textContent = 'Armería'; $('shopS').textContent = 'Gana dinero abatiendo zombis. Los tiros a la cabeza pagan más.'; $('goNext').textContent = 'Volver'; game.after = null; shop(); show('shop'); };
  $('goNext').onclick = () => { persist(); game.after ? game.after() : menu(); }; $('retry').onclick = () => startLevel(game.n, game.endless); $('deadShop').onclick = () => { $('shopT').textContent = 'Armería'; $('shopS').textContent = 'Mejora tu equipo antes de volver a la calle.'; $('goNext').textContent = 'Volver a intentar'; const n = game.n, e = game.endless; game.after = () => startLevel(n, e); shop(); show('shop'); }; $('deadMenu').onclick = menu; $('resume').onclick = resume; $('quit').onclick = () => { sfx.pause(false); persist(); menu(); };
  let sure = 0; $('reset').onclick = () => { if (!sure) { sure = 1; $('reset').textContent = 'Toca otra vez para borrar todo'; setTimeout(() => { sure = 0; $('reset').textContent = 'Borrar partida'; }, 3000); return; } save = fresh(); persist(); drawMenu(); };
  $('shop').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const D = b.dataset; if (D.buy) { const w = WEAPONS[D.buy]; if (save.cash < w.price) return; save.cash -= w.price; save.own.push(w.id); save.last = w.id; } else if (D.up) { const [i, k] = D.up.split(','), w = WEAPONS[i], l = upL(w.id, k), c = upCost(w, l); if (l > 2 || save.cash < c) return; save.cash -= c; save.up[w.id + k] = l + 1; } else if (D.gear) { const [k, c] = D.gear.split(','); if (save.cash < +c) return; save.cash -= +c; k === 'armor' ? save.armor = 100 : save[k]++; } else return; sfx.init(); sfx.metal(.35); persist(); shop(); });
  $('sens').oninput = e => { cfg.sens = +e.target.value; persist(); }; $('vol').oninput = e => { cfg.vol = +e.target.value; sfx.setVol(cfg.vol); persist(); }; $('qual').onchange = e => { cfg.q = e.target.value; persist(); setQuality(); }; $('autof').onchange = e => { cfg.autofire = e.target.checked; persist(); }; sfx.setVol(cfg.vol);
  clock = performance.now(); requestAnimationFrame(loop);
}
boot();
