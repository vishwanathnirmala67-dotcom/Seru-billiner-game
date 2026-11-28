/* ===== Input: keyboard, mouse (pointer lock), touch joystick & buttons ===== */
const IN = { keys: {}, p: {}, dx: 0, dy: 0, jx: 0, jy: 0, touchHold: {}, touch: false, lookT: 0 };
const take = n => { const v = IN.p[n]; IN.p[n] = 0; return v; };
const KEYEDGE = { KeyE: 'act', KeyF: 'veh', KeyJ: 'punch', KeyK: 'kick', KeyC: 'dodge', KeyH: 'horn', KeyG: 'gun', KeyV: 'cam', KeyR: 'fire', Space: 'jump', Enter: 'act' };
function isTouchDevice() { return ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.matchMedia && matchMedia('(pointer:coarse)').matches); }
function applyTouchMode() {
  const on = SET.touch === 'on' || (SET.touch === 'auto' && isTouchDevice()); IN.touch = on;
  document.body.classList.toggle('nojoy', !on); $('touch').classList.toggle('hidden', !(on && G.inGame));
}
function axis() { // merged keyboard + joystick
  const k = IN.keys; let fx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + IN.jx, fy = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) - IN.jy;
  const m = Math.hypot(fx, fy); if (m > 1) { fx /= m; fy /= m; } return [fx, fy];
}
const held = n => IN.keys[n] || IN.touchHold[n];
function initInput() {
  addEventListener('keydown', e => {
    if (e.repeat) { if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); return; }
    if (UI.hubOpen && e.code === 'Escape') { hubClose(); return; }
    if (!G.inGame) return; auInit();
    if (e.code === 'Escape' || e.code === 'KeyP') { if (UI.dlg) return; UI.hubOpen ? hubClose() : (document.exitPointerLock && document.exitPointerLock(), hubOpen('missions')); return; }
    if (UI.hubOpen) return; IN.keys[e.code] = true; if (KEYEDGE[e.code]) IN.p[KEYEDGE[e.code]] = 1; if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (e.code === 'KeyQ') IN.touchHold.block = 0;
  });
  addEventListener('keyup', e => { IN.keys[e.code] = false; });
  addEventListener('blur', () => { IN.keys = {}; IN.touchHold = {}; });
  cv.addEventListener('mousedown', e => { if (!G.inGame || UI.hubOpen || IN.touch) return; auInit(); if (document.pointerLockElement !== cv) { cv.requestPointerLock && cv.requestPointerLock(); return; } if (e.button === 0) IN.p.punch = 1; else if (e.button === 2) IN.p.kick = 1; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('mousemove', e => { if (document.pointerLockElement === cv) { IN.dx += e.movementX; IN.dy += e.movementY; IN.lookT = 0; } });
  addEventListener('wheel', e => { if (G.inGame && !UI.hubOpen) G.camZoom = clamp((G.camZoom || 1) + e.deltaY * .001, .6, 2); }, { passive: true });
  // touch: joystick
  const joy = $('joy'), jb = $('jb'), jk = $('jk'); let jid = null, jx0 = 0, jy0 = 0;
  joy.addEventListener('pointerdown', e => { if (jid !== null) return; jid = e.pointerId; joy.setPointerCapture(jid); const r = joy.getBoundingClientRect(); jx0 = e.clientX; jy0 = e.clientY; jb.style.display = 'block'; jb.style.left = (jx0 - r.left - 60) + 'px'; jb.style.top = (jy0 - r.top - 60) + 'px'; jk.style.left = '35px'; jk.style.top = '35px'; auInit(); });
  joy.addEventListener('pointermove', e => { if (e.pointerId !== jid) return; let dx = e.clientX - jx0, dy = e.clientY - jy0; const m = Math.hypot(dx, dy), R2 = 55; if (m > R2) { dx = dx / m * R2; dy = dy / m * R2; } IN.jx = dx / R2; IN.jy = dy / R2; jk.style.left = (35 + dx) + 'px'; jk.style.top = (35 + dy) + 'px'; if (Math.abs(IN.jx) < .12) IN.jx = 0; if (Math.abs(IN.jy) < .12) IN.jy = 0; IN.sprintJoy = m > R2 * .98; });
  const jend = e => { if (e.pointerId !== jid) return; jid = null; IN.jx = IN.jy = 0; IN.sprintJoy = false; jb.style.display = 'none'; }; joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);
  // touch: camera look
  const look = $('look'); let lid = null, lx = 0, ly = 0;
  look.addEventListener('pointerdown', e => { if (lid !== null) return; lid = e.pointerId; look.setPointerCapture(lid); lx = e.clientX; ly = e.clientY; auInit(); if (UI.dlg) advanceDialog(); });
  look.addEventListener('pointermove', e => { if (e.pointerId !== lid) return; IN.dx += (e.clientX - lx) * 1.4; IN.dy += (e.clientY - ly) * 1.4; lx = e.clientX; ly = e.clientY; IN.lookT = 0; });
  const lend = e => { if (e.pointerId === lid) lid = null; }; look.addEventListener('pointerup', lend); look.addEventListener('pointercancel', lend);
  // touch buttons
  document.querySelectorAll('.tb').forEach(b => {
    const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('p'); auInit(); if (k === 'cam') { camCycle(); return; } if (k === 'sprint') { IN.sprintT = !IN.sprintT; b.classList.toggle('on', IN.sprintT); toast(IN.sprintT ? '⚡ Run ON' : 'Run OFF', 'good'); return; } IN.touchHold[k] = 1; if (['act', 'veh', 'punch', 'kick', 'dodge', 'horn', 'jump', 'gun', 'fire'].includes(k)) IN.p[k] = 1; });
    const up = e => { b.classList.remove('p'); IN.touchHold[k] = 0; }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
  });
  // try to go fullscreen + lock landscape (works on Android Chrome after a tap)
  const goLandscape = () => { try { const el = document.documentElement; (el.requestFullscreen ? el.requestFullscreen() : Promise.reject()).then(() => screen.orientation.lock('landscape')).catch(() => {}); } catch (_) {} };
  document.body.addEventListener('pointerup', () => { if (IN.touch && !document.fullscreenElement) goLandscape(); }, { once: false });
  document.body.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (t) { auInit(); onAction(t.dataset.a); } });
  document.body.addEventListener('input', e => { const s = e.target.dataset && e.target.dataset.s; if (s) { SET[s] = +e.target.value; AU.vol.master = SET.master; AU.vol.music = SET.music; AU.vol.sfx = SET.sfx; auVol(); } });
  $('dialog').addEventListener('click', () => advanceDialog());
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.inGame) { saveGame(); if (!UI.hubOpen) hubOpen('missions'); } });
  addEventListener('beforeunload', () => saveGame());
  addEventListener('resize', () => resizeGL());
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && G.inGame && !UI.hubOpen && !IN.touch && !UI.dlg) hubOpen('missions'); });
}
