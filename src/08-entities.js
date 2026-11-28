/* ===== NPCs, pedestrians, traffic, enemies, pickups, particles ===== */
const DIRV = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIRYAW = [PI / 2, -PI / 2, 0, PI];
const PEDS = [], ENEMIES = [], PARTS = [];
const NPCS = {
  raja: { n: 'Raja (Manager)', pal: 'raja', x: -53, z: -50, yaw: -2.2 }, aarav: { n: 'King Aarav', pal: 'aarav', x: 420, z: 396, yaw: PI },
  kapoor: { n: 'Mr. Kapoor (Investor)', pal: 'kapoor', x: -60, z: 158, yaw: 0 }, veer: { n: 'Captain Veer (Pilot)', pal: 'veer', x: -312, z: -246, yaw: 1 }
};
/* ---- road walking shared by traffic & pedestrians ---- */
function laneOffset(e, dir, P) { if (e.ped) return P + e.side * 11; return dir === 0 ? P + 4.5 : dir === 1 ? P - 4.5 : dir === 2 ? P - 4.5 : P + 4.5; }
function walkRoad(e, dt, speed) {
  const dv = DIRV[e.dir], ax = e.dir < 2, a = ax ? e.x : e.z, na = a + dv[ax ? 0 : 1] * speed * dt, k0 = Math.floor(a / 120), k1 = Math.floor(na / 120);
  if (k0 !== k1) {
    const L = Math.max(k0, k1) * 120, lat = ax ? e.z : e.x, Pp = clamp(Math.round(lat / 120) * 120, -480, 480);
    if (Math.abs(L) <= 480) {
      const pos = dv[ax ? 0 : 1] > 0, opts = []; if (pos ? L < 480 : L > -480) opts.push(e.dir, e.dir, e.dir);
      const perp = ax ? [2, 3] : [0, 1]; for (const d2 of perp) { const p2 = DIRV[d2][ax ? 1 : 0] > 0; if (p2 ? Pp < 480 : Pp > -480) opts.push(d2); }
      const nd = opts.length ? pick(opts) : (e.dir ^ 1); e.dir = nd; e.tl = nd === e.dir && false ? 0 : laneOffset(e, nd, L);
    }
  }
  const d = e.dir, nax = d < 2, dd = DIRV[d]; if (nax) e.x += dd[0] * speed * dt; else e.z += dd[1] * speed * dt;
  if (e.tl !== undefined) { if (nax) e.z += (e.tl - e.z) * Math.min(1, dt * 3); else e.x += (e.tl - e.x) * Math.min(1, dt * 3); }
  const lim = 486; if (Math.abs(nax ? e.x : e.z) > lim) e.dir ^= 1;
}
function spawnOnRoad(px, pz, minD, maxD, ped) {
  for (let t = 0; t < 8; t++) {
    const an = Math.random() * TAU, dd = rr(minD, maxD), x = clamp(px + Math.cos(an) * dd, -470, 470), z = clamp(pz + Math.sin(an) * dd, -470, 470), horiz = Math.random() < .5, side = Math.random() < .5 ? 1 : -1;
    const P = clamp(Math.round((horiz ? z : x) / 120) * 120, -480, 480), dir = horiz ? (Math.random() < .5 ? 0 : 1) : (Math.random() < .5 ? 2 : 3), e = { ped, dir, side };
    const lat = laneOffset(e, dir, P); e.x = horiz ? x : lat; e.z = horiz ? lat : z; e.tl = lat; return e;
  }
}
function updateCrowd(dt, pl) {
  const P = R.preset || Q_PRESET[1], px = pl.x, pz = pl.z, inCity = Math.abs(px) < 520 && Math.abs(pz) < 520;
  // pedestrians
  let np = 0; for (let i = PEDS.length - 1; i >= 0; i--) { const e = PEDS[i]; if (dist(e.x, e.z, px, pz) > 210) { PEDS.splice(i, 1); continue; } walkRoad(e, dt, e.spd); e.ph += dt * e.spd * 3.2; e.yaw = lerpAng(e.yaw, DIRYAW[e.dir], dt * 6); np++; }
  if (inCity && np < P.ped && Math.random() < .5) { const e = spawnOnRoad(px, pz, 40, 160, true); if (e) { e.pal = pedPal(); e.spd = rr(1.1, 1.7); e.ph = Math.random() * 6; e.yaw = DIRYAW[e.dir]; PEDS.push(e); } }
  // traffic cars
  let nt = 0; for (let i = VEHS.length - 1; i >= 0; i--) {
    const v = VEHS[i]; if (!v.ai || !v.ai.traffic) continue;
    if (dist(v.x, v.z, px, pz) > 280) { VEHS.splice(i, 1); continue; } nt++;
    const a = v.ai, fwd = DIRV[a.dir]; let tgt = a.spd; const dvx = fwd[0], dvz = fwd[1];
    for (const o of VEHS) { if (o === v) continue; const dx = o.x - v.x, dz = o.z - v.z, al = dx * dvx + dz * dvz, la = Math.abs(dx * dvz - dz * dvx); if (al > 0 && al < 13 && la < 3.2) { tgt = 0; break; } }
    if (!pl.veh) { const dx = pl.x - v.x, dz = pl.z - v.z, al = dx * dvx + dz * dvz, la = Math.abs(dx * dvz - dz * dvx); if (al > 0 && al < 10 && la < 2.4) tgt = 0; }
    a.cur = (a.cur || 0) + (tgt - (a.cur || 0)) * Math.min(1, dt * (tgt ? 1.2 : 3)); if (v.bump > 0) { v.bump -= dt; } else walkRoad(v, dt, a.cur);
    v.yaw = lerpAng(v.yaw, DIRYAW[a.dir], dt * 3.5); v.vx = dvx * a.cur; v.vz = dvz * a.cur; v.speed = a.cur; v.spin += a.cur * dt / v.def.wr; v.dir = a.dir;
    a.dir = v.dir !== undefined ? v.dir : a.dir;
  }
  if (inCity && nt < P.traf && Math.random() < .3) {
    const e = spawnOnRoad(px, pz, 80, 220, false); if (e) { const v = mkVeh(pick(TRAFFIC_KEYS.slice(0, 4)), e.x, e.z, DIRYAW[e.dir], pick(TRAFFIC_COLS)); v.dir = e.dir; v.tl = e.tl; v.ai = { traffic: 1, dir: e.dir, spd: rr(9, 16), cur: 0 }; }
  }
}
/* traffic cars use walkRoad via their own object; bridge dir/tl */
const _walkVeh = walkRoad;
walkRoad = function (e, dt, speed) { // wrap: keep ai.dir in sync for vehicles
  if (e.ai && e.ai.traffic) { e.dir = e.ai.dir; _walkVeh(e, dt, speed); e.ai.dir = e.dir; } else _walkVeh(e, dt, speed);
};
/* ---- enemies ---- */
const ETYPES = { thug: { hp: 60, dmg: 8, sp: 3.8, pal: 'thug', cash: .004 }, brute: { hp: 150, dmg: 15, sp: 3.2, pal: 'brute', cash: .008 }, zombie: { hp: 45, dmg: 6, sp: 2.7, pal: 'zombie', cash: .001 }, gunman: { hp: 55, dmg: 7, sp: 3.4, pal: 'gunman', cash: .005 }, boss: { hp: 900, dmg: 24, sp: 4.1, pal: 'boss', cash: 0 } };
function spawnEnemy(type, x, z) {
  const t = ETYPES[type], e = { type, t, x, z, yaw: rr(0, TAU), hp: t.hp, max: t.hp, st: 'idle', tm: 0, ph: Math.random() * 6, kx: 0, kz: 0, cool: rr(.3, 1), dead: 0, name: type === 'boss' ? 'VIKTOR REX — Rival CEO' : type === 'brute' ? 'Gang Brute' : type === 'gunman' ? 'Gunman' : type === 'zombie' ? 'Zombie' : 'Gang Thug', slamT: 6 };
  ENEMIES.push(e); return e;
}
const enemiesAlive = () => ENEMIES.filter(e => e.st !== 'dead').length;
function hitEnemy(e, dmg, dx, dz, force) {
  if (e.st === 'dead') return; e.hp -= dmg; const l = Math.hypot(dx, dz) || 1; e.kx = dx / l * force; e.kz = dz / l * force;
  if (e.type !== 'boss' || Math.random() < .35) { e.st = 'hurt'; e.tm = .3; } emit(e.x, 1.4, e.z, 8, [1, .8, .3], 4); playSfx('hit'); G.hitstop = .05; G.shake = Math.max(G.shake || 0, .25);
  if (e.hp <= 0) { e.st = 'dead'; e.dead = 0; S.stats.kills++; addXp(e.type === 'boss' ? 800 : e.type === 'brute' ? 60 : e.type === 'gunman' ? 45 : e.type === 'zombie' ? 20 : 30); if (e.t.cash) addCash(Math.max(300, G.net * e.t.cash), false); emit(e.x, 1, e.z, 16, [1, .5, .2], 6); }
}
function updateEnemies(dt, pl) {
  const pv = pl.veh, px = pv ? pv.x : pl.x, pz = pv ? pv.z : pl.z;
  for (let i = ENEMIES.length - 1; i >= 0; i--) {
    const e = ENEMIES[i]; e.ph += dt * 6;
    if (e.st === 'dead') { e.dead += dt; if (e.dead > 6) ENEMIES.splice(i, 1); continue; }
    const dx = px - e.x, dz = pz - e.z, d = Math.hypot(dx, dz), reach = (e.type === 'boss' ? 2.9 : 1.8) * e.t.sp / e.t.sp, aggro = e.type === 'boss' ? 120 : 45; e.tm -= dt; e.cool -= dt;
    if (e.kx || e.kz) { e.x += e.kx * dt; e.z += e.kz * dt; e.kx *= Math.exp(-8 * dt); e.kz *= Math.exp(-8 * dt); if (Math.abs(e.kx) + Math.abs(e.kz) < .1) e.kx = e.kz = 0; }
    if (pv && Math.abs(pv.speed) > 8 && d < 2.6 && pv.def.kind !== 'heli' && pv.def.kind !== 'jet' && !e.rammed) { e.rammed = 1.2; hitEnemy(e, Math.abs(pv.speed) * 2.2, pv.vx, pv.vz, 9); }
    if (e.rammed) e.rammed -= dt; if (e.st === 'dead') continue;
    switch (e.st) {
      case 'idle': if (d < aggro) e.st = 'chase'; break;
      case 'hurt': if (e.tm <= 0) e.st = 'chase'; break;
      case 'chase': {
        e.yaw = lerpAng(e.yaw, Math.atan2(dx, dz), dt * 8); const sp = e.t.sp * (d > 9 ? 1.15 : 1);
        if (e.type === 'gunman') { // ranged: keep 9-18 m, strafe, shoot
          if (d > 18) { e.x += dx / d * sp * dt; e.z += dz / d * sp * dt; } else if (d < 9) { e.x -= dx / d * sp * dt; e.z -= dz / d * sp * dt; } else { e.x += dz / d * sp * .5 * dt * (e.ph % 12 < 6 ? 1 : -1); e.z -= dx / d * sp * .5 * dt * (e.ph % 12 < 6 ? 1 : -1); }
          if (e.cool <= 0 && d < 40) { fireBullet(e, px, pz); e.cool = rr(1.2, 2); e.flash = .12; }
          if (e.flash > 0) e.flash -= dt; break; }
        if (d > reach * (e.type === 'boss' ? 1 : 1)) { e.x += dx / d * sp * dt; e.z += dz / d * sp * dt; }
        if (e.type === 'boss') { e.slamT -= dt; if (e.slamT <= 0 && d < 12) { e.st = 'slam'; e.tm = 1.1; e.slamT = rr(5, 8); } }
        if (d < reach + .3 && e.cool <= 0 && e.st === 'chase') { e.st = 'wind'; e.tm = e.type === 'boss' ? .55 : .45; }
        break; }
      case 'wind': e.yaw = lerpAng(e.yaw, Math.atan2(dx, dz), dt * 6); if (e.tm <= 0) { e.st = 'atk'; e.tm = .3; if (d < reach + 1) hurtPlayer(e.t.dmg, dx, dz, e); } break;
      case 'atk': if (e.tm <= 0) { e.st = 'chase'; e.cool = e.type === 'boss' ? 1 : rr(.9, 1.6); } break;
      case 'slam': if (e.tm <= 0) { e.st = 'chase'; e.cool = 1; emit(e.x, .3, e.z, 30, [.9, .4, 1], 10); G.shake = .6; playSfx('crash'); if (d < 7.5) hurtPlayer(e.t.dmg * 1.2, dx, dz, e, true); } break;
    }
    for (const o of ENEMIES) { if (o === e || o.st === 'dead') continue; const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz); if (od < 1.3 && od > 1e-3) { e.x += ox / od * 2 * dt; e.z += oz / od * 2 * dt; } }
    _e.x = e.x; _e.z = e.z; collide(_e, .5, 0); e.x = _e.x; e.z = _e.z;
  }
}
function drawEnemies(ms, pl, px, pz) {
  for (const e of ENEMIES) {
    const d = dist(e.x, e.z, px, pz); if (d > 150) continue; const lod = d < 45 ? 0 : d < 90 ? 1 : 2;
    const a = { ph: e.ph, spd: e.st === 'chase' ? 1 : 0, punch: e.st === 'atk' ? 1 - e.tm / .3 : e.st === 'wind' ? 0 : 0, dead: e.st === 'dead' ? Math.min(1, e.dead * 3) : 0, hurt: e.st === 'hurt' ? 1 : 0, block: e.st === 'wind' ? .6 : 0 };
    if (e.st === 'slam') { a.punch = 0; a.air = 1; a.spd = 0; }
    ms.push().T(e.x, 0, e.z).RY(e.yaw); drawLion(ms, PAL[e.t.pal], a, lod); ms.pop();
    if (e.gang && e.st !== 'dead' && d < 70) { ms.push().T(e.x, (e.gboss ? 2.75 : 2.4) + Math.sin(e.ph * .3) * .05, e.z).RY(e.ph * .2).S(.28, .36, .28); prim('cone', ms, e.gang.col, 0, 0, 1, 1); ms.pop(); }
    if (e.type === 'gunman' && e.st !== 'dead') { ms.push().T(e.x, 0, e.z).RY(e.yaw).T(.38, 1.2, .5).S(.1, .16, .55); prim('cube', ms, [.08, .08, .09], .6, .6, 0, 1); ms.pop(); if (e.flash > 0) { ms.push().T(e.x, 0, e.z).RY(e.yaw).T(.38, 1.25, 1.05).S(.28, .28, .28); prim('sphere', ms, [1, .85, .3], 0, 0, 1, .9); ms.pop(); } }
    if (e.st === 'wind' || e.st === 'slam') { ms.push().T(e.x, .25, e.z).S(e.st === 'slam' ? 15 : 3.6, .03, e.st === 'slam' ? 15 : 3.6); prim('cyl', ms, [1, .15, .1], 0, 0, 1, .35); ms.pop(); }
  }
}
function drawPeds(ms, px, pz) {
  for (const e of PEDS) { const d = dist(e.x, e.z, px, pz); if (d > 130) continue; ms.push().T(e.x, 0, e.z).RY(e.yaw); drawLion(ms, e.pal, { ph: e.ph, spd: .5 }, d < 35 ? 0 : d < 75 ? 1 : 2); ms.pop(); }
}
function drawNpcs(ms, px, pz, t) {
  for (const k in NPCS) { const n = NPCS[k], d = dist(n.x, n.z, px, pz); if (d > 160) continue; if (d < 14) n.yaw = lerpAng(n.yaw, Math.atan2(px - n.x, pz - n.z), .08);
    ms.push().T(n.x, 0, n.z).RY(n.yaw); drawLion(ms, PAL[n.pal], { ph: t * 1.5, spd: 0 }, d < 50 ? 0 : 1); ms.pop(); }
}
/* ---- pickups (cash bags) ---- */
function updateBags(dt, pl, t) {
  const px = pl.veh ? pl.veh.x : pl.x, pz = pl.veh ? pl.veh.z : pl.z;
  for (const b of BAGS) { const tk = S.bagsTaken[b.id]; if (tk && Date.now() - tk < 300000) continue; if (dist(b.x, b.z, px, pz) < 2.6 && !(pl.veh && pl.veh.air)) { S.bagsTaken[b.id] = Date.now(); S.stats.bags++; const amt = Math.max(500, G.net * .02); addCash(amt); addXp(12); emit(b.x, 1.2, b.z, 14, [1, .85, .2], 5); } }
}
function drawBags(ms, px, pz, t) {
  for (const b of BAGS) { if (dist(b.x, b.z, px, pz) > 170) continue; const tk = S.bagsTaken[b.id]; if (tk && Date.now() - tk < 300000) continue; const y = 1.1 + Math.sin(t * 2 + b.id) * .2;
    ms.push().T(b.x, y, b.z).RY(t * 1.5 + b.id); part(ms, 'sphere', 0, 0, 0, .75, .8, .75, [.55, .42, .15], .4, .2, .15); part(ms, 'cube', 0, .5, 0, .3, .2, .3, GOLD, .9, 1, .4); part(ms, 'cube', 0, 0, .38, .3, .3, .05, GOLD, .9, 1, .6); ms.pop();
    ms.push().T(b.x, 4, b.z).S(.5, 8, .5); prim('cube', ms, GOLD, 0, 0, 1, .18); ms.pop(); }
}
/* ---- particles ---- */
function emit(x, y, z, n, col, sp) { for (let i = 0; i < n && PARTS.length < 120; i++) PARTS.push({ x, y, z, vx: rr(-1, 1) * sp, vy: rr(.2, 1) * sp, vz: rr(-1, 1) * sp, l: rr(.4, .9), c: col }); }
function updateParts(dt) { for (let i = PARTS.length - 1; i >= 0; i--) { const p = PARTS[i]; p.l -= dt; if (p.l <= 0) { PARTS.splice(i, 1); continue; } p.vy -= 12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .05) { p.y = .05; p.vy *= -.3; } } }
function drawParts(ms) { for (const p of PARTS) { ms.push().T(p.x, p.y, p.z).S(.14, .14, .14); prim('cube', ms, p.c, .5, 0, 1.5); ms.pop(); } }
