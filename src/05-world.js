/* ===== Open-world luxury city generation (Dubai-inspired) ===== */
const WORLD = { half: 900, g: 120, rw: 18, city: 480, seaX: 660 };
const Y0 = 0.17, CHUNK = 150, COL = [], GRIDC = {}, CH = {}, DECOR = [], MOUNT = [];
const SPECIAL = {
  '-60,-60': 'plaza', '60,-60': 'showroom', '60,60': 'hq', '-60,60': 'aurum', '-60,180': 'exchange', '180,180': 'skyline', '420,420': 'mansion', '-420,420': 'tunnel',
  '-300,-300': 'helipad', '-180,60': 'mall', '180,-60': 'mall', '300,60': 'park', '-300,-60': 'park', '-180,-180': 'park', '180,300': 'park', '-60,-300': 'park', '300,-180': 'park'
};
const TINTS = [[.5, .62, .78], [.34, .4, .5], [.76, .72, .6], [.22, .24, .3], [.82, .83, .86], [.45, .58, .6], [.6, .52, .45]];
const GOLD = [.95, .74, .22], WHITE = [.95, .94, .9], DARK = [.1, .1, .12];
const EMPTYC = [];
let BAGS = [], LAMPS = [], MAP = null;

function addCol(x0, z0, x1, z1, h) {
  const c = { x0, z0, x1, z1, h }; COL.push(c);
  for (let gx = Math.floor((x0 - 4) / 40); gx <= Math.floor((x1 + 4) / 40); gx++) for (let gz = Math.floor((z0 - 4) / 40); gz <= Math.floor((z1 + 4) / 40); gz++) { const k = gx + ',' + gz; (GRIDC[k] || (GRIDC[k] = [])).push(c); }
}
function colsNear(x, z) { return GRIDC[Math.floor(x / 40) + ',' + Math.floor(z / 40)] || EMPTYC; }
/* circle (x,z,r) at height y vs AABBs. mutates e.x/e.z, sets e.nx/e.nz. returns hit count */
function collide(e, r, y) {
  let hit = 0; const cs = colsNear(e.x, e.z);
  for (const c of cs) {
    if (y > c.h) continue; const cx = clamp(e.x, c.x0, c.x1), cz = clamp(e.z, c.z0, c.z1), dx = e.x - cx, dz = e.z - cz, d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      if (d2 > 1e-6) { const d = Math.sqrt(d2), p = r - d; e.x += dx / d * p; e.z += dz / d * p; e.nx = dx / d; e.nz = dz / d; }
      else { const l = e.x - c.x0, rt = c.x1 - e.x, t = e.z - c.z0, bt = c.z1 - e.z, m = Math.min(l, rt, t, bt); if (m === l) { e.x = c.x0 - r; e.nx = -1; e.nz = 0; } else if (m === rt) { e.x = c.x1 + r; e.nx = 1; e.nz = 0; } else if (m === t) { e.z = c.z0 - r; e.nx = 0; e.nz = -1; } else { e.z = c.z1 + r; e.nx = 0; e.nz = 1; } }
      hit++;
    }
  }
  return hit;
}
function clampWorld(e, r = 1) {
  const mx = Math.abs(e.z) < 3.5 ? 712 : WORLD.seaX - 12; let h = 0;
  if (e.x > mx) { e.x = mx; h = 1; } if (e.x < -WORLD.half + 20) { e.x = -WORLD.half + 20; h = 1; } if (e.z > WORLD.half - 20) { e.z = WORLD.half - 20; h = 1; } if (e.z < -WORLD.half + 20) { e.z = -WORLD.half + 20; h = 1; } return h;
}
function B(x, z) {
  const gx = Math.floor(x / CHUNK), gz = Math.floor(z / CHUNK), k = gx + ',' + gz; let c = CH[k];
  if (!c) c = CH[k] = { cx: (gx + .5) * CHUNK, cz: (gz + .5) * CHUNK, meshes: [], mb: new MB() };
  if (c.mb.v > 58000) { c.meshes.push(c.mb.finish()); c.mb = new MB(); } return c.mb;
}
const zoneAt = (x, z) => x > WORLD.seaX ? 'sea' : (z < -520 && Math.abs(x) < 340) ? 'airport' : x > 500 ? 'beach' : (x < -500 || z > 500 || z < -520 || x > 500) ? 'desert' : 'city';
const RACE_PTS = [[-600, 0], [-700, -160], [-830, -130], [-840, 130], [-730, 270], [-610, 170], [-600, 0]];

