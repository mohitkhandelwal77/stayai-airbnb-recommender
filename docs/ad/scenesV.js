// StayAI ad, vertical 9:16 (1080x1920) for stories / WhatsApp status. Same timing and audio as scenes.js.
import { CUTS, TYPE, CHIPS, FUN } from './mix.js';
export const W = 1080, H = 1920;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const pr = (t, a, b) => clamp((t - a) / (b - a));
const oc = k => 1 - Math.pow(1 - k, 3), oq = k => 1 - Math.pow(1 - k, 5), io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const ob = k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const SERIF = '"Fraunces", Georgia, serif', SANS = '"Inter", "Segoe UI", sans-serif';
const C = { cream: '#F6F1E8', ink: '#1C1B19', forest: '#1F3A32', gold: '#C9A24B', goldS: '#F3E8CC', line: '#E6DFD2', mute: '#76716a', card: '#FFFDF9', ok: '#2F7D57', warn: '#9A5B13', warnbg: '#FBF1E0' };
export const CREDIT = 'Built by Mohit Khandelwal';
const URL_ = 'stayai-hotel-recommender.vercel.app';

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function T(c, s, x, y, o = {}) { c.save(); c.font = o.font || `500 28px ${SANS}`; c.fillStyle = o.color || C.ink; c.textAlign = o.align || 'left'; c.textBaseline = o.base || 'alphabetic'; c.globalAlpha *= o.alpha ?? 1; if (o.ls) c.letterSpacing = o.ls + 'px'; if (o.shadow) { c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = o.shadow; c.shadowOffsetY = 4; } c.fillText(s, x, y); c.restore(); }
function wrap(c, s, maxW) { const ws = s.split(' '), lines = []; let l = ''; for (const w of ws) { const t = l ? l + ' ' + w : w; if (c.measureText(t).width > maxW && l) { lines.push(l); l = w; } else l = t; } if (l) lines.push(l); return lines; }
function cover(c, im, x, y, w, h, z = 1, ox = 0, oy = 0) { const iw = im.videoWidth || im.width, ih = im.videoHeight || im.height, s = Math.max(w / iw, h / ih) * z, dw = iw * s, dh = ih * s; c.save(); rr(c, x, y, w, h, 0); c.clip(); c.drawImage(im, x + (w - dw) / 2 + ox, y + (h - dh) / 2 + oy, dw, dh); c.restore(); }
function glass(c, x, y, w, h, r, a = .78) { c.save(); c.shadowColor = 'rgba(40,30,10,.22)'; c.shadowBlur = 60; c.shadowOffsetY = 26; rr(c, x, y, w, h, r); c.fillStyle = `rgba(255,253,249,${a})`; c.fill(); c.restore(); c.save(); rr(c, x, y, w, h, r); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.stroke(); c.restore(); }
function chip(c, s, x, y, o = {}) { const fs = o.fs || 30; c.save(); c.font = `600 ${fs}px ${SANS}`; const w = c.measureText(s).width + fs * 2, h = fs + 32, k = o.k ?? 1; c.translate(x + w / 2, y + h / 2); c.scale(k, k); c.globalAlpha *= clamp(k * 1.4); c.translate(-w / 2, -h / 2); c.shadowColor = 'rgba(40,30,10,.18)'; c.shadowBlur = 20; c.shadowOffsetY = 8; rr(c, 0, 0, w, h, h / 2); c.fillStyle = o.bg || '#fff'; c.fill(); c.shadowColor = 'transparent'; if (!o.bg) { c.strokeStyle = C.line; c.lineWidth = 2; c.stroke(); } c.fillStyle = o.fg || C.ink; c.textBaseline = 'middle'; c.fillText(s, fs, h / 2 + 1); c.restore(); return w; }
function chipW(c, s, fs = 30) { c.save(); c.font = `600 ${fs}px ${SANS}`; const w = c.measureText(s).width + fs * 2; c.restore(); return w; }
function logo(c, x, y, r, k = 1) { c.save(); c.translate(x, y); c.scale(k, k); const lg = c.createRadialGradient(-r * .2, -r * .2, 2, 0, 0, r); lg.addColorStop(0, '#E8CE88'); lg.addColorStop(1, C.gold); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = lg; c.fill(); c.restore(); }

