/* ===== World extras: river + bridge, jungle, highway, pools, helipads, crosswalks =====
   Everything here is built from simple boxes/cylinders using the same helpers as 05-world.js.
   Layout (z grows to the south):
     z =  560  Highway (6 lanes, median, barriers)      x -880 .. 640
     z ~  700  River (meanders), bridge on the x=0 road  x -900 .. 660 (flows into the sea)
     z >  745  Jungle (dense trees, dirt track, temple)  x -880 .. -30
*/
const MAPX = [];                       // little drawing functions run when the minimap is baked
const DOCKS = [[-60, 1], [120, -1], [-250, 1], [300, 1]];   // [x, bank side] where free speedboats are moored
const HELIPADS = [[590, 520], [-30, 790]];
const HWY = { z: 560, half: 20, x0: -880, x1: 640 };
const RIVER = { z: 700, w: 44, amp: 18, x0: -900, x1: 660 };
const riverZ = x => RIVER.z + RIVER.amp * Math.sin(x / 140);
const JUNGLE = { x0: -880, x1: -30, z0: 748, z1: 1060 };

/* swimming pool: white edge, bright water, loungers and umbrellas */
function pool(x, z, w, d, rnd) {
  const b = B(x, z);
  b.box(x, .12, z, w + 3, .24, d + 3, .93, .92, .88, 0, false);
  b.flat(x, .26, z, w, d, .1, .72, .95, .4);
  for (let i = 0; i < 4; i++) { const lx = x - w / 2 + 2 + i * (w - 4) / 3; b.box(lx, .5, z + d / 2 + 2.4, .9, .35, 2.2, 1, 1, 1, 0, false); }
  for (let i = 0; i < 2; i++) { const ux = x - w / 4 + i * w / 2; b.cyl(ux, 1.5, z - d / 2 - 2.2, .07, 3, .8, .8, .8, 0, 4); b.cone(ux, 3.2, z - d / 2 - 2.2, 1.9, .8, i ? 1 : .95, i ? .35 : .95, i ? .3 : .95, 0, 8); }
}

/* highway: wide asphalt, white lane dashes, yellow centre lines, concrete median + side barriers (gap at the x=0 crossing) */
function genHighway() {
  const z = HWY.z, h = HWY.half, gap = 13;
  for (let x = HWY.x0; x < HWY.x1; x += 100) { const x1 = Math.min(HWY.x1, x + 100); B((x + x1) / 2, z).flat((x + x1) / 2, .045, z, x1 - x, h * 2, .12, .12, .14); }
  for (let x = HWY.x0; x < HWY.x1; x += 14) {
    if (Math.abs(x + 3) < gap + 4) continue;
    for (const dz of [-13, -6.5, 6.5, 13]) B(x, z).flat(x + 3, .055, z + dz, 6, .3, .95, .95, .9);
  }
  for (let x = HWY.x0; x < HWY.x1; x += 100) { const x1 = Math.min(HWY.x1, x + 100), cx = (x + x1) / 2; if (x < -gap && x1 > -gap || x < gap && x1 > gap) continue;
    B(cx, z).flat(cx, .06, z - 1.2, x1 - x, .3, 1, .8, .1); B(cx, z).flat(cx, .06, z + 1.2, x1 - x, .3, 1, .8, .1); }
  // median + side barriers in pieces so the x=0 road can cross
  const barrier = (x0, x1, zc, hgt, sz, col) => { const b = B((x0 + x1) / 2, zc); b.box((x0 + x1) / 2, hgt / 2, zc, x1 - x0, hgt, sz, ...col, 0, false); addCol(x0, zc - sz / 2, x1, zc + sz / 2, hgt + .3); };
  for (const [a, c] of [[HWY.x0, -gap], [gap, HWY.x1]]) for (let x = a; x < c; x += 100) { const x1 = Math.min(c, x + 100);
    barrier(x, x1, z, 1.1, 1.4, [.72, .72, .74]); barrier(x, x1, z - h - .6, .9, .6, [.8, .8, .82]); barrier(x, x1, z + h + .6, .9, .6, [.8, .8, .82]); }
  for (let x = HWY.x0 + 20; x < HWY.x1; x += 60) { if (Math.abs(x) < 20) continue; lampPost(x, z); }
  // green direction-sign gantries
  for (const gx of [-420, 260]) { const b = B(gx, z); for (const s of [-1, 1]) b.cyl(gx, 4, z + s * (h + 3), .3, 8, .5, .5, .52, 0, 6); b.box(gx, 8.4, z, .6, .5, h * 2 + 6, .5, .5, .52, 0, false); b.box(gx, 7, z - 8, .4, 2.4, 9, .04, .42, .22, .5, false); b.box(gx, 7, z + 8, .4, 2.4, 9, .04, .42, .22, .5, false); addCol(gx - .5, z - h - 4, gx + .5, z - h - 2, 9); addCol(gx - .5, z + h + 2, gx + .5, z + h + 4, 9); }
  MAPX.push((g, X, k) => { g.fillStyle = '#2a2b30'; g.fillRect(X(HWY.x0), X(z - h), (HWY.x1 - HWY.x0) * k, h * 2 * k); });
}

