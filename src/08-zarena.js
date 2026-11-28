/* ===== Guns, bullets, enemy health bars, ambush gangs & Skyline Arena =====
   Simple map of this file:
   1. FIRE_DELAY / BULLETS  - bullet list (enemy bullets and Sheru's bullets share it)
   2. drawPlayerGun         - gun model in Sheru's right hand
   3. drawEnemyBars         - red life bar above every enemy
   4. Arena levels, gangs, ambush
*/
const FIRE_DELAY = .11; // seconds between Sheru's shots (smaller = faster firing)
const BULLETS = [];
const ARENA = { on: false, lvl: 0, wave: 0, waves: 2, t: 0 };
function fireBullet(e, tx, tz) {
  const a = Math.atan2(tx - e.x, tz - e.z) + rr(-.07, .07), sp = 30;
  BULLETS.push({ x: e.x + Math.sin(a) * 1.1, y: 1.3, z: e.z + Math.cos(a) * 1.1, vx: Math.sin(a) * sp, vz: Math.cos(a) * sp, t: 1.6, dmg: e.t.dmg, yaw: a });
  playSfx('gun2');
}
function updateBullets(dt, p) {
  for (let i = BULLETS.length - 1; i >= 0; i--) {
    const b = BULLETS[i]; b.x += b.vx * dt; b.z += b.vz * dt; b.t -= dt;
    if (b.p) { let hit = false; for (const e of ENEMIES) { if (e.st === 'dead') continue; if (Math.hypot(b.x - e.x, b.z - e.z) < .9) { hitEnemy(e, b.dmg, b.vx, b.vz, 3); hit = true; break; } } if (hit || b.t <= 0) BULLETS.splice(i, 1); continue; }
    if (!p.dead && !p.veh && Math.hypot(b.x - p.x, b.z - p.z) < .7 && p.y < 2.2) { hurtPlayer(b.dmg, b.vx, b.vz, null); BULLETS.splice(i, 1); continue; }
    if (p.veh && Math.hypot(b.x - p.veh.x, b.z - p.veh.z) < 2) { p.veh.hp !== undefined && (p.veh.hp -= 1); BULLETS.splice(i, 1); continue; }
    if (b.t <= 0) BULLETS.splice(i, 1);
  }
}
function drawBullets(ms) {
  for (const b of BULLETS) { ms.push().T(b.x, b.y, b.z).RY(b.yaw).S(.1, .1, .8); prim('cube', ms, [1, .9, .4], 0, 0, 1, 1); ms.pop(); }
}
const AR_C = { x: 180, z: 118 };
function arenaStart() {
  const st = curStep(); if (ARENA.on) { toast('Arena already running!', 'bad'); return; }
  if (st && st.k === 'kill') { toast('Finish your mission fight first', 'bad'); return; }
  if (enemiesAlive() > 0) { toast('Clear nearby enemies first', 'bad'); return; }
  ARENA.lvl = (S.arenaLvl || 0) + 1; ARENA.wave = 0; ARENA.waves = ARENA.lvl % 5 === 0 ? 3 : 2; ARENA.on = true; ARENA.t = 0; ARENA.pause = 1.5;
  toast('ARENA LEVEL ' + ARENA.lvl + ' — fight!', 'lvl'); playSfx('mission');
}
function arenaSpawnWave() {
  ARENA.gi = Math.floor(Math.random() * GANGS.length);
  const L = ARENA.lvl, n = Math.min(10, 2 + Math.floor(L * .8)), hpM = 1 + (L - 1) * .12, dmM = 1 + (L - 1) * .06;
  const list = []; for (let i = 0; i < n; i++) { let t = 'thug'; if (L >= 2 && i % 3 === 2) t = 'gunman'; if (L >= 3 && i % 4 === 3) t = 'brute'; if (L >= 5 && i % 2 === 1) t = 'gunman'; list.push(t); }
  if (L % 5 === 0 && ARENA.wave === ARENA.waves) list.push('boss');
  list.forEach((t, i) => { const a = i / list.length * TAU + rr(-.2, .2), r = rr(16, 24); const e = spawnEnemy(t, AR_C.x + Math.sin(a) * r, AR_C.z + Math.cos(a) * r); e.hp = e.max = Math.round(e.hp * hpM); e.dmgMul = dmM; e.t = Object.assign({}, e.t, { dmg: e.t.dmg * dmM }); e.st = 'chase'; if (t !== 'boss') variantize(e, ARENA.gi, false); });
  toast('Wave ' + ARENA.wave + '/' + ARENA.waves + ' — ' + GANGS[ARENA.gi].n, 'good');
}
function updateArena(dt, p) {
  if (!ARENA.on) return;
  const px = p.veh ? p.veh.x : p.x, pz = p.veh ? p.veh.z : p.z;
  if (p.dead || Math.hypot(px - AR_C.x, pz - AR_C.z) > 90) { ARENA.on = false; ENEMIES.forEach(e => { if (e.st !== 'dead') e.st = 'dead'; }); BULLETS.length = 0; toast('Arena level failed', 'bad'); return; }
  ARENA.t += dt; if (ARENA.pause > 0) { ARENA.pause -= dt; return; }
  if (enemiesAlive() === 0) {
    if (ARENA.wave >= ARENA.waves) {
      const L = ARENA.lvl; S.arenaLvl = Math.max(S.arenaLvl || 0, L); ARENA.on = false;
      const cash = Math.max(20e3 * L, G.net * .003 * L), xp = 120 * L; addCash(cash, true); addXp(xp);
      toast('ARENA LEVEL ' + L + ' CLEARED! +' + fmt(cash) + ' · +' + xp + ' XP', 'lvl'); playSfx('levelup'); saveGame();
    } else { ARENA.wave++; ARENA.pause = 2; arenaSpawnWave(); }
  }
}

