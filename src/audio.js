/* ================= เสียง: สร้างสดในเครื่อง ไม่มีไฟล์เสียง ================= */
let ac = null, out = null, mbus = null, wave = null, snd = store.get('snd', true), tune = null;
function audio() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createGain(); out.gain.value = snd ? .8 : 0; out.connect(ac.destination); mbus = ac.createGain(); mbus.gain.value = .5; mbus.connect(out); }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const N = k => { const m = /^([A-G])(#?)(\d)$/.exec(k); return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0) + 12 * (+m[3] + 1); };
const notes = s => { const a = s.trim().split(/\s+/), r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i] === 'R' ? 0 : N(a[i]), +a[i + 1]]); return r; };
function tone(f, at, d, type, v, to, bus) {
  if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), e = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(v, t + .012); e.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(e); e.connect(bus || out); o.start(t); o.stop(t + d + .02);
}
function hush(f, d, v, q = 1, at = 0) { if (!ac) return; const t = ac.currentTime + at, n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * d | 0, ac.sampleRate), a = b.getChannelData(0), k = ac.createBiquadFilter(), e = ac.createGain(); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; n.buffer = b; k.type = 'bandpass'; k.frequency.value = f; k.Q.value = q; e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(.0004, t + d); n.connect(k); k.connect(e); e.connect(out); n.start(t); }
const chord = (ms, gap, d, v) => ms.forEach((m, i) => tone(hz(m), i * gap, d, 'sine', v));
const sfx = {
  tap() { tone(520, 0, .07, 'triangle', .12); }, good() { chord([76, 83], .06, .3, .16); }, bad() { tone(180, 0, .22, 'triangle', .22, 110); }, win() { chord([72, 76, 79, 84], .09, .7, .15); },
  burn() { hush(900, .5, .3, .7); tone(140, 0, .3, 'triangle', .12, 60); }, swat() { hush(2200, .12, .28, .8); }, munch() { hush(700, .09, .3); hush(600, .09, .3, 1, .12); }, water() { hush(1500, .16, .13, 2.5); tone(700 + Math.random() * 300, 0, .1, 'sine', .04, 1200); },
  turn() { tone(300, 0, .06, 'square', .04); }, light() { chord([79, 86, 91], .07, .9, .08); }, bell() { chord([84, 88, 91, 96], .05, 1.6, .08); }, stone() { hush(110, .35, .7, .8); }, jump() { tone(300, 0, .16, 'triangle', .16, 620); }, step() { hush(420, .06, .1); }, toll() { tone(hz(48), 0, 2.6, 'sine', .28); tone(hz(60), 0, 1.8, 'sine', .08); },
};
const play = n => { if (ac && snd) sfx[n](); };
function piano(m, t, l, v) {
  if (!wave) wave = ac.createPeriodicWave(new Float32Array(8), new Float32Array([0, 1, .42, .2, .13, .05, .04, .02]));
  const o = ac.createOscillator(), e = ac.createGain(), d = Math.max(.5, Math.min(3, l * 1.5)); o.setPeriodicWave(wave); o.frequency.value = hz(m);
  e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(v, t + .008); e.gain.exponentialRampToValueAtTime(v * .38, t + .18); e.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(e); e.connect(mbus); o.start(t); o.stop(t + d + .02);
}
/* เพลง: m = ทำนอง, c = คอร์ดทีละช่วง, u = ความยาวคอร์ด, q = วินาทีต่อจังหวะ */
const CH = { Am: 'A2 E3 C4', F: 'F2 C3 A3', C: 'C3 G3 E4', G: 'G2 D3 B3', Dm: 'D3 A3 F4', E: 'E2 B2 G#3', Em: 'E2 B2 G3', D: 'D3 A3 F#4' }, ch = s => s.split(' ').map(k => CH[k].split(' ').map(N));
const TUNES = {
  road: { q: .42, u: 4, c: ch('Am F C G Am F Dm E'), m: notes('A4 2 C5 1 B4 1 A4 3 R 1 G4 2 E4 1 G4 1 D4 3 R 1 E4 1 A4 1 C5 2 A4 2 F4 2 D4 2 F4 1 A4 1 G#4 3 R 1') },
  sand: { q: .36, u: 4, c: ch('Am Am Dm Am F E Am E'), m: notes('E4 1 A4 1 B4 1 C5 1 B4 2 A4 2 F4 1 A4 1 D5 2 C5 2 A4 2 A4 1 C5 1 B4 1 A4 1 G#4 2 B4 2 A4 3 R 1 E4 3 R 1') },
  supper: { q: .5, u: 4, c: ch('C G Am F C G F C'), m: notes('E4 2 G4 2 D4 3 E4 1 C4 2 E4 2 A4 4 G4 2 E4 2 D4 2 G4 2 F4 1 E4 1 D4 2 C4 4') },
  cross: { q: .82, u: 4, c: ch('Am Am E Am Am F E Am Am'), m: notes('R 3 E4 1 A4 1 G4 1 F4 1 E4 1 D4 2 E4 1 B4 1 C5 1 C5 1 B4 1 B4 1 A4 3 E4 1 A4 1 G4 1 F4 1 E4 1 D4 2 E4 1 B4 1 C5 1 C5 1 B4 1 B4 1 A4 4') },
  night: { q: .7, u: 4, c: ch('Am F C G'), m: notes('R 4 A4 2 C5 2 G4 4 R 4') },
  joy: { q: .32, u: 4, c: ch('C C G G C C G C C C G G C C G C G G G G C C G C'), m: notes('E4 1 E4 1 F4 1 G4 1 G4 1 F4 1 E4 1 D4 1 C4 1 C4 1 D4 1 E4 1 E4 1.5 D4 .5 D4 2 E4 1 E4 1 F4 1 G4 1 G4 1 F4 1 E4 1 D4 1 C4 1 C4 1 D4 1 E4 1 D4 1.5 C4 .5 C4 2 E5 1 E5 1 F5 1 G5 1 G5 1 F5 1 E5 1 D5 1 C5 1 C5 1 D5 1 E5 1 E5 1.5 D5 .5 D5 2 E5 1 E5 1 F5 1 G5 1 G5 1 F5 1 E5 1 D5 1 C5 1 C5 1 D5 1 E5 1 D5 1.5 C5 .5 C5 2 D5 1 D5 1 E5 1 C5 1 D5 1 E5 .5 F5 .5 E5 1 C5 1 D5 1 E5 .5 F5 .5 E5 1 D5 1 C5 1 D5 1 G4 2 E5 1 E5 1 F5 1 G5 1 G5 1 F5 1 E5 1 D5 1 C5 1 C5 1 D5 1 E5 1 D5 1.5 C5 .5 C5 2') },
  palm: { q: .5, u: 4, once: true, c: ch('C C F G C Am F G C F G C F G C F Dm G Am F G C C C'), m: notes('R 4 G4 1 G4 1 C5 1 C5 1 A4 1 C5 1 A4 2 B4 1 B4 1 D5 1 B4 1 C5 1.5 D5 .5 E5 2 C5 1 E5 1 C5 1 A4 1 A4 1 C5 1 F5 1 E5 1 D5 2 G4 1 G4 1 E5 1 E5 .5 D5 .5 C5 1 C5 1 F5 1 E5 .5 D5 .5 E5 1 C5 1 G4 1 C5 1 B4 1 D5 1 G4 1 B4 1 C5 1 E5 .5 D5 .5 C5 1 A4 1 F5 1 F5 .5 E5 .5 D5 1 C5 1 B4 1 D5 1 G5 1 F5 1 E5 1 E5 .5 D5 .5 C5 2 A4 1 A4 1 F5 1 E5 1 D5 1 D5 .5 E5 .5 D5 1 B4 1 C5 1 G4 1 E5 1 C5 1 A4 1 C5 1 E5 1 A5 1 F5 1 E5 1 D5 1 C5 1 B4 1 D5 1 G5 2 E5 1 E5 .5 D5 .5 C5 1 G4 1 C5 4') },
};
function music(k, delay = .15) { if (!ac || !k) { tune = k ? { k, wait: true } : null; return; } if (tune && tune.k === k && !tune.wait && !TUNES[k].once) return; const t = ac.currentTime + delay; tune = { k, T: TUNES[k], i: 0, t, ci: 0, ct: t, t0: t }; }
setInterval(() => {
  if (!tune || !ac || ac.state !== 'running' || document.hidden) return; if (tune.wait) { const k = tune.k; tune = null; music(k); return; }
  const T = tune.T, end = ac.currentTime + .4; if (!T.once && Math.min(tune.t, tune.ct) < ac.currentTime - .5) { const d = ac.currentTime + .1 - Math.min(tune.t, tune.ct); tune.t += d; tune.ct += d; }
  while (tune.t < end) { if (tune.i >= T.m.length) { if (T.once) break; tune.i = 0; } const [m, l] = T.m[tune.i++]; if (m && tune.t > ac.currentTime - .05) { piano(m, tune.t, l * T.q * 1.4, .34); piano(m + 12, tune.t, l * T.q, .05); } tune.t += l * T.q; }
  while (tune.ct < end) { if (T.once && tune.ci >= T.c.length) break; const c = T.c[tune.ci++ % T.c.length]; if (tune.ct > ac.currentTime - .05) c.forEach((m, j) => { piano(m, tune.ct + j * T.q, T.q * (j ? 2.4 : 3.6), j ? .12 : .2); if (j) piano(m, tune.ct + (j + 1.98) * T.q, T.q * 1.4, .07); }); tune.ct += T.u * T.q; }
}, 90);
function setSnd(v) { snd = v; store.set('snd', v); audio(); if (ac) out.gain.setTargetAtTime(v ? .8 : 0, ac.currentTime, .03); }
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend().catch(() => {}) : mode !== 'pause' && ac.resume().catch(() => {}); });
