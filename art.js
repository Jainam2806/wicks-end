// Drawing kit shared by the themes: seeded randomness, paths, texture, text, people and landscapes.
export const W = 360, H = 540, TAU = Math.PI * 2;
export function rng(seed) {
  let a = 0; for (const ch of String(seed)) a = Math.imul(a ^ ch.charCodeAt(0), 2654435761) >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function mix(a, b, t) {
  const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
export const dark = (c, t = .4) => mix(c, '#000000', t), light = (c, t = .4) => mix(c, '#ffffff', t);
export const alpha = (c, a) => c + Math.round(a * 255).toString(16).padStart(2, '0');
export function lin(c, x0, y0, x1, y1, ...st) { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; }
export function rad(c, x, y, r, ...st) { const g = c.createRadialGradient(x, y, 0, x, y, r); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; }
export function box(c, x, y, w, h, f) { c.fillStyle = f; c.fillRect(x, y, w, h); }
export function rr(c, x, y, w, h, r, f, st, lw = 2) { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = lw; c.stroke(); } }
export function disc(c, x, y, r, f, st, lw = 2) { c.beginPath(); c.arc(x, y, r, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = lw; c.stroke(); } }
export function oval(c, x, y, a, b, f, rot = 0) { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); c.fillStyle = f; c.fill(); }
export function poly(c, pts, f, st, lw = 2) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = lw; c.stroke(); } }
export function path(c, d, f, st, lw = 2) { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p, 'evenodd'); } if (st) { c.strokeStyle = st; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.stroke(p); } }
export function at(c, x, y, s, r, fn) { c.save(); c.translate(x, y); c.rotate(r); c.scale(Array.isArray(s) ? s[0] : s, Array.isArray(s) ? s[1] : s); fn(c); c.restore(); }
export function glow(c, col, b, fn) { c.save(); c.shadowColor = col; c.shadowBlur = b; fn(c); c.restore(); }
export function text(c, s, x, y, size, font, f, { al = 'center', max = 1e4, lh = 1.1, lines = 1, st, lw = 3, base = 'alphabetic' } = {}) {
  c.textAlign = al; c.textBaseline = base; c.fillStyle = f; s = String(s);
  const fits = z => { c.font = `${z}px ${font}`; const out = []; let cur = ''; for (const w of s.split(' ')) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > max && cur) { out.push(cur); cur = w; } else cur = t; } out.push(cur); return out; };
  let L = fits(size); while ((L.length > lines || L.some(l => c.measureText(l).width > max)) && size > 9) L = fits(size -= 1);
  L.forEach((l, i) => { if (st) { c.strokeStyle = st; c.lineWidth = lw; c.lineJoin = 'round'; c.strokeText(l, x, y + i * size * lh); } c.fillText(l, x, y + i * size * lh); });
  return L.length * size * lh;
}
let grainC;
export function grain(c, w, h, a = .1) {
  if (!grainC) { grainC = canvas(256, 256); const g = grainC.getContext('2d'), d = g.createImageData(256, 256), r = rng('grain'); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }
  c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'overlay'; c.fillStyle = c.createPattern(grainC, 'repeat'); c.fillRect(0, 0, w, h); c.restore();
}
export function vignette(c, w, h, a = .4) { const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); box(c, 0, 0, w, h, g); }
export function clip(c, fn, draw) { c.save(); c.beginPath(); fn(c); c.clip(); draw(c); c.restore(); }

