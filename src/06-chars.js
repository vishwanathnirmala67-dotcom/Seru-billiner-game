/* ===== Anthropomorphic lion characters (procedural, animated) ===== */
const PAL = {
  zombie: { fur: [.5, .78, .42], furL: [.62, .88, .52], mane: [.28, .5, .22], maneH: [.4, .65, .3], cloth: [.42, .4, .32], trim: [.4, .15, .12], pants: [.2, .2, .18], shoe: [.1, .1, .08], sc: 1 },
  gunman: { fur: [.75, .55, .35], furL: [.88, .72, .52], mane: [.12, .1, .08], maneH: [.22, .18, .12], cloth: [.08, .09, .12], trim: [.85, .15, .1], pants: [.07, .07, .09], shoe: [.05, .05, .05], sc: 1 },
  sheru: { fur: [.93, .6, .2], furL: [.99, .8, .5], mane: [.8, .38, .06], maneH: [.97, .64, .16], cloth: [.97, .97, .98], trim: [1, .78, .2], pants: [.96, .96, .98], shoe: [.98, .98, .98], jewel: 1, sc: 1 },
  aarav: { fur: [.97, .97, .95], furL: [1, 1, 1], mane: [.82, .84, .88], maneH: [1, 1, 1], cloth: [.05, .05, .07], trim: [.95, .75, .25], pants: [.06, .06, .08], shoe: [.04, .04, .04], suit: 1, sc: 1.1 },
  thug: { fur: [.7, .5, .3], furL: [.85, .7, .5], mane: [.2, .13, .08], maneH: [.35, .22, .12], cloth: [.55, .08, .08], trim: [.1, .1, .1], pants: [.12, .12, .15], shoe: [.1, .1, .1], sc: 1 },
  brute: { fur: [.6, .42, .25], furL: [.8, .65, .45], mane: [.12, .08, .05], maneH: [.25, .16, .1], cloth: [.14, .14, .18], trim: [.6, .1, .1], pants: [.2, .2, .24], shoe: [.1, .1, .1], sc: 1.25 },
  boss: { fur: [.18, .16, .2], furL: [.35, .32, .38], mane: [.08, .05, .12], maneH: [.4, .2, .6], cloth: [.35, .1, .5], trim: [.9, .8, .3], pants: [.1, .08, .14], shoe: [.05, .05, .05], suit: 1, jewel: 1, sc: 1.45 },
  raja: { fur: [.85, .65, .35], furL: [.95, .82, .6], mane: [.45, .25, .1], maneH: [.6, .38, .15], cloth: [.2, .3, .5], trim: [.9, .8, .4], pants: [.2, .2, .25], shoe: [.25, .15, .1], sc: 1 },
  kapoor: { fur: [.88, .7, .4], furL: [.96, .85, .65], mane: [.3, .3, .32], maneH: [.55, .55, .58], cloth: [.35, .2, .1], trim: [.9, .75, .3], pants: [.25, .22, .2], shoe: [.12, .08, .05], suit: 1, sc: 1 },
  veer: { fur: [.9, .62, .28], furL: [.98, .8, .55], mane: [.5, .3, .1], maneH: [.7, .45, .15], cloth: [.1, .18, .35], trim: [.9, .9, .9], pants: [.08, .14, .3], shoe: [.1, .1, .12], sc: 1 }
};
const PED_CLOTH = [[.8, .2, .2], [.2, .4, .8], [.2, .7, .4], [.9, .7, .2], [.6, .3, .7], [.9, .9, .9], [.2, .2, .25], [.9, .5, .15]];
const PED_PANTS = [[.15, .15, .2], [.3, .25, .2], [.2, .3, .5], [.6, .6, .65]];
function pedPal() { const f = pick([[.9, .62, .25], [.85, .68, .4], [.95, .8, .55], [.75, .5, .25], [.96, .93, .86]]), m = pick([[.4, .22, .08], [.65, .4, .12], [.2, .12, .06], [.8, .7, .5]]), c = pick(PED_CLOTH);
  return { fur: f, furL: [Math.min(1, f[0] + .1), Math.min(1, f[1] + .12), Math.min(1, f[2] + .12)], mane: m, maneH: [m[0] + .15, m[1] + .1, m[2] + .05], cloth: c, trim: [1, 1, 1], pants: pick(PED_PANTS), shoe: [.15, .15, .15], sc: rr(.92, 1.05) }; }

