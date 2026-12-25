import { MODES, KIND, newGame, act, bot, legal, face, top, canPlay, canCharge, needsCharge, needsSuit, needsTarget, alive } from './engine.js';
import { THEMES, GLYPH, drawBack, drawAvatar } from './themes.js';
import { ICON } from './art.js';
import { Table } from './table.js';
import { dare } from './dares.js';
import { sfx, setSound, voice, wake } from './sound.js';

const $ = id => document.getElementById(id), body = document.body, wait = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const svg = d => `<svg viewBox="0 0 100 100" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('wick.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { v === null ? localStorage.removeItem('wick.' + k) : localStorage.setItem('wick.' + k, JSON.stringify(v)); } catch { } } };
const LEVELS = [['Gentle', 'Plays almost at random and rarely spots a bluff.'], ['Canny', 'Plays sensibly, but slips up now and then.'], ['Ruthless', 'Counts cards, saves its powers and reads your bluffs. Never peeks.']];
const cfg = { mode: 'firstlight', theme: 'moth', who: 'bots', num: 2, lvl: 1, sound: true, fast: false, adult: false, names: ['', '', '', ''], ...store.get('cfg', {}) };
const save = () => store.set('cfg', cfg);
let table, theme, G = null, tok = 0;

// ---------- theme ----------
async function useTheme(id) {
  theme = THEMES.find(t => t.id === id) || THEMES[0]; if (theme.adult && !cfg.adult) theme = THEMES[0]; cfg.theme = theme.id; save();
  const r = document.documentElement.style, u = theme.ui; r.setProperty('--bg', u.bg); r.setProperty('--panel', u.panel); r.setProperty('--ink', u.ink); r.setProperty('--acc', u.acc); r.setProperty('--on', u.on); r.setProperty('--font', `"${theme.font}"`);
  document.querySelector('[name=theme-color]').content = u.bg; $('mood').textContent = theme.mood; voice(theme);
  await Promise.all([`40px "${theme.font}"`, '40px Outfit', '40px Limelight'].map(f => document.fonts.load(f).catch(() => { })));
  table.setTheme(theme);
}

// ---------- home ----------
const MODE_ICON = { firstlight: 'prism', eclipse: 'eclipse', avalanche: 'slide', kaleido: 'echo', charge: 'bolt', dares: 'dare', smoke: 'storm' };
function radios(el, items, cur, fn) {
  el.innerHTML = items.map(([v, h]) => `<button role="radio" data-v="${v}" aria-checked="${v == cur}">${h}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; sfx('tap'); fn(b.dataset.v, b); };
}
const mark = (el, v) => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', b.dataset.v == v));
function home() {
  radios($('modes'), Object.entries(MODES).map(([k, m]) => [k, `${svg(ICON[MODE_ICON[k]])}<b>${m.name}</b><span>${m.blurb}</span>`]), cfg.mode, (v, b) => { cfg.mode = v; save(); mark($('modes'), v); b.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' }); demo(); });
  radios($('themes'), THEMES.map(t => [t.id, `${esc(t.name)}`]), cfg.theme, async v => { const t = THEMES.find(x => x.id === v); if (t.adult && !cfg.adult && !await gate()) return; mark($('themes'), v); await useTheme(v); demo(); });
  $('themes').querySelectorAll('button').forEach((b, i) => { const c = document.createElement('canvas'); c.width = 128; c.height = 192; b.prepend(c); });
  setup(); requestAnimationFrame(() => { for (const id of ['modes', 'themes']) { const b = $(id).querySelector('[aria-checked=true]'); if (b) $(id).scrollLeft = b.offsetLeft - 18; } });
}
async function thumbs() { const bs = $('themes').querySelectorAll('canvas'); for (let i = 0; i < THEMES.length; i++) { await document.fonts.load(`40px "${THEMES[i].font}"`).catch(() => { }); await wait(0); bs[i].getContext('2d').drawImage(drawBack(THEMES[i]), 0, 0, 128, 192); } }
function setup() {
  const pass = cfg.who === 'pass'; $('l-n').textContent = pass ? 'Players' : 'Rivals'; $('r-lvl').hidden = $('lvl-note').hidden = pass;
  radios($('who'), [['bots', 'Against bots'], ['pass', 'Pass the phone']], cfg.who, v => { cfg.who = v; save(); setup(); });
  radios($('num'), [1, 2, 3].map(n => [n, pass ? n + 1 : n]), cfg.num, v => { cfg.num = +v; save(); mark($('num'), v); });
  radios($('lvl'), LEVELS.map((l, i) => [i, l[0]]), cfg.lvl, v => { cfg.lvl = +v; save(); mark($('lvl'), v); $('lvl-note').textContent = LEVELS[v][1]; });
  $('lvl-note').textContent = LEVELS[cfg.lvl][1]; $('resume').hidden = !store.get('game');
}
function showHome() { tok++; G = null; body.className = 'ready home'; $('hud').hidden = true; $('sheet').hidden = false; table.shiftTo = .2; setup(); demo(); }
// Bots play quietly behind the menu to show the world off.
async function demo() {
  const me = ++tok; table.clear(); table.isNight = false; table.nightTo = 0; const S = newGame({ mode: cfg.mode, players: [0, 1, 2].map(i => ({ name: '' + i })) }); const opt = { view: 0, show: false }; table.setSuit(S.suit >= 0 ? theme.suits[S.suit].c : theme.ui.acc, S.dir); table.sync(S, opt); await wait(2600);
  while (me === tok && S.phase !== 'over') { const n = S.night; act(S, bot(S, 1)); if (S.night !== n) table.eclipse(S.night); table.setSuit(S.suit >= 0 ? theme.suits[S.suit].c : theme.ui.acc, S.dir); table.sync(S, opt); await wait(1900); }
  if (me === tok) demo();
}

// ---------- dialogs ----------
let closeModal = null;
function modal(html, { dismiss } = {}) {
  return new Promise(res => {
    closeModal?.(null); const was = document.activeElement; $('card').innerHTML = html; $('modal').hidden = false; $('card').focus({ preventScroll: true });
    const done = v => { closeModal = null; $('modal').hidden = true; $('modal').onclick = null; was?.focus?.({ preventScroll: true }); res(v); }; closeModal = done;
    $('modal').onclick = e => { const b = e.target.closest('[data-r]'); if (b) { sfx('tap'); done(b.dataset.r); } else if (dismiss && e.target === $('modal')) done(null); };
  });
}
addEventListener('keydown', e => { if (e.key === 'Escape' && $('card').querySelector('[data-esc]')) $('card').querySelector('[data-esc]').click(); });
async function gate() { const r = await modal(`<h3>Adults only</h3><p>After Dark Pool Club is a cheeky party table for people aged 18 and over. Expect flirty lines and nosy dares. Nothing explicit.</p><div class="btns"><button class="main" data-r="y">I am 18 or older</button><button class="ghost" data-r="n" data-esc>Take me back</button></div>`); if (r === 'y') { cfg.adult = true; save(); return true; } return false; }
function rules(mode = cfg.mode) {
  const m = MODES[mode], K = { firstlight: 'hush turn toll echo prism storm', eclipse: 'hush turn toll echo prism storm blackout eclipse', avalanche: 'hush turn toll echo prism shovel slide trade', kaleido: 'drift hush turn toll pinch trade echo gift', charge: 'hush turn toll echo prism storm bolt', dares: 'hush turn toll echo prism storm dare spot', smoke: 'prism' }[mode].split(' ');
  const wick = mode === 'smoke' ? '' : '<li>Down to one card? Tap <b>Wick!</b> before a rival catches you, or take 2.</li>';
  return modal(`<h3>${m.name}</h3><p>${m.blurb}</p><h3 style="font-size:21px;margin-top:16px">How it plays</h3><ol>${m.rules.map(r => `<li>${r}</li>`).join('')}${wick}</ol><h3 style="font-size:21px">Powers in this deck</h3><div class="legend">${K.map(k => svg(ICON[k]) + `<span><b>${k === 'bolt' ? 'Bolt' : KIND[k][0]}</b><br>${k === 'bolt' ? 'Can be charged with a spark' : mode === 'smoke' ? 'Always counts as the truth' : KIND[k][1]}</span>`).join('')}</div><p style="margin-top:16px">Tap a card to lift it, then tap it again or swipe up to play. Tap the box to take a card.</p><div class="btns"><button class="main" data-r="ok" data-esc>Got it</button></div>`, { dismiss: true });
}
async function settings() {
  const p = modal(`<h3>Settings</h3><label>Sound<input type="checkbox" id="s-snd" ${cfg.sound ? 'checked' : ''}></label><label>Faster play<input type="checkbox" id="s-fast" ${cfg.fast ? 'checked' : ''}></label>${cfg.adult ? `<label>18+ world unlocked<input type="checkbox" id="s-ad" checked></label>` : ''}<p style="margin:10px 0 2px">Names for pass the phone</p>${[0, 1, 2, 3].map(i => `<label for="nm${i}">Player ${i + 1}<input type="text" id="nm${i}" maxlength="12" autocomplete="off" value="${esc(cfg.names[i] || '')}" placeholder="Player ${i + 1}"></label>`).join('')}<div class="btns"><button class="main" data-r="ok" data-esc>Done</button></div>`);
  $('card').oninput = async e => { const t = e.target; if (t.id === 's-snd') { cfg.sound = t.checked; setSound(cfg.sound); } if (t.id === 's-fast') { cfg.fast = t.checked; table.speed = cfg.fast ? 1.6 : 1; } if (t.id.startsWith('nm')) cfg.names[+t.id[2]] = t.value; if (t.id === 's-ad') { cfg.adult = t.checked; if (!cfg.adult && theme.adult) { mark($('themes'), 'moth'); await useTheme('moth'); if (!G) demo(); else render(); } } save(); };
  await p; $('card').oninput = null;
}

// ---------- game ----------
const T = ms => ms / (cfg.fast ? 1.6 : 1);
const actor = S => S.phase === 'dare' ? S.dare.p : S.turn;
const nm = p => G.S.players[p].name, mine = () => G.view === actor(G.S) && G.S.players[G.view].human && G.show;
const solo = () => G.who === 'bots';
const V = (p, you, they) => solo() && p === 0 ? `You ${you}` : `${nm(p)} ${they}`;
function begin(saved) {
  tok++; wake(); let S;
  if (saved) { S = saved.S; Object.assign(cfg, { mode: S.mode, lvl: saved.lvl, who: saved.who }); }
  else { const pass = cfg.who === 'pass'; S = newGame({ mode: cfg.mode, players: Array.from({ length: cfg.num + 1 }, (_, i) => pass ? { name: cfg.names[i]?.trim() || `Player ${i + 1}`, human: true } : i ? { name: theme.bots[i - 1] } : { name: 'You', human: true }) }); }
  G = { S, who: saved ? saved.who : cfg.who, lvl: saved ? saved.lvl : cfg.lvl, view: 0, show: false, lifted: -1, picked: new Set(), busy: true };
  if (solo()) G.show = true; else G.view = actor(S);
  body.className = 'ready playing'; $('sheet').hidden = true; $('hud').hidden = false; table.shiftTo = 0; table.speed = cfg.fast ? 1.6 : 1; table.clear(); table.isNight = S.night; table.nightTo = S.night ? 1 : 0; seats(); render(); sfx('deal'); keep();
  const me = tok; wait(T(saved ? 700 : 1900)).then(() => { if (me === tok) { if (!saved) toast(solo() && S.turn === 0 ? 'You go first' : `${nm(S.turn)} goes first`); next(); } });
}
const keep = () => store.set('game', G && G.S.phase !== 'over' ? { S: G.S, who: G.who, lvl: G.lvl, theme: theme.id } : null);
function seats() {
  const S = G.S; $('seats').innerHTML = ''; G.chips = {};
  S.players.forEach((P, p) => { if (p === G.view) return; const d = document.createElement('div'); d.className = 'seat'; d.innerHTML = `<i><em></em></i><span>${esc(P.name)}</span>`; const a = drawAvatar(theme, (p + 2) % 3); d.firstChild.prepend(a); $('seats').append(d); G.chips[p] = d; });
}
const sorted = S => [...S.players[G.view].hand].sort((a, b) => { const x = face(S, a), y = face(S, b); return (x.s < 0 ? 9 : x.s) - (y.s < 0 ? 9 : y.s) || (x.k === 'num' ? 0 : 1) - (y.k === 'num' ? 0 : 1) || x.k.localeCompare(y.k) || x.v - y.v; });
function render(S = G.S, extra = {}) {
  const live = S === G.S && mine() && !G.busy && ['turn', 'drawn'].includes(S.phase), L = live ? new Set(legal(S, G.view).map(c => c.id)) : null; G.legal = L; G.order = sorted(S);
  table.setSuit(S.suit >= 0 ? theme.suits[S.suit].c : theme.ui.acc, S.dir);
  table.sync(S, { view: G.view, show: G.show, order: G.order, legal: L, lifted: G.lifted, picked: G.picked, ...extra }); hud(S, live);
}
function hud(S, live) {
  const st = theme.suits[S.suit], a = actor(S);
  $('suit').hidden = S.mode === 'kaleido'; if (st) { $('suit').style.background = st.c; $('suit').innerHTML = svg(GLYPH[st.g]) + `<span>${st.n}${S.mode === 'smoke' ? `<br><small>next: ${theme.suits[S.next].n}</small>` : ''}</span>`; $('suit').setAttribute('aria-label', 'Suit in play: ' + st.n); }
  for (const p in G.chips) { const P = S.players[p], d = G.chips[p], n = S.players.length, [x, y] = table.screen(table.seatOf(+p).setY(1.12)); d.style.left = Math.max(48, Math.min(innerWidth - 48, x)) + 'px'; d.style.top = Math.max(y, 150) + 'px'; d.className = 'seat' + (a == p && S.phase !== 'over' ? ' on' : '') + (P.out ? ' out' : '') + (P.hand.length <= 2 && !P.out ? ' low' : ''); d.querySelector('em').textContent = P.out ? '×' : P.hand.length; d.querySelector('span').textContent = P.name + (S.mode === 'charge' ? ' ' + '⚡\uFE0E'.repeat(P.sparks) : ''); d.setAttribute('aria-label', `${P.name}, ${P.hand.length} cards`); let b = d.querySelector('button'); const c = S.open == p && G.show; if (c && !b) { b = document.createElement('button'); b.textContent = 'Catch!'; b.setAttribute('aria-label', 'Catch ' + P.name); b.onclick = () => catchThem(G.view); d.append(b); } else if (!c && b) b.remove(); }
  $('drift').hidden = !S.drift; if (S.drift) { const [x, y] = table.screen(table.ring.position.clone().setY(.4)); $('drift').textContent = 'Drift ' + S.drift; $('drift').style.left = x + 'px'; $('drift').style.top = y - 70 + 'px'; }
  bar(S, live);
  $('a11y').innerHTML = live ? G.order.map(c => { const f = face(S, c); return `<button data-id="${c.id}">${say(f)}${G.legal.has(c.id) ? '' : ', cannot be played'}</button>`; }).join('') : '';
}
const say = f => `${f.k === 'num' ? f.v : KIND[f.k][0] + (f.k === 'toll' ? ' ' + f.v : '')}${f.s >= 0 ? ' of ' + theme.suits[f.s].n : ''}${f.b ? ', bolt' : ''}`;
function bar(S, live) {
  const P = S.players[G.view], B = []; const t = Math.min(...G.order.map((c, i) => { const h = table.handSpot(i, G.order.length, 1); return table.screen(h.p.clone().add(new h.p.constructor(0, h.s * .75, 0).applyQuaternion(table.cam.quaternion)))[1]; }), innerHeight - 90); $('bar').style.top = t - 12 + 'px'; $('toast').style.top = (t - 84) + 'px';
  if (live) {
    if (S.mode === 'smoke') B.push(G.picked.size ? `<button class="main" data-a="claim">Claim ${G.picked.size} ${theme.suits[S.suit].n}</button>` : `<p>Pick 1 to 3 cards to pass off as ${theme.suits[S.suit].n}</p>`);
    else {
      if (S.phase === 'drawn') B.push('<button data-a="pass">Keep it</button>'); else B.push(`<button data-a="draw" class="${G.legal.size ? '' : 'main'}">${S.drift ? `Take all ${S.drift}` : 'Take a card'}</button>`);
      if (G.lifted >= 0) { const c = P.hand.find(x => x.id === G.lifted); B.unshift(`<button class="main" data-a="play">Play ${esc(say(face(S, c)).split(',')[0])}</button>`); }
    }
  }
  if (S.mode !== 'smoke' && G.show && P.human && (S.open === G.view || (live && P.hand.length === 2 && G.legal.size && !P.called))) B.push(`<button class="main ${S.open === G.view ? 'hot' : ''}" data-a="wick">Wick!</button>`);
  if (S.mode === 'charge' && G.show) B.push(`<p>${P.sparks} spark${P.sparks === 1 ? '' : 's'}</p>`);
  $('bar').innerHTML = B.join('');
}
let toastT; function toast(s, ms = 1500) { $('toast').textContent = s; $('live').textContent = s; $('toast').classList.remove('on'); void $('toast').offsetWidth; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), T(ms)); }

