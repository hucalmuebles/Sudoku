// ---------- Armas: datos y modelos en primera persona ----------
// kick = retroceso, spr = dispersión base, snd = [cuerpo, brillo, duración, volumen]
const WEAPONS = [
  { id: 'pistola', name: 'Pistola M9', cls: 'Secundaria', price: 0, dmg: 36, mag: 15, res: Infinity, rpm: 400, auto: 0, reload: 1.5, spr: .008, kick: .85, fov: 58, snd: [150, 3800, .16, .55], pen: 1, info: 'Munición ilimitada. Siempre contigo.' },
  { id: 'uzi', name: 'Subfusil MP9', cls: 'Subfusil', price: 350, dmg: 27, mag: 32, res: 192, rpm: 850, auto: 1, reload: 1.8, spr: .016, kick: .5, fov: 56, snd: [165, 4600, .12, .46], pen: 1, info: 'Mucha cadencia, ideal contra corredores.' },
  { id: 'escopeta', name: 'Escopeta 870', cls: 'Escopeta', price: 600, dmg: 19, pel: 9, mag: 7, res: 42, rpm: 75, auto: 0, reload: .52, shells: 1, spr: .042, kick: 3, fov: 60, snd: [92, 2700, .34, .95], pen: 1, info: 'Devastadora a menos de diez metros.' },
  { id: 'fusil', name: 'Fusil M4', cls: 'Asalto', price: 1100, dmg: 42, mag: 30, res: 180, rpm: 720, auto: 1, reload: 2.1, spr: .009, kick: .75, fov: 48, snd: [118, 4200, .2, .68], pen: 2, info: 'Equilibrado y preciso. Atraviesa a un objetivo.' },
  { id: 'dmr', name: 'Precisión SR-25', cls: 'Francotirador', price: 1700, dmg: 210, mag: 10, res: 50, rpm: 170, auto: 0, reload: 2.5, spr: .03, ads: .0004, kick: 2.6, fov: 15, scope: 1, snd: [82, 3300, .42, .95], pen: 4, info: 'Con mira telescópica. Atraviesa varios cuerpos.' },
  { id: 'lmg', name: 'Ametralladora M249', cls: 'Pesada', price: 2600, dmg: 48, mag: 100, res: 300, rpm: 760, auto: 1, reload: 4, spr: .018, kick: .85, fov: 54, slow: .82, snd: [98, 3500, .22, .74], pen: 2, info: 'Cien balas sin recargar. Pesa y te frena.' },
];
const UPS = [['dmg', 'Daño', '+18 %'], ['mag', 'Cargador', '+25 %'], ['rel', 'Recarga', '−16 %']];
const GM = 0x3a3c3f, GD = 0x222426, PO = 0x2b2b29, TAN = 0x6e6048;

const vmScene = new THREE.Scene(), vm = { root: new THREE.Group(), guns: {}, cur: null };
vmScene.add(vm.root);

