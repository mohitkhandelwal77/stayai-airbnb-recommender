// StayAI ad: visuals. draw(ctx, t, R) paints one 1280x720 frame for time t (seconds). Deterministic.
import { CUTS, TYPE, CHIPS, FUN, VO_AT } from './mix.js';
export const W = 1280, H = 720;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const pr = (t, a, b) => clamp((t - a) / (b - a));
const oc = k => 1 - Math.pow(1 - k, 3), oq = k => 1 - Math.pow(1 - k, 5), io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const ob = k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const SERIF = '"Fraunces", Georgia, serif', SANS = '"Inter", "Segoe UI", sans-serif';
const C = { cream: '#F6F1E8', ink: '#1C1B19', forest: '#1F3A32', gold: '#C9A24B', goldS: '#F3E8CC', line: '#E6DFD2', mute: '#76716a', card: '#FFFDF9', ok: '#2F7D57', warn: '#9A5B13', warnbg: '#FBF1E0' };

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function T(c, s, x, y, o = {}) { c.save(); c.font = o.font || `500 28px ${SANS}`; c.fillStyle = o.color || C.ink; c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'alphabetic'; c.globalAlpha *= o.alpha ?? 1; if (o.ls) c.letterSpacing = o.ls + 'px'; if (o.shadow) { c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = o.shadow; c.shadowOffsetY = 4; } c.fillText(s, x, y); c.restore(); }
function wrap(c, s, maxW) { const ws = s.split(' '), lines = []; let l = ''; for (const w of ws) { const t = l ? l + ' ' + w : w; if (c.measureText(t).width > maxW && l) { lines.push(l); l = w; } else l = t; } if (l) lines.push(l); return lines; }
function cover(c, im, x, y, w, h, z = 1, ox = 0, oy = 0) { const iw = im.videoWidth || im.width, ih = im.videoHeight || im.height, s = Math.max(w / iw, h / ih) * z, dw = iw * s, dh = ih * s; c.save(); rr(c, x, y, w, h, 0); c.clip(); c.drawImage(im, x + (w - dw) / 2 + ox, y + (h - dh) / 2 + oy, dw, dh); c.restore(); }
function glass(c, x, y, w, h, r, a = .78) { c.save(); c.shadowColor = 'rgba(40,30,10,.22)'; c.shadowBlur = 50; c.shadowOffsetY = 22; rr(c, x, y, w, h, r); c.fillStyle = `rgba(255,253,249,${a})`; c.fill(); c.restore(); c.save(); rr(c, x, y, w, h, r); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.5; c.stroke(); c.restore(); }
function chip(c, s, x, y, o = {}) { c.save(); c.font = `600 ${o.fs || 22}px ${SANS}`; const w = c.measureText(s).width + 44, h = (o.fs || 22) + 24, k = o.k ?? 1; c.translate(x + w / 2, y + h / 2); c.scale(k, k); c.globalAlpha *= clamp(k * 1.4); c.translate(-w / 2, -h / 2); c.shadowColor = 'rgba(40,30,10,.18)'; c.shadowBlur = 16; c.shadowOffsetY = 6; rr(c, 0, 0, w, h, h / 2); c.fillStyle = o.bg || '#fff'; c.fill(); c.shadowColor = 'transparent'; if (!o.bg) { c.strokeStyle = C.line; c.stroke(); } c.fillStyle = o.fg || C.ink; c.textBaseline = 'middle'; c.fillText(s, 22, h / 2 + 1); c.restore(); return w; }
function chipW(c, s, fs = 22) { c.save(); c.font = `600 ${fs}px ${SANS}`; const w = c.measureText(s).width + 44; c.restore(); return w; }