function tower(x, z, w, d, h, rnd, tint, gold) {
  // More detailed tower: podium, optional stepped upper mass, corner pilasters, ledge bands, glow strip, roof gear.
  const b = B(x, z), pw = w + 6, pd = d + 6, ph = Math.min(h * .4, 9 + rnd() * 3), dk = tint.map(c => c * .72), stepped = h > 60 && rnd() < .45;
  b.box(x, Y0 + ph / 2, z, pw, ph, pd, tint[0] * .9, tint[1] * .9, tint[2] * .9);
  b.box(x, Y0 + ph + .3, z, pw + 1, .6, pd + 1, ...dk, 0, false);                       // podium roof ledge
  let tw = w, td = d, top = h;
  if (stepped) { // lower mass full size, upper mass slimmer
    const hl = ph + (h - ph) * .6; b.box(x, Y0 + ph + (hl - ph) / 2, z, w, hl - ph, d, ...tint); b.box(x, Y0 + hl + .4, z, w + 1, .8, d + 1, ...dk, 0, false);
    tw = w * .8; td = d * .8; b.box(x, Y0 + hl + (h - hl) / 2, z, tw, h - hl, td, ...tint);
  } else b.box(x, Y0 + ph + (h - ph) / 2, z, w, h - ph, d, ...tint);
  if (h > 90 && rnd() < .75) { const h2 = h * .22; b.box(x, Y0 + h + h2 / 2, z, tw * .62, h2, td * .62, ...tint); top += h2; tw *= .62; td *= .62; }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(x + sx * (w / 2), Y0 + h / 2, z + sz * (d / 2), 1.1, h, 1.1, ...dk, 0, false); // corner pilasters
  for (let y = 24; y < h - 6; y += 24) b.box(x, Y0 + y, z, w + .8, .7, d + .8, ...dk, 0, false);                                              // ledge bands
  b.box(x, Y0 + h * .45, z + d / 2 + .12, 1.2, h * .8, .25, ...(gold ? GOLD : [.9, .95, 1]), 1.3, false);                                    // glowing front strip (night)
  const cw = tw + .8, cd = td + .8;
  b.box(x, Y0 + top + .6, z, cw, 1.2, cd, ...(gold ? GOLD : [.7, .72, .76]), gold ? .5 : 0, false);
  b.box(x - tw * .22, Y0 + top + 2, z + td * .15, 3, 1.6, 2.4, .55, .56, .6, 0, false); b.box(x + tw * .2, Y0 + top + 1.8, z - td * .2, 2.4, 1.2, 2.4, .5, .5, .55, 0, false); // AC units
  if (h > 80) { b.cyl(x, Y0 + top + 9, z, .35, 17, .7, .7, .75, 0, 6); b.sphere(x, Y0 + top + 17.8, z, .7, .7, .7, 1, .1, .1, 1.8, 6, 4); }
  addCol(x - pw / 2, z - pd / 2, x + pw / 2, z + pd / 2, top + 4);
}
function house(x, z, rnd) {
  const b = B(x, z), w = 11 + rnd() * 5, d = 10 + rnd() * 4, h = 5.5 + rnd() * 3.5, c = [[.95, .92, .85], [.9, .85, .75], [.85, .88, .92], [.96, .9, .8]][(rnd() * 4) | 0];
  b.box(x, Y0 + h / 2, z, w, h, d, ...c); b.box(x, Y0 + h + .4, z, w + 1.6, .8, d + 1.6, .35, .3, .28, 0, false); b.box(x, Y0 + 1.1, z + d / 2 + .05, 1.6, 2.2, .2, .6, .4, .15, .4, false);
  addCol(x - w / 2 - .5, z - d / 2 - .5, x + w / 2 + .5, z + d / 2 + .5, h + 2);
}
function tree(x, z, rnd, palm) {
  const b = B(x, z), h = 4 + rnd() * 3;
  if (palm) { b.cyl(x, Y0 + h / 2 + 1.5, z, .28, h + 3, .5, .36, .2, 0, 6); b.sphere(x, Y0 + h + 3.2, z, 2.6, .6, 1.2, .15, .5, .2, 0, 6, 3); b.sphere(x, Y0 + h + 3.2, z, 1.2, .6, 2.6, .18, .55, .22, 0, 6, 3); b.sphere(x, Y0 + h + 3.6, z, 1.2, .8, 1.2, .2, .6, .25, 0, 6, 3); }
  else { b.cyl(x, Y0 + h / 2, z, .35, h, .4, .28, .15, 0, 6); b.sphere(x, Y0 + h + 1.8, z, 2.6, 2.4, 2.6, .12 + rnd() * .1, .42 + rnd() * .15, .14, 0, 8, 5); }
  addCol(x - .6, z - .6, x + .6, z + .6, 12);
}
function lampPost(x, z) { const b = B(x, z); b.cyl(x, Y0 + 3.5, z, .12, 7, .3, .3, .33, 0, 5); b.box(x, Y0 + 7.1, z, .9, .22, .4, .9, .8, .5, 1.1, false); LAMPS.push([x, z]); }

