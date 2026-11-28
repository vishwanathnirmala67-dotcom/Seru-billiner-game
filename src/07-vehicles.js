/* ===== Luxury vehicles (original fictional designs) + physics ===== */
const GL_ = [.04, .06, .1], BLK = [.05, .05, .06], CHR = [.82, .84, .88], RED = [1, .05, .05], HL = [1, .98, .85];
function cp(p, x, y, z, sx, sy, sz, c, sp = .3, me = 0, em = 0, rx = 0, ry = 0, rz = 0) { return [p, x, y, z, sx, sy, sz, rx, ry, rz, c, sp, me, em]; }
function mkSuper(L, W, gold, wing) {
  const g = gold ? GOLD : BLK, P = [];
  P.push(cp('cube', 0, .45, 0, W, .4, L, 'b', .8, .5), cp('cube', 0, .6, L * .3, W * .94, .13, L * .36, 'b', .8, .5, 0, -.1), cp('cube', 0, .86, -.15, W * .78, .38, L * .36, GL_, .9, .8),
    cp('cube', 0, 1.07, -.2, W * .66, .05, L * .26, 'b', .8, .5), cp('cube', 0, .9, L * .12, W * .76, .04, L * .22, GL_, .9, .8, 0, .8), cp('cube', 0, .7, -L * .36, W * .94, .2, L * .26, 'b', .8, .5),
    cp('cube', -W / 2 - .01, .5, -.4, .04, .18, .9, BLK), cp('cube', W / 2 + .01, .5, -.4, .04, .18, .9, BLK),
    cp('cube', -W * .3, .55, L / 2 - .02, .4, .08, .1, HL, .5, 0, 1), cp('cube', W * .3, .55, L / 2 - .02, .4, .08, .1, HL, .5, 0, 1), cp('cube', 0, .7, -L / 2, W * .8, .07, .06, RED, 0, 0, 1),
    cp('cube', 0, .68, L * .3, .16, .02, L * .34, g, .8, .9, .2, -.1));
  if (wing) P.push(cp('cube', 0, 1.02, -L * .47, W * .98, .06, .5, g, .8, .8), cp('cube', -W * .3, .88, -L * .45, .06, .3, .3, BLK), cp('cube', W * .3, .88, -L * .45, .06, .3, .3, BLK));
  return P;
}
function mkLux(L, W) {
  return [cp('cube', 0, .62, 0, W, .7, L, 'b', .85, .6), cp('cube', 0, 1.2, -.3, W * .9, .55, L * .5, GL_, .9, .8), cp('cube', 0, 1.5, -.3, W * .92, .08, L * .52, 'b', .85, .6),
    cp('cube', 0, .72, L / 2 + .02, W * .42, .6, .08, CHR, .9, 1), cp('sphere', 0, 1.1, L / 2 - .3, .18, .22, .18, GOLD, 1, 1, .2), cp('cube', 0, .98, L / 2 - .5, W * .9, .04, .04, GOLD, .9, 1, .1),
    cp('cube', -W * .36, .8, L / 2 - .02, .35, .12, .1, HL, .5, 0, 1), cp('cube', W * .36, .8, L / 2 - .02, .35, .12, .1, HL, .5, 0, 1), cp('cube', 0, .85, -L / 2, W * .85, .1, .06, RED, 0, 0, 1),
    cp('cube', -W / 2 - .01, .6, 0, .03, .05, L * .9, GOLD, .9, 1), cp('cube', W / 2 + .01, .6, 0, .03, .05, L * .9, GOLD, .9, 1), cp('cube', 0, .3, 0, W * .96, .2, L * .96, BLK)];
}
function mkSuv(L, W) {
  return [cp('cube', 0, .85, 0, W, .9, L, 'b', .7, .4), cp('cube', 0, 1.55, -.25, W * .93, .7, L * .66, GL_, .9, .8), cp('cube', 0, 1.93, -.25, W * .94, .06, L * .67, 'b', .7, .4),
    cp('cube', -W * .4, 1.99, -.25, .05, .06, L * .6, GOLD, .9, 1), cp('cube', W * .4, 1.99, -.25, .05, .06, L * .6, GOLD, .9, 1), cp('cube', 0, .6, L / 2 + .1, W * .9, .3, .2, BLK), cp('cube', 0, .95, L / 2 + .02, W * .5, .35, .06, BLK, .6, .6),
    cp('cube', -W * .38, 1.0, L / 2 - .02, .35, .16, .1, HL, .5, 0, 1), cp('cube', W * .38, 1.0, L / 2 - .02, .35, .16, .1, HL, .5, 0, 1), cp('cube', 0, 1.05, -L / 2, W * .85, .12, .06, RED, 0, 0, 1)];
}
function mkBike() {
  return [cp('cube', 0, .55, 0, .26, .3, 1.1, 'b', .8, .6), cp('sphere', 0, .85, .2, .34, .3, .6, 'b', .9, .7), cp('cube', 0, .84, -.45, .3, .08, .7, BLK), cp('cube', 0, .5, .72, .08, .8, .08, CHR, .9, 1, 0, .3),
    cp('cube', 0, 1.1, .6, .75, .05, .05, BLK), cp('sphere', 0, .98, .75, .2, .2, .12, HL, .6, 0, 1), cp('cube', .18, .35, -.4, .1, .1, .8, CHR, .9, 1), cp('cube', 0, .85, -.9, .12, .08, .05, RED, 0, 0, 1), cp('cube', 0, .3, 0, .3, .25, .5, GOLD, .9, 1, .1)];
}
function mkHeli() {
  return [cp('sphere', 0, 1.2, 0, 2, 1.9, 5, 'b', .8, .6), cp('sphere', 0, 1.4, 1.3, 1.7, 1.3, 2, GL_, .95, .9), cp('cube', 0, 1.5, -3.8, .36, .46, 4.4, 'b', .7, .5), cp('cube', 0, 2.0, -5.7, .1, 1.1, .9, 'b', .7, .5),
    cp('cube', 0, 2.3, 0, .24, .5, .24, BLK), cp('cube', -.95, .12, 0, .1, .1, 3.4, BLK), cp('cube', .95, .12, 0, .1, .1, 3.4, BLK), cp('cube', -.9, .5, .8, .08, .8, .08, BLK), cp('cube', .9, .5, .8, .08, .8, .08, BLK),
    cp('cube', -.9, .5, -.8, .08, .8, .08, BLK), cp('cube', .9, .5, -.8, .08, .8, .08, BLK), cp('cube', 0, 1.1, 0, 2.05, .12, 3.2, GOLD, .9, 1, .1), cp('sphere', 0, .5, 2.1, .3, .2, .3, HL, .5, 0, 1)];
}
function mkJet() {
  return [cp('cyl', 0, 1.1, 0, 1.9, 9, 1.9, 'b', .8, .5, 0, PI / 2), cp('cone', 0, 1.1, 5.7, 1.9, 2.4, 1.9, 'b', .8, .5, 0, PI / 2), cp('cube', 0, 1.35, 3.0, 1.55, .5, 1.6, GL_, .95, .9, 0, .4),
    cp('cube', 0, .55, -.5, 9.5, .1, 1.9, 'b', .7, .5), cp('cube', 0, 2.3, -4.2, .12, 2.4, 1.5, 'b', .7, .5), cp('cube', 0, 1.3, -4.2, 3.6, .08, .9, 'b', .7, .5),
    cp('cyl', -1.9, .5, -1.0, .8, 2.2, .8, CHR, .9, 1, 0, PI / 2), cp('cyl', 1.9, .5, -1.0, .8, 2.2, .8, CHR, .9, 1, 0, PI / 2), cp('cube', 0, 1.1, 0, 1.95, .14, 8, GOLD, .9, 1, .1),
    cp('cube', -4.7, .62, -.5, .1, .1, .5, RED, 0, 0, 1), cp('cube', 4.7, .62, -.5, .1, .1, .5, [.1, 1, .2], 0, 0, 1), cp('cube', 0, .3, 3.2, .12, .8, .12, BLK), cp('cube', -1.1, .3, -.8, .12, .8, .12, BLK), cp('cube', 1.1, .3, -.8, .12, .8, .12, BLK),
    cp('cyl', 0, .08, 3.2, .35, .15, .35, BLK, .1, 0, 0, 0, 0, PI / 2), cp('cyl', -1.1, .08, -.8, .4, .2, .4, BLK, .1, 0, 0, 0, 0, PI / 2), cp('cyl', 1.1, .08, -.8, .4, .2, .4, BLK, .1, 0, 0, 0, 0, PI / 2)];
}
const wh4 = (W, wb, r, w) => [[-W / 2 + w / 2, r, wb / 2, 1], [W / 2 - w / 2, r, wb / 2, 1], [-W / 2 + w / 2, r, -wb / 2, 0], [W / 2 - w / 2, r, -wb / 2, 0]];
const MAX_SPEED = 55.5; // metres/second = 200 km/h, no car or bike goes faster
const VEH = {
  cruiser: { name: 'City Cruiser', cls: 'Sedan', price: 0, lvl: 1, kind: 'car', max: 38, acc: 14, brake: 26, steer: .6, grip: 7, L: 4.4, W: 1.85, wb: 2.7, wr: .33, ww: .24, col: [.85, .85, .88], parts: mkLux(4.4, 1.85).slice(0, 9), wheels: wh4(1.85, 2.7, .33, .24), desc: 'Reliable starter car' },
  titan: { name: 'Titan Royale SUV', cls: 'SUV', price: 250e3, lvl: 2, kind: 'car', max: 46, acc: 16, brake: 30, steer: .5, grip: 6.5, L: 5, W: 2.1, wb: 3, wr: .48, ww: .32, col: [.1, .1, .12], parts: mkSuv(5, 2.1), wheels: wh4(2.1, 3, .48, .32), desc: 'Armored luxury off-roader' },
  crimson: { name: 'Crimson GT', cls: 'Sports', price: 450e3, lvl: 2, kind: 'car', max: 55, acc: 21, brake: 34, steer: .55, grip: 7.5, L: 4.3, W: 1.85, wb: 2.6, wr: .34, ww: .26, col: [.8, .04, .06], parts: mkSuper(4.3, 1.85, false, true), wheels: wh4(1.85, 2.6, .34, .26), desc: 'Italian-style grand tourer' },
  phantom: { name: 'Imperial Phantom', cls: 'Luxury', price: 900e3, lvl: 4, kind: 'car', max: 52, acc: 17, brake: 28, steer: .5, grip: 6, L: 5.4, W: 2, wb: 3.3, wr: .4, ww: .28, col: [.05, .05, .07], parts: mkLux(5.4, 2), wheels: wh4(2, 3.3, .4, .28), desc: 'Whisper-quiet royal limousine' },
  aurum: { name: 'Aurum Veloce', cls: 'Supercar', price: 1.2e6, lvl: 3, kind: 'car', max: 55, acc: 26, brake: 38, steer: .5, grip: 8.5, L: 4.6, W: 1.95, wb: 2.7, wr: .36, ww: .3, col: [.95, .65, .08], parts: mkSuper(4.6, 1.95, true, true), wheels: wh4(1.95, 2.7, .36, .3), desc: 'Gold-wedge hypercar, 266 km/h' },
  viper: { name: 'Gold Viper', cls: 'Motorcycle', price: 120e3, lvl: 1, kind: 'bike', max: 55, acc: 25, brake: 30, steer: .7, grip: 6, L: 2.1, W: .7, wb: 1.5, wr: .36, ww: .14, col: [.9, .62, .1], parts: mkBike(), wheels: [[0, .36, .75, 1], [0, .36, -.75, 0]], desc: 'Nimble sport bike' },
  skylion: { name: 'Skylion X', cls: 'Helicopter', price: 60e6, lvl: 6, kind: 'heli', max: 45, acc: 0, L: 5, W: 2.2, col: [.96, .96, .98], parts: mkHeli(), wheels: [], desc: 'Executive helicopter' },
  jet: { name: 'Sheru Jet One', cls: 'Private Jet', price: 900e6, lvl: 9, kind: 'jet', max: 110, acc: 0, L: 9, W: 9, col: [.97, .97, .98], parts: mkJet(), wheels: [], desc: 'Long-range private jet' }
};
const TRAFFIC_KEYS = ['cruiser', 'titan', 'crimson', 'phantom', 'pickup', 'rick', 'cargo', 'bus', 'rick', 'pickup']; // cars on the roads (variety!)
const TRAFFIC_COLS = [[.9, .9, .92], [.05, .05, .07], [.5, .5, .55], [.7, .1, .1], [.1, .2, .5], [.85, .75, .5], [.15, .35, .2]];
const VEHS = []; // world vehicles
function mkVeh(key, x, z, yaw, col, driver) {
  const d = VEH[key], v = { key, def: d, x, y: 0, z, yaw: yaw || 0, pitch: 0, roll: 0, vx: 0, vz: 0, vy: 0, speed: 0, steer: 0, spin: 0, rotor: 0, thr: 0, col: col || d.col, driver: driver || null, ai: null, owned: false, air: false };
  VEHS.push(v); return v;
}
function vehRadius(v) { return v.def.kind === 'heli' ? 3.3 : v.def.kind === 'jet' ? 4.5 : v.def.W * .5 + .15; }
function vehCircles(v) { const d = v.def; if (d.kind === 'heli' || d.kind === 'jet') return [[0, 0]]; const o = d.L / 2 - d.W / 2 - .1, s = Math.sin(v.yaw), c = Math.cos(v.yaw); return [[s * o, c * o], [-s * o, -c * o]]; }
const _e = { x: 0, z: 0, nx: 0, nz: 0 };
function vehCollideWorld(v, dt) {
  const r = vehRadius(v), cs = vehCircles(v); let worst = 0;
  for (const c of cs) { _e.x = v.x + c[0]; _e.z = v.z + c[1]; const ox = _e.x, oz = _e.z;
    if (collide(_e, r, v.y)) { v.x += _e.x - ox; v.z += _e.z - oz; const vn = v.vx * _e.nx + v.vz * _e.nz; if (vn < 0) { v.vx -= vn * _e.nx * 1.25; v.vz -= vn * _e.nz * 1.25; worst = Math.max(worst, -vn); } } }
  if (clampWorld(v) && v.def.kind !== 'heli' && v.def.kind !== 'jet') { v.vx *= .5; v.vz *= .5; }
  return worst;
}
function vehBump(a, b) {
  if (a.def.kind === 'heli' || b.def.kind === 'heli' || a.def.kind === 'jet' || b.def.kind === 'jet') return 0; let imp = 0;
  const ca = vehCircles(a), cb = vehCircles(b), ra = vehRadius(a), rb = vehRadius(b);
  for (const p of ca) for (const q of cb) { const dx = a.x + p[0] - b.x - q[0], dz = a.z + p[1] - b.z - q[1], d = Math.hypot(dx, dz), m = ra + rb; if (d < m && d > 1e-4) {
    const nx = dx / d, nz = dz / d, pen = (m - d) * .5; a.x += nx * pen; a.z += nz * pen; b.x -= nx * pen; b.z -= nz * pen;
    const rv = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (rv < 0) { const j = -rv * .7; a.vx += nx * j; a.vz += nz * j; b.vx -= nx * j; b.vz -= nz * j; imp = Math.max(imp, -rv); } } }
  return imp;
}
function updateCar(v, dt, inp) {
  const d = v.def, fx = Math.sin(v.yaw), fz = Math.cos(v.yaw); let fs = v.vx * fx + v.vz * fz, ls = v.vx * fz - v.vz * fx; const max = inp.boost ? Math.min(d.max * 1.3, MAX_SPEED) : Math.min(d.max, MAX_SPEED); // MAX_SPEED = 200 km/h hard cap
  if (inp.boost) fs += d.acc * .6 * dt; // RUN / nitro = extra push
  if (inp.fy > .05) fs += d.acc * inp.fy * dt * (1 - Math.pow(clamp(fs / max, 0, 1), 2) * .92);
  else if (inp.fy < -.05) { if (fs > .5) fs -= d.brake * dt; else fs = Math.max(fs - d.acc * .5 * dt, -max * .3); }
  else fs -= Math.sign(fs) * Math.min(Math.abs(fs), (3 + fs * fs * .002) * dt);
  if (inp.hand) fs *= 1 - 2.4 * dt; // BRAKE button: strong stop
  fs = clamp(fs, -MAX_SPEED, MAX_SPEED);
   if (fs > max) fs -= (fs - max) * dt * 2;
  ls *= Math.exp(-(inp.hand ? 1.6 : d.grip) * dt);
  const st = inp.fx * d.steer / (1 + Math.abs(fs) * .05); v.steer = lerp(v.steer, st, Math.min(1, dt * 10));
  v.yaw -= Math.tan(v.steer) * fs / d.wb * dt * (inp.hand ? 1.5 : 1);
  const nx = Math.sin(v.yaw), nz = Math.cos(v.yaw); v.vx = nx * fs + nz * ls; v.vz = nz * fs - nx * ls;
  v.x += v.vx * dt; v.z += v.vz * dt; const imp = vehCollideWorld(v, dt);
  const fs2 = v.vx * nx + v.vz * nz; v.speed = fs2; v.spin += fs2 * dt / d.wr;
  v.pitch = lerp(v.pitch, clamp((fs - fs2) * 0 + (inp.fy > 0 ? -.02 : inp.fy < 0 ? .03 : 0) * Math.min(1, Math.abs(fs2) / 10), -.1, .1), dt * 4);
  const lean = d.kind === 'bike' ? clamp(v.steer * fs2 * .07, -.7, .7) : clamp(-v.steer * fs2 * .004 - ls * .01, -.12, .12);
  v.roll = lerp(v.roll, d.kind === 'bike' ? -lean * -1 : lean, dt * 6); v.thr = inp.fy; return imp;
}
function updateHeli(v, dt, inp) {
  const d = v.def; v.rotor += dt * (v.driver ? 40 : 0); if (!v.driver) { v.vx *= .9; v.vz *= .9; v.vy = v.y > 0 ? -6 : 0; }
  const tvy = (inp.up - inp.down) * 14; v.vy += (tvy - v.vy) * Math.min(1, dt * 2.2);
  v.yaw -= inp.fx * 1.3 * dt; const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), tf = inp.fy * d.max * (v.y > 1 ? 1 : 0), cf = v.vx * fx + v.vz * fz, nf = cf + (tf - cf) * Math.min(1, dt * 1.2);
  v.vx = fx * nf; v.vz = fz * nf; v.y = Math.max(0, v.y + v.vy * dt); if (v.y <= 0 && v.vy < 0) v.vy = 0; if (v.y > 380) { v.y = 380; v.vy = 0; }
  v.x += v.vx * dt; v.z += v.vz * dt; const imp = vehCollideWorld(v, dt); v.speed = nf; v.air = v.y > 1.2;
  v.pitch = lerp(v.pitch, inp.fy * .2, dt * 3); v.roll = lerp(v.roll, inp.fx * .25, dt * 3); v.thr = Math.abs(inp.fy) + (inp.up > 0 ? .5 : 0); return imp;
}
function updateJet(v, dt, inp) {
  const d = v.def; if (v.driver) v.thr = clamp(v.thr + (inp.fy > 0 ? 1 : inp.fy < 0 ? -1 : 0) * .45 * dt, 0, 1); else v.thr = Math.max(0, v.thr - dt * .3);
  const tgt = v.thr * d.max; v.speed += (tgt - v.speed) * Math.min(1, dt * (v.speed < tgt ? .5 : .8)); if (!v.driver) v.speed = Math.max(0, v.speed - 12 * dt);
  const air = v.y > .3, sp = v.speed;
  v.yaw -= inp.fx * (air ? .8 : .6 * clamp(sp / 30, 0, 1)) * dt;
  if (sp > 40 && (inp.up > 0 || air)) { const climb = (inp.up - inp.down) * Math.min(sp * .3, 24); v.vy += (climb - v.vy) * Math.min(1, dt * 1.5); if (sp < 50 && inp.up <= 0) v.vy -= 12 * dt; } else if (air) v.vy -= 22 * dt; else v.vy = 0;
  v.y += v.vy * dt; if (v.y <= 0) { v.y = 0; if (v.vy < -14) { v.speed *= .5; } v.vy = 0; } if (v.y > 600) { v.y = 600; v.vy = 0; }
  const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw); v.vx = fx * sp; v.vz = fz * sp; v.x += v.vx * dt; v.z += v.vz * dt;
  const imp = vehCollideWorld(v, dt); if (imp > 6) { v.speed *= .3; v.thr = 0; } v.air = v.y > 1.2;
  v.pitch = lerp(v.pitch, air ? -clamp(v.vy * .02, -.35, .35) : 0, dt * 3); v.roll = lerp(v.roll, inp.fx * .45 * (air ? 1 : 0), dt * 3); v.spin += sp * dt / .4; return imp;
}
function updateVehPhysics(v, dt, inp) { switch (v.def.kind) { case 'heli': return updateHeli(v, dt, inp); case 'jet': return updateJet(v, dt, inp); case 'boat': return updateBoat(v, dt, inp); default: return updateCar(v, dt, inp); } }
const NOINP = { fx: 0, fy: 0, hand: 0, up: 0, down: 0 };
/* arcade AI steering toward a point → input */
function aiInput(v, tx, tz, maxFrac, dt) {
  const want = Math.atan2(tx - v.x, tz - v.z), diff = angDiff(v.yaw, want), a = v.ai || (v.ai = { stuck: 0, rev: 0 }), inp = { fx: -clamp(diff * 2.2, -1, 1), fy: 1, hand: 0, up: 0, down: 0 };
  const sp = v.speed, lim = v.def.max * maxFrac * (Math.abs(diff) > 1 ? .35 : 1 - Math.min(.5, Math.abs(diff) * .6)); if (sp > lim) inp.fy = -.2;
  if (Math.abs(sp) < 2 && !a.rev) { a.stuck += dt; if (a.stuck > 1.2) { a.rev = 1; a.stuck = 0; } } else if (!a.rev) a.stuck = 0;
  if (a.rev) { a.rev += dt; inp.fy = -1; inp.fx = -inp.fx; if (a.rev > 2.2) a.rev = 0; }
  return inp;
}
/* ---- drawing ---- */
const _wc = [.06, .06, .07], _rim = [.9, .72, .22];
function drawVeh(ms, v, night) {
  const d = v.def; ms.push().T(v.x, v.y, v.z).RY(v.yaw).RX(v.pitch || 0).RZ(v.roll || 0);
  for (const p of d.parts) { ms.push().T(p[1], p[2], p[3]); if (p[7]) ms.RX(p[7]); if (p[8]) ms.RY(p[8]); if (p[9]) ms.RZ(p[9]); ms.S(p[4], p[5], p[6]); prim(p[0], ms, p[10] === 'b' ? v.col : p[10], p[11], p[12], p[13]); ms.pop(); }
  for (const w of d.wheels) { ms.push().T(w[0], w[1], w[2]); if (w[3]) ms.RY(-v.steer); ms.RX(v.spin).RZ(PI / 2).S(d.wr * 2, d.ww, d.wr * 2); prim('cyl', ms, _wc, .2, 0, 0); ms.pop();
    const sx = w[0] > 0 ? 1 : -1; ms.push().T(w[0] + (d.kind === 'bike' ? 0 : sx * d.ww * .5), w[1], w[2]); if (w[3]) ms.RY(-v.steer); ms.RX(v.spin).RZ(PI / 2).S(d.wr * 1.2, .03, d.wr * 1.2); prim('cyl', ms, _rim, .9, 1, .1); ms.pop(); }
  if (d.kind === 'boat' && v.driver) { ms.push().T(-.55, .85, -.2); drawLion(ms, PAL.sheru, { ph: 0, spd: 0, sit: 1 }, 0); ms.pop(); }   // Sheru sits at the wheel (visible!)
  if (d.kind === 'boat' && Math.abs(v.speed) > 3) { const f = Math.min(1, Math.abs(v.speed) / 25), tt = performance.now() / 120;   // bow spray: small white blobs flying up & out
    for (let i = 0; i < 6; i++) { const u = ((tt + i * 1.7) % 6) / 6, sd = i % 2 ? 1 : -1; ms.push().T(sd * (1.3 + u * 1.2 * f), .35 + Math.sin(u * 3.1) * .6 * f, 3.6 - u * 2.4).S(.3 * (1 - u), .3 * (1 - u), .3 * (1 - u)); prim('sphere', ms, [1, 1, 1], .9, 0, .6, .7 * (1 - u)); ms.pop(); } }
  if (d.kind === 'boat' && Math.abs(v.speed) > 1.5) { const f = Math.min(1, Math.abs(v.speed) / 20); ms.push().T(0, .06, -d.L / 2 - 1.2 - f * 2).S(d.W * (.8 + f), .01, 2.5 + f * 5); prim('cube', ms, [.95, 1, 1], .9, 0, .5, .45); ms.pop(); }   // white wake behind the boat
  if (d.kind === 'heli') {
    ms.push().T(0, 2.6, 0).RY(v.rotor); part(ms, 'cube', 0, 0, 0, 8, .05, .32, BLK, .3, 0, 0); part(ms, 'cube', 0, 0, 0, .32, .05, 8, BLK, .3, 0, 0); ms.pop();
    ms.push().T(.2, 2.0, -5.7).RX(v.rotor * 1.4); part(ms, 'cube', 0, 0, 0, .05, 1.7, .18, BLK, .3, 0, 0); ms.pop();
  }
  if (d.kind === 'bike' && v.driver) { ms.push().T(0, .1, -.3); drawLion(ms, PAL.sheru, { ph: 0, spd: 0, sit: 1 }, 1); ms.pop(); }
  if (night > .4 && (v.driver || (v.ai && d.kind === 'car'))) { const L = d.L; ms.push().T(0, .08, L / 2 + 5).S(d.W * 1.5, .02, 10); prim('cube', ms, [1, .95, .7], 0, 0, 1, .08); ms.pop(); }
  ms.pop();
}
