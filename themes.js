// Seven original worlds. Each one draws its own card faces, card back, backdrop and table top.
import * as A from './art.js';
import { KIND } from './engine.js';
const { W, H, TAU, rng, mix, dark, light, alpha, lin, rad, box, rr, disc, oval, poly, path, at, glow, text, grain, vignette, clip, icon, person, land, PLACES } = A;

export const GLYPH = {
  moth: 'M50 30C40 6 14 4 4 14C2 38 16 50 34 50C20 58 18 78 32 88C42 82 48 70 50 58C52 70 58 82 68 88C82 78 80 58 66 50C84 50 98 38 96 14C86 4 60 6 50 30Z M46 28L38 8M54 28L62 8',
  root: 'M46 34C28 40 26 58 36 68C32 80 24 86 14 92C30 92 42 86 48 76C50 86 56 94 66 98C62 88 60 80 62 70C74 64 78 44 56 34C58 20 70 14 84 14C80 2 62 4 52 18C46 4 30 0 18 8C34 10 44 20 46 34Z',
  vial: 'M38 4h24v8h-5v24C74 42 86 54 86 70A28 28 0 0 1 58 97H42A28 28 0 0 1 14 70C14 54 26 42 43 36V12H38Z M26 66C36 58 62 76 74 64C76 78 68 88 56 88H44C32 88 24 80 26 66Z',
  cap: 'M4 52C4 22 26 6 50 6S96 22 96 52C82 60 68 56 62 56C62 74 66 86 72 94H28C34 86 38 74 38 56C32 56 18 60 4 52Z M30 26a7 7 0 1 0 .1 0Z M62 20a9 9 0 1 0 .1 0Z',
  cube: 'M50 4L92 26V74L50 97L8 74V26Z M50 14L22 28L50 43L78 28Z',
  arch: 'M6 94V44A44 38 0 0 1 94 44V94H68V52A18 18 0 0 0 32 52V94Z',
  drum: 'M10 22C10 0 90 0 90 22V78C90 100 10 100 10 78Z M20 22C20 32 80 32 80 22S20 12 20 22Z',
  roof: 'M50 8L98 84H2Z M50 34L30 70H70Z',
  cursor: 'M18 4L84 56L56 60L74 92L60 98L44 66L22 86Z',
  spin: 'M50 4a8 8 0 1 0 .1 0Z M80 16a8 8 0 1 0 .1 0Z M92 44a7 7 0 1 0 .1 0Z M80 72a7 7 0 1 0 .1 0Z M50 84a6 6 0 1 0 .1 0Z M20 73a5 5 0 1 0 .1 0Z M8 45a4 4 0 1 0 .1 0Z M20 18a4 4 0 1 0 .1 0Z',
  toast: 'M20 94C12 94 12 90 12 84V44C2 40 0 6 32 6H68C100 6 98 40 88 44V84C88 90 88 94 80 94Z M24 82H76V38C88 32 84 18 66 18H34C16 18 12 32 24 38Z',
  sock: 'M34 4H72V50C72 58 78 62 88 70C98 80 90 96 74 96C62 96 34 74 34 58Z M34 16H72V24H34Z',
  estate: 'M4 96V50L20 34V14H30V26L50 6L74 30V22H82V38L96 50V96Z M18 58h12v14H18Z M44 44h12v16H44Z M70 58h12v14H70Z M42 74h16v22H42Z',
  crow: 'M2 34L22 26C30 14 48 14 54 28C70 36 86 52 98 80L78 74L70 84L58 76C50 80 46 80 42 78V96H36V76C22 68 18 52 20 38Z M32 26a4 4 0 1 0 .1 0Z',
  glass: 'M20 8H80L76 58C74 72 64 78 54 80V90H72V97H28V90H46V80C36 78 26 72 24 58Z M29 34C44 26 56 42 71 34L69 54C66 66 58 70 50 70S34 66 31 54Z',
  letter: 'M4 18H96V84H4Z M12 26L50 56L88 26Z M50 44a14 14 0 1 1 -.1 0Z',
  star: 'M50 2L62 36L98 38L70 60L80 96L50 75L20 96L30 60L2 38L38 36Z',
  reel: 'M50 4a46 46 0 1 0 .1 0Z M50 16a11 11 0 1 0 .1 0Z M50 62a11 11 0 1 0 .1 0Z M27 39a11 11 0 1 0 .1 0Z M73 39a11 11 0 1 0 .1 0Z M50 45a5 5 0 1 0 .1 0Z',
  beam: 'M34 62L4 6H60L52 56Z M30 64L56 54L68 80L42 92Z M20 92H84V98H20Z',
  mask: 'M8 14C34 24 66 24 92 14C98 56 78 90 50 96C22 90 2 56 8 14Z M22 40C28 32 38 34 42 44C34 48 26 46 22 40Z M78 40C72 32 62 34 58 44C66 48 74 46 78 40Z M28 60C40 70 60 70 72 60C66 82 34 82 28 60Z',
  peak: 'M2 90L38 14L58 50L68 34L98 90Z M38 30L28 52L38 46L48 54Z',
  stone: 'M8 96V50C8 34 22 30 30 30C28 20 44 14 50 4C56 14 72 20 70 30C78 30 92 34 92 50V96H64V66A14 14 0 0 0 36 66V96Z',
  dune: 'M2 88C28 78 36 44 60 40C74 48 82 78 98 88Z M22 14a12 12 0 1 0 .1 0Z',
  tide: 'M2 82C10 30 46 4 72 16C92 26 90 52 72 54C80 42 70 32 58 36C38 42 44 74 98 78V92H2Z',
  bird: 'M30 96H70V90H54V74C78 74 90 62 90 48C74 58 58 40 44 44C32 48 34 30 44 28C54 26 58 14 48 6C36 -2 20 6 18 18L6 26L20 28C14 48 22 72 48 74V90H30Z',
  coupe: 'M6 12H94C92 40 74 52 54 54V86H72V94H28V86H46V54C26 52 8 40 6 12Z M20 22C26 36 36 42 50 42S74 36 80 22Z M72 2a8 8 0 1 0 .1 0Z',
  palm: 'M46 96C48 74 48 56 46 38C32 32 20 38 10 54C6 34 20 22 36 26C28 14 16 14 6 18C16 2 38 2 48 20C56 4 78 0 92 14C80 14 68 18 62 26C80 22 94 32 94 54C82 38 70 34 56 38C60 58 60 78 58 96Z',
  shades: 'M2 28H44Q50 34 56 28H98V44C98 66 84 76 72 74C58 72 54 58 54 44Q50 40 46 44C46 58 42 72 28 74C16 76 2 66 2 44Z'
};
export const glyph = (c, g, x, y, s, f, st, lw) => at(c, x - s / 2, y - s / 2, s / 100, 0, () => path(c, GLYPH[g], f, st, lw));
const label = k => k.k === 'num' ? String(k.v) : null;
const tag = k => KIND[k.k][0] + (['toll', 'storm'].includes(k.k) && k.v > 1 || k.k === 'toll' ? ' ' + k.v : '');

// Corner index: number and suit, or the power symbol. It stays visible when cards overlap in the hand.
function index(c, t, k, x, y, f, { size = 70, g = 34, col2 = f, st, lw } = {}) {
  size *= 1.22; let gy = y + size * .78 + 46;
  if (k.k === 'num') { text(c, k.v, x, y + size * .78, size, t.font, f, { st, lw, max: 62 }); if (k.v === 6 || k.v === 9) box(c, x - 16, y + size * .78 + 8, 32, 5, f); }
  else if (k.k === 'toll') { icon(c, 'toll', x, y + 20, 42, f); text(c, k.v, x, y + 92, 60, t.font, f, { st, lw, max: 60 }); gy = y + 128; }
  else { icon(c, k.k, x, y + 32, 60, f); gy = y + 104; }
  if (k.s >= 0) glyph(c, t.suits[k.s].g, x, gy, g + 16, col2);
  else t.suits.forEach((s, i) => glyph(c, s.g, x - 13 + (i % 2) * 26, gy + (i >> 1) * 28 + (k.k === 'toll' ? 8 : 0), 23, col2));
  if (k.b) { disc(c, W - 44, 48, 30, '#1a1430', '#ffe45e', 4); icon(c, 'bolt', W - 44, 48, 38, '#ffe45e'); }
}

