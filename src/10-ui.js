/* ===== UI: menus, hub, HUD, minimap, dialogs ===== */
const UI = { tab: 'missions', emp: 'dash', hubOpen: false, dlg: null, cardT: 0, mmT: 0, hudT: 0, prompt: null };
const TABS = [['missions', '📋 Missions'], ['profile', '👤 Profile'], ['garage', '🚗 Garage'], ['empire', '💼 Empire'], ['locations', '📍 Locations'], ['ach', '🏆 Achievements'], ['settings', '⚙ Settings']];
function showToast(t, k) {
  const c = $('toasts'); const d = document.createElement('div'); d.className = 'toast ' + (k || ''); d.textContent = t; c.appendChild(d); while (c.children.length > 4) c.removeChild(c.firstChild); setTimeout(() => d.remove(), 3400);
}
function showCard(a, b, c) { const e = $('card'); e.innerHTML = '<div class="c1">' + a + '</div><div class="c2 gt">' + b + '</div><div class="c3">' + c + '</div>'; e.classList.remove('hidden'); e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; clearTimeout(UI.cardT); UI.cardT = setTimeout(() => e.classList.add('hidden'), 3600); }
function showDialog(lines, cb) { UI.dlg = { lines, i: 0, cb }; renderDialog(); $('dialog').classList.remove('hidden'); playSfx('click'); }
function renderDialog() { const d = UI.dlg, l = d.lines[d.i]; $('dialog').innerHTML = '<div class="who">' + l[0] + '</div><div class="txt">' + l[1] + '</div><div class="hint">' + (d.i < d.lines.length - 1 ? 'Tap / E to continue ▶' : 'Tap / E to close ✔') + '</div>'; }
function advanceDialog() { const d = UI.dlg; if (!d) return; d.i++; playSfx('click'); if (d.i >= d.lines.length) { $('dialog').classList.add('hidden'); UI.dlg = null; d.cb && d.cb(); } else renderDialog(); }
function setPrompt(t, act) { const p = $('prompt'); if (!t) { if (UI.prompt) { p.classList.add('hidden'); UI.prompt = null; } return; } if (UI.prompt !== t) { p.textContent = t; p.classList.remove('hidden'); UI.prompt = t; } }
function showErr(m) { const e = $('err'); e.textContent = 'ERROR\n\n' + m; e.classList.remove('hidden'); }
/* ---------- hub ---------- */
function hubOpen(tab) { if (tab) UI.tab = tab; UI.hubOpen = true; $('hub').classList.remove('hidden'); renderHub(); if (G.inGame) G.paused = true; }
function hubClose() { UI.hubOpen = false; $('hub').classList.add('hidden'); if (G.inGame) G.paused = false; saveSettings(); }
function renderHub() {
  $('tabs').innerHTML = TABS.map(t => '<div class="tab ' + (UI.tab === t[0] ? 'on' : '') + '" data-a="tab:' + t[0] + '">' + t[1] + '</div>').join('') + '<div class="tab" data-a="close" style="margin-left:auto">✕ Close</div>';
  const keep = $('hc').scrollTop; $('hc').innerHTML = ({ missions: rMissions, profile: rProfile, garage: rGarage, empire: rEmpire, locations: rLocs, ach: rAch, settings: rSettings })[UI.tab](); $('hc').scrollTop = keep;
}
const bar = v => '<div class="stat"><i style="width:' + clamp(v * 100, 0, 100) + '%"></i></div>';
function rMissions() {
  return '<div class="grid">' + MISSIONS.map((m, i) => { const st = i < S.mission.i ? 'm-done' : i === S.mission.i ? 'm-act' : ''; const ic = i < S.mission.i ? '✅' : i === S.mission.i ? '▶' : '🔒';
    return '<div class="card ' + st + '"><h4>' + ic + ' ' + (i + 1) + '. ' + m.t + '</h4><div class="d">' + m.d + '</div>' + (i === S.mission.i ? '<div style="color:#ffe08a">' + objectiveText() + '</div>' : '') + '<div class="sm">Reward: ' + fmt(m.r.cash) + ' · ' + m.r.xp + ' XP · ' + m.steps.length + ' objective' + (m.steps.length > 1 ? 's' : '') + '</div></div>'; }).join('') + '</div>';
}
function rProfile() {
  const need = xpNeed(S.lvl), t = Math.floor(S.stats.play / 60);
  return '<div class="grid"><div class="card"><h4 class="gt" style="font-size:22px">🦁 ' + (S.name || 'SHERU').toUpperCase() + '</h4><div class="d">Anthropomorphic lion · Billionaire in the making</div><div>Level <b class="big">' + S.lvl + '</b></div>' + bar(S.xp / need) + '<div class="sm">' + S.xp + ' / ' + need + ' XP</div>' +
    '<div class="row"><span>Skill points</span><b style="color:#ffe08a">' + S.sp + '</b></div><div class="row"><span>Missions</span><span>' + Math.min(S.mission.i, 15) + ' / 15</span></div><div class="row"><span>Enemies defeated</span><span>' + S.stats.kills + '</span></div>' +
    '<div class="row"><span>Distance driven</span><span>' + (S.stats.dist / 1000).toFixed(1) + ' km</span></div><div class="row"><span>Cash bags</span><span>' + S.stats.bags + '</span></div><div class="row"><span>Play time</span><span>' + t + ' min</span></div><div class="row"><span>Total earned</span><span>' + fmt(S.stats.earned) + '</span></div></div>' +
    '<div class="card"><h4>Character Upgrades</h4>' + UPS.map(u => '<div class="row"><span>' + u.ic + ' <b>' + u.name + '</b> <span class="sm">' + u.d + '</span></span><span>' + S.up[u.id] + '/' + u.max + ' <span class="btn ' + (S.sp > 0 && S.up[u.id] < u.max ? '' : 'off') + '" data-a="up:' + u.id + '">+</span></span></div>').join('') + '<div class="sm" style="margin-top:8px">Earn a skill point at every level-up.</div></div>' +
    '<div class="card"><h4>Look</h4><div class="d">Golden mane · white luxury tracksuit with gold detailing · gold chain & watch · designer sneakers</div><div class="sm">King Aarav (white lion, royal black suit) is your mentor. Viktor Rex is your rival.</div></div></div>';
}
function rGarage() {
  const keys = Object.keys(VEH); const inG = G.inGame;
  return '<div class="sm" style="margin-bottom:8px">Cash: <b style="color:#ffe08a">' + fmt(S.cash) + '</b> · Collection value: ' + fmt(G.parts.veh || 0) + '</div><div class="grid">' + keys.map(k => { const d = VEH[k], own = S.veh[k], lock = S.lvl < d.lvl;
    return '<div class="card"><h4>' + d.name + '</h4><div class="d">' + d.cls + ' · ' + d.desc + '</div>Speed' + bar(d.max / 110) + (d.acc ? 'Accel' + bar(d.acc / 28) : '') + '<div class="row"><span>' + (own ? '✅ Owned' : d.price ? fmt(d.price) : 'Free') + '</span><span>' + (lock ? '🔒 Level ' + d.lvl : '') + '</span></div>' +
      (own ? '<span class="btn ' + (inG ? '' : 'off') + '" data-a="spawn:' + k + '">' + (inG ? 'Spawn near me' : 'Start game to spawn') + '</span>' : '<span class="btn ' + (lock || S.cash < d.price ? 'off' : '') + '" data-a="buyveh:' + k + '">Buy</span>') + '</div>'; }).join('') + '</div>';
}
function rEmpire() {
  const sub = [['dash', 'Dashboard'], ['biz', 'Businesses'], ['prop', 'Properties'], ['inv', 'Investments'], ['glob', 'Global']];
  let h = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">' + sub.map(s => '<span class="btn ' + (UI.emp === s[0] ? '' : 'alt') + '" data-a="emp:' + s[0] + '">' + s[1] + '</span>').join('') + '</div>';
  if (UI.emp === 'dash') {
    const p = G.parts; const nx = MILESTONES.find(m => G.net < m.v);
    h += '<div class="card" style="margin-bottom:10px"><div class="sm">TOTAL NET WORTH</div><div class="big gt" style="font-size:34px">' + fmt(G.net) + '</div><div class="sm">' + fmtInr(G.net) + ' · ' + (Math.floor(G.net)).toLocaleString('en-US') + ' USD</div>' + (nx ? bar(G.net / nx.v) + '<div class="sm">Next milestone: <b style="color:#ffe08a">' + nx.n + '</b></div>' : '<div style="color:#8be0a7">👑 All wealth milestones reached!</div>') + '</div>' +
      '<div class="grid">' + [['🏦 Bank balance', p.bank], ['🏢 Business value', p.biz], ['🏰 Property value', p.prop], ['🚗 Vehicle collection', p.veh], ['📈 Investments', p.inv]].map(c => '<div class="card"><div class="sm">' + c[0] + '</div><div class="big">' + fmt(c[1]) + '</div></div>').join('') + '<div class="card"><div class="sm">💸 Business income</div><div class="big" style="color:#8be0a7">' + fmt(G.income) + '/s</div><div class="sm">×' + regionMult().toFixed(1) + ' global multiplier</div></div></div>' +
      '<div class="row" style="margin-top:10px"><b>Milestones</b></div>' + MILESTONES.map(m => '<div class="row"><span>' + (G.net >= m.v ? '✅' : '⬜') + ' ' + m.n + '</span><span class="sm">' + fmt(m.v) + '</span></div>').join('');
  } else if (UI.emp === 'biz') {
    h += '<div class="grid">' + BIZ.map(b => { const o = S.biz[b.id]; if (!o) return '<div class="card"><h4>' + b.ic + ' ' + b.name + '</h4><div class="d">Income ' + fmt(b.inc) + '/s</div><span class="btn ' + (S.cash >= b.cost ? '' : 'off') + '" data-a="bbuy:' + b.id + '">Buy ' + fmt(b.cost) + '</span></div>';
      return '<div class="card m-act"><h4>' + b.ic + ' ' + b.name + '</h4><div class="d" style="color:#8be0a7">' + fmt(bizIncome(b)) + '/s</div><div class="sm">Upgrade Lv ' + o.lvl + '/10 · Staff ' + o.staff + '/20</div><span class="btn ' + (o.lvl < 10 && S.cash >= bizUpCost(b) ? '' : 'off') + '" data-a="bup:' + b.id + '">Upgrade ' + (o.lvl < 10 ? fmt(bizUpCost(b)) : 'MAX') + '</span><span class="btn alt ' + (o.staff < 20 && S.cash >= bizHireCost(b) ? '' : 'off') + '" data-a="bhire:' + b.id + '">Hire ' + (o.staff < 20 ? fmt(bizHireCost(b)) : 'MAX') + '</span></div>'; }).join('') + '</div>';
  } else if (UI.emp === 'prop') {
    h += '<div class="grid">' + PROPS.map(p => '<div class="card ' + (S.props[p.id] ? 'm-act' : '') + '"><h4>' + p.ic + ' ' + p.name + '</h4><div class="d">Value ' + fmt(p.cost) + '</div>' + (S.props[p.id] ? '✅ Owned' : '<span class="btn ' + (S.cash >= p.cost ? '' : 'off') + '" data-a="pbuy:' + p.id + '">Buy ' + fmt(p.cost) + '</span>') + '</div>').join('') + '</div>';
  } else if (UI.emp === 'inv') {
    h += '<div class="sm" style="margin-bottom:6px">Prices move every 2 seconds. Invested: <b>' + fmt(stockValue()) + '</b></div><div class="grid">' + ASSETS.map(a => { const u = S.stocks[a.id] || 0, pv = S.prices[a.id], ch = (pv / a.p0 - 1) * 100;
      return '<div class="card"><h4>' + a.ic + ' ' + a.name + '</h4><div class="big">' + fmt(pv) + ' <span class="sm" style="color:' + (ch >= 0 ? '#8be0a7' : '#ff8a80') + '">' + (ch >= 0 ? '▲' : '▼') + Math.abs(ch).toFixed(1) + '%</span></div><div class="sm">Holding: ' + fmt(u * pv) + '</div>' +
        [1e3, 1e5, 1e7, 1e9].map(v => '<span class="btn ' + (S.cash >= v ? '' : 'off') + '" data-a="tbuy:' + a.id + ':' + v + '">+' + fmt(v) + '</span>').join('') + '<br>' + [.25, 1].map(f => '<span class="btn alt ' + (u > 0 ? '' : 'off') + '" data-a="tsell:' + a.id + ':' + f + '">Sell ' + f * 100 + '%</span>').join('') + '</div>'; }).join('') + '</div>';
  } else {
    h += '<div class="sm" style="margin-bottom:6px">Each region adds +50% to ALL business income. Expanded: ' + S.regions + '/' + REGIONS.length + '</div><div class="grid">' + REGIONS.map((r, i) => '<div class="card ' + (i < S.regions ? 'm-act' : '') + '"><h4>🌍 ' + r.name + '</h4>' + (i < S.regions ? '✅ Operating' : i === S.regions ? '<span class="btn ' + (S.cash >= r.cost ? '' : 'off') + '" data-a="expand">Expand ' + fmt(r.cost) + '</span>' : '<span class="sm">Unlock previous region first</span>') + '</div>').join('') + '</div>';
  }
  return h;
}
function rLocs() { return '<div class="grid">' + LOCS.map(l => { const un = S.lvl >= l.lvl; return '<div class="card"><h4>' + l.ic + ' ' + l.n + '</h4><div class="d">' + (un ? 'Unlocked' : '🔒 Unlocks at Level ' + l.lvl) + '</div><span class="btn ' + (un && G.inGame ? '' : 'off') + '" data-a="tp:' + l.id + '">Fast travel</span></div>'; }).join('') + '</div>'; }
function rAch() { const n = ACH.filter(a => S.ach[a.id]).length; return '<div class="sm" style="margin-bottom:8px">' + n + ' / ' + ACH.length + ' unlocked</div><div class="grid">' + ACH.map(a => '<div class="card ' + (S.ach[a.id] ? 'm-act' : 'm-done') + '"><h4>' + (S.ach[a.id] ? '🏆' : '🔒') + ' ' + a.n + '</h4><div class="d">' + a.d + '</div><div class="sm">+' + a.xp + ' XP</div></div>').join('') + '</div>'; }
function rSettings() {
  const sl = (k, l, mn, mx, st) => '<div class="row"><span>' + l + '</span><span style="width:50%"><input type="range" min="' + mn + '" max="' + mx + '" step="' + st + '" value="' + SET[k] + '" data-s="' + k + '"></span></div>';
  const tg = (k, l) => '<div class="row"><span>' + l + '</span><span class="btn ' + (SET[k] ? '' : 'alt') + '" data-a="tog:' + k + '">' + (SET[k] ? 'ON' : 'OFF') + '</span></div>';
  return '<div class="grid"><div class="card"><h4>Graphics</h4><div class="d">Pick Low on older Android phones.</div>' + Q_PRESET.map((q, i) => '<span class="btn ' + (SET.q === i ? '' : 'alt') + '" data-a="q:' + i + '">' + q.name + '</span>').join('') + tg('fps', 'Show FPS') + tg('weather', 'Dynamic weather') + '</div>' +
    '<div class="card"><h4>Audio</h4>' + sl('master', 'Master', 0, 1, .05) + sl('music', 'Music', 0, 1, .05) + sl('sfx', 'Effects', 0, 1, .05) + '</div>' +
    '<div class="card"><h4>Controls</h4>' + sl('sens', 'Camera sensitivity', .3, 2.5, .1) + tg('invert', 'Invert camera Y') + '<div class="row"><span>Touch controls</span><span>' + ['auto', 'on', 'off'].map(v => '<span class="btn ' + (SET.touch === v ? '' : 'alt') + '" data-a="touch:' + v + '">' + v + '</span>').join('') + '</span></div></div>' +
    '<div class="card"><h4>Keyboard</h4><div class="sm" style="line-height:1.7">WASD move · Mouse camera · Space jump · Shift sprint<br>E interact/talk · F enter/exit vehicle · H horn<br>J / Left-click punch · K / Right-click kick · Q block · C dodge<br>Vehicle: W/S gas-brake · A/D steer · Space handbrake<br>Helicopter/Jet: Space up · Shift down · Esc / P pause</div></div>' +
    '<div class="card"><h4>Save</h4><div class="d">Autosaves every 30s and on every purchase/mission.</div><span class="btn ' + (G.inGame ? '' : 'off') + '" data-a="save">💾 Save now</span>' + (G.inGame ? '<span class="btn alt" data-a="quit">⏏ Quit to menu</span>' : '') + '<span class="btn alt" data-a="reset">🗑 Delete save</span></div></div>';
}
/* ---------- actions (event delegation) ---------- */
/* ---- ask the player's name, then start a new game with it ---- */
/* Continue: if this save never got a name, ask once and keep the progress */
function continueGame() { const s = loadGame(); if (s && !s.named) askName(true); else startGame(false); }
let NAME_KEEP = false;   // true = only add a name to an old save (do not reset progress)
function askName(keep) { NAME_KEEP = !!keep;  $('nameBox').classList.remove('hidden'); const i = $('nameIn'); i.value = ''; setTimeout(() => i.focus(), 50); i.onkeydown = e => { if (e.key === 'Enter') nameGo(); }; }
function nameGo() {
  const n = $('nameIn').value.replace(/[<>&"']/g, '').trim().slice(0, 14) || 'SHERU';   // clean the text (no html), default SHERU
  $('nameBox').classList.add('hidden'); startGame(!NAME_KEEP); S.name = n; S.named = true; $('pname').textContent = n.toUpperCase(); saveGame();
}
function onAction(a) {
  const [k, x, y] = a.split(':'); playSfx('click');
  switch (k) {
    case 'play': hasSave() ? continueGame() : askName(); break; case 'continue': continueGame(); break; case 'new': if (!hasSave() || confirm('Start a new game? Your old save will be replaced.')) askName(); break; case 'namego': nameGo(); break; case 'nameno': $('nameBox').classList.add('hidden'); break;
    case 'hub': if (!S) S = hasSave() ? loadGame() : newState(); calcNet(); hubOpen(x); break; case 'close': hubClose(); break; case 'tab': UI.tab = x; renderHub(); break; case 'emp': UI.emp = x; renderHub(); break;
    case 'up': upgradeSkill(x); renderHub(); break; case 'bbuy': buyBiz(x); calcNet(); renderHub(); break; case 'bup': upBiz(x); calcNet(); renderHub(); break; case 'bhire': hireBiz(x); calcNet(); renderHub(); break;
    case 'pbuy': buyProp(x); calcNet(); renderHub(); break; case 'tbuy': trade(x, +y, true); calcNet(); renderHub(); break; case 'tsell': { const v = (S.stocks[x] || 0) * S.prices[x] * (+y); trade(x, v, false); calcNet(); renderHub(); break; }
    case 'expand': expandRegion(); calcNet(); renderHub(); break; case 'buyveh': buyVeh(x); calcNet(); renderHub(); break; case 'spawn': spawnOwned(x); hubClose(); break; case 'tp': fastTravel(x); hubClose(); break;
    case 'tog': SET[x] = !SET[x]; saveSettings(); renderHub(); break; case 'q': SET.q = +x; applyQuality(SET.q); saveSettings(); renderHub(); break; case 'touch': SET.touch = x; applyTouchMode(); saveSettings(); renderHub(); break;
    case 'save': saveGame(true); break; case 'quit': saveGame(); hubClose(); quitToMenu(); break; case 'reset': if (confirm('Delete your saved game permanently?')) { store.del('sheru_save_v1'); S = newState(); toast('Save deleted', 'bad'); refreshMenu(); renderHub(); } break;
    case 'interact': if (typeof doInteract === 'function') doInteract(); break;
  }
}
function buyVeh(k) { const d = VEH[k]; if (S.veh[k] || S.lvl < d.lvl) return; if (spend(d.price)) { S.veh[k] = true; toast(d.name + ' added to your garage!', 'good'); playSfx('buy'); saveGame(); } }
function refreshMenu() { $('mcont').classList.toggle('dis', !hasSave()); }
/* ---------- HUD ---------- */
function updateHud(dt, fps) {
  const p = G.player; if (!p) return; UI.hudT -= dt;
  if (UI.hudT <= 0) {
    UI.hudT = .1; $('hpb').style.width = (p.hp / maxHp() * 100) + '%'; $('stb').style.width = (p.sta / maxSta() * 100) + '%'; $('xpb').style.width = (S.xp / xpNeed(S.lvl) * 100) + '%'; $('plvl').textContent = 'LV ' + S.lvl + (S.sp ? ' ⭐' : '');
    $('cash').textContent = fmt(S.cash); $('net').textContent = 'Net worth ' + fmt(G.net) + ' · ' + fmtInr(G.net); $('inc').textContent = G.income > 0 ? '+' + fmt(G.income) + '/s' : '';
    const hh = Math.floor(G.tod), mm = Math.floor((G.tod % 1) * 60); $('clock').textContent = (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm + ' · ' + ({ clear: (G.tod < 5.5 || G.tod >= 19) ? '🌙' : '☀️', cloudy: '☁️', rain: '🌧️', storm: '⛈️' }[G.weather.type] || '');
    const m = curMission(); $('otitle').textContent = m ? 'Mission ' + (S.mission.i + 1) + ': ' + m.t : 'Legend'; $('otext').textContent = objectiveText();
    const t = missionTargets()[0]; if (t && $('otext')) { const dd = Math.round(dist(p.veh ? p.veh.x : p.x, p.veh ? p.veh.z : p.z, t.x, t.z)); $('otext').textContent += '  ·  ' + (dd > 999 ? (dd / 1000).toFixed(1) + ' km' : dd + ' m'); }
    const boss = ENEMIES.find(e => (e.type === 'boss' || e.gboss) && e.st !== 'dead'); $('boss').classList.toggle('hidden', !boss); if (boss) { $('bname').textContent = boss.name; $('bhp').style.width = (boss.hp / boss.max * 100) + '%'; }
    const sp = $('speed'); if (p.veh) { sp.classList.remove('hidden'); $('spv').textContent = Math.round(Math.abs(p.veh.speed) * 3.6); $('alt').textContent = p.veh.air ? 'ALT ' + Math.round(p.veh.y) + ' m' : ''; } else sp.classList.add('hidden');
    $('fps').textContent = SET.fps ? Math.round(fps) + ' FPS' : '';
  }
}
function drawMinimap(pl, camYaw) {
  const c = $('mm'), g = c.getContext('2d'), W = c.width, px = pl.veh ? pl.veh.x : pl.x, pz = pl.veh ? pl.veh.z : pl.z, k = MAP.k, Z = 1.6, hd = pl.veh ? pl.veh.yaw : pl.yaw;
  g.clearRect(0, 0, W, W); g.save(); g.translate(W / 2, W / 2); g.rotate(camYaw + PI); g.scale(Z, Z);
  g.drawImage(MAP.cv, -(px + MAP.half) * k, -(pz + MAP.half) * k);
  const q = (x, z) => [(x - px) * k, (z - pz) * k], dot = (x, z, col, r) => { const p = q(x, z); g.fillStyle = col; g.beginPath(); g.arc(p[0], p[1], r / Z, 0, TAU); g.fill(); };
  for (const t of missionTargets()) { if (t.enemy) { dot(t.x, t.z, '#ff4a4a', 4); continue; } let p = q(t.x, t.z); const d = Math.hypot(p[0], p[1]), lim = W * .4 / Z; if (d > lim) p = [p[0] / d * lim, p[1] / d * lim]; g.fillStyle = '#f5c542'; g.strokeStyle = '#000'; g.lineWidth = 2 / Z; g.beginPath(); g.arc(p[0], p[1], 8 / Z, 0, TAU); g.fill(); g.stroke(); }
  for (const e of ENEMIES) if (e.st !== 'dead' && dist(e.x, e.z, px, pz) < 150) { const p = q(e.x, e.z); g.fillStyle = e.type === 'gunman' ? '#ff2a2a' : e.type === 'zombie' ? '#5f5' : '#ff8a3a'; g.strokeStyle = '#000'; g.lineWidth = 1; g.beginPath(); g.arc(p[0], p[1], 4 / Z, 0, TAU); g.fill(); g.stroke(); }
  for (const k2 in NPCS) { const n = NPCS[k2]; if (dist(n.x, n.z, px, pz) < 180) dot(n.x, n.z, '#7cf', 4); }
  for (const v of VEHS) if (!v.ai && v !== pl.veh && dist(v.x, v.z, px, pz) < 200) dot(v.x, v.z, '#fff', 3.5);
  g.restore(); g.save(); g.translate(W / 2, W / 2); g.rotate(camYaw - hd); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.fill(); g.stroke(); g.restore();
}
