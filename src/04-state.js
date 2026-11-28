/* ===== Game state, economy, progression, save/load ===== */
const INR = 83;
const BIZ = [
  { id: 'juice', name: 'Sheru Juice Bar', ic: '🥤', cost: 2500, inc: 83 },
  { id: 'tech', name: 'Mane Tech Startup', ic: '💻', cost: 25e3, inc: 833 },
  { id: 'boutique', name: 'Gold Mane Boutique', ic: '👜', cost: 250e3, inc: 8.33e3 },
  { id: 'estate', name: 'Pride Real Estate', ic: '🏢', cost: 2.5e6, inc: 83.3e3 },
  { id: 'hotel', name: 'Royal Hotel Chain', ic: '🏨', cost: 25e6, inc: 833e3 },
  { id: 'airline', name: 'Sheru Airways', ic: '✈️', cost: 250e6, inc: 8.33e6 },
  { id: 'energy', name: 'Savanna Energy', ic: '🛢️', cost: 2.5e9, inc: 83.3e6 },
  { id: 'space', name: 'Lionstar Space Agency', ic: '🚀', cost: 25e9, inc: 833e6 },
  { id: 'holding', name: 'Sheru Global Holdings', ic: '👑', cost: 250e9, inc: 8.33e9 }
];
const REGIONS = [
  { id: 'mumbai', name: 'Mumbai', cost: 5e6 }, { id: 'dubai', name: 'Dubai', cost: 100e6 }, { id: 'london', name: 'London', cost: 2e9 },
  { id: 'tokyo', name: 'Tokyo', cost: 50e9 }, { id: 'newyork', name: 'New York', cost: 500e9 }
];
const PROPS = [
  { id: 'penthouse', name: 'Sky Penthouse', ic: '🏙️', cost: 150e3 }, { id: 'villa', name: 'Beach Villa', ic: '🏖️', cost: 1.2e6 },
  { id: 'mansion', name: 'Royal Mansion', ic: '🏰', cost: 25e6 }, { id: 'island', name: 'Private Island Resort', ic: '🏝️', cost: 800e6 },
  { id: 'palace', name: 'Golden Palace', ic: '🕌', cost: 40e9 }
];
const ASSETS = [
  { id: 'gold', name: 'Gold Bullion', ic: '🥇', p0: 1000, vol: .008, dr: .0003 }, { id: 'tech', name: 'SherTech Index', ic: '📈', p0: 500, vol: .02, dr: .0004 },
  { id: 'crypto', name: 'KingCoin', ic: '🪙', p0: 100, vol: .05, dr: .0003 }, { id: 'fund', name: 'Real-Estate Fund', ic: '🏗️', p0: 2000, vol: .006, dr: .0002 }
];
const UPS = [
  { id: 'hp', name: 'Mane Vitality', ic: '❤️', d: '+25 max health', max: 10 }, { id: 'sta', name: 'Lion Lungs', ic: '💨', d: '+18 max stamina', max: 10 },
  { id: 'str', name: 'Pride Strength', ic: '💪', d: '+12% punch & kick damage', max: 10 }, { id: 'spd', name: 'Savanna Sprint', ic: '⚡', d: '+4% move speed', max: 10 }
];
const MILESTONES = [
  { n: '₹1 Million', v: 1e6 / INR }, { n: '1 Arab (₹100 Cr)', v: 1e9 / INR }, { n: '1 Billion Dollars', v: 1e9 },
  { n: '1 Kharab (₹10,000 Cr)', v: 1e11 / INR }, { n: '1 Trillion Dollars', v: 1e12 }
];
const LOCS = [
  { id: 'plaza', n: 'Sheru Plaza', lvl: 1, x: -60, z: -22, ic: '⛲' }, { id: 'showroom', n: 'Sheru Motors Showroom', lvl: 1, x: 60, z: 0, ic: '🚗' },
  { id: 'tower', n: 'Sheru Tower (HQ)', lvl: 2, x: 60, z: 30, ic: '🏢' }, { id: 'mall', n: 'Golden Mall', lvl: 3, x: -180, z: 0, ic: '🛍️' },
  { id: 'beach', n: 'Beach Resort', lvl: 4, x: 520, z: 0, ic: '🏖️' }, { id: 'desert', n: 'Desert Race Track', lvl: 5, x: -600, z: 0, ic: '🏜️' },
  { id: 'airport', n: 'Private Airport', lvl: 6, x: 0, z: -560, ic: '✈️' }, { id: 'mansion', n: 'Royal Mansions', lvl: 7, x: 420, z: 358, ic: '🏰' },
  { id: 'tunnel', n: 'Underground Racing', lvl: 8, x: -420, z: 358, ic: '🏁' }, { id: 'skyline', n: 'Skyline Arena', lvl: 9, x: 180, z: 118, ic: '🥊' },
  { id: 'metro', n: 'Metro Station (Elevated)', lvl: 1, x: -180, z: -17, ic: '🚇' }, { id: 'metro2', n: 'Metro Underground (stairs)', lvl: 1, x: -60, z: -10.6, ic: '🚇' },
  { id: 'river', n: 'River Dock (Speedboats)', lvl: 1, x: -60, z: 722, ic: '🚤' }, { id: 'jungle', n: 'Jungle Temple', lvl: 2, x: -440, z: 845, ic: '🌴' }
];
const ACH = [
  { id: 'a1', n: 'The Rise', d: 'Complete your first mission', xp: 100, f: () => S.mission.i >= 1 },
  { id: 'a2', n: '₹1 Million Club', d: 'Reach ₹1 Million net worth', xp: 150, f: () => G.net >= 1e6 / INR },
  { id: 'a3', n: 'Arabpati', d: 'Reach 1 Arab net worth', xp: 300, f: () => G.net >= 1e9 / INR },
  { id: 'a4', n: 'Billionaire', d: 'Reach $1 Billion', xp: 800, f: () => G.net >= 1e9 },
  { id: 'a5', n: 'Kharabpati', d: 'Reach 1 Kharab', xp: 1500, f: () => G.net >= 1e11 / INR },
  { id: 'a6', n: 'Trillion Dollar King', d: 'Reach $1 Trillion', xp: 5000, f: () => G.net >= 1e12 },
  { id: 'a7', n: 'Supercar Owner', d: 'Own a supercar', xp: 200, f: () => S.veh.aurum },
  { id: 'a8', n: 'Collector', d: 'Own 5 vehicles', xp: 300, f: () => Object.keys(S.veh).length >= 5 },
  { id: 'a9', n: 'Sky Lion', d: 'Fly a helicopter', xp: 200, f: () => S.stats.heli > 0 },
  { id: 'a10', n: 'Street King', d: 'Defeat 25 enemies', xp: 300, f: () => S.stats.kills >= 25 },
  { id: 'a11', n: 'Tycoon', d: 'Own 5 businesses', xp: 300, f: () => Object.keys(S.biz).length >= 5 },
  { id: 'a12', n: 'Landlord', d: 'Own the Royal Mansion', xp: 250, f: () => S.props.mansion },
  { id: 'a13', n: 'Treasure Hunter', d: 'Collect 15 cash bags', xp: 250, f: () => S.stats.bags >= 15 },
  { id: 'a14', n: 'Road Warrior', d: 'Drive 10 km', xp: 200, f: () => S.stats.dist >= 10000 },
  { id: 'a15', n: 'Level 10', d: 'Reach level 10', xp: 400, f: () => S.lvl >= 10 },
  { id: 'a16', n: 'Race Winner', d: 'Win the desert race', xp: 300, f: () => S.stats.races > 0 }
];
const G = { net: 0, income: 0, parts: {}, time: 0, weather: { type: 'clear', rain: 0, cloud: .4, timer: 60, flash: 0 }, inGame: false, paused: true, toasts: [] };
let S = null, SET = { q: 1, music: .5, sfx: .8, master: .8, sens: 1, invert: false, weather: true, touch: 'auto', fps: false };