// ---------------------------------------------------------------- 1. Moth & Tallow
const moth = {
  id: 'moth', name: 'Moth & Tallow', mood: 'Hedge magic by candlelight', font: 'Almendra', ui: { bg: '#0f1d1a', panel: '#1b2f29', ink: '#f3e6c4', acc: '#e8a03c', on: '#1a1208' },
  suits: [{ n: 'Moths', c: '#bd7418', g: 'moth' }, { n: 'Roots', c: '#7d3563', g: 'root' }, { n: 'Vials', c: '#14786d', g: 'vial' }, { n: 'Caps', c: '#b23f27', g: 'cap' }],
  bots: ['Old Nettie', 'Fenwick', 'Mother Ash'],
  cap: [['Dust Thief', 'Two Ghosts', 'Grey Widow', 'Lamp Drunk', 'Ink Wing', 'The Hush', 'Barn Oracle', 'Tallow Queen', 'Nine Lanterns'], ['Shy Turnip', 'Knucklebone', 'Weepwort', 'Bog Uncle', 'Sleeping Judge', 'Hangnail', 'Bitter Aunt', 'The Listener', 'King Under Peat'], ['Rainwater', 'Second Thoughts', 'Bottled Dusk', 'Cough of Bees', 'Liquid Tuesday', 'Slow Fire', 'Borrowed Time', 'Loud Water', 'Last Resort'], ['Lone Button', 'Twin Liars', 'Damp Choir', 'Crooked Table', 'Pixie Tax', 'Red Regret', 'Wet Parliament', 'Moonbread', 'The Whole Ring']],
  face(c, k) {
    const r = rng('moth' + JSON.stringify(k)), S = this.suits[k.s], ink = '#2d1c12', col = S ? S.c : '#8a6420', x = 216, y = 262;
    box(c, 0, 0, W, H, lin(c, 0, 0, W, H, '#f2e3bb', '#e6cf98', '#cfae72')); for (let i = 0; i < 26; i++) oval(c, r() * W, r() * H, 8 + r() * 46, 6 + r() * 30, `rgba(110,64,20,${r() * .06})`, r() * 3);
    vignette(c, W, H, .3); rr(c, 10, 10, W - 20, H - 20, 12, null, '#8c6427', 3); rr(c, 17, 17, W - 34, H - 34, 8, null, 'rgba(140,100,39,.5)', 1.2);
    // halo of hand-inked rays
    for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, q = 128 + (i % 2) * 14 + r() * 5; path(c, `M${x + Math.cos(a) * 116} ${y + Math.sin(a) * 116}L${x + Math.cos(a) * q} ${y + Math.sin(a) * q}`, null, alpha(col, .6), i % 2 ? 1.6 : 3); }
    disc(c, x, y, 112, rad(c, x, y, 112, '#fff3cf', alpha(mix(col, '#f2e3bb', .55), .9)), ink, 2); disc(c, x, y, 105, null, alpha(ink, .5), 1);
    const n = k.v;
    if (k.k !== 'num') {
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .2; oval(c, x + Math.cos(a) * 88, y + Math.sin(a) * 88, 9 + r() * 9, 24, i % 2 ? col : dark(col, .1), a); }
      disc(c, x, y, 90, rad(c, x - 30, y - 34, 130, light(col, .35), col, dark(col, .5))); disc(c, x, y, 76, null, alpha('#ffffff', .25), 3);
      icon(c, k.k, x + 2, y + 4, 112, dark(col, .6)); icon(c, k.k, x, y, 112, lin(c, 0, 0, 100, 100, '#fff1c4', '#e2b558'));
      if (k.k === 'toll' ) text(c, k.v, x + 17, y + 26, 46, this.font, dark(col, .5));
    } else if (k.s === 0) {
      for (const f of [-1, 1]) at(c, x, y, [f, 1], 0, () => {
        const z = .78 + n * .03; c.scale(z, z);
        path(c, 'M4 8C30-4 70 14 78 44C86 76 58 98 40 90C22 82 8 50 4 22Z', lin(c, 0, 0, 70, 90, light(col, .25), dark(col, .3)), ink, 3);
        path(c, `M4-6C16-52 66-98 118-84C126-48 ${112 + n} -8 78 10C48 24 18 18 4 8Z`, lin(c, 0, 20, 110, -80, light(col, .5), col, dark(col, .45)), ink, 3);
        for (let i = 0; i < 7; i++) path(c, `M6 0Q${40 + i * 6} ${-30 + i * 6} ${112 - i * 5} ${-78 + i * 14}`, null, alpha(ink, .35), 1.3);
        path(c, 'M22-34Q70-60 108-60M26-14Q66-24 100-26', null, alpha('#fff3cf', .6), 3 + n * .4);
        for (let i = 0; i < n; i++) if (i % 2 === (f > 0 ? 0 : 1)) { const q = i >> 1, X = [82, 46, 52, 92, 30][q], Y = [-52, -30, 48, -20, 62][q]; disc(c, X, Y, 12, '#fff3cf', ink, 2); disc(c, X, Y, 7, dark(col, .5)); disc(c, X - 2, Y - 2, 2.4, '#fff'); }
      });
      path(c, `M${x} ${y - 24}C${x + 16} ${y - 10} ${x + 12} ${y + 40} ${x} ${y + 66}C${x - 12} ${y + 40} ${x - 16} ${y - 10} ${x} ${y - 24}Z`, lin(c, x - 12, 0, x + 12, 0, '#f3dfb0', '#8c5a2c'), ink, 3); for (let i = 0; i < 6; i++) path(c, `M${x - 9} ${y + i * 9}q9 5 18 0`, null, alpha(ink, .6), 1.6);
      path(c, `M${x - 4} ${y - 24}q-14-34-40-42M${x + 4} ${y - 24}q14-34 40-42`, null, ink, 3);
    } else if (k.s === 1) {
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * .3; at(c, x, y - 28, .8, a + Math.PI / 2, () => { path(c, 'M0 0C-20-34-16-78 0-92C16-78 20-34 0 0Z', lin(c, -14, 0, 14, 0, '#9fae5c', '#46602f'), ink, 2.4); path(c, 'M0-4V-80M0-26l-9-10M0-26l9-10M0-48l-9-10M0-48l9-10', null, alpha(ink, .5), 1.4); }); }
      path(c, `M${x} ${y - 36}C${x + 46} ${y - 38} ${x + 54} ${y + 12} ${x + 34} ${y + 34}C${x + 58} ${y + 56} ${x + 50} ${y + 86} ${x + 74} ${y + 84}C${x + 40} ${y + 108} ${x + 22} ${y + 76} ${x + 8} ${y + 58}C${x + 2} ${y + 80} ${x - 6} ${y + 98} ${x - 28} ${y + 102}C${x - 18} ${y + 80} ${x - 22} ${y + 68} ${x - 34} ${y + 58}C${x - 48} ${y + 70} ${x - 62} ${y + 66} ${x - 78} ${y + 50}C${x - 54} ${y + 50} ${x - 48} ${y + 38} ${x - 46} ${y + 20}C${x - 56} ${y - 12} ${x - 38} ${y - 38} ${x} ${y - 36}Z`, lin(c, x - 50, y, x + 50, y + 60, light(col, .5), col, dark(col, .35)), ink, 3);
      const sl = n % 3; for (const f of [-1, 1]) { path(c, `M${x + f * 18 - 8} ${y + 2}q8 ${sl === 0 ? 8 : -7} 16 0`, null, ink, 3.4); if (sl === 1) disc(c, x + f * 18, y + 3, 4, ink); } path(c, `M${x - 12} ${y + 24}q12 ${sl === 2 ? -8 : 10} 24 0`, null, ink, 3); for (let i = 0; i < 7; i++) path(c, `M${x - 36 + r() * 60} ${y - 22 + r() * 70}q8 3 14 0`, null, alpha(ink, .35), 1.4);
    } else if (k.s === 2) {
      const lv = y + 74 - n * 10; const fl = `M${x - 17} ${y - 88}V${y - 34}C${x - 78} ${y - 12} ${x - 86} ${y + 84} ${x - 34} ${y + 88}H${x + 34}C${x + 86} ${y + 84} ${x + 78} ${y - 12} ${x + 17} ${y - 34}V${y - 88}Z`;
      path(c, fl, 'rgba(255,255,255,.45)'); clip(c, () => { c.moveTo(0, 0); c.ellipse(x, y + 32, 66, 58, 0, 0, TAU); }, () => { box(c, x - 90, lv, 180, 200, lin(c, 0, lv, 0, y + 90, light(col, .45), col, dark(col, .4))); oval(c, x, lv, 70, 7, light(col, .6)); for (let i = 0; i < n; i++) { const X = x - 40 + r() * 80, Y = lv + 10 + r() * (y + 80 - lv - 10); disc(c, X, Y, 4 + r() * 6, alpha('#ffffff', .35), '#ffffffaa', 1.5); } });
      path(c, fl, null, ink, 3.5); path(c, `M${x - 52} ${y + 10}C${x - 60} ${y + 34} ${x - 54} ${y + 56} ${x - 42} ${y + 68}`, null, '#ffffffcc', 6); rr(c, x - 24, y - 104, 48, 24, 6, lin(c, x - 24, 0, x + 24, 0, '#c99a5c', '#7a4c22'), ink, 3); path(c, `M${x - 20} ${y - 66}Q${x} ${y - 58} ${x + 20} ${y - 66}M${x + 16} ${y - 64}q20 6 22 26`, null, '#8a5a2a', 4); for (let i = 0; i < 3; i++) path(c, `M${x - 16 + i * 14} ${y - 112}q-8-10 0-18t0-16`, null, alpha(col, .5), 3);
    } else {
      path(c, `M${x - 96} ${y + 80}Q${x} ${y + 52} ${x + 96} ${y + 80}Q${x} ${y + 116} ${x - 96} ${y + 80}Z`, '#6c7a3a', ink, 2.4); const L = []; for (let i = 0; i < n; i++) L.push([(i - (n - 1) / 2) * (n > 5 ? 22 : 34) + r() * 6, 40 + r() * 60 + (i % 2 ? 0 : 34), .5 + r() * .22 + (n < 4 ? .35 : 0)]); L.sort((a, b) => b[1] - a[1]);
      for (const [dx, hh, z] of L) { const X = x + dx, Y = y + 84; path(c, `M${X - 9 * z} ${Y}Q${X - 3} ${Y - hh / 2} ${X - 6 * z} ${Y - hh}H${X + 6 * z}Q${X + 5} ${Y - hh / 2} ${X + 10 * z} ${Y}Z`, lin(c, X - 9, 0, X + 9, 0, '#fff5d6', '#c9ab78'), ink, 2.4); at(c, X, Y - hh, z, (r() - .5) * .3, () => { path(c, 'M-52 6C-54-38-24-60 0-60S54-38 52 6C30 18-30 18-52 6Z', lin(c, -40, -50, 40, 10, light(col, .35), col, dark(col, .4)), ink, 3.4); for (const [a, b, q] of [[-26, -22, 9], [4, -40, 8], [26, -14, 10], [-4, -8, 6]]) oval(c, a, b, q, q * .8, '#fff3d6'); }); }
    }
    // swallowtail ribbon carries the index
    const rb = S ? lin(c, 24, 0, 84, 0, light(col, .12), col, dark(col, .3)) : lin(c, 0, 10, 0, 300, ...this.suits.map(s => s.c));
    path(c, 'M30 8H86V250L58 226L30 250Z', 'rgba(50,25,8,.35)'); path(c, 'M26 6H82V244L54 220L26 244Z', rb, dark(col, .5), 2); path(c, 'M32 6V228M76 6V228', null, 'rgba(255,240,200,.45)', 1.5);
    index(c, this, k, 54, 22, '#fff1cc', { size: 72 });
    path(c, `M70 436Q90 424 110 436H322Q342 424 344 446Q342 470 322 462H110Q90 474 70 462Z`, '#f7ebc8', '#8c6427', 2); text(c, k.k === 'num' ? this.cap[k.s][n - 1] : tag(k), 214, 457, 25, this.font, ink, { max: 200 });
    text(c, k.k === 'num' ? this.suits[k.s].n.toLowerCase() : KIND[k.k][1], 214, 492, 16, this.font, alpha(ink, .75), { max: 220 });
  },
  back(c) {
    box(c, 0, 0, W, H, rad(c, W / 2, H / 2, 330, '#2c5a4c', '#0f2a24')); rr(c, 14, 14, W - 28, H - 28, 14, null, '#d2a24c', 4); rr(c, 24, 24, W - 48, H - 48, 9, null, '#d2a24c88', 1.5);
    for (let i = 0; i < 3; i++) for (const f of [1, -1]) at(c, 180, 270 + f * (118 + i * 48), (1 - i * .24) * f, 0, () => glyph(c, 'moth', 0, 0, 92, '#d2a24c'));
    for (let i = 0; i < 32; i++) at(c, 180, 270, 1, i / 32 * TAU, () => path(c, 'M0-62V-78', null, '#d2a24c', i % 2 ? 1.5 : 4)); disc(c, 180, 270, 54, '#0c211c', '#d2a24c', 3); candle(c, 180, 280, 1, '#d2a24c');
  },
  scene(c, w, h) {
    const r = rng('shop'); box(c, 0, 0, w, h, lin(c, 0, 0, 0, h, '#13241f', '#241a12'));
    for (let i = 0; i < 24; i++) box(c, i * w / 24, 0, 2, h, 'rgba(0,0,0,.4)');
    at(c, w / 2, h * .44, 1, 0, () => { path(c, 'M-130 190V-90Q0-250 130-90V190Z', '#0b1210'); clip(c, () => { c.moveTo(-116, 180); c.lineTo(-116, -84); c.quadraticCurveTo(0, -226, 116, -84); c.lineTo(116, 180); }, () => { box(c, -130, -240, 260, 440, lin(c, 0, -200, 0, 190, '#16304a', '#3f6a78', '#8fb0a0')); disc(c, 34, -70, 90, rad(c, 34, -70, 90, '#fff6d8aa', '#fff6d800')); disc(c, 34, -70, 30, '#fff6d8'); for (let i = 0; i < 12; i++) poly(c, [[-140 + i * 26, 200], [-118 + i * 26, 60 + r() * 70], [-96 + i * 26, 200]], '#10241f'); }); path(c, 'M0-170V186M-122-20H122M-122 80H122', null, '#1c140d', 9); path(c, 'M-124 186V-88Q0-238 124-88V186', null, '#3a2716', 14); });
    for (const y of [150, 300, 450]) for (const f of [0, 1]) { const x0 = f ? w / 2 + 170 : 20, x1 = f ? w - 20 : w / 2 - 170; box(c, x0, y, x1 - x0, 14, lin(c, 0, y, 0, y + 14, '#6b4526', '#2b1a0d')); box(c, x0, y + 14, x1 - x0, 20, 'rgba(0,0,0,.35)');
      for (let x = x0 + 24; x < x1 - 20; x += 34 + r() * 22) { const q = r(), hh = 30 + r() * 56, col = ['#bd7418', '#7d3563', '#14786d', '#b23f27', '#8a9a5a'][r() * 5 | 0]; if (q < .5) { rr(c, x - 12, y - hh, 24, hh, 6, lin(c, x - 12, 0, x + 12, 0, light(col, .3), col, dark(col, .6))); box(c, x - 5, y - hh - 12, 10, 14, '#8a6a42'); box(c, x - 8, y - hh + 8, 3, hh - 16, 'rgba(255,255,255,.4)'); } else if (q < .75) { box(c, x - 9, y - hh, 18, hh, lin(c, x - 9, 0, x + 9, 0, '#fff2cf', '#c9a56c')); disc(c, x, y - hh - 14, 50, rad(c, x, y - hh - 14, 50, '#ffc56a99', '#ff9a3a00')); path(c, `M${x} ${y - hh - 30}q10 14 0 28q-10-14 0-28Z`, '#fff1b8'); } else for (let i = 0; i < 3; i++) box(c, x - 12 + i * 9, y - hh * .8 + i * 5, 8, hh * .8 - i * 5, dark(col, .3 + i * .1)); } }
    for (let i = 0; i < 9; i++) { const x = 40 + i * w / 9 + r() * 40; path(c, `M${x} 0V${30 + r() * 30}`, null, '#7a5a30', 2); for (let j = 0; j < 7; j++) oval(c, x + (r() - .5) * 26, 40 + j * 9, 10, 4, mix('#6d7a3a', '#8a4a5e', r()), r() * 3); }
  },
  table: { kind: 'wood', a: '#5a3820', b: '#2a170b', rim: '#8a6428' }, light: { key: '#ffd9a0', acc: '#ff8a2a', sky: '#24483e' }, fx: 'embers', move: 'float', scale: [0, 3, 5, 7, 10], wave: 'triangle', props: 'candles'
};
function candle(c, x, y, z, col) { at(c, x, y, z, 0, () => { path(c, 'M-13-2C-8-8 8-8 13-2V38H-13Z', col); path(c, 'M0-42C16-22 12-10 0-8C-12-10-14-22 0-42Z', '#ffe3a0'); path(c, 'M-24 38H24', null, col, 6); }); }

