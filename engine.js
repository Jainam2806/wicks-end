// Wick's End rules engine. State is plain JSON, so a game can be saved and resumed.
// Every action returns a list of events that the table plays back as animation.

export const MODES = {
  firstlight: {
    name: 'First Light', tag: 'The classic race', deal: 7,
    blurb: 'Match the suit or the number. First empty hand wins.',
    rules: ['Play a card that shares the suit, number or power of the top card. Lantern cards go on anything.',
      'Nothing to play? Take one from the box. You may play it straight away.',
      'Hush makes the next player miss a turn. About-face sends play the other way. Toll 2 hands over two cards and costs a turn. Encore lets you go again.',
      'Lantern lets you name the suit. Cloudburst does too, and everyone else takes a card.']
  },
  eclipse: {
    name: 'Eclipse', tag: 'Two-sided deck', deal: 7,
    blurb: 'Every card hides a harsher night side. One card turns the whole table over.',
    rules: ['Plays like First Light, but each card has a day face and a night face.',
      'When someone plays an Eclipse, every hand, the box and the pile all turn over at once.',
      'At night, Toll is 4, Cloudburst gives everyone else 2 cards, and Blackout silences the whole table so you go again.',
      'Your night hand is a stranger to you. Time your Eclipse for when somebody else is about to win.']
  },
  avalanche: {
    name: 'Avalanche', tag: 'Brutal penalties', deal: 7,
    blurb: 'Tolls pile up until somebody takes the lot. Hold 20 cards and you are buried.',
    rules: ['A Toll starts a snowdrift. The next player must add another Toll of any size or take the whole drift.',
      'If you cannot play, you keep taking cards until you can.',
      'Hold 20 cards or more and you are buried: out of the game. The last one standing also wins.',
      'Shovel bins up to three more cards of its suit. Landslide gives every rival 2. Trade swaps hands with a player you pick.']
  },
  kaleido: {
    name: 'Kaleidoscope', tag: 'Every card is a power', deal: 7,
    blurb: 'No suits, no numbers. Anything goes, except repeating the last trick.',
    rules: ['Every card is a power and you can play any of them, unless it is the same power as the top card.',
      'Pinch makes one player take 3. Gift passes a random card from your hand to someone. Trade swaps two hands.',
      'Drift does nothing at all, which is sometimes exactly what you want.',
      'Only holding the power that is on top? Take a card.']
  },
  charge: {
    name: 'Live Wire', tag: 'Flexible powers', deal: 7,
    blurb: 'Spend sparks to supercharge cards marked with a bolt.',
    rules: ['You start with 2 sparks and can hold 3. You gain one each time you take a card on your own turn.',
      'Cards with a bolt can be played plain, or charged for one spark.',
      'A charged number can be played on any suit. A charged Toll takes 4. A charged Hush silences two players. A charged About-face gives you another turn.',
      'Everything else plays like First Light.']
  },
  dares: {
    name: 'Double Dare', tag: 'Dares or cards', deal: 7,
    blurb: 'Do the dare, or take three cards. Best with real people in the room.',
    rules: ['Plays like First Light, with Dare cards in the deck.',
      'A Dare lands on the next player. Dare anyone lets you choose who gets it, and the suit.',
      'Do the dare and you bin a random card as a reward. Refuse and you take 3.',
      'The table is on its honour. Skip any dare you do not like. Nobody has to explain why.']
  },
  smoke: {
    name: 'Smoke', tag: 'Bluff and get caught', deal: 8,
    blurb: 'Cards go down face hidden. Say what they are. You may be lying.',
    rules: ['The table names a suit, and it changes every turn. You can see which one is next. Put down 1 to 3 cards face down and claim they are all that suit.',
      'The next player lets it pass or calls Smoke.',
      'Caught lying? You take your cards back plus 2 more. Wrongly accused? The caller takes 2, plus one for each card you played.',
      'Lantern cards always count as the truth. Your last card can still be called. After 100 turns the lamp burns out and the smallest hand wins.']
  }
};