function genWorld() {
  const rnd0 = mulberry(1234);
  // --- ground tiles
  for (let gx = -1080; gx < WORLD.seaX; gx += 60) for (let gz = -1080; gz < 1080; gz += 60) {
    const cx = gx + 30, cz = gz + 30, z = zoneAt(cx, cz), v = .94 + rnd0() * .1; let c;
    if (z === 'desert') c = [.82 * v, .67 * v, .42 * v]; else if (z === 'beach') c = [.94 * v, .86 * v, .64 * v]; else if (z === 'airport') c = [.5 * v, .5 * v, .52 * v]; else c = [.3, .3, .32];
    if (cx > 600 && cx < WORLD.seaX) c = [.78 * v, .72 * v, .55 * v];
    B(cx, cz).flat(cx, 0, cz, 60.2, 60.2, ...c);
  }
  // --- roads
  const lines = []; for (let k = -4; k <= 4; k++) lines.push(k * WORLD.g);
  const road = (x0, z0, x1, z1) => { const b = B((x0 + x1) / 2, (z0 + z1) / 2); b.flat((x0 + x1) / 2, .04, (z0 + z1) / 2, x1 - x0, z1 - z0, .13, .13, .15); };
  const roadChunked = (x0, z0, x1, z1) => { const alongX = (x1 - x0) > (z1 - z0), n = Math.ceil((alongX ? x1 - x0 : z1 - z0) / 100); for (let i = 0; i < n; i++) { if (alongX) road(x0 + i * 100, z0, Math.min(x1, x0 + (i + 1) * 100), z1); else road(x0, z0 + i * 100, x1, Math.min(z1, z0 + (i + 1) * 100)); } };
  const hw = WORLD.rw / 2;
  for (const l of lines) {
    const main = l === 0;
    roadChunked(l - hw, main ? -700 : -490, l + hw, main ? 760 : 490);
    roadChunked(main ? -880 : -490, l - hw, main ? 640 : 490, l + hw);
  }
  // lane dashes
  for (const l of lines) {
    const main = l === 0, a0 = main ? -700 : -490, a1 = main ? 760 : 490, b0 = main ? -880 : -490, b1 = main ? 640 : 490;
    for (let t = a0; t < a1; t += 14) { if (lines.some(o => Math.abs(t + 3 - o) < 11)) continue; B(l, t).flat(l, .05, t + 3, .35, 6, .9, .85, .5); }
    for (let t = b0; t < b1; t += 14) { if (lines.some(o => Math.abs(t + 3 - o) < 11)) continue; B(t, l).flat(t + 3, .05, l, 6, .35, .9, .85, .5); }
  }
  // lamps along sidewalks
  for (const l of lines) for (let t = -470; t <= 470; t += 40) {
    if (lines.some(o => Math.abs(t - o) < 14)) continue;
    lampPost(l + 10.5, t); lampPost(l - 10.5, t + 20); lampPost(t, l + 10.5); lampPost(t + 20, l - 10.5);
  }
  // --- blocks
  for (let i = -4; i < 4; i++) for (let j = -4; j < 4; j++) genBlock(i * 120 + 60, j * 120 + 60);
  genOutskirts();
  genNature(); genMetro();      // river, bridge, jungle, highway, pools, helipads, crosswalks (05-world2.js)
  // mountains (always visible silhouette)
  { const mb = new MB(), r = mulberry(9); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, R2 = 1350 + r() * 200, hgt = 140 + r() * 260, rad = 220 + r() * 160, s = .6 + r() * .25;
    mb.cone(Math.cos(a) * R2, hgt / 2 - 10, Math.sin(a) * R2, rad, hgt, .55 * s, .42 * s, .35 * s, 0, 7); } MOUNT.push(mb.finish()); }
  // cash bags
  { const r = mulberry(555), seen = {}; let n = 0; while (n < 34) { const a = ((r() * 9) | 0) - 4, b2 = ((r() * 9) | 0) - 4, sx = r() < .5 ? 1 : -1, sz = r() < .5 ? 1 : -1, k = a + ',' + b2 + sx + sz; if (seen[k]) continue; seen[k] = 1; BAGS.push({ x: a * 120 + 12 * sx, z: b2 * 120 + 12 * sz, id: n++ }); }
    [[540, 40], [560, -60], [-560, -40], [-660, 140], [-120, -640], [140, -600], [420, 395], [-420, 420]].forEach(p => BAGS.push({ x: p[0], z: p[1], id: n++ })); }
  for (const k in CH) { const c = CH[k]; if (c.mb.v) c.meshes.push(c.mb.finish()); c.mb = null; }
  bakeMap();
}
function genBlock(cx, cz) {
  const key = cx + ',' + cz, sp = SPECIAL[key], rnd = mulberry((cx * 73856093 ^ cz * 19349663) >>> 0), d = Math.max(Math.abs(cx), Math.abs(cz)), b = B(cx, cz);
  b.box(cx, .075, cz, 102, .15, 102, .68, .68, .7, 0, false);
  const lot = sp === 'park' || sp === 'mansion' ? [.2, .48, .22] : sp === 'plaza' ? [.9, .88, .82] : sp === 'tunnel' ? [.12, .12, .14] : d >= 420 ? [.3, .5, .28] : [.5, .5, .53];
  b.flat(cx, .16, cz, 94, 94, ...lot);
  const subs = [[-24, -24], [24, -24], [-24, 24], [24, 24]];
  if (sp === 'plaza') {
    b.cyl(cx, .165, cz, 42, .02, ...GOLD, 0, 28); b.cyl(cx, .18, cz, 40, .02, .96, .93, .86, 0, 28);
    b.cyl(cx, .9, cz, 9.5, 1.5, .55, .5, .45, 0, 24); b.cyl(cx, 1.5, cz, 8.5, .2, .15, .5, .8, .25, 24); b.cyl(cx, 3, cz, 1.6, 5, .7, .62, .5, 0, 10);
    b.sphere(cx, 5.8, cz, 1.8, 1.2, 3, ...GOLD, .3, 8, 5); b.sphere(cx, 7.4, cz + 2.4, 1.1, 1.2, 1.1, ...GOLD, .3, 8, 5); b.sphere(cx, 7.6, cz + 2.2, 1.7, 1.7, 1.2, .85, .5, .1, .2, 8, 5);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.sphere(cx + Math.cos(a) * 5, 2.6, cz + Math.sin(a) * 5, .35, .9, .35, .5, .8, 1, .8, 5, 4); }
    addCol(cx - 10, cz - 10, cx + 10, cz + 10, 12);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .4; tree(cx + Math.cos(a) * 34, cz + Math.sin(a) * 34, rnd, true); }
  } else if (sp === 'showroom') {
    b.box(cx, Y0 + 7, cz - 36, 80, 14, 24, .86, .88, .92); b.box(cx, Y0 + 3, cz - 23.8, 78, 6, .3, .3, .45, .6, 0, false);
    b.box(cx, Y0 + 15.2, cz - 36, 56, 2.4, 3, ...GOLD, 1.5, false); b.box(cx, Y0 + 16.6, cz - 36, 50, .4, 1, 1, .9, .5, 1.5, false);
    addCol(cx - 40, cz - 48, cx + 40, cz - 24, 16);
    const mk = ['aurum', 'crimson', 'phantom', 'titan', 'viper'];
    for (let i = 0; i < 5; i++) { const x = cx - 32 + i * 16; b.cyl(x, .26, cz + 2, 5.2, .3, ...GOLD, .25, 16); b.cyl(x, .42, cz + 2, 4.6, .12, .12, .12, .14, 0, 16); DECOR.push({ k: mk[i], x, z: cz + 2, y: .5, yaw: -PI / 6 + i * .3 }); }
    for (let i = 0; i < 4; i++) tree(cx - 42 + i * 28, cz + 40, rnd, true);
  } else if (sp === 'hq') {
    tower(cx, cz + 18, 40, 40, 300, rnd, [.82, .78, .6], true); b.flat(cx, .17, cz - 26, 70, 44, .94, .9, .82); b.cyl(cx, .3, cz - 26, 3, .6, ...GOLD, .4, 12);
    for (let i = 0; i < 6; i++) b.cyl(cx - 25 + i * 10, 4, cz - 4, .5, 8, ...GOLD, .3, 8);
  } else if (sp === 'aurum') {
    tower(cx, cz, 46, 46, 190, rnd, [.2, .22, .28], true); tower(cx - 30, cz + 24, 22, 22, 70, rnd, TINTS[0], false);
  } else if (sp === 'exchange') {
    tower(cx, cz + 28, 44, 30, 140, rnd, [.4, .45, .55], true); b.flat(cx, .17, cz - 18, 60, 30, .92, .9, .85); for (let i = 0; i < 4; i++) b.cyl(cx - 21 + i * 14, 3.5, cz - 2, .6, 7, ...GOLD, .3, 8);
  } else if (sp === 'skyline') {
    b.cyl(cx, .17, cz, 42, .03, ...GOLD, .4, 28); b.cyl(cx, .19, cz, 38, .03, .15, .15, .18, 0, 28);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.cyl(cx + Math.cos(a) * 40, 5, cz + Math.sin(a) * 40, .9, 10, ...GOLD, 1.3, 8); b.sphere(cx + Math.cos(a) * 40, 10.4, cz + Math.sin(a) * 40, 1.1, 1.1, 1.1, 1, .85, .4, 1.8, 6, 4); }
  } else if (sp === 'mall') {
    b.box(cx, Y0 + 8, cz, 84, 16, 44, .86, .86, .9); b.box(cx, Y0 + 16.5, cz, 86, 1.2, 46, ...GOLD, .3, false); b.box(cx, Y0 + 19.5, cz - 22, 40, 4, 1.2, ...GOLD, 1.5, false);
    b.box(cx, Y0 + 4, cz + 22.1, 80, 8, .3, .25, .4, .55, 0, false); addCol(cx - 42, cz - 22, cx + 42, cz + 22, 20);
    for (let i = 0; i < 6; i++) tree(cx - 40 + i * 16, cz + 38, rnd, true);
  } else if (sp === 'park') {
    for (let i = 0; i < 14; i++) tree(cx + (rnd() - .5) * 84, cz + (rnd() - .5) * 84, rnd, false);
    b.cyl(cx, .2, cz, 11, .05, .2, .5, .8, .15, 16); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .7; b.box(cx + Math.cos(a) * 15, .6, cz + Math.sin(a) * 15, 3, .5, .8, .5, .35, .2, 0, false); }
  } else if (sp === 'helipad') {
    b.cyl(cx, .3, cz + 38, 14, .3, .25, .25, .28, 0, 24); b.cyl(cx, .46, cz + 38, 12, .06, ...GOLD, .6, 24);
    b.box(cx, .52, cz + 38, 1.2, .05, 9, .1, .1, .1, 0, false); b.box(cx - 3, .52, cz + 38, 1.2, .05, 9, .1, .1, .1, 0, false); b.box(cx + 3, .52, cz + 38, 1.2, .05, 9, .1, .1, .1, 0, false); b.box(cx, .52, cz + 38, 6, .05, 1.2, .1, .1, .1, 0, false);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.sphere(cx + Math.cos(a) * 14, .6, cz + 38 + Math.sin(a) * 14, .35, .35, .35, 1, .9, .5, 1.8, 5, 3); }
    tower(cx, cz - 24, 34, 26, 60, rnd, TINTS[4], true);
  } else if (sp === 'mansion') genMansion(cx, cz, b, rnd);
  else if (sp === 'tunnel') genTunnel(cx, cz, b, rnd);
  else if (d >= 420) {
    if (rnd() < .22) { b.box(cx, Y0 + 5, cz, 60, 10, 28, ...WHITE); b.box(cx, Y0 + 10.4, cz, 62, .8, 30, ...GOLD, .2, false); b.sphere(cx, Y0 + 12, cz, 7, 5, 7, ...GOLD, .2, 12, 6); addCol(cx - 31, cz - 15, cx + 31, cz + 15, 14); for (let i = 0; i < 5; i++) tree(cx - 36 + i * 18, cz + 32, rnd, true); }
    else for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) if (rnd() < .85) { house(cx + a * 30 + (rnd() - .5) * 4, cz + c * 30 + (rnd() - .5) * 4, rnd); if (rnd() < .5) tree(cx + a * 30 + 10, cz + c * 30 + 12, rnd, rnd() < .5); }
  } else if (d >= 300) {
    for (const s of subs) { if (rnd() < .2) { tree(cx + s[0], cz + s[1], rnd, true); continue; } tower(cx + s[0], cz + s[1], 26 + rnd() * 8, 26 + rnd() * 8, 30 + rnd() * 55, rnd, TINTS[(rnd() * TINTS.length) | 0], rnd() < .35); }
  } else {
    for (const s of subs) tower(cx + s[0], cz + s[1], 28 + rnd() * 10, 28 + rnd() * 10, 70 + rnd() * 90, rnd, TINTS[(rnd() * TINTS.length) | 0], rnd() < .4);
  }
}
function genMansion(cx, cz, b, rnd) {
  const z0 = cz - 46, z1 = cz + 46, x0 = cx - 46, x1 = cx + 46, w = 1.2, wh = 3.6;
  const wall = (x, z, sx, sz) => { b.box(x, Y0 + wh / 2, z, sx, wh, sz, .96, .94, .88, 0, false); b.box(x, Y0 + wh + .2, z, sx + .3, .4, sz + .3, ...GOLD, .2, false); addCol(x - sx / 2, z - sz / 2, x + sx / 2, z + sz / 2, wh + 1); };
  wall(cx, z1, 92, w); wall(x0, cz, w, 92); wall(x1, cz, w, 92); wall(cx - 27, z0, 38, w); wall(cx + 27, z0, 38, w);
  for (const s of [-1, 1]) { b.cyl(cx + s * 8.6, Y0 + 3.5, z0, 1, 7, ...GOLD, .3, 10); b.sphere(cx + s * 8.6, Y0 + 7.6, z0, 1.2, 1.2, 1.2, ...GOLD, .3, 8, 5); b.sphere(cx + s * 11, Y0 + 1.2, z0 + 3, 1, 1.2, 1.6, ...GOLD, .3, 6, 4); }
  b.box(cx, Y0 + 7, cz + 20, 66, 14, 24, .97, .95, .9); b.box(cx, Y0 + 14.4, cz + 20, 68, .9, 26, ...GOLD, .2, false); b.box(cx, Y0 + 3, cz + 7.9, 60, 6, .3, .3, .4, .55, 0, false);
  b.sphere(cx, Y0 + 15, cz + 20, 8, 7, 8, ...GOLD, .3, 14, 7); b.sphere(cx - 24, Y0 + 15, cz + 20, 4.5, 4.5, 4.5, ...GOLD, .3, 10, 6); b.sphere(cx + 24, Y0 + 15, cz + 20, 4.5, 4.5, 4.5, ...GOLD, .3, 10, 6);
  for (let i = -4; i <= 4; i++) b.cyl(cx + i * 6.5, Y0 + 5.5, cz + 6, .7, 11, .98, .97, .94, 0, 8);
  addCol(cx - 34, cz + 8, cx + 34, cz + 32, 18);
  b.cyl(cx, .6, cz - 14, 6, 1, .6, .55, .5, 0, 16); b.cyl(cx, 1.1, cz - 14, 5.4, .2, .15, .5, .8, .25, 16); addCol(cx - 6, cz - 20, cx + 6, cz - 8, 3);
  b.flat(cx, .18, cz - 28, 6, 36, .85, .8, .7); b.flat(cx, .18, cz - 14, 6, 30, .85, .8, .7);
  for (let i = 0; i < 8; i++) { tree(cx - 38 + (i % 2) * 76, cz - 30 + ((i / 2) | 0) * 22, rnd, i % 3 === 0); }
}
function genTunnel(cx, cz, b, rnd) {
  const L = 100, x0 = cx - L / 2, W = 8, h = 8;
  b.box(cx, Y0 + h / 2, cz - W - 1, L, h, 2, .45, .45, .48, 0, false); b.box(cx, Y0 + h / 2, cz + W + 1, L, h, 2, .45, .45, .48, 0, false); b.box(cx, Y0 + h + .8, cz, L + 2, 1.6, 2 * W + 4, .4, .4, .43, 0, false);
  addCol(x0, cz - W - 2, x0 + L, cz - W, h + 2); addCol(x0, cz + W, x0 + L, cz + W + 2, h + 2);
  b.flat(cx, .18, cz, L, 2 * W, .08, .08, .1);
  b.box(cx, Y0 + .2, cz - W + .1, L, .25, .15, .1, 1, 1, 2, false); b.box(cx, Y0 + .2, cz + W - .1, L, .25, .15, 1, .1, .8, 2, false);
  for (let i = 0; i < 9; i++) b.box(x0 + 6 + i * 11, Y0 + h - .1, cz, .6, .12, 6, 1, 1, .9, 2, false);
  for (const e of [x0 - .3, x0 + L + .3]) { b.box(e, Y0 + h + 2, cz, 1.4, 2.4, 2 * W + 6, ...GOLD, 1.6, false); }
  DECOR.push({ k: 'crimson', x: cx - 20, z: cz + 4, y: .17, yaw: PI / 2, tilt: 0 }, { k: 'aurum', x: cx + 10, z: cz - 4, y: .17, yaw: -PI / 2 }, { k: 'aurum', x: cx + 30, z: cz + 4, y: .17, yaw: PI / 2 });
  for (let a = 0; a < 5; a++) b.cyl(x0 + 10 + a * 20, 2, cz - 40, .5, 4, .3, .3, .35, 0, 6);
}
function genOutskirts() {
  const rnd = mulberry(4242);
  // airport
  { const b = B(0, -720); b.flat(0, .05, -720, 620, 42, .11, .11, .13);
    for (let x = -290; x < 300; x += 20) { b.flat(x, .06, -720, 9, .6, 1, 1, .95); }
    for (let x = -300; x <= 300; x += 20) { b.box(x, .3, -740.5, .5, .4, .5, .9, .9, 1, 1.9, false); b.box(x, .3, -699.5, .5, .4, .5, .9, .9, 1, 1.9, false); }
    const a = B(0, -610); a.flat(0, .05, -610, 520, 110, .55, .55, .58); a.flat(0, .06, -675, 30, 50, .5, .5, .52);
    for (const o of [[0, -660, 150, 26, 18], [-220, -650, 50, 30, 15], [-150, -650, 50, 30, 15], [220, -650, 50, 30, 15]]) { const t = B(o[0], o[1]); t.box(o[0], o[4] / 2, o[1], o[2], o[4], o[3], .85, .86, .9); t.box(o[0], o[4] + .3, o[1], o[2] + 1, .6, o[3] + 1, ...GOLD, .3, false); addCol(o[0] - o[2] / 2, o[1] - o[3] / 2, o[0] + o[2] / 2, o[1] + o[3] / 2, o[4] + 2); }
    b.cyl(150, 20, -640, 3, 40, .8, .8, .85, 0, 10); b.cyl(150, 43, -640, 6, 6, .3, .5, .7, .2, 10); b.sphere(150, 47, -640, 1, 1, 1, 1, .1, .1, 1.8, 5, 4); addCol(146, -644, 154, -636, 50);
    b.cyl(-300, .4, -600, 12, .3, .25, .25, .28, 0, 20); b.cyl(-300, .55, -600, 10, .06, ...GOLD, .6, 20); }
  // beach resort
  { for (const z of [-260, -140, 110, 230]) { const t = B(580, z); tower(580, z, 30, 30, 45 + rnd() * 30, rnd, [.95, .93, .88], true);
      t.flat(545, .2, z + 30, 26, 16, .2, .65, .85, .25); t.box(545, .1, z + 30, 28, .3, 18, .9, .88, .8, 0, false); for (let i = 0; i < 3; i++) { const ux = 530 + i * 12; t.cyl(ux, 1.6, z + 44, .08, 3.2, .8, .8, .8, 0, 4); t.cone(ux, 3.4, z + 44, 2, .8, i % 2 ? 1 : .9, i % 2 ? .3 : .9, i % 2 ? .3 : .9, 0, 8); } }
    for (let i = 0; i < 26; i++) { const z = -300 + i * 24; if (Math.abs(z) < 16) continue; tree(520 + rnd() * 20, z, rnd, true); }
    const b = B(650, 0); b.box(685, .3, 0, 72, .5, 5.5, .5, .35, .2, 0, false); for (let i = 0; i < 8; i++) { b.cyl(655 + i * 9, -.4, 2.6, .25, 2, .3, .2, .1, 0, 5); b.cyl(655 + i * 9, -.4, -2.6, .25, 2, .3, .2, .1, 0, 5); }
    b.box(700, .9, 18, 14, 1.3, 4.5, .97, .97, .97, 0, false); b.box(701, 2, 18, 6, 1.2, 3, .9, .9, .95, 0, false); b.box(695, 1.6, 18, 3, .2, 4.6, ...GOLD, .3, false); }
  // desert
  { const b0 = B(-700, 0);
    for (let i = 0; i < RACE_PTS.length - 1; i++) { const p = RACE_PTS[i], q = RACE_PTS[i + 1], n = Math.ceil(dist(p[0], p[1], q[0], q[1]) / 10); for (let k = 0; k < n; k++) { const t = k / n, x = lerp(p[0], q[0], t), z = lerp(p[1], q[1], t); B(x, z).flat(x, .03, z, 24, 24, .62, .5, .32); } }
    for (const p of RACE_PTS.slice(0, 6)) { const b = B(p[0], p[1]); b.cyl(p[0] - 14, 4, p[1], .6, 8, ...GOLD, .3, 8); b.cyl(p[0] + 14, 4, p[1], .6, 8, ...GOLD, .3, 8); b.box(p[0], 8.4, p[1], 29, .8, .8, ...GOLD, 1.4, false); }
    const far = (x, z, r) => { if (Math.abs(z - 560) < r * .9 + 40 || Math.abs(z - 700) < r * .9 + 70 || (z > 700 && x < 40) || (x > 380 && x < 700 && z > 300 && z < 560)) return false; /* keep dunes off highway, river, jungle, villas */ if (Math.abs(z) < r * .6 + 40 && x < -480) return false; for (const p of RACE_PTS) if (dist(x, z, p[0], p[1]) < 85 + r * .4) return false; return true; };
    let n = 0, tries = 0; while (n < 46 && tries++ < 400) { const side = rnd(), x = side < .6 ? -520 - rnd() * 520 : -480 + rnd() * 1200, z = side < .6 ? -520 + rnd() * 1040 : 520 + rnd() * 450, rx = 40 + rnd() * 50;
      if (zoneAt(x, z) !== 'desert' || !far(x, z, rx) || (x > 500)) continue; const t = .9 + rnd() * .12; B(x, z).sphere(x, 0, z, rx, 6 + rnd() * 9, rx * (.6 + rnd() * .4), .84 * t, .69 * t, .44 * t, 0, 12, 5); n++; }
    n = 0; tries = 0; while (n < 70 && tries++ < 600) { const x = -480 - rnd() * 560, z = -500 + rnd() * 1000; if (!far(x, z, 10)) continue; const b = B(x, z); if (rnd() < .5) { b.sphere(x, 0, z, 2 + rnd() * 3, 1.5 + rnd() * 2, 2 + rnd() * 3, .5, .42, .36, 0, 6, 4); } else { b.cyl(x, 2, z, .4, 4, .2, .5, .25, 0, 6); b.cyl(x - 1, 2.6, z, .25, 2, .2, .5, .25, 0, 5); } n++; } }
}
/* ---- minimap bake ---- */
function bakeMap() {
  const S2 = 1024, c = document.createElement('canvas'); c.width = c.height = S2; const g = c.getContext('2d'), k = S2 / (WORLD.half * 2), X = x => (x + WORLD.half) * k;
  g.fillStyle = '#c9a96a'; g.fillRect(0, 0, S2, S2); g.fillStyle = '#1f6f9a'; g.fillRect(X(WORLD.seaX), 0, S2, S2);
  g.fillStyle = '#e4d3a2'; g.fillRect(X(500), 0, (WORLD.seaX - 500) * k, S2); g.fillStyle = '#777a80'; g.fillRect(X(-340), X(-520) * 0 + 0, 680 * k, (WORLD.half - 520) * k);
  g.fillStyle = '#43474e'; g.fillRect(X(-490), X(-490), 980 * k, 980 * k);
  g.fillStyle = '#16171a';
  for (let l = -480; l <= 480; l += 120) { const main = l === 0; g.fillRect(X(l - 9), X(main ? -700 : -490), 18 * k, (main ? 1460 : 980) * k); g.fillRect(X(main ? -880 : -490), X(l - 9), (main ? 1520 : 980) * k, 18 * k); }
  g.fillStyle = '#9a8660'; for (let i = 0; i < RACE_PTS.length - 1; i++) { const p = RACE_PTS[i], q = RACE_PTS[i + 1]; g.strokeStyle = '#9a8660'; g.lineWidth = 24 * k; g.beginPath(); g.moveTo(X(p[0]), X(p[1])); g.lineTo(X(q[0]), X(q[1])); g.stroke(); }
  for (const f of MAPX) f(g, X, k);   // river / highway / jungle on the minimap
  for (const o of COL) { const w = o.x1 - o.x0, h = o.z1 - o.z0; if (w < 6 || h < 6) continue; g.fillStyle = o.h > 100 ? '#d6b25e' : o.h > 30 ? '#8e96a6' : '#6a7f5e'; g.fillRect(X(o.x0), X(o.z0), w * k, h * k); }
  MAP = { cv: c, k, half: WORLD.half };
}