function rail(K, f0, f1, y, w = .021, c = GD) { K.box('gun', w, .006, f1 - f0, 0, y, -(f0 + f1) / 2, c); for (let f = f0 + .005; f < f1 - .003; f += .01) K.box('gun', w, .005, .0052, 0, y + .0052, -f, c); }
function gunHand(K, skinned) { // mano derecha en la empuñadura
  const G = 0x3a3934, m = 'cloth'; K.cap(m, [.02, -.035, .012], [.012, -.075, .024], .0175, G); K.cap(m, [.008, -.02, .03], [-.002, -.07, .038], .016, G);
  for (let i = 0; i < 3; i++) { const y = -.036 - i * .0215, z = .002 + i * .006; K.cap(m, [.025, y, z + .012], [.024, y - .002, z - .026], .0105, G); K.cap(m, [.024, y - .002, z - .028], [-.014, y - .003, z - .034], .0102, G); K.cap(m, [-.016, y - .003, z - .032], [-.021, y - .003, z - .006], .0095, 0x7a5a48); }
  K.cap(m, [.024, -.01, .004], [.023, -.012, -.034], .0105, G); K.cap(m, [.022, -.013, -.036], [.004, -.018, -.05], .0092, 0x7a5a48);
  K.cap(m, [-.004, -.006, .032], [-.021, .002, .004], .0115, G); K.cap(m, [-.021, .002, .002], [-.022, .001, -.024], .0098, 0x7a5a48);
  arm(K, [.008, -.058, .045], [.075, -.2, .3], 1);
}
function arm(K, a, b) { const A = new V3(...a), D = new V3(...b).sub(A), at = t => A.clone().addScaledVector(D, t).toArray(); K.cap('cloth', at(-.02), at(.12), .024, 0x34332f, 12); K.rod('cloth', at(.12), at(.22), .029, 0x1c1c1b, 14, .031); K.rod('cloth', at(.2), at(1.5), .035, 0x4b5142, 18, .058); for (const t of [.24, .33, .45]) K.rod('cloth', at(t), at(t + .05), .038 + t * .012, 0x454b3d, 18, .036 + t * .012); }
function offHand(K, y = 0) { // mano izquierda sosteniendo el guardamanos desde abajo
  const G = 0x3a3934, m = 'cloth'; K.cap(m, [-.014, y - .026, .034], [-.01, y - .027, -.034], .0165, G); K.cap(m, [-.026, y - .016, .03], [-.026, y - .014, -.02], .0135, G);
  for (let i = 0; i < 4; i++) { const z = .032 - i * .0225; K.cap(m, [-.006, y - .03, z], [.024, y - .024, z - .003], .0108, G); K.cap(m, [.026, y - .022, z - .003], [.031, y + .002, z - .004], .0102, G); K.cap(m, [.031, y + .004, z - .004], [.025, y + .02, z - .004], .0092, 0x7a5a48); }
  K.cap(m, [-.03, y - .008, .014], [-.032, y + .01, -.014], .0118, G); K.cap(m, [-.032, y + .011, -.016], [-.027, y + .02, -.038], .0098, 0x7a5a48); arm(K, [-.02, y - .034, .045], [-.15, y - .17, .27]);
}
function dotSight(K, f, y, lens) {
  const z = -f; K.box('gun', .028, .012, .06, 0, y + .008, z, GD); const o = new THREE.Shape(); const w = .021, h = .036; o.moveTo(-w, 0); o.lineTo(-w, h - .008); o.quadraticCurveTo(-w, h, -w + .008, h); o.lineTo(w - .008, h); o.quadraticCurveTo(w, h, w, h - .008); o.lineTo(w, 0); o.closePath();
  const i = new THREE.Path(), a = .0175, t = h - .0035; i.moveTo(-a, .005); i.lineTo(a, .005); i.lineTo(a, t - .006); i.quadraticCurveTo(a, t, a - .006, t); i.lineTo(-a + .006, t); i.quadraticCurveTo(-a, t, -a, t - .006); i.closePath(); o.holes.push(i);
  const g = new THREE.ExtrudeGeometry(o, { depth: .026, bevelSize: .0012, bevelThickness: .0012, bevelSegments: 2 }); K.add('gun', g, { p: [0, y + .013, z - .026], c: GD }); K.cyl('gun', .005, .005, .008, .024, y + .025, z - .012, GM, [0, 0, PI / 2]);
  lens.push([y + .031, z - .02]); return y + .031;
}
function rifle(o) {
  const K = new Kit(), M = new Kit(), Bt = new Kit(), H = new Kit(), lens = [], c = o.body || GM, p = o.poly || PO;
  K.ext('gun', [[-.062, .0], [-.055, .032], [.118, .032], [.118, -.034], [.056, -.038], [.05, -.012], [.0, -.012]], .031, c, { bevel: .003 });
  K.ext('gun', [[-.07, .032], [-.066, .06], [-.055, .068], [.13, .068], [.13, .032]], .033, c, { bevel: .004 });
  K.ext('poly', [[-.012, -.006], [.034, -.008], [.024, -.04], [.02, -.1], [-.028, -.096], [-.02, -.04]], .029, p, { bevel: .007, seg: 3 });
  K.ext('gun', [[.022, -.008], [.092, -.008], [.088, -.046], [.032, -.046]], .012, c, { bevel: .001, holes: [[[.03, -.011], [.084, -.011], [.081, -.041], [.036, -.041]]] });
  K.cap('gun', [0, -.012, -.056], [0, -.032, -.05], .0028, 0x111111);
  K.box('gun', .004, .02, .055, .0165, .05, -.06, 0x0c0c0c); Bt.box('chrome', .004, .013, .045, .0172, .05, -.06, 0x8a8a86); K.box('gun', .006, .008, .06, .017, .036, -.06, GD, [0, 0, .5]);
  for (const f of [-.03, .02, .1]) K.cyl('gun', .003, .003, .035, 0, .005, -f, 0x111111, [0, 0, PI / 2], 8); K.box('gun', .005, .007, .018, -.0172, .008, .018, 0x111111, [.5, 0, 0]); K.box('gun', .045, .006, .012, 0, .064, .068, GD);
  const h0 = .132, h1 = o.hg; K.ext(o.wood ? 'wood' : 'poly', [[h0, .016], [h0, .064], [h1, .064], [h1, .022]], .042, o.hgc || p, { bevel: .009, seg: 3 });
  for (let f = h0 + .025; f < h1 - .02; f += .034) for (const s of [-1, 1]) K.box('matte', .003, .011, .02, s * .0212, .045, -f, 0x070707); for (const s of [-1, 1]) K.box('gun', .003, .005, h1 - h0 - .03, s * .0212, .029, -(h0 + h1) / 2, GD);
  rail(K, -.06, h1 - .004, .0705);
  K.rod('gun', [0, .042, -h1], [0, .042, -o.bl], .0082, 0x1c1d1f, 14); K.rod('gun', [0, .042, -o.bl], [0, .042, -o.bl - .045], .0118, 0x151617, 14); for (const s of [0, 1, 2]) K.box('matte', .025, .004, .006, 0, .042, -o.bl - .012 - s * .011, 0x020202); K.cyl('matte', .006, .006, .001, 0, .042, -o.bl - .0456, 0, [PI / 2, 0, 0]); K.box('gun', .018, .024, .022, 0, .049, -h1 - .02, GD);
  if (o.stock === 'pdw') { for (const s of [-1, 1]) K.rod('gun', [s * .013, .05, .06], [s * .013, .05, .21], .0035, GD); K.ext('poly', [[-.205, .064], [-.225, .064], [-.225, -.04], [-.205, -.03]], .034, p, { bevel: .005 }); }
  else { K.rod('gun', [0, .043, .06], [0, .043, .2], .0145, GD, 16); K.ext('poly', [[-.12, .064], [-.29, .07], [-.297, -.055], [-.272, -.058], [-.2, .008], [-.125, .02]], .036, p, { bevel: .007, seg: 3 }); K.box('rubber', .034, .125, .012, 0, .007, .3, 0x101010); }
  if (o.box) { M.box('poly', .07, .1, .1, -.012, -.075, -.088, 0x3c4030); M.box('poly', .072, .012, .102, -.012, -.03, -.088, 0x2c3024); for (let i = 0; i < 9; i++) { M.rod('chrome', [-.034 + i * .001, -.02 + i * .0085, -.07], [-.034 + i * .001, -.02 + i * .0085, -.11], .0042, 0xb08a42, 8); } K.box('gun', .04, .02, .16, 0, .076, -.04, c); for (const s of [-1, 1]) K.rod('gun', [s * .012, .012, -h1 + .02], [s * .03, .0, -.2], .005, GD); }
  else { const e = o.magL || .17, cv = o.magC ?? .03; const L = [], R = []; for (let i = 0; i <= 6; i++) { const t = i / 6, y = -.015 - t * e, dx = t * t * cv; L.push([.058 + dx, y - (i === 6 ? .008 : 0)]); R.unshift([.112 + dx, y + (i === 6 ? .003 : 0)]); } M.ext(o.metalMag ? 'gun' : 'poly', [...L, ...R], o.magW || .023, o.magCol || p, { bevel: .003 }); for (const q of [.35, .55, .75]) M.box('matte', (o.magW || .023) + .001, .003, .042, 0, -.015 - q * e, -.085 - q * q * cv, 0x101010); }
  let sy;
  if (o.scope) { const y = .118; K.rod('gun', [0, y, .05], [0, y, -.17], .0135, 0x17181a, 20); K.rod('gun', [0, y, .055], [0, y, .015], .0185, 0x2a2b2d, 20, .015); K.cyl('glass', .0155, .0155, .001, 0, y, .0556, 0x33203a, [PI / 2, 0, 0], 20); K.rod('gun', [0, y, -.13], [0, y, -.21], .0145, 0x17181a, 20, .026); K.cyl('glass', .024, .024, .001, 0, y, -.2105, 0x2a1430, [PI / 2, 0, 0], 20); for (const f of [.0, .1]) { K.box('gun', .024, .03, .016, 0, .09, -f, GD); K.rod('gun', [0, y, -f + .008], [0, y, -f - .008], .0175, GD, 18); } K.cyl('gun', .009, .009, .022, 0, y + .02, -.05, GD); K.cyl('gun', .009, .009, .022, .02, y, -.05, GD, [0, 0, PI / 2]); sy = y; for (const s of [-1, 1]) K.rod('gun', [s * .008, .015, -h1 + .03], [s * .012, .012, -.24], .005, GD); }
  else sy = dotSight(K, .03, .076, lens);
  gunHand(K); offHand(H, .044);
  return { K, M, Bt, H, hp: [0, 0, -(o.hand || .23)], sy, mz: [0, .042, -o.bl - .06], lens, ej: [.02, .05, -.06], pos: o.pos || [.098, -.15, -.2], az: -.16 };
}
function pistol() {
  const K = new Kit(), M = new Kit(), S = new Kit(), H = new Kit();
  S.ext('gun', [[-.036, .012], [-.034, .036], [-.028, .04], [.148, .04], [.152, .034], [.152, .012]], .0245, GM, { bevel: .003 }); for (let i = 0; i < 7; i++) S.box('gun', .0255, .02, .0022, 0, .026, .028 - i * .0052, 0x17181a);
  S.box('matte', .001, .012, .03, .0124, .031, -.055, 0x050505); S.box('chrome', .006, .009, .028, .0085, .032, -.055, 0x8a8a86); S.box('gun', .004, .006, .006, 0, .044, -.142, 0x111111); S.add('glow', new THREE.SphereGeometry(.0012, 8, 6), { p: [0, .0452, -.1388], c: 0xf0eee0 }); for (const s of [-1, 1]) { S.box('gun', .005, .006, .007, s * .0052, .044, .022, 0x111111); S.add('glow', new THREE.SphereGeometry(.0011, 8, 6), { p: [s * .0052, .0452, .0258], c: 0xe03020 }); }
  K.rod('gun', [0, .026, -.14], [0, .026, -.158], .0062, 0x6a6a68, 14); K.cyl('matte', .0045, .0045, .001, 0, .026, -.1585, 0, [PI / 2, 0, 0]);
  K.ext('gun', [[-.034, .01], [.146, .01], [.146, -.004], [.06, -.008], [.0, -.012], [-.03, .0]], .022, 0x2c2e30, { bevel: .002 }); K.ext('poly', [[-.032, .002], [.024, -.006], [.012, -.1], [-.042, -.096], [-.036, -.03]], .028, 0x201f1d, { bevel: .006, seg: 3 }); K.ext('gun', [[.018, -.004], [.075, -.004], [.07, -.036], [.024, -.036]], .01, 0x2c2e30, { bevel: .001, holes: [[[.024, -.007], [.069, -.007], [.065, -.032], [.029, -.032]]] }); K.cap('gun', [0, -.008, -.044], [0, -.026, -.038], .0026, 0x111111); K.box('gun', .007, .014, .012, 0, .02, .038, 0x151515, [-.4, 0, 0]);
  M.box('gun', .021, .1, .036, 0, -.055, .014, 0x55585a, [.12, 0, 0]); M.box('poly', .027, .008, .05, 0, -.106, .017, 0x171717, [.05, 0, 0]);
  gunHand(K); const G = 0x3a3934, m = 'cloth'; for (let i = 0; i < 4; i++) { const y = -.034 - i * .02; H.cap(m, [-.032, y, .012], [-.03, y, -.036], .011, G); H.cap(m, [-.028, y, -.042], [.02, y - .002, -.046], .0105, G); H.cap(m, [.024, y - .002, -.044], [.036, y - .002, -.02], .0095, 0x7a5a48); } H.cap(m, [-.032, -.02, .02], [-.034, -.09, .03], .019, G); H.cap(m, [-.028, -.008, .014], [-.024, .004, -.03], .0115, G); H.cap(m, [-.024, .004, -.032], [-.021, .005, -.052], .0095, 0x7a5a48); arm(H, [-.036, -.07, .045], [-.15, -.2, .28]);
  return { K, M, Bt: S, H, hp: [0, 0, 0], sy: .0455, mz: [0, .026, -.17], lens: [], ej: [.015, .034, -.05], pos: [.065, -.1, -.28], az: -.3, slide: .032 };
}
function shotgun() {
  const K = new Kit(), M = new Kit(), P = new Kit(), H = new Kit();
  K.ext('gun', [[-.05, .004], [-.05, .04], [-.03, .058], [.15, .058], [.15, .0], [.02, -.006]], .036, GM, { bevel: .005, seg: 3 }); K.box('matte', .002, .02, .06, .0182, .036, -.07, 0x060606); K.box('chrome', .002, .016, .055, .0186, .036, -.072, 0x77776f);
  K.rod('gun', [0, .044, -.15], [0, .044, -.56], .0115, 0x202224, 18); K.cyl('matte', .0095, .0095, .001, 0, .044, -.5605, 0, [PI / 2, 0, 0]); K.rod('gun', [0, .018, -.15], [0, .018, -.5], .0125, 0x202224, 16); K.rod('gun', [0, .018, -.5], [0, .018, -.515], .0145, GD, 16); K.box('gun', .03, .046, .012, 0, .031, -.485, GD); K.add('glow', new THREE.SphereGeometry(.0022, 8, 6), { p: [0, .06, -.55], c: 0xd8b860 }); K.box('gun', .006, .004, .4, 0, .0565, -.35, GD); for (const s of [-1, 1]) K.box('gun', .004, .009, .008, s * .006, .064, .02, 0x111111);
  P.ext('wood', [[.215, .0], [.21, .034], [.37, .034], [.375, .002], [.36, -.006], [.23, -.006]], .046, 0xb07a50, { bevel: .009, seg: 3 }); for (let i = 0; i < 9; i++) P.box('matte', .0475, .028, .0025, 0, .014, -.236 - i * .014, 0x24170e);
  K.ext('wood', [[.0, .0], [-.05, .04], [-.1, .02], [-.34, .012], [-.345, -.11], [-.32, -.112], [-.11, -.045], [-.05, -.06], [-.03, -.05], [.02, -.006]], .038, 0xb07a50, { bevel: .01, seg: 3 }); K.box('rubber', .038, .125, .014, 0, -.05, .35, 0x0c0c0c); K.ext('gun', [[.02, -.004], [.092, -.004], [.086, -.04], [.03, -.04]], .012, GD, { bevel: .001, holes: [[[.028, -.007], [.084, -.007], [.08, -.036], [.035, -.036]]] }); K.cap('gun', [0, -.008, -.054], [0, -.028, -.048], .0028, 0x111111);
  for (let i = 0; i < 5; i++) { K.rod('rubber', [-.026, .008, -.0 - i * .025], [-.026, .055, -i * .025], .0095, 0x9a2018, 12); K.rod('chrome', [-.026, .0, -i * .025], [-.026, .012, -i * .025], .0099, 0xb8923e, 12); }
  gunHand(K); offHand(H, .014); return { K, M, Bt: P, H, hp: [0, 0, -.29], sy: .068, mz: [0, .044, -.58], lens: [], ej: [.02, .036, -.07], pos: [.075, -.115, -.2], az: -.19, pump: .075 };
}
function buildGuns() {
  const defs = { pistola: pistol(), uzi: rifle({ hg: .2, bl: .235, stock: 'pdw', magL: .16, magC: .006, magW: .019, metalMag: 1, magCol: 0x303234, hand: .17, body: 0x2c2d2e, pos: [.09, -.14, -.24] }), escopeta: shotgun(), fusil: rifle({ hg: .37, bl: .43, hand: .26 }), dmr: rifle({ hg: .43, bl: .55, scope: 1, magL: .11, magC: .004, hgc: TAN, poly: TAN, body: 0x4a4538, magCol: 0x2a2a28, hand: .28, pos: [.105, -.168, -.29] }), lmg: rifle({ hg: .34, bl: .5, box: 1, hand: .25, body: 0x303234, pos: [.1, -.155, -.19] }) };
  const dotT = canvasTex(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, 'rgba(255,190,170,1)'); g.addColorStop(.25, 'rgba(255,40,25,.95)'); g.addColorStop(1, 'rgba(255,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  for (const w of WEAPONS) {
    const d = defs[w.id], g = new THREE.Group(), mag = new THREE.Group(), bolt = new THREE.Group(), hand = new THREE.Group(); d.K.build(g); d.M.build(mag); d.Bt.build(bolt); d.H.build(hand); hand.position.set(...d.hp); g.add(mag, bolt, hand);
    for (const [y, z] of d.lens) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.035, .028), MAT.lens); l.position.set(0, y, z); const s = new THREE.Mesh(new THREE.PlaneGeometry(.0028, .0028), new THREE.MeshBasicMaterial({ map: dotT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set(0, y, z + .0005); g.add(l, s); }
    g.traverse(o => { o.frustumCulled = false; }); g.visible = false; vm.root.add(g); vm.guns[w.id] = { g, mag, bolt, hand, hp: d.hp, sy: d.sy, mz: new V3(...d.mz), ej: new V3(...d.ej), pos: new V3(...d.pos), az: d.az, slide: d.slide || (d.pump ? 0 : .04), pump: d.pump || 0 };
  }
}