export function makeScenes(R) {
  const D = R.data;
  const grain = document.createElement('canvas'); grain.width = 270; grain.height = 480; const gx = grain.getContext('2d');
  const fillGrain = () => { const id = gx.createImageData(270, 480); for (let i = 0; i < id.data.length; i += 4) { const v = (rnd() * 255) | 0; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gx.putImageData(id, 0, 0); };
  fillGrain();
  const labels = ['Price range', 'Bedrooms ▾', 'Property type ▾', 'Amenities ▾', 'Beds', 'Instant Book', 'Superhost', 'Free cancellation', 'Self check-in', 'Neighbourhood ▾', 'Guests ▾', 'Rooms and beds', 'Sort by ▾', 'Language ▾', 'Accessibility', 'More filters (14)', 'Min. rating', 'Booking options'];
  seed = 11; const chaos = Array.from({ length: 70 }, (_, i) => ({ x: rnd() * 900 - 80, y: rnd() * 1800, w: 190 + rnd() * 130, h: 46 + rnd() * 20, rot: (rnd() - .5) * .5, l: labels[i % labels.length], kind: i % 4, fromX: rnd() < .5 ? -460 : 1400, fromY: rnd() * 1920 - 100 }));
  const credit = (c, x, y, fs, color, align = 'left', alpha = 1) => { c.save(); c.globalAlpha *= alpha; c.font = `600 ${fs}px ${SANS}`; const d = Math.round(fs * 2.3), tw = c.measureText(CREDIT).width, total = d + 18 + tw; let x0 = align === 'center' ? x - total / 2 : x; c.save(); c.beginPath(); c.arc(x0 + d / 2, y - fs * .35, d / 2, 0, 7); c.clip(); const im = R.me, s2 = d / Math.min(im.width, im.height); c.drawImage(im, x0 + d / 2 - im.width * s2 / 2, y - fs * .35 - d / 2 - im.height * s2 * .04, im.width * s2, im.height * s2); c.restore(); c.beginPath(); c.arc(x0 + d / 2, y - fs * .35, d / 2, 0, 7); c.strokeStyle = 'rgba(232,206,136,.9)'; c.lineWidth = 3; c.stroke(); T(c, CREDIT, x0 + d + 18, y, { font: `600 ${fs}px ${SANS}`, color }); c.restore(); };

  // ---------- A: cold open + chaos
  function sceneA(c, t) {
    R.heroAt(c, 'A', t, 0, 0, W, H, 1 + t * .018);
    c.save(); c.globalCompositeOperation = 'multiply'; let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#cfe3e8'); g.addColorStop(1, '#f3d9b8'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(8,16,20,.35)'); g.addColorStop(.4, 'rgba(8,16,20,.1)'); g.addColorStop(1, 'rgba(8,16,20,.8)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const fade = 1 - pr(t, 3.2, 3.6);
    const L1 = [['Planning', 'a', 'trip'], ["shouldn't", 'feel', 'like']], L2 = [['filling', 'out', 'a'], ['tax', 'form.']];
    let n = 0; L1.forEach((ws, li) => { let x = 80; ws.forEach(w => { const k = oc(pr(t, .45 + n * .16, .9 + n * .16)); n++; c.font = `500 104px ${SERIF}`; T(c, w, x, 1060 + li * 122 + (1 - k) * 44, { font: `500 104px ${SERIF}`, color: '#fff', alpha: k * fade, shadow: 30 }); x += c.measureText(w + ' ').width; }); });
    n = 0; L2.forEach((ws, li) => { let x = 80; ws.forEach(w => { const k = oc(pr(t, 1.5 + n * .16, 1.95 + n * .16)); n++; c.font = `italic 500 104px ${SERIF}`; T(c, w, x, 1316 + li * 122 + (1 - k) * 44, { font: `italic 500 104px ${SERIF}`, color: '#E8CE88', alpha: k * fade, shadow: 30 }); x += c.measureText(w + ' ').width; }); });
    T(c, 'STAYAI', 80, 170, { font: `700 26px ${SANS}`, color: '#fff', ls: 8, alpha: .8 * oc(pr(t, .35, 1.2)) * fade });
    const cp = pr(t, 3.0, 5.0);
    if (cp > 0) {
      c.save(); c.fillStyle = `rgba(14,18,20,${.55 * oc(pr(t, 3.0, 3.6))})`; c.fillRect(0, 0, W, H);
      const cnt = Math.min(chaos.length, Math.floor(oc(cp) * chaos.length * 1.05)); const shake = cp > .6 ? (rnd() - .5) * 10 * cp : 0; c.translate(shake, shake * .6);
      for (let i = 0; i < cnt; i++) { const it = chaos[i], k = ob(pr(t, 3.0 + i * .026, 3.45 + i * .026)); const cx = lerp(it.fromX, it.x, k), cy = lerp(it.fromY, it.y, k);
        c.save(); c.translate(cx + it.w * .7, cy + it.h * .7); c.rotate(it.rot * k); c.scale(1.4, 1.4); c.translate(-it.w / 2, -it.h / 2); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 14; c.shadowOffsetY = 5; rr(c, 0, 0, it.w, it.h, 12); c.fillStyle = '#fff'; c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = '#d6d6d6'; c.stroke();
        if (it.kind === 0) { rr(c, 14, it.h / 2 - 9, 18, 18, 4); c.strokeStyle = '#888'; c.stroke(); T(c, it.l, 44, it.h / 2 + 6, { font: `500 17px ${SANS}`, color: '#333' }); }
        else if (it.kind === 1) { T(c, it.l, 16, it.h / 2 + 6, { font: `500 17px ${SANS}`, color: '#333' }); }
        else if (it.kind === 2) { T(c, it.l.replace(' ▾', ''), 16, it.h / 2 - 4, { font: `500 13px ${SANS}`, color: '#777' }); c.fillStyle = '#ccc'; rr(c, 16, it.h / 2 + 6, it.w - 70, 6, 3); c.fill(); c.beginPath(); c.arc(16 + (it.w - 70) * .6, it.h / 2 + 9, 9, 0, 7); c.fillStyle = '#555'; c.fill(); }
        else { T(c, it.l, 16, it.h / 2 + 6, { font: `600 16px ${SANS}`, color: '#222' }); rr(c, it.w - 56, it.h / 2 - 11, 40, 22, 11); c.fillStyle = '#bbb'; c.fill(); c.beginPath(); c.arc(it.w - 45, it.h / 2, 8, 0, 7); c.fillStyle = '#fff'; c.fill(); }
        c.restore(); }
      c.restore();
      const bk = oc(pr(t, 4.2, 4.6)); if (bk > 0) { const s = .6 + .4 * ob(pr(t, 4.2, 4.7)); c.save(); c.translate(W / 2, H / 2); c.scale(s * 1.4, s * 1.4); c.globalAlpha = bk; rr(c, -250, -62, 500, 124, 22); c.fillStyle = '#B3392F'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 40; c.fill(); T(c, '0 results', 0, 18, { font: `700 52px ${SANS}`, color: '#fff', align: 'center' }); c.restore(); }
    }
  }
  // ---------- B: just say it
  function sceneB(c, t) {
    const u = t - CUTS[0];
    let g = c.createRadialGradient(W / 2, 760, 40, W / 2, 760, 1300); g.addColorStop(0, '#FFF9EC'); g.addColorStop(1, C.cream); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = .55; g = c.createRadialGradient(W * .85, 160, 0, W * .85, 160, 800); g.addColorStop(0, 'rgba(201,162,75,.55)'); g.addColorStop(1, 'rgba(201,162,75,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    const S = 1.6, amp = R.amp(t), cx = W / 2, cy = 780, k = ob(pr(u, .05, .6));
    for (let i = 0; i < 3; i++) { const p = ((u * .55 + i / 3) % 1); c.beginPath(); c.arc(cx, cy, (70 + p * 190) * k * S, 0, 7); c.strokeStyle = `rgba(31,58,50,${(1 - p) * .35})`; c.lineWidth = 4; c.stroke(); }
    const bars = 72; for (let i = 0; i < bars; i++) { const a = i / bars * Math.PI * 2, f = .4 + .6 * Math.abs(Math.sin(i * 1.7 + u * 9)) * (.25 + amp * 3.4), r0 = 84 * k * S, r1 = r0 + (12 + f * 46) * k * S; c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); c.strokeStyle = i % 3 ? C.forest : C.gold; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); }
    c.save(); c.shadowColor = 'rgba(31,58,50,.45)'; c.shadowBlur = 50; c.shadowOffsetY = 18; c.beginPath(); c.arc(cx, cy, 66 * k * S * (1 + amp * .5), 0, 7); c.fillStyle = C.forest; c.fill(); c.restore();
    c.save(); c.translate(cx, cy); c.scale(k * 1.9 * S, k * 1.9 * S); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-5, -14, 10, 20, 5); c.fill(); c.lineWidth = 2.6; c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, -2, 11, 0, Math.PI); c.stroke(); c.beginPath(); c.moveTo(0, 9); c.lineTo(0, 17); c.stroke(); c.restore();
    const w1 = oc(pr(u, .35, 1.0)), w2 = oc(pr(u, 1.55, 2.2));
    T(c, 'So we made it', cx, 1300 + (1 - w1) * 40, { font: `500 84px ${SERIF}`, color: C.ink, align: 'center', alpha: w1 });
    T(c, 'simple.', cx, 1400 + (1 - w1) * 40, { font: `500 84px ${SERIF}`, color: C.ink, align: 'center', alpha: w1 });
    T(c, 'Just say it.', cx, 1560 + (1 - w2) * 40, { font: `italic 500 112px ${SERIF}`, color: C.forest, align: 'center', alpha: w2 });
    T(c, 'STAYAI', 80, 170, { font: `700 26px ${SANS}`, color: C.forest, ls: 8, alpha: .6 });
  }
  // ---------- C: typing + chips
  function sceneC(c, t) {
    const u = t - CUTS[1];
    let g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FFF9EC'); g.addColorStop(1, '#E9F0E8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    T(c, 'STAYAI', 80, 170, { font: `700 26px ${SANS}`, color: C.forest, ls: 8, alpha: .6 });
    const kin = ob(pr(u, 0, .6)), out = io(pr(t, 14.5, 15.0));
    c.save(); c.translate(W / 2, 640); c.scale(.92 + .08 * kin, .92 + .08 * kin); c.translate(-W / 2, -640); c.globalAlpha = clamp(kin) * (1 - out);
    glass(c, 60, 330, 960, 600, 44, .92);
    T(c, 'TELL US YOUR TRIP', 120, 410, { font: `700 22px ${SANS}`, color: C.mute, ls: 4 });
    const full = D.text, n = Math.floor(full.length * oc(pr(t, TYPE[0], TYPE[1]))), shown = full.slice(0, n);
    c.font = `500 44px ${SANS}`; const lines = wrap(c, shown, 840); lines.forEach((l, i) => T(c, l, 120, 500 + i * 62, { font: `500 44px ${SANS}`, color: C.ink }));
    const last = lines[lines.length - 1] || ''; c.font = `500 44px ${SANS}`; const lx = 120 + c.measureText(last).width + 4, ly = 500 + (lines.length - 1) * 62; if (Math.floor(t * 2.2) % 2 === 0 && t < TYPE[1] + .6) { c.fillStyle = C.forest; c.fillRect(lx, ly - 40, 4, 52); }
    const rec = t < TYPE[1]; c.beginPath(); c.arc(150, 850, 38, 0, 7); c.fillStyle = rec ? '#b3392f' : C.forest; c.fill(); if (rec) { const p = (t * 1.2) % 1; c.beginPath(); c.arc(150, 850, 38 + p * 30, 0, 7); c.strokeStyle = `rgba(179,57,47,${1 - p})`; c.lineWidth = 4; c.stroke(); }
    for (let i = 0; i < 9; i++) { const h = rec ? 8 + 34 * Math.abs(Math.sin(t * 9 + i * 1.3)) * (.4 + R.amp(t) * 3) : 6; rr(c, 214 + i * 13, 850 - h / 2, 6, h, 3); c.fillStyle = C.forest; c.fill(); }
    const btnK = t > TYPE[1] ? 1 + .05 * Math.sin((t - TYPE[1]) * 12) * (1 - pr(t, TYPE[1], TYPE[1] + .8)) : 1; c.save(); c.translate(815, 850); c.scale(btnK, btnK); rr(c, -150, -38, 300, 76, 38); c.fillStyle = C.ink; c.fill(); T(c, 'Find my stay  →', 0, 10, { font: `600 28px ${SANS}`, color: '#fff', align: 'center' }); c.restore();
    c.restore();
    const chs = [['6 guests', '#fff'], ['Goa', '#fff'], ['3 nights', '#fff'], ['Pool · must-have', C.forest], ['Beach nearby', '#fff'], ['₹5,000 / night', '#fff']];
    const rows = [[0, 1, 2], [3, 4], [5]], fs = 34;
    rows.forEach((row, r) => { const ws = row.map(i => chipW(c, chs[i][0], fs)), tot = ws.reduce((a, b) => a + b + 20, -20); let x = (W - tot) / 2;
      row.forEach((i, j) => { const k = ob(pr(t, CHIPS[i], CHIPS[i] + .45)); if (k > 0) { const [s, bg] = chs[i]; chip(c, s, x, 1040 + r * 112, { fs, k, bg: bg === '#fff' ? undefined : bg, fg: bg === '#fff' ? C.ink : '#fff' }); } x += ws[j] + 20; }); });
    const ca = oc(pr(t, 9.3, 10)) * (1 - out);
    T(c, 'Your words become filters.', W / 2, 1500, { font: `italic 500 48px ${SERIF}`, color: C.mute, align: 'center', alpha: ca });
    T(c, 'Editable. Instantly.', W / 2, 1566, { font: `italic 500 48px ${SERIF}`, color: C.mute, align: 'center', alpha: ca });
  }
  // ---------- D: funnel + ranked cards (horizontal cards stacked)
  function stayCardH(c, x, y, w, h, im, name, meta, price, score, tag, warn, rank, k, t, hl) {
    c.save(); c.translate(x + w / 2, y + h / 2); const s = 1 + hl * .04; c.scale(s, s); c.translate(-w / 2, -h / 2); c.globalAlpha *= clamp(k * 1.5);
    c.shadowColor = hl ? 'rgba(31,58,50,.5)' : 'rgba(40,30,10,.25)'; c.shadowBlur = hl ? 70 : 46; c.shadowOffsetY = 24; rr(c, 0, 0, w, h, 34); c.fillStyle = C.card; c.fill(); c.shadowColor = 'transparent';
    if (hl) { c.lineWidth = 5; c.strokeStyle = C.forest; c.stroke(); }
    const iw = 340; c.save(); rr(c, 0, 0, iw, h, [34, 0, 0, 34]); c.clip(); cover(c, im, 0, 0, iw, h, 1.06 + t * .012, -t * 2, 0); c.restore();
    c.font = `700 22px ${SANS}`; const rw = c.measureText(rank).width + 32; rr(c, 18, 18, rw, 44, 22); c.fillStyle = 'rgba(255,253,249,.94)'; c.fill(); T(c, rank, 34, 48, { font: `700 22px ${SANS}`, color: C.ink });
    const tx = iw + 32;
    T(c, name, tx, 74, { font: `500 42px ${SERIF}`, color: C.ink }); T(c, meta, tx, 114, { font: `400 24px ${SANS}`, color: C.mute });
    T(c, price, tx, 172, { font: `700 34px ${SANS}`, color: C.ink });
    const bw = w - tx - 32; rr(c, tx, 200, bw, 10, 5); c.fillStyle = '#ece5d6'; c.fill(); rr(c, tx, 200, bw * (score / 100) * oc(pr(k, .3, 1)), 10, 5); c.fillStyle = warn ? C.gold : C.forest; c.fill();
    c.font = `600 24px ${SANS}`; const tw = c.measureText(tag).width + 32; rr(c, tx, 232, tw, 50, 14); c.fillStyle = warn ? C.warnbg : '#EAF4EE'; c.fill(); T(c, tag, tx + 16, 266, { font: `600 24px ${SANS}`, color: warn ? C.warn : '#1d5a3c' });
    T(c, warn ? 'Close call' : score + '% match', w - 32, 266, { font: `700 22px ${SANS}`, color: warn ? C.warn : C.forest, align: 'right' });
    c.restore();
  }
  function sceneD(c, t) {
    const u = t - CUTS[2];
    let g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#F9F3E6'); g.addColorStop(1, '#E6EEE6'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const lab = ['stays', 'in Goa', 'sleep 6', 'fit budget'];
    for (let i = 0; i < 4; i++) { const k = ob(pr(t, FUN[i] - .1, FUN[i] + .5)), x = 70 + (i % 2) * 480, y = 150 + Math.floor(i / 2) * 170; c.save(); c.globalAlpha = clamp(k * 1.4); c.translate(0, (1 - k) * 30); rr(c, x, y, 460, 146, 30); c.fillStyle = '#fff'; c.shadowColor = 'rgba(40,30,10,.15)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fill(); c.shadowColor = 'transparent'; const v = Math.round(D.funnel[i] * oc(pr(t, FUN[i], FUN[i] + .6))); T(c, String(v), x + 50, y + 100, { font: `500 76px ${SERIF}`, color: i === 3 ? C.ok : C.forest }); T(c, lab[i], x + 180, y + 92, { font: `500 30px ${SANS}`, color: C.mute }); c.restore(); }
    const rank = [['#1 · Best match', D.top], ['#2', D.second], ['Close call', D.near]];
    rank.forEach(([r, s], i) => { const st = CUTS[2] + .1 + i * .22, k = oq(pr(t, st, st + .9)); if (k <= 0) return; const hl = i === 0 ? io(pr(t, 19.4, 19.9)) * (1 - io(pr(t, 20.7, 21.1))) : i === 2 ? io(pr(t, 20.7, 21.1)) * (1 - io(pr(t, 22.0, 22.4))) : 0;
      stayCardH(c, 70, 540 + i * 340 + (1 - k) * 700, 940, 306, R.imgs[i], s.name, `${s.area} · ${s.type} · sleeps ${s.cap}`, '₹' + s.price.toLocaleString('en-IN') + ' / night', s.score, i === 2 ? '₹' + s.over + ' over budget' : '₹' + (5000 - s.price) + ' under budget', i === 2, r, k, u, hl); });
    const a = oc(pr(t, 17.6, 18.4));
    T(c, 'Ranked by rules.', W / 2, 1650, { font: `italic 500 50px ${SERIF}`, color: C.mute, align: 'center', alpha: a });
    T(c, 'Every gap, visible.', W / 2, 1720, { font: `italic 500 50px ${SERIF}`, color: C.mute, align: 'center', alpha: a });
  }
  // ---------- E: AI explains
  function sceneE(c, t) {
    const u = t - CUTS[3];
    let g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FFF9EC'); g.addColorStop(1, '#E3ECE4'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const ch = [['Rules rank', 23.1, C.forest, '#fff'], ['AI explains', 24.3, C.gold, C.ink], ['Nothing made up', 25.5, '#fff', C.ink]], fs = 30;
    const tot = ch.reduce((a, [s]) => a + chipW(c, s, fs) + 16, -16); let x = (W - tot) / 2; ch.forEach(([s, at, bg, fg]) => { const k = ob(pr(t, at, at + .45)); const w = chipW(c, s, fs); chip(c, s, x, 120, { fs, k, bg: bg === '#fff' ? undefined : bg, fg }); x += w + 16; });
    const k = oq(pr(u, .1, .9)); c.save(); c.globalAlpha = clamp(k * 1.5); c.translate(0, (1 - k) * 70);
    c.save(); c.shadowColor = 'rgba(40,30,10,.25)'; c.shadowBlur = 50; c.shadowOffsetY = 24; rr(c, 70, 250, 940, 560, 36); c.fillStyle = C.card; c.fill(); c.restore();
    c.save(); rr(c, 70, 250, 940, 340, [36, 36, 0, 0]); c.clip(); cover(c, R.imgs[0], 70, 250, 940, 340, 1.1 + u * .01); c.restore();
    T(c, D.top.name, 110, 660, { font: `500 50px ${SERIF}` }); T(c, `${D.top.area} · ${D.top.type} · sleeps ${D.top.cap}`, 110, 706, { font: `400 26px ${SANS}`, color: C.mute });
    chip(c, '₹' + (5000 - D.top.price) + ' under budget', 110, 728, { fs: 24, bg: '#EAF4EE', fg: '#1d5a3c' }); T(c, '₹4,800 / night', 970, 772, { font: `700 34px ${SANS}`, align: 'right' });
    c.restore();
    const pk = oc(pr(u, .5, 1.1)); c.save(); c.globalAlpha = pk; c.translate(0, (1 - pk) * 50);
    rr(c, 70, 856, 400, 50, 25); c.fillStyle = C.goldS; c.fill(); T(c, 'WHY IT FITS · AI EXPLAINS', 96, 890, { font: `700 21px ${SANS}`, color: '#6b4d00', ls: 2 });
    rr(c, 70, 926, 940, 250, 30); c.fillStyle = '#F2F7F3'; c.fill();
    const full = D.why, n = Math.floor(full.length * pr(t, 23.4, 26.0)); c.font = `500 34px ${SANS}`; wrap(c, full.slice(0, n), 860).forEach((l, i) => T(c, l, 110, 990 + i * 48, { font: `500 34px ${SANS}`, color: '#173d2c' }));
    T(c, '3 things to consider', 70, 1250, { font: `700 32px ${SANS}` });
    D.consider.forEach((s, i) => { const kk = ob(pr(t, 24.6 + i * .7, 25.1 + i * .7)); if (kk <= 0) return; c.save(); c.globalAlpha = clamp(kk * 1.5); c.translate(0, (1 - kk) * 22); const y = 1280 + i * 118; rr(c, 70, y, 940, 104, 20); c.fillStyle = C.warnbg; c.fill(); c.beginPath(); c.arc(116, y + 52, 18, 0, 7); c.fillStyle = C.warn; c.fill(); T(c, '!', 116, y + 61, { font: `700 24px ${SANS}`, color: '#fff', align: 'center' }); c.font = `500 26px ${SANS}`; const ls = wrap(c, s, 820).slice(0, 2); ls.forEach((l, j) => T(c, l, 154, y + (ls.length === 1 ? 62 : 46 + j * 34), { font: `500 26px ${SANS}`, color: '#5c3a0c' })); c.restore(); });
    c.restore();
    const a = oc(pr(t, 25.8, 26.6));
    T(c, 'The AI can only explain.', W / 2, 1720, { font: `italic 500 48px ${SERIF}`, color: C.mute, align: 'center', alpha: a });
    T(c, 'It can’t change the ranking.', W / 2, 1786, { font: `italic 500 48px ${SERIF}`, color: C.mute, align: 'center', alpha: a });
  }
  // ---------- F: getting there
  function sceneF(c, t) {
    const u = t - CUTS[4];
    c.fillStyle = '#E8EBDC'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#CFE3EA'; c.beginPath(); c.moveTo(0, 0); c.lineTo(300, 0); c.bezierCurveTo(220, 400, 320, 700, 200, 1100); c.bezierCurveTo(140, 1400, 200, 1700, 120, 1920); c.lineTo(0, 1920); c.fill();
    c.fillStyle = '#D6DFC6'; [[800, 1300, 150], [620, 520, 120], [960, 860, 90], [480, 1500, 90]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
    c.strokeStyle = '#fff'; c.lineWidth = 16; c.lineCap = 'round'; [[[200, 1920], [420, 1400], [600, 1100], [1080, 500]], [[480, 0], [540, 600], [700, 1000], [820, 1920]], [[0, 1450], [260, 1400], [480, 1500], [700, 1440]]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(...a); c.bezierCurveTo(...b, ...d, ...e); c.stroke(); });
    const rp = io(pr(u, .9, 2.4)); c.save(); c.strokeStyle = C.forest; c.lineWidth = 9; c.setLineDash([20, 20]); c.lineDashOffset = -u * 50; c.beginPath(); const pts = [[800, 520], [680, 640], [540, 790], [400, 930], [280, 1070]]; c.moveTo(...pts[0]); const upto = rp * (pts.length - 1); for (let i = 1; i < pts.length; i++) { const f = clamp(upto - (i - 1)); if (f <= 0) break; const a = pts[i - 1], b = pts[i]; c.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); } c.stroke(); c.restore();
    const pin = (x, y, s, on, k, you) => { c.save(); c.translate(x, y); c.scale(k, k); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 22; c.shadowOffsetY = 10; c.font = `700 34px ${SANS}`; const w = c.measureText(s).width + 50; rr(c, -w / 2, -70, w, 62, 31); c.fillStyle = you ? '#2a6fdb' : on ? C.ink : '#fff'; c.fill(); c.shadowColor = 'transparent'; T(c, s, 0, -27, { font: `700 34px ${SANS}`, color: you || on ? '#fff' : C.ink, align: 'center' }); c.restore(); };
    pin(760, 520, 'You · Bangalore', false, ob(pr(u, .2, .7)), true); pin(300, 1070, '₹4,800', true, ob(pr(u, .5, 1.0))); pin(560, 800, '₹4,500', false, ob(pr(u, .7, 1.2)));
    const ta = oc(pr(u, .1, .8)); T(c, 'Getting there,', 80, 230, { font: `500 84px ${SERIF}`, color: C.ink, alpha: ta }); T(c, 'honestly.', 80, 330, { font: `italic 500 84px ${SERIF}`, color: C.forest, alpha: ta });
    D.modes.forEach((m, i) => { const k = ob(pr(u, 2.0 + i * .35, 2.6 + i * .35)); if (k <= 0) return; const y = 1260 + i * 150, x = 90 + (1 - k) * 260, w = 900, h = 128; c.save(); c.globalAlpha = clamp(k * 1.4); glass(c, x, y, w, h, 30, .93); if (m.best) { c.lineWidth = 5; c.strokeStyle = C.forest; rr(c, x, y, w, h, 30); c.stroke(); T(c, 'RECOMMENDED', x + 120, y + 40, { font: `700 18px ${SANS}`, color: C.ok, ls: 2 }); }
      T(c, m.id === 'flight' ? '✈' : m.id === 'car' ? '🚗' : '🏍', x + 52, y + 82, { font: `500 48px ${SANS}` }); T(c, m.label, x + 120, y + (m.best ? 84 : 70), { font: `600 38px ${SANS}` }); T(c, m.km + ' km · estimate', x + 120, y + (m.best ? 112 : 106), { font: `400 22px ${SANS}`, color: C.mute }); T(c, m.fmt, x + w - 40, y + 80, { font: `700 44px ${SANS}`, align: 'right' }); c.restore(); });
  }
  // ---------- G: end card
  function sceneG(c, t) {
    const u = t - CUTS[5];
    R.heroAt(c, 'G', t, 0, 0, W, H, 1.1 - u * .01);
    let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(10,22,18,.7)'); g.addColorStop(1, 'rgba(10,22,18,.92)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    g = c.createRadialGradient(W / 2, 760, 20, W / 2, 760, 800); g.addColorStop(0, 'rgba(201,162,75,.4)'); g.addColorStop(1, 'rgba(201,162,75,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    logo(c, W / 2, 600, 70, ob(pr(u, .15, .85)));
    T(c, 'StayAI', W / 2, 840, { font: `600 150px ${SERIF}`, color: '#fff', align: 'center', alpha: oc(pr(u, .25, .9)) });
    T(c, 'Describe the trip.', W / 2, 1010, { font: `500 80px ${SERIF}`, color: '#fff', align: 'center', alpha: oc(pr(u, 1.0, 1.7)) });
    T(c, 'Get the stay.', W / 2, 1110, { font: `italic 500 90px ${SERIF}`, color: '#E8CE88', align: 'center', alpha: oc(pr(u, 1.8, 2.5)) });
    const pk = oc(pr(u, 3.0, 3.8)); c.save(); c.globalAlpha = pk; c.translate(0, (1 - pk) * 20); c.font = `600 34px ${SANS}`; const w = c.measureText(URL_).width + 80; rr(c, W / 2 - w / 2, 1220, w, 84, 42); c.fillStyle = 'rgba(255,255,255,.14)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.stroke(); T(c, URL_, W / 2, 1274, { font: `600 34px ${SANS}`, color: '#fff', align: 'center' }); c.restore();
    credit(c, W / 2, 1470, 34, '#E8CE88', 'center', oc(pr(u, 3.5, 4.3)));
    T(c, 'Rules rank. AI explains. Sample listings.', W / 2, 1800, { font: `400 22px ${SANS}`, color: '#fff', align: 'center', alpha: .5 * pk });
    T(c, 'Stock photography and footage: Unsplash, Pexels.', W / 2, 1836, { font: `400 22px ${SANS}`, color: '#fff', align: 'center', alpha: .5 * pk });
  }

  const vignette = c => { const v = c.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,8,4,.28)'); c.fillStyle = v; c.fillRect(0, 0, W, H); };
  const scenes = [[0, CUTS[0], sceneA], [CUTS[0], CUTS[1], sceneB], [CUTS[1], CUTS[2], sceneC], [CUTS[2], CUTS[3], sceneD], [CUTS[3], CUTS[4], sceneE], [CUTS[4], CUTS[5], sceneF], [CUTS[5], 99, sceneG]];
  function draw(c, t, frame) {
    c.clearRect(0, 0, W, H);
    seed = 99 + frame; const sc = scenes.find(([a, b]) => t >= a && t < b) || scenes[6];
    const ls = t - sc[0]; c.save(); const pk = 1.035 - .035 * oq(pr(ls, 0, .7)); c.translate(W / 2, H / 2); c.scale(pk, pk); c.translate(-W / 2, -H / 2); sc[2](c, t); c.restore();
    CUTS.forEach((cut, i) => { const d = t - cut; if (d > -.18 && d < .55) { const k = (d + .18) / .73, x = lerp(-300, W + 300, io(k)); const g = c.createLinearGradient(x - 260, 0, x + 260, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, i === 0 ? 'rgba(255,255,255,.9)' : 'rgba(243,232,204,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); } });
    const f0 = t - CUTS[0]; if (f0 > -.02 && f0 < .25) { c.fillStyle = `rgba(255,255,255,${.85 * (1 - (f0 + .02) / .27)})`; c.fillRect(0, 0, W, H); }
    vignette(c);
    if (frame % 2 === 0) fillGrain(); c.save(); c.globalAlpha = .05; c.globalCompositeOperation = 'overlay'; c.drawImage(grain, 0, 0, W, H); c.restore();
    const fi = 1 - clamp(t / .4), fo = clamp((t - 37.9) / .6); if (fi > 0 || fo > 0) { c.fillStyle = `rgba(8,12,10,${Math.max(fi, fo)})`; c.fillRect(0, 0, W, H); }
  }

  // ---------- status posters (1080x1920 stills): a hero moment from the film + a call-to-action band
  function band(c) {
    const y0 = 1560; let g = c.createLinearGradient(0, y0 - 120, 0, H); g.addColorStop(0, 'rgba(16,32,27,0)'); g.addColorStop(.3, '#10201b'); g.addColorStop(1, '#0d1a16'); c.fillStyle = g; c.fillRect(0, y0 - 120, W, H - y0 + 120);
    logo(c, 110, y0 + 66, 34); T(c, 'StayAI', 166, y0 + 88, { font: `600 64px ${SERIF}`, color: '#fff' });
    T(c, 'Describe the trip. ', 80, y0 + 170, { font: `500 44px ${SERIF}`, color: '#fff' }); c.font = `500 44px ${SERIF}`; const dx = c.measureText('Describe the trip. ').width; T(c, 'Get the stay.', 80 + dx, y0 + 170, { font: `italic 500 44px ${SERIF}`, color: '#E8CE88' });
    c.font = `600 30px ${SANS}`; const s = '↗  ' + URL_, w = c.measureText(s).width + 60; rr(c, 80, y0 + 206, w, 70, 35); c.fillStyle = '#E8CE88'; c.fill(); T(c, s, 110, y0 + 251, { font: `600 30px ${SANS}`, color: '#10201b' });
    credit(c, 80, y0 + 326, 26, 'rgba(255,255,255,.85)');
  }
  function poster(c, i) {
    c.clearRect(0, 0, W, H); seed = 5;
    if (i === 0) { sceneA(c, 2.8); }
    else if (i === 1) {
      const bg = c.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#F9F3E6'); bg.addColorStop(1, '#E6EEE6'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
      c.save(); c.translate(W / 2, 540); c.scale(.9, .9); c.translate(-W / 2, -540); c.beginPath(); c.rect(0, 520, W, 1010); c.clip(); sceneD(c, 22.45); c.restore();
      c.fillStyle = 'rgba(249,243,230,1)'; c.fillRect(0, 0, W, 520);
      T(c, '6 friends. Goa. A pool.', 70, 200, { font: `500 76px ${SERIF}`, color: C.ink }); T(c, '₹5,000 a night.', 70, 300, { font: `500 76px ${SERIF}`, color: C.ink });
      T(c, 'Shortlisted in seconds.', 70, 410, { font: `italic 500 76px ${SERIF}`, color: C.forest });
    }
    else {
      const bg = c.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#FFF9EC'); bg.addColorStop(1, '#E3ECE4'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
      c.save(); c.translate(W / 2, 250); c.scale(.86, .86); c.translate(-W / 2, -250); c.beginPath(); c.rect(0, 240, W, 1400); c.clip(); sceneE(c, 27.4); c.restore();
      c.fillStyle = '#FBF6EC'; c.fillRect(0, 0, W, 240);
      T(c, 'Rules rank.', 70, 130, { font: `500 76px ${SERIF}`, color: C.forest }); c.font = `500 76px ${SERIF}`; const dx = c.measureText('Rules rank. ').width; T(c, 'AI explains.', 70 + dx, 130, { font: `italic 500 76px ${SERIF}`, color: '#9a7522' });
      T(c, 'No invented prices, reviews or ratings.', 70, 200, { font: `500 32px ${SANS}`, color: C.mute });
    }
    vignette(c); band(c);
  }
  draw.poster = poster;
  return draw;
}