export function makeScenes(R) { // R: {hero, imgs[3], data, amp(t)}
  const D = R.data;
  const grain = document.createElement('canvas'); grain.width = 320; grain.height = 180; const gx = grain.getContext('2d');
  const fillGrain = f => { const id = gx.createImageData(320, 180); for (let i = 0; i < id.data.length; i += 4) { const v = (rnd() * 255) | 0; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gx.putImageData(id, 0, 0); };
  fillGrain(0);
  const labels = ['Price range', 'Bedrooms ▾', 'Property type ▾', 'Amenities ▾', 'Beds', 'Instant Book', 'Superhost', 'Free cancellation', 'Self check-in', 'Neighbourhood ▾', 'Guests ▾', 'Rooms and beds', 'Sort by ▾', 'Language ▾', 'Accessibility', 'More filters (14)', 'Min. rating', 'Booking options'];
  seed = 11; const chaos = Array.from({ length: 64 }, (_, i) => ({ x: rnd() * 1200 - 20, y: rnd() * 640, w: 190 + rnd() * 130, h: 46 + rnd() * 20, rot: (rnd() - .5) * .5, l: labels[i % labels.length], kind: i % 4, fromX: rnd() < .5 ? -300 : 1580, fromY: rnd() * 720 - 100 }));

  // ---------- A: cold open + chaos
  function sceneA(c, t) {
    const hz = 1 + t * .018;
    R.heroAt(c, 'A', t, 0, 0, W, H, hz);
    // grade: teal shadows / warm highlights
    c.save(); c.globalCompositeOperation = 'multiply'; let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#cfe3e8'); g.addColorStop(1, '#f3d9b8'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(8,16,20,.25)'); g.addColorStop(.55, 'rgba(8,16,20,.05)'); g.addColorStop(1, 'rgba(8,16,20,.7)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const a1 = oc(pr(t, .35, 1.2)) * (1 - pr(t, 3.1, 3.5)), words1 = ['Planning', 'a', 'trip', "shouldn't", 'feel', 'like'], words2 = ['filling', 'out', 'a', 'tax', 'form.'];
    c.font = `500 66px ${SERIF}`;
    let x = 90; words1.forEach((w, i) => { const k = oc(pr(t, .45 + i * .16, .9 + i * .16)); T(c, w, x, 350 + (1 - k) * 36, { font: `500 66px ${SERIF}`, color: '#fff', alpha: k * (1 - pr(t, 3.2, 3.6)), shadow: 24 }); c.font = `500 66px ${SERIF}`; x += c.measureText(w + ' ').width; });
    x = 90; words2.forEach((w, i) => { const k = oc(pr(t, 1.5 + i * .16, 1.95 + i * .16)); T(c, w, x, 430 + (1 - k) * 36, { font: `italic 500 66px ${SERIF}`, color: '#E8CE88', alpha: k * (1 - pr(t, 3.2, 3.6)), shadow: 24 }); c.font = `italic 500 66px ${SERIF}`; x += c.measureText(w + ' ').width; });
    T(c, 'STAYAI', 90, 90, { font: `700 18px ${SANS}`, color: '#fff', ls: 6, alpha: .75 * a1 });
    // chaos of filters
    const cp = pr(t, 3.0, 5.0);
    if (cp > 0) {
      c.save(); c.fillStyle = `rgba(14,18,20,${.55 * oc(pr(t, 3.0, 3.6))})`; c.fillRect(0, 0, W, H);
      const n = Math.min(chaos.length, Math.floor(oc(cp) * 64 * 1.05)); const shake = cp > .6 ? (rnd() - .5) * 8 * cp : 0; c.translate(shake, shake * .6);
      for (let i = 0; i < n; i++) { const it = chaos[i], k = ob(pr(t, 3.0 + i * .028, 3.45 + i * .028)); const cx = lerp(it.fromX, it.x, k), cy = lerp(it.fromY, it.y, k);
        c.save(); c.translate(cx + it.w / 2, cy + it.h / 2); c.rotate(it.rot * k); c.translate(-it.w / 2, -it.h / 2); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 14; c.shadowOffsetY = 5; rr(c, 0, 0, it.w, it.h, 12); c.fillStyle = '#fff'; c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = '#d6d6d6'; c.stroke();
        if (it.kind === 0) { rr(c, 14, it.h / 2 - 9, 18, 18, 4); c.strokeStyle = '#888'; c.stroke(); T(c, it.l, 44, it.h / 2 + 6, { font: `500 17px ${SANS}`, color: '#333' }); }
        else if (it.kind === 1) { T(c, it.l, 16, it.h / 2 + 6, { font: `500 17px ${SANS}`, color: '#333' }); }
        else if (it.kind === 2) { T(c, it.l.replace(' ▾', ''), 16, it.h / 2 - 4, { font: `500 13px ${SANS}`, color: '#777' }); c.fillStyle = '#ccc'; rr(c, 16, it.h / 2 + 6, it.w - 70, 6, 3); c.fill(); c.beginPath(); c.arc(16 + (it.w - 70) * .6, it.h / 2 + 9, 9, 0, 7); c.fillStyle = '#555'; c.fill(); }
        else { T(c, it.l, 16, it.h / 2 + 6, { font: `600 16px ${SANS}`, color: '#222' }); rr(c, it.w - 56, it.h / 2 - 11, 40, 22, 11); c.fillStyle = '#bbb'; c.fill(); c.beginPath(); c.arc(it.w - 45, it.h / 2, 8, 0, 7); c.fillStyle = '#fff'; c.fill(); }
        c.restore(); }
      c.restore();
      const bk = oc(pr(t, 4.2, 4.6)); if (bk > 0) { c.save(); c.translate(W / 2, H / 2); c.scale(.6 + .4 * ob(pr(t, 4.2, 4.7)), .6 + .4 * ob(pr(t, 4.2, 4.7))); c.globalAlpha = bk; rr(c, -250, -62, 500, 124, 22); c.fillStyle = '#B3392F'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 40; c.fill(); T(c, '0 results', 0, 18, { font: `700 52px ${SANS}`, color: '#fff', align: 'center' }); c.restore(); }
    }
  }
  // ---------- B: just say it
  function sceneB(c, t) {
    const u = t - CUTS[0];
    let g = c.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 800); g.addColorStop(0, '#FFF9EC'); g.addColorStop(1, C.cream); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = .55; g = c.createRadialGradient(W * .8, 80, 0, W * .8, 80, 520); g.addColorStop(0, 'rgba(201,162,75,.55)'); g.addColorStop(1, 'rgba(201,162,75,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    const amp = R.amp(t), cx = W / 2, cy = 300, k = ob(pr(u, .05, .6));
    for (let i = 0; i < 3; i++) { const p = ((u * .55 + i / 3) % 1); c.beginPath(); c.arc(cx, cy, (70 + p * 190) * k, 0, 7); c.strokeStyle = `rgba(31,58,50,${(1 - p) * .35})`; c.lineWidth = 3; c.stroke(); }
    // waveform ring
    const bars = 72; for (let i = 0; i < bars; i++) { const a = i / bars * Math.PI * 2, f = .4 + .6 * Math.abs(Math.sin(i * 1.7 + u * 9)) * (.25 + amp * 3.4), r0 = 84 * k, r1 = r0 + 12 + f * 46 * k; c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); c.strokeStyle = i % 3 ? C.forest : C.gold; c.lineWidth = 4; c.lineCap = 'round'; c.stroke(); }
    c.save(); c.shadowColor = 'rgba(31,58,50,.45)'; c.shadowBlur = 40; c.shadowOffsetY = 14; c.beginPath(); c.arc(cx, cy, 66 * k * (1 + amp * .5), 0, 7); c.fillStyle = C.forest; c.fill(); c.restore();
    c.save(); c.translate(cx, cy); c.scale(k * 1.9, k * 1.9); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-5, -14, 10, 20, 5); c.fill(); c.lineWidth = 2.6; c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, -2, 11, 0, Math.PI); c.stroke(); c.beginPath(); c.moveTo(0, 9); c.lineTo(0, 17); c.stroke(); c.restore();
    const w1 = oc(pr(u, .35, 1.0)), w2 = oc(pr(u, 1.55, 2.2));
    T(c, 'So we made it simple.', cx, 520 + (1 - w1) * 30, { font: `500 58px ${SERIF}`, color: C.ink, align: 'center', alpha: w1 });
    T(c, 'Just say it.', cx, 596 + (1 - w2) * 30, { font: `italic 500 66px ${SERIF}`, color: C.forest, align: 'center', alpha: w2 });
    T(c, 'STAYAI', 90, 90, { font: `700 18px ${SANS}`, color: C.forest, ls: 6, alpha: .6 });
  }
  // ---------- C: typing + chips
  function sceneC(c, t) {
    const u = t - CUTS[1];
    let g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FFF9EC'); g.addColorStop(1, '#E9F0E8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const kin = ob(pr(u, 0, .6)), out = io(pr(t, 14.5, 15.0));
    c.save(); c.translate(W / 2, H / 2 - 40); c.scale(.92 + .08 * kin, .92 + .08 * kin); c.translate(-W / 2, -H / 2 + 40); c.globalAlpha = clamp(kin) * (1 - out);
    glass(c, 150, 120, 980, 300, 34, .9);
    T(c, 'TELL US YOUR TRIP', 196, 176, { font: `700 15px ${SANS}`, color: C.mute, ls: 3 });
    const full = D.text, n = Math.floor(full.length * oc(pr(t, TYPE[0], TYPE[1]))), shown = full.slice(0, n);
    c.font = `500 32px ${SANS}`; const lines = wrap(c, shown, 880); lines.forEach((l, i) => T(c, l, 196, 232 + i * 46, { font: `500 32px ${SANS}`, color: C.ink }));
    const last = lines[lines.length - 1] || '', lx = 196 + c.measureText(last).width + 3, ly = 232 + (lines.length - 1) * 46; if (Math.floor(t * 2.2) % 2 === 0 && t < TYPE[1] + .6) { c.fillStyle = C.forest; c.fillRect(lx, ly - 30, 3, 38); }
    // mic + button
    const rec = t < TYPE[1]; c.beginPath(); c.arc(214, 372, 26, 0, 7); c.fillStyle = rec ? '#b3392f' : C.forest; c.fill(); if (rec) { const p = (t * 1.2) % 1; c.beginPath(); c.arc(214, 372, 26 + p * 22, 0, 7); c.strokeStyle = `rgba(179,57,47,${1 - p})`; c.lineWidth = 3; c.stroke(); }
    for (let i = 0; i < 9; i++) { const h = rec ? 6 + 24 * Math.abs(Math.sin(t * 9 + i * 1.3)) * (.4 + R.amp(t) * 3) : 4; rr(c, 262 + i * 9, 372 - h / 2, 4, h, 2); c.fillStyle = C.forest; c.fill(); }
    const btnK = t > TYPE[1] ? 1 + .04 * Math.sin((t - TYPE[1]) * 12) * (1 - pr(t, TYPE[1], TYPE[1] + .8)) : 1; c.save(); c.translate(1020, 372); c.scale(btnK, btnK); rr(c, -100, -26, 200, 52, 26); c.fillStyle = C.ink; c.fill(); T(c, 'Find my stay  →', 0, 7, { font: `600 19px ${SANS}`, color: '#fff', align: 'center' }); c.restore();
    c.restore();
    // chips
    const chs = [['6 guests', '#fff'], ['Goa', '#fff'], ['3 nights', '#fff'], ['Pool · must-have', C.forest], ['Beach nearby', '#fff'], ['₹5,000 / night', '#fff']];
    let x = 150, y = 470; const wmax = 980;
    // layout rows
    const widths = chs.map(([s]) => chipW(c, s, 24)), row1 = widths.slice(0, 3).reduce((a, b) => a + b + 16, 0), row2 = widths.slice(3).reduce((a, b) => a + b + 16, 0);
    chs.forEach(([s, bg], i) => { const k = ob(pr(t, CHIPS[i], CHIPS[i] + .45)); if (k <= 0) return; const r = i < 3 ? 0 : 1, sx = i < 3 ? (W - row1 + 16) / 2 + widths.slice(0, i).reduce((a, b) => a + b + 16, 0) : (W - row2 + 16) / 2 + widths.slice(3, i).reduce((a, b) => a + b + 16, 0);
      chip(c, s, sx, 462 + r * 76, { fs: 24, k, bg: bg === '#fff' ? undefined : bg, fg: bg === '#fff' ? C.ink : '#fff' }); });
    c.save(); c.globalAlpha = oc(pr(t, 9.3, 10)) * (1 - out); T(c, 'Your words become filters. Editable. Instantly.', W / 2, 652, { font: `italic 500 28px ${SERIF}`, color: C.mute, align: 'center' }); c.restore();
  }
  // ---------- D: funnel + ranked cards
  function stayCard(c, x, y, w, h, im, name, meta, price, score, tag, warn, rank, k, t, hl) {
    c.save(); c.translate(x + w / 2, y + h / 2); const s = 1 + hl * .05; c.scale(s, s); c.translate(-w / 2, -h / 2); c.globalAlpha *= clamp(k * 1.5);
    c.shadowColor = hl ? 'rgba(31,58,50,.5)' : 'rgba(40,30,10,.25)'; c.shadowBlur = hl ? 60 : 40; c.shadowOffsetY = 22; rr(c, 0, 0, w, h, 26); c.fillStyle = C.card; c.fill(); c.shadowColor = 'transparent';
    if (hl) { c.lineWidth = 4; c.strokeStyle = C.forest; c.stroke(); }
    c.save(); rr(c, 0, 0, w, 230, 26); c.clip(); cover(c, im, 0, 0, w, 230, 1.06 + t * .012, -t * 2, 0); const gg = c.createLinearGradient(0, 120, 0, 230); gg.addColorStop(0, 'rgba(0,0,0,0)'); gg.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = gg; c.fillRect(0, 0, w, 230); c.restore();
    c.font = `700 15px ${SANS}`; const rw = c.measureText(rank).width + 26; rr(c, 14, 14, rw, 32, 16); c.fillStyle = 'rgba(255,253,249,.92)'; c.fill(); T(c, rank, 27, 36, { font: `700 15px ${SANS}`, color: C.ink });
    const ps = price; c.font = `700 18px ${SANS}`; const pw = c.measureText(ps).width + 26; rr(c, w - pw - 14, 190, pw, 32, 16); c.fillStyle = 'rgba(28,27,25,.82)'; c.fill(); T(c, ps, w - pw - 1, 212, { font: `700 18px ${SANS}`, color: '#fff' });
    T(c, name, 22, 276, { font: `500 28px ${SERIF}`, color: C.ink }); T(c, meta, 22, 306, { font: `400 16px ${SANS}`, color: C.mute });
    rr(c, 22, 326, w - 44, 8, 4); c.fillStyle = '#ece5d6'; c.fill(); rr(c, 22, 326, (w - 44) * (score / 100) * oc(pr(k, .3, 1)), 8, 4); c.fillStyle = warn ? C.gold : C.forest; c.fill();
    T(c, warn ? 'Close call' : score + '% match', w - 22, 360, { font: `700 15px ${SANS}`, color: warn ? C.warn : C.forest, align: 'right' });
    c.font = `600 16px ${SANS}`; const tw = c.measureText(tag).width + 26; rr(c, 22, 344, tw, 34, 10); c.fillStyle = warn ? C.warnbg : '#EAF4EE'; c.fill(); T(c, tag, 35, 367, { font: `600 16px ${SANS}`, color: warn ? C.warn : '#1d5a3c' });
    c.restore();
  }
  function sceneD(c, t) {
    const u = t - CUTS[2];
    let g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#F9F3E6'); g.addColorStop(1, '#E6EEE6'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // funnel
    const lab = ['stays', 'in Goa', 'sleep 6', 'fit budget'];
    for (let i = 0; i < 4; i++) { const k = ob(pr(t, FUN[i] - .1, FUN[i] + .5)), x = 70 + i * 292; c.save(); c.globalAlpha = clamp(k * 1.4); c.translate(0, (1 - k) * 24); rr(c, x, 52, 240, 96, 22); c.fillStyle = '#fff'; c.shadowColor = 'rgba(40,30,10,.15)'; c.shadowBlur = 24; c.shadowOffsetY = 10; c.fill(); c.shadowColor = 'transparent'; const v = Math.round(D.funnel[i] * oc(pr(t, FUN[i], FUN[i] + .6))); T(c, String(v), x + 120, 108, { font: `500 52px ${SERIF}`, color: i === 3 ? C.ok : C.forest, align: 'center' }); T(c, lab[i], x + 120, 135, { font: `500 16px ${SANS}`, color: C.mute, align: 'center' }); if (i < 3) T(c, '→', x + 266, 112, { font: `500 30px ${SANS}`, color: C.gold, align: 'center' }); c.restore(); }
    const base = 190, cw = 360, gap = 30, x0 = 70, rank = [['#1 · Best match', D.top], ['#2', D.second], ['Close call', D.near]];
    rank.forEach(([r, s], i) => { const st = CUTS[2] + .1 + i * .22, k = oq(pr(t, st, st + .9)); if (k <= 0) return; const hl = i === 0 ? io(pr(t, 19.4, 19.9)) * (1 - io(pr(t, 20.7, 21.1))) : i === 2 ? io(pr(t, 20.7, 21.1)) * (1 - io(pr(t, 22.0, 22.4))) : 0;
      stayCard(c, x0 + i * (cw + gap), base + (1 - k) * 380 - hl * 10, cw, 400, R.imgs[i], s.name, `${s.area} · ${s.type} · sleeps ${s.cap}`, '₹' + s.price.toLocaleString('en-IN') + ' / night', s.score, i === 2 ? '₹' + s.over + ' over budget' : '₹' + (5000 - s.price) + ' under budget', i === 2, r, k, u, hl); });
    T(c, 'Ranked by rules. Every gap, visible.', W / 2, 668, { font: `italic 500 28px ${SERIF}`, color: C.mute, align: 'center', alpha: oc(pr(t, 17.6, 18.4)) });
  }
  // ---------- E: AI explains
  function sceneE(c, t) {
    const u = t - CUTS[3];
    let g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FFF9EC'); g.addColorStop(1, '#E3ECE4'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const ch = [['Rules rank', 23.1, C.forest, '#fff'], ['AI explains', 24.3, C.gold, C.ink], ['Nothing made up', 25.5, '#fff', C.ink]]; let x = 90; ch.forEach(([s, at, bg, fg]) => { const k = ob(pr(t, at, at + .45)); const w = chipW(c, s, 26); chip(c, s, x, 52, { fs: 26, k, bg: bg === '#fff' ? undefined : bg, fg }); x += w + 18; });
    const k = oq(pr(u, .1, .9)); c.save(); c.globalAlpha = clamp(k * 1.5); c.translate(0, (1 - k) * 60);
    c.save(); c.shadowColor = 'rgba(40,30,10,.25)'; c.shadowBlur = 40; c.shadowOffsetY = 20; rr(c, 90, 150, 380, 470, 28); c.fillStyle = C.card; c.fill(); c.restore(); c.save(); rr(c, 90, 150, 380, 250, 28); c.clip(); cover(c, R.imgs[0], 90, 150, 380, 250, 1.1 + u * .01); c.restore();
    T(c, D.top.name, 114, 446, { font: `500 30px ${SERIF}` }); T(c, `${D.top.area} · ${D.top.type} · sleeps ${D.top.cap}`, 114, 478, { font: `400 17px ${SANS}`, color: C.mute }); chip(c, '₹' + (5000 - D.top.price) + ' under budget', 114, 500, { fs: 17, bg: '#EAF4EE', fg: '#1d5a3c' }); T(c, '₹4,800 / night', 114, 592, { font: `700 22px ${SANS}` });
    c.restore();
    // panel
    const pk = oc(pr(u, .5, 1.1)); c.save(); c.globalAlpha = pk; c.translate((1 - pk) * 50, 0);
    c.font = `700 14px ${SANS}`; rr(c, 520, 150, 250, 34, 17); c.fillStyle = C.goldS; c.fill(); T(c, 'WHY IT FITS · AI EXPLAINS', 538, 173, { font: `700 14px ${SANS}`, color: '#6b4d00', ls: 1.5 });
    rr(c, 520, 200, 670, 130, 22); c.fillStyle = '#F2F7F3'; c.fill();
    const full = D.why, n = Math.floor(full.length * pr(t, 23.4, 26.0)); c.font = `500 23px ${SANS}`; wrap(c, full.slice(0, n), 620).forEach((l, i) => T(c, l, 546, 242 + i * 34, { font: `500 23px ${SANS}`, color: '#173d2c' }));
    T(c, '3 things to consider', 520, 372, { font: `700 20px ${SANS}` });
    D.consider.forEach((s, i) => { const kk = ob(pr(t, 24.6 + i * .7, 25.1 + i * .7)); if (kk <= 0) return; c.save(); c.globalAlpha = clamp(kk * 1.5); c.translate(0, (1 - kk) * 18); rr(c, 520, 392 + i * 68, 670, 58, 14); c.fillStyle = C.warnbg; c.fill(); c.beginPath(); c.arc(548, 421 + i * 68, 12, 0, 7); c.fillStyle = C.warn; c.fill(); T(c, '!', 548, 427 + i * 68, { font: `700 16px ${SANS}`, color: '#fff', align: 'center' }); c.font = `500 17px ${SANS}`; const l = wrap(c, s, 600)[0] + (c.measureText(s).width > 600 ? '…' : ''); T(c, l, 574, 427 + i * 68, { font: `500 17px ${SANS}`, color: '#5c3a0c' }); c.restore(); });
    c.restore();
    T(c, 'The AI can only explain. It can’t change the ranking.', W / 2, 676, { font: `italic 500 26px ${SERIF}`, color: C.mute, align: 'center', alpha: oc(pr(t, 25.8, 26.6)) });
  }
  // ---------- F: getting there
  function sceneF(c, t) {
    const u = t - CUTS[4];
    c.fillStyle = '#E8EBDC'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#CFE3EA'; c.beginPath(); c.moveTo(0, 0); c.lineTo(330, 0); c.bezierCurveTo(260, 150, 340, 270, 230, 420); c.bezierCurveTo(170, 520, 220, 620, 150, 720); c.lineTo(0, 720); c.fill();
    c.fillStyle = '#D6DFC6'; [[900, 520, 120], [700, 170, 90], [1100, 330, 70], [560, 560, 70]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
    c.strokeStyle = '#fff'; c.lineWidth = 12; c.lineCap = 'round'; [[[260, 720], [450, 540], [640, 430], [1280, 150]], [[560, 0], [620, 230], [760, 400], [880, 720]], [[0, 560], [260, 540], [480, 590], [700, 560]]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(...a); c.bezierCurveTo(...b, ...d, ...e); c.stroke(); });
    const rp = io(pr(u, .9, 2.4)); c.save(); c.strokeStyle = C.forest; c.lineWidth = 7; c.setLineDash([16, 16]); c.lineDashOffset = -u * 40; c.beginPath(); const pts = [[960, 180], [800, 250], [620, 360], [440, 440], [300, 520]]; c.moveTo(...pts[0]); const upto = rp * (pts.length - 1); for (let i = 1; i < pts.length; i++) { const f = clamp(upto - (i - 1)); if (f <= 0) break; const a = pts[i - 1], b = pts[i]; c.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); } c.stroke(); c.restore();
    const pin = (x, y, s, on, k, you) => { c.save(); c.translate(x, y); c.scale(k, k); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 18; c.shadowOffsetY = 8; c.font = `700 24px ${SANS}`; const w = c.measureText(s).width + 36; rr(c, -w / 2, -50, w, 44, 22); c.fillStyle = you ? '#2a6fdb' : on ? C.ink : '#fff'; c.fill(); c.shadowColor = 'transparent'; T(c, s, 0, -20, { font: `700 24px ${SANS}`, color: you || on ? '#fff' : C.ink, align: 'center' }); c.restore(); };
    pin(960, 180, 'You · Bangalore', false, ob(pr(u, .2, .7)), true); pin(300, 520, '₹4,800', true, ob(pr(u, .5, 1.0))); pin(480, 360, '₹4,500', false, ob(pr(u, .7, 1.2)));
    T(c, 'Getting there, honestly.', 70, 110, { font: `500 52px ${SERIF}`, color: C.ink, alpha: oc(pr(u, .1, .8)) });
    D.modes.forEach((m, i) => { const k = ob(pr(u, 2.0 + i * .35, 2.6 + i * .35)); if (k <= 0) return; const y = 410 + i * 92, x = 760 + (1 - k) * 200; c.save(); c.globalAlpha = clamp(k * 1.4); glass(c, x, y, 450, 80, 22, .9); if (m.best) { c.lineWidth = 3.5; c.strokeStyle = C.forest; rr(c, x, y, 450, 80, 22); c.stroke(); T(c, 'RECOMMENDED', x + 82, y + 28, { font: `700 12px ${SANS}`, color: C.ok, ls: 1.5 }); }
      T(c, m.id === 'flight' ? '✈' : m.id === 'car' ? '🚗' : '🏍', x + 34, y + 51, { font: `500 32px ${SANS}` }); T(c, m.label, x + 82, y + (m.best ? 54 : 46), { font: `600 24px ${SANS}` }); T(c, m.km + ' km · estimate', x + 82, y + (m.best ? 72 : 68), { font: `400 14px ${SANS}`, color: C.mute }); T(c, m.fmt, x + 424, y + 50, { font: `700 28px ${SANS}`, align: 'right' }); c.restore(); });
  }
  // ---------- G: end card
  function sceneG(c, t) {
    const u = t - CUTS[5];
    R.heroAt(c, 'G', t, 0, 0, W, H, 1.1 - u * .01);
    let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(10,22,18,.72)'); g.addColorStop(1, 'rgba(10,22,18,.9)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    g = c.createRadialGradient(W / 2, 300, 20, W / 2, 300, 520); g.addColorStop(0, 'rgba(201,162,75,.4)'); g.addColorStop(1, 'rgba(201,162,75,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const k = ob(pr(u, .15, .85)); c.save(); c.translate(W / 2 - 150, 238); c.scale(k, k); const lg = c.createRadialGradient(-6, -6, 3, 0, 0, 34); lg.addColorStop(0, '#E8CE88'); lg.addColorStop(1, C.gold); c.beginPath(); c.arc(0, 0, 34, 0, 7); c.fillStyle = lg; c.fill(); c.restore();
    T(c, 'StayAI', W / 2 - 96, 262, { font: `600 84px ${SERIF}`, color: '#fff', alpha: oc(pr(u, .25, .9)) });
    T(c, 'Describe the trip.', W / 2, 372, { font: `500 50px ${SERIF}`, color: '#fff', align: 'center', alpha: oc(pr(u, 1.0, 1.7)) });
    T(c, 'Get the stay.', W / 2, 438, { font: `italic 500 56px ${SERIF}`, color: '#E8CE88', align: 'center', alpha: oc(pr(u, 1.8, 2.5)) });
    const pk = oc(pr(u, 3.0, 3.8)); c.save(); c.globalAlpha = pk; c.translate(0, (1 - pk) * 16); c.font = `600 22px ${SANS}`; const s = 'stayai-hotel-recommender.vercel.app', w = c.measureText(s).width + 56; rr(c, W / 2 - w / 2, 500, w, 54, 27); c.fillStyle = 'rgba(255,255,255,.14)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke(); T(c, s, W / 2, 535, { font: `600 22px ${SANS}`, color: '#fff', align: 'center' }); c.restore();
    { const al = oc(pr(u, 3.5, 4.3)), fs = 22, d = 50, s0 = 'Built by Mohit Khandelwal'; c.save(); c.globalAlpha = al; c.font = `600 ${fs}px ${SANS}`; const tw = c.measureText(s0).width, x0 = W / 2 - (d + 14 + tw) / 2, cy = 604; c.save(); c.beginPath(); c.arc(x0 + d / 2, cy, d / 2, 0, 7); c.clip(); const im = R.me, s2 = d / Math.min(im.width, im.height); c.drawImage(im, x0 + d / 2 - im.width * s2 / 2, cy - d / 2 - im.height * s2 * .04, im.width * s2, im.height * s2); c.restore(); c.beginPath(); c.arc(x0 + d / 2, cy, d / 2, 0, 7); c.strokeStyle = 'rgba(232,206,136,.9)'; c.lineWidth = 2; c.stroke(); T(c, s0, x0 + d + 14, cy + 8, { font: `600 ${fs}px ${SANS}`, color: '#E8CE88' }); c.restore(); }
    T(c, 'Rules rank. AI explains. Sample listings. Stock photography and footage: Unsplash, Pexels.', W / 2, 676, { font: `400 14px ${SANS}`, color: '#fff', align: 'center', alpha: .5 * pk });
  }

  const scenes = [[0, CUTS[0], sceneA], [CUTS[0], CUTS[1], sceneB], [CUTS[1], CUTS[2], sceneC], [CUTS[2], CUTS[3], sceneD], [CUTS[3], CUTS[4], sceneE], [CUTS[4], CUTS[5], sceneF], [CUTS[5], 99, sceneG]];
  return function draw(c, t, frame) {
    c.clearRect(0, 0, W, H);
    seed = 99 + frame; const sc = scenes.find(([a, b]) => t >= a && t < b) || scenes[6];
    // scene-in push
    const ls = t - sc[0]; c.save(); const pk = 1.035 - .035 * oq(pr(ls, 0, .7)); c.translate(W / 2, H / 2); c.scale(pk, pk); c.translate(-W / 2, -H / 2); sc[2](c, t); c.restore();
    // transition sweep + flash at each cut
    CUTS.forEach((cut, i) => { const d = t - cut; if (d > -.18 && d < .55) { const k = (d + .18) / .73, x = lerp(-300, W + 300, io(k)); const g = c.createLinearGradient(x - 260, 0, x + 260, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, i === 0 ? 'rgba(255,255,255,.9)' : 'rgba(243,232,204,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); } });
    const f0 = t - CUTS[0]; if (f0 > -.02 && f0 < .25) { c.fillStyle = `rgba(255,255,255,${.85 * (1 - (f0 + .02) / .27)})`; c.fillRect(0, 0, W, H); }
    // vignette + grain
    const v = c.createRadialGradient(W / 2, H / 2, 280, W / 2, H / 2, 820); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,8,4,.28)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
    if (frame % 2 === 0) fillGrain(frame); c.save(); c.globalAlpha = .05; c.globalCompositeOperation = 'overlay'; c.imageSmoothingEnabled = true; c.drawImage(grain, 0, 0, W, H); c.restore();
    // fade in/out
    const fi = 1 - clamp(t / .4), fo = clamp((t - 37.9) / .6); if (fi > 0 || fo > 0) { c.fillStyle = `rgba(8,12,10,${Math.max(fi, fo)})`; c.fillRect(0, 0, W, H); }
  };
}