function playerShoot() {
  const p = G.player; if (p.dead || p.veh || p.roll || (p.gcd || 0) > 0) return; p.gcd = FIRE_DELAY;
  let best = null, bd = 38; for (const e of ENEMIES) { if (e.st === 'dead') continue; const d = dist(e.x, e.z, p.x, p.z), a = Math.abs(angDiff(p.yaw, Math.atan2(e.x - p.x, e.z - p.z))); if (d < bd && a < .7) { bd = d; best = e; } }
  if (best) p.yaw = Math.atan2(best.x - p.x, best.z - p.z);
  const a = p.yaw + rr(-.02, .02), sp = 75;
  BULLETS.push({ p: 1, x: p.x + Math.sin(a) * 1.2, y: 1.3, z: p.z + Math.cos(a) * 1.2, vx: Math.sin(a) * sp, vz: Math.cos(a) * sp, t: .9, dmg: 18 + (S.up && S.up.str || 0) * 2, yaw: a });
  emit(p.x + Math.sin(a) * 1.3, 1.3, p.z + Math.cos(a) * 1.3, 5, [1, .85, .3], 3); playSfx('gun'); G.shake = Math.max(G.shake || 0, .08);
}
/* ---- gunmen ambush from the front ---- */
const AMB = { t: 25 };
const GANGS = [
  { n: 'Black Cobra Squad', boss: 'Cobra Boss Naga', cloth: [.05, .05, .07], trim: [.9, .1, .1], mane: [.1, .08, .06], col: [.9, .1, .1] },
  { n: 'Raja Gang', boss: 'Raja Don Bhairav', cloth: [.12, .3, .14], trim: [.95, .8, .2], mane: [.3, .2, .1], col: [.2, .9, .3] },
  { n: 'Red Wolves', boss: 'Wolf Chief Ranveer', cloth: [.5, .08, .08], trim: [.95, .95, .95], mane: [.15, .1, .08], col: [1, .3, .2] },
  { n: 'Golden Vipers', boss: 'Viper King Zorawar', cloth: [.4, .32, .08], trim: [.1, .1, .1], mane: [.4, .28, .1], col: [1, .85, .2] },
  { n: 'Purple Storm', boss: 'Storm Lord Kabir', cloth: [.25, .1, .4], trim: [.8, .6, 1], mane: [.12, .08, .16], col: [.7, .4, 1] },
  { n: 'Steel Hawks', boss: 'Hawk Master Dev', cloth: [.45, .47, .5], trim: [.15, .35, .8], mane: [.2, .15, .1], col: [.4, .7, 1] }
];
function variantize(e, gi, boss) {
  if (gi === undefined) gi = Math.floor(Math.random() * GANGS.length); const g = GANGS[gi], base = e.t.pal, key = base + '_' + gi + (boss ? 'b' : '');
  if (!PAL[key]) PAL[key] = Object.assign({}, PAL[base], { cloth: g.cloth, trim: g.trim, mane: g.mane, sc: (PAL[base].sc || 1) * (boss ? 1.18 : 1) });
  e.t = Object.assign({}, e.t, { pal: key }); e.gang = g; e.gboss = !!boss; e.name = boss ? g.boss : g.n + (e.type === 'gunman' ? ' Gunman' : e.type === 'brute' ? ' Brute' : ' Thug'); return e;
}
function spawnAmbush(p) {
  const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), rx = -fz, rz = fx, gi = Math.floor(Math.random() * GANGS.length);
  for (let i = 0; i < 6; i++) { const off = (i % 3 - 1) * 7 + rr(-1.5, 1.5), fw = 34 + Math.floor(i / 3) * 9, e = variantize(spawnEnemy('gunman', p.x + fx * fw + rx * off, p.z + fz * fw + rz * off), gi, i === 4); e.st = 'chase'; e.amb = 1; e.yaw = p.yaw + Math.PI; e.cool = rr(.4, 2); if (i === 4) { e.hp = e.max = 160; } }
  toast('⚠️ AMBUSH by ' + GANGS[gi].n + '! Dodge (C), block (Q) or shoot back (R / FIRE)', 'bad'); playSfx('mission');
}
function updateAmbush(dt, p) {
  for (let i = ENEMIES.length - 1; i >= 0; i--) { const e = ENEMIES[i]; if (e.amb && dist(e.x, e.z, p.x, p.z) > 150) ENEMIES.splice(i, 1); }
  const st = curStep(); if (p.veh || p.dead || ARENA.on || (st && st.k === 'kill') || enemiesAlive() > 0) return;
  AMB.t -= dt; if (AMB.t <= 0) { AMB.t = rr(120, 200); spawnAmbush(p); }
}

