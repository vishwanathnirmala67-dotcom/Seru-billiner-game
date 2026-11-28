/* ===== More vehicles: JCB digger, trucks, bus, pickup, auto-rickshaw (original simple designs) =====
   Same format as 07-vehicles.js: parts = list of cp(shape, x,y,z, sx,sy,sz, colour or 'b' = body colour, ...), wheels = [x, y, z, steers?]
*/
const GREY = [.25, .25, .28], PAINT = [.93, .93, .95], DARKY = [.15, .13, .1];
const hlights = (W, y, z) => [cp('cube', -W * .36, y, z, .35, .16, .08, HL, .5, 0, 1), cp('cube', W * .36, y, z, .35, .16, .08, HL, .5, 0, 1)];
const tlights = (W, y, z) => [cp('cube', -W * .38, y, z, .3, .14, .06, RED, 0, 0, 1), cp('cube', W * .38, y, z, .3, .14, .06, RED, 0, 0, 1)];
/* wheel list helper: front axle (steers) at zf, rear axles at each z in zr; r = wheel radius, w = width */
function axles(W, r, w, zf, zr) { const x = W / 2 - w / 2, o = []; for (const s of [-1, 1]) o.push([s * x, r, zf, 1]); for (const z of zr) for (const s of [-1, 1]) o.push([s * x, r, z, 0]); return o; }

function mkJcb() { // yellow backhoe loader: front bucket + rear digging arm
  return [cp('cube', 0, .95, 0, 2.2, .6, 3.4, 'b', .5, .3), cp('cube', 0, 1.4, 1.0, 1.6, .7, 1.4, 'b', .5, .3), cp('cube', 0, 2.0, -.3, 1.8, 1.4, 1.6, GL_, .9, .8), cp('cube', 0, 2.75, -.3, 2.0, .1, 1.8, 'b', .5, .3),
    cp('cyl', .7, 2.2, 1.0, .12, 1.2, .12, BLK), cp('cube', -.95, 1.2, 2.5, .16, .16, 2.2, 'b'), cp('cube', .95, 1.2, 2.5, .16, .16, 2.2, 'b'), cp('cube', 0, .65, 3.5, 2.4, .6, .9, GREY, .6, .6), cp('cube', 0, 1.0, 3.75, 2.4, .25, .3, GREY, .6, .6),
    cp('cube', 0, 2.2, -2.3, .35, .35, 2.4, 'b', .5, .3, 0, -.45), cp('cube', 0, 2.7, -3.9, .3, 1.8, .3, 'b', .5, .3, 0, .35), cp('cube', 0, 1.2, -4.9, .9, .7, .7, GREY, .6, .6, 0, -.3),
    cp('cube', 0, .9, -1.9, 2.0, .5, .7, BLK), ...hlights(1.9, 1.5, 1.72), ...tlights(2.0, 1.2, -1.75)];
}
function mkCargo() { // blue cargo truck with a white box body
  return [cp('cube', 0, .85, 0, 2.2, .4, 7.6, BLK), cp('cube', 0, 1.75, 3.0, 2.4, 1.9, 1.9, 'b', .6, .4), cp('cube', 0, 2.2, 3.97, 2.1, .85, .06, GL_, .9, .8), cp('cube', 0, 1.3, 3.97, 1.8, .5, .06, BLK),
    cp('cube', 0, 2.25, -.9, 2.5, 2.5, 5.2, PAINT, .5, .2), cp('cube', 0, 1.4, -.9, 2.52, .3, 5.2, 'b'), ...hlights(2.2, 1.0, 3.98), ...tlights(2.3, 1.1, -3.52)];
}
function mkDump() { // orange dump truck: cab + tilted tipping bed
  return [cp('cube', 0, .85, 0, 2.3, .45, 7.2, BLK), cp('cube', 0, 1.8, 2.7, 2.5, 2.0, 1.9, 'b', .5, .3), cp('cube', 0, 2.3, 3.67, 2.2, .85, .06, GL_, .9, .8), cp('cube', 0, 1.3, 3.67, 1.9, .5, .06, BLK),
    cp('cube', 0, 1.5, -.9, 2.6, .25, 4.8, GREY, .5, .5, 0, .06), cp('cube', -1.25, 2.2, -.95, .15, 1.2, 4.8, GREY, .5, .5, 0, .06), cp('cube', 1.25, 2.2, -.95, .15, 1.2, 4.8, GREY, .5, .5, 0, .06),
    cp('cube', 0, 2.2, 1.35, 2.6, 1.2, .15, GREY, .5, .5), cp('cube', 0, 2.1, -3.4, 2.6, 1.0, .15, GREY, .5, .5), cp('cyl', 0, 1.6, .9, .18, 1.4, .18, CHR, .9, 1), cp('cube', 0, 2.4, -.5, 2.0, .5, 3.4, DARKY, .2),
    ...hlights(2.3, 1.0, 3.68), ...tlights(2.3, 1.1, -3.1)];
}
function mkBus() { // city bus: long body, window band, destination board
  return [cp('cube', 0, 1.9, 0, 2.6, 2.6, 10.8, 'b', .5, .3), cp('cube', 0, 2.45, 0, 2.62, .95, 9.8, GL_, .9, .8), cp('cube', 0, 2.3, 5.43, 2.4, 1.3, .06, GL_, .9, .8), cp('cube', 0, 3.25, 0, 2.5, .08, 10.6, PAINT),
    cp('cube', 0, 1.35, 0, 2.62, .3, 10.8, PAINT, .5, .2), cp('cube', 0, 3.05, 5.44, 1.6, .3, .04, [1, .7, .1], 0, 0, 1), cp('cube', 0, .85, 0, 2.3, .4, 10.4, BLK), ...hlights(2.4, 1.1, 5.43), ...tlights(2.4, 1.3, -5.43)];
}
function mkPickup(L, W) { // desert pickup with open bed
  return [cp('cube', 0, .85, 0, W, .8, L, 'b', .6, .4), cp('cube', 0, 1.55, .6, W * .92, .7, 2.0, GL_, .9, .8), cp('cube', 0, 1.93, .6, W * .93, .06, 2.05, 'b', .6, .4),
    cp('cube', -W / 2 + .05, 1.4, -1.45, .08, .4, 2.1, 'b'), cp('cube', W / 2 - .05, 1.4, -1.45, .08, .4, 2.1, 'b'), cp('cube', 0, 1.35, -L / 2 + .05, W * .95, .45, .08, 'b'), cp('cube', 0, 1.25, -.6, W * .9, .05, .06, CHR, .9, 1),
    cp('cube', 0, .95, L / 2 + .12, W * .9, .22, .18, CHR, .9, 1), ...hlights(W, 1.05, L / 2 + .02), ...tlights(W, 1.0, -L / 2)];
}
function mkRick() { // yellow-green three-wheeler auto-rickshaw
  return [cp('cube', 0, .7, -.2, 1.4, .6, 2.0, 'b', .5, .3), cp('cube', 0, 1.0, 1.15, .75, .9, .7, 'b', .5, .3), cp('cube', 0, 1.45, .95, .8, .5, .05, GL_, .9, .8), cp('cube', 0, 1.15, -.5, 1.2, .3, .8, BLK),
    cp('cube', 0, 1.9, -.2, 1.5, .08, 2.1, DARKY, .2), cp('cube', -.68, 1.5, .5, .05, .85, .05, BLK), cp('cube', .68, 1.5, .5, .05, .85, .05, BLK), cp('cube', -.68, 1.5, -.9, .05, .85, .05, BLK), cp('cube', .68, 1.5, -.9, .05, .85, .05, BLK),
    cp('sphere', 0, 1.0, 1.5, .14, .14, .1, HL, .5, 0, 1), cp('cube', 0, .85, -1.22, .5, .12, .05, RED, 0, 0, 1)];
}