// ---------------------------------------------------------------- 2. Clodworks
const WOOD = ['#f0d3a0', '#d9ad6d', '#a87a42'];
function isoBlock(c, t, x, y, s, col) { // painted wooden block, lit from the left
  const a = s * .866, b = s * .5, L = light(col, .28), M = col, D = dark(col, .32), e = alpha('#ffffff', .4);
  if (t === 2) { path(c, `M${x - a} ${y - s - b * 0}V${y}A${a} ${b} 0 0 0 ${x + a} ${y}V${y - s}Z`, lin(c, x - a, 0, x + a, 0, L, M, D)); oval(c, x, y - s, a, b, light(col, .45)); oval(c, x, y - s, a * .55, b * .55, M); return; }
  if (t === 3) { poly(c, [[x - a, y - b], [x, y], [x - a * .5 + a * .0, y - s * 1.25]], L); poly(c, [[x, y], [x + a, y - b], [x + a * .5, y - s * 1.75], [x - a * .5, y - s * 1.25]], lin(c, x, y, x + a, y - s, M, D)); path(c, `M${x - a * .5} ${y - s * 1.25}L${x} ${y}`, null, e, 2); return; }
  poly(c, [[x - a, y - b], [x, y], [x, y - s], [x - a, y - s - b]], lin(c, x - a, 0, x, 0, L, M)); poly(c, [[x, y], [x + a, y - b], [x + a, y - s - b], [x, y - s]], lin(c, x, 0, x + a, 0, M, D)); poly(c, [[x, y - s], [x + a, y - s - b], [x, y - s - 2 * b], [x - a, y - s - b]], light(col, .48));
  if (t === 1) { path(c, `M${x + a * .22} ${y - b * .22}V${y - s * .5}Q${x + a * .5} ${y - s * 1.0} ${x + a * .78} ${y - s * .78}V${y - b * .78}Z`, dark(col, .62)); path(c, `M${x - a * .78} ${y - b * .78}V${y - s * .78}Q${x - a * .5} ${y - s * 1.0} ${x - a * .22} ${y - s * .5}V${y - b * .22}Z`, dark(col, .45)); }
  else { disc(c, x - a * .5, y - s * .5 - b * .5, s * .14, D); disc(c, x + a * .5, y - s * .5 - b * .5, s * .14, dark(col, .55)); }
  path(c, `M${x} ${y}V${y - s}M${x - a} ${y - s - b}L${x} ${y - s}L${x + a} ${y - s - b}`, null, e, 1.6);
}
const clod = {
  id: 'clod', name: 'Clodworks', mood: 'Toy blocks, tall plans', font: 'Bungee', ui: { bg: '#24444a', panel: '#33626a', ink: '#fff4dc', acc: '#ff9a4a', on: '#2a1405' },
  suits: [{ n: 'Cubes', c: '#e06a2c', g: 'cube' }, { n: 'Arches', c: '#1f968c', g: 'arch' }, { n: 'Drums', c: '#8450b0', g: 'drum' }, { n: 'Roofs', c: '#cf3b69', g: 'roof' }],
  bots: ['Foreman Pip', 'Dottie Plumb', 'Big Trowel'],
  cap: ['Doorstop', 'Shed, sort of', 'Bus shelter', 'Leaning on purpose', 'Tower permit', 'Too many stairs', 'Cathedral, budget', 'Crane needed', 'Do not breathe'],
  face(c, k) {
    const r = rng('clod' + JSON.stringify(k)), S = this.suits[k.s], col = S ? S.c : '#46636a', bp = S ? mix(col, '#fff6e2', .8) : '#e9efe8';
    box(c, 0, 0, W, H, lin(c, 0, 0, 0, H, '#d9b27a', '#c39458')); for (let i = 0; i < 60; i++) box(c, 0, i * 9, W, 1.5, 'rgba(90,50,15,.08)');
    rr(c, 14, 14, W - 28, H - 28, 22, 'rgba(70,35,8,.35)'); rr(c, 17, 18, W - 34, H - 36, 20, bp); // die-cut window into a building site
    clip(c, () => c.roundRect(17, 18, W - 34, H - 36, 20), () => {
      box(c, 0, 0, W, H, lin(c, 0, 0, 0, H, S ? mix(col, '#fffaf0', .62) : '#bfe0dd', '#fff4dc')); c.strokeStyle = alpha(col, .16); c.lineWidth = 1; for (let i = 0; i < 40; i++) { c.beginPath(); c.moveTo(i * 24, 0); c.lineTo(i * 24, H); c.moveTo(0, i * 24); c.lineTo(W, i * 24); c.stroke(); }
      for (let i = 0; i < 4; i++) at(c, 120 + i * 80, 150 + r() * 90, .6 + r() * .4, 0, () => { for (const [a, b, q] of [[-28, 0, 20], [0, -10, 28], [30, 0, 20]]) disc(c, a, b, q, '#ffffffbb'); });
      poly(c, [[-20, 452], [215, 366], [440, 452], [215, 560]], lin(c, 0, 380, 0, 520, '#e6c088', '#b98a50')); poly(c, [[-20, 452], [215, 560], [215, 600], [-20, 600]], '#8f6533'); poly(c, [[440, 452], [215, 560], [215, 600], [440, 600]], '#744f26');
    });
    const cx = 222;
    if (k.k === 'num') {
      const n = k.v, s = n < 4 ? 62 : n < 7 ? 50 : 43, a = s * .866, b = s * .5, slots = { 1: [[0, 0, 0]], 2: [[0, 0, 0], [0, 0, 1]], 3: [[-1, 0, 0], [1, 0, 0], [0, 1, 0]], 4: [[0, -1, 0], [-1, 0, 0], [1, 0, 0], [0, 1, 0]], 5: [[0, -1, 0], [-1, 0, 0], [1, 0, 0], [0, 1, 0], [0, -1, 1]], 6: [[0, -1, 0], [-1, 0, 0], [1, 0, 0], [0, 1, 0], [0, -1, 1], [-1, 0, 1]], 7: [[0, -1, 0], [-1, 0, 0], [1, 0, 0], [0, 1, 0], [0, -1, 1], [-1, 0, 1], [0, -1, 2]], 8: [[0, -1, 0], [-1, 0, 0], [1, 0, 0], [0, 1, 0], [0, -1, 1], [-1, 0, 1], [1, 0, 1], [0, -1, 2]], 9: [[0, -1, 0], [-1, 0, 0], [1, 0, 0], [0, 1, 0], [0, -1, 1], [-1, 0, 1], [1, 0, 1], [0, 1, 1], [0, 0, 2]] }[n];
      oval(c, cx + 20, 440, a * 2.3, b * 1.9, 'rgba(70,40,10,.28)');
      slots.forEach(([gx, gy, gz], i) => { const topmost = !slots.some(q => q[0] === gx && q[1] === gy && q[2] === gz + 1), t = k.s === 3 ? (topmost && (gz || n < 3) || n === 1 ? 3 : 0) : k.s, z = gz * s * 1.0; isoBlock(c, t, cx + gx * a, 442 + gy * b - z, s, mix(col, ['#ffffff', '#f2b45c', '#000000', '#ffffff'][i % 4], [0, .22, .1, .16][i % 4])); });
      if (n > 7) { path(c, 'M150 90H344M330 90V60L300 90M318 90V150', null, '#5a4a3a', 6); path(c, 'M222 90V190', null, '#5a4a3a', 2.5); path(c, 'M214 190h16v10q-2 12-14 8', null, '#5a4a3a', 5); }
      else at(c, 306, 446 - (n > 4 ? 20 : 0), .75, 0, () => { oval(c, 0, 26, 24, 7, 'rgba(70,40,10,.3)'); rr(c, -16, -18, 32, 44, 12, lin(c, -16, 0, 16, 0, '#f0d3a0', '#b98850')); disc(c, 0, -30, 17, lin(c, -16, 0, 16, 0, '#ffe7bf', '#d0a066')); path(c, 'M-20-36Q0-66 20-36Z', '#ffc531', '#c98a10', 2); disc(c, -6, -28, 2.4, '#3a2412'); disc(c, 6, -28, 2.4, '#3a2412'); path(c, 'M-5-21q5 4 10 0', null, '#3a2412', 2); });
    } else {
      const cols = S ? [col] : this.suits.map(s => s.c); oval(c, 225, 418, 96, 26, 'rgba(70,40,10,.3)');
      for (let i = 16; i >= 0; i--) icon(c, k.k, 214 + i * 1.1, 300 + i * 1.1, 178, i ? dark(cols[0], .5 - i * .008) : lin(c, 0, 0, 100, 100, light(cols[0], .4), cols[1] || cols[0], cols[2] || cols[0], cols[3] || dark(cols[0], .15)), '#ffffff66', i ? 0.01 : 2);
      if (k.k === 'toll') text(c, k.v, 241, 340, 62, this.font, '#fff4dc', { st: dark(col, .5), lw: 7 });
    }
    // plank with screws carries the index
    rr(c, 25, 29, 66, 206, 8, 'rgba(60,30,8,.35)'); rr(c, 22, 25, 66, 206, 8, S ? lin(c, 22, 0, 88, 0, light(col, .15), col, dark(col, .18)) : lin(c, 0, 25, 0, 230, ...this.suits.map(s => s.c)), dark(col, .4), 2.5); for (let i = 0; i < 5; i++) path(c, `M${28 + i * 13} 30q${r() * 6 - 3} 90 0 196`, null, 'rgba(0,0,0,.1)', 2);
    index(c, this, k, 55, 34, '#fff8e6', { size: 58, st: dark(col, .45), lw: 5 });
    rr(c, 96, 466, 238, 40, 6, '#fff4dc', dark(col, .2), 3); text(c, k.k === 'num' ? this.cap[k.v - 1] : tag(k), 215, 493, 21, this.font, dark(col, .4), { max: 216 });
  },
  back(c) {
    box(c, 0, 0, W, H, '#d9b27a'); const cs = this.suits.map(s => s.c); clip(c, () => c.roundRect(16, 16, W - 32, H - 32, 20), () => { box(c, 0, 0, W, H, '#33626a'); for (let y = -1; y < 13; y++) for (let x = -1; x < 6; x++) isoBlock(c, (x + y * 2 + 9) % 3, x * 86 + (y % 2) * 43 + 10, y * 52 + 40, 34, mix(cs[(x * 3 + y + 8) % 4], '#33626a', .35)); }); rr(c, 100, 200, 160, 140, 18, '#fff4dc', '#7a4c1e', 6); candle(c, 180, 275, 1.2, '#cf3b69');
  },
  scene(c, w, h) {
    const r = rng('site'); box(c, 0, 0, w, h, lin(c, 0, 0, 0, h, '#4f9aa0', '#a9d6c8', '#ffe6b8')); for (let i = 0; i < 9; i++) at(c, r() * w, 40 + r() * 200, .8 + r(), 0, () => { for (const [a, b, q] of [[-40, 4, 24], [0, -10, 38], [44, 2, 28]]) disc(c, a, b, q, '#ffffffcc'); });
    for (let d = 0; d < 3; d++) for (let i = 0; i < 22; i++) { const s = 34 + d * 12, x = i * w / 21 + r() * 20, n = 1 + r() * (6 - d * 1.4 + Math.abs(i - 10) * .24) | 0, col = mix(this.suits[r() * 4 | 0].c, '#a9d6c8', .55 - d * .25); for (let j = 0; j <= n; j++) isoBlock(c, j === n ? 3 : [0, 0, 1, 2][r() * 4 | 0], x, 420 + d * 90 - j * s, s, mix(col, '#ffffff', (j % 2) * .12)); }
    for (const [x, f] of [[250, 1], [w - 260, -1]]) at(c, x, 0, [f, 1], 0, () => { box(c, -8, 90, 16, 460, '#e0a02c'); for (let i = 0; i < 18; i++) path(c, `M-8 ${100 + i * 25}L8 ${125 + i * 25}`, null, '#7a4c10', 3); path(c, 'M-90 100H300M0 60L240 100M0 60L-80 100', null, '#e0a02c', 9); box(c, -100, 100, 40, 44, '#7a6a5a'); path(c, 'M220 100V220', null, '#4a3a2a', 3); isoBlock(c, 0, 220, 280, 34, '#cf3b69'); });
  },
  table: { kind: 'plank', a: '#e8c48c', b: '#b98548', rim: '#cf3b69' }, light: { key: '#fff1d6', acc: '#ffb25a', sky: '#bfe6e2' }, fx: 'chips', move: 'drop', scale: [0, 2, 4, 7, 9], wave: 'square', props: 'blocks'
};