// Power symbols, each on a 100 x 100 grid.
export const ICON = {
  hush: 'M12 22h76v44H56L38 84V66H12Z M26 40v8h48v-8Z',
  turn: 'M22 88V44a26 26 0 0 1 52 0v10h16L66 82 42 54h16V44a10 10 0 0 0-20 0v44Z',
  toll: 'M14 26l34-12 8 22 -30 52Z M44 34h40v54H44Z M52 42v38h24V42Z',
  echo: 'M50 40a10 10 0 1 1 0 20a10 10 0 1 1 0-20Z M50 20a30 30 0 0 1 30 30h-9a21 21 0 0 0-42 0h-9a30 30 0 0 1 30-30Z M50 2a48 48 0 0 1 48 48h-9a39 39 0 0 0-78 0H2A48 48 0 0 1 50 2Z M30 66h40l-20 28Z',
  prism: 'M38 8h24v8h8l6 14H24l6-14h8Z M28 34h44l6 44H22Z M20 82h60v10H20Z M50 42c10 12 12 18 6 28h-12c-6-10-4-16 6-28Z',
  storm: 'M26 56a18 18 0 0 1 2-35 24 24 0 0 1 45 4 16 16 0 0 1 3 31Z M28 64l-8 24h8l8-24Z M50 64l-8 30h8l8-30Z M72 64l-8 24h8l8-24Z',
  eclipse: 'M50 6a44 44 0 1 1 0 88a44 44 0 1 1 0-88Z M50 14a36 36 0 0 0 0 72 46 46 0 0 0 0-72Z',
  blackout: 'M50 24a26 26 0 1 1 0 52a26 26 0 1 1 0-52Z M46 2h8v14h-8Z M46 84h8v14h-8Z M2 46h14v8H2Z M84 46h14v8H84Z M13 19l6-6 10 10-6 6Z M71 77l6-6 10 10-6 6Z M13 81l10-10 6 6-10 10Z M71 23l10-10 6 6-10 10Z',
  shovel: 'M44 4h12v44h16v24c0 14-12 22-22 26-10-4-22-12-22-26V48h16Z M34 2h32v8H34Z',
  slide: 'M2 88L38 18l14 24 10-14 36 60Z M60 8h14v14H60Z M80 24h12v12H80Z M74 42h10v10H74Z',
  trade: 'M8 14h34v46H8Z M58 40h34v46H58Z M52 18h22v-10l18 16-18 16V30H52Z M48 82H26v10L8 76l18-16v10h22Z',
  drift: 'M88 8C50 8 20 34 18 66L6 92l8 2 10-20c40 2 62-28 64-66Z M30 66C40 46 54 34 70 26 58 40 46 52 36 68Z',
  pinch: 'M50 96c-8-18-34-22-34-50C16 26 28 12 46 6 40 22 40 32 50 44 60 32 60 22 54 6c18 6 30 20 30 40 0 28-26 32-34 50Z',
  gift: 'M10 34h34v14H10Z M56 34h34v14H56Z M16 54h28v38H16Z M56 54h28v38H56Z M50 32C40 6 14 8 22 26c4 6 18 6 28 6Z M50 32c10-26 36-24 28-6-4 6-18 6-28 6Z',
  dare: 'M52 4c22 22 28 34 26 50a28 28 0 0 1-56 4c0-14 10-20 12-34 8 6 10 12 10 20C52 34 56 20 52 4Z M46 88h8v10h-8Z',
  spot: 'M8 40h20L70 14v66L28 56H8Z M16 60h14l8 30H24Z M78 34a14 14 0 0 1 0 28Z M84 20l10-10 4 4-10 10Z M84 74l4-4 10 10-4 4Z',
  bolt: 'M58 2L16 58h28L36 98l48-60H54Z'
};
export const icon = (c, k, x, y, s, f, st, lw) => at(c, x - s / 2, y - s / 2, s / 100, 0, () => path(c, ICON[k], f, st, lw));