// Run one action, then play its events back in order.
async function run(a) {
  const me = tok, S = G.S, before = JSON.parse(JSON.stringify(S)), ev = act(S, a); if (!ev.length) return; G.busy = true; G.lifted = -1; G.picked = new Set(); keep();
  const has = k => ev.find(e => e.e === k), alivef = () => me === tok; const pl = has('play');
  if (pl) { // first the card travels, then its effect happens
    const P = before.players[pl.p], i = P.hand.findIndex(c => c.id === pl.id); before.pile.push(P.hand.splice(i, 1)[0]); before.turn = pl.p; before.open = -1; if (pl.suit >= 0 && !has('eclipse')) before.suit = pl.suit; render(before); await wait(T(700)); if (!alivef()) return;
  }
  const rv = has('reveal'); if (rv) { toast(`${V(rv.by, 'call', 'calls')} Smoke!`); sfx('smoke'); await wait(T(700)); if (!alivef()) return; before.claim = null; render(before, { reveal: new Set(rv.ids) }); await wait(T(1000)); if (!alivef()) return; toast(rv.lie ? `${V(rv.p, 'were', 'was')} lying` : `${V(rv.p, 'told', 'told')} the truth`, 1700); sfx(rv.lie ? 'bad' : 'power'); table.shakeIt(.4); await wait(T(1700)); if (!alivef()) return; }
  if (has('eclipse')) { table.eclipse(S.night); sfx('eclipse'); }
  render();
  for (const e of ev) {
    const m = tell(e, pl); if (m) { toast(m[0]); if (m[1]) sfx(m[1]); await wait(T(m[2] || 750)); if (!alivef()) return; }
  }
  await wait(T(260)); if (!alivef()) return; next();
}
function tell(e, pl) {
  const S = G.S, n = e.ids?.length;
  switch (e.e) {
    case 'play': return e.wild && S.mode !== 'kaleido' && e.suit >= 0 ? [`${V(e.p, 'name', 'names')} ${theme.suits[e.suit].n}`, 'power'] : e.charged ? [`${V(e.p, 'charge', 'charges')} it up`, 'power'] : null;
    case 'hush': return [`${V(e.p, 'miss', 'misses')} a turn`, 'power']; case 'dir': return ['About-face!', 'power']; case 'again': return [`Encore! ${V(e.p, 'go', 'goes')} again`, 'power']; case 'blackout': table.shakeIt(.4); return [`Blackout! ${V(e.p, 'go', 'goes')} again`, 'bad'];
    case 'take': if (!n) return null; if (e.why !== 'draw') table.shakeIt(Math.min(1, n * .08)); return e.why === 'draw' ? (solo() && e.p === 0 ? null : [`${V(e.p, 'take', 'takes')} a card`, 'take', 420]) : [`${V(e.p, 'take', 'takes')} ${n}`, n > 1 ? 'bad' : 'take', 800];
    case 'drift': return [`The drift grows to ${e.n}`, 'bad']; case 'buried': table.shakeIt(1); return [`${V(e.p, 'are', 'is')} buried!`, 'bad', 1400];
    case 'eclipse': return [e.night ? 'Night falls' : 'Day breaks', null, 1100]; case 'trade': return [`${V(e.p, 'swap', 'swaps')} hands with ${solo() && e.q === 0 ? 'you' : nm(e.q)}`, 'power', 1100]; case 'gift': return [`A gift for ${solo() && e.q === 0 ? 'you' : nm(e.q)}`, 'power'];
    case 'bin': return [`${V(e.p, 'bin', 'bins')} ${n}`, 'power']; case 'call': return [`${solo() && e.p === 0 ? '' : nm(e.p) + ': '}Wick!`, 'wick', 700]; case 'catch': return [`${solo() && e.p === 0 ? 'You were' : nm(e.p) + ' was'} caught!`, 'bad'];
    case 'claim': return [`${V(e.p, 'claim', 'claims')} ${e.n} ${theme.suits[e.suit].n}`, 'tap', 1000]; case 'trust': return null; case 'dared': return [e.did ? `${V(e.p, 'did', 'did')} it!` : `${V(e.p, 'refuse', 'refuses')}`, e.did ? 'power' : 'bad']; case 'burnout': return ['The lamp burns out', 'bad', 1300]; case 'reshuffle': return ['Shuffling the pile back in', 'deal', 600];
  }
}
async function next() {
  const me = tok, S = G.S; G.busy = false; if (S.phase === 'over' || (solo() && S.players[0].out)) return finish(); const a = actor(S), P = S.players[a];
  if (S.open >= 0 && S.players[S.open].human && solo()) { G.busy = true; render(); const o = S.open; await wait(T(2000)); if (me !== tok) return; if (S.open === o && Math.random() < [.35, .7, .95][G.lvl]) { return run({ t: 'catch', by: 1 }); } G.busy = false; }
  if (!P.human) {
    if (S.phase === 'dare') toast(dare(theme.id, S.dare.i), 2600); render(); const open = S.open >= 0; await wait(T(S.phase === 'dare' ? 2900 : open ? 2100 : 650 + Math.random() * 650)); if (me !== tok) return; return run(bot(S, G.lvl));
  }
  if (G.view !== a) { G.view = a; G.show = false; seats(); render(); await modal(`<h3>Pass the phone to ${esc(P.name)}</h3><p>No peeking, everyone else.</p><div class="btns"><button class="main" data-r="ok">I am ${esc(P.name)}</button></div>`); if (me !== tok) return; }
  else if (!G.show) { await modal(`<h3>${esc(P.name)}, you are up</h3><p>Make sure nobody else can see.</p><div class="btns"><button class="main" data-r="ok">Show my cards</button></div>`); if (me !== tok) return; }
  G.show = true; render(); 
  if (S.phase === 'judge') { const c = S.claim, h = S.players[a].hand.filter(x => x.s === c.suit).length; $('bar').innerHTML = `<p>${esc(nm(c.p))} says: ${c.n} ${theme.suits[c.suit].n}. You hold ${h}.</p><button data-a="trust">Let it pass</button><button class="main" data-a="smoke">Call Smoke</button>`; return; }
  if (S.phase === 'dare') { const r = await modal(`<h3>${esc(S.dare.by === 0 && solo() ? 'You' : nm(S.dare.by))} dared you</h3><p class="big">${esc(dare(theme.id, S.dare.i))}</p><p>Do it and bin a random card, or refuse and take 3.</p><div class="btns"><button class="main" data-r="y">Done it</button><button class="ghost" data-r="n">No chance, give me 3</button></div>`); if (me !== tok) return; return run({ t: 'dare', did: r === 'y' }); }
  if (S.phase === 'turn' && S.turns !== G.last) { G.last = S.turns; toast(solo() ? 'Your turn' : `${P.name}'s turn`, 900); sfx('turn'); }
}
async function catchThem(by) { if (!G || G.S.open < 0) return; tok++; await run({ t: 'catch', by }); }
async function finish() {
  const S = G.S, w = S.winner, won = solo() ? w === 0 : true, sunk = w < 0, st = store.get('stats', {}); store.set('game', null); render(); sfx(won ? 'win' : 'lose');
  for (let i = 0; i < (won ? 6 : 1); i++) setTimeout(() => table.burst({ x: (Math.random() - .5) * 4, y: .3, z: -1.5 + Math.random() * 2 }, 34, theme.suits[i % 4].c, 1.7), i * 220);
  let line = ''; if (solo()) { const m = st[S.mode] ||= { p: 0, w: 0, s: 0 }; m.p++; if (won) { m.w++; m.s++; } else m.s = 0; store.set('stats', st); line = `${MODES[S.mode].name}: ${m.w} won of ${m.p}${m.s > 1 ? `, ${m.s} in a row` : ''}.`; }
  const me = tok; await wait(1500); if (me !== tok) return;
  const r = await modal(`<h3>${sunk ? 'You are buried' : solo() && won ? 'You win!' : esc(nm(w)) + ' wins!'}</h3><p>${solo() ? won ? 'Last candle standing. The table is yours.' : 'Your candle goes out. Light another?' : 'Everyone else, sharpen up.'} ${line}</p><div class="btns"><button class="main" data-r="a">Play again</button><button class="ghost" data-r="m">Back to the menu</button></div>`); if (me !== tok) return; r === 'a' ? begin() : showHome();
}

