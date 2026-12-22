// StayAI ad: audio mix. Synthesised score + sfx + ocean ambience + voice-over, rendered offline.
export const DUR = 38.5, BPM = 96, BEAT = 60 / BPM, BAR = BEAT * 4;
export const VO_AT = [0.5, 5.3, 8.8, 16.6, 22.9, 33.0];
export const CUTS = [5.0, 8.6, 15.0, 22.5, 27.5, 32.5];
export const TYPE = [9.0, 14.6], CHIPS = [9.7, 10.1, 10.8, 12.2, 13.0, 14.2], FUN = [15.6, 16.3, 17.0, 17.7];

export async function renderAudio(voBuffersArr) {
  const SR = 44100, off = new OfflineAudioContext(2, Math.ceil(SR * DUR), SR), N = off;
  const mk = (g = 1) => { const x = N.createGain(); x.gain.value = g; return x; };
  const master = mk(1), comp = N.createDynamicsCompressor();
  comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 3.2; comp.attack.value = .01; comp.release.value = .25;
  const lim = N.createDynamicsCompressor(); lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .08;
  master.connect(comp); comp.connect(lim); lim.connect(N.destination);
  const music = mk(.62), sfx = mk(.8), amb = mk(.5), vo = mk(1.25);
  music.connect(master); sfx.connect(master); amb.connect(master); vo.connect(master);
  // reverb send (synthetic impulse)
  const ir = N.createBuffer(2, SR * 2.4, SR); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
  const verb = N.createConvolver(); verb.buffer = ir; const verbIn = mk(.35), verbOut = mk(.5); verbIn.connect(verb); verb.connect(verbOut); verbOut.connect(master);
  // noise buffers
  const white = N.createBuffer(1, SR * 4, SR), wd = white.getChannelData(0); for (let i = 0; i < wd.length; i++) wd[i] = Math.random() * 2 - 1;
  const brown = N.createBuffer(1, SR * 6, SR), bd = brown.getChannelData(0); let last = 0; for (let i = 0; i < bd.length; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; bd[i] = last * 3.5; }
  const src = (buf, t, dur, loop = false) => { const s = N.createBufferSource(); s.buffer = buf; s.loop = loop; s.start(t, Math.random() * 1); s.stop(t + dur); return s; };
  const chain = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[n.length - 1]; };
  const env = (g, t, peak, a, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  const bq = (type, f, q = 1) => { const b = N.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const osc = (type, f, t, dur) => { const o = N.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + dur); return o; };

  // ---- drums
  const kick = (t, v = 1) => { const o = osc('sine', 150, t, .5), g = mk(0); o.frequency.exponentialRampToValueAtTime(44, t + .13); env(g, t, .95 * v, .002, .42); chain(o, g, music); };
  const clap = (t, v = 1) => { for (let k = 0; k < 3; k++) { const s = src(white, t + k * .011, .2), g = mk(0); env(g, t + k * .011, .38 * v, .001, .09 + k * .03); chain(s, bq('bandpass', 1700, .9), g, music); const g2 = mk(0); } const s2 = src(white, t, .3), g3 = mk(0); env(g3, t, .12 * v, .002, .28); chain(s2, bq('bandpass', 1500, .8), g3, verbIn); };
  const hat = (t, v = 1, open = false) => { const s = src(white, t, open ? .35 : .08), g = mk(0); env(g, t, .2 * v, .001, open ? .22 : .035); chain(s, bq('highpass', 7200), g, music); };
  // ---- tonal
  const bass = (t, f, d, v = 1) => { const o = osc('sawtooth', f, t, d + .1), s = osc('sine', f, t, d + .1), lp = bq('lowpass', 260, 4), g = mk(0); lp.frequency.setValueAtTime(700, t); lp.frequency.exponentialRampToValueAtTime(180, t + d); env(g, t, .5 * v, .008, d); const g2 = mk(.7); o.connect(lp); lp.connect(g); s.connect(g2); g2.connect(g); g.connect(music); };
  const pluck = (t, f, v = 1, pan = 0) => { const o = osc('triangle', f, t, .6), o2 = osc('sine', f * 2.003, t, .4), g = mk(0), lp = bq('lowpass', 3800); lp.frequency.setValueAtTime(5200, t); lp.frequency.exponentialRampToValueAtTime(900, t + .35); env(g, t, .2 * v, .004, .38); const g2 = mk(.35); o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); const p = N.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(music); const s = mk(.3); g.connect(s); s.connect(verbIn); };
  const piano = (t, f, v = 1) => { const g = mk(0); env(g, t, .3 * v, .006, 1.6); [[1, 1], [2, .3], [3, .12], [4, .05]].forEach(([m, a]) => { const o = osc('sine', f * m, t, 1.8), ga = mk(a); o.connect(ga); ga.connect(g); }); g.connect(music); const s = mk(.5); g.connect(s); s.connect(verbIn); };
  const pad = (t, fs, d, v = 1, a = .9) => { fs.forEach((f, i) => { [-7, 7].forEach(dt => { const o = osc('sawtooth', f, t, d + 1.3); o.detune.value = dt + i; const lp = bq('lowpass', 1400, .5), g = mk(0); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.045 * v, t + a); g.gain.setValueAtTime(.045 * v, t + d); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 1.2); chain(o, lp, g, music); const s = mk(.25); g.connect(s); s.connect(verbIn); }); }); };
  const bell = (t, f, v = 1) => { const g = mk(0); env(g, t, .16 * v, .002, 2.4); [[1, 1], [2.76, .35], [5.4, .12]].forEach(([m, a]) => { const o = osc('sine', f * m, t, 2.6), ga = mk(a); o.connect(ga); ga.connect(g); }); g.connect(music); const s = mk(.8); g.connect(s); s.connect(verbIn); };
  // ---- fx
  const impact = (t, v = 1) => { const o = osc('sine', 62, t, 2.4), g = mk(0); o.frequency.exponentialRampToValueAtTime(28, t + 1.8); env(g, t, .9 * v, .004, 2.0); chain(o, g, music); const s = src(white, t, 2.6), g2 = mk(0); env(g2, t, .35 * v, .005, 2.2); chain(s, bq('lowpass', 7000), g2, verbIn); chain(src(white, t, 1.4), bq('highpass', 3500), (() => { const x = mk(0); env(x, t, .18 * v, .004, 1.2); return x; })(), music); };
  const riser = (t0, t1, v = 1) => { const s = src(white, t0, t1 - t0 + .1), bp = bq('bandpass', 400, 1.2), g = mk(0); bp.frequency.setValueAtTime(300, t0); bp.frequency.exponentialRampToValueAtTime(9000, t1); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(.4 * v, t1); g.gain.linearRampToValueAtTime(0, t1 + .05); chain(s, bp, g, music); const o = osc('sawtooth', 110, t0, t1 - t0 + .1), g2 = mk(0), lp = bq('lowpass', 800); o.frequency.exponentialRampToValueAtTime(880, t1); g2.gain.setValueAtTime(0.0001, t0); g2.gain.exponentialRampToValueAtTime(.06 * v, t1); g2.gain.linearRampToValueAtTime(0, t1 + .05); chain(o, lp, g2, music); };
  const whoosh = (t, d = .6, up = true, v = 1) => { const s = src(white, t, d + .1), bp = bq('bandpass', up ? 500 : 5000, 1.6), g = mk(0); bp.frequency.setValueAtTime(up ? 500 : 5000, t); bp.frequency.exponentialRampToValueAtTime(up ? 5000 : 400, t + d); env(g, t, .55 * v, d * .45, d * .55); chain(s, bp, g, sfx); const p = N.createStereoPanner(); p.pan.setValueAtTime(up ? -.7 : .7, t); p.pan.linearRampToValueAtTime(up ? .7 : -.7, t + d); g.connect(p); p.connect(sfx); };
  const tick = (t, v = 1) => { const s = src(white, t, .03), g = mk(0); env(g, t, .22 * v, .001, .014); chain(s, bq('bandpass', 3200 + Math.random() * 1800, 2.5), g, sfx); const o = osc('square', 1700 + Math.random() * 600, t, .02), g2 = mk(0); env(g2, t, .02 * v, .001, .01); chain(o, g2, sfx); };
  const blip = (t, f = 880, v = 1) => { const o = osc('sine', f, t, .25), g = mk(0); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + .08); env(g, t, .22 * v, .004, .2); chain(o, g, sfx); const s = mk(.5); g.connect(s); s.connect(verbIn); };
  const ding = (t, v = 1) => { bell(t, 1318.5, v * 1.2); };
  const swoosh2 = (t, v = 1) => { whoosh(t, .35, true, .6 * v); };

  // ---- ocean ambience
  const waves = (t0, t1, v) => { const s = src(brown, t0, t1 - t0 + 1, true), lp = bq('lowpass', 700), g = mk(0); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + .8); const lfo = osc('sine', .11, t0, t1 - t0 + 1), lg = mk(v * .7); lfo.connect(lg); lg.connect(g.gain); g.gain.setValueAtTime(v, t1 - .6); g.gain.linearRampToValueAtTime(0.0001, t1); chain(s, lp, g, amb); const h = src(white, t0, t1 - t0 + 1, true), hp = bq('bandpass', 2400, .6), hg = mk(0); hg.gain.setValueAtTime(v * .05, t0); const l2 = osc('sine', .11, t0, t1 - t0 + 1), l2g = mk(v * .04); l2.connect(l2g); l2g.connect(hg.gain); hg.gain.setValueAtTime(v * .05, t1 - .5); hg.gain.linearRampToValueAtTime(0.0001, t1); chain(h, hp, hg, amb); };
  const gull = (t, v = .06) => { const o = osc('sawtooth', 1500, t, .6), g = mk(0), bp = bq('bandpass', 1800, 4); o.frequency.setValueAtTime(1400, t); o.frequency.linearRampToValueAtTime(2300, t + .16); o.frequency.linearRampToValueAtTime(1500, t + .5); env(g, t, v, .05, .5); chain(o, bp, g, amb); };
  waves(0, 5.2, .5); gull(1.6); gull(2.2, .04); gull(3.4, .05);
  waves(32.0, 38.5, .38);

  // ---- score
  const CH = [{ pad: [130.81, 164.81, 196, 261.63], root: 65.41, arp: [261.63, 329.63, 392, 523.25] }, { pad: [98, 123.47, 146.83, 196], root: 49, arp: [196, 246.94, 293.66, 392] }, { pad: [110, 130.81, 164.81, 220], root: 55, arp: [220, 261.63, 329.63, 440] }, { pad: [87.31, 110, 130.81, 174.61], root: 43.65, arp: [174.61, 220, 261.63, 349.23] }];
  // intro: tense, sparse
  pad(0, [55, 110, 164.81], 5.2, .9, 1.6);
  for (let t = .3; t < 4.9; t += BEAT / 2) hat(t, .35 + t / 12);
  for (let k = 0; k < 2; k++) { piano(k * BAR + .1, 220, .8); piano(k * BAR + BEAT * 2.5, 329.63, .6); }
  for (let t = 2.2; t < 5.0; t += .35) tick(t, .4);
  riser(2.4, 5.0, 1);
  // sections
  for (let b = 0; b < 11; b++) {
    const t0 = 5 + b * BAR, c = CH[b % 4], sec = t0 < 8.6 ? 1 : t0 < 15 ? 2 : t0 < 22.5 ? 3 : t0 < 27.5 ? 4 : 5;
    pad(t0, c.pad, BAR, sec >= 3 ? 1.15 : .8);
    for (let i = 0; i < 4; i++) { const t = t0 + i * BEAT; if (sec !== 4 || i % 2 === 0) kick(t, sec === 4 ? .75 : 1); if (sec >= 2 && (i === 1 || i === 3)) clap(t, sec === 4 ? .4 : .8); }
    for (let i = 0; i < 8; i++) { const t = t0 + i * BEAT / 2; if (sec >= 2) hat(t + BEAT / 2 * (i % 2 ? 0 : 0), i % 2 ? .9 : .5, false); if (sec >= 3 && i % 2) hat(t, .5, true); }
    for (let i = 0; i < 16; i++) { const t = t0 + i * BEAT / 4, n = c.arp[[0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 3, 2, 1, 2][i]] * (sec >= 3 && i % 4 === 3 ? 2 : 1); pluck(t, n, sec === 1 ? .5 : sec >= 3 ? 1 : .8, (i % 2 ? .3 : -.3)); }
    [0, 1.5, 2, 3.5].forEach(i => bass(t0 + i * BEAT, c.root, i === 1.5 || i === 3.5 ? BEAT * .45 : BEAT * .9, sec === 4 ? .6 : 1));
    if (sec >= 3) bell(t0 + BEAT * 2, c.arp[3] * 2, .5);
  }
  for (let t = 14.0; t < 15; t += .125) clap(t, .3 + (t - 14) * .6); riser(12.5, 15, .8);
  riser(30.0, 32.5, 1.1); for (let t = 31.0; t < 32.5; t += .15) clap(t, .3 + (t - 31) * .5);
  // final hit
  impact(32.5, 1.1); kick(32.5, 1.2); pad(32.5, [130.81, 196, 246.94, 293.66, 329.63], 5.6, 1.5, .25); bass(32.5, 65.41, 3, 1.1);
  [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51].forEach((f, i) => bell(32.7 + i * .38, f, .9 - i * .08));
  hat(32.5, 1, true);

  // ---- sfx at cuts
  impact(5.0, 1.0); whoosh(4.65, .5, true, .9);
  CUTS.slice(1).forEach(c => whoosh(c - .3, .45, c % 2 > 0, .75));
  // chaos clicks accelerating
  for (let t = 3.0, d = .22; t < 5.0; t += d, d = Math.max(.05, d * .93)) { tick(t, .9); if (Math.random() < .35) blip(t + .02, 500 + Math.random() * 700, .3); }
  // typing
  for (let t = TYPE[0]; t < TYPE[1]; t += 1 / 22) tick(t + Math.random() * .012, .7);
  CHIPS.forEach((t, i) => blip(t, 660 + i * 90, .9));
  FUN.forEach((t, i) => { blip(t, 520 + i * 160, .8); });
  ding(19.5, .8); ding(20.8, .5);
  [23.1, 24.3, 25.5].forEach((t, i) => blip(t, 740 + i * 120, 1));
  swoosh2(27.9); for (let i = 0; i < 3; i++) blip(28.9 + i * .5, 700 + i * 140, .8); ding(30.2, .7);

  // ---- voice-over (with duck on music)
  const duck = music.gain; duck.setValueAtTime(.62, 0);
  voBuffersArr.forEach((buf, i) => {
    const t = VO_AT[i], s = N.createBufferSource(); s.buffer = buf; const hp = bq('highpass', 85), pk = bq('peaking', 3000, 1); pk.gain.value = 3.5; const lo = bq('peaking', 220, .9); lo.gain.value = 2; chain(s, hp, lo, pk, vo); s.start(t);
    const send = mk(.18); pk.connect(send); send.connect(verbIn);
    duck.setTargetAtTime(.27, t - .05, .12); duck.setTargetAtTime(.62, t + buf.duration + .1, .35);
  });
  const buf = await off.startRendering();
  return buf;
}