// ---------------------------------------------------------------- 3. Unread 999+
const EYES = [(c, x) => { disc(c, x, 0, 9, '#fff', '#111', 2.5); disc(c, x + 2, 1, 4, '#111'); }, (c, x) => path(c, `M${x - 8} 2Q${x} -8 ${x + 8} 2`, null, '#111', 4), (c, x) => path(c, `M${x - 7} -5L${x + 7} 5M${x + 7} -5L${x - 7} 5`, null, '#111', 4), (c, x) => { disc(c, x, 0, 11, '#fff', '#111', 2.5); disc(c, x, 0, 2.6, '#111'); }, (c, x) => path(c, `M${x - 9} 0H${x + 9}`, null, '#111', 4.5)];
const MOUTH = ['M-10 20Q0 30 10 20', 'M-9 24H9', 'M-8 18Q0 38 8 18Z', 'M-12 26Q-6 18 0 26T12 26', 'M-10 26Q0 16 10 26'];
const mug = (c, x, y, z, e, m) => at(c, x, y, z, 0, () => { EYES[e](c, -14); EYES[e](c, 14); path(c, MOUTH[m], m === 2 ? '#111' : null, '#111', 4); });
const inbox = {
  id: 'inbox', name: 'Unread 999+', mood: 'Internet brain, original jokes', font: 'VT323', ui: { bg: '#1f1147', panel: '#34206e', ink: '#fdf7ff', acc: '#7dffcf', on: '#0a2a1e' },
  suits: [{ n: 'Cursors', c: '#f0468f', g: 'cursor' }, { n: 'Spinners', c: '#009a8c', g: 'spin' }, { n: 'Toasts', c: '#c9741a', g: 'toast' }, { n: 'Socks', c: '#6d4cf0', g: 'sock' }],
  bots: ['xX_Gerald_Xx', 'moderator_mum', 'notabot_7'],
  cap: [['clicked it anyway', 'double click, single brain cell', 'hovering respectfully', 'right-clicked my feelings', 'ctrl z my haircut', 'dragged to the bin', 'lost on second monitor', 'pls stop scrolling', 'I accept all cookies'], ['loading personality', '2% since 2009', 'almost almost there', 'thinking about soup', 'buffering in public', 'updating my excuses', 'one moment (3 hours)', 'reconnecting to vibes', '99% for eternity'], ['bread but anxious', 'you have (1) crumb', 'left on read, buttered', 'crust issues', 'hot take, literally', 'jam packed schedule', 'toast of the town', 'burnt out', 'carb your enthusiasm'], ['where is my wife', 'a pair, legally', 'worn by nobody', 'dryer survivor', 'my villain origin', 'left foot supremacy', 'not a phase, mum', 'sock.exe has quit', 'the council of socks']],
  face(c, k) {
    const r = rng('inbox' + JSON.stringify(k)), S = this.suits[k.s], col = S ? S.c : '#3a2a80', pale = mix(col, '#ffffff', .8);
    box(c, 0, 0, W, H, lin(c, 0, 0, W, H, light(col, .3), col)); for (let y = 0; y < 30; y++) for (let x = 0; x < 20; x++) if ((x + y) % 2) box(c, x * 18, y * 18, 18, 18, 'rgba(255,255,255,.07)');
    const win = (x, y, w, h, t, f = '#fbfaff') => { box(c, x + 7, y + 8, w, h, 'rgba(15,5,50,.45)'); box(c, x, y, w, h, f); c.strokeStyle = '#17103a'; c.lineWidth = 3; c.strokeRect(x, y, w, h); box(c, x + 2, y + 2, w - 4, 26, lin(c, x, 0, x + w, 0, dark(col, .35), light(col, .1))); text(c, t, x + 9, y + 21, 21, this.font, '#fff', { al: 'left', max: w - 74 }); for (let i = 0; i < 3; i++) { box(c, x + w - 24 - i * 21, y + 7, 16, 16, '#ece8ff'); path(c, ['M4 4L12 12M12 4L4 12', 'M4 4H12V12H4Z', 'M4 11H12'][i].replace(/(\d+) (\d+)/g, (_, a, b) => `${+a + x + w - 24 - i * 21} ${+b + y + 7}`).replace(/H(\d+)/g, (_, a) => 'H' + (+a + x + w - 24 - i * 21)).replace(/V(\d+)/g, (_, a) => 'V' + (+a + y + 7)), null, '#17103a', 2); } };
    if (k.k === 'num') {
      const n = k.v; win(98, 40, 236, 300, ['chat.exe', 'please_wait', 'kitchen_cam', 'drawer_7'][k.s]); box(c, 100, 69, 232, 269, pale); const e = (n + k.s) % 5, m = (n * 2 + k.s) % 5;
      const P = []; const cn = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cn), z = [1.5, 1.5, .98, .74][cn] || .74; for (let i = 0; i < n; i++) { const row = i / cn | 0, inrow = Math.min(cn, n - row * cn); P.push([216 + (i % cn - (inrow - 1) / 2) * 232 / (cn + .2), 206 + (row - (rows - 1) / 2) * 262 / (rows + .1)]); }
      P.forEach(([x, y], i) => at(c, x, y, z, (r() - .5) * .3, () => { const E = i ? r() * 5 | 0 : e, M = i ? r() * 5 | 0 : m;
        if (k.s === 0) { path(c, 'M-34-56L46 8L10 12L-22 40Z', '#ffffff', '#17103a', 5); mug(c, -6, -8, .62, E, M); path(c, 'M12 14l20 40M-12 32l4 30M42 6q18-4 20-20', null, '#17103a', 5); oval(c, 38, 58, 13, 6, col); oval(c, -4, 64, 13, 6, col); }
        if (k.s === 1) { for (let q = 0; q < 10; q++) { const a = q / 10 * TAU; disc(c, Math.cos(a) * 46, Math.sin(a) * 46, 12 - q * .8, mix(col, pale, q / 11), '#17103a', q < 5 ? 2.5 : 1); } mug(c, 0, -6, .9, E, M); }
        if (k.s === 2) { path(c, 'M-44 46V-6C-62-14-58-52-28-52H28C58-52 62-14 44-6V46Q44 54 36 54H-36Q-44 54-44 46Z', '#a8601e', '#17103a', 4); path(c, 'M-34 42V-10C-50-16-46-42-24-42H24C46-42 50-16 34-10V42Z', lin(c, -30, -40, 30, 40, '#ffe3a6', '#f0b45c')); path(c, 'M-10-42h30l-4 12h-18Z', '#fff39a', '#d9a52c', 2); mug(c, 0, -4, .95, E, M); path(c, 'M-46 14l-16 12M46 14l16-14M-16 54v14M16 54v14', null, '#17103a', 5); }
        if (k.s === 3) { path(c, 'M-26-60H24V4C26 14 34 16 46 24C62 38 50 58 28 56C6 54-26 28-26 10Z', lin(c, -26, 0, 50, 0, light(col, .35), col), '#17103a', 4); for (let q = 0; q < 3; q++) box(c, -24, -56 + q * 13, 46, 6, q % 2 ? '#fff' : '#ffd54a'); path(c, 'M46 28Q36 44 50 50', null, '#17103a', 3); mug(c, 0, -8, .72, E, M); }
      }));
      win(74, 356, 264, 110, 'notification'); text(c, this.cap[k.s][n - 1], 206, 414, 29, this.font, '#17103a', { max: 236, lines: 2, lh: .85 }); 
      box(c, 0, 494, W, 46, '#d9d3f5'); box(c, 0, 494, W, 3, '#fff'); rr(c, 8, 501, 82, 32, 3, '#fff', '#17103a', 2); text(c, 'begin?', 49, 525, 24, this.font, '#17103a'); text(c, `${n + 2}:0${k.s + 3} am`, 306, 525, 24, this.font, '#17103a');
    } else {
      for (let i = 5; i > 0; i--) win(96 + i * 5, 74 + i * 16, 220, 270, 'error', mix('#fbfaff', col, i * .06)); win(92, 70, 244, 330, k.k + '.exe'); const g = S ? lin(c, 0, 0, 100, 100, light(col, .2), dark(col, .1)) : lin(c, 0, 0, 100, 100, ...this.suits.map(s => s.c));
      icon(c, k.k, 220, 190, 146, 'rgba(23,16,58,.3)'); icon(c, k.k, 213, 183, 146, g, '#17103a', 3); if (k.k === 'toll') text(c, k.v, 236, 212, 66, this.font, '#fff', { st: '#17103a', lw: 6 });
      text(c, tag(k), 214, 300, 38, this.font, '#17103a', { max: 226 }); text(c, KIND[k.k][1], 214, 324, 22, this.font, '#4a3f7a', { max: 226, lines: 2, lh: .85 }); for (const [x, t, f] of [[108, 'ok', '#d9d3f5'], [220, 'also ok', '#d9d3f5']]) { rr(c, x, 356, 100, 32, 2, f, '#17103a', 2.5); text(c, t, x + 50, 380, 25, this.font, '#17103a'); }
      box(c, 0, 494, W, 46, '#d9d3f5'); rr(c, 8, 501, 82, 32, 3, '#fff', '#17103a', 2); text(c, 'begin?', 49, 525, 24, this.font, '#17103a'); text(c, '404 pm', 306, 525, 24, this.font, '#17103a');
    }
    box(c, 17, 25, 72, 208, 'rgba(15,5,50,.45)'); box(c, 12, 18, 72, 208, '#fff'); c.strokeStyle = '#17103a'; c.lineWidth = 3; c.strokeRect(12, 18, 72, 208); disc(c, 84, 20, 12, '#ff3b30', '#fff', 2.5); text(c, '!', 84, 28, 24, this.font, '#fff'); index(c, this, k, 48, 24, dark(col, .15), { size: 100, g: 40 });
  },
  back(c) {
    box(c, 0, 0, W, H, lin(c, 0, 0, W, H, '#f0468f', '#6d4cf0', '#009a8c')); const r = rng('b'); for (let i = 0; i < 13; i++) { const x = 14 + i * 13, y = 22 + i * 27; box(c, x + 5, y + 6, 180, 130, 'rgba(15,5,50,.3)'); box(c, x, y, 180, 130, '#fbfaff'); c.strokeStyle = '#17103a'; c.lineWidth = 3; c.strokeRect(x, y, 180, 130); box(c, x + 2, y + 2, 176, 22, '#34206e'); } at(c, 260, 440, 1, 0, () => mug(c, 0, 0, 1.5, 3, 3)); candle(c, 86, 440, 1.1, '#fff');
  },
  scene(c, w, h) {
    const r = rng('desk'); box(c, 0, 0, w, h, lin(c, 0, 0, w, h, '#2a1466', '#7a2f9e', '#ff6fa0')); for (let i = 0; i < 9; i++) path(c, `M${-100} ${h * .5 + i * 34}Q${w * .3} ${h * (.1 + i * .05)} ${w * .6} ${h * .5 + i * 20}T${w + 100} ${h * .3 + i * 34}V${h}H-100Z`, alpha(['#7dffcf', '#f0468f', '#6d4cf0'][i % 3], .1));
    const J = ['Your nap has been updated', 'Are you still pretending to work?', 'Tab 47 misses you', 'Your printer knows', 'Storage full of screenshots', 'Someone is typing...', 'Password must contain a haiku', 'Update later, forever?', 'New friend request: your dentist', 'You unlocked: mild regret'];
    J.forEach((j, i) => { const x = 20 + (i % 5) * 278 + r() * 30, y = 60 + (i / 5 | 0) * 230 + r() * 90; box(c, x + 8, y + 9, 250, 136, 'rgba(10,0,40,.4)'); box(c, x, y, 250, 136, '#fbfaff'); box(c, x, y, 250, 26, this.suits[i % 4].c); disc(c, x + 236, y + 13, 7, '#fff'); text(c, j, x + 125, y + 64, 28, this.font, '#17103a', { max: 230, lines: 2, lh: .85 }); rr(c, x + 70, y + 102, 110, 24, 3, '#d9d3f5', '#17103a', 2); });
  },
  table: { kind: 'gloss', a: '#3a2388', b: '#1d1050', rim: '#7dffcf' }, light: { key: '#fff4ff', acc: '#7dffcf', sky: '#c08aff' }, fx: 'pixels', move: 'glitch', scale: [0, 4, 7, 11, 12], wave: 'square', props: 'desk'
};