// ---- stylised adult portraits. Origin is the chin; the head is about 130 units tall ----
export function person(c, o) {
  const sk = o.skin, sh = dark(sk, .22), hl = light(sk, .25), hr = o.hair, hd = dark(hr, .35), hh = light(hr, .28), ink = o.ink || '#2a1420';
  // hair behind
  if (o.style === 'long') path(c, 'M-52-88C-74-20-66 40-78 96C-50 110-34 84-30 30H30C34 84 52 112 80 92C64 40 74-20 52-88Z', lin(c, 0, -90, 0, 100, hr, hd));
  if (o.style === 'curls') for (const [x, y, r] of [[-54, -70, 28], [-62, -36, 27], [-60, 0, 25], [54, -70, 28], [62, -36, 27], [60, 0, 25], [-30, -108, 30], [30, -108, 30], [0, -118, 30], [-52, 28, 20], [52, 28, 20]]) disc(c, x, y, r, rad(c, x - 6, y - 8, r, hh, hr, hd));
  if (o.style === 'bob') path(c, 'M-54-86C-72-40-68-2-58 12H-24V-20H24V12H58C68-2 72-40 54-86Z', hd);
  if (o.style === 'bun') { disc(c, 8, -146, 24, rad(c, 2, -154, 26, hh, hr, hd)); }
  // neck and shoulders
  const m = o.man, sw = m ? 122 : 94;
  path(c, `M${m ? -28 : -19}-24V22C-26 40-${sw * .8} 38-${sw} 66C-${sw + 10} 88-${sw + 12} 130-${sw + 14} 200H${sw + 14}C${sw + 12} 130 ${sw + 10} 88 ${sw} 66C${sw * .8} 38 26 40 ${m ? 28 : 19} 22V-24Z`, lin(c, -sw, 0, sw, 60, hl, sk, sh));
  path(c, `M${m ? -28 : -19}-18C-10 16 14 18 ${m ? 28 : 19}-8V10C10 30-12 26 ${m ? -28 : -19} 8Z`, alpha(sh, .75));
  path(c, 'M-50 58Q-20 62-6 72M50 58Q20 62 6 72', null, alpha(sh, .7), 3);
  // clothes
  const k = o.cloth, kd = dark(k, .3);
  if (o.wear === 'shirt') { for (const f of [-1, 1]) at(c, 0, 0, [f, 1], 0, () => { path(c, `M20 28C40 38 ${sw * .8} 38 ${sw + 3} 62C${sw + 14} 90 ${sw + 16} 130 ${sw + 18} 200H36C40 130 34 80 20 28Z`, lin(c, 20, 40, sw, 200, f > 0 ? kd : k, k)); path(c, 'M20 26L58 40 46 92 22 60Z', light(k, .2), kd, 2); if (o.print) for (let i = 0; i < 6; i++) at(c, 62 + (i % 2) * 34, 84 + (i >> 1) * 40, .3, i, () => path(c, 'M0-40C24-20 24 20 0 40C-24 20-24-20 0-40Z', o.print)); }); }
  if (o.wear === 'halter') { path(c, 'M-20 24L-46 128H46L20 24L12 30L22 104H-22L-12 30Z', k); path(c, `M-${sw} 128Q0 96 ${sw} 128V200H-${sw}Z`, lin(c, 0, 110, 0, 190, k, kd)); }
  if (o.wear === 'straps') { path(c, 'M-60 48L-50 130M60 48L50 130', null, k, 11); path(c, `M-${sw} 134Q0 108 ${sw} 134V200H-${sw}Z`, lin(c, 0, 110, 0, 190, k, kd)); }
  if (o.wear === 'towel') { path(c, 'M-34 26C-70 40-88 60-84 200H-34C-44 120-44 70-24 34Z', lin(c, -90, 0, -30, 0, light(k, .2), k)); path(c, 'M34 26C70 40 88 60 84 200H34C44 120 44 70 24 34Z', lin(c, 90, 0, 30, 0, kd, k)); }
  if (o.wear === 'suit') { path(c, `M-24 26L0 110L24 26C60 40 ${sw} 44 ${sw + 6} 70L${sw + 18} 200H-${sw + 18}L-${sw + 6} 70C-${sw} 44-60 40-24 26Z`, lin(c, -sw, 40, sw, 160, light(k, .12), k, kd)); path(c, 'M-24 24L0 104L24 24L14 18L0 34L-14 18Z', '#f4f1ea'); path(c, 'M-26 26L-52 62 -30 74 -6 130M26 26L52 62 30 74 6 130', null, light(k, .3), 4); at(c, 0, 38, 1, 0, () => path(c, 'M0 0L-24-12V14ZM0 0L24-12V14Z', '#111')); }
  if (o.wear === 'gown') { path(c, `M-${sw + 8} 104Q-50 70 0 112Q50 70 ${sw + 8} 104V200H-${sw + 8}Z`, lin(c, -80, 90, 80, 190, light(k, .5), k, kd)); for (let i = -5; i <= 5; i++) disc(c, i * 9, 52 - Math.abs(i) * Math.abs(i) * .9, 5.5, rad(c, i * 9 - 2, 50 - i * i * .9, 7, '#ffffff', '#cfcfcf', '#777777')); }
  // ears and head
  oval(c, -52, -56, 9, 15, sk); oval(c, 52, -56, 9, 15, sh);
  path(c, m ? 'M-51-92C-54-50-48-22-28-6C-14 4 14 4 28-6C48-22 54-50 51-92C44-138-44-138-51-92Z' : 'M-49-92C-53-50-42-24-22-8C-10 2 10 2 22-8C42-24 53-50 49-92C42-138-42-138-49-92Z', lin(c, -50, -100, 54, -20, hl, sk, sh));
  oval(c, -29, -36, 12, 7, alpha(o.blush || '#e0604f', .22)); oval(c, 29, -36, 12, 7, alpha(o.blush || '#e0604f', .22));
  if (o.beard) { path(c, 'M-50-56C-46-20-30 4 0 6C30 4 46-20 50-56C42-40 34-36 20-36Q0-42-20-36C-34-36-42-40-50-56Z', alpha(hr, .92)); }
  // face
  for (const f of [-1, 1]) at(c, 22 * f, -62, [f, 1], 0, () => {
    path(c, m ? 'M-14-19Q2-27 18-17' : 'M-13-20Q4-30 19-16', null, hd, m ? 6 : 4);
    if (o.shades) return;
    if (o.wink && f > 0) { path(c, 'M-12 1Q2-9 15 1', null, ink, 4); return; }
    path(c, 'M-13 2Q0-13 15-3Q8 8-6 7Z', '#fffdf8'); clip(c, () => c.ellipse(1, -1, 14, 8, 0, 0, TAU), () => { disc(c, 1, -1, 7.5, lin(c, 0, -8, 0, 7, dark(o.eye, .5), o.eye)); disc(c, 1, -1, 3.4, '#140a10'); disc(c, 3.5 * f, -4, 2.3, '#fff'); });
    path(c, 'M-14 2Q0-14 16-4L20-8', null, ink, m ? 3.4 : 4.4); path(c, 'M-10 11Q0 14 9 9', null, alpha(sh, .8), 1.6);
  });
  if (o.shades) { path(c, 'M-46-72H-5Q-3-44-24-43Q-46-44-46-72ZM5-72H46Q46-44 24-43Q3-44 5-72Z', lin(c, 0, -74, 0, -42, dark(o.shades, .75), o.shades), '#17131a', 3); path(c, 'M-6-68Q0-72 6-68M-46-70L-54-66M46-70L54-66', null, '#17131a', 4); path(c, 'M-38-66L-26-50M12-66L24-50', null, '#ffffff88', 4); }
  path(c, 'M2-54Q8-40 5-34Q0-31-5-34', null, sh, 2.6);
  path(c, o.grin ? 'M-17-23Q0-19 17-23Q12-6 0-6T-17-23Z' : 'M-14-20Q-6-25 0-22Q6-25 14-20Q0-10-14-20Z', o.grin ? '#fffaf4' : o.lip || dark(sk, .35), o.lip || dark(sk, .45), o.grin ? 3 : 1.5);
  // hair in front
  const fr = lin(c, -40, -140, 40, -80, hh, hr, hd);
  if (o.style === 'long') path(c, 'M-55-54C-68-120-34-150 4-148C46-148 68-112 55-54C50-84 38-104 18-112C0-92-40-94-55-54Z', fr);
  if (o.style === 'bob') path(c, 'M-60-30C-74-120-40-148 0-148S74-120 60-30L50-34C52-66 46-86 40-96H-40C-46-86-52-66-50-34Z', fr);
  if (o.style === 'bun') path(c, 'M-53-58C-62-116-36-140 2-140S64-114 53-58C46-92 26-110 0-112S-46-92-53-58Z', fr);
  if (o.style === 'short') path(c, 'M-54-66C-66-112-46-146-4-150C40-156 66-122 54-64L46-88C38-104 10-100-16-112C-28-106-42-96-46-88Z', fr);
  if (o.style === 'quiff') path(c, 'M-54-66C-62-104-54-128-34-138C-10-166 48-164 58-126C62-108 58-84 54-64L46-90C30-108-14-98-40-108Z', fr);
  if (o.style === 'curls') for (const [x, y, r] of [[-36, -112, 18], [-12, -120, 19], [14, -120, 19], [38, -110, 17], [-50, -92, 14], [50, -92, 14]]) disc(c, x, y, r, rad(c, x - 5, y - 6, r, hh, hr, hd));
  if (o.style === 'fade') path(c, 'M-53-72C-60-122-34-140 0-140S60-122 53-72L47-96Q0-116-47-96Z', fr);
  if (o.hat) { oval(c, 0, -112, 88, 17, dark(o.hat, .3), -.05); path(c, 'M-50-114C-52-176-28-172 0-164C28-174 52-174 50-114Q0-98-50-114Z', lin(c, -50, -170, 50, -110, light(o.hat, .3), o.hat, dark(o.hat, .4))); path(c, 'M-51-126Q0-108 51-126L50-113Q0-96-50-113Z', '#0c0c0c'); }
  if (o.up) { path(c, 'M-44-122H-6Q-4-98-24-97Q-44-98-44-122ZM6-122H44Q44-98 24-97Q4-98 6-122Z', lin(c, 0, -122, 0, -96, dark(o.up, .6), o.up), '#17131a', 3); path(c, 'M-6-118H6', null, '#17131a', 4); }
  if (o.ring) for (const f of [-1, 1]) disc(c, 54 * f, -30, 9, null, o.ring, 4);
  if (o.flower) for (let i = 0; i < 5; i++) { oval(c, 48 + Math.cos(i * 1.257) * 11, -98 + Math.sin(i * 1.257) * 11, 11, 7, o.flower, i * 1.257); if (i === 4) disc(c, 48, -98, 6, '#ffd75a'); }
}

