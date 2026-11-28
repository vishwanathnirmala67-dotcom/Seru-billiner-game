/* =====================================================================
   METRO  (05-world3.js)
   Line 1 "Red Line"  : ELEVATED train on a bridge (viaduct) over the main road, 3 stations.
   Line 2 "Blue Line" : UNDERGROUND train in a tunnel hall (desert), 2 stations.
   How to use in game: walk to a station sign (glowing beam) → press E → you ride the train.
   While riding: press F at a stop to get off.
   ===================================================================== */
const METRO_FARE = 20;
const METRO = {
  lines: [
    { id: 'L1', name: 'Red Line (Elevated)', z: 0, y: 10.2, col: [.9, .12, .12], under: false,
      st: [{ x: -420, n: 'West Gate' }, { x: -180, n: 'Golden Mall' }, { x: 300, n: 'East End' }] },
    { id: 'L2', name: 'Blue Line (Underground)', z: -300, y: .1, col: [.15, .45, 1], under: true,
      st: [{ x: -780, n: 'Plaza Underground', up: { x: -60, z: -14 } }, { x: -620, n: 'Airport Underground', up: { x: -13, z: -500 } }] }
  ]
};
// where Sheru lands when he gets off + where the street entrance is
for (const L of METRO.lines) for (const s of L.st) { s.exit = L.under ? { x: s.x, z: L.z - 5.2 } : { x: s.x, z: -13.5 }; }
const TRAINS = [];     // one moving train per line
const CAR_LEN = 16;    // one metro coach (3 coaches per train)