// ---------- your moves ----------
async function playCard(id) {
  const S = G.S; if (G.busy || !mine()) return; const c = S.players[G.view].hand.find(x => x.id === id); if (!c) return; if (!G.legal?.has(id)) return nope(id);
  const f = face(S, c), a = { t: 'play', id }, me = tok; G.busy = true; const back = () => { if (me === tok) { G.busy = false; render(); } };
  if (canCharge(S, c, G.view) && !needsCharge(S, c, G.view) && f.k !== 'num') { const r = await modal(`<h3>${KIND[f.k][0]}</h3><p>Spend a spark to charge it? You have ${S.players[G.view].sparks}.</p><div class="btns"><button class="main" data-r="y">Charged: ${{ toll: 'they take 4', hush: 'silence two players', turn: 'turn, then go again' }[f.k]}</button><button class="ghost" data-r="n">Plain: ${{ toll: 'they take 2', hush: 'silence one player', turn: 'just turn' }[f.k]}</button></div>`, { dismiss: true }); if (r === null) return back(); a.charged = r === 'y'; }
  if (needsSuit(S, c)) { const r = await modal(`<h3>Name a suit</h3><div class="two">${theme.suits.map((s, i) => `<button class="pick" data-r="${i}" style="background:${s.c}">${svg(GLYPH[s.g])}${s.n}</button>`).join('')}</div>`, { dismiss: true }); if (r === null) return back(); a.suit = +r; }
  if (needsTarget(S, c)) { const p = modal(`<h3>${{ trade: 'Swap hands with', pinch: 'Who takes 3?', gift: 'Give a card to', spot: 'Who gets the dare?' }[f.k]}</h3><div class="two">${alive(S).filter(i => i !== G.view).map(i => `<button class="pick who" data-r="${i}"><i></i>${esc(nm(i))}<small>${S.players[i].hand.length} cards</small></button>`).join('')}</div>`, { dismiss: true }); $('card').querySelectorAll('.who').forEach(b => b.querySelector('i').replaceWith(drawAvatar(theme, (+b.dataset.r + 2) % 3))); const r = await p; if (r === null) return back(); a.target = +r; }
  if (me !== tok) return; run(a);
}
function nope(id) { sfx('no'); const c = table.cards.get(id); if (c) { c.g.position.x += .06; c.t = 0; c.p0.copy(c.g.position); c.q0.copy(c.q1); c.s0 = c.s1; c.d = .25; c.style = 'glide0'; } const S = G.S; toast(S.drift ? 'Answer the drift with a Toll, or take it' : S.phase === 'drawn' ? 'Only the card you just took' : S.mode === 'kaleido' ? 'Same power as the top card' : `Match ${theme.suits[S.suit].n} or the top card`, 1300); }
function doBar(k) {
  if (!G) return; const S = G.S;
  if (k === 'wick') { const ev = act(S, { t: 'call', p: G.view }); if (ev.length) { toast('Wick!'); sfx('wick'); table.burst({ x: 0, y: .5, z: 1 }, 26, theme.ui.acc, 1.4); keep(); render(); } return; }
  if (G.busy || !mine()) return; if (k === 'play') return playCard(G.lifted); if (k === 'claim') return run({ t: 'claim', ids: [...G.picked] }); run({ t: k });
}
$('bar').onclick = e => { const b = e.target.closest('[data-a]'); if (b) doBar(b.dataset.a); };
$('a11y').onclick = e => { const b = e.target.closest('button'); if (b) tapCard(+b.dataset.id); };
function tapCard(id) {
  if (G.busy || !mine()) return; const S = G.S; if (!['turn', 'drawn'].includes(S.phase)) return;
  if (S.mode === 'smoke') { G.picked.has(id) ? G.picked.delete(id) : G.picked.size < 3 ? G.picked.add(id) : sfx('no'); sfx('tap'); return render(); }
  if (G.lifted === id) return playCard(id); if (!G.legal.has(id)) return nope(id); G.lifted = id; sfx('tap'); render();
}
let pd = null; const gl = $('gl');
gl.addEventListener('pointerdown', e => { wake(); if (!G) return; pd = { x: e.clientX, y: e.clientY, h: table.pick(e.clientX, e.clientY) }; });
gl.addEventListener('pointerup', e => {
  if (!pd || !G) return; const dy = e.clientY - pd.y, h = pd.h; pd = null;
  if (h?.card !== undefined) { if (dy < -45 && G.S.mode !== 'smoke') return playCard(h.card); if (Math.abs(dy) < 30) tapCard(h.card); }
  else if (h?.deck && !G.busy && mine() && G.S.phase === 'turn' && G.S.mode !== 'smoke') run({ t: 'draw' }); else if (G.lifted >= 0) { G.lifted = -1; render(); }
});
$('start').onclick = () => begin(); $('resume').onclick = async () => { const g = store.get('game'); if (!g) return; if (g.theme !== theme.id) { await useTheme(g.theme); mark($('themes'), theme.id); } mark($('modes'), g.S.mode); begin(g); };
$('b-rules').onclick = () => rules(); $('b-set').onclick = settings;
$('b-menu').onclick = async () => { // the table waits while this is open only on your own turn; bots keep their pace
  const r = await modal(`<h3>Paused</h3><p>Your game is saved as you go.</p><div class="btns"><button class="main" data-r="b" data-esc>Back to the table</button><button class="ghost" data-r="r">How to play ${MODES[G.S.mode].name}</button><button class="ghost" data-r="s">Settings</button><button class="ghost" data-r="q">Leave the table</button></div>`, { dismiss: true });
  if (r === 'q') return showHome(); if (r === 'r') await rules(G.S.mode); if (r === 's') await settings(); G && resumeAfterPause();
};
// Opening the menu can close a question that was on screen, so ask it again.
function resumeAfterPause() { const S = G.S; if (!G.busy && S.players[actor(S)].human) next(); }

function fit() { const p = getComputedStyle(document.documentElement).getPropertyValue('--b'); const d = document.createElement('div'); d.style.cssText = 'position:fixed;height:env(safe-area-inset-bottom,0px)'; body.append(d); const sb = d.offsetHeight; d.remove(); table.resize(innerWidth, innerHeight, sb); if (G) render(); }
addEventListener('resize', fit); document.addEventListener('visibilitychange', () => { table.running = !document.hidden; });

(async () => {
  try { table = new Table(gl); } catch { $('mood').textContent = 'This game needs WebGL graphics, which this browser has turned off.'; return; }
  table.shiftTo = table.shift = .2; table.onLand = () => sfx('land', Math.random() * 7 | 0); setSound(cfg.sound); await useTheme(cfg.theme); home(); fit(); $('sheet').hidden = false; body.classList.add('ready'); table.start(); demo(); thumbs();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => { });
  window.game = { get G() { return G; }, table, run, begin, cfg, poke: next };
})();