/* river: smooth meander (4 m strips), 3 depth shades, foam + wet sand + grass banks, rocks, reeds, boats,
   walls so nobody walks into the water, and a bridge on the x=0 road. Moving ripples are drawn each frame (drawRiverRipples). */
function genRiver() {
  const seg = 4, bridgeHalf = 14, rnd = mulberry(77);
  for (let x = RIVER.x0; x < RIVER.x1; x += seg) {
    const cx = x + seg / 2, zc = riverZ(cx), W = RIVER.w, b = B(cx, zc), e = seg + .15;
    b.flat(cx, .012, zc, e, W + 22, .3, .5, .2);                                         // grass strip along the bank
    b.flat(cx, .016, zc, e, W + 10, .62, .55, .38);                                      // wet sand
    b.flat(cx, .03, zc, e, W + 1.6, .92, .95, .95, .3);                                  // foam line at the edge
    b.flat(cx, .034, zc, e, W - 1, .1, .5, .62, .12);                                    // shallow water (light)
    b.flat(cx, .038, zc, e, W * .62, .06, .38, .55, .12);                                // medium depth
    b.flat(cx, .042, zc, e, W * .3, .03, .24, .42, .1);                                  // deep centre (dark)
    if (((x - RIVER.x0) / seg) % 2 === 0 && Math.abs(cx) > bridgeHalf + 8) addCol(x, zc - W / 2, x + seg * 2, zc + W / 2, 2.5);
  }
  for (let x = RIVER.x0 + 6; x < RIVER.x1 - 10; x += 9) {                                // rocks + reeds on both banks
    if (Math.abs(x) < 22) continue; const zc = riverZ(x), side = rnd() < .5 ? -1 : 1, zb = zc + side * (RIVER.w / 2 + .5 + rnd() * 2), b = B(x, zb);
    if (rnd() < .5) b.sphere(x, 0, zb, .6 + rnd() * .9, .4 + rnd() * .5, .6 + rnd() * .8, .45 + rnd() * .1, .45 + rnd() * .1, .45, 0, 6, 4);
    else for (let k = 0; k < 4; k++) b.cyl(x + k * .35, .6, zb + (rnd() - .5) * .8, .04, 1.2 + rnd() * .6, .35, .5, .2, 0, 4);
  }
  for (let x = RIVER.x0 + 10; x < RIVER.x1 - 20; x += 26) { const zc = riverZ(x); if (Math.abs(x) < 30) continue; tree(x, zc - RIVER.w / 2 - 9 - rnd() * 4, rnd, true); tree(x + 12, zc + RIVER.w / 2 + 9 + rnd() * 4, rnd, true); }
  for (const bx of [-620, -310, -120, 180, 330, 520]) {                                   // wooden boats with sails, anchored in the water
    const zc = riverZ(bx) + (rnd() - .5) * 14, b = B(bx, zc), yaw = rnd() < .5;
    b.box(bx, .35, zc, 5.4, .7, 1.9, .5, .3, .14, 0, false); b.box(bx, .75, zc, 5, .12, 1.5, .62, .42, .2, 0, false);
    b.cyl(bx, 2.6, zc, .08, 4.4, .35, .22, .1, 0, 5); b.box(bx + (yaw ? .6 : -.6), 2.6, zc, 2, 3, .06, .96, .95, .9, 0, false);
  }
  for (const [dx, side] of DOCKS) { const zb = riverZ(dx) + side * (RIVER.w / 2 + 2.2), b = B(dx, zb);   // wooden jetty on the bank next to each boat
    b.box(dx, .22, zb, 9, .25, 3.6, .5, .34, .18, 0, false); for (const k of [-4, 4]) for (const s of [-1, 1]) b.cyl(dx + k, .6, zb + s * 1.6, .12, 1.2, .35, .24, .12, 0, 5); }
  const zc = riverZ(0), b = B(0, zc), z0 = zc - RIVER.w / 2 - 6, z1 = zc + RIVER.w / 2 + 6;   // bridge: railings, gold rail top, piers, lamps
  for (const s of [-1, 1]) { b.box(s * 9.6, .9, zc, .5, 1.1, z1 - z0, .8, .8, .84, 0, false); b.box(s * 9.6, 1.55, zc, .7, .2, z1 - z0, ...GOLD, .4, false); addCol(s * 9.6 - .3, z0, s * 9.6 + .3, z1, 1.6); }
  for (let t = z0 + 4; t < z1; t += 12) for (const s of [-1, 1]) { b.cyl(s * 7, .02, t, .8, .08, .3, .3, .33, 0, 5); lampPost(s * 9.6, t); }
  MAPX.push((g, X, k) => { g.strokeStyle = '#1f6f9a'; g.lineWidth = RIVER.w * k; g.lineJoin = 'round'; g.beginPath(); for (let x = RIVER.x0; x <= RIVER.x1; x += 20) { const px = X(x), pz = X(riverZ(x)); x === RIVER.x0 ? g.moveTo(px, pz) : g.lineTo(px, pz); } g.stroke(); });
}