/* ---- gun in Sheru's RIGHT hand (drawn after the lion model; ms is placed at the player) ---- */
function drawPlayerGun(ms, p) {
  // at(): draw one box at (x,y,z) relative to Sheru, size sx,sy,sz, colour col (bright so it shows on dark roads)
  const at = (x, y, z, sx, sy, sz, col) => { ms.reset().T(p.x, p.y, p.z).RY(p.yaw).T(x, y, z).S(sx, sy, sz); prim('cube', ms, col, .3, 0, .15, 1); };
  at(-.62, 1.25, .8, .2, .26, 1.0, [.62, .64, .7]);       // gun body (steel)
  at(-.62, 1.32, 1.45, .12, .12, .6, [1, .8, .2]);        // gold barrel
  at(-.62, 1.02, .55, .14, .38, .18, [.45, .25, .1]);     // handle (brown)
  if ((p.gcd || 0) > FIRE_DELAY * .4) {                  // muzzle flash right after a shot
    ms.reset().T(p.x, p.y, p.z).RY(p.yaw).T(-.62, 1.32, 1.9).S(.5, .5, .5); prim('sphere', ms, [1, .85, .3], 0, 0, 1, .9);
  }
}
/* ---- life bar above each living enemy (red on dark), faces the camera ---- */
function drawEnemyBars(ms) {
  const pl = G.player;
  for (const e of ENEMIES) {
    if (e.st === 'dead' || dist(e.x, e.z, pl.x, pl.z) > 45) continue;
    const f = clamp(e.hp / (e.max || e.hp || 1), 0, 1), w = e.gboss || e.type === 'boss' ? 1.9 : 1.3, y = (e.gboss || e.type === 'boss') ? 3.3 : 2.95;
    ms.reset().T(e.x, y, e.z).RY(CAM.yaw).S(w + .1, .22, .02); prim('cube', ms, [.05, .05, .06], 0, 0, 1, 1);               // dark background
    if (f > 0) { ms.reset().T(e.x, y, e.z).RY(CAM.yaw).T((1 - f) * w / 2, 0, -.03).S(w * f, .14, .02); prim('cube', ms, f > .35 ? [.95, .15, .15] : [1, .6, .1], 0, 0, 1, 1); } // red fill
  }
}

/* ---- ZOMBIES: slow melee enemies that arrive in hordes (bigger and more often at night) ---- */
const ZOM = { t: 45 };
function spawnHorde(p, n) {
  for (let i = 0; i < n; i++) {                       // ring around Sheru, 30-45 m away
    const a = rr(0, TAU), r = rr(30, 45), e = spawnEnemy('zombie', p.x + Math.sin(a) * r, p.z + Math.cos(a) * r);
    e.st = 'chase'; e.amb = 1; e.t = Object.assign({}, e.t, { sp: e.t.sp * rr(.8, 1.25) }); // each zombie a little different speed
  }
  toast('🧟 ZOMBIE HORDE! ' + n + ' zombies — shoot (R) or fight!', 'bad'); playSfx('zombie');
}
function updateZombies(dt, p) {
  const st = curStep(); if (p.veh || p.dead || ARENA.on || (st && st.k === 'kill') || enemiesAlive() > 0) return;
  ZOM.t -= dt; if (ZOM.t > 0) return;
  const night = G.tod >= 19.5 || G.tod < 5;
  ZOM.t = night ? rr(90, 150) : rr(150, 240);         // night: more often
  spawnHorde(p, night ? 12 : 6);
}
