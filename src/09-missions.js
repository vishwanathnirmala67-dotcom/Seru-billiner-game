/* ===== Mission system: 15 story missions ===== */
const haveBiz = n => () => Object.keys(S.biz).length >= n;
const ownCls = (...c) => () => Object.keys(S.veh).some(k => VEH[k] && c.includes(VEH[k].cls));
const MISSIONS = [
  { t: 'The Rise of Sheru', d: 'Every king starts from the street.', r: { cash: 100e3, xp: 150 }, steps: [
    { k: 'goto', x: -60, z: -47, r: 5, tx: 'Walk to the golden marker at the Sheru Plaza fountain (WASD / joystick)' },
    { k: 'talk', npc: 'raja', tx: 'Talk to Raja — stand close and press E', lines: [['Raja', 'Sheru sir! The city is yours to conquer. Everyone is talking about the new lion in town.'], ['Raja', 'Take this $100,000 seed money. Open the Empire menu and start your first business.'], ['Sheru', 'From zero to the king of trillions. Let\'s begin.']] }] },
  { t: 'First Million Dollars', d: 'Money makes money.', r: { cash: 250e3, xp: 200 }, steps: [
    { k: 'have', f: haveBiz(1), tx: 'Open EMPIRE (💼) and buy your first business' },
    { k: 'have', f: () => G.net >= 1e6, tx: 'Grow your net worth to $1 Million — upgrade businesses, collect cash bags 💰', prog: () => [G.net, 1e6] }] },
  { t: 'Meet King Aarav', d: 'A mentor waits in the royal mansions.', r: { cash: 500e3, xp: 300 }, steps: [
    { k: 'goto', x: 420, z: 372, r: 8, tx: 'Travel to the Royal Mansion gate (south-east). Take a car — press F near a vehicle' },
    { k: 'talk', npc: 'aarav', tx: 'Talk to King Aarav in the garden', lines: [['King Aarav', 'So you are the young lion who bought a juice bar and calls himself a king?'], ['Sheru', 'Not yet, sir. But I will be.'], ['King Aarav', 'Good. Wealth is built on cars, companies and courage. Start with a proper car.'], ['King Aarav', 'Visit Sheru Motors Showroom near the tower. Come back when you own a luxury machine.']] }] },
  { t: 'First Luxury Car', d: 'Arrive like a king.', r: { cash: 1e6, xp: 400 }, steps: [
    { k: 'have', f: ownCls('Sports', 'Luxury', 'Supercar'), tx: 'Buy a Sports, Luxury or Supercar in the GARAGE (🚗) — or visit the showroom marker' },
    { k: 'have', f: () => G.player.veh && ['Sports', 'Luxury', 'Supercar'].includes(G.player.veh.def.cls), tx: 'Spawn it from the Garage and drive it (press F to enter)' }] },
  { t: 'Build the First Company', d: 'One business is a hobby. Three is an empire.', r: { cash: 3e6, xp: 500 }, steps: [
    { k: 'have', f: haveBiz(3), tx: 'Own 3 businesses', prog: () => [Object.keys(S.biz).length, 3] }] },
  { t: 'The Billionaire Deal', d: 'Investors respect only one thing — action.', r: { cash: 10e6, xp: 600 }, steps: [
    { k: 'goto', x: -60, z: 152, r: 7, tx: 'Drive to the Gold Exchange (marker, north-west of the tower)' },
    { k: 'talk', npc: 'kapoor', tx: 'Talk to Mr. Kapoor, the investor', lines: [['Mr. Kapoor', 'Sheru! I hear you are collecting businesses like trophies.'], ['Mr. Kapoor', 'Put at least $200,000 into the market — gold, tech or crypto — and I will take you seriously.']] },
    { k: 'have', f: () => stockValue() >= 200e3, tx: 'Invest $200,000 in Investments (Empire → Investments)', prog: () => [stockValue(), 200e3] }] },
  { t: 'Escape the Rival Gang', d: 'Viktor Rex sent his men.', r: { cash: 25e6, xp: 700 }, steps: [
    { k: 'escape', x: -420, z: 355, r: 14, time: 120, tx: 'GET IN A CAR! Reach the Underground Racing tunnel — the gang is chasing you!' }] },
  { t: 'Save the Business Empire', d: 'Thugs are attacking Sheru Tower.', r: { cash: 60e6, xp: 800 }, steps: [
    { k: 'goto', x: 60, z: 30, r: 12, tx: 'Rush to Sheru Tower (HQ plaza)' },
    { k: 'kill', spawn: [['thug', 45, 26], ['thug', 75, 30], ['thug', 55, 40], ['thug', 70, 20], ['brute', 60, 45]], tx: 'Defeat the gang! Punch (J / left-click), Kick (K), Block (Q), Dodge (C)' }] },
  { t: 'Buy the First Mansion', d: 'A king needs a palace.', r: { cash: 100e6, xp: 900 }, steps: [
    { k: 'have', f: () => S.props.mansion, tx: 'Buy the Royal Mansion ($25M) — Empire → Properties, or at the mansion gate', prog: () => [G.net, 25e6] }] },
  { t: 'Helicopter Mission', d: 'See the kingdom from above.', r: { cash: 250e6, xp: 1000 }, steps: [
    { k: 'goto', x: -300, z: -262, r: 10, tx: 'Go to the helipad (north-west hotel block)' },
    { k: 'enterveh', kind: 'heli', tx: 'Enter the helicopter — F. Space = up, Shift = down, W/S = forward/back, A/D = turn' },
    { k: 'fly', rings: [[-300, 60, -120], [-120, 80, 0], [60, 120, 60], [180, 100, -40]], tx: 'Fly through the golden rings' },
    { k: 'land', x: 0, z: -600, r: 30, tx: 'Land the helicopter at the Private Airport apron' }] },
  { t: 'Desert Supercar Race', d: 'Sand, speed and glory.', r: { cash: 500e6, xp: 1100 }, steps: [
    { k: 'goto', x: -600, z: 0, r: 12, tx: 'Drive to the desert race start line (west highway)' },
    { k: 'race', tx: 'RACE! Pass all gold gates first. Loaner supercar provided — enter it with F' }] },
  { t: 'The Billion-Dollar Challenge', d: 'Nine zeros.', r: { cash: 3e9, xp: 1300 }, steps: [
    { k: 'have', f: () => G.net >= 1e9, tx: 'Reach $1 Billion net worth', prog: () => [G.net, 1e9] }] },
  { t: 'Defeat the Business Rival', d: 'Viktor Rex challenges you in the Skyline Arena.', r: { cash: 10e9, xp: 1800 }, steps: [
    { k: 'goto', x: 180, z: 130, r: 12, tx: 'Go to the Skyline Arena (marker)' },
    { k: 'kill', boss: 1, spawn: [['boss', 180, 180], ['brute', 160, 190], ['brute', 200, 190], ['thug', 175, 170], ['thug', 190, 172]], tx: 'Defeat VIKTOR REX and his guards! Watch for red slam rings — dodge (C)' }] },
  { t: 'Build a Global Empire', d: 'Take Sheru worldwide.', r: { cash: 50e9, xp: 2200 }, steps: [
    { k: 'have', f: () => S.regions >= 3, tx: 'Expand to 3 global regions (Empire → Global)', prog: () => [S.regions, 3] }] },
  { t: 'Become the Trillion Dollar King', d: 'From zero to the king of trillions.', r: { cash: 100e9, xp: 4000 }, steps: [
    { k: 'have', f: () => G.net >= 1e12, tx: 'Reach $1 Trillion net worth', prog: () => [G.net, 1e12] }] }
];
const M = { rings: 0, t: 0, chasers: [], rivals: [], cp: 1, cd: 0, mine: [], done: false };
const curMission = () => MISSIONS[S.mission.i] || null;
const curStep = () => { const m = curMission(); return m ? m.steps[S.mission.step] : null; };
function clearMissionActors() {
  for (const v of M.chasers.concat(M.rivals)) { const i = VEHS.indexOf(v); if (i >= 0) VEHS.splice(i, 1); }
  M.chasers = []; M.rivals = []; if (M.loaner) { const i = VEHS.indexOf(M.loaner); if (i >= 0 && !M.loaner.driver) VEHS.splice(i, 1); M.loaner = null; }
  ENEMIES.length = 0;
}
function startStep() {
  clearMissionActors(); const st = curStep(); if (!st) return; M.t = 0; M.rings = 0; M.cp = 1; M.cd = 0;
  const pl = G.player;
  if (st.k === 'kill') { st.spawn.forEach(s => M.mine.push(spawnEnemy(s[0], s[1] + rr(-2, 2), s[2] + rr(-2, 2)))); M.mine.length = 0; }
  if (st.k === 'escape') {
    const px = pl.veh ? pl.veh.x : pl.x, pz = pl.veh ? pl.veh.z : pl.z;
    for (let i = 0; i < 3; i++) { const v = mkVeh('crimson', px - 60 - i * 12, pz + (i - 1) * 8, PI / 2, [.08, .08, .1]); v.ai = { chase: 1, stuck: 0, rev: 0 }; M.chasers.push(v); }
    if (!pl.veh) toast('A getaway car is parked nearby — press F!', 'bad');
  }
  if (st.k === 'race') {
    const lo = mkVeh('aurum', -611, 8, Math.atan2(-100, -160), [.95, .65, .08]); lo.loaner = 1; M.loaner = lo;
    [[-590, 14, [.1, .3, .9]], [-586, -10, [.8, .05, .05]]].forEach(r => { const v = mkVeh('crimson', r[0], r[1], Math.atan2(-100, -160), r[2]); v.ai = { rival: 1, idx: 1, stuck: 0, rev: 0 }; M.rivals.push(v); });
    M.cd = 4; toast('Race starts in 4… get in the gold car (F)!', 'good');
  }
}
function completeStep() { S.mission.step++; const m = curMission(); if (S.mission.step >= m.steps.length) completeMission(); else { startStep(); playSfx('buy'); } }
function completeMission() {
  const m = curMission(); clearMissionActors(); addCash(m.r.cash, true); addXp(m.r.xp); playSfx('mission'); showCard('MISSION COMPLETE', m.t, '+' + fmt(m.r.cash) + '  ·  +' + m.r.xp + ' XP');
  S.mission.i++; S.mission.step = 0; if (S.mission.i >= MISSIONS.length) { S.mission.i = MISSIONS.length; setTimeout(() => showCard('YOU ARE THE TRILLION DOLLAR KING', 'SHERU — THE BILLIONAIRE KING', 'FROM ZERO TO THE KING OF TRILLIONS'), 3200); } else startStep(); saveGame();
}
function restartStep(msg) { if (msg) toast(msg, 'bad'); startStep(); }
function missionTargets() {
  const st = curStep(), out = []; if (!st) return out;
  if (st.k === 'goto' || st.k === 'escape' || st.k === 'land') out.push({ x: st.x, z: st.z, h: st.k === 'land' ? 0 : 0 });
  else if (st.k === 'talk') { const n = NPCS[st.npc]; out.push({ x: n.x, z: n.z }); }
  else if (st.k === 'fly') { const r = st.rings[M.rings]; if (r) out.push({ x: r[0], z: r[2], y: r[1], ring: 1 }); }
  else if (st.k === 'kill') ENEMIES.forEach(e => { if (e.st !== 'dead') out.push({ x: e.x, z: e.z, enemy: 1 }); });
  else if (st.k === 'race') { if (M.loaner && !G.player.veh) out.push({ x: M.loaner.x, z: M.loaner.z }); else { const p = RACE_PTS[Math.min(M.cp, 6)]; out.push({ x: p[0], z: p[1] }); } }
  else if (st.k === 'enterveh') { const v = VEHS.find(v => v.def.kind === st.kind); if (v) out.push({ x: v.x, z: v.z }); }
  return out;
}
function objectiveText() {
  if (ARENA.on) return '🥊 ARENA LEVEL ' + ARENA.lvl + ' · Wave ' + ARENA.wave + '/' + ARENA.waves + ' · ' + enemiesAlive() + ' enemies left';
  const st = curStep(); if (!st) return 'All missions complete — you are the King!'; let t = st.tx;
  if (st.prog) { const p = st.prog(); t += '  [' + (p[1] > 1000 ? fmt(p[0]) + ' / ' + fmt(p[1]) : Math.floor(p[0]) + ' / ' + p[1]) + ']'; }
  if (st.k === 'kill') t += '  [' + enemiesAlive() + ' left]'; if (st.k === 'fly') t += '  [' + M.rings + '/' + st.rings.length + ']';
  if (st.k === 'escape') t += '  [' + Math.max(0, Math.ceil(st.time - M.t)) + 's]'; if (st.k === 'race' && !M.cd) t += '  [Gate ' + Math.min(M.cp, 6) + '/6]';
  return t;
}
function onPlayerDied() { const st = curStep(); if (st && (st.k === 'kill' || st.k === 'escape')) restartStep('Mission step restarted'); }
function updateMissions(dt) {
  const m = curMission(), st = curStep(); const pl = G.player; if (!st) return; M.t += dt;
  const px = pl.veh ? pl.veh.x : pl.x, pz = pl.veh ? pl.veh.z : pl.z, py = pl.veh ? pl.veh.y : 0;
  switch (st.k) {
    case 'goto': if (dist(px, pz, st.x, st.z) < st.r && py < 12) completeStep(); break;
    case 'have': if (st.f()) completeStep(); break;
    case 'enterveh': if (pl.veh && pl.veh.def.kind === st.kind) completeStep(); break;
    case 'kill': if (enemiesAlive() === 0 && M.t > 1) completeStep(); break;
    case 'escape':
      if (pl.veh && dist(px, pz, st.x, st.z) < st.r) { completeStep(); break; }
      if (M.t > st.time) restartStep('Too slow! The gang caught up. Try again.'); break;
    case 'fly': { if (!(pl.veh && pl.veh.def.kind === 'heli')) { if (M.t > 1 && M.t % 6 < dt) toast('Get back in the helicopter!', 'bad'); break; } const r = st.rings[M.rings]; if (r && Math.hypot(px - r[0], pz - r[2], (py - r[1]) * .6) < 22) { M.rings++; playSfx('coin'); toast('Ring ' + M.rings + '/' + st.rings.length, 'good'); } if (M.rings >= st.rings.length) completeStep(); break; }
    case 'land': if (pl.veh && pl.veh.def.kind === 'heli' && py < 2 && dist(px, pz, st.x, st.z) < st.r) completeStep(); break;
    case 'race': {
      if (M.cd > 0) { const c0 = Math.ceil(M.cd); M.cd -= dt; if (Math.ceil(M.cd) !== c0 && M.cd > 0) playSfx('click'); if (M.cd <= 0) { toast('GO!', 'good'); playSfx('horn'); } break; }
      if (pl.veh && pl.veh.def.kind === 'car') { const p = RACE_PTS[Math.min(M.cp, 6)]; if (dist(px, pz, p[0], p[1]) < 20) { M.cp++; playSfx('coin'); if (M.cp > 6) { S.stats.races++; toast('YOU WON THE RACE! 🏆', 'good'); completeStep(); } } }
      for (const v of M.rivals) if (v.ai.idx > 6 && M.cp <= 6) { restartStep('A rival won. Race again!'); break; }
      break; }
  }
}
/* AI cars for chasers and race rivals (called each frame) */
function driveAIVehicles(dt) {
  const pl = G.player, px = pl.veh ? pl.veh.x : pl.x, pz = pl.veh ? pl.veh.z : pl.z;
  for (const v of VEHS) {
    if (!v.ai || v.ai.traffic) continue; let inp = NOINP;
    if (v.ai.chase) { const d = dist(v.x, v.z, px, pz); if (d > 140) { v.x = px - Math.sin(pl.yaw) * 70 + rr(-10, 10); v.z = pz - Math.cos(pl.yaw) * 70; v.vx = v.vz = 0; } inp = aiInput(v, px, pz, .93, dt); }
    else if (v.ai.rival) { if (M.cd > 0) inp = NOINP; else { const p = RACE_PTS[Math.min(v.ai.idx, 6)]; if (dist(v.x, v.z, p[0], p[1]) < 24) v.ai.idx++; const q = RACE_PTS[Math.min(v.ai.idx, 6)], ahead = v.ai.idx - M.cp; inp = aiInput(v, q[0], q[1], ahead > 0 ? .72 : .9, dt); } }
    const imp = updateVehPhysics(v, dt, inp); if (imp > 10) { emit(v.x, 1, v.z, 6, [1, .8, .3], 4); }
  }
}