// ---- landscapes of real places, composed on a 1000 x 1000 field with the landmark centred ----
const SKY = { dawn: ['#3f4f86', '#d98a8f', '#ffd7a3', '#ffe9c4'], day: ['#1f6fae', '#69b4d6', '#c9e6e4', '#fff3d6'], dusk: ['#2a1f52', '#a13f62', '#f2784b', '#ffcf7a'], night: ['#060b24', '#142a56', '#2d5580', '#6f8fa8'] };
export const PLACES = ['Mount Fuji', 'Taj Mahal', 'Pyramids of Giza', 'Santorini', 'The Matterhorn', 'Paris', 'Monument Valley', 'Ha Long Bay'];
export function land(c, w, h, id, tod = 'dusk', seed = 1) {
  const S = SKY[tod], n = tod === 'night', r = rng(id + tod + seed), s = Math.max(w, h) / 1000;
  c.save(); c.translate(w / 2 - 500 * s, h / 2 - 500 * s); c.scale(s, s); if (w > h) c.translate(0, 0);
  box(c, 0, 0, 1000, 1000, lin(c, 0, w > h ? 200 : 0, 0, 640, ...S));
  if (n) for (let i = 0; i < 160; i++) disc(c, r() * 1000, r() * 560, r() * 2 + .6, `rgba(255,255,255,${.3 + r() * .7})`);
  const sx = 640 - (seed % 3) * 130, sy = n ? 330 : tod === 'day' ? 330 : 470; disc(c, sx, sy, 200, rad(c, sx, sy, 200, alpha(S[3], .55), alpha(S[3], 0))); disc(c, sx, sy, 44, n ? '#f3efdc' : '#fff6dd');
  for (let i = 0; i < 6; i++) { const x = r() * 1000, y = 260 + r() * 240; for (let k = 0; k < 4; k++) oval(c, x + k * 34 - 50, y - (k % 2) * 7, 60 - k * 4, 9, alpha(S[3], n ? .08 : .3)); }
  const T = (col, t = .3) => mix(col, S[n ? 0 : 2], n ? .62 : t), L = '#ffe9b0';
  const ridge = (y, amp, col, k) => { const p = [[0, 1000]]; for (let x = 0; x <= 1000; x += 20) p.push([x, y - Math.abs(Math.sin(x * .006 * k + k)) * amp - Math.sin(x * .021 * k) * amp * .25 - r() * amp * .06]); p.push([1000, 1000]); poly(c, p, col); };
  const water = (y, a, b) => { box(c, 0, y, 1000, 1000 - y, lin(c, 0, y, 0, 1000, a, b)); for (let i = 0; i < 90; i++) { const yy = y + 6 + Math.pow(r(), 1.6) * (990 - y), k = (yy - y) / 300; box(c, sx - 90 + (r() - .5) * (140 + k * 500), yy, 20 + r() * 70 * (1 + k), 1.5 + k * 4, alpha(S[3], .14 + r() * .4)); } };
  if (id === 0) {
    ridge(600, 40, T('#6d84a8', .6), 1); path(c, 'M60 660C260 600 360 420 446 322L470 330 500 318 528 330 556 322C640 420 740 600 940 660Z', lin(c, 200, 300, 800, 660, T('#8a9cc4', .2), T('#54658f', .15), T('#2f3d63', .1)));
    path(c, 'M446 322L470 330 500 318 528 330 556 322C586 362 610 396 634 430L604 420 590 456 560 416 540 470 512 420 486 462 462 412 430 448 410 412 372 426C400 390 424 352 446 322Z', T('#ffffff', .1)); path(c, 'M528 330L556 322C586 362 610 396 634 430L604 420 590 456 560 416Z', T('#b8c4e2', .1));
    ridge(690, 26, T('#33506a', .2), 3); water(690, T('#7f8fb5', .4), T('#22345e', .05));
    for (const [x, y, z] of [[-30, 720, 1.2], [1030, 700, 1.1]]) for (let i = 0; i < 70; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 190 * z; disc(c, x + Math.cos(a) * d, y - 300 + Math.sin(a) * d * .8, 8 + r() * 14, alpha(mix('#f7a8bd', '#ffe3ea', r()), n ? .5 : .9)); }
    poly(c, [[330, 860], [350, 640], [366, 640], [356, 860]], T('#b8392e', .05)); poly(c, [[660, 860], [634, 640], [618, 640], [628, 860]], T('#b8392e', .05)); path(c, 'M300 640Q500 664 700 640L690 612Q500 636 310 612Z', T('#c9402f', .05)); box(c, 336, 690, 330, 16, T('#a6332a', .05)); 
  } else if (id === 1) {
    ridge(640, 26, T('#7d8f86', .6), 2); const m = T('#fbf4ea', .12), d = T('#c9b6ae', .12), k = T('#6f5a66', .1);
    box(c, 150, 640, 700, 46, lin(c, 150, 0, 850, 0, m, d));
    for (const x of [185, 300, 700, 815]) { const z = x < 200 || x > 800 ? 1 : .82; poly(c, [[x - 13 * z, 640], [x - 9 * z, 640 - 300 * z], [x + 9 * z, 640 - 300 * z], [x + 13 * z, 640]], lin(c, x - 13, 0, x + 13, 0, m, d)); for (const q of [90, 190, 290]) box(c, x - 16 * z, 640 - q * z, 32 * z, 7, d); path(c, `M${x - 13 * z} ${636 - 300 * z}q${13 * z} ${-46 * z} ${26 * z} 0Z`, m); }
    poly(c, [[330, 640], [330, 480], [360, 455], [640, 455], [670, 480], [670, 640]], lin(c, 330, 0, 670, 0, m, m, d));
    for (const x of [392, 608]) { box(c, x - 26, 420, 52, 36, d); path(c, `M${x - 32} 424C${x - 42} 384 ${x - 8} 372 ${x} 346C${x + 8} 372 ${x + 42} 384 ${x + 32} 424Z`, lin(c, x - 34, 0, x + 34, 0, m, d)); }
    box(c, 436, 392, 128, 64, lin(c, 436, 0, 564, 0, m, d)); path(c, 'M430 398C396 326 470 292 500 226C530 292 604 326 570 398Z', lin(c, 420, 0, 580, 0, '#ffffff', m, d)); path(c, 'M500 230V196', null, T('#d9a441', 0), 5);
    path(c, 'M436 640V500Q500 430 564 500V640Z', d); path(c, 'M456 640V520Q500 466 544 520V640Z', k); for (const x of [350, 388, 582, 620]) for (const y of [490, 566]) path(c, `M${x} ${y + 52}V${y + 16}Q${x + 14} ${y - 6} ${x + 28} ${y + 16}V${y + 52}Z`, k);
    for (let i = 0; i < 12; i++) { const f = i % 2 ? 1 : -1, z = 1 + (i >> 1) * .5, x = 500 + f * (110 + (i >> 1) * 74); path(c, `M${x} ${700 + (i >> 1) * 40}c${-16 * z} ${-30 * z} ${-12 * z} ${-80 * z} 0 ${-104 * z}c${12 * z} ${24 * z} ${16 * z} ${74 * z} 0 ${104 * z}Z`, T('#1f4a3c', .1)); }
    box(c, 0, 686, 1000, 314, lin(c, 0, 686, 0, 1000, T('#5f7a4d', .25), T('#274430', .05))); poly(c, [[462, 690], [538, 690], [690, 1000], [310, 1000]], lin(c, 0, 690, 0, 1000, S[2], T('#3f6b86', .1))); path(c, 'M470 700Q500 860 530 700L512 720Q500 880 488 720Z', alpha('#ffffff', .4));
  } else if (id === 2) {
    ridge(640, 18, T('#c99a6a', .6), 1.4); const py = (x, y, b, hh) => { poly(c, [[x - b, y], [x, y - hh], [x + b * .28, y]], T('#e9bd7c', .15)); poly(c, [[x + b * .28, y], [x, y - hh], [x + b, y]], T('#8a5c42', .1)); for (let i = 1; i < 16; i++) { const t = i / 16; path(c, `M${x - b * t} ${y - hh * (1 - t)}L${x + b * .28 * t} ${y - hh * (1 - t)}L${x + b * t} ${y - hh * (1 - t)}`, null, 'rgba(60,30,20,.14)', 2); } };
    py(770, 660, 190, 230); py(480, 690, 300, 370); py(180, 700, 130, 150);
    for (let i = 0; i < 3; i++) path(c, `M0 ${700 + i * 90}Q${260 + i * 120} ${640 + i * 90} 560 ${716 + i * 80}T1000 ${690 + i * 90}V1000H0Z`, lin(c, 0, 690, 1000, 990, T(['#e8b878', '#d99c5c', '#b9743f'][i], .1), T(['#c98d55', '#a8683c', '#7a4329'][i], .05)));
    for (let i = 0; i < 4; i++) at(c, 330 + i * 92, 792 + i * 9, .72, 0, () => { path(c, 'M-42 0V-34C-44-54-24-50-18-64C-10-78 4-78 10-62C18-50 30-50 34-62L42-84L62-86L64-78L50-70C48-40 40-34 34-30V0H28V-26H-24V0H-30V-24H-34V0Z', T('#3a2119', 0)); path(c, 'M-14-66C-12-92 6-92 8-64Z', T(['#b5412f', '#2f7f86', '#d9a441', '#7c4a86'][i], 0)); });
  } else if (id === 3) {
    ridge(560, 34, T('#6e86a8', .55), 1.7); water(560, T('#4a93b5', .3), T('#0f4a78', .05));
    path(c, 'M1000 380L860 430 760 520 640 600 520 700 400 800 260 880 180 1000H1000Z', lin(c, 300, 500, 1000, 1000, T('#a8765a', .15), T('#4c3340', .05)));
    const hs = []; for (let y = 0; y < 7; y++) for (let x = 0; x < 5 + y; x++) hs.push([900 - y * 92 + x * 92 + r() * 24, 520 + y * 74 + r() * 18]);
    hs.forEach(([x, y], i) => { const a = 64 + r() * 30, b = 52 + r() * 24, m = T('#fffaf0', .08), d = T('#b7bcd6', .1); box(c, x, y - b, a, b + 30, lin(c, x, 0, x + a, 0, m, m, d)); if (r() < .4) { path(c, `M${x + 6} ${y - b}a${a / 2 - 6} ${a / 2 - 6} 0 0 1 ${a - 12} 0Z`, lin(c, x, 0, x + a, 0, T('#3f8fd0', 0), T('#1b4d96', 0))); box(c, x + a / 2 - 2, y - b - a / 2 - 10, 4, 18, m); } path(c, `M${x + 12} ${y}v-22q9-12 18 0v22Z`, n || r() < .3 ? L : T('#2b62a5', 0)); box(c, x + a - 26, y - 30, 12, 14, n ? L : T('#2b62a5', 0)); });
    for (let i = 0; i < 40; i++) disc(c, 330 + r() * 150 - 30, 900 + r() * 100, 12 + r() * 12, mix('#d62a78', '#ff86b6', r()));
    path(c, 'M150 690l70 0-12 16h-46ZM182 686V610l44 70Z', '#fffdf5');
  } else if (id === 4) {
    ridge(610, 90, T('#7f93b8', .5), 2.3); path(c, 'M90 760L300 560 420 420 486 236Q510 190 540 226L566 300 640 470 760 600 920 760Z', T('#5b6b8e', .12)); path(c, 'M486 236Q510 190 540 226L516 330 548 440 520 560 560 760H90L300 560 420 420Z', T('#dfe8f5', .12)); path(c, 'M516 330L470 420 440 560 380 640 330 760H470L500 600 480 500Z', T('#8ea2c4', .15));
    path(c, 'M540 226L566 300 640 470 600 440 580 520 556 440 530 350Z', T('#9fb2d4', .1)); ridge(740, 40, T('#3a5a55', .15), 3);
    for (let i = 0; i < 46; i++) { const x = r() * 1000, z = .6 + r() * .9, y = 770 + r() * 70; for (let k = 0; k < 3; k++) poly(c, [[x - (16 + k * 7) * z, y - 44 * z + k * 24 * z], [x, y - 84 * z + k * 22 * z], [x + (16 + k * 7) * z, y - 44 * z + k * 24 * z]], T(k ? '#1c3b38' : '#2a5450', .05)); }
    box(c, 0, 828, 1000, 172, lin(c, 0, 828, 0, 1000, T('#6f8f55', .1), T('#2f4a34', 0))); at(c, 500, 900, 1.5, 0, () => { box(c, -50, -46, 100, 50, T('#6b4128', 0)); poly(c, [[-68, -42], [0, -94], [68, -42]], T('#3b2318', 0)); poly(c, [[-68, -46], [0, -98], [68, -46], [60, -52], [0, -106], [-60, -52]], '#f4f6fb'); for (const x of [-36, -8, 20]) box(c, x, -32, 16, 16, L); });
  } else if (id === 5) {
    for (let i = 0; i < 26; i++) { const x = i * 40, hh = 50 + r() * 44; box(c, x, 700 - hh, 42, hh + 30, T('#8d8597', .4)); }
    const e = T('#6b4a3a', .08), e2 = T('#a87a55', .12);
    path(c, 'M500 130L508 220 516 330C524 450 560 590 640 720H586C572 660 540 634 500 634S428 660 414 720H360C440 590 476 450 484 330L492 220Z', lin(c, 380, 0, 620, 0, e2, e2, e)); 
    c.save(); c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 30; i++) { const y = 250 + i * 16, wd = 8 + Math.pow(i / 30, 2) * 120; path(c, `M${500 - wd} ${y}L${500 + wd} ${y + 16}M${500 + wd} ${y}L${500 - wd} ${y + 16}`, null, 'rgba(40,20,20,.25)', 2); } c.restore();
    box(c, 470, 334, 60, 12, e); box(c, 440, 508, 120, 16, e); if (n) for (let i = 0; i < 60; i++) { const y = 200 + r() * 500, wd = 6 + Math.pow((y - 200) / 500, 2) * 110; disc(c, 500 + (r() - .5) * 2 * wd, y, 2.4, L); }
    for (let i = 0; i < 44; i++) { const f = i % 2 ? 1 : -1, x = 500 + f * (150 + r() * 380); disc(c, x, 742 - r() * 40, 24 + r() * 26, T(r() < .5 ? '#4e6b45' : '#36543c', .1)); }
    water(760, T('#8a86a0', .4), T('#2c3558', .05)); path(c, 'M0 760H1000V790H0Z', T('#b8a58d', .2)); path(c, 'M330 872H690L660 906H366Z', T('#f4ede0', .05)); box(c, 390, 846, 240, 28, T('#4d5f86', .05)); for (let i = 0; i < 9; i++) box(c, 402 + i * 25, 852, 15, 14, L);
  } else if (id === 6) {
    ridge(650, 20, T('#a86a5a', .6), 1.2); const bt = (x, wd, hh, f) => { poly(c, [[x - wd * 1.5, 720], [x - wd * .8, 720 - hh * .42], [x - wd * .62, 720 - hh * .42], [x - wd * .55, 720 - hh], [x + wd * .5, 720 - hh * .97], [x + wd * .6, 720 - hh * .42], [x + wd * .85, 720 - hh * .4], [x + wd * 1.6, 720]], lin(c, x - wd, 0, x + wd, 0, T('#d9683f', .12), T('#b1472f', .08), T('#6a2630', .05))); if (f) poly(c, [[x + f * wd * .72, 720 - hh * .4], [x + f * wd * .7, 720 - hh * .86], [x + f * wd * .94, 720 - hh * .84], [x + f * wd * 1.02, 720 - hh * .3]], T(f < 0 ? '#c9583a' : '#7a2c30', .08)); for (let i = 0; i < 9; i++) path(c, `M${x - wd * .5 + i * wd * .12} ${726 - hh}v${hh * .5}`, null, 'rgba(60,15,25,.2)', 3); };
    bt(210, 120, 260, 1); bt(790, 125, 280, -1); bt(500, 100, 330, 0);
    box(c, 0, 716, 1000, 284, lin(c, 0, 716, 0, 1000, T('#c8693f', .15), T('#5f2a2a', .03))); poly(c, [[494, 716], [506, 716], [620, 1000], [380, 1000]], T('#3d3340', .05)); for (let i = 0; i < 7; i++) { const t = i / 7; box(c, 499 - t * 4, 726 + t * t * 270, 2 + t * 8, 8 + t * 26, '#ffd76a'); }
    for (let i = 0; i < 40; i++) { const y = 740 + r() * 250; oval(c, r() < .5 ? r() * 400 : 600 + r() * 400, y, (y - 700) * .12, (y - 700) * .06, T('#6b6a3f', .05)); }
  } else {
    water(620, T('#6fa89c', .45), T('#0f4a4c', .05)); const kr = (x, y, a, b, t) => { path(c, `M${x - a} ${y}C${x - a * 1.02} ${y - b * .5} ${x - a * .7} ${y - b * .96} ${x - a * .2} ${y - b}S${x + a * .8} ${y - b * .7} ${x + a} ${y}Z`, lin(c, x - a, 0, x + a, 0, T('#7f9c78', t), T('#476a58', t), T('#2a4342', t))); for (let i = 0; i < 6; i++) path(c, `M${x - a * .6 + i * a * .24} ${y}q${8 - i * 3} ${-b * .3} ${4} ${-b * (.4 + r() * .3)}`, null, alpha('#efe6cf', .22), 7); for (let i = 0; i < 24; i++) { const u = r() * 2 - 1; disc(c, x + u * a * .75, y - b * (1 - u * u * .7) + 10 + r() * 26, 8 + r() * 12, T(r() < .5 ? '#2f5a3c' : '#4b7a46', t)); } oval(c, x, y + 4, a * 1.05, 7, alpha('#0a2c30', .4)); };
    for (const k of [[120, 630, 90, 150, .6], [330, 625, 70, 110, .65], [860, 630, 110, 170, .55], [640, 628, 80, 130, .6], [250, 680, 120, 270, .3], [780, 690, 140, 330, .25], [-10, 760, 130, 380, .08]]) kr(...k);
    at(c, 500, 830, 1.5, 0, () => { path(c, 'M-90 0H90L70 26H-76Z', '#4a2a1c'); for (const [x, z] of [[-48, .8], [8, 1.12], [58, .72]]) { path(c, `M${x} -4V${-150 * z}C${x + 60 * z} ${-130 * z} ${x + 62 * z} ${-50 * z} ${x + 50 * z} -10Z`, lin(c, x, -120, x + 50, 0, '#e4703a', '#a83224')); for (let i = 1; i < 5; i++) path(c, `M${x} ${-150 * z + i * 28 * z}L${x + 56 * z} ${-116 * z + i * 24 * z}`, null, '#5a1a14', 2); } });
  }
  c.restore();
}