VEH.rick = { name: 'Auto Rickshaw', cls: 'Three-wheeler', price: 20e3, lvl: 1, kind: 'car', max: 17, acc: 9, brake: 18, steer: .75, grip: 6, L: 2.9, W: 1.5, wb: 2, wr: .3, ww: .18, col: [.95, .8, .1], parts: mkRick(), wheels: [[0, .3, 1.1, 1], [-.6, .3, -.9, 0], [.6, .3, -.9, 0]], desc: 'Classic city tuk-tuk' };
VEH.pickup = { name: 'Desert Pickup', cls: 'Pickup', price: 120e3, lvl: 1, kind: 'car', max: 40, acc: 15, brake: 26, steer: .5, grip: 6, L: 5.3, W: 2, wb: 3.2, wr: .45, ww: .3, col: [.15, .35, .2], parts: mkPickup(5.3, 2), wheels: wh4(2, 3.2, .45, .3), desc: 'Tough 4x4 with an open bed' };
VEH.jcb = { name: 'JCB Digger', cls: 'Construction', price: 300e3, lvl: 2, kind: 'car', max: 16, acc: 8, brake: 20, steer: .5, grip: 6, L: 5.6, W: 2.4, wb: 2.6, wr: .65, ww: .5, col: [1, .78, .05], parts: mkJcb(), wheels: axles(2.4, .65, .5, 1.5, [-1.2]), desc: 'Backhoe loader, bucket and digging arm' };
VEH.cargo = { name: 'Cargo Truck', cls: 'Truck', price: 500e3, lvl: 2, kind: 'car', max: 28, acc: 9, brake: 22, steer: .35, grip: 5, L: 8, W: 2.5, wb: 5, wr: .5, ww: .3, col: [.1, .3, .7], parts: mkCargo(), wheels: axles(2.5, .5, .3, 2.9, [-1.6, -2.9]), desc: 'Heavy goods truck' };
VEH.dump = { name: 'Dump Truck', cls: 'Truck', price: 650e3, lvl: 3, kind: 'car', max: 24, acc: 9, brake: 22, steer: .35, grip: 5, L: 7.6, W: 2.6, wb: 4.8, wr: .55, ww: .32, col: [.95, .5, .08], parts: mkDump(), wheels: axles(2.6, .55, .32, 2.7, [-1.4, -2.7]), desc: 'Construction tipper, built like a tank' };
VEH.bus = { name: 'City Bus', cls: 'Bus', price: 800e3, lvl: 3, kind: 'car', max: 26, acc: 8, brake: 20, steer: .32, grip: 5, L: 11, W: 2.6, wb: 6.8, wr: .5, ww: .3, col: [.85, .1, .12], parts: mkBus(), wheels: axles(2.6, .5, .3, 3.6, [-3.2]), desc: 'Big city bus' };

