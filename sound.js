/* StayAI walkthrough audio: narration (browser speech synthesis) + generated ambient music (Web Audio). No audio files, no network. */
(function () {
  const NARR = [
    'Tell StayAI your trip in one sentence. Speak it, or type it. No forms, no filter maze.',
    'Your words become filters you can edit. Tap a pool twice, and it becomes a must-have.',
    'Rules rank the stays, not A I. Fifty become two that fit, and one close call shows its gap.',
    "Then A I explains why it fits, and three things to consider. It can't change the ranking.",
    'You even see how to get there: flight, car or bike, with the best option marked.',
    'Fewer filters. Clearer reasons. Now try it with your own trip.'
  ];
  const S = { on: false, userOff: false, ctx: null, master: null, timer: null, speaking: false, voice: null, playing: false, next: 0, step: 0 };
  const synth = window.speechSynthesis;
  const pick = () => {
    if (!synth) return; const vs = synth.getVoices().filter(v => /^en/i.test(v.lang)); if (!vs.length) return;
    const score = v => (/natural/i.test(v.name) ? 10 : 0) + (/online/i.test(v.name) ? 3 : 0) + (/google us english/i.test(v.name) ? 6 : 0) + (/en-US|en_US/i.test(v.lang) ? 2 : 0) + (/en-IN/i.test(v.lang) ? 1 : 0) + (/male|guy|ryan|davis|david|mark|daniel/i.test(v.name) && !/female/i.test(v.name) ? 1 : 0);
    S.voice = vs.sort((a, b) => score(b) - score(a))[0];
  };
  if (synth) { pick(); synth.onvoiceschanged = pick; }

  const CH = [[130.81, 164.81, 196, 246.94], [110, 130.81, 164.81, 196], [87.31, 110, 130.81, 164.81], [98, 123.47, 146.83, 164.81]];
  const ARP = [0, 2, 1, 3, 2, 3, 1, 2], EIGHTH = 60 / 92 / 2;
  function tone(freq, t, dur, type, peak, attack, rel, dest) {
    const o = S.ctx.createOscillator(), g = S.ctx.createGain(); o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + rel);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + rel + .05);
  }
  function schedule() {
    const c = S.ctx; while (S.next < c.currentTime + 0.35) {
      const k = S.step % 8, chord = CH[Math.floor(S.step / 8) % CH.length];
      if (k === 0) chord.forEach(f => { tone(f, S.next, 5.0, 'triangle', .07, 1.3, 1.4, S.pad); tone(f * 1.005, S.next, 5.0, 'sine', .04, 1.3, 1.4, S.pad); });
      if (k % 1 === 0) tone(chord[ARP[k]] * 2, S.next, .12, 'sine', .08, .01, .55, S.master);
      S.next += EIGHTH; S.step++;
    }
  }
  S.enable = function () {
    if (S.userOff) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { S.on = !!synth; return; }
    if (!S.ctx) { S.ctx = new AC(); S.master = S.ctx.createGain(); S.master.gain.value = 0; S.master.connect(S.ctx.destination);
      S.pad = S.ctx.createBiquadFilter(); S.pad.type = 'lowpass'; S.pad.frequency.value = 900; S.pad.connect(S.master); }
    if (S.ctx.state === 'suspended') S.ctx.resume(); S.on = true; S.setBtn();
  };
  S.music = function () {
    if (!S.on || !S.ctx || S.playing) return; S.playing = true; S.next = S.ctx.currentTime + .1; S.step = 0;
    S.master.gain.cancelScheduledValues(S.ctx.currentTime); S.master.gain.setTargetAtTime(.5, S.ctx.currentTime, 1.2);
    S.timer = setInterval(schedule, 100);
  };
  S.fade = function () { if (!S.ctx || !S.playing) return; S.master.gain.setTargetAtTime(0, S.ctx.currentTime, .9); setTimeout(() => { clearInterval(S.timer); S.playing = false; }, 3000); };
  S.duck = d => { if (S.ctx && S.playing) S.master.gain.setTargetAtTime(d ? .2 : .5, S.ctx.currentTime, .25); };
  S.say = function (i) {
    if (!S.on || !synth) return; synth.cancel(); const u = new SpeechSynthesisUtterance(NARR[i]); if (S.voice) u.voice = S.voice; u.lang = (S.voice && S.voice.lang) || 'en-US'; u.rate = Math.min(1.8, 1.02 * (S.rate || 1)); u.pitch = 1; u.volume = 1;
    u.onstart = () => { S.speaking = true; S.duck(true); }; u.onend = u.onerror = () => { S.speaking = false; S.duck(false); };
    S.speaking = true; synth.speak(u);
  };
  S.done = (alive) => new Promise(res => { let t = 0; const iv = setInterval(() => { t += 100; if (!S.speaking || !alive() || t > 4500 || !S.on) { clearInterval(iv); res(); } }, 100); });
  S.stop = function () { if (synth) synth.cancel(); S.speaking = false; S.duck(false); };
  S.pause = function (p) { if (S.ctx && S.on) p ? S.ctx.suspend() : S.ctx.resume(); if (synth) p ? synth.pause() : synth.resume(); };
  S.toggle = function () { if (!S.userOff) { S.on = false; S.userOff = true; S.stop(); if (S.ctx) S.ctx.suspend(); } else { S.userOff = false; S.enable(); S.music(); if (S.ctx) S.ctx.resume(); if (S.onTurnOn) S.onTurnOn(); } S.setBtn(); };
  S.setBtn = function () { const b = document.getElementById('wtSnd'); if (!b) return; const on = !S.userOff; b.textContent = on ? '🔊' : '🔇'; b.classList.toggle('off', !on); b.title = on ? 'Sound on (tap to mute)' : 'Sound off (tap to unmute)'; b.setAttribute('aria-pressed', on); };
  window.Snd = S;
})();