// ---------------------------------------------------------------- 4. The Salt Dynasty
const salt = {
  id: 'salt', name: 'The Salt Dynasty', mood: 'Prestige drama, terrible family', font: 'Cormorant Garamond', ui: { bg: '#12161b', panel: '#232a31', ink: '#ece4d4', acc: '#cf9a4a', on: '#1a1206' },
  suits: [{ n: 'Estates', c: '#4d7890', g: 'estate' }, { n: 'Crows', c: '#7d5fa6', g: 'crow' }, { n: 'Glasses', c: '#b87a2a', g: 'glass' }, { n: 'Letters', c: '#a32a38', g: 'letter' }],
  bots: ['Aunt Verity', 'Cousin Magnus', 'The Lawyer'],
  cap: [['Pilot', 'The Guest Room', 'East Wing', 'High Water', 'The Locked Study', 'Dinner at Six', 'Everyone Is Home', 'Probate', 'The House Wins'], ['An Omen', 'Two for Sorrow', 'The Groundskeeper', 'Black Ties', 'A Murder of Heirs', 'Feather and Bone', 'What Magnus Saw', 'Carrion', 'All of Them Watching'], ['A Small Toast', 'Bad Vintage', 'The Second Glass', 'Say It Sober', 'Poison, Obviously', 'Dregs', 'The Good Crystal', 'Bottoms Up', 'To Absent Father'], ['Return to Sender', 'The Forgery', 'Dear Verity', 'Unsigned', 'The Other Will', 'Sealed', 'Read It Aloud', 'Burn After', 'The Last Codicil']],
  face(c, k) {
    const r = rng('salt' + JSON.stringify(k)), S = this.suits[k.s], col = S ? S.c : '#8a7a5a', n = k.v;
    box(c, 0, 0, W, H, '#0b0d10'); const y0 = 58, y1 = 452; // letterboxed film still
    clip(c, () => c.rect(0, y0, W, y1 - y0), () => {
      box(c, 0, y0, W, 400, lin(c, 0, y0, 0, y1, dark(col, .72), dark(col, .4), mix(col, '#d9c8a8', .3)));
      const mist = (y, a) => { for (let i = 0; i < 7; i++) oval(c, r() * W, y + r() * 30, 90 + r() * 90, 12 + r() * 16, `rgba(235,228,214,${a})`); };
      if (k.k !== 'num') { const g = c.createLinearGradient(330, y0, 150, 430); g.addColorStop(0, alpha('#ffe9c0', .55)); g.addColorStop(1, alpha('#ffe9c0', 0)); poly(c, [[330, 40], [372, 40], [330, 460], [80, 460]], g); oval(c, 214, 408, 120, 20, 'rgba(0,0,0,.5)'); icon(c, k.k, 226, 262, 172, 'rgba(0,0,0,.55)'); icon(c, k.k, 214, 248, 172, S ? lin(c, 0, 0, 90, 100, '#fff1cf', light(col, .3), dark(col, .3)) : lin(c, 0, 0, 100, 100, '#fff1cf', '#cf9a4a', '#5a3a14')); if (k.k === 'toll') text(c, k.v, 240, 288, 76, this.font, '#120d08'); mist(420, .05); for (let i = 0; i < 40; i++) disc(c, 110 + r() * 240, y0 + r() * 380, r() * 1.8, '#ffe9c066'); }
      else if (k.s === 0) {
        disc(c, 278, 140, 100, rad(c, 278, 140, 100, '#e8f2f588', '#e8f2f500')); disc(c, 278, 140, 26, '#eef4f2'); for (let i = 0; i < 8; i++) oval(c, r() * W, 90 + r() * 120, 70 + r() * 60, 9 + r() * 14, alpha('#0c1218', .35));
        path(c, 'M-10 452V430C60 420 90 380 120 372H330L370 400V452Z', '#0a1015'); path(c, 'M96 376L120 372 110 410 70 452H20Z', '#1b2a33');
        path(c, 'M128 374V250L156 222V186H168V212L196 188L226 218V160H232L250 124L268 160H274V236L304 212L334 242V374Z', lin(c, 128, 0, 334, 0, '#22323c', '#0d141a')); path(c, 'M118 254L156 216L196 180L240 226M240 226L304 204L344 246M222 162L250 112L278 162Z', null, '#070b0e', 7);
        const ws = [[250, 184], [150, 270], [196, 246], [300, 270], [196, 306], [250, 300], [300, 320], [150, 324], [250, 244]]; ws.forEach(([x, y], i) => { const on = i < n; if (on) disc(c, x, y + 10, 34, rad(c, x, y + 10, 34, '#ffc86a77', '#ffc86a00')); path(c, `M${x - 9} ${y + 24}V${y + 4}Q${x} ${y - 8} ${x + 9} ${y + 4}V${y + 24}Z`, on ? '#ffd88a' : '#0a1014'); path(c, `M${x} ${y - 2}V${y + 24}M${x - 9} ${y + 12}H${x + 9}`, null, '#0a1014', 2); });
        for (let i = 0; i < 80; i++) { const x = r() * 400, y = y0 + r() * 400; path(c, `M${x} ${y}l-7 22`, null, 'rgba(210,230,240,.22)', 1.2); } mist(410, .07);
      } else if (k.s === 1) {
        disc(c, 220, 220, 130, rad(c, 220, 220, 130, '#f3dfe8', alpha('#b99ad0', .8), alpha('#b99ad0', 0))); path(c, 'M360 470C330 380 350 300 300 230C280 200 300 150 330 90M318 262C260 240 200 250 90 210M306 226C250 190 190 180 130 120M330 330C270 320 190 330 100 320M344 390C280 380 190 400 110 404', null, '#0c0a12', 9);
        const pr = [[200, 226], [150, 318], [252, 176], [120, 216], [240, 322], [188, 146], [160, 398], [262, 238], [260, 388]]; for (let i = 0; i < n; i++) { const [x, y] = pr[i], f = r() < .5 ? 1 : -1, z = n < 3 ? .95 : .62; at(c, x, y - 34 * z, [f * z, z], 0, () => { path(c, 'M-44-6L-24-14C-18-28 4-28 10-12C26-4 42 12 56 40L36 34L26 42L14 34C4 38-4 38-10 34C-22 26-28 10-26-2Z', lin(c, -20, -20, 30, 40, '#3a2f4c', '#08060c')); disc(c, -12, -13, 2.8, i === n - 1 ? '#ffb43a' : '#e8e0f0'); path(c, 'M-6 34v12M4 35v11', null, '#08060c', 3); path(c, 'M-4-2C12 4 26 18 34 30', null, '#6a5a88', 2.5); }); } mist(400, .06);
      } else if (k.s === 2) {
        box(c, 0, 380, W, 80, lin(c, 0, 380, 0, 452, '#4a2614', '#160a05')); box(c, 0, 380, W, 3, '#c98a4a'); disc(c, 130, 150, 110, rad(c, 130, 150, 110, '#ffc56a66', '#ffc56a00')); for (const x of [118, 142]) { box(c, x, 130, 8, 60, '#f0e2c0'); path(c, `M${x + 4} 104q9 14 0 24q-9-10 0-24Z`, '#fff3c4'); } path(c, 'M134 260V190M110 194Q134 220 160 194', null, '#8a6a34', 6);
        const gl = (x, y, z, f) => at(c, x, y, z, 0, () => { oval(c, 0, 2, 30, 7, 'rgba(0,0,0,.5)'); path(c, 'M-34-110H34L30-56C28-38 14-32 0-32S-28-38-30-56Z', 'rgba(255,255,255,.13)'); const t = -40 - f * 58; clip(c, () => { c.moveTo(-32, -108); c.lineTo(32, -108); c.lineTo(28, -56); c.quadraticCurveTo(20, -35, 0, -35); c.quadraticCurveTo(-20, -35, -28, -56); }, () => { box(c, -40, t, 80, 90, lin(c, 0, t, 0, -34, '#e8a03c', '#7a2f0c')); oval(c, 0, t, 34, 4, '#ffd088'); }); path(c, 'M-34-110H34L30-56C28-38 14-32 0-32S-28-38-30-56ZM0-32V-4M-22 0Q0-10 22 0', null, 'rgba(255,248,230,.8)', 2.6); path(c, 'M-24-100L-21-60', null, '#ffffffcc', 4); });
        const q = n < 4 ? 1.25 : .82; const ps = n < 4 ? [[214, 412], [140, 402], [290, 402]] : [[214, 436], [150, 432], [280, 432], [112, 412], [182, 410], [248, 410], [318, 412], [150, 392], [286, 392]]; ps.slice(0, n).map((p, i) => [...p, i]).sort((a, b) => a[1] - b[1]).forEach(([x, y, i]) => gl(x, y, q, .25 + ((i * 37 + n * 11) % 60) / 80));
      } else {
        box(c, 0, y0, W, 400, lin(c, 0, y0, W, y1, '#4a2a1c', '#1c0f0a')); for (let i = 0; i < 40; i++) path(c, `M0 ${y0 + i * 11 + r() * 5}q180 ${r() * 14 - 7} 360 0`, null, 'rgba(0,0,0,.18)', 2); disc(c, 290, 110, 220, rad(c, 290, 110, 220, '#ffd08a66', '#ffd08a00'));
        for (let i = 0; i < n; i++) at(c, 212 + (r() - .5) * (n > 1 ? 110 : 10), 262 + (n === 1 ? 0 : (i / (n - 1) - .5) * 190), n < 4 ? 1.12 : .88, (r() - .5) * .9, () => { box(c, -84, -50, 176, 112, 'rgba(0,0,0,.4)'); box(c, -88, -56, 176, 112, lin(c, -88, -56, 88, 56, '#f7ecd2', '#cdb88c')); path(c, 'M-88-56L0 14L88-56M-88 56L-18 0M88 56L18 0', null, '#8a744a', 2); disc(c, 0, 10, 23, rad(c, -7, 2, 28, light(col, .3), col, dark(col, .5))); for (let q = 0; q < 8; q++) disc(c, Math.cos(q) * 21, 10 + Math.sin(q) * 21, 5, col); glyph(c, ['crow', 'estate', 'glass'][i % 3], 0, 10, 24, dark(col, .55)); });
      }
      vignette(c, W, H, .55); 
    });
    text(c, k.k === 'num' ? this.cap[k.s][n - 1] : tag(k), 214, 488, 33, this.font, '#ece4d4', { max: 262 }); text(c, k.k === 'num' ? `Season ${k.s + 1}, episode ${n}` : KIND[k.k][1], 214, 514, 19, this.font, light(col, .45), { max: 262 }); box(c, 84, 38, 262, 1.5, alpha('#cf9a4a', .6));
    text(c, 'The Salt Dynasty', 214, 29, 20, this.font, '#cf9a4a');
    box(c, 14, 14, 62, 214, S ? lin(c, 14, 0, 76, 0, light(col, .1), dark(col, .25)) : lin(c, 0, 14, 0, 228, ...this.suits.map(s => s.c))); c.strokeStyle = '#cf9a4a'; c.lineWidth = 2; c.strokeRect(19, 19, 52, 204); index(c, this, k, 45, 20, '#fff6e4', { size: 78, g: 30 });
  },
  back(c) {
    box(c, 0, 0, W, H, '#17120f'); for (let y = -1; y < 9; y++) for (let x = -1; x < 6; x++) at(c, x * 72 + (y % 2) * 36 + 18, y * 68 + 20, 1, 0, () => { path(c, 'M0-34C22-16 22 16 0 34C-22 16-22-16 0-34Z', '#2a1f18', '#5a4424', 2); path(c, 'M0-20C10-8 10 8 0 20C-10 8-10-8 0-20Z', '#3b2b1c'); }); rr(c, 14, 14, W - 28, H - 28, 4, null, '#cf9a4a', 3); disc(c, 180, 270, 74, rad(c, 158, 246, 110, '#d2485a', '#a32a38', '#560f1a')); for (let i = 0; i < 14; i++) disc(c, 180 + Math.cos(i * .45) * 70, 270 + Math.sin(i * .45) * 70, 13, i % 2 ? '#8a202e' : '#971f30'); disc(c, 180, 270, 56, null, '#560f1a', 4); candle(c, 180, 276, 1.15, '#560f1a');
  },
  scene(c, w, h) {
    const r = rng('hall'); box(c, 0, 0, w, h, lin(c, 0, 0, 0, h, '#0d1116', '#1d1a18')); for (let i = 0; i < 40; i++) box(c, i * 36, 0, 14, h, 'rgba(120,96,60,.06)');
    for (const x of [w * .5, w * .16, w * .84]) { const b = x === w * .5 ? 1.25 : 1; at(c, x, 250, b, 0, () => { box(c, -100, -210, 200, 420, '#060809'); box(c, -88, -198, 176, 396, lin(c, 0, -198, 0, 198, '#1d3646', '#48707f', '#8aa3a4')); if (b > 1) { path(c, 'M-8-198L12-120L-10-110L20-10L-4-4L14 70', null, '#eaf6ff', 4); disc(c, 4, -60, 110, rad(c, 4, -60, 110, '#dff0ff88', '#dff0ff00')); } path(c, 'M-88 150C-40 110 20 160 88 100V198H-88Z', '#0d1a22'); for (let i = 0; i < 70; i++) { const a = -86 + r() * 172, q = -196 + r() * 380; path(c, `M${a} ${q}l-4 16`, null, 'rgba(220,238,245,.35)', 1.4); } path(c, 'M0-198V198M-88-70H88M-88 60H88', null, '#0a0c0e', 7); for (const f of [-1, 1]) for (let i = 0; i < 5; i++) path(c, `M${f * (74 + i * 15)} -222C${f * (64 + i * 15)} -60 ${f * (96 + i * 15)} 60 ${f * (80 + i * 17)} 222`, null, mix('#5e1420', '#2a0810', i / 5), 17); }); }
    for (const x of [w * .33, w * .67]) at(c, x, 190, 1, 0, () => { box(c, -62, -84, 124, 164, '#b8863c'); box(c, -52, -74, 104, 144, '#2a2018'); clip(c, () => c.rect(-52, -74, 104, 144), () => at(c, 0, 14, .62, 0, () => person(c, x < w / 2 ? { style: 'bun', skin: '#a8968a', hair: '#c9c4bc', cloth: '#2f3a44', wear: 'gown', eye: '#333344', lip: '#7a3a3a' } : { man: 1, style: 'short', skin: '#a08a78', hair: '#8a8580', cloth: '#1d2228', wear: 'suit', eye: '#333344', beard: 1 }))); box(c, -52, -74, 104, 144, 'rgba(40,24,8,.35)'); });
    for (const x of [w * .3, w * .7]) for (const d of [-26, 0, 26]) { disc(c, x + d, 370 - (d ? 0 : 14), 80, rad(c, x + d, 370, 80, '#ffb85a66', '#ffb85a00')); box(c, x + d - 5, 380 - (d ? 0 : 14), 10, 50, '#efe2c4'); path(c, `M${x + d} ${354 - (d ? 0 : 14)}q8 12 0 24q-8-12 0-24Z`, '#fff3c4'); }
  },
  table: { kind: 'wood', a: '#4a1c14', b: '#1b0806', rim: '#b8863c' }, light: { key: '#ffe2b8', acc: '#7fb0d0', sky: '#2a3c4a' }, fx: 'dust', move: 'slide', scale: [0, 1, 5, 7, 8], wave: 'sine', props: 'glass'
};