/* ---------- build the static world (stations, bridge, tunnel) ---------- */
function genMetro() {
  const CON = [.56, .56, .6], DK = [.2, .2, .23];
  const L1 = METRO.lines[0], L2 = METRO.lines[1];
  // --- elevated bridge: deck, edge walls, two rails, power poles
  for (let x = L1.st[0].x - 90; x < L1.st[2].x + 90; x += 40) {
    const xc = x + 20, b = B(xc, 0);
    b.box(xc, 9.6, 0, 40.2, 1.2, 8, ...CON, 0, false);                                                       // concrete deck
    for (const s of [-1, 1]) { b.box(xc, 10.7, s * 3.85, 40.2, .9, .3, .7, .7, .72, 0, false); b.box(xc, 10.35, s * .75, 40.2, .14, .12, .35, .35, .38, 0, false); }   // wall + rail
    b.box(xc, 10.27, 0, 40.2, .06, 4, .12, .12, .14, 0, false);                                              // dark track bed
  }
  for (let x = L1.st[0].x - 90; x < L1.st[2].x + 90; x += 30) {
    if (Math.abs(((x % 120) + 120) % 120) < 14 || Math.abs(((x % 120) + 120) % 120 - 120) < 14) continue;   // no pillar in the middle of a crossroad
    const b = B(x, 0); b.cyl(x, 4.5, 0, .8, 9, ...CON, 0, 8); b.box(x, 9.0, 0, 2.6, .6, 6, ...CON, 0, false); addCol(x - .9, -.9, x + .9, .9, 9);
  }
  for (let x = L1.st[0].x - 80; x < L1.st[2].x + 80; x += 30) { const b = B(x, 0); b.cyl(x, 12.4, 3.6, .08, 4.4, .4, .4, .45, 0, 5); b.box(x, 14.5, 3.0, .1, .1, 1.4, .4, .4, .45, 0, false); }
  // --- elevated stations
  for (const s of L1.st) {
    const b = B(s.x, 0), c = L1.col;
    b.box(s.x, 9.95, 0, 58, .5, 15, .72, .72, .75, 0, false);                                              // wide platform slab
    b.box(s.x, 15.2, 0, 60, .5, 16.4, .88, .88, .92, 0, false);                                            // roof
    b.box(s.x, 14.85, -8.2, 60, .35, .25, ...c, .8, false); b.box(s.x, 14.85, 8.2, 60, .35, .25, ...c, .8, false);   // coloured roof edge
    for (let k = -24; k <= 24; k += 12) for (const z of [-7, 7]) b.box(s.x + k, 12.6, z, .5, 5.2, .5, .75, .75, .8, 0, false);   // roof columns
    for (const z of [-7.4, 7.4]) b.box(s.x, 11.4, z, 58, 1.0, .15, .5, .75, .95, .5, false);              // glass safety screen
    b.box(s.x, 13.6, -8.3, 16, 1.9, .25, ...c, .9, false);                                                 // big name board (red glowing)
    b.box(s.x, 13.6, 8.3, 16, 1.9, .25, ...c, .9, false);
    for (let k = -18; k <= 18; k += 9) b.box(s.x + k, 10.5, 5.6, 2.2, .45, .6, .3, .2, .1, 0, false);     // benches
    // street level: lift tower + ticket kiosk (glowing beam marks the spot)
    b.box(s.x + 24, 6, -12.6, 4, 12, 3.4, .5, .72, .9, .45, false); b.box(s.x + 24, 12.2, -12.6, 4.6, .5, 4, ...CON, 0, false);
    b.box(s.x + 24, 10, -9.9, 3.6, 2.2, .2, .3, .9, .5, 0, false);
    b.box(s.x, 1.6, -13.4, 9, 3.2, 3.2, .85, .85, .9, 0, false); b.box(s.x, 3.4, -13.4, 9.6, .4, 3.8, ...c, .5, false); b.box(s.x, 2.2, -11.7, 6, 1.2, .2, .1, .3, .5, .6, false);
    addCol(s.x - 4.5, -15, s.x + 4.5, -11.8, 3.5); addCol(s.x + 22, -14.4, s.x + 26, -10.8, 12);
  }
  // --- underground tunnel hall (sealed hall in the west desert with 2 platforms)
  const x0 = L2.st[0].x - 70, x1 = L2.st[1].x + 70, zc = L2.z;
  for (let x = x0; x < x1; x += 45) {
    const w = Math.min(45, x1 - x), xc = x + w / 2, b = B(xc, zc);
    b.box(xc, .05, zc, w + .1, .1, 18, .2, .2, .23, 0, false);                                             // floor
    for (const s of [-1, 1]) { b.box(xc, .6, zc + s * 5.6, w + .1, 1.0, 5.6, .6, .6, .62, 0, false); b.box(xc, 1.14, zc + s * 3.0, w + .1, .1, .3, 1, .85, .1, .4, false);   // platform + yellow safety line
      b.box(xc, 3.6, zc + s * 9.2, w + .1, 7.2, .4, .78, .76, .7, 0, false); b.box(xc, 5.6, zc + s * 8.9, w + .1, .25, .25, ...L2.col, .9, false); }   // tiled wall + blue stripe
    b.box(xc, 7.4, zc, w + .1, .4, 19, .32, .32, .36, 0, false);                                           // ceiling
    for (const s of [-1, 1]) b.box(xc, 7.1, zc + s * 4, w + .1, .1, .6, 1, .96, .85, 1.3, false);         // light strips
    for (const s of [-1, 1]) b.box(xc, .22, zc + s * .75, w + .1, .1, .12, .35, .35, .38, 0, false);       // rails
    for (let k = x; k < x + w; k += 18) for (const s of [-1, 1]) b.box(k, 3.8, zc + s * 7, .7, 6.8, .7, .7, .7, .74, 0, false);   // pillars
  }
  { const b = B(x0, zc); b.box(x0 - .2, 3.7, zc, .5, 7.4, 19, .5, .5, .55, 0, false); const b2 = B(x1, zc); b2.box(x1 + .2, 3.7, zc, .5, 7.4, 19, .5, .5, .55, 0, false); }
  addCol(x0 - .6, zc - 9.6, x0 + .1, zc + 9.6, 8); addCol(x1 - .1, zc - 9.6, x1 + .6, zc + 9.6, 8);
  for (let x = x0; x < x1; x += 40) { addCol(x, zc - 9.6, x + 40, zc - 9, 8); addCol(x, zc + 9, x + 40, zc + 9.6, 8); }
  for (const s of L2.st) { const b = B(s.x, zc); for (const z of [-1, 1]) b.box(s.x, 5.0, zc + z * 8.6, 14, 1.5, .2, ...L2.col, 1, false); }   // glowing station name boards
  // street entrances (stairs down) for the underground line
  for (const s of L2.st) { const b = B(s.up.x, s.up.z); b.box(s.up.x, 1.5, s.up.z, 5, 3, 4, .2, .2, .25, 0, false); b.box(s.up.x, 3.2, s.up.z, 5.6, .4, 4.6, ...L2.col, .9, false); b.box(s.up.x, 1.2, s.up.z + 2.05, 2.6, 2.2, .1, .02, .02, .03, 0, false); addCol(s.up.x - 2.5, s.up.z - 2, s.up.x + 2.5, s.up.z + 2, 3.4); }
}

