// All sound is synthesised, so there is nothing to download.
let ac, out, on = true, th;
const N = m => 220 * 2 ** (m / 12);
export function setSound(v) { on = v; } export function voice(t) { th = t; }
export function wake() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createDynamicsCompressor(); out.connect(ac.destination); } if (ac.state !== 'running') ac.resume().catch(() => { }); }
function tone(f, t, d, g = .12, type = th?.wave || 'triangle', to) { const o = ac.createOscillator(), a = ac.createGain(), l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = type === 'sine' ? 6000 : 2400; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g * (type === 'square' || type === 'sawtooth' ? .4 : 1), t + .008); a.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(l).connect(a).connect(out); o.start(t); o.stop(t + d + .03); }
let nb; function noise(t, d, f, g = .25, q = .8) { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const b = nb.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = nb; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f * .4, t + d); b.Q.value = q; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(b).connect(a).connect(out); s.start(t, Math.random() * .5); s.stop(t + d + .02); }
export function sfx(k, i = 0) {
  if (!on || !ac || ac.state !== 'running') return; const t = ac.currentTime + .005, S = th?.scale || [0, 3, 5, 7, 10], n = j => N(S[((j % 5) + 5) % 5] + 12 * Math.floor(j / 5));
  if (k === 'land') { noise(t, .07, 2600, .35); noise(t, .12, 320, .3, 1.4); tone(n(i % 7), t, .3, .05); }
  if (k === 'take') noise(t, .11, 4200, .16); if (k === 'tap') tone(n(6), t, .07, .05);
  if (k === 'deal') for (let j = 0; j < 9; j++) noise(t + j * .06, .06, 3000 + j * 150, .14);
  if (k === 'no') tone(150, t, .16, .12, 'sine', 95); if (k === 'turn') { tone(n(5), t, .22, .06, 'sine'); tone(n(7), t + .08, .28, .06, 'sine'); }
  if (k === 'power') [0, 2, 4].forEach((j, q) => tone(n(j + 3), t + q * .06, .4, .08)); if (k === 'bad') { tone(n(3), t, .3, .1); tone(n(1) * .97, t + .14, .5, .1); }
  if (k === 'wick') [5, 7, 9].forEach((j, q) => tone(n(j), t + q * .07, .5, .1)); if (k === 'eclipse') { tone(700, t, 1.3, .1, 'sine', 60); noise(t, 1.1, 1200, .16); }
  if (k === 'smoke') { noise(t, .5, 900, .3, .5); tone(n(0), t, .5, .08); } if (k === 'win') [0, 2, 4, 5, 7, 9, 10].forEach((j, q) => tone(n(j), t + q * .1, .9, .11)); if (k === 'lose') [5, 3, 2, 0].forEach((j, q) => tone(n(j), t + q * .18, .6, .09));
}