/* moving ripples: light streaks that slide along the river near Sheru (called every frame from the render pass) */
function drawRiverRipples(ms) {
  const p = G.player, px = p.veh ? p.veh.x : p.x, pz = p.veh ? p.veh.z : p.z; if (Math.abs(pz - riverZ(px)) > 170) return;
  const t = performance.now() / 1000, base = Math.round(px / 10) * 10;
  for (let i = -14; i <= 14; i++) {
    const x = base + i * 10, zc = riverZ(x), ph = (t * .5 + i * .37) % 1, off = Math.sin(i * 12.9 + 4.1) * RIVER.w * .38;
    ms.reset().T(x + ph * 8, .05, zc + off).S(3.2 + Math.sin(i * 3.3) * 1.2, .01, .22); prim('cube', ms, [.85, .96, 1], .9, 0, .5, .5 * (1 - Math.abs(ph - .5) * 1.6));
  }
}

/* jungle: thousands of trees, bushes, a dirt track and a stone temple */
function genJungle() {
  const rnd = mulberry(9001), J = JUNGLE, trackZ = 810, templeX = -440, templeZ = 880;
  for (let gx = J.x0; gx < J.x1; gx += 60) for (let gz = J.z0 - 10; gz < J.z1; gz += 60) { const v = .85 + rnd() * .25; B(gx + 30, gz + 30).flat(gx + 30, .02, gz + 30, 60.2, 60.2, .1 * v, .3 * v, .09 * v); }
  for (let x = -30; x > J.x0; x -= 12) B(x, trackZ).flat(x, .03, trackZ, 12.2, 9, .45, .33, .2);                       // dirt track from the main road
  for (let z = J.z0; z < templeZ; z += 12) B(templeX, z).flat(templeX, .03, z, 8, 12.2, .45, .33, .2);                  // branch to the temple
  const clear = (x, z) => (Math.abs(z - trackZ) < 8) || (Math.abs(x - templeX) < 7 && z < templeZ) || (Math.abs(x - templeX) < 42 && Math.abs(z - templeZ) < 42);
  for (let x = J.x0 + 6; x < J.x1 - 4; x += 9) for (let z = J.z0 + 4; z < J.z1 - 4; z += 9) {
    const tx = x + (rnd() - .5) * 7, tz = z + (rnd() - .5) * 7; if (clear(tx, tz) || rnd() < .22) continue;
    const b = B(tx, tz), r = rnd();
    if (r < .62) { const h = 8 + rnd() * 7; b.cyl(tx, Y0 + h / 2, tz, .5 + rnd() * .3, h, .32, .22, .12, 0, 6);        // tall rainforest tree: trunk + 2-3 canopy blobs
      const gr = .08 + rnd() * .1; b.sphere(tx, Y0 + h + 1.5, tz, 4.6, 3.4, 4.6, gr, .34 + rnd() * .16, .1, 0, 8, 5); b.sphere(tx + 1.6, Y0 + h - .6, tz - 1, 3.2, 2.6, 3.2, gr, .3 + rnd() * .12, .1, 0, 7, 4);
      if (rnd() < .5) b.sphere(tx - 1.8, Y0 + h + .4, tz + 1.4, 3, 2.4, 3, gr + .02, .38, .12, 0, 7, 4); addCol(tx - .8, tz - .8, tx + .8, tz + .8, 20); }
    else if (r < .82) tree(tx, tz, rnd, true);                                                                          // palm
    else { b.sphere(tx, Y0 + .9, tz, 1.6, 1.1, 1.6, .1, .38 + rnd() * .12, .1, 0, 6, 4); b.sphere(tx + 1, Y0 + .6, tz + .8, 1, .8, 1, .14, .45, .12, 0, 5, 3); }   // bush (no collider)
  }
  // temple ruin: stepped stone pyramid with a gold top, pillars and a glowing relic
  { const b = B(templeX, templeZ), s = [.55, .52, .45];
    for (let i = 0; i < 4; i++) { const w = 30 - i * 7, y = i * 3 + 1.5; b.box(templeX, y, templeZ, w, 3, w, s[0] - i * .02, s[1] - i * .02, s[2] - i * .02); }
    addCol(templeX - 15, templeZ - 15, templeX + 15, templeZ + 15, 14);
    b.box(templeX, 13.5, templeZ, 6, 3, 6, ...GOLD, .4); b.sphere(templeX, 16.5, templeZ, 1.2, 1.2, 1.2, 1, .85, .3, 1.8, 8, 5);
    for (const [px, pz] of [[-21, -21], [21, -21], [-21, 21], [21, 21], [-21, 0], [21, 0]]) { b.cyl(templeX + px, 4, templeZ + pz, 1.1, 8, .6, .57, .5, 0, 8); addCol(templeX + px - 1.2, templeZ + pz - 1.2, templeX + px + 1.2, templeZ + pz + 1.2, 8); }
    BAGS.push({ x: templeX + 18, z: templeZ + 18, id: BAGS.length }, { x: templeX - 18, z: templeZ + 18, id: BAGS.length + 1 }); }
  MAPX.push((g, X, k) => { g.fillStyle = '#2f6a2a'; g.fillRect(X(J.x0), X(J.z0), (J.x1 - J.x0) * k, (J.z1 - J.z0) * k); g.fillStyle = '#8a6a3a'; g.fillRect(X(J.x0), X(trackZ - 4.5), (J.x1 - J.x0) * k, 9 * k); });
}