export const KIND = {
  hush: ['Hush', 'Next player misses a turn'], turn: ['About-face', 'Play changes direction'],
  toll: ['Toll', 'Next player takes cards'], echo: ['Encore', 'Go again'],
  prism: ['Lantern', 'Name the suit'], storm: ['Cloudburst', 'Name the suit, rivals take cards'],
  eclipse: ['Eclipse', 'Everything turns over'], blackout: ['Blackout', 'Everyone misses. Go again'],
  shovel: ['Shovel', 'Bin 3 more of this suit'], slide: ['Landslide', 'Every rival takes 2'],
  trade: ['Trade', 'Swap hands with someone'], drift: ['Drift', 'Nothing happens'],
  pinch: ['Pinch', 'Pick a player to take 3'], gift: ['Gift', 'Give someone a random card'],
  dare: ['Dare', 'Next player: dare or take 3'], spot: ['Dare anyone', 'Pick a player and a suit']
};

export function rnd(S, n) { // small seeded generator kept in the state
  S.seed = (S.seed + 0x6D2B79F5) | 0;
  let t = Math.imul(S.seed ^ (S.seed >>> 15), 1 | S.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return Math.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * n);
}
function shuffle(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(S, i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; }

function buildDeck(S) {
  const d = [], add = (s, k, v = 0, x = {}) => d.push({ s, k, v, ...x });
  const each = (n, k, v, x) => { for (let s = 0; s < 4; s++) for (let i = 0; i < n; i++) add(s, k, v, x); };
  const free = (n, k, v) => { for (let i = 0; i < n; i++) add(-1, k, v); };
  const nums = n => { for (let v = 1; v <= 9; v++) each(n, 'num', v); };
  const m = S.mode;
  if (m === 'kaleido') {
    [['drift', 14], ['hush', 14], ['turn', 12], ['toll', 16, 2], ['pinch', 12, 3], ['trade', 8], ['echo', 12], ['gift', 12]].forEach(([k, n, v]) => free(n, k, v || 0));
  } else if (m === 'smoke') { nums(2); free(6, 'prism'); }
  else if (m === 'eclipse') {
    nums(2); each(2, 'hush'); each(2, 'toll', 2); each(1, 'turn'); each(1, 'echo'); each(1, 'eclipse'); free(3, 'prism'); free(3, 'storm', 1);
    const n = [], N = (s, k, v = 0) => n.push({ s, k, v });
    for (let s = 0; s < 4; s++) { for (let v = 1; v <= 9; v++) { N(s, 'num', v); N(s, 'num', v); } N(s, 'toll', 4); N(s, 'toll', 4); N(s, 'blackout'); N(s, 'hush'); N(s, 'turn'); N(s, 'eclipse'); N(s, 'echo'); }
    for (let i = 0; i < 3; i++) { N(-1, 'prism'); N(-1, 'storm', 2); }
    shuffle(S, n); d.forEach((c, i) => c.n = n[i]);
  } else {
    nums(m === 'avalanche' ? 1 : 2);
    if (m === 'avalanche') {
      for (let v = 1; v <= 9; v += 2) each(1, 'num', v);
      each(2, 'hush'); each(2, 'turn'); each(2, 'toll', 2); each(2, 'toll', 4); each(1, 'echo'); each(1, 'shovel'); each(1, 'slide', 2); each(1, 'trade');
      free(4, 'toll', 6); free(2, 'toll', 10); free(4, 'prism');
    } else if (m === 'charge') {
      d.forEach((c, i) => { if (c.v % 3 === 0) c.b = 1; });
      each(2, 'hush', 0, { b: 1 }); each(2, 'turn', 0, { b: 1 }); each(2, 'toll', 2, { b: 1 }); each(2, 'echo'); free(3, 'prism'); free(3, 'storm', 1);
    } else {
      each(2, 'hush'); each(2, 'turn'); each(2, 'toll', 2); each(2, 'echo'); free(3, 'prism'); free(3, 'storm', 1);
      if (m === 'dares') { each(3, 'dare'); free(4, 'spot'); }
    }
  }
  d.forEach((c, i) => c.id = i);
  return shuffle(S, d);
}

export const face = (S, c) => (S.night && c.n) ? { ...c.n, id: c.id } : c;
export const top = S => face(S, S.pile[S.pile.length - 1]);
export const alive = S => S.players.map((p, i) => i).filter(i => !S.players[i].out);

export function newGame({ mode, players, seed }) {
  const S = {
    mode, seed: seed ?? (Math.random() * 2 ** 31) | 0, dir: 1, turn: 0, phase: 'turn', drift: 0, night: false, suit: 0,
    players: players.map(p => ({ name: p.name, human: !!p.human, hand: [], out: false, called: false, sparks: 2 })),
    pile: [], drawnId: null, open: -1, claim: null, dare: null, winner: -1, turns: 0
  };
  S.draw = buildDeck(S);
  for (let r = 0; r < MODES[mode].deal; r++) for (const p of S.players) p.hand.push(S.draw.pop());
  if (mode === 'smoke') { S.suit = rnd(S, 4); S.next = (S.suit + 1 + rnd(S, 3)) % 4; }
  else {
    let i = S.draw.length - 1; // the opening card is always a harmless one
    while (S.draw[i].k !== (mode === 'kaleido' ? 'drift' : 'num')) i--;
    S.pile.push(S.draw.splice(i, 1)[0]); S.suit = top(S).s;
  }
  S.turn = rnd(S, S.players.length);
  return S;
}

export function step(S, from, n = 1) {
  let i = from; const N = S.players.length;
  while (n > 0) { i = (i + S.dir + N) % N; if (!S.players[i].out) n--; }
  return i;
}

export function canPlay(S, c0, p = S.turn) {
  const c = face(S, c0), t = S.pile.length ? top(S) : null;
  if (S.mode === 'smoke') return true;
  if (S.phase === 'drawn' && c0.id !== S.drawnId) return false;
  if (S.drift > 0) return c.k === 'toll';
  if (S.mode === 'kaleido') return c.k !== t.k;
  if (c.s < 0 || c.s === S.suit) return true;
  if (c.k === t.k && (c.k !== 'num' ? true : c.v === t.v)) return true;
  return needsCharge(S, c0, p) && S.players[p].sparks > 0;
}
// A bolt number on the wrong suit can only go down charged.
export function needsCharge(S, c, p = S.turn) {
  if (S.mode !== 'charge' || !c.b || c.k !== 'num') return false;
  const t = top(S); return c.s !== S.suit && !(t.k === 'num' && t.v === c.v);
}
export const canCharge = (S, c, p = S.turn) => S.mode === 'charge' && !!c.b && S.players[p].sparks > 0 && (c.k !== 'num' || needsCharge(S, c, p));
export const needsSuit = (S, c0) => { const c = face(S, c0); return c.s < 0 && S.mode !== 'kaleido' && S.mode !== 'smoke'; };
export const needsTarget = (S, c0) => ['trade', 'pinch', 'gift', 'spot'].includes(face(S, c0).k) && alive(S).length > 2;
export const legal = (S, p = S.turn) => S.players[p].hand.filter(c => canPlay(S, c, p));

function take(S, p, n, ev, why) {
  const got = [];
  for (let i = 0; i < n; i++) {
    if (!S.draw.length) {
      const keep = S.mode === 'smoke' ? (S.claim ? S.claim.n : 0) : 1;
      if (S.pile.length <= keep) break;
      S.draw = shuffle(S, S.pile.splice(0, S.pile.length - keep)); ev.push({ e: 'reshuffle' });
    }
    const c = S.draw.pop(); S.players[p].hand.push(c); got.push(c.id);
  }
  if (S.players[p].hand.length > 1) S.players[p].called = false;
  if (S.open === p) S.open = -1;
  ev.push({ e: 'take', p, ids: got, why });
  if (S.mode === 'avalanche' && S.players[p].hand.length >= 20) {
    const P = S.players[p]; P.out = true; S.draw.unshift(...P.hand.splice(0)); ev.push({ e: 'buried', p });
    const a = alive(S); if (a.length === 1) win(S, a[0], ev);
  }
  return got.length;
}
function win(S, p, ev) { if (S.phase === 'over') return; S.phase = 'over'; S.winner = p; ev.push({ e: 'win', p }); }
function advance(S, n, ev) {
  if (S.phase === 'over') return;
  S.turn = step(S, S.turn, n); S.phase = 'turn'; S.drawnId = null; S.turns++;
  if (S.mode === 'smoke') { S.suit = S.next; S.next = (S.suit + 1 + rnd(S, 3)) % 4; }
  ev.push({ e: 'turn', p: S.turn });
}

function burnout(S, ev) { // a long bluffing game ends when the lamp runs out
  if (S.turns < 100) return;
  const a = alive(S).sort((x, y) => S.players[x].hand.length - S.players[y].hand.length);
  ev.push({ e: 'burnout' }); win(S, a[0], ev);
}

export function act(S, a) {
  const ev = [], p = S.turn, P = S.players[p];
  if (S.phase === 'over') return ev;
  if (a.t === 'call') { const q = S.players[a.p ?? p]; if (q.hand.length <= 2) { q.called = true; if (S.open === (a.p ?? p)) S.open = -1; ev.push({ e: 'call', p: a.p ?? p }); } return ev; }
  if (a.t === 'catch') { const o = S.open; if (o >= 0) { S.open = -1; ev.push({ e: 'catch', p: o, by: a.by }); take(S, o, 2, ev, 'caught'); } return ev; }
  if (S.open >= 0 && S.open !== p) S.open = -1; // the next player has moved: too late to catch

  if (S.phase === 'judge') {
    const c = S.claim, L = S.players[c.p];
    if (a.t === 'trust') { ev.push({ e: 'trust', p }); S.claim = null; if (!L.hand.length) win(S, c.p, ev); else { S.phase = 'turn'; ev.push({ e: 'turn', p }); burnout(S, ev); } return ev; }
    if (a.t !== 'smoke') return ev;
    const cards = S.pile.slice(-c.n), lie = cards.some(x => x.s !== c.suit && x.s >= 0);
    ev.push({ e: 'reveal', p: c.p, by: p, lie, ids: cards.map(x => x.id) });
    if (lie) {
      S.pile.splice(-c.n); L.hand.push(...cards); S.claim = null; ev.push({ e: 'back', p: c.p, ids: cards.map(x => x.id) }); take(S, c.p, 2, ev, 'liar');
    } else { take(S, p, 2 + c.n, ev, 'wrong'); S.claim = null; if (!L.hand.length) { win(S, c.p, ev); return ev; } }
    S.phase = 'turn'; ev.push({ e: 'turn', p }); burnout(S, ev); return ev;
  }
  if (S.phase === 'dare') {
    const d = S.dare, D = S.players[d.p]; S.dare = null;
    if (a.did) {
      ev.push({ e: 'dared', p: d.p, did: true });
      if (D.hand.length > 1) { const c = D.hand.splice(rnd(S, D.hand.length), 1)[0]; S.pile.unshift(c); ev.push({ e: 'bin', p: d.p, ids: [c.id] }); if (D.hand.length === 1) D.called = true; }
    } else { ev.push({ e: 'dared', p: d.p, did: false }); take(S, d.p, 3, ev, 'refused'); }
    S.phase = 'turn'; advance(S, 1, ev); return ev;
  }
  if (S.mode === 'smoke') {
    if (a.t !== 'claim' || !a.ids.length || a.ids.length > 3) return ev;
    const cs = a.ids.map(id => P.hand.find(c => c.id === id)); if (cs.some(c => !c)) return ev;
    P.hand = P.hand.filter(c => !a.ids.includes(c.id)); S.pile.push(...cs);
    S.claim = { p, n: cs.length, suit: S.suit }; ev.push({ e: 'claim', p, n: cs.length, suit: S.suit, ids: a.ids });
    advance(S, 1, ev); S.phase = 'judge'; return ev;
  }
  if (a.t === 'draw' && S.phase === 'turn') {
    if (S.drift > 0) { const n = S.drift; S.drift = 0; take(S, p, n, ev, 'drift'); advance(S, 1, ev); return ev; }
    if (S.mode === 'charge' && P.sparks < 3) { P.sparks++; ev.push({ e: 'spark', p, n: 1 }); }
    if (S.mode === 'avalanche' && !legal(S, p).length) {
      let n = 1, k = take(S, p, 1, ev, 'dig');
      while (k && !P.out && !canPlay(S, P.hand[P.hand.length - 1], p) && n++ < 30) k = take(S, p, 1, ev, 'dig');
    } else take(S, p, 1, ev, 'draw');
    if (P.out) { advance(S, 1, ev); return ev; }
    const c = P.hand[P.hand.length - 1];
    S.drawnId = c.id; S.phase = 'drawn';
    if (!canPlay(S, c, p)) advance(S, 1, ev); else ev.push({ e: 'drawn', p, id: c.id });
    return ev;
  }
  if (a.t === 'pass' && S.phase === 'drawn') { advance(S, 1, ev); return ev; }
  if (a.t !== 'play') return ev;

  const raw = P.hand.find(c => c.id === a.id);
  if (!raw || !canPlay(S, raw, p)) return ev;
  const c = face(S, raw), charged = (a.charged || needsCharge(S, raw, p)) && canCharge(S, raw, p);
  P.hand.splice(P.hand.indexOf(raw), 1); S.pile.push(raw);
  S.suit = c.s >= 0 ? c.s : S.mode === 'kaleido' ? -1 : (a.suit ?? 0);
  if (charged) { P.sparks--; ev.push({ e: 'spark', p, n: -1 }); }
  ev.push({ e: 'play', p, id: c.id, suit: S.suit, wild: c.s < 0, charged });
  if (a.call && P.hand.length === 1) { P.called = true; ev.push({ e: 'call', p }); }

  const rivals = alive(S).filter(i => i !== p);
  const tgt = rivals.includes(a.target) ? a.target : step(S, p);
  let n = 1;
  switch (c.k) {
    case 'hush': n = charged ? 3 : 2; ev.push({ e: 'hush', p: step(S, p) }); if (charged) ev.push({ e: 'hush', p: step(S, p, 2) }); break;
    case 'turn': S.dir *= -1; ev.push({ e: 'dir' }); n = charged || rivals.length === 1 ? 0 : 1; break;
    case 'toll':
      if (S.mode === 'avalanche') { S.drift += c.v; ev.push({ e: 'drift', n: S.drift }); }
      else { take(S, step(S, p), charged ? 4 : c.v, ev, 'toll'); n = 2; } break;
    case 'echo': n = 0; ev.push({ e: 'again', p }); break;
    case 'blackout': n = 0; ev.push({ e: 'blackout', p }); break;
    case 'storm': rivals.forEach(i => take(S, i, c.v, ev, 'storm')); break;
    case 'slide': rivals.forEach(i => { if (S.phase !== 'over') take(S, i, c.v, ev, 'slide'); }); break;
    case 'eclipse': S.night = !S.night; S.suit = top(S).s >= 0 ? top(S).s : S.suit; ev.push({ e: 'eclipse', night: S.night }); break;
    case 'shovel': {
      const b = P.hand.filter(x => x.s === c.s).sort((x, y) => x.v - y.v).slice(0, 3);
      if (b.length) { P.hand = P.hand.filter(x => !b.includes(x)); S.pile.unshift(...b); ev.push({ e: 'bin', p, ids: b.map(x => x.id) }); } break;
    }
    case 'trade': if (P.hand.length) {
      const T = S.players[tgt];[P.hand, T.hand] = [T.hand, P.hand]; T.called = P.called = false; ev.push({ e: 'trade', p, q: tgt });
      if (T.hand.length === 1) T.called = true;
    } break;
    case 'pinch': take(S, tgt, 3, ev, 'pinch'); break;
    case 'gift': if (P.hand.length) { const g = P.hand.splice(rnd(S, P.hand.length), 1)[0]; S.players[tgt].hand.push(g); S.players[tgt].called = false; ev.push({ e: 'gift', p, q: tgt, ids: [g.id] }); } break;
    case 'dare': case 'spot': if (P.hand.length) { S.dare = { p: c.k === 'spot' ? tgt : step(S, p), by: p, i: rnd(S, 1000) }; } break;
  }
  if (S.phase === 'over') return ev;
  if (!P.hand.length) { win(S, p, ev); return ev; }
  if (P.hand.length === 1 && !P.called) S.open = p; 
  if (P.hand.length > 1) P.called = false;
  if (S.dare) { S.phase = 'dare'; ev.push({ e: 'dare', p: S.dare.p, by: p }); return ev; }
  advance(S, n, ev);
  return ev;
}

// ---- computer players ----
// Gentle and Canny play by rules of thumb, Gentle very loosely. Ruthless, and Canny where rules of
// thumb fall short, imagine how the game could go: they deal every card they cannot see at random,
// play the hand out many times, and pick what wins most.
// They never read another player's hand, the box, or a face-down pile.
const EFFORT = { avalanche: [0, 14, 130], smoke: [0, 6, 90] }, USUAL = [0, 0, 90];
const count = (S, h) => { const n = [0, 0, 0, 0]; h.forEach(c => { const f = face(S, c); if (f.s >= 0) n[f.s]++; }); return n; };
function quick(S, level = 1, r = Math.random) { // rules of thumb, using only what this player can see
  const p = S.phase === 'dare' ? S.dare.p : S.turn, P = S.players[p], h = P.hand;
  if (S.phase === 'dare') return { t: 'dare', did: r() < .65 };
  if (S.phase === 'judge') {
    const c = S.claim, mine = h.filter(x => x.s === c.suit).length, L = S.players[c.p];
    let q = .12 + mine * .07 + (c.n - 1) * .16; // odds that they are lying
    if (level === 0) q = .25; if (c.n + mine > 8) q = 1;
    if (!L.hand.length) q += .4; else if (L.hand.length < 3) q += .12;
    if (level === 2 && h.length > 12) q -= .08;
    return { t: r() < q ? 'smoke' : 'trust' };
  }
  if (S.mode === 'smoke') {
    const t = h.filter(c => c.s === S.suit), w = h.filter(c => c.s < 0), o = h.filter(c => c.s >= 0 && c.s !== S.suit);
    const n = count(S, h); o.sort((a, b) => n[a.s] - n[b.s]); // lie with the suit we hold least of
    let pick = t.slice(0, 3);
    if (!pick.length) pick = w.length && r() < .6 ? [w[0]] : o.length ? [o[0]] : [w[0]];
    if (pick.length < 3 && o.length && !pick.includes(o[0]) && r() < [.35, .22, .14][level]) pick.push(o[0]);
    return { t: 'claim', ids: pick.map(c => c.id) };
  }
  const L = legal(S, p);
  if (!L.length) return { t: S.phase === 'drawn' ? 'pass' : 'draw' };
  const nxt = S.players[step(S, p)].hand.length, cnt = count(S, h), min = Math.min(...alive(S).filter(i => i !== p).map(i => S.players[i].hand.length));
  const score = c0 => {
    const c = face(S, c0); let v = r() * [9, 2.5, .6][level];
    if (level === 0) return v;
    if (c.k === 'num') v += 4 + c.v * .1; else if (c.s < 0 && S.mode !== 'kaleido') v += h.length < 4 ? 3 : .5; else v += 3;
    if (c.s >= 0) v += cnt[c.s] * .5;
    if (nxt < 4 && ['toll', 'hush', 'storm', 'blackout', 'pinch', 'slide', 'dare'].includes(c.k)) v += 6;
    if (['echo', 'blackout'].includes(c.k)) v += 2;
    if (c.k === 'trade') v += (h.length - 1 - min) * 2 - 3;
    if (c.k === 'eclipse') v += min < 3 ? 4 : -1;
    if (c.k === 'shovel') v += cnt[c.s];
    if (needsCharge(S, c0, p)) v -= 2;
    if (S.drift) v = 20 - c.v + r();
    return v;
  };
  const c = L.map(x => [score(x), x]).sort((a, b) => b[0] - a[0])[0][1];
  const rest = count(S, h.filter(x => x !== c)), suit = rest.indexOf(Math.max(...rest));
  const target = alive(S).filter(i => i !== p).sort((a, b) => S.players[a].hand.length - S.players[b].hand.length)[0];
  return { t: 'play', id: c.id, suit, target, charged: canCharge(S, c, p) && c.k !== 'num' && nxt < 6, call: r() < [.6, .82, .95][level] };
}

function imagine(S, me, r) {
  const T = { ...S, seed: (r() * 2 ** 31) | 0, claim: S.claim && { ...S.claim }, dare: S.dare && { ...S.dare }, players: S.players.map(p => ({ ...p, hand: p.hand.slice() })), pile: S.pile.slice(), draw: S.draw.slice() };
  const hide = [T.draw]; T.players.forEach((p, i) => { if (i !== me) hide.push(p.hand); }); if (S.mode === 'smoke') hide.push(T.pile);
  const pool = hide.flat().sort((a, b) => a.id - b.id); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[pool[i], pool[j]] = [pool[j], pool[i]]; }
  let k = 0; for (const h of hide) for (let i = 0; i < h.length; i++) h[i] = pool[k++];
  if (S.phase === 'judge') { // what would they have put down from a hand like this?
    const c = S.claim, L = T.players[c.p], held = [...L.hand, ...T.pile.slice(-c.n)], was = { ...T, phase: 'turn', turn: c.p, suit: c.suit, claim: null, players: T.players.map((p, i) => i === c.p ? { ...p, hand: held } : p) };
    const ids = quick(was, 1, r).ids; if (ids.length !== c.n) return null; // it does not fit what we saw
    L.hand = held.filter(x => !ids.includes(x.id)); T.pile.splice(-c.n, c.n, ...held.filter(x => ids.includes(x.id)));
  }
  return T;
}
function options(S, p) {
  const h = S.players[p].hand, out = [];
  if (S.phase === 'judge') return [{ t: 'trust' }, { t: 'smoke' }];
  if (S.mode === 'smoke') {
    const t = h.filter(c => c.s === S.suit), w = h.filter(c => c.s < 0), n = count(S, h), o = h.filter(c => c.s >= 0 && c.s !== S.suit).sort((a, b) => (a.s === S.next) - (b.s === S.next) || n[a.s] - n[b.s]), add = l => l.length && l.length < 4 && out.push({ t: 'claim', ids: l.map(c => c.id) });
    for (let i = 1; i <= Math.min(3, t.length); i++) { add(t.slice(0, i)); if (o.length) add([...t.slice(0, i), o[0]]); } if (w.length) { add([w[0]]); if (t.length) add([...t.slice(0, 2), w[0]]); } if (o.length) { add([o[0]]); add(o.slice(0, 2)); add(o.slice(0, 3)); } return out;
  }
  const seen = new Set(), foes = alive(S).filter(i => i !== p).sort((a, b) => S.players[a].hand.length - S.players[b].hand.length);
  for (const c of legal(S, p)) {
    const f = face(S, c), key = [f.s, f.k, f.v, f.b].join(); if (seen.has(key)) continue; seen.add(key);
    const n = count(S, h.filter(x => x !== c)), suits = needsSuit(S, c) ? [0, 1, 2, 3].sort((a, b) => n[b] - n[a]).slice(0, 2) : [undefined];
    for (const suit of suits) for (const target of needsTarget(S, c) ? foes : [foes[0]]) for (const charged of canCharge(S, c, p) && f.k !== 'num' ? [false, true] : [false]) out.push({ t: 'play', id: c.id, suit, target, charged });
  }
  if (S.phase === 'drawn') out.push({ t: 'pass' }); else if (out.length < 3) out.push({ t: 'draw' });
  return out;
}
export function bot(S, level = 1, r = Math.random) {
  const effort = (EFFORT[S.mode] || USUAL)[level]; if (!effort || S.phase === 'dare') return quick(S, level, r);
    const p = S.turn, O = options(S, p), call = r() < [0, .82, .97][level]; if (O.length === 1) return { ...O[0], call };
  const won = O.map(() => 0), stop = (globalThis.performance?.now() ?? 0) + 220; let n = 0;
  for (let k = 0; k < effort * (S.phase === 'judge' ? 4 : 1); k++) {
    const T0 = imagine(S, p, r); if (!T0) continue; n++;
    O.forEach((a, i) => {
      const T = { ...T0, claim: T0.claim && { ...T0.claim }, players: T0.players.map(q => ({ ...q, hand: q.hand.slice() })), pile: T0.pile.slice(), draw: T0.draw.slice() };
      act(T, { ...a, call: true }); let m = 0; while (T.phase !== 'over' && m++ < 70) act(T, quick(T, 1, r));
      if (T.phase === 'over') won[i] += T.winner === p ? 1 : 0; else { const H = T.players.map(q => q.out ? 99 : q.hand.length); won[i] += H[p] === Math.min(...H) ? .5 : H[p] > 50 ? 0 : .15; }
    });
    if ((k & 7) === 7 && performance.now() > stop) break;
  }
  if (!n) return quick(S, level, r);
  return { ...O[won.indexOf(Math.max(...won))], call };
}