/* ===== SPEEDBOAT: floats on the river (and the sea mouth), cannot leave the water ===== */
function mkBoat() { // realistic speedboat: V-hull, pointed bow, teak deck, console + windshield, radar arch, twin outboards. Front = +z
  const WH = [.96, .97, 1], TEAK = [.55, .34, .16], NAVY = [.05, .1, .22], RDS = [.8, .08, .08];
  return [
    cp('cube', 0, .12, -.2, 1.5, .25, 6.2, [.04, .05, .08], .3, .2),                       // dark bottom under the water
    cp('cube', 0, .55, -.6, 2.4, .8, 5.4, 'b', .85, .5),                                   // main hull (boat colour)
    cp('cube', -.62, .55, 3.0, 1.2, .8, 2.6, 'b', .85, .5, 0, 0, .42),                     // left bow plate  } together they
    cp('cube', .62, .55, 3.0, 1.2, .8, 2.6, 'b', .85, .5, 0, 0, -.42),                     // right bow plate } make a pointed V bow
    cp('cube', 0, .5, 4.0, .5, .75, 1.0, 'b', .85, .5),                                    // bow tip
    cp('cube', 0, .24, -.5, 2.46, .1, 6.2, RDS, .6, .2),                                   // red waterline stripe
    cp('cube', 0, .98, -.6, 2.46, .08, 5.3, WH, .9, .3),                                   // white gunwale (top rim)
    cp('cube', -.62, 1.0, 3.05, 1.25, .08, 2.6, WH, .9, .3, 0, 0, .42), cp('cube', .62, 1.0, 3.05, 1.25, .08, 2.6, WH, .9, .3, 0, 0, -.42),
    cp('cube', 0, 1.06, 2.9, 1.9, .06, 2.5, TEAK, .35, 0),                                 // wooden foredeck
    cp('cube', 0, 1.02, -1.6, 2.0, .06, 2.4, TEAK, .35, 0),                                // wooden cockpit floor
    cp('cube', 0, 1.35, .55, 1.9, .5, 1.5, WH, .9, .4),                                    // console / cabin block
    cp('cube', 0, 1.88, 1.0, 1.75, .75, .07, [.2, .35, .5], .95, .9, -.62),                // sloped windshield (glass)
    cp('cube', 0, 1.62, 1.18, 1.85, .09, .1, CHR, .9, 1),                                  // windshield frame
    cp('cube', 0, 1.65, .75, .6, .2, .18, NAVY, .6, .4, 0, -.5),                           // steering console top
    cp('cyl', 0, 1.8, .6, .38, .04, .38, BLK, .5, .3, 0, -.9),                             // steering wheel
    cp('cube', -.55, 1.3, -.7, .75, .5, .8, WH, .8, .3), cp('cube', .55, 1.3, -.7, .75, .5, .8, WH, .8, .3),   // driver + passenger seats
    cp('cube', -.55, 1.62, -1.05, .72, .5, .14, NAVY, .7, .2), cp('cube', .55, 1.62, -1.05, .72, .5, .14, NAVY, .7, .2),   // seat backs
    cp('cube', 0, 1.25, -2.55, 2.0, .45, .6, NAVY, .7, .2),                                // rear bench
    cp('cube', 0, 2.55, -.1, 1.6, .06, .06, CHR, .9, 1), cp('cube', -.8, 2.2, -.1, .06, 1.0, .06, CHR, .9, 1), cp('cube', .8, 2.2, -.1, .06, 1.0, .06, CHR, .9, 1),   // radar arch
    cp('cube', 0, 2.75, -.1, .5, .12, .3, WH, .6, .2), cp('cyl', 0, 2.95, -.1, .02, .5, .02, CHR, .9, 1),                  // radar box + antenna
    cp('cyl', 0, 2.1, 4.2, .03, 1.5, .03, CHR, .9, 1), cp('cube', .22, 2.7, 4.2, .4, .26, .02, [.95, .75, .1], .5, 0),     // flag pole + yellow flag
    cp('cube', -1.0, 1.35, 2.3, .05, .35, .05, CHR, .9, 1), cp('cube', 1.0, 1.35, 2.3, .05, .35, .05, CHR, .9, 1),         // bow rail posts
    cp('cube', -.95, 1.5, 2.6, .04, .04, 3.0, CHR, .9, 1), cp('cube', .95, 1.5, 2.6, .04, .04, 3.0, CHR, .9, 1),           // side rails
    cp('sphere', -.95, 1.45, 3.9, .12, .12, .12, [1, .1, .1], 0, 0, 1), cp('sphere', .95, 1.45, 3.9, .12, .12, .12, [.1, 1, .2], 0, 0, 1),   // red/green nav lights
    cp('cube', 0, .95, -3.25, 2.3, .12, .2, CHR, .9, 1),                                   // transom (back) chrome strip
    cp('cube', -.55, .75, -3.5, .45, 1.0, .55, BLK, .4, .3), cp('cube', .55, .75, -3.5, .45, 1.0, .55, BLK, .4, .3),       // twin outboard engines
    cp('cube', -.55, 1.3, -3.5, .5, .25, .6, RDS, .5, .3), cp('cube', .55, 1.3, -3.5, .5, .25, .6, RDS, .5, .3),           // engine covers
    cp('cyl', -.55, .1, -3.75, .1, .9, .1, GREY, .6, .8), cp('cyl', .55, .1, -3.75, .1, .9, .1, GREY, .6, .8)               // engine legs
  ];
}
VEH.boat = { name: 'Sheru Speedboat', cls: 'Boat', price: 2e6, lvl: 3, kind: 'boat', max: 30, acc: 14, brake: 14, steer: .8, grip: 2, L: 7, W: 2.5, wb: 4, wr: 0, ww: 0, col: [.95, .95, .98], parts: mkBoat(), wheels: [], desc: 'Fast river speedboat with twin engines. Launch it at the river dock.' };