/* zebra crossings at every city intersection */
function genCrosswalks() {
  const hw = WORLD.rw / 2;
  for (let a = -480; a <= 480; a += 120) for (let c = -480; c <= 480; c += 120) for (const s of [-1, 1]) for (let i = -3; i <= 3; i++) {
    B(a, c).flat(a + s * (hw + 3), .055, c + i * 2.3, 3.2, 1.1, .95, .95, .92);   // crossing on the arm along x
    B(a, c).flat(a + i * 2.3, .055, c + s * (hw + 3), 1.1, 3.2, .95, .95, .92);   // crossing on the arm along z
  }
}

/* helipads with a parked helicopter each (the heli itself is created in startGame) */
function genHelipads() {
  for (const [x, z] of HELIPADS) { const b = B(x, z); b.cyl(x, .15, z, 13, .3, .25, .25, .28, 0, 24); b.cyl(x, .32, z, 11.5, .06, ...GOLD, .7, 24); b.box(x, .36, z, 1, .05, 8, 1, 1, 1, .8, false); b.box(x, .36, z, 6, .05, 1, 1, 1, 1, .8, false); }
}

function genNature() {
  genHighway(); genRiver(); genJungle(); genCrosswalks(); genHelipads();
  const rnd = mulberry(31);
  pool(400, 394, 22, 10, rnd); pool(440, 394, 22, 10, rnd);                           // mansion pools (mansion at 420,420)
  for (const z of [330, 390, 450]) { house(590, z, rnd); pool(558, z, 14, 8, rnd); }  // beach villas, each with a pool
}
