/* ===== Main: player, camera, lighting, render loop, boot ===== */
const MS = new MStack();
const CAM = { yaw: 2.4, pitch: .5, dist: 7, x: 0, y: 5, z: 0, tx: 0, ty: 0, tz: 0, hold: 0 };
let lastT = 0, fpsS = 60, saveT = 0, ENV = null, MENU_T = 0;
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const sc3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
function newPlayer(x, z, yaw) { return { x, z, y: 0, vy: 0, vx: 0, vz: 0, yaw, hp: maxHp(), sta: maxSta(), veh: null, onGround: true, atk: null, block: 0, roll: null, iframes: 0, hurt: 0, dead: 0, ph: 0, spd: 0, staDelay: 0, nx: 0, nz: 0 }; }
/* ---------- game start / quit ---------- */
function startGame(isNew) {
  auInit(); S = isNew ? newState() : (loadGame() || newState()); applyQuality(SET.q); calcNet();
  initMetro(); VEHS.length = 0; PEDS.length = 0; ENEMIES.length = 0; BULLETS.length = 0; ARENA.on = false; AMB.t = 25; ZOM.t = 45; IN.sprintT = false; PARTS.length = 0; M.chasers = []; M.rivals = []; M.loaner = null;
  $('pname').textContent = (S.name || 'SHERU').toUpperCase(); G.tod = S.tod; G.inGame = true; G.paused = false; G.shake = 0; G.camZoom = 1; G.camMode = 0; CAM.goal = null;
  G.player = newPlayer(S.pos.x, S.pos.z, S.pos.yaw); const p = G.player; CAM.sm = null; CAM.tk = undefined; CAM.px = CAM.py = 0; collide(p, .5, 0);
  // fixed world vehicles
  const heli = mkVeh('skylion', -300, -262, 0); heli.free = 1; // a parked row of work vehicles on the west road (free to use)
  [['jcb', -300], ['dump', -335], ['cargo', -370], ['bus', -410], ['pickup', -440], ['rick', -460]].forEach(a => { const wv = mkVeh(a[0], a[1], 7, PI / 2); wv.free = 1; });
  DOCKS.forEach(dk => { const bz = riverZ(dk[0]) + dk[1] * (RIVER.w / 2 - 3.4), bv = mkVeh('boat', dk[0], bz, PI / 2); bv.free = 1; });   // speedboats moored at the river docks
  HELIPADS.forEach(h => { const hv = mkVeh('skylion', h[0], h[1], 0); hv.free = 1; }); [[-250, -712], [-250, -730]].forEach(a => { const j = mkVeh('jet', a[0], a[1], PI / 2); j.free = 1; });
  if (isNew) { S.pos = { x: -60, z: -12, yaw: 0 }; p.x = -60; p.z = -12; p.yaw = 0; }
  spawnOwned('cruiser', true); Object.keys(S.veh).forEach(k => { if (k !== 'cruiser') spawnOwned(k, true); });
  if (!isNew) { const away = Math.min(8 * 3600, (Date.now() - S.t) / 1000); if (away > 60 && totalIncome() > 0) { const g = totalIncome() * away * .5; addCash(g, true); setTimeout(() => toast('Welcome back! Your empire earned ' + fmt(g) + ' while away', 'good'), 1500); } }
  $('menu').classList.add('hidden'); $('hud').classList.remove('hidden'); applyTouchMode(); hubClose(); UI.hubOpen = false;
  CAM.yaw = p.yaw + 2.5; CAM.pitch = .95; CAM.dist = 45; startStep(); saveT = 0;
  if (isNew) setTimeout(() => showCard('CHAPTER 1', 'THE RISE OF SHERU', 'FROM ZERO TO THE KING OF TRILLIONS'), 600);
  $('fade').style.opacity = 0; if (!IN.touch && document.documentElement.requestFullscreen && !document.fullscreenElement && false) document.documentElement.requestFullscreen();
}
function quitToMenu() { G.inGame = false; G.paused = true; document.exitPointerLock && document.exitPointerLock(); $('hud').classList.add('hidden'); $('touch').classList.add('hidden'); $('menu').classList.remove('hidden'); refreshMenu(); document.body.classList.remove('veh', 'air'); setPrompt(null); if (G.player) G.player.veh = null; }
function spawnOwned(k, silent) {
  if (VEH[k].kind === 'boat') { // boats are launched at the river bank nearest to Sheru
    const p = G.player, x = clamp(p.x, RIVER.x0 + 30, RIVER.x1 - 30); if (Math.abs(p.z - riverZ(x)) > 300 || Math.abs(x - p.x) > 200) { if (!silent) toast('Go to the river first (Locations → River Dock)', 'bad'); return; }
    for (let i = VEHS.length - 1; i >= 0; i--) if (VEHS[i].ownedKey === k) { if (VEHS[i].driver) return; VEHS.splice(i, 1); }
    const side = (p.z - riverZ(x)) >= 0 ? 1 : -1, bx = Math.abs(x) < 30 ? x + 40 : x, v = mkVeh(k, bx, riverZ(bx) + side * (RIVER.w / 2 - 3.4), PI / 2); v.owned = true; v.ownedKey = k; if (!silent) toast(VEH[k].name + ' launched', 'good'); return;
  }
  const p = G.player, d = VEH[k]; for (let i = VEHS.length - 1; i >= 0; i--) if (VEHS[i].ownedKey === k) { if (VEHS[i].driver) { if (!silent) toast('You are driving it already', 'bad'); return; } VEHS.splice(i, 1); }
  const base = p.veh ? p.veh : p, fy = p.yaw; let ok = false, x = 0, z = 0;
  for (let t = 0; t < 40 && !ok; t++) { const a = fy + t * .8, r = 9 + (t / 8 | 0) * 4 + d.L * .4; x = base.x + Math.sin(a) * r; z = base.z + Math.cos(a) * r; _e.x = x; _e.z = z; const rad = vehRadius({ def: d }) + (d.kind === 'heli' ? 3 : d.kind === 'jet' ? 6 : .8); ok = collide(_e, rad, 0) === 0 && Math.abs(x) < 640 && Math.abs(z) < 800 && !(Math.abs(x % 120) < 12 && false); }
  const v = mkVeh(k, x, z, fy); v.owned = true; v.ownedKey = k; if (!silent) { toast(d.name + ' delivered', 'good'); playSfx('door'); }
}
function fastTravel(id) {
  const l = LOCS.find(x => x.id === id), p = G.player; if (!l || S.lvl < l.lvl) return; if (p.veh) { const v = p.veh; v.x = l.x; v.z = l.z; v.vx = v.vz = 0; v.speed = 0; v.y = 0; p.x = l.x; p.z = l.z; } else { p.x = l.x; p.z = l.z; p.vx = p.vz = 0; } CAM.hold = 0; toast('Arrived: ' + l.n, 'good');
}
/* ---------- interaction ---------- */
const MARKS = [{ x: 180, z: 118, r: 9, t: 'E — Skyline Arena: start next level', a: () => arenaStart() }, { x: 60, z: -28, r: 7, t: 'E — Sheru Motors Showroom', a: () => hubOpen('garage') }, { x: 420, z: 378, r: 8, t: 'E — Royal Mansion (buy / view)', a: () => { UI.emp = 'prop'; hubOpen('empire'); } }, { x: 60, z: 30, r: 9, t: 'E — Sheru Tower: Empire office', a: () => { UI.emp = 'dash'; hubOpen('empire'); } }];
metroMarks(MARKS);   // metro station spots (05-world3.js)
const SMALLTALK = { raja: [['Raja', 'Stay sharp, sir. Gangs are watching the Tower.']], aarav: [['King Aarav', 'A king is measured not by wealth, but by what he builds.']], kapoor: [['Mr. Kapoor', 'Diversify. Gold for safety, KingCoin for adrenaline.']], veer: [['Captain Veer', 'The Skylion is fuelled and waiting at the helipad, boss.']] };
let NEAR = null;
function findNear() {
  const p = G.player; NEAR = null; if (UI.dlg || UI.hubOpen) return;
  if (G.ride) { NEAR = metroPrompt(); return; }   // riding the metro
  if (p.veh) { NEAR = { t: 'F — Exit vehicle', a: tryExit }; return; }
  let bd = 5.5, bv = null; for (const v of VEHS) { if (v.driver || (v.ai && !v.ai.traffic && !v.loaner)) continue; const d = dist(v.x, v.z, p.x, p.z) - (v.def.kind === 'jet' ? 4 : v.def.kind === 'heli' ? 2 : 0); if (d < bd && v.y < 3) { bd = d; bv = v; } }
  if (bv) NEAR = { t: 'F — Drive ' + bv.def.name, a: () => tryEnter(bv), veh: 1 };
  for (const k in NPCS) { const n = NPCS[k]; if (dist(n.x, n.z, p.x, p.z) < 4.2) { NEAR = { t: 'E — Talk to ' + n.n, a: () => talkTo(k) }; return; } }
  for (const m of MARKS) if (dist(m.x, m.z, p.x, p.z) < m.r) { NEAR = { t: m.t, a: m.a }; return; }
}
function doInteract() { if (UI.dlg) { advanceDialog(); return; } if (NEAR && !NEAR.veh) NEAR.a(); else if (NEAR && NEAR.veh) NEAR.a(); }
function talkTo(k) { const st = curStep(); playSfx('door'); if (st && st.k === 'talk' && st.npc === k) showDialog(st.lines, () => completeStep()); else showDialog(SMALLTALK[k], null); }
function tryEnter(v) {
  const p = G.player; if (p.veh) return; if (v.ai && v.ai.traffic) { v.ai = null; v.vx = v.vz = 0; v.speed = 0; }
  p.veh = v; v.driver = 'player'; p.atk = null; p.roll = null; if (v.def.kind === 'heli') S.stats.heli++; playSfx('door'); document.body.classList.add('veh'); document.body.classList.toggle('air', v.def.kind === 'heli' || v.def.kind === 'jet');
  if (v.owned === false && !v.free) v.owned = false;
}
function tryExit() {
  const p = G.player, v = p.veh; if (!v) return; const air = v.def.kind === 'heli' || v.def.kind === 'jet';
  if (air && (v.y > 2.5 || (v.def.kind === 'jet' && v.speed > 12))) { toast(v.y > 2.5 ? 'Land first!' : 'Slow down first', 'bad'); return; } if (Math.abs(v.speed) > 14) { toast('Slow down first', 'bad'); return; }
  if (v.def.kind === 'boat') { // step off onto the river bank
    const dz = v.z - riverZ(v.x), edge = RIVER.w / 2 - Math.abs(dz); if (v.x > RIVER.x1 || edge > 9) { toast('Drive close to the river bank to get off', 'bad'); return; }
    p.x = v.x; p.z = riverZ(v.x) + Math.sign(dz || 1) * (RIVER.w / 2 + 2.4); p.y = 0; p.vx = p.vz = 0; p.yaw = v.yaw; v.driver = null; p.veh = null; v.speed = 0; v.vx = v.vz = 0; playSfx('door'); document.body.classList.remove('veh', 'air'); return;
  }
  const side = v.def.W / 2 + 1.2, a = v.yaw + PI / 2; p.x = v.x + Math.sin(a) * side; p.z = v.z + Math.cos(a) * side; p.y = 0; collide(p, .5, 0); p.vx = p.vz = 0; p.yaw = v.yaw; v.driver = null; p.veh = null; playSfx('door'); document.body.classList.remove('veh', 'air');
}
/* ---------- combat ---------- */
function hurtPlayer(dmg, dx, dz, src, aoe) {
  const p = G.player; if (p.dead || p.iframes > 0 || (p.veh && !aoe)) return; if (p.veh) return;
  const d = Math.hypot(dx, dz) || 1, facing = Math.sin(p.yaw) * dx / d + Math.cos(p.yaw) * dz / d;
  if (p.block > .5 && facing > .1 && !aoe) { dmg *= .12; p.sta -= 14; playSfx('block'); emit(p.x, 1.3, p.z, 6, [1, 1, 1], 4); if (p.sta <= 0) { p.sta = 0; p.block = 0; p.hurt = .4; } }
  else { p.hurt = .35; playSfx('hit'); G.shake = Math.max(G.shake, .4); p.vx = -dx / d * 5; p.vz = -dz / d * 5; p.atk = null; }
  p.hp -= dmg; p.iframes = .35;
  if (p.hp <= 0) { p.dead = .01; p.hp = 0; toast('You were knocked out…', 'bad'); }
}
function playerAttack(kind) {
  const p = G.player, K = kind === 'punch' ? { dur: .38, hit: .15, sta: 8, dmg: 14, rng: 2.4 } : { dur: .55, hit: .25, sta: 14, dmg: 22, rng: 2.9 };
  if (p.atk || p.roll || p.sta < K.sta || p.dead) return; p.sta -= K.sta; p.staDelay = .7;
  let best = null, bd = 5; for (const e of ENEMIES) { if (e.st === 'dead') continue; const d = dist(e.x, e.z, p.x, p.z); if (d < bd) { bd = d; best = e; } } if (best) p.yaw = Math.atan2(best.x - p.x, best.z - p.z);
  p.atk = { kind, t: 0, K, done: false }; playSfx(kind === 'punch' ? 'punch' : 'kick');
}
function updateAttack(dt) {
  const p = G.player, a = p.atk; if (!a) return; a.t += dt;
  if (!a.done && a.t >= a.K.hit) { a.done = true; let hits = 0; const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
    for (const e of ENEMIES) { if (e.st === 'dead') continue; const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz); if (d < a.K.rng + (e.type === 'boss' ? 1 : 0) && (dx * fx + dz * fz) / (d || 1) > .15) { hitEnemy(e, a.K.dmg * dmgMul() * rr(.9, 1.1), dx, dz, a.kind === 'kick' ? 9 : 5); hits++; } }
    if (hits) { p.staDelay = .3; p.sta = Math.min(maxSta(), p.sta + 3 * hits); } }
  if (a.t >= a.K.dur) p.atk = null;
}
/* ---------- per-frame update ---------- */
function updatePlayer(dt) {
  const p = G.player, [ax, ay] = axis(); const jump = held('Space') || IN.touchHold.jump, sprint = held('ShiftLeft') || held('ShiftRight') || IN.touchHold.sprint || IN.sprintJoy || IN.sprintT; if (IN.sprintT && !ax && !ay) { IN.sprintT = false; document.querySelectorAll('.tb[data-k=sprint]').forEach(x => x.classList.remove('on')); }
  p.iframes = Math.max(0, p.iframes - dt); p.hurt = Math.max(0, p.hurt - dt);
  if (p.dead) { G.ride = null; p.dead += dt; if (p.dead > 3) respawnPlayer(); return; }
  if (G.ride) { for (const k of ['punch', 'kick', 'dodge', 'jump', 'horn', 'fire', 'gun']) take(k); if (take('veh')) metroGetOff(); return; }   // on the metro: only F works
  if (p.veh) { driveVehicle(dt, ax, ay, jump, sprint); take('punch'); take('kick'); take('dodge'); take('jump'); if (take('veh')) tryExit(); if (take('horn')) playSfx('horn'); return; }
  take('horn'); const fx = Math.sin(CAM.yaw), fz = Math.cos(CAM.yaw), rx = -Math.cos(CAM.yaw), rz = Math.sin(CAM.yaw);
  let dx = fx * ay + rx * ax, dz = fz * ay + rz * ax; const mag = Math.hypot(dx, dz); const moving = mag > .1;
  const blocking = (held('KeyQ') || IN.touchHold.block) && !p.atk && !p.roll && p.sta > 1; p.block = clamp(p.block + (blocking ? 1 : -1) * dt * 9, 0, 1);
  let spd = 4.4 * spdMul(), running = false; if (sprint && moving && p.sta > 4 && !blocking) { spd = 8.4 * spdMul(); running = true; p.sta -= 14 * dt; p.staDelay = .5; } if (blocking) spd *= .35; if (p.atk) spd *= .4;
  if (take('gun')) { p.gun = !p.gun; toast(p.gun ? '🔫 Gun equipped — R or FIRE button to shoot (J / click also works)' : 'Gun holstered', 'good'); playSfx('click'); }
  p.gcd = Math.max(0, (p.gcd || 0) - dt); if (take('fire') || held('fire')) { if (!p.gun) { p.gun = true; } playerShoot(); } if (take('punch')) { if (p.gun) playerShoot(); else playerAttack('punch'); } if (take('kick')) playerAttack('kick');
  if (take('dodge') && !p.roll && p.sta >= 18 && !p.atk) { p.sta -= 18; p.staDelay = .6; const l = moving ? mag : 1; p.roll = { t: 0, dx: moving ? dx / l : Math.sin(p.yaw), dz: moving ? dz / l : Math.cos(p.yaw) }; p.iframes = .5; playSfx('dodge'); }
  if (p.roll) { p.roll.t += dt; p.vx = p.roll.dx * 10.5; p.vz = p.roll.dz * 10.5; p.yaw = lerpAng(p.yaw, Math.atan2(p.roll.dx, p.roll.dz), dt * 20); if (p.roll.t > .45) p.roll = null; }
  else { const l = mag > 1 ? mag : 1, tx = moving ? dx / l * spd : 0, tz = moving ? dz / l * spd : 0, k = Math.min(1, dt * (p.hurt ? 2 : 11)); p.vx += (tx - p.vx) * k; p.vz += (tz - p.vz) * k; if (moving && !p.atk) p.yaw = lerpAng(p.yaw, Math.atan2(dx, dz), Math.min(1, dt * 12)); }
  if (take('jump') && p.onGround && p.sta > 6 && !p.roll) { p.vy = 7.4; p.sta -= 6; p.staDelay = .4; p.onGround = false; playSfx('jump'); }
  p.vy -= 22 * dt; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; p.onGround = true; } else p.onGround = false;
  p.x += p.vx * dt; p.z += p.vz * dt; collide(p, .45, p.y); clampWorld(p);
  p.staDelay -= dt; if (p.staDelay <= 0 && !running && !blocking) p.sta = Math.min(maxSta(), p.sta + 20 * dt); p.sta = clamp(p.sta, 0, maxSta()); p.hp = Math.min(maxHp(), p.hp + dt * .4);
  updateAttack(dt); const hs = Math.hypot(p.vx, p.vz); p.spd = clamp(hs / 6, 0, 1.15); p.ph += dt * hs * 1.9;
  if (take('veh')) { if (NEAR && NEAR.veh) NEAR.a(); }
  if (take('act')) doInteract();
}
function respawnPlayer() { const p = G.player; const lost = S.cash * .05; S.cash -= lost; p.x = -60; p.z = -12; p.y = 0; p.hp = maxHp(); p.sta = maxSta(); p.dead = 0; p.atk = null; toast('Rescued by Raja — paid ' + fmt(lost) + ' hospital bill', 'bad'); CAM.yaw = 0; onPlayerDied(); }
function driveVehicle(dt, ax, ay, jump, sprint) {
  const p = G.player, v = p.veh, air = v.def.kind === 'heli' || v.def.kind === 'jet';
  // touch buttons: GO = forward, REV = reverse, RUN = nitro boost (keyboard: Shift)
  if (IN.touchHold.go) ay = 1; if (IN.touchHold.rev) ay = -1;
  const inp = { boost: (!air && (sprint || IN.touchHold.nitro)) ? 1 : 0, fx: ax, fy: ay, hand: (!air && (jump || IN.touchHold.hand)) ? 1 : 0, up: air ? ((jump || IN.touchHold.up) ? 1 : 0) : 0, down: air ? ((sprint || IN.touchHold.down) ? 1 : 0) : 0 };
  const imp = updateVehPhysics(v, dt, inp); if (imp > 9) { playSfx('crash'); G.shake = Math.max(G.shake, Math.min(1, imp / 25)); emit(v.x, 1, v.z, 8, [1, .7, .2], 5); }
  S.stats.dist += Math.abs(v.speed) * dt; p.x = v.x; p.z = v.z; p.y = v.y; p.yaw = v.yaw; p.hp = Math.min(maxHp(), p.hp + dt * 1); p.sta = Math.min(maxSta(), p.sta + 20 * dt);
}
function updateWorldVehicles(dt) {
  const p = G.player, px = p.x, pz = p.z, near = [];
  for (const v of VEHS) {
    if (v.driver === 'player' || v.ai) { if (v.ai && v.ai.traffic) { /* moved by crowd */ } } else if (Math.abs(v.vx) + Math.abs(v.vz) > .05 || v.y > 0) { updateVehPhysics(v, dt, NOINP); }
    if (dist(v.x, v.z, px, pz) < 70) near.push(v);
  }
  for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) { const a = near[i], b = near[j]; if (Math.abs(a.speed) < .3 && Math.abs(b.speed) < .3 && a.y < 1 && b.y < 1) { if (!(a.driver || b.driver)) continue; } const imp = vehBump(a, b); if (imp > 5) { if (a.driver === 'player' || b.driver === 'player') { playSfx('crash'); G.shake = Math.max(G.shake, .5); } if (a.ai && a.ai.traffic) a.bump = .8; if (b.ai && b.ai.traffic) b.bump = .8; } }
  // run over pedestrians gently: push them out
  if (p.veh) for (const e of PEDS) { if (Math.abs(e.x - p.x) < 3 && Math.abs(e.z - p.z) < 3) { e.x += (e.x - p.x) * .3; e.z += (e.z - p.z) * .3; } }
}
/* ---------- weather / lighting ---------- */
function updateWeather(dt) {
  const w = G.weather; w.timer -= dt; if (w.timer <= 0) { w.timer = rr(90, 200); const r = Math.random(); w.type = !SET.weather ? 'clear' : r < .5 ? 'clear' : r < .75 ? 'cloudy' : r < .93 ? 'rain' : 'storm'; }
  const tr = w.type === 'rain' ? .75 : w.type === 'storm' ? 1 : 0, tc = w.type === 'clear' ? 0 : w.type === 'cloudy' ? .5 : .85; w.rain += (tr - w.rain) * dt * .15; w.cloud += (tc - (w.cl || 0)) * dt * .15; w.cl = (w.cl || 0) + (tc - (w.cl || 0)) * dt * .15;
  w.flash = Math.max(0, w.flash - dt * 2.5); if (w.type === 'storm' && Math.random() < dt * .08) { w.flash = .6; setTimeout(() => playSfx('thunder'), 500 + Math.random() * 1200); }
}
function computeEnv() {
  const a = (G.tod - 6) / 12 * PI, sa = Math.sin(a), ca = Math.cos(a), w = G.weather, wc = clamp((w.cl || 0) * .8 + w.rain * .4, 0, 1);
  let sl = Math.hypot(ca * .9, sa, .35), sunDir = [ca * .9 / sl, sa / sl, .35 / sl]; const dayF = sstep(-.12, .25, sa), twi = (1 - sstep(0, .38, Math.abs(sa))) * (sa > -.25 ? 1 : 0), night = 1 - sstep(-.15, .12, sa);
  let zen = mix3([.012, .02, .07], [.2, .46, .9], dayF), hor = mix3([.05, .07, .14], [.62, .78, .95], dayF); hor = mix3(hor, [1, .55, .3], twi * .75); zen = mix3(zen, [.3, .25, .45], twi * .3);
  const gray = sc3([.5, .53, .58], .25 + .75 * dayF); zen = mix3(zen, gray, wc * .85); hor = mix3(hor, sc3(gray, 1.1), wc * .9);
  const useSun = sa > .02, ld = useSun ? sunDir : [-sunDir[0], Math.abs(sunDir[1]) + .25, -sunDir[2]]; const ll = Math.hypot(ld[0], ld[1], ld[2]); const lightDir = [ld[0] / ll, ld[1] / ll, ld[2] / ll];
  let lc = useSun ? sc3(mix3([.9, .82, .68], [1.1, .55, .28], twi), sstep(0, .25, sa) * (1 - wc * .55)) : sc3([.3, .38, .62], .95 * (1 - wc * .4));
  const ambSky = sc3(mix3([.13, .15, .27], [.46, .56, .72], dayF), 1 - wc * .2), ambGnd = mix3([.08, .08, .11], [.33, .31, .27], dayF);
  const fog = (1.05 / (R.drawDist * 1.0)) * (1 + w.rain * .9 + wc * .2) * (1 + night * .15);
  return { zen, hor, sunDir, lightDir, lightCol: lc, skySun: sc3(mix3([1, .95, .8], [1.4, .7, .35], twi), dayF * (1 - wc * .8)), cloudCol: sc3(mix3([.2, .2, .28], [1, 1, 1], dayF), 1 - wc * .3), ambSky, ambGnd, fog, night, wet: clamp(w.rain, 0, 1), flash: w.flash * .5, cloud: .38 + wc * .45, time: G.time, sa, shadowA: .36 * sstep(.04, .3, sa) * (1 - wc * .65) + .12 * (1 - sstep(-.1, .05, sa)) * night * 0 };
}
/* ---------- camera ---------- */
/* CAMERA MODES (press V or the CAM button): dm = distance multiplier, h = extra height, p = pitch (look-down angle), f = extra field of view */
const CAMS = [{ n: 'Normal', dm: 1, h: 0, p: .5, f: 0 }, { n: 'Close', dm: .6, h: -.15, p: .32, f: -.05 }, { n: 'Wide', dm: 1.7, h: .6, p: .62, f: .05 }, { n: 'Cinematic (low)', dm: 1.1, h: -.5, p: .08, f: .1 }, { n: 'Top view', dm: 2.2, h: 1, p: 1.2, f: 0 }];
function camCycle() { G.camMode = ((G.camMode || 0) + 1) % CAMS.length; CAM.goal = CAMS[G.camMode].p; toast('📷 Camera: ' + CAMS[G.camMode].n, 'good'); playSfx('click'); }
function updateCamera(dt) {
  const p = G.player, v = p.veh, base = v || p; let dist0 = 6.2, h = 1.55, tgt = [base.x, (v ? v.y : p.y) + h, base.z];
  if (v) { const k = v.def.kind; dist0 = k === 'heli' ? 17 : k === 'jet' ? 30 : k === 'bike' ? 7 : v.def.L * 1.35 + 3.2; h = k === 'heli' ? 2.5 : k === 'jet' ? 3 : k === 'boat' ? 1.9 : 1.4; tgt[1] = v.y + h; }
  if (G.ride) { dist0 = 11; h = 2.4; tgt[1] = base.y + h; }   // metro ride: wider view
  const cm = CAMS[G.camMode || 0]; dist0 *= cm.dm; h += cm.h; tgt[1] += cm.h;                  // chosen camera mode
  if (v) dist0 += clamp(Math.abs(v.speed) / v.def.max, 0, 1) * 2.5;                             // fast vehicle: camera pulls back a little (speed feeling)
  dist0 *= (G.camZoom || 1);
  // SMOOTH FOLLOW: SM = smoothed target. It chases the real target a bit late, so shaky movement looks calm.
  if (!CAM.sm || Math.hypot(CAM.sm[0] - tgt[0], CAM.sm[2] - tgt[2]) > 40) CAM.sm = tgt.slice();   // first frame or teleport: snap
  const k = 1 - Math.exp(-dt * (v ? 26 : 18)); for (let i = 0; i < 3; i++) CAM.sm[i] += (tgt[i] - CAM.sm[i]) * k; tgt = CAM.sm.slice();
  CAM.hold += dt; IN.lookT += dt; CAM.px = (CAM.px || 0) + IN.dx; CAM.py = (CAM.py || 0) + IN.dy; IN.dx = IN.dy = 0;   // collect the drag, then spend it smoothly
  { const a = Math.min(1, dt * 28), mx = CAM.px * a, my = CAM.py * a; CAM.px -= mx; CAM.py -= my; CAM.yaw -= mx * .0026 * SET.sens; CAM.pitch += my * .0026 * SET.sens * (SET.invert ? -1 : 1); if (Math.abs(my) > .5) CAM.goal = null; } /* a drag by the player = he controls the angle */ if (CAM.goal != null) { CAM.pitch += (CAM.goal - CAM.pitch) * Math.min(1, dt * 5); if (Math.abs(CAM.goal - CAM.pitch) < .02) CAM.goal = null; } CAM.pitch = clamp(CAM.pitch, -.12, 1.3);
  if (v && IN.lookT > 1.3 && Math.abs(v.speed) > 2) { CAM.yaw = lerpAng(CAM.yaw, v.yaw, Math.min(1, dt * (v.def.kind === 'heli' || v.def.kind === 'jet' ? 1.2 : 2.2))); CAM.pitch += ((v.def.kind === 'jet' ? .22 : .3) - CAM.pitch) * dt * 1.2; }
  CAM.dist += (dist0 - CAM.dist) * Math.min(1, dt * 2.5);
  const cp = Math.cos(CAM.pitch), sp = Math.sin(CAM.pitch); let t = 1; const sx = -Math.sin(CAM.yaw) * cp, sy = sp, sz = -Math.cos(CAM.yaw) * cp;
  if (!(v && (v.def.kind === 'heli' || v.def.kind === 'jet') && v.y > 20) && !(v && v.def.kind === 'boat')) for (let i = 1; i <= 10; i++) { const f = i / 10, x = tgt[0] + sx * CAM.dist * f, y = tgt[1] + sy * CAM.dist * f, z = tgt[2] + sz * CAM.dist * f; let hit = y < .35; if (!hit) for (const c of colsNear(x, z)) if (y < c.h && x > c.x0 - .4 && x < c.x1 + .4 && z > c.z0 - .4 && z < c.z1 + .4) { hit = true; break; } if (hit) { t = Math.max(.12, (i - 1.5) / 10); break; } }
  CAM.tk = CAM.tk === undefined || t < CAM.tk ? t : CAM.tk + (t - CAM.tk) * Math.min(1, dt * 3); t = CAM.tk;   // smooth in/out
  CAM.x = tgt[0] + sx * CAM.dist * t; CAM.y = Math.max(.5, tgt[1] + sy * CAM.dist * t); CAM.z = tgt[2] + sz * CAM.dist * t; CAM.tx = tgt[0]; CAM.ty = tgt[1] + .2; CAM.tz = tgt[2];
  if (G.shake > 0) { const s = G.shake * .35; CAM.x += rr(-s, s); CAM.y += rr(-s, s) * .6; CAM.z += rr(-s, s); G.shake = Math.max(0, G.shake - dt * 2); }
  const tf = (v ? 1.05 + clamp(Math.abs(v.speed) / v.def.max, 0, 1) * .22 : 1.05) + cm.f; R.fov += (tf - R.fov) * Math.min(1, dt * 3);
}
function menuCamera(dt) { MENU_T += dt; const a = MENU_T * .12; CAM.x = -60 + Math.sin(a) * 26; CAM.z = -34 + Math.cos(a) * 26; CAM.y = 5 + Math.sin(MENU_T * .2) * 1.5; CAM.tx = -60; CAM.ty = 2.2; CAM.tz = -52; G.tod = (G.tod || 9) + dt * .05; if (G.tod > 24) G.tod -= 24; }
/* ---------- update ---------- */
/* AUTO QUALITY: slow phone? lower the graphics one step by itself so the game stays smooth */
let slowT = 0;
function autoQuality(dt) {
  slowT = fpsS < 24 ? slowT + dt : 0;                      // count seconds with low FPS
  if (slowT > 4 && SET.q > 0) { SET.q--; applyQuality(SET.q); slowT = 0; fpsS = 60; toast('Auto-smooth: graphics set to ' + Q_PRESET[SET.q].name, 'good'); }
}
function update(dt) {
  autoQuality(dt);
  if (G.hitstop > 0) { G.hitstop -= dt; dt *= .15; }
  G.time += dt; G.tod = (G.tod + dt * 24 / 720) % 24; updateWeather(dt); const p = G.player;
  if (take('cam')) camCycle(); updateMetro(dt); updatePlayer(dt); updateWorldVehicles(dt); driveAIVehicles(dt); updateCrowd(dt, p); updateEnemies(dt, p); updateBullets(dt, p); updateArena(dt, p); updateAmbush(dt, p); updateZombies(dt, p); updateBags(dt, p, G.time); updateParts(dt); updateMissions(dt);
  economyTick(dt); achTick(dt); updateCamera(dt); findNear(); setPrompt(NEAR ? NEAR.t : null);
  saveT += dt; if (saveT > 30) { saveT = 0; saveGame(); }
  const v = p.veh; auUpdate(dt, { veh: v ? { kind: v.def.kind === 'heli' ? 'heli' : v.def.kind === 'jet' ? 'jet' : 'car', speedN: Math.abs(v.speed) / v.def.max, thr: v.thr || 0 } : null, rain: G.weather.rain, night: ENV ? ENV.night : 0 });
  if (!p.veh && false) { }
}
/* ---------- render ---------- */
function drawSceneStatic() {
  setStaticMode(); const cx = CAM.x, cz = CAM.z, fx = CAM.tx - CAM.x, fz = CAM.tz - CAM.z, fl = Math.hypot(fx, fz) || 1, lim = R.drawDist + 110;
  for (const k in CH) { const c = CH[k], dx = c.cx - cx, dz = c.cz - cz, d = Math.hypot(dx, dz); if (d > lim) continue; if (d > 190 && (dx * fx + dz * fz) / (d * fl) < -.3) continue; for (const m of c.meshes) drawMesh(m); }
  for (const m of MOUNT) drawMesh(m);
}
function drawEntities(px, pz, t) {
  setDynMode(); const ms = MS; ms.reset();
  // sea
  ms.reset().T(WORLD.seaX + 900, -.45, 0).S(1800, .2, 3200); prim('cube', ms, [.03 + .01 * Math.sin(t), .26, .4], .9, 1.3, 0); ms.reset().T(WORLD.seaX + 8, -.3, 0).S(16, .1, 3200); prim('cube', ms, [.5, .75, .85], .6, 1, .1, .55);
  for (const d of DECOR) { if (dist(d.x, d.z, px, pz) > 200) continue; const v = { def: VEH[d.k], x: d.x, y: d.y || 0, z: d.z, yaw: d.yaw, pitch: 0, roll: 0, steer: 0, spin: 0, col: VEH[d.k].col }; ms.reset(); drawVeh(ms, v, ENV.night); }
  for (const v of VEHS) { if (dist(v.x, v.z, px, pz) > (v.def.kind === 'jet' ? 500 : 260)) continue; ms.reset(); drawVeh(ms, v, ENV.night); }
  drawPeds(ms, px, pz); drawNpcs(ms, px, pz, t); drawEnemies(ms, G.player, px, pz); drawBullets(ms); drawEnemyBars(ms); drawRiverRipples(ms); drawMetro(ms, px, pz, ENV.night); drawBags(ms, px, pz, t);
  const p = G.player; if (!p.veh) { const a = { ph: p.ph, spd: p.spd, air: !p.onGround, block: p.block, hurt: p.hurt > 0 ? p.hurt / .35 : 0, dead: p.dead ? Math.min(1, p.dead * 2.5) : 0 };
    if (p.atk) { const f = p.atk.t / p.atk.K.dur; a[p.atk.kind] = f; } if (p.roll) a.roll = p.roll.t / .45; ms.reset().T(p.x, p.y, p.z).RY(p.yaw); drawLion(ms, PAL.sheru, a, 0); if (p.gun) drawPlayerGun(ms, p); } // gun in hand (main pass)
  drawParts(ms);
  // mission markers (translucent)
  gl.depthMask(false); for (const tg of missionTargets()) { if (tg.enemy) continue; if (tg.ring) { const ang = Math.atan2(px - tg.x, pz - tg.z), rx = Math.cos(ang), rz = -Math.sin(ang); for (let i = 0; i < 20; i++) { const f = i / 20 * TAU; ms.reset().T(tg.x + rx * Math.cos(f) * 14, tg.y + Math.sin(f) * 14, tg.z + rz * Math.cos(f) * 14).S(2, 2, 2); prim('sphere', ms, GOLD, .9, 1, 1.5, .9); } }
    else { ms.reset().T(tg.x, 60, tg.z).S(3.2, 120, 3.2); prim('cyl', ms, [1, .8, .2], 0, 0, 1.2, .22); ms.reset().T(tg.x, .3, tg.z).S(8, .2, 8); prim('cyl', ms, [1, .8, .2], 0, 0, 1.2, .4); } }
  for (const m of MARKS) { if (dist(m.x, m.z, px, pz) > 140) continue; ms.reset().T(m.x, 20, m.z).S(1.6, 40, 1.6); prim('cyl', ms, [.4, .9, 1], 0, 0, 1.2, .2); }
  gl.depthMask(true);
}
function drawShadows(px, pz) {
  if (!R.shadows || ENV.shadowA < .03) return; const ms = MS; setShadowMatrix(ENV.lightDir, .07); beginShadow(ENV.shadowA); const p = G.player;
  if (!p.veh && !p.dead) { ms.reset().T(p.x, p.y, p.z).RY(p.yaw); drawLion(ms, PAL.sheru, { ph: p.ph, spd: p.spd }, 1); if (p.gun) drawPlayerGun(ms, p); }
  for (const v of VEHS) { if (dist(v.x, v.z, px, pz) > 60 || v.y > 25 && v.def.kind !== 'heli') continue; ms.reset(); const sv = Object.assign({}, v, { y: Math.min(v.y, 0) }); sv.y = 0; drawVeh(ms, v.y > 3 ? Object.assign({}, v, { y: 0, pitch: 0, roll: 0 }) : v, 0); }
  for (const d of DECOR) { if (dist(d.x, d.z, px, pz) > 50) continue; ms.reset(); drawVeh(ms, { def: VEH[d.k], x: d.x, y: d.y || 0, z: d.z, yaw: d.yaw, pitch: 0, roll: 0, steer: 0, spin: 0, col: VEH[d.k].col }, 0); }
  for (const e of ENEMIES) { if (dist(e.x, e.z, px, pz) > 50 || e.st === 'dead') continue; ms.reset().T(e.x, 0, e.z).RY(e.yaw); drawLion(ms, PAL[e.t.pal], { ph: e.ph, spd: 0 }, 1); }
  for (const e of PEDS) { if (dist(e.x, e.z, px, pz) > 35) continue; ms.reset().T(e.x, 0, e.z).RY(e.yaw); drawLion(ms, e.pal, { ph: e.ph, spd: .5 }, 2); }
  endShadow();
}
function render() {
  ENV = computeEnv(); const px = G.inGame ? G.player.x : -60, pz = G.inGame ? G.player.z : -50;
  beginFrame(CAM, ENV); drawSceneStatic(); drawEntities(px, pz, G.time); if (G.inGame) { /* shadows after opaque so they sit on ground */ } drawShadows(px, pz);
  const rainAmt = G.weather.rain; if (rainAmt > .05) drawRain(CAM, rainAmt, 1 / 60);
}
function menuScene(dt) {
  menuCamera(dt); if (!G.player) { G.player = newPlayer(-60, -48, 0); } G.time += dt; const p = G.player; p.x = -60; p.z = -48; p.yaw = Math.PI * .9; p.ph += dt * .8; p.spd = 0; p.veh = null; p.y = 0; updateWeather(dt);
  if (!VEHS.length) { /* showcase cars from DECOR already drawn */ }
}
function frame(ts) {
  requestAnimationFrame(frame); const dt = Math.min(.05, Math.max(.001, (ts - lastT) / 1000)); lastT = ts; fpsS += (1 / dt - fpsS) * .05;
  try {
    if (G.inGame) { if (!G.paused) update(dt); else { MENU_T += dt; } if (G.paused === false || true) { if (G.paused) { /* frozen scene */ } } updateHud(dt, fpsS); if (G.inGame && !G.paused) drawMinimap(G.player, CAM.yaw); }
    else menuScene(dt);
    render();
  } catch (e) { showErr((e && e.stack) || String(e)); throw e; }
}
/* ---------- boot ---------- */
function boot() {
  try {
    loadSettings(); initGL($('gl'), isTouchDevice()); applyQuality(SET.q); AU.vol.master = SET.master; AU.vol.music = SET.music; AU.vol.sfx = SET.sfx;
    const L = $('lbar'), T = $('ltxt'); L.style.width = '15%'; T.textContent = 'Constructing the city…';
    setTimeout(() => {
      try {
        genWorld(); L.style.width = '85%'; T.textContent = 'Preparing the kingdom…';
        S = hasSave() ? loadGame() : newState(); if (!S) S = newState(); calcNet(); G.tod = 17.3; G.player = newPlayer(-60, -48, 0); G.weather.timer = 120;
        initInput(); $('loading').style.display = 'none'; $('menu').classList.remove('hidden'); refreshMenu(); applyTouchMode(); lastT = performance.now(); requestAnimationFrame(frame);
      } catch (e) { showErr(e.stack || e); }
    }, 60);
  } catch (e) { showErr((e.stack || e) + '\n\nYour browser may not support WebGL. Try Chrome.'); }
}
window.addEventListener('load', boot);
window.addEventListener('error', e => { if ($('err')) showErr((e.error && e.error.stack) || e.message); });