// ---------------------------------------------------------------- 5. Silver Reel
const G = { long: { style: 'long', skin: '#dcdcdc', hair: '#3a3a3a', cloth: '#9a9a9a', wear: 'gown', eye: '#555555', lip: '#1d1d1d', blush: '#777777', ink: '#111111' } };
const CAST = [
  { who: 'Odalie Thorne', ...G.long }, { who: 'Buck Tarrow', man: 1, style: 'quiff', skin: '#cfcfcf', hair: '#1c1c1c', cloth: '#1a1a1a', wear: 'suit', eye: '#666666', blush: '#777777', ink: '#111111', hat: '#555555' },
  { who: 'Zelda Quill', style: 'bob', skin: '#e6e6e6', hair: '#1a1a1a', cloth: '#6a6a6a', wear: 'gown', eye: '#444444', lip: '#111111', blush: '#777777', ink: '#111111', wink: 1 }, { who: 'Rex Hallowell', man: 1, style: 'short', skin: '#a8a8a8', hair: '#161616', cloth: '#2a2a2a', wear: 'suit', eye: '#333333', blush: '#666666', ink: '#0a0a0a', grin: 1 },
  { who: 'Mimi Delacorte', style: 'curls', skin: '#8f8f8f', hair: '#1a1a1a', cloth: '#d0d0d0', wear: 'gown', eye: '#333333', lip: '#161616', blush: '#555555', ink: '#0a0a0a', ring: '#f4f4f4', grin: 1 }
];
const reel = {
  id: 'reel', name: 'Silver Reel', mood: 'Golden-age cinema, invented stars', font: 'Limelight', ui: { bg: '#141414', panel: '#2a2726', ink: '#f6f0e2', acc: '#e0c070', on: '#1a1408' },
  suits: [{ n: 'Stars', c: '#a8842c', g: 'star' }, { n: 'Reels', c: '#4a6c8c', g: 'reel' }, { n: 'Beams', c: '#a8582c', g: 'beam' }, { n: 'Masks', c: '#9c2440', g: 'mask' }],
  bots: ['Odalie Thorne', 'Buck Tarrow', 'Zelda Quill'],
  cap: [['Goodbye, Tuesday', 'Two for the Rumba', 'The Velvet Alibi', 'Champagne Weather', 'Miss Fortune', 'Love on Credit', 'Seven Hats', 'The Eighth Husband', 'Applause'], ['Night Train to Nowhere', 'Double Exposure', 'The Third Conductor', 'Four Flat Tyres', 'Smoke at Pier Five', 'Six Gun Sonata', 'Midnight, Again', 'Eight Bells', 'The Long Reel'], ['Opening Night', 'Two Moons Over Reno', 'Three Loud Sisters', 'Tap Dance Tycoon', 'Big Lights, Small Town', 'Six Encores', 'The Lucky Seventh', 'Eight to the Bar', 'Nine O\'Clock Curtain'], ['The Butler Again', 'A Pair of Liars', 'Three Coffins, One Cat', 'The Fourth Guest', 'Nobody Leaves', 'The Sixth Portrait', 'Seven Doors Down', 'Ate at Eight', 'Who Was That?']],
  face(c, k) {
    const r = rng('reel' + JSON.stringify(k)), S = this.suits[k.s], col = S ? S.c : '#8a7a5a', n = k.v, cx = 216, cream = '#efe6d0';
    box(c, 0, 0, W, H, cream); box(c, 12, 12, W - 24, H - 24, lin(c, 0, 0, 0, H, '#2a2a2a', '#0e0e0e'));
    clip(c, () => c.rect(12, 12, W - 24, H - 24), () => {
      for (let i = 0; i < 36; i++) if (i % 2) { const a = i / 36 * TAU, b = (i + 1) / 36 * TAU; poly(c, [[cx, 300], [cx + Math.cos(a) * 600, 300 + Math.sin(a) * 600], [cx + Math.cos(b) * 600, 300 + Math.sin(b) * 600]], alpha(col, k.s === 0 ? .85 : .4)); }
      disc(c, cx, 240, 130, rad(c, cx, 240, 130, alpha('#fff6dd', .5), alpha('#fff6dd', 0)));
      if (k.k !== 'num') { for (let i = 0; i < 5; i++) disc(c, cx, 238, 122 - i * 9, i ? null : '#141414', i % 2 ? '#e0c070' : '#8a6a24', i ? 3 : 5); icon(c, k.k, cx + 4, 242, 116, '#000'); icon(c, k.k, cx, 238, 116, S ? lin(c, 0, 0, 100, 100, '#ffffff', '#d9d3c4', light(col, .2)) : lin(c, 0, 0, 100, 100, '#fff6d8', '#e0c070', '#8a6a24')); if (k.k === 'toll') text(c, k.v, cx + 18, 266, 50, this.font, '#141414'); }
      else if (k.s === 0) { const p = CAST[(n * 2 + 1) % 5]; at(c, cx, 280, 1.02, (r() - .5) * .08, () => person(c, p)); for (let i = 0; i < n; i++) { const a = -Math.PI * .92 + (n === 1 ? .42 : i / (n - 1) * .84) * Math.PI; glow(c, '#fff3c4', 10, () => glyph(c, 'star', cx + 4 + Math.cos(a) * 118, 176 + Math.sin(a) * 112 + 26, 30, '#fff0b8')); } }
      else if (k.s === 1) { box(c, 0, 330, W, 120, lin(c, 0, 330, 0, 450, '#3a3f46', '#0c0e11')); disc(c, 290, 120, 34, '#efe9da'); for (let i = 0; i < 9; i++) { const hh = 50 + r() * 110; box(c, 84 + i * 32, 340 - hh, 31, hh, mix('#22262c', '#454c56', r())); for (let q = 0; q < 6; q++) if (r() < .5) box(c, 90 + i * 32 + (q % 2) * 12, 350 - hh + (q >> 1) * 18, 6, 9, '#ffe9a8'); }
        at(c, cx + 6, 370, 1.05, 0, () => { path(c, 'M-140 20C-140-4-110-8-84-10L-56-44C-48-52 20-54 34-44L62-12C96-8 116-4 118 20Z', lin(c, 0, -50, 0, 24, '#8a929c', '#2a2f36', '#0c0e11')); path(c, 'M-70-12L-48-38H-12V-12ZM-4-12V-38H28L50-12Z', '#c4d4dc'); for (const x of [-88, 70]) { disc(c, x, 20, 23, '#0a0a0a', '#555', 2); disc(c, x, 20, 11, '#bbb'); } poly(c, [[-138, 2], [-138, 12], [-260, 40], [-260, -30]], '#fff3c477'); }); 
        for (let i = 0; i < 9; i++) { const x = 100 + i * 27; rr(c, x, 420, 22, 30, 3, i < n ? light(col, .55) : '#1a1a1a', '#e8e0cc', 2); } }
      else if (k.s === 2) { path(c, 'M80 460V350H104V320H130V286H150V320H176V260H190V214H204V188H210V160H222V188H228V214H242V260H258V310H284V278H306V330H350V460Z', lin(c, 0, 160, 0, 460, '#5a5550', '#161412')); for (let i = 0; i < 44; i++) box(c, 90 + r() * 240, 340 + r() * 110, 5, 8, '#ffe2a0'); c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const x = 96 + (i + .5) * 240 / n, a = ((i * 7 + 3) % 9 / 9 - .5) * 1.1; at(c, x, 452, 1, a, () => { const g = c.createLinearGradient(0, 0, 0, -460); g.addColorStop(0, alpha(light(col, .5), .95)); g.addColorStop(1, alpha(col, 0)); poly(c, [[-5, 0], [5, 0], [40, -460], [-40, -460]], g); }); } c.restore(); for (let i = 0; i < n; i++) { const x = 96 + (i + .5) * 240 / n; disc(c, x, 452, 9, '#fff6dd', '#222', 3); } }
      else { box(c, 84, 380, 280, 80, lin(c, 0, 380, 0, 450, '#7a5a3a', '#2a1a10')); const p = [CAST[3], CAST[1], CAST[2]][n % 3]; at(c, cx, 268, .82, 0, () => person(c, p)); box(c, 90, 340, 250, 60, 'rgba(10,10,10,.0)'); for (const f of [-1, 1]) for (let i = 0; i < 4; i++) path(c, `M${cx + f * (88 + i * 15)} 0C${cx + f * (78 + i * 17)} 160 ${cx + f * (112 + i * 14)} 260 ${cx + f * (84 + i * 18)} 440`, null, mix(col, '#000000', .1 + i * .16), 20); for (let i = 0; i < 6; i++) path(c, `M${84 + i * 46} 12q23 ${54 + (i % 2) * 8} 46 0Z`, mix(col, '#000000', i % 2 * .2), dark(col, .5), 2); for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * Math.min(48, 236 / n), y = 398 + (i % 2) * 24; glyph(c, 'mask', x, y + 3, 40, '#000'); glyph(c, 'mask', x, y, 40, i === n >> 1 ? '#ffffff' : '#d9cfb8'); } }
      box(c, 0, 440, W, 110, '#0c0c0c'); box(c, 0, 440, W, 4, '#e0c070');
    });
    text(c, k.k === 'num' ? this.cap[k.s][n - 1] : tag(k), 188, 478, 28, this.font, light(col, .55), { max: 312 }); text(c, k.k === 'num' ? `starring ${CAST[(n * 2 + k.s + 1) % 5].who}` : KIND[k.k][1], 188, 508, 16, 'Outfit', cream, { max: 312 });
    for (let i = 0; i < 9; i++) { box(c, 16, 22 + i * 26, 7, 13, cream); } path(c, 'M26 12H92V212L59 240L26 212Z', S ? col : lin(c, 0, 12, 0, 230, ...this.suits.map(s => s.c)), '#e0c070', 3); index(c, this, k, 59, 22, '#fff8e4', { size: 66, g: 32 });
  },
  back(c) {
    box(c, 0, 0, W, H, '#101010'); for (let j = 0; j < 2; j++) for (let i = 0; i < 11; i++) at(c, 180, j ? 540 : 0, 1, 0, () => disc(c, 0, 0, 290 - i * 26, i % 2 ? '#101010' : '#1f1d1a', '#c9a24a', 2)); for (let i = 0; i < 24; i++) at(c, 180, 270, 1, i / 24 * TAU, () => poly(c, [[-4, -80], [4, -80], [0, -124]], '#c9a24a')); disc(c, 180, 270, 76, '#101010', '#c9a24a', 4); for (let i = 0; i < 5; i++) disc(c, 180 + Math.cos(i * 1.257 - 1.57) * 54, 270 + Math.sin(i * 1.257 - 1.57) * 54, 12, '#c9a24a'); disc(c, 180, 270, 36, '#c9a24a'); candle(c, 180, 276, .75, '#101010'); rr(c, 12, 12, W - 24, H - 24, 6, null, '#c9a24a', 3);
  },
  scene(c, w, h) {
    const r = rng('palace'); box(c, 0, 0, w, h, lin(c, 0, 0, 0, h, '#0d0d10', '#2a1c18')); at(c, w / 2, 0, 1, 0, () => { rr(c, -300, 60, 600, 340, 8, '#d9d4c6'); box(c, -290, 70, 580, 320, rad(c, 0, 230, 400, '#fbf7ea', '#a8a49a')); at(c, 0, 280, 1.15, 0, () => { clip(c, () => c.rect(-250, -184, 500, 280), () => { person(c, { ...CAST[0], hat: '#666666' }); }); }); text(c, 'The Velvet Alibi', -150, 116, 32, 'Limelight', '#222', { max: 220 }); });
    for (const f of [-1, 1]) { for (let i = 0; i < 12; i++) path(c, `M${w / 2 + f * (330 + i * 34)} 0C${w / 2 + f * (300 + i * 36)} 260 ${w / 2 + f * (380 + i * 34)} 420 ${w / 2 + f * (320 + i * 38)} ${h}`, null, mix('#9c2440', '#2a0610', (i % 3) * .3 + .08), 40); } for (let i = 0; i < 16; i++) path(c, `M${i * w / 16} 0q${w / 32} ${110 + (i % 2) * 14} ${w / 16} 0Z`, mix('#9c2440', '#3a0a18', (i % 2) * .4), '#e0c070', 4);
    for (let i = 0; i < 34; i++) { const x = i * w / 33, y = 470 + (i % 2) * 34; disc(c, x, y, 24, '#0a0808'); rr(c, x - 34, y + 16, 68, 90, 20, '#0a0808'); }
    poly(c, [[w / 2 - 290, 390], [w / 2 + 290, 390], [w / 2 + 40, h], [w / 2 - 40, h]], 'rgba(255,248,225,.08)');
  },
  table: { kind: 'deco', a: '#1b1a1c', b: '#0c0b0d', rim: '#c9a24a' }, light: { key: '#fffaf0', acc: '#e0c070', sky: '#55585e' }, fx: 'dust', move: 'flip', scale: [0, 4, 7, 9, 11], wave: 'triangle', props: 'reel'
};