/* ---------- interact spots (added to MARKS in 12-main.js) ---------- */
function metroMarks(MK) {
  const L1 = METRO.lines[0], L2 = METRO.lines[1];
  L1.st.forEach((s, i) => MK.push({ x: s.x, z: -9.4, r: 7, t: 'E — Board ' + L1.name + ' · ' + s.n + ' ($' + METRO_FARE + ')', a: () => metroBoard(0, i) }));
  L2.st.forEach((s, i) => {
    MK.push({ x: s.up.x, z: s.up.z + 3.4, r: 5, t: 'E — Metro stairs down: ' + s.n, a: () => metroTeleport(s.exit.x, s.exit.z, 'Underground: ' + s.n) });
    MK.push({ x: s.x, z: L2.z - 4.9, r: 6, t: 'E — Board ' + L2.name + ' · ' + s.n + ' ($' + METRO_FARE + ')', a: () => metroBoard(1, i) });
    MK.push({ x: s.x + 22, z: L2.z - 5, r: 4, t: 'E — Stairs up to the street', a: () => metroTeleport(s.up.x, s.up.z + 5, 'Street level') });
  });
}
function metroTeleport(x, z, msg) { const p = G.player; p.x = x; p.z = z; p.y = 0; p.vx = p.vz = 0; playSfx('door'); toast(msg, 'good'); }

/* ---------- trains: run back and forth, stop 8 s at each station ---------- */
function initMetro() { TRAINS.length = 0; G.ride = null; for (const L of METRO.lines) TRAINS.push({ L, x: L.st[0].x, dir: 1, v: 0, tgt: 1, at: 0, state: 'stop', t: 4 }); }
function updateMetro(dt) {
  for (const T of TRAINS) {
    const st = T.L.st;
    if (T.state === 'stop') { T.t -= dt; T.v = 0; if (T.t <= 0) { T.dir = T.at === st.length - 1 ? -1 : T.at === 0 ? 1 : T.dir; T.tgt = T.at + T.dir; T.state = 'run'; if (dist(T.x, T.L.z, G.player.x, G.player.z) < 220) playSfx('horn'); } }
    else {
      const tx = st[T.tgt].x, d = (tx - T.x) * T.dir, a = 3.2;
      T.v += clamp(Math.min(22, Math.sqrt(2 * a * Math.max(d, 0)) + .8) - T.v, -a * 2 * dt, a * dt);       // speed up, then slow down smoothly before the station
      T.x += T.dir * T.v * dt;
      if ((tx - T.x) * T.dir < .3) { T.x = tx; T.at = T.tgt; T.state = 'stop'; T.t = 9; T.v = 0; if (G.ride && G.ride.T === T) playSfx('door'); }
    }
  }
  const r = G.ride; if (r) { const T = r.T, p = G.player; p.x = T.x; p.z = T.L.z; p.y = T.L.y + .78; p.vx = p.vz = p.vy = 0; p.onGround = true; p.yaw = T.dir > 0 ? PI / 2 : -PI / 2; }
}
function metroBoard(li, si) {
  if (G.ride) return; if (S.cash < METRO_FARE) { toast('Metro ticket costs $' + METRO_FARE, 'bad'); return; }
  S.cash -= METRO_FARE; const T = TRAINS[li]; G.ride = { T }; playSfx('door'); toast('🚇 Welcome aboard the ' + T.L.name, 'good');
}
function metroGetOff() {
  const r = G.ride; if (!r) return; const T = r.T; if (T.state !== 'stop') { toast('Wait until the train stops', 'bad'); return; }
  const s = T.L.st[T.at], p = G.player; G.ride = null; p.x = s.exit.x; p.z = s.exit.z; p.y = 0; p.vy = 0; p.onGround = true; playSfx('door'); toast('Got off at ' + s.n, 'good');
}
function metroPrompt() {   // text for the bottom prompt while riding
  const T = G.ride.T, st = T.L.st; return T.state === 'stop' ? { t: 'F — Get off at ' + st[T.at].n, a: metroGetOff } : { t: '🚇 ' + T.L.name + ' → next stop: ' + st[T.tgt].n, a: () => { } };
}