const EYE = [.98, .98, 1], DK = [.08, .05, .04], GLD = [1, .78, .22], NOSE = [.18, .08, .08];
/* a: {ph, spd(0..1), punch(0..1)|0, kick, block(0..1), roll(0..1), air, dead(0..1), sit, hurt} */
function drawLion(ms, pal, a, lod) {
  const sc = pal.sc, P = part;
  ms.push().S(sc, sc, sc);
  const ph = a.ph, spd = a.spd, sw = Math.sin(ph) * .85 * spd, bob = Math.abs(Math.sin(ph)) * .06 * spd, air = a.air ? 1 : 0;
  let lL = sw, lR = -sw, aL = -sw * .9, aR = sw * .9, elbL = -.2 - spd * .5, elbR = -.2 - spd * .5, torsoTw = 0, lean = spd * .12, kneeL = Math.max(0, -sw) * .9 * spd, kneeR = Math.max(0, sw) * .9 * spd;
  if (air) { lL = -.6; lR = .3; aL = -2.4; aR = -2.4; kneeL = 1.0; kneeR = .3; }
  if (a.punch) { const t = Math.sin(a.punch * PI); aR = -1.5 * t; elbR = -.15; torsoTw = -.5 * t; aL = -.7 * t; elbL = -1.3 * t; }
  if (a.kick) { const t = Math.sin(a.kick * PI); lR = -1.5 * t; kneeR = .2; lean = -.15 * t; aL = -.6; aR = .6; }
  if (a.block) { aL = aR = -1.3 * a.block; elbL = elbR = -1.5 * a.block; lean = .1; }
  if (a.sit) { lL = lR = -1.4; kneeL = kneeR = 1.4; aL = aR = -1.0; elbL = elbR = -.4; }
  const dead = a.dead || 0, roll = a.roll || 0;
  ms.push().T(0, .95 + (a.sit ? -.35 : 0) - bob - dead * .62, 0);
  if (dead) ms.RX(-dead * 1.5);
  if (roll) ms.T(0, .1, 0).RX(roll * TAU * 1).T(0, -.1, 0);
  if (a.hurt) ms.RX(-.25 * a.hurt);
  const cl = pal.cloth, tr = pal.trim, fur = pal.fur;
  if (lod >= 2) { // far LOD
    P(ms, 'cube', 0, .35, 0, .5, .85, .28, cl, .1, 0, 0); P(ms, 'sphere', 0, .95, 0, .75, .75, .75, pal.mane, .05, 0, 0); P(ms, 'cube', 0, -.45, 0, .38, .9, .24, pal.pants, .1, 0, 0); ms.pop().pop(); return;
  }
  // torso (leaning)
  ms.push().RX(lean).RY(torsoTw);
  P(ms, 'cube', 0, .52, 0, .62, .34, .3, cl, .25, .1, 0); // chest/shoulders
  P(ms, 'cube', 0, .22, 0, .46, .34, .26, cl, .25, .1, 0); // waist
  if (pal.suit) { P(ms, 'cube', 0, .5, .152, .14, .32, .02, [.95, .95, .95], .2, 0, 0); P(ms, 'cube', -.17, .52, .156, .02, .34, .02, tr, .6, .8, 0); P(ms, 'cube', .17, .52, .156, .02, .34, .02, tr, .6, .8, 0); P(ms, 'cube', 0, .08, .15, .1, .04, .02, tr, .7, .9, 0); }
  else { P(ms, 'cube', 0, .4, .152, .035, .66, .02, tr, .7, .9, .1); P(ms, 'cube', -.311, .42, 0, .02, .56, .3, tr, .6, .8, 0); P(ms, 'cube', .311, .42, 0, .02, .56, .3, tr, .6, .8, 0); }
  P(ms, 'cube', 0, .72, 0, .3, .08, .26, cl, .2, 0, 0);
  if (pal.jewel) { for (let i = 0; i < 9; i++) { const an = i / 9 * TAU; P(ms, 'sphere', Math.sin(an) * .15, .72, Math.cos(an) * .15 + .03, .045, .045, .045, GLD, .9, 1, .15); } P(ms, 'sphere', 0, .6, .17, .085, .085, .06, GLD, 1, 1, .25); }
  // head
  ms.push().T(0, .98, .02).RX(-lean * .8);
  P(ms, 'sphere', 0, 0, -.05, .78, .78, .6, pal.mane, .05, 0, 0); // mane back mass
  const nT = lod ? 6 : 10; for (let i = 0; i < nT; i++) { const an = i / nT * TAU; P(ms, 'sphere', Math.cos(an) * .33, Math.sin(an) * .33, -.02, .24, .24, .24, i % 2 ? pal.maneH : pal.mane, .05, 0, 0); }
  P(ms, 'sphere', 0, 0, .04, .38, .38, .36, fur, .08, 0, 0); // face
  P(ms, 'cube', 0, -.07, .2, .17, .11, .15, pal.furL, .06, 0, 0); // muzzle
  P(ms, 'cube', 0, .01, .275, .075, .05, .04, NOSE, .5, 0, 0);
  P(ms, 'cube', 0, -.13, .27, .1, .018, .02, DK, 0, 0, 0);
  for (const s of [-1, 1]) {
    P(ms, 'sphere', s * .09, .06, .19, .075, .085, .05, EYE, .5, 0, 0); P(ms, 'sphere', s * .09, .06, .225, .04, .05, .02, [.85, .6, .1], .6, 0, .2); P(ms, 'sphere', s * .09, .06, .238, .022, .03, .01, DK, .8, 0, 0);
    ms.push().T(s * .09, .125, .2).RZ(-s * .35).S(.1, .02, .03); prim('cube', ms, DK, 0, 0, 0); ms.pop();
    P(ms, 'sphere', s * .15, .2, .0, .12, .12, .07, fur, .05, 0, 0); P(ms, 'sphere', s * .15, .2, .03, .06, .06, .03, [.8, .5, .5], 0, 0, 0);
  }
  ms.pop(); // head
  // arms
  for (const s of [-1, 1]) {
    const ang = s < 0 ? aL : aR, el = s < 0 ? elbL : elbR;
    ms.push().T(s * .38, .58, 0).RX(ang).RZ(s * .08);
    P(ms, 'sphere', 0, 0, 0, .22, .22, .22, cl, .2, 0, 0); P(ms, 'cube', 0, -.16, 0, .17, .34, .17, cl, .22, .1, 0);
    if (pal.sc > 1 || !pal.suit) P(ms, 'cube', s * .088, -.16, 0, .012, .34, .06, tr, .6, .8, 0);
    ms.T(0, -.32, 0).RX(el);
    P(ms, 'cube', 0, -.14, 0, .15, .3, .15, cl, .22, .1, 0);
    if (s < 0 && pal.jewel) { P(ms, 'cube', 0, -.26, 0, .17, .05, .17, GLD, 1, 1, .1); P(ms, 'cube', 0, -.26, .09, .08, .04, .02, [.1, .1, .15], .9, 0, .3); }
    P(ms, 'sphere', 0, -.34, 0, .15, .15, .15, fur, .06, 0, 0);
    ms.pop();
  }
  ms.pop(); // torso
  // pelvis & legs
  P(ms, 'cube', 0, 0, 0, .44, .2, .26, pal.pants, .15, 0, 0);
  for (const s of [-1, 1]) {
    const ang = s < 0 ? lL : lR, kn = s < 0 ? kneeL : kneeR;
    ms.push().T(s * .14, -.08, 0).RX(ang);
    P(ms, 'cube', 0, -.22, 0, .2, .46, .21, pal.pants, .15, 0, 0); if (!pal.suit) P(ms, 'cube', s * .102, -.22, 0, .015, .46, .06, tr, .6, .8, 0);
    ms.T(0, -.44, 0).RX(kn);
    P(ms, 'cube', 0, -.2, 0, .17, .42, .18, pal.pants, .15, 0, 0); if (!pal.suit) P(ms, 'cube', s * .088, -.2, 0, .015, .42, .06, tr, .6, .8, 0);
    P(ms, 'cube', 0, -.44, .05, .2, .12, .34, pal.shoe, .5, .2, 0); if (pal.jewel) P(ms, 'cube', 0, -.44, .05, .205, .03, .35, GLD, .8, .8, 0);
    ms.pop();
  }
  // tail
  ms.push().T(0, -.05, -.14).RX(.9 + Math.sin(ph * .7) * .15); P(ms, 'cube', 0, -.2, 0, .06, .45, .06, fur, .05, 0, 0); P(ms, 'sphere', 0, -.46, 0, .13, .16, .13, pal.mane, .05, 0, 0); ms.pop();
  ms.pop().pop();
}
function drawBlob(ms, x, z, r, alpha) { // cheap shadow for Low quality
  ms.push().T(x, .06, z).S(r * 2, .02, r * 2); prim('cyl', ms, [0, 0, 0.02], 0, 0, 0, alpha); ms.pop();
}