// ---------------------------------------------------------------- 6. Far & Wide
const TOD = ['dawn', 'day', 'dusk', 'night'];
const wide = {
  id: 'wide', name: 'Far & Wide', mood: 'The most beautiful places on earth', font: 'Josefin Sans', ui: { bg: '#17304a', panel: '#24496a', ink: '#fff6e6', acc: '#ffb35c', on: '#2a1505' },
  suits: [{ n: 'Peaks', c: '#5566c0', g: 'peak' }, { n: 'Arches', c: '#c2577c', g: 'stone' }, { n: 'Dunes', c: '#cc7426', g: 'dune' }, { n: 'Tides', c: '#13858f', g: 'tide' }],
  bots: ['Ines', 'Captain Bao', 'Tomasz'],
  face(c, k) {
    const S = this.suits[k.s], col = S ? S.c : '#2f4a6a', paper = '#fbf3df';
    box(c, 0, 0, W, H, paper); const num = k.k === 'num', id = num ? k.s + (k.v % 2 ? 0 : 4) : 0;
    clip(c, () => c.roundRect(16, 16, W - 32, 430, 14), () => {
      if (num) { const k2 = A.canvas(W, 470); land(k2.getContext('2d'), W, 470, id, TOD[(k.v + k.s) % 4], k.v); c.drawImage(k2, id === 3 ? -64 : 30, 0, id === 3 ? W * 1.12 : W, id === 3 ? 526 : 470); if (id !== 3) c.drawImage(k2, 0, 0, 34, 470, 0, 0, 34, 470); }
      else { box(c, 0, 0, W, H, S ? lin(c, 0, 0, 0, 460, dark(col, .55), col, mix(col, '#ffd9a0', .6)) : lin(c, 0, 0, 0, 460, '#0a1636', '#2d4f7a', '#e88a6a')); const r = rng(k.k + k.s); for (let i = 0; i < 90; i++) disc(c, r() * W, r() * 330, r() * 1.6 + .4, '#ffffffaa');
        path(c, 'M0 350Q100 300 200 340T360 320V460H0Z', dark(col, .35)); path(c, 'M0 390Q130 350 230 392T360 380V460H0Z', dark(col, .6)); path(c, 'M100 400Q180 330 340 60', null, '#fff6e6aa', 3); // airmail route
        const X = 214, Y = 222; c.save(); c.translate(X, Y); c.rotate(-.06); box(c, -96, -116, 200, 240, 'rgba(10,20,40,.35)'); box(c, -100, -122, 200, 240, paper); for (let i = 0; i < 11; i++) { for (const q of [-122, 118]) disc(c, -100 + i * 20, q, 6, dark(col, .2)); } for (let i = 0; i < 13; i++) for (const q of [-100, 100]) disc(c, q, -122 + i * 20, 6, dark(col, .2)); box(c, -82, -104, 164, 172, S ? lin(c, 0, -104, 0, 68, light(col, .3), col) : lin(c, -82, -104, 82, 68, ...this.suits.map(s => s.c))); icon(c, k.k, 0, -18, 120, paper); if (k.k === 'toll') text(c, k.v, 18, 12, 52, this.font, col); text(c, tag(k), 0, 98, 27, this.font, dark(col, .3), { max: 170 }); c.restore();
        for (let i = 0; i < 4; i++) path(c, `M236 ${66 + i * 11}q14-9 28 0t28 0t28 0t28 0`, null, '#1a2a4a99', 3); disc(c, 262, 84, 36, null, '#1a2a4a99', 3); }
      box(c, 0, 0, W, H, lin(c, 0, 0, W, 0, 'rgba(0,0,0,.34)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0)'));
    });
    rr(c, 16, 16, W - 32, 430, 14, null, alpha('#3a2a1a', .35), 2);
    path(c, 'M26 16H88V230Q57 206 26 230Z', S ? lin(c, 26, 0, 88, 0, light(col, .1), col, dark(col, .2)) : lin(c, 0, 16, 0, 230, ...this.suits.map(s => s.c)), paper, 3); index(c, this, k, 57, 26, '#fff8ea', { size: 74, g: 32 });
    text(c, num ? PLACES[id] : KIND[k.k][1], 180, 486, num ? 32 : 20, this.font, dark(col, .25), { max: 300 }); text(c, num ? ['Japan', 'India', 'Egypt', 'Greece', 'Switzerland and Italy', 'France', 'United States', 'Vietnam'][id] : 'airmail', 180, 513, 18, this.font, '#7a6248');
  },
  back(c) {
    box(c, 0, 0, W, H, '#17304a'); clip(c, () => c.roundRect(16, 16, W - 32, H - 32, 14), () => { box(c, 0, 0, W, H, rad(c, 180, 270, 330, '#2f6a8a', '#17304a')); for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(180, 270, 16 + i * 20, 150, 0, 0, TAU); c.strokeStyle = '#ffd9a055'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.ellipse(180, 270 - 140 + i * 35, 150 * Math.sqrt(1 - Math.pow((i - 4) / 4.6, 2)), 10, 0, 0, TAU); c.stroke(); } disc(c, 180, 270, 150, null, '#ffd9a0', 4); }); for (let i = 0; i < 32; i++) at(c, 180, 270, 1, i / 32 * TAU, () => path(c, 'M0-158V-170', null, '#ffd9a0', i % 4 ? 2 : 5)); for (let i = 0; i < 8; i++) at(c, 180, 270, 1, i / 8 * TAU, () => { poly(c, [[0, -(i % 2 ? 70 : 118)], [15, -15], [0, 0]], '#ffb35c'); poly(c, [[0, -(i % 2 ? 70 : 118)], [-15, -15], [0, 0]], '#fff6e6'); }); disc(c, 180, 270, 30, '#17304a', '#ffd9a0', 3); candle(c, 180, 274, .6, '#ffd9a0'); rr(c, 14, 14, W - 28, H - 28, 14, null, '#ffd9a0', 3);
  },
  scene(c, w, h, r = Math.random()) { const id = [0, 1, 2, 5, 6, 7, 4][r * 7 | 0]; land(c, w, h, id, ['dusk', 'dawn', 'dusk', 'dusk', 'dusk', 'dawn', 'dawn'][r * 7 | 0], 2); c.drawImage(c.canvas, 0, h * .05, w, h * .8, 0, 0, w, h); },
  table: { kind: 'map', a: '#e6d2a4', b: '#b9935c', rim: '#7a4a24' }, light: { key: '#fff0d4', acc: '#ff9a5a', sky: '#9ad0e6' }, fx: 'petals', move: 'glide', scale: [0, 2, 5, 7, 9], wave: 'sine', props: 'globe'
};

// ---------------------------------------------------------------- 7. After Dark Pool Club (18+)
const CREW = [
  { style: 'long', skin: '#c98a5e', hair: '#3a1a2a', cloth: '#ff4f8b', wear: 'halter', eye: '#6a4a2a', lip: '#c22e55', ring: '#ffd24a', flower: '#ff7a5a' },
  { man: 1, style: 'fade', skin: '#7a4a30', hair: '#1a1216', cloth: '#18c7c0', wear: 'shirt', eye: '#4a2f1a', beard: 1, grin: 1, print: '#ffd75a', shades: '#ff7a3a' },
  { style: 'curls', skin: '#8a5638', hair: '#2a1418', cloth: '#ffc531', wear: 'straps', eye: '#5a3a1a', lip: '#a8283f', ring: '#ffffff', wink: 1, grin: 1 },
  { man: 1, style: 'quiff', skin: '#eab48c', hair: '#5a3a22', cloth: '#7a5cff', wear: 'towel', eye: '#2f7f86', beard: 1 },
  { style: 'bob', skin: '#f0c4a0', hair: '#2347a8', cloth: '#1a1430', wear: 'halter', eye: '#5a4aa0', lip: '#d23a6a', up: '#ff4fa0' },
  { man: 1, style: 'short', skin: '#d9a070', hair: '#c9c4cc', cloth: '#ff6a3c', wear: 'shirt', eye: '#4a5a6a', grin: 1, print: '#ffe9b0' },
  { style: 'bun', skin: '#e0a67a', hair: '#d8893a', cloth: '#12b5a0', wear: 'straps', eye: '#3a7a4a', lip: '#c43a4a', shades: '#7a2fd0', grin: 1 },
  { man: 1, style: 'curls', skin: '#b87a50', hair: '#241820', cloth: '#f0468f', wear: 'towel', eye: '#3a2a1a', beard: 1, grin: 1 }
];
const neon = (c, col, lw, d, x = 0, y = 0, s = 1) => at(c, x, y, s, 0, () => { glow(c, col, 26, () => path(c, d, null, col, lw)); glow(c, col, 9, () => path(c, d, null, light(col, .75), lw * .45)); });
const club = {
  id: 'club', adult: true, name: 'After Dark Pool Club', mood: 'Neon pool party, 18+', font: 'Pacifico', ui: { bg: '#170b33', panel: '#2d1658', ink: '#fff3fb', acc: '#ff5cab', on: '#2a0418' },
  suits: [{ n: 'Flamingos', c: '#e83a8c', g: 'bird' }, { n: 'Coupes', c: '#e07f12', g: 'coupe' }, { n: 'Palms', c: '#0a9c8c', g: 'palm' }, { n: 'Shades', c: '#7a45e8', g: 'shades' }],
  bots: ['Marisol', 'Deshawn', 'Silver Paul'],
  cap: [['Bad idea, great hair', 'Single, allegedly', 'Texts back in 3 days', 'Here for the snacks', 'Owns one towel', 'Flirts with the DJ', 'Your ex is watching', 'Too hot to be on time', 'Kiss the bartender'], ['One drink, sure', 'Two truths, one tab', 'Tequila has opinions', 'Salt on everything', 'Happy hour, sad wallet', 'Shaken by compliments', 'The umbrella stays', 'Last round, first name', 'Call me a cab. And cute'], ['Sunburnt ego', 'Wet hair, don\'t care', 'Thirst trap survivor', 'Out of your league', 'Zero lifeguards', 'Smooth, until talking', 'Come here often?', 'Dances like nobody asked', 'Moonlight looks good on you'], ['Undercover hottie', 'Seeing double, winking once', 'Not looking. Looking', 'Trouble, with SPF 50', 'Eyes up here', 'Heartbreaker, off duty', 'Saw that', 'Plausible deniability', 'Nobody saw anything']],
  face(c, k) {
    const r = rng('club' + JSON.stringify(k)), S = this.suits[k.s], col = S ? S.c : '#5a2fb0', hot = light(col, .25), n = k.v, cx = 212;
    box(c, 0, 0, W, H, lin(c, 0, 0, W, H, '#1c0c40', dark(col, .55), '#0b1c48'));
    // night sky, palms and pool light behind everyone
    disc(c, 258, 150, 150, rad(c, 258, 150, 150, alpha(hot, .8), alpha(hot, 0))); disc(c, 258, 150, 62, lin(c, 0, 88, 0, 212, '#ffe9a8', hot)); for (let i = 0; i < 5; i++) box(c, 180, 150 + i * 13, 160, 2 + i * 1.6, dark(col, .5));
    for (const [x, z, f] of [[120, .9, 1], [330, 1.15, -1]]) at(c, x, 330, [z * f, z], 0, () => { path(c, 'M0 60C-4-20 6-90 20-140L28-138C18-90 12-20 14 60Z', '#0a0620'); for (let i = 0; i < 7; i++) at(c, 24, -140, 1, -2.9 + i * .47, () => path(c, 'M0 0Q34-26 78 6Q36-8 0 0Z', '#0a0620')); });
    const water = (y0) => { box(c, 0, y0, W, H, lin(c, 0, y0, 0, H, mix(col, '#1fd6e8', .55), '#0a3a7a')); for (let i = 0; i < 26; i++) { const x = r() * W, y = y0 + r() * (H - y0); path(c, `M${x} ${y}q14-10 28 0t28 0`, null, `rgba(220,255,255,${.12 + r() * .3})`, 2.5); } };
    if (k.k !== 'num') { water(410); rr(c, 96, 110, 238, 262, 26, 'rgba(12,5,34,.78)', null); neon(c, hot, 5, 'M122 112H308Q332 112 332 136V346Q332 370 308 370H122Q98 370 98 346V136Q98 112 122 112Z'); glow(c, hot, 26, () => icon(c, k.k, 214, 224, 140, null, hot, 6)); icon(c, k.k, 214, 224, 140, S ? alpha(hot, .25) : lin(c, 0, 0, 100, 100, ...this.suits.map(s => alpha(light(s.c, .3), .7))), '#fff', 2); if (k.k === 'toll') glow(c, '#fff', 12, () => text(c, k.v, 237, 252, 54, this.font, '#fff')); text(c, tag(k), 214, 346, 31, this.font, '#fff', { max: 210 }); }
    else {
      const P = CREW[(k.s * 2 + n * 3) % 8]; at(c, cx + 6, 268, 1.02, (n % 3 - 1) * .05, () => person(c, P)); water(376);
      if (k.s === 0) { oval(c, cx, 408, 142, 34, dark(col, .25)); oval(c, cx, 400, 142, 34, lin(c, 0, 370, 0, 430, light(col, .45), col)); oval(c, cx, 392, 92, 15, mix(col, '#0a3a7a', .55)); path(c, `M322 402C352 360 334 316 306 318C286 320 286 346 300 348`, null, col, 24); path(c, 'M322 398C346 362 332 324 308 326', null, light(col, .5), 6); path(c, 'M296 336L272 350L294 354Z', '#1a1020'); disc(c, 306, 328, 4, '#1a1020'); }
      if (k.s === 1) { at(c, 300, 372, .92, .08, () => { path(c, 'M-50-92H50C46-48 24-34 4-32V24H26V34H-26V24H-4V-32C-24-34-46-48-50-92Z', 'rgba(255,255,255,.25)', '#ffffffcc', 3); path(c, 'M-43-78H43C38-50 18-40 0-40S-38-50-43-78Z', lin(c, 0, -80, 0, -40, '#ffd24a', '#ff5a3c')); disc(c, 22, -94, 11, '#d2183c'); path(c, 'M22-104q6-18 20-22', null, '#3a7a3a', 3); path(c, 'M-20-60L-44-122', null, '#ff8ac4', 5); }); }
      if (k.s === 2) { for (const f of [-1, 1]) at(c, cx + f * 128, 440, [f, 1], 0, () => { for (let i = 0; i < 6; i++) at(c, 0, 0, 1, -2.7 + i * .34, () => { path(c, 'M0 0Q60-34 132 4Q62 12 0 0Z', lin(c, 0, 0, 130, 0, dark(col, .4), light(col, .15))); path(c, 'M8 0Q60-12 122 3', null, light(col, .4), 2); }); }); }
      if (k.s === 3) { rr(c, 88, 396, 252, 46, 23, lin(c, 0, 396, 0, 442, light(col, .5), col)); for (let i = 0; i < 6; i++) box(c, 112 + i * 40, 396, 14, 46, '#ffffff55'); at(c, 128, 386, .5, -.2, () => glyph(c, 'shades', 0, 0, 120, '#120a24', '#fff', 5)); }
      for (let i = 0; i < n; i++) { const x = 100 + i * 236 / 8.6; disc(c, x, 40 + Math.sin(i / 8 * Math.PI) * 18, 14, rad(c, x, 40 + Math.sin(i / 8 * Math.PI) * 18, 14, '#fff6c8', alpha(light(this.suits[i % 4].c, .35), .9), alpha(this.suits[i % 4].c, 0))); } path(c, 'M88 34Q212 72 340 34', null, '#ffffff66', 1.5);
    }
    rr(c, 26, 462, 312, 52, 26, 'rgba(18,6,44,.86)', hot, 2.5); text(c, k.k === 'num' ? this.cap[k.s][n - 1] : KIND[k.k][1], 182, 496, 23, this.font, '#fff', { max: 282 });
    rr(c, 16, 16, 66, 212, 33, 'rgba(18,6,44,.9)', null); rr(c, 16, 16, 66, 212, 33, S ? alpha(col, .92) : lin(c, 0, 16, 0, 228, ...this.suits.map(s => s.c)), '#ffd6ec', 3); index(c, this, k, 49, 24, '#fff', { size: 68, g: 32 });
    rr(c, 6, 6, W - 12, H - 12, 18, null, alpha(hot, .8), 3);
  },
  back(c) {
    box(c, 0, 0, W, H, lin(c, 0, 0, W, H, '#2d1658', '#0b1c48')); for (let y = 0; y < 14; y++) for (let x = 0; x < 9; x++) { rr(c, 10 + x * 38, 10 + y * 37.5, 34, 34, 5, mix('#0f6f9a', '#25d0d8', (Math.sin(x * 1.3 + y) + Math.cos(y * 1.1 - x)) * .25 + .5)); } for (let i = 0; i < 26; i++) { const r = rng(i); path(c, `M${r() * 340} ${r() * 520}q18-14 36 0t36 0`, null, 'rgba(230,255,255,.4)', 3); } disc(c, 180, 270, 100, '#170b33e6'); neon(c, '#ff5cab', 6, 'M180 180A90 90 0 1 1 179 180'); at(c, 180, 282, 1.6, 0, () => glow(c, '#ffd24a', 20, () => candle(c, 0, 0, 1, '#ff5cab')));
  },
  scene(c, w, h) {
    const r = rng('pool'); box(c, 0, 0, w, h, lin(c, 0, 0, 0, h, '#140a38', '#5a1f7a', '#ff5c8f')); for (let i = 0; i < 120; i++) disc(c, r() * w, r() * 240, r() * 1.8, '#ffffffaa'); disc(c, w / 2, 260, 230, rad(c, w / 2, 260, 230, '#ffb0a0aa', '#ffb0a000')); disc(c, w / 2, 260, 92, lin(c, 0, 170, 0, 350, '#fff0b0', '#ff6fa0')); for (let i = 0; i < 6; i++) box(c, w / 2 - 100, 262 + i * 15, 200, 2 + i * 1.6, '#b83a86');
    for (let i = 0; i < 7; i++) { const x = [60, 220, 380, w - 380, w - 200, w - 60, w / 2 - 260][i], z = 1.3 + r() * .8; at(c, x, 470, [i % 2 ? z : -z, z], 0, () => { path(c, 'M0 60C-4-20 6-130 24-190L34-188C22-130 14-20 16 60Z', '#0d0524'); for (let q = 0; q < 8; q++) at(c, 30, -190, 1, -3 + q * .44, () => path(c, 'M0 0Q42-34 98 8Q44-8 0 0Z', '#0d0524')); }); }
    box(c, 0, 440, w, h, lin(c, 0, 440, 0, h, '#1ad0dc', '#0a3a8a')); for (let i = 0; i < 90; i++) { const x = r() * w, y = 448 + r() * (h - 450); path(c, `M${x} ${y}q18-12 36 0t36 0`, null, `rgba(230,255,255,${.1 + r() * .3})`, 3); }
    [[250, 0], [470, 5], [w - 470, 2], [w - 250, 3]].forEach(([x, i]) => { at(c, x, 372, .8, 0, () => person(c, CREW[i])); oval(c, x, 462, 116, 26, this.suits[i % 4].c); oval(c, x, 456, 116, 24, light(this.suits[i % 4].c, .3)); oval(c, x, 450, 74, 11, '#1583b0'); });
    for (let j = 0; j < 2; j++) { path(c, `M0 ${70 + j * 40}Q${w / 4} ${150 + j * 30} ${w / 2} ${70 + j * 20}T${w} ${70 + j * 40}`, null, '#00000088', 3); for (let i = 0; i < 30; i++) { const t = i / 29, x = t * w, y = 80 + j * 32 + Math.sin(t * TAU) * 34 * (1); disc(c, x, y + 8, 15, rad(c, x, y + 8, 15, '#fff6c8', alpha(light(this.suits[i % 4].c, .3), .9), alpha(this.suits[i % 4].c, 0))); } }
  },
  table: { kind: 'tile', a: '#1aa6bc', b: '#0c4f86', rim: '#ff5cab' }, light: { key: '#ffe6f6', acc: '#ff3f9a', sky: '#4a5cff' }, fx: 'bubbles', move: 'spin', scale: [0, 3, 7, 10, 12], wave: 'sawtooth', props: 'coupes'
};