function newState() {
  const prices = {}; ASSETS.forEach(a => prices[a.id] = a.p0);
  return {
    v: 1, name: 'SHERU', named: false, cash: 5000, xp: 0, lvl: 1, sp: 0, up: { hp: 0, sta: 0, str: 0, spd: 0 }, biz: {}, props: {}, veh: { cruiser: true }, regions: 0,
    stocks: {}, prices, mission: { i: 0, step: 0 }, ach: {}, bagsTaken: {}, stats: { kills: 0, dist: 0, bags: 0, races: 0, heli: 0, play: 0, earned: 0 },
    pos: { x: -60, z: -12, yaw: 0 }, tod: 9.5, t: Date.now()
  };
}
/* ---- number formatting (safe for huge values) ---- */
function capv(v) { return !isFinite(v) ? 9e15 : Math.max(0, Math.min(v, 9e15)); }
function fmt(v) {
  v = capv(v); if (v >= 1e12) return '$' + (v / 1e12).toFixed(2) + 'T'; if (v >= 1e9) return '$' + (v / 1e9).toFixed(2) + 'B'; if (v >= 1e6) return '$' + (v / 1e6).toFixed(2) + 'M';
  if (v >= 1e4) return '$' + (v / 1e3).toFixed(1) + 'K'; return '$' + Math.floor(v).toLocaleString('en-US');
}
function fmtInr(v) {
  const i = capv(v) * INR; if (i >= 1e11) return '₹' + (i / 1e11).toFixed(2) + ' Kharab'; if (i >= 1e9) return '₹' + (i / 1e9).toFixed(2) + ' Arab';
  if (i >= 1e7) return '₹' + (i / 1e7).toFixed(2) + ' Cr'; if (i >= 1e5) return '₹' + (i / 1e5).toFixed(2) + ' Lakh'; return '₹' + Math.floor(i).toLocaleString('en-IN');
}
/* ---- economy ---- */
function bizLvl(id) { return S.biz[id] || null; }
function regionMult() { return 1 + 0.5 * S.regions; }
function bizIncome(b) { const o = S.biz[b.id]; if (!o) return 0; return b.inc * (1 + .5 * o.lvl) * (1 + .1 * o.staff) * regionMult(); }
function bizUpCost(b) { const o = S.biz[b.id]; return b.cost * .6 * Math.pow(1.8, o.lvl); }
function bizHireCost(b) { const o = S.biz[b.id]; return b.cost * .15 * Math.pow(1.3, o.staff); }
function totalIncome() { let t = 0; BIZ.forEach(b => t += bizIncome(b)); return t; }
function stockValue() { let t = 0; ASSETS.forEach(a => t += (S.stocks[a.id] || 0) * S.prices[a.id]); return t; }
function propValue() { let t = 0; PROPS.forEach(p => { if (S.props[p.id]) t += p.cost; }); return t; }
function vehValue() { let t = 0; for (const k in S.veh) if (VEH[k]) t += VEH[k].price * .8; return t; }
function bizValue() { let t = 0; BIZ.forEach(b => { const o = S.biz[b.id]; if (o) t += b.cost * (1 + .35 * o.lvl + .05 * o.staff); }); return t; }
function calcNet() {
  G.parts = { bank: S.cash, biz: bizValue(), prop: propValue(), veh: vehValue(), inv: stockValue() };
  G.net = capv(G.parts.bank + G.parts.biz + G.parts.prop + G.parts.veh + G.parts.inv); G.income = totalIncome(); return G.net;
}
function addCash(v, quiet) { S.cash = capv(S.cash + v); if (v > 0) S.stats.earned = capv(S.stats.earned + v); if (!quiet && v >= 1) { toast('+' + fmt(v), 'cash'); playSfx('coin'); } }
function spend(v) { if (S.cash < v - 1e-6) { toast('Not enough cash', 'bad'); playSfx('error'); return false; } S.cash = capv(S.cash - v); return true; }
function xpNeed(l) { return Math.floor(100 * Math.pow(l, 1.45)); }
function addXp(v) {
  S.xp += v;
  while (S.lvl < 50 && S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; S.sp++; toast('LEVEL UP! Level ' + S.lvl + ' · +1 skill point', 'lvl'); playSfx('levelup'); if (G.player) { G.player.hp = maxHp(); G.player.sta = maxSta(); } }
}
const maxHp = () => 100 + 25 * S.up.hp, maxSta = () => 100 + 18 * S.up.sta, dmgMul = () => 1 + .12 * S.up.str, spdMul = () => 1 + .04 * S.up.spd;
function toast(t, k) { G.toasts.push({ t, k: k || '' }); if (typeof showToast === 'function') showToast(t, k); }
function buyBiz(id) { const b = BIZ.find(x => x.id === id); if (S.biz[id] || !spend(b.cost)) return; S.biz[id] = { lvl: 0, staff: 0 }; toast(b.name + ' acquired!', 'good'); playSfx('buy'); saveGame(); }
function upBiz(id) { const b = BIZ.find(x => x.id === id), o = S.biz[id]; if (o.lvl >= 10) return; if (spend(bizUpCost(b))) { o.lvl++; playSfx('buy'); } }
function hireBiz(id) { const b = BIZ.find(x => x.id === id), o = S.biz[id]; if (o.staff >= 20) return; if (spend(bizHireCost(b))) { o.staff++; playSfx('buy'); } }
function buyProp(id) { const p = PROPS.find(x => x.id === id); if (S.props[id] || !spend(p.cost)) return; S.props[id] = true; toast(p.name + ' purchased!', 'good'); playSfx('buy'); saveGame(); }
function expandRegion() { const r = REGIONS[S.regions]; if (!r) return; if (spend(r.cost)) { S.regions++; toast('Empire expanded to ' + r.name + '! Income ×' + regionMult().toFixed(1), 'good'); playSfx('mission'); saveGame(); } }
function trade(id, amt, buy) { // amt in dollars
  const p = S.prices[id];
  if (buy) { if (!spend(amt)) return; S.stocks[id] = (S.stocks[id] || 0) + amt / p; playSfx('buy'); }
  else { const have = (S.stocks[id] || 0) * p, v = Math.min(amt, have); if (v <= 0) return; S.stocks[id] -= v / p; if (S.stocks[id] < 1e-9) S.stocks[id] = 0; addCash(v, true); playSfx('coin'); }
}
function upgradeSkill(id) { const u = UPS.find(x => x.id === id); if (S.sp > 0 && S.up[id] < u.max) { S.sp--; S.up[id]++; playSfx('buy'); if (G.player) { G.player.hp = Math.min(maxHp(), G.player.hp + 25); } } }
let _stockT = 0;
function economyTick(dt) {
  addCash(totalIncome() * dt, true); _stockT += dt;
  if (_stockT > 2) { _stockT = 0; ASSETS.forEach(a => { const g = (Math.random() + Math.random() + Math.random() - 1.5) * 1.6; S.prices[a.id] = clamp(S.prices[a.id] * Math.exp(a.dr + a.vol * g + (a.p0 - S.prices[a.id]) / a.p0 * .0004), a.p0 * .25, a.p0 * 60); }); }
  calcNet(); S.stats.play += dt;
}
let _achT = 0;
function achTick(dt) {
  _achT += dt; if (_achT < 1) return; _achT = 0;
  for (const a of ACH) if (!S.ach[a.id] && a.f()) { S.ach[a.id] = true; toast('🏆 Achievement: ' + a.n, 'ach'); playSfx('ach'); addXp(a.xp); }
}
/* ---- persistence ---- */
let MEM = {};
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return MEM[k] || null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { MEM[k] = v; } }, del(k) { try { localStorage.removeItem(k); } catch (e) { delete MEM[k]; } } };
function saveGame(manual) {
  if (!S) return; try {
    if (G.player) { S.pos = { x: G.player.veh ? G.player.veh.x : G.player.x, z: G.player.veh ? G.player.veh.z : G.player.z, yaw: G.player.yaw }; }
    S.tod = G.tod; S.t = Date.now(); store.set('sheru_save_v1', JSON.stringify(S)); if (manual) toast('Game saved 💾', 'good');
  } catch (e) { }
}
function loadGame() {
  const raw = store.get('sheru_save_v1'); if (!raw) return null;
  try {
    const o = JSON.parse(raw), d = newState(); for (const k in d) if (o[k] === undefined) o[k] = d[k]; for (const k in d.stats) if (o.stats[k] === undefined) o.stats[k] = 0;
    for (const a of ASSETS) if (!o.prices[a.id]) o.prices[a.id] = a.p0; return o;
  } catch (e) { return null; }
}
const hasSave = () => !!store.get('sheru_save_v1');
function saveSettings() { store.set('sheru_set_v1', JSON.stringify(SET)); }
function loadSettings() { try { const o = JSON.parse(store.get('sheru_set_v1')); if (o) Object.assign(SET, o); } catch (e) { } }