/* ---------- draw the trains ---------- */
function drawMetro(ms, px, pz, night) {
  for (const T of TRAINS) {
    if (Math.abs(T.x - px) > 420 || Math.abs(T.L.z - pz) > 420) continue;
    const y = T.L.y, c = T.L.col, yaw = T.dir > 0 ? PI / 2 : -PI / 2;
    for (let k = -1; k <= 1; k++) {
      ms.reset().T(T.x + k * (CAR_LEN + .7) * T.dir, y, T.L.z).RY(yaw);
      const P = (kind, x, yy, z, sx, sy, sz, col, sp, me, em, al) => { ms.push().T(x, yy, z).S(sx, sy, sz); prim(kind, ms, col, sp, me, em, al); ms.pop(); };
      P('cube', 0, .95, 0, 3.0, 1.2, CAR_LEN, [.93, .93, .95], .8, .3, 0);                                   // lower body
      P('cube', 0, 1.0, 0, 3.05, .3, CAR_LEN, c, .6, .3, .15);                                              // coloured stripe
      P('cube', 0, 1.95, 0, 2.96, .95, CAR_LEN - 1, [.12, .28, .45], .9, .6, .12 + night * .7, .5);          // glass windows (see-through)
      for (let z = -7; z <= 7; z += 3.5) P('cube', 0, 1.95, z, 3.02, .95, .22, [.93, .93, .95], .7, .3, 0);   // window frames
      P('cube', 0, 2.65, 0, 3.0, .4, CAR_LEN, [.9, .9, .93], .8, .3, 0); P('cube', 0, 3.0, 0, 1.6, .3, 6, [.5, .5, .55], .5, .5, 0);   // roof + AC box
      P('cube', 0, .6, 0, 2.8, .12, CAR_LEN - .4, [.3, .3, .34], .3, 0, 0);                                  // floor
      for (const s of [-1, 1]) for (let z = -6; z <= 6; z += 3) P('cube', s * 1.05, .95, z, .6, .45, 1.8, c, .5, 0, 0);   // seats
      for (const z of [-5.5, 5.5]) P('cube', 0, .3, z, 2.2, .5, 3, [.1, .1, .12], .3, .5, 0);                // bogies (wheels)
      if (k === 1) { P('cube', 0, 1.2, CAR_LEN / 2 + .02, 1.9, .5, .1, [.1, .1, .12], .5, 0, 0); for (const s of [-1, 1]) P('sphere', s * 1.0, 1.0, CAR_LEN / 2 + .1, .22, .22, .22, [1, 1, .85], .2, 0, 1.2 + night); }   // front lights
      if (k === -1) for (const s of [-1, 1]) P('sphere', s * 1.0, 1.0, -CAR_LEN / 2 - .1, .2, .2, .2, [1, .05, .05], .2, 0, 1.2);                                      // tail lights
    }
  }
}