/* where is water? river strip (minus the low bridge) + the wide sea mouth at the east end. Returns true if (x,z) is water the boat may use. */
function boatWater(x, z) {
  if (x < RIVER.x1) return x > RIVER.x0 + 6 && Math.abs(z - riverZ(x)) < RIVER.w / 2 - 1.8 && Math.abs(x) > 12;   // |x|<12 = bridge (too low to pass)
  return x < RIVER.x1 + 120 && Math.abs(z - RIVER.z) < 140;
}
function updateBoat(v, dt, inp) {
  const d = v.def, max = Math.min(inp.boost ? d.max * 1.3 : d.max, MAX_SPEED);
  let sp = v.speed; if (inp.fy > .05) sp += d.acc * inp.fy * dt; else if (inp.fy < -.05) sp += (sp > 1 ? -d.brake : -d.acc * .5) * -inp.fy * dt; if (inp.boost) sp += d.acc * .5 * dt;
  if (inp.hand) sp *= 1 - 1.6 * dt; sp *= 1 - .22 * dt; sp = clamp(sp, -max * .4, max);               // water drag
  v.yaw -= inp.fx * d.steer * clamp(sp / 7, -1, 1) * dt * 1.8; v.steer = inp.fx * .4;
  const hx = Math.sin(v.yaw), hz = Math.cos(v.yaw);
  v.vx += (hx * sp - v.vx) * Math.min(1, dt * 2.2); v.vz += (hz * sp - v.vz) * Math.min(1, dt * 2.2);   // boats slide a little in turns
  v.speed = v.vx * hx + v.vz * hz; v.thr = inp.fy;
  const nx = v.x + v.vx * dt, nz = v.z + v.vz * dt, tip = [Math.sin(v.yaw) * 2.6, Math.cos(v.yaw) * 2.6];
  let hit = 0;
  if (boatWater(nx + tip[0], nz + tip[1])) { v.x = nx; v.z = nz; }
  else { hit = Math.hypot(v.vx, v.vz); v.vx *= -.3; v.vz *= -.3; v.speed *= .3; }                       // bumped the bank: bounce back
  const t = performance.now() / 1000; v.y = .03 + Math.sin(t * 2 + v.x * .1) * .03; v.pitch = -.1 * clamp(v.speed / d.max, -.3, 1) + Math.sin(t * 1.7) * .01; v.roll = -inp.fx * clamp(v.speed / d.max, 0, 1) * .12;
  clampWorld(v); return hit;
}
