/* ===== Procedural audio (WebAudio, 100% original, offline) ===== */
const AU = { ctx: null, vol: { master: .8, music: .5, sfx: .8 }, started: false, step: 0, next: 0, mood: 0, rain: 0, night: 0, eng: null };
function auInit() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = AU.ctx = new C();
    AU.master = c.createGain(); AU.master.connect(c.destination);
    AU.mus = c.createGain(); AU.mus.connect(AU.master); AU.sfx = c.createGain(); AU.sfx.connect(AU.master); AU.amb = c.createGain(); AU.amb.connect(AU.master);
    const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; AU.nb = nb;
    auVol(); auBuildAmbient(); auBuildEngines();
    setInterval(auSchedule, 90); AU.started = true;
  } catch (e) { AU.ctx = null; }
}
function auVol() { if (!AU.ctx) return; AU.master.gain.value = AU.vol.master; AU.mus.gain.value = AU.vol.music * .5; AU.sfx.gain.value = AU.vol.sfx; AU.amb.gain.value = AU.vol.sfx * .6; }
function noiseSrc(loop = true) { const s = AU.ctx.createBufferSource(); s.buffer = AU.nb; s.loop = loop; return s; }
function tone(f, dur, type = 'sine', vol = .3, slide = 0, delay = 0, dest) {
  if (!AU.ctx) return; const c = AU.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(dest || AU.sfx); o.start(t); o.stop(t + dur + .05);
}
function burst(dur, vol, freq, type = 'lowpass', delay = 0, dest) {
  if (!AU.ctx) return; const c = AU.ctx, t = c.currentTime + delay, s = noiseSrc(false), f = c.createBiquadFilter(), g = c.createGain();
  f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest || AU.sfx); s.start(t, Math.random()); s.stop(t + dur + .05);
}
function playSfx(n) {
  if (!AU.ctx) return;
  switch (n) {
    case 'gun': burst(.07, 1, 3500, 'highpass'); burst(.14, .9, 1400); tone(160, .14, 'sawtooth', .45, -120); break;
    case 'gun2': burst(.06, .45, 3000, 'highpass'); burst(.1, .4, 1100); tone(140, .1, 'sawtooth', .2, -90); break;
    case 'zombie': tone(85, .7, 'sawtooth', .35, -35); tone(60, .9, 'square', .2, -20, .15); burst(.5, .25, 400); break;
    case 'click': tone(900, .06, 'triangle', .15); break;
    case 'punch': burst(.12, .6, 900); tone(120, .12, 'sine', .5, -60); break;
    case 'kick': burst(.18, .7, 700); tone(90, .18, 'sine', .6, -50); break;
    case 'hit': burst(.15, .8, 1200); tone(70, .2, 'square', .3, -30); break;
    case 'block': tone(400, .1, 'square', .2, -150); burst(.08, .4, 3000, 'highpass'); break;
    case 'dodge': burst(.25, .3, 1500, 'bandpass'); break;
    case 'jump': tone(300, .15, 'sine', .15, 250); break;
    case 'coin': tone(988, .09, 'square', .12); tone(1319, .18, 'square', .12, 0, .08); break;
    case 'buy': tone(660, .1, 'triangle', .2); tone(880, .1, 'triangle', .2, 0, .09); tone(1320, .25, 'triangle', .2, 0, .18); break;
    case 'error': tone(160, .2, 'sawtooth', .2, -40); break;
    case 'levelup': [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .3, 'triangle', .25, 0, i * .09)); break;
    case 'mission': [392, 523, 659, 784].forEach((f, i) => { tone(f, .6, 'triangle', .22, 0, i * .12); tone(f / 2, .6, 'sine', .2, 0, i * .12); }); tone(1047, 1.2, 'triangle', .25, 0, .5); break;
    case 'horn': tone(330, .35, 'square', .15); tone(415, .35, 'square', .15); break;
    case 'crash': burst(.5, .9, 600); tone(60, .4, 'sawtooth', .4, -30); break;
    case 'thunder': burst(2.2, .9, 220); break;
    case 'door': tone(200, .08, 'square', .15); tone(140, .1, 'square', .15, 0, .08); break;
    case 'ach': [880, 1175, 1760].forEach((f, i) => tone(f, .35, 'sine', .2, 0, i * .1)); break;
  }
}
/* ---- generative luxury trap-lounge music ---- */
const SCALE = [0, 3, 5, 7, 10], CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], BASS = [45, 41, 36, 43];
const mf = n => 440 * Math.pow(2, (n - 69) / 12);
function auSchedule() {
  if (!AU.ctx || AU.ctx.state !== 'running' || AU.vol.music <= 0) return;
  const c = AU.ctx, spb = 60 / (AU.mood ? 104 : 88) / 4;
  if (AU.next < c.currentTime) AU.next = c.currentTime + .05;
  while (AU.next < c.currentTime + .35) {
    const s = AU.step++, t = AU.next - c.currentTime, bar = (s >> 4) & 3, st = s & 15;
    if (st === 0) for (const n of CHORDS[bar]) tone(mf(n), spb * 15, 'sawtooth', .035, 0, t, AU.mus);
    if (st % 8 === 0 || st === 6 || st === 11 && AU.mood) tone(mf(BASS[bar]), spb * 3, 'sine', .32, -8, t, AU.mus);
    if (st % 4 === 0) burst(.05, .12, 7000, 'highpass', t, AU.mus);
    if (st === 4 || st === 12) burst(.12, .25, 1800, 'bandpass', t, AU.mus);
    if (AU.mood && st % 2 === 1) burst(.03, .06, 9000, 'highpass', t, AU.mus);
    if (st % 2 === 0 && Math.random() < .55) tone(mf(69 + 12 + SCALE[(Math.random() * 5) | 0] + (bar === 1 ? -4 : 0)), spb * 3, 'triangle', .06, 0, t, AU.mus);
    AU.next += spb;
  }
}
/* ---- engines + ambient ---- */
function auBuildEngines() {
  const c = AU.ctx, mk = () => { const g = c.createGain(); g.gain.value = 0; g.connect(AU.sfx); return g; };
  const car = mk(), o1 = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter();
  o1.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 600; o1.connect(f); o2.connect(f); f.connect(car); o1.start(); o2.start();
  const heli = mk(), hn = noiseSrc(), hf = c.createBiquadFilter(), lfo = c.createOscillator(), lg = c.createGain(), hm = c.createGain();
  hf.type = 'bandpass'; hf.frequency.value = 220; hm.gain.value = .5; lfo.frequency.value = 14; lg.gain.value = .5; lfo.connect(lg); lg.connect(hm.gain); hn.connect(hf); hf.connect(hm); hm.connect(heli); hn.start(); lfo.start();
  const jet = mk(), jn = noiseSrc(), jf = c.createBiquadFilter(), jo = c.createOscillator(), jg = c.createGain(); jf.type = 'lowpass'; jf.frequency.value = 800; jn.connect(jf); jf.connect(jet); jo.type = 'sawtooth'; jo.frequency.value = 300; jg.gain.value = .05; jo.connect(jg); jg.connect(jet); jn.start(); jo.start();
  AU.eng = { car, o1, o2, f, heli, lfo, hf, jet, jf, jo };
}
function auBuildAmbient() {
  const c = AU.ctx;
  const w = noiseSrc(), wf = c.createBiquadFilter(), wg = c.createGain(); wf.type = 'lowpass'; wf.frequency.value = 400; wg.gain.value = .05; w.connect(wf); wf.connect(wg); wg.connect(AU.amb); w.start(); AU.wind = { wf, wg };
  const r = noiseSrc(), rf = c.createBiquadFilter(), rg = c.createGain(); rf.type = 'highpass'; rf.frequency.value = 2500; rg.gain.value = 0; r.connect(rf); rf.connect(rg); rg.connect(AU.amb); r.start(); AU.rainG = rg;
}
function auUpdate(dt, g) { // g: {veh:{kind,speedN,thr}|null, rain, night, windy}
  if (!AU.ctx) return; const c = AU.ctx, t = c.currentTime, E = AU.eng;
  let cg = 0, hg = 0, jg = 0;
  if (g.veh) {
    const v = g.veh;
    if (v.kind === 'car') { cg = .09 + .1 * Math.abs(v.thr); const sn = Math.min(1, v.speedN), gear = Math.min(4, Math.floor(sn * 5)), rp = (sn * 5 - gear) * .7 + .3; const f = 38 + rp * 120 + gear * 8 + v.thr * 20; E.o1.frequency.setTargetAtTime(f, t, .05); E.o2.frequency.setTargetAtTime(f * .5, t, .05); E.f.frequency.setTargetAtTime(350 + sn * 900 + v.thr * 500, t, .08); }
    else if (v.kind === 'heli') { hg = .35; E.lfo.frequency.setTargetAtTime(11 + v.thr * 6, t, .2); }
    else if (v.kind === 'jet') { jg = .25 + v.speedN * .3; E.jf.frequency.setTargetAtTime(500 + v.speedN * 3000, t, .2); E.jo.frequency.setTargetAtTime(200 + v.speedN * 1200, t, .2); }
  }
  E.car.gain.setTargetAtTime(cg, t, .1); E.heli.gain.setTargetAtTime(hg, t, .2); E.jet.gain.setTargetAtTime(jg, t, .2);
  AU.rainG.gain.setTargetAtTime(g.rain * .12, t, .5); AU.wind.wg.gain.setTargetAtTime(.04 + g.rain * .04 + (g.veh ? Math.min(.08, g.veh.speedN * .1) : 0), t, .4);
  AU.mood = g.veh ? 1 : 0;
  AU.bird = (AU.bird || 0) - dt; if (AU.bird < 0) { AU.bird = rr(2, 6); if (g.night < .4 && g.rain < .3) { const f = rr(2200, 3800); tone(f, .08, 'sine', .05, 600, 0, AU.amb); tone(f * 1.2, .1, 'sine', .05, 500, .1, AU.amb); } else if (g.night > .6) { for (let i = 0; i < 3; i++) tone(4200, .03, 'square', .015, 0, i * .07, AU.amb); } }
}
