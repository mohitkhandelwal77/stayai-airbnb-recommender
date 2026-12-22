/* StayAI landing page + photo lightbox. Loaded after the main script (shares E, A, D, $, gallery, photoUrl, bgOf, det, sync).
   The walkthrough runs the real engine (E.parse / E.match / A.local / Travel.modes) on the real dataset: only the choreography is scripted. */
(function () {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MIC = '<svg viewBox="0 0 24 24"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2Z"/></svg>';

  /* ---------- hero video ---------- */
  const hv = $('hvid');
  const conn = navigator.connection || {};
  const lowData = conn.saveData || /(^|-)(2g|3g)$/.test(conn.effectiveType || '');
  if (hv && !RM && !lowData) {
    hv.preload = 'auto';
    hv.addEventListener('playing', () => hv.classList.add('on'), { once: true });
    const p = hv.play(); if (p && p.catch) p.catch(() => {});
    const hero = document.querySelector('.hero');
    if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { const q = hv.play(); if (q && q.catch) q.catch(() => {}); } else hv.pause();
    }), { threshold: .05 }).observe(hero);
    document.addEventListener('visibilitychange', () => { if (document.hidden) hv.pause(); else if (hero.getBoundingClientRect().bottom > 0) { const q = hv.play(); if (q && q.catch) q.catch(() => {}); } });
  }

  /* ---------- CTAs ---------- */
  const toTalk = () => { $('talk').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); setTimeout(() => $('txt').focus({ preventScroll: true }), RM ? 0 : 600); };
  $('ctaTry').onclick = toTalk; $('ctaTry2').onclick = () => { window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); setTimeout(toTalk, RM ? 0 : 450); };
  $('ctaWatch').onclick = () => { const v = $('adv'); v.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); v.muted = false; v.play().catch(() => {}); };

  /* ---------- real numbers from the dataset ---------- */
  const props = D.properties, dests = [...new Set(props.map(p => p.destination))];
  const areas = new Set(props.map(p => p.destination + '|' + p.area));
  $('stStays').dataset.to = props.length; $('stDests').dataset.to = dests.length; $('stAreas').textContent = areas.size;
  const rIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; rIO.unobserve(e.target);
    e.target.querySelectorAll('[data-to]').forEach(el => { const to = +el.dataset.to, t0 = performance.now(); if (RM) { el.textContent = to; return; }
      const f = t => { const k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  }), { threshold: .3 }) : null;
  if (rIO) rIO.observe($('stats')); else document.querySelectorAll('#stats [data-to]').forEach(el => el.textContent = el.dataset.to);

  /* ---------- the sample trip, run through the real engine ---------- */
  const TEXT = 'Me and 5 friends to Goa for 3 nights. We want a pool near the beach, budget around ₹5,000 a night.';
  const pf = E.parse(TEXT, D);
  const pfM = Object.assign({}, pf, { must: [...(pf.must || []), 'Swimming Pool'], amenities: pf.amenities.filter(a => a !== 'Swimming Pool') });
  const res = E.match(pfM, D);
  const top = res.ranked[0], second = res.ranked[1], near = res.nearMiss[0];
  const nDest = props.filter(s => s.destination === pf.destination).length;
  const nSleep = props.filter(s => s.destination === pf.destination && s.capacity >= pf.guests).length;
  const ready = !!(top && pf.destination && pf.guests && pf.budget);

  if (ready) {
    const f = $('vFun').children, vals = [[props.length, 'stays'], [nDest, 'in ' + pf.destination], [nSleep, 'sleep ' + pf.guests], [res.ranked.length, 'in budget']];
    vals.forEach((v, i) => { f[i].textContent = v[0] + ' ' + v[1]; f[i].style.width = Math.max(30, Math.round(v[0] / props.length * 100)) + '%'; });
  }
  if (near) { $('vNearName').textContent = near.s.name; $('vNearGap').textContent = E.inr(near.over) + ' over budget'; }

  /* ---------- destinations ---------- */
  const byCount = d => props.filter(p => p.destination === d).length;
  const order = dests.slice().sort((a, b) => byCount(b) - byCount(a));
  $('dgrid').innerHTML = order.map(d => {
    const list = props.filter(p => p.destination === d), s0 = list[0], min = Math.min(...list.map(p => p.nightly_price_inr));
    return `<button class="dt" data-d="${esc(d)}" aria-label="Plan a trip to ${esc(d)}"><div class="im" style="background-image:url(${photoUrl(gallery(s0)[0], 800)});background-color:#2b3b34"></div><span class="go">Plan a trip →</span><div class="tt"><b>${esc(d)}</b><span>${list.length} stays · from ${E.inr(min)} / night</span></div></button>`;
  }).join('');
  $('dgrid').onclick = e => {
    const b = e.target.closest('.dt'); if (!b) return; const d = b.dataset.d, list = props.filter(p => p.destination === d);
    const bud = Math.ceil(Math.min(...list.map(p => p.nightly_price_inr)) * 1.8 / 500) * 500;
    $('txt').value = `Two of us going to ${d} for 3 nights, budget around ₹${bud.toLocaleString('en-IN')} a night.`; sync(); toTalk();
  };

  if (document.getElementById('wt')) {
  /* ---------- walkthrough player ---------- */
  const CANCEL = { cancel: true };
  const stage = $('wtStage'), cur = $('wtCur'), wt = $('wt');
  const hd = n => `<div class="wt-hd"><div class="lg"><i></i>StayAI</div><div class="wt-st"><span class="${n === 1 ? 'on' : ''}">1 Tell us</span><span class="${n === 2 ? 'on' : ''}">2 Confirm</span><span class="${n === 3 ? 'on' : ''}">3 Results</span></div></div>`;
  const wave = n => '<i></i>'.repeat(n);
  const ph = (s, w) => `background-image:url(${photoUrl(gallery(s)[0], w || 500)});background-color:#cfc6b4`;
  const mods = (() => {
    const c = (window.AREA_COORDS || {})[top ? top.s.destination + '|' + top.s.area : ''], h = (window.HUBS || {}).Bangalore, from = { lat: 12.9716, lng: 77.5946 };
    return c ? Travel.modes(kmBetween(from, c), null) : null;
  })();
  const MODE_ICON = { flight: '✈', car: '🚗', bike: '🏍' };

  const SC = [
    { t: 'Say the trip', d: 'One sentence, spoken or typed. There is no ten-field form to fill.', ms: 8000, run: async x => {
      x.show(hd(1) + `<div class="wt-box"><div class="wt-ta"><span id="a0t"></span><span class="caret"></span></div><div class="wt-row"><button class="wt-mic" id="a0m" aria-label="mic">${MIC}</button><div class="wt-wave" id="a0w" style="visibility:hidden">${wave(10)}</div><button class="wt-btn" id="a0g">Find my stay →</button></div></div><p class="wt-note">Voice uses your browser's speech-to-text (Chrome or Edge). Typing works everywhere.</p>`);
      const t = x.q('#a0t');
      if (x.fast) { t.textContent = TEXT; return; }
      await x.W(600); await x.cur(x.q('#a0m')); await x.tap(x.q('#a0m')); x.q('#a0m').classList.add('rec'); x.q('#a0w').style.visibility = 'visible';
      for (let i = 2; i < TEXT.length + 2; i += 2) { t.textContent = TEXT.slice(0, i); await x.W(40); }
      x.q('#a0m').classList.remove('rec'); x.q('#a0w').style.visibility = 'hidden'; await x.W(300);
      await x.cur(x.q('#a0g')); await x.tap(x.q('#a0g'), 'tap'); await x.W(500);
    } },
    { t: 'We read it, you confirm', d: 'Words become editable filters, by rules in code. One more tap turns “nice to have” into a hard must-have.', ms: 7500, run: async x => {
      const chips = [`📍 ${pf.destination}`, `👥 ${pf.guests} guests`, `🌙 ${pf.nights} nights`, `₹ ${E.inr(pf.budget).replace('₹', '')} / night`];
      const am = pf.amenities.map(a => a === 'Swimming Pool' ? 'Pool' : a);
      x.show(hd(2) + `<div class="wt-box"><p class="wt-note" style="margin:0 0 12px"><b>Here's what we understood</b>. Fix anything that's off.</p><div class="wt-chips" id="a1c"></div></div><p class="wt-note" id="a1n">Nothing is hidden: every filter is shown, and every one is editable.</p>`);
      const c = x.q('#a1c'); const add = (h, cls = '') => { c.insertAdjacentHTML('beforeend', `<span class="wt-chip ${cls}">${h}</span>`); return c.lastElementChild; };
      let poolChip = null;
      for (const h of chips) { add(esc(h)); if (!x.fast) await x.W(380); }
      for (const a of am) { const el = add(esc(a) + ' <small style="opacity:.6">· nice to have</small>'); if (a === 'Pool') poolChip = el; if (!x.fast) await x.W(380); }
      if (x.fast) { poolChip.className = 'wt-chip must'; poolChip.innerHTML = 'Pool <small style="opacity:.8">· must-have</small>'; return; }
      await x.W(500); await x.cur(poolChip); await x.tap(poolChip, 'tap'); poolChip.classList.add('must'); poolChip.innerHTML = 'Pool <small style="opacity:.8">· must-have</small>';
      x.q('#a1n').innerHTML = '<b>Must-have means a hard filter:</b> stays without a pool are removed, not just ranked lower.'; await x.W(1800);
    } },
    { t: 'Rank by rules, not by AI', d: `Hard filters first, then a score. ${props.length} stays narrow to ${res.ranked.length} that fit, plus close calls with the exact gap.`, ms: 7500, run: async x => {
      const fun = [[props.length, 'stays'], [nDest, 'in ' + pf.destination], [nSleep, 'sleep ' + pf.guests], [res.ranked.length, 'fit the budget']];
      const card = (r, i, kind) => { const s = r.s, ok = kind === 'ok';
        return `<div class="wt-card" style="animation-delay:${.15 * i}s" data-k="${kind}"><div class="wt-ph" style="${ph(s)}"><span>${ok ? '#' + (i + 1) + (i === 0 ? ' · Best match' : '') : 'Close call'}</span><em>${E.inr(s.nightly_price_inr)} / night</em></div><div class="wt-cb"><b>${esc(s.name)}</b><small>${esc(s.area)} · ${esc(s.stay_type)} · sleeps ${s.capacity}</small><div class="wt-bar2"><i data-w="${r.score}"></i></div>${ok ? `<span class="wt-tag">✓ ${E.inr(pf.budget - s.nightly_price_inr)} under budget</span>` : `<span class="wt-tag w">Everything except price: ${E.inr(r.over)} over</span>`}</div></div>`; };
      const cs = [[top, 0, 'ok'], [second || near, 1, second ? 'ok' : 'near'], [second ? near : null, 2, 'near']].filter(a => a[0]);
      x.show(hd(3) + `<div class="wt-fun">${fun.map((f, i) => `${i ? '<i>→</i>' : ''}<div style="animation-delay:${.18 * i}s"><b>${f[0]}</b><span>${esc(f[1])}</span></div>`).join('')}</div><div class="wt-cards" id="a2c">${cs.map(a => card(a[0], a[1], a[2])).join('')}</div>`);
      const fill = () => x.root.querySelectorAll('.wt-bar2 i').forEach(b => b.style.width = b.dataset.w + '%');
      if (x.fast) { fill(); return; }
      await x.W(1400); fill(); await x.W(900);
      const c0 = x.q('.wt-card'); await x.cur(c0); c0.classList.add('hl'); await x.W(1400);
      const cn = x.q('.wt-card[data-k=near]'); if (cn) { c0.classList.remove('hl'); await x.cur(cn); cn.classList.add('hl'); await x.W(1700); }
    } },
    { t: 'AI explains why', d: 'A “why it fits” line and 3 things to consider. The AI can only explain; it cannot change the order or add facts.', ms: 8000, run: async x => {
      const L = A.local(top, pfM), s = top.s;
      x.show(hd(3) + `<div class="wt-ai"><div class="wt-card" data-k="ok"><div class="wt-ph" style="${ph(s, 600)}"><span>#1 · Best match</span><em>${E.inr(s.nightly_price_inr)} / night</em></div><div class="wt-cb"><b>${esc(s.name)}</b><small>${esc(s.area)} · ${esc(s.stay_type)} · sleeps ${s.capacity}</small><span class="wt-tag">✓ ${E.inr(pf.budget - s.nightly_price_inr)} under budget</span></div></div>
        <div class="wt-ex"><span class="wt-badge2">✨ Why it fits · preview</span><div class="wt-why" id="a3w"></div><b style="font-size:14px">3 things to consider</b><ul class="wt-ul" id="a3u"></ul><div class="wt-lock">🔒 Checked in code against the listing. In the live app this text is AI-written when available, and labelled “Rule-written” when it isn't.</div></div></div>`);
      const w = x.q('#a3w'), u = x.q('#a3u'), items = L.consider.slice(0, 3);
      if (x.fast) { w.textContent = L.why; u.innerHTML = items.map(i => `<li>${esc(i)}</li>`).join(''); return; }
      await x.W(500);
      for (let i = 3; i < L.why.length + 3; i += 3) { w.textContent = L.why.slice(0, i); await x.W(40); }
      await x.W(300);
      for (const it of items) { u.insertAdjacentHTML('beforeend', `<li>${esc(it)}</li>`); await x.W(1100); }
    } },
    { t: 'Getting there, honestly', d: 'Flight, car and bike times with the best one marked. Shown as estimates until you share your location for a real road route.', ms: 6500, run: async x => {
      const s = top.s, ms = mods;
      x.show(hd(3) + `<div class="wt-map"><svg viewBox="0 0 600 300" preserveAspectRatio="none"><rect width="600" height="300" fill="#E8EBDC"/><path d="M0 0H150C120 70 160 120 110 190 80 240 100 280 70 300H0Z" fill="#CFE3EA"/><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M120 300C200 230 260 200 340 170S480 110 600 60" vector-effect="non-scaling-stroke"/><path d="M250 0C270 90 330 150 340 170S380 260 420 300" vector-effect="non-scaling-stroke"/><path d="M0 230C120 220 220 250 330 235" vector-effect="non-scaling-stroke"/></g><g fill="#D6DFC6"><circle cx="420" cy="220" r="44"/><circle cx="330" cy="70" r="36"/><circle cx="520" cy="150" r="30"/></g><path class="wt-route" id="a4r" d="M470 84C400 110 330 150 270 176S170 205 132 214" fill="none" stroke="#1F3A32" stroke-width="4" stroke-linecap="round" vector-effect="non-scaling-stroke" style="opacity:0"/></svg>
        <div class="wt-pin you" style="left:78%;top:30%;animation-delay:.2s">You · Bangalore (example)</div>
        <div class="wt-pin on" style="left:22%;top:72%;animation-delay:.5s">${E.inr(s.nightly_price_inr)}</div>
        ${second ? `<div class="wt-pin" style="left:36%;top:46%;animation-delay:.8s">${E.inr(second.s.nightly_price_inr)}</div>` : ''}
        <div class="wt-modes" id="a4m"></div></div>`);
      const m = x.q('#a4m'), r = x.q('#a4r'); r.style.opacity = 1;
      if (!ms) return;
      const rows = ms.map((o, i) => `<div class="wt-mode ${o.best ? 'best' : ''}" style="animation-delay:${.35 * i}s"><span style="font-size:20px">${MODE_ICON[o.id]}</span><div>${o.best ? '<span class="r">Recommended</span>' : ''}<b>${o.label}</b><small>${o.mins == null ? 'Too close to fly' : (o.practical ? Travel.kmFmt(o.km) + ' · estimate' : 'Very long ride')}</small></div><span class="t">${o.mins == null ? '—' : Travel.fmt(o.mins)}</span></div>`);
      if (x.fast) { m.innerHTML = rows.join(''); return; }
      await x.W(1400); m.innerHTML = rows.join(''); await x.W(2600);
      const best = x.q('.wt-mode.best'); if (best) { await x.cur(best); await x.W(1200); }
    } },
    { t: 'Honest by design', d: 'Rules rank. AI explains. Gaps are shown, never hidden. Nothing is invented.', ms: 5000, run: async x => {
      x.show(`<div class="wt-end" style="display:flex;flex:1"><h3>Fewer filters. Clearer reasons.</h3><div class="wt-ticks"><div style="animation-delay:.1s">Rules rank the stays, so the same trip gives the same order</div><div style="animation-delay:.5s">AI only explains, and its output is checked against the listing</div><div style="animation-delay:.9s">No invented prices, reviews, ratings or availability</div></div><button class="btn" id="a5b">Try it with your own trip →</button></div>`);
      x.q('#a5b').onclick = () => { $('ctaTry2').click(); };
      if (!x.fast) await x.W(3600);
    } }
  ];
  const starts = SC.reduce((a, s, i) => (a.push(i ? a[i - 1] + SC[i - 1].ms : 0), a), []), TOTAL = SC.reduce((a, s) => a + s.ms, 0);

  const WT = (() => {
    let spd = 1, tok = 0, paused = false, auto = false, started = false, el = 0, idx = -1;
    const bar = $('wtP'), pbtn = $('wtPause'), mmss = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, showProg = () => { const p = Math.min(100, el / TOTAL * 100); bar.style.width = p + '%'; $('wtK').style.left = p + '%'; $('wtTime').textContent = mmss(el); }, steps = [...document.querySelectorAll('#wtSteps button')];
    const setCap = i => { $('wtT').textContent = SC[i].t; $('wtD').textContent = SC[i].d; steps.forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); }); };
    const sleep = (ms, my) => new Promise((res, rej) => { let t = 0, last = performance.now(); const iv = setInterval(() => {
      const now = performance.now(); let dt = Math.min(now - last, 200); last = now;
      if (my !== tok) { clearInterval(iv); rej(CANCEL); return; } if (paused) return;
      dt *= spd; t += dt; el += dt; showProg(); if (t >= ms) { clearInterval(iv); res(); } }, 40); });
    function ctxFor(my, fast) {
      const x = { fast, root: null };
      x.q = sel => x.root.querySelector(sel);
      x.W = ms => fast ? Promise.resolve() : sleep(ms, my);
      x.show = html => { const old = stage.querySelector('.wt-scene:not(.out)'); if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 380); }
        const d = document.createElement('div'); d.className = 'wt-scene'; if (fast) d.style.animation = 'none'; d.innerHTML = html; stage.appendChild(d); x.root = d; cur.classList.remove('on'); };
      x.cur = async el2 => { await x.W(350); const a = el2.getBoundingClientRect(), b = stage.getBoundingClientRect();
        cur.classList.add('on'); cur.style.transform = `translate(${a.left - b.left + a.width * .55}px,${a.top - b.top + a.height * .6}px)`; await x.W(950); };
      x.tap = async (el2, cls) => { cur.classList.remove('tap'); void cur.offsetWidth; cur.classList.add('tap'); if (cls) el2.classList.add(cls); await x.W(260); if (cls) el2.classList.remove(cls); };
      return x;
    }
    async function runFrom(i0) {
      const my = ++tok; started = true; if (!paused && navigator.userActivation && navigator.userActivation.hasBeenActive) Snd.enable(); Snd.music(); paused = false; pbtn.textContent = '❚❚'; wt.classList.remove('paused'); $('wtPlayOv').classList.add('hide');
      try { for (let i = i0; i < SC.length; i++) { idx = i; setCap(i); el = starts[i]; showProg();
          Snd.say(i); const x = ctxFor(my, RM); await SC[i].run(x); if (RM) await sleep(4500, my); await Snd.done(() => my === tok); el = starts[i] + SC[i].ms; showProg(); }
        pbtn.textContent = '▶'; Snd.fade(); } catch (e) { if (e !== CANCEL) console.error(e); }
    }
    function still(i) { tok++; Snd.stop(); idx = i; setCap(i); el = starts[i]; showProg(); cur.classList.remove('on'); stage.querySelectorAll('.wt-scene').forEach(n => n.remove()); const x = ctxFor(tok, true); return SC[i].run(x); }
    $('wtTot').textContent = mmss(TOTAL); const seekTo = ms => { ms = Math.max(0, Math.min(TOTAL - 1, ms)); let i = 0; starts.forEach((s0, k) => { if (s0 <= ms) i = k; }); if (RM) { $('wtPlayOv').classList.add('hide'); still(i); } else runFrom(i); };
    $('wtPrev').onclick = () => seekTo(starts[Math.max(0, idx - (el - starts[idx] > 2500 ? 0 : 1))]); $('wtNext').onclick = () => seekTo(starts[Math.min(SC.length - 1, idx + 1)]);
    $('wtBadge').textContent = '▶ ' + Math.round(TOTAL / 1000) + ' sec';
    const fsEl = wt, inFs = () => document.fullscreenElement || document.webkitFullscreenElement;
    $('wtFs').onclick = () => { if (inFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else (fsEl.requestFullscreen || fsEl.webkitRequestFullscreen || (() => {})).call(fsEl); };
    stage.addEventListener('dblclick', () => $('wtFs').click());
    const SPD = [1, 1.25, 1.5, 2, 0.75]; $('wtSpd').onclick = () => { spd = SPD[(SPD.indexOf(spd) + 1) % SPD.length]; Snd.rate = spd; $('wtSpd').textContent = spd + '×'; };
    $('wtBar').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); seekTo((e.clientX - r.left) / r.width * TOTAL); };
    $('wtBar').onkeydown = e => { if (e.key === 'ArrowRight') seekTo(el + 5000); else if (e.key === 'ArrowLeft') seekTo(el - 5000); else if (e.key === ' ') { e.preventDefault(); pbtn.click(); } };
    stage.addEventListener('click', e => { if (e.target.closest('button') || !started) return; pbtn.click(); });
    let lastP = false; setInterval(() => { if (paused !== lastP) { lastP = paused; Snd.pause(paused); } }, 150);
    Snd.onTurnOn = () => { if (started && idx >= 0 && idx < SC.length) Snd.say(idx); }; Snd.setBtn(); $('wtSnd').onclick = () => Snd.toggle();
    $('wtStart').onclick = () => runFrom(0);
    $('wtRe').onclick = () => { stage.querySelectorAll('.wt-scene').forEach(n => n.remove()); runFrom(0); };
    pbtn.onclick = () => { if (!started) return runFrom(0); if (idx === SC.length - 1 && pbtn.textContent === '▶' && !paused) return runFrom(0);
      paused = !paused; auto = false; wt.classList.toggle('paused', paused); pbtn.textContent = paused ? '▶' : '❚❚'; };
    steps.forEach(b => b.onclick = () => { const i = +b.dataset.i; if (RM) { $('wtPlayOv').classList.add('hide'); still(i); } else runFrom(i); });
    if (ready) { still(2); setCap(0); steps.forEach(b => b.classList.remove('on', 'done')); }
    if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => {
      if (started && !RM) { if (!e.isIntersecting && !paused) { paused = true; auto = true; wt.classList.add('paused'); } else if (e.isIntersecting && auto) { paused = false; auto = false; wt.classList.remove('paused'); pbtn.textContent = '❚❚'; } }
    }), { threshold: [0, .25, .5, .75] }).observe(wt);
    return { start: () => { if (!started || idx === SC.length - 1) runFrom(0); else if (paused) { paused = false; wt.classList.remove('paused'); pbtn.textContent = '❚❚'; } } };
  })();
  window.WT = WT;
  if (!ready) $('wt').style.display = 'none';
  }

  /* ---------- photo lightbox ---------- */
  const lb = $('lb'); let lbG = [], lbI = 0, lbOpener = null;
  function lbShow() {
    $('lbI').src = photoUrl(lbG[lbI], 1600); $('lbI').alt = lbName + ' photo ' + (lbI + 1);
    $('lbT').textContent = lbName + ' · ' + (lbI + 1) + ' / ' + lbG.length;
    [...$('lbH').children].forEach((t, k) => t.classList.toggle('on', k === lbI));
    [lbI + 1, lbI - 1].forEach(k => { const g = lbG[(k + lbG.length) % lbG.length]; new Image().src = photoUrl(g, 1600); });
  }
  let lbName = '';
  window.openLB = i => {
    const s = D.properties.find(p => p.id === (window.det || det).id); if (!s) return;
    lbG = gallery(s); lbI = Math.max(0, Math.min(lbG.length - 1, i || 0)); lbName = s.name; lbOpener = document.activeElement;
    $('lbH').innerHTML = lbG.map((g, k) => `<i data-k="${k}" style="background-image:url(${photoUrl(g, 200)})"></i>`).join('');
    lb.classList.add('on'); document.body.style.overflow = 'hidden'; lbShow(); $('lbX').focus();
  };
  const lbClose = () => { lb.classList.remove('on'); document.body.style.overflow = ''; if (lbOpener && lbOpener.focus) lbOpener.focus(); };
  const lbGo = d => { lbI = (lbI + d + lbG.length) % lbG.length; lbShow(); };
  $('lbX').onclick = lbClose; $('lbP').onclick = () => lbGo(-1); $('lbN').onclick = () => lbGo(1);
  $('lbH').onclick = e => { const k = e.target.dataset.k; if (k != null) { lbI = +k; lbShow(); } };
  $('lbM').onclick = e => { if (e.target === $('lbM')) lbClose(); };
  document.addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') lbClose(); else if (e.key === 'ArrowLeft') lbGo(-1); else if (e.key === 'ArrowRight') lbGo(1); });
  let tx = null; $('lbM').addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  $('lbM').addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 45) lbGo(dx < 0 ? 1 : -1); }, { passive: true });
})();
(() => { const v = document.getElementById('adv'); if (!v) return;
  v.addEventListener('play', () => { try { if (window.Snd) Snd.stop(); const p = document.getElementById('wtPause'); if (p && p.textContent === '❚❚') p.click(); } catch (e) {} });
  const s = document.getElementById('wtStart'); if (s) s.addEventListener('click', () => v.pause());
})();