const FOLK = {
  moth: [{ style: 'bun', skin: '#c9a084', hair: '#d9d5cc', cloth: '#5a3a5e', wear: 'gown', eye: '#3a5a4a', lip: '#8a3a3a' }, { man: 1, style: 'short', skin: '#b98a64', hair: '#7a4a22', cloth: '#2f5a4a', wear: 'suit', eye: '#5a4a1a', beard: 1, hat: '#3a5a3a' }, { style: 'long', skin: '#6a4430', hair: '#c9c9c0', cloth: '#7d3563', wear: 'gown', eye: '#6a3a1a', lip: '#7a2a3a', ring: '#d2a24c' }],
  salt: [{ style: 'bun', skin: '#d8b8a0', hair: '#c9c4bc', cloth: '#2f3a44', wear: 'gown', eye: '#3a4a5a', lip: '#7a2a3a' }, { man: 1, style: 'quiff', skin: '#d0a688', hair: '#3a2a20', cloth: '#1d2228', wear: 'suit', eye: '#4a5a4a' }, { style: 'bob', skin: '#7a5038', hair: '#1a1416', cloth: '#5a1a24', wear: 'suit', eye: '#3a2a1a', lip: '#6a1a2a' }],
  reel: [CAST[0], CAST[1], CAST[2]],
  wide: [{ style: 'curls', skin: '#b87a50', hair: '#3a2218', cloth: '#c2577c', wear: 'straps', eye: '#5a3a1a', lip: '#a83a4a', grin: 1 }, { man: 1, style: 'short', skin: '#d9a878', hair: '#1a1a1e', cloth: '#13858f', wear: 'shirt', eye: '#2a1a10', grin: 1 }, { man: 1, style: 'quiff', skin: '#eabf9c', hair: '#b8863c', cloth: '#5566c0', wear: 'shirt', eye: '#3a6a8a', beard: 1, up: '#ffb35c' }],
  club: [CREW[0], CREW[1], CREW[5]]
};
export function drawAvatar(t, i) {
  const v = A.canvas(120, 120), c = v.getContext('2d'), s = t.suits[(i + 1) % 4].c; box(c, 0, 0, 120, 120, rad(c, 50, 40, 100, light(s, .35), dark(s, .35)));
  if (FOLK[t.id]) at(c, 60, 96, .56, 0, () => person(c, FOLK[t.id][i]));
  else if (t.id === 'clod') { rr(c, 26, 78, 68, 60, 24, lin(c, 26, 0, 94, 0, light(s, .4), s)); disc(c, 60, 58, 32, lin(c, 30, 0, 90, 0, '#ffe7bf', '#c8965a')); path(c, 'M24 50Q60-14 96 50Z', ['#ffc531', '#ffffff', '#ff8a3a'][i], '#00000044', 3); disc(c, 49, 62, 4, '#3a2412'); disc(c, 71, 62, 4, '#3a2412'); path(c, ['M50 74q10 9 20 0', 'M50 76H70', 'M50 78q10-8 20 0'][i], null, '#3a2412', 3.5); if (i === 2) path(c, 'M40 72q20-10 40 0q-20 6-40 0Z', '#7a4a22'); }
  else { box(c, 0, 0, 120, 120, ['#7dffcf', '#ffd54a', '#ff8fc0'][i]); mug(c, 60, 50, 1.9, [3, 4, 0][i], [2, 1, 3][i]); if (i === 1) path(c, 'M14 30Q30 6 60 14T106 30Q96 0 60 0T14 30Z', '#6d4cf0', '#111', 3); }
  return v;
}

export const THEMES = [moth, clod, inbox, salt, reel, wide, club];

// The night side of Eclipse cards: the same world after the light goes.
function nightfall(c) { c.save(); c.globalCompositeOperation = 'multiply'; box(c, 0, 0, W, H, lin(c, 0, 0, W, H, '#bdbcff', '#9a8de0')); c.restore(); rr(c, 5, 5, W - 10, H - 10, 20, null, '#cfd0ff', 5); disc(c, W - 34, 36, 19, '#120c36', '#cfd0ff', 2); path(c, `M${W - 30} 24a13 13 0 1 0 8 20a11 11 0 0 1-8-20Z`, '#f3f0ff'); }
export function drawFace(theme, k, night) { const v = A.canvas(W, H), c = v.getContext('2d'); theme.face(c, k); if (night) nightfall(c); grain(c, W, H, .16); return v; }
export function drawBack(theme) { const v = A.canvas(W, H), c = v.getContext('2d'); theme.back(c); grain(c, W, H, .16); return v; }
export function drawScene(theme) { const v = A.canvas(1400, 640), c = v.getContext('2d'); theme.scene(c, 1400, 640); return v; }
export function drawTable(theme) {
  const N = 1024, v = A.canvas(N, N), c = v.getContext('2d'), t = theme.table, r = rng(theme.id + 'table'); box(c, 0, 0, N, N, t.a);
  if (t.kind === 'wood' || t.kind === 'plank') { const n = t.kind === 'plank' ? 7 : 5; for (let i = 0; i < n; i++) { const x = i * N / n, w = N / n; clip(c, () => c.rect(x, 0, w, N), () => { box(c, x, 0, w, N, mix(t.a, t.b, .15 + r() * .4)); const kx = x + r() * w, ky = r() * N; for (let j = 0; j < 80; j++) { const gx = x + j / 80 * w; c.beginPath(); for (let y = 0; y <= N; y += 32) { const d = Math.exp(-((y - ky) ** 2) / 9000) * 26 * Math.sign(gx - kx) * Math.exp(-Math.abs(gx - kx) / 60); c.lineTo(gx + d + Math.sin(y * .006 + i * 2) * 7, y); } c.strokeStyle = alpha(r() < .5 ? t.b : light(t.a, .15), .12 + r() * .3); c.lineWidth = .8 + r() * 2.4; c.stroke(); } if (r() < .7) oval(c, kx, ky, 9, 18, alpha(dark(t.b, .4), .7)); }); box(c, x, 0, 3, N, 'rgba(0,0,0,.5)'); box(c, x + 3, 0, 2, N, 'rgba(255,230,190,.12)'); } }
  if (t.kind === 'gloss') { box(c, 0, 0, N, N, lin(c, 0, 0, N, N, t.a, t.b)); for (let i = 0; i < 26; i++) for (let j = 0; j < 26; j++) disc(c, 20 + i * 40, 20 + j * 40, 3, '#7dffcf33'); for (let i = 0; i < 16; i++) at(c, r() * N, r() * N, .5 + r() * .5, r() * 6, () => glyph(c, ['cursor', 'spin', 'toast', 'sock'][i % 4], 0, 0, 120, '#ffffff14')); }
  if (t.kind === 'deco') { for (let q = 0; q < 24; q++) at(c, N / 2, N / 2, 1, q / 24 * TAU, () => { poly(c, [[-5, -150], [5, -150], [40, -720], [-40, -720]], q % 2 ? '#262428' : '#121113'); path(c, 'M0-150V-720', null, '#c9a24a77', 3); }); for (const q of [140, 152, 330, 338, 440]) disc(c, N / 2, N / 2, q, null, '#c9a24a', q > 400 ? 6 : 3); }
  if (t.kind === 'map') { box(c, 0, 0, N, N, rad(c, 512, 512, 700, light(t.a, .2), t.a, t.b)); for (let i = 0; i < 12; i++) { let px = [], cx = r() * N, cy = r() * N, z = 50 + r() * 120; for (let a = 0; a < TAU; a += .25) px.push([cx + Math.cos(a) * z * (.7 + r() * .5), cy + Math.sin(a) * z * (.6 + r() * .5)]); poly(c, px, '#a8854e66', '#6e4a24', 2.4); poly(c, px.map(([x, y]) => [cx + (x - cx) * 1.1, cy + (y - cy) * 1.1]), null, '#6e4a2455', 1.4); } for (let i = 0; i < 9; i++) { box(c, i * 128, 0, 1.5, N, '#6e4a2444'); box(c, 0, i * 128, N, 1.5, '#6e4a2444'); } c.setLineDash([14, 10]); path(c, 'M80 800Q300 500 480 620T900 200', null, '#a8302a', 5); c.setLineDash([]); }
  if (t.kind === 'tile') { for (let i = 0; i < 26; i++) for (let j = 0; j < 26; j++) { const x = i * 40, y = j * 40; box(c, x, y, 40, 40, '#083a5c'); rr(c, x + 2, y + 2, 36, 36, 5, lin(c, x, y, x + 36, y + 36, light(mix(t.a, t.b, r()), .15), mix(t.a, t.b, r()))); } for (let i = 0; i < 46; i++) { let x = r() * N, y = r() * N; c.beginPath(); c.moveTo(x, y); for (let q = 0; q < 6; q++) c.quadraticCurveTo(x += (r() - .5) * 90, y += (r() - .5) * 90, x += (r() - .5) * 90, y += (r() - .5) * 90); c.strokeStyle = 'rgba(210,255,255,.22)'; c.lineWidth = 3 + r() * 5; c.stroke(); } }
  grain(c, N, N, .25); return v;
}
