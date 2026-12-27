/* ================= หน้าจอ คะแนน และลำดับเกม ================= */
const $ = id => document.getElementById(id), cv = $('c'); g = cv.getContext('2d'); let VW = 390, VH = 780, SC = 1, DPR = 1;
let G = null, mode = 'home', prev = 0, over = false, score = 0, combo = 0, nets = 0, caught = 0, right = 0, asked = 0, more = 0, shake = 0; const best = store.get('best', {});
function size() { const W = innerWidth, H = innerHeight, w = Math.min(W, Math.round(H * .74)); SC = Math.min(w / 390, H / 700); VW = w / SC; VH = H / SC; DPR = Math.min(2, devicePixelRatio || 1); cv.style.width = w + 'px'; cv.style.height = H + 'px'; cv.width = w * DPR; cv.height = H * DPR; }
addEventListener('resize', size); size();
const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const n in a) n.startsWith('on') ? e[n] = a[n] : n === 'cls' ? e.className = a[n] : a[n] != null && e.setAttribute(n, a[n]); e.append(...k.filter(x => x != null).flatMap(x => typeof x === 'string' ? x.split(KEEP).map((p, i) => { if (i % 2 === 0) return p; const w = document.createElement('span'); w.className = 'nb'; w.textContent = p; return w; }) : [x])); return e; };
const btn = (t, f, alt) => el('button', { cls: 'btn' + (alt ? ' alt' : ''), onclick: () => { audio(); play('tap'); f(); } }, t), shut = () => { $('veil').hidden = true; }, fmt = n => n.toLocaleString('en-US');
function sheet(c, ...k) { const s = $('sheet'); s.style.setProperty('--c', c); s.replaceChildren(...k.filter(Boolean)); s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; $('veil').hidden = false; $('veil').scrollTop = 0; s.focus({ preventScroll: true }); }
const RANK = [[6000, 'พยานตาอินทรี'], [4500, 'ชาวประมงมือทอง'], [2800, 'ศิษย์คนขยัน'], [0, 'ศิษย์ฝึกหัด']], rank = n => RANK.find(r => n >= r[0])[1];
/* หน้าแรก */
function home() {
  mode = 'home'; G = HOME; T = 0; bits.length = 0; $('hud').hidden = true; shut(); music('road'); size(); const n = best.all || 0;
  $('home').hidden = false; $('home').replaceChildren(el('div', { cls: 'top' }, el('button', { cls: 'ic snd', 'aria-label': 'เปิดหรือปิดเสียง' })), el('h1', {}, 'ยอห์น'), el('h2', {}, 'ศิษย์ที่ทรงรัก'), el('p', {}, 'ฉลองนักบุญยอห์น 27 ธันวาคม'), el('div', { cls: 'foot' }, n ? el('p', { cls: 'bst' }, `สถิติของเครื่องนี้ ${fmt(n)} · ${rank(n)}`) : el('p', { cls: 'bst' }, 'เหวี่ยงแหให้ได้ 153 ตัว ก่อนแหหมด'), btn('ลงเรือเลย', start), btn('อันดับ', () => board(shut), 1), n ? btn('รู้จักนักบุญยอห์น', () => bio(shut), 1) : null)); drawSnd();
}
const HOME = { step() {}, draw() { sky('#152a5c', '#e8925a'); twinkle(40, VH * .4, .9); glow(VW / 2, VH * .5, 230, '#ffd890', .75); hills(VH * .6, 24, 90, 10, '#5a4a6e'); g.fillStyle = '#2c6a80'; g.fillRect(0, VH * .62, VW, VH); for (let i = 0; i < 14; i++) box(hash(i) * VW + Math.sin(T + i) * 8, VH * (.64 + hash(i + 9) * .3), 30 + hash(i + 4) * 40, 2.5, 1, 'rgba(255,225,170,.3)'); eagle(VW / 2, VH * .385 + Math.sin(T * 1.4) * 5, 1.05); act('john', VW / 2, VH * .75, { z: 1.9, a: .25, held: () => { box(-14, -8, 26, 19, 2, '#fff6dd'); line([[-1, -8], [-1, 11]], '#c9a878', 1.5); line([[4, -2], [16, -22]], '#f4f4ff', 3.5); } }); } };
/* เริ่ม ล้ม และจบ */
function start() { sentRun = false; began = Date.now(); runId = 'j' + began.toString(36) + Math.random().toString(36).slice(2, 10); score = combo = caught = right = asked = more = shake = 0; nets = NETS; over = false; bits.length = 0; T = 0; mode = 'play'; $('home').hidden = true; $('hud').hidden = false; shut(); size(); wake(); tune = null; G = lake(); }
function fall() { mode = 'wait'; play('toll'); const half = Math.round(score / 20) * 10; sheet('#c8443c', el('p', { cls: 'sub' }, `ขาดอีก ${GOAL - caught} ตัว`), el('h2', {}, `แหหมดแล้ว ได้ปลา ${caught} ตัว`), btn('ขอแหเพิ่ม 10 ปาก คะแนนเหลือ ' + fmt(half), () => { score = half; more++; G.more(10); shut(); mode = 'play'; }), btn('เริ่มใหม่ตั้งแต่ต้น', start, 1), btn('กลับหน้าแรก', home, 1)); keep(); }
const keep = () => { const nb = score > (best.all || 0); if (nb) { best.all = score; store.set('best', best); } return nb; };
function done() { if (over) return; over = true; mode = 'wait'; newBest = keep(); bio(result); }
let newBest = false;
function bio(then) { if (mode !== 'home') mode = 'wait'; play('bell'); sheet('#c8443c', el('p', { cls: 'sub' }, then === result ? 'คนที่อยู่ในเรือกับคุณ' : 'ใครคือศิษย์ที่ทรงรัก'), el('h2', {}, 'นักบุญยอห์น อัครสาวก'), el('ul', { cls: 'bio' }, ...BIO.map(x => el('li', {}, x))), el('p', { cls: 'why' }, 'ฉลอง 27 ธันวาคม · สัญลักษณ์คือนกอินทรี'), btn(then === result ? 'ดูคะแนนของฉัน' : 'ปิด', then)); }
function result() {
  const nb = newBest; mode = 'wait'; play('win'); music('joy');
  const inp = el('input', { type: 'text', maxlength: 14, placeholder: 'ใส่ชื่อเล่น', 'aria-label': 'ชื่อเล่น', autocomplete: 'off' }), im = el('img', { alt: `ผลคะแนน ${score} ${rank(score)}` }), msg = el('p', { cls: 'sub', role: 'status' }), up = () => { im.src = paint(inp.value.trim()).toDataURL('image/jpeg', .9); }; inp.value = store.get('name', ''); inp.oninput = () => { store.set('name', inp.value); up(); }; up();
  sheet('#e0a02a', el('p', { cls: 'sub' }, nb ? 'สถิติใหม่ของเครื่องนี้' : 'ครบ 153 ตัวแล้ว'), el('h2', {}, `${fmt(score)} · ${rank(score)}`), inp, boardBtn(inp), im, btn('ส่งภาพท้าเพื่อน', () => paint(inp.value.trim()).toBlob(async b => { const f = new File([b], 'yohan.png', { type: 'image/png' }); try { if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], text: `ได้ ${fmt(score)} คะแนน ทำลายสถิตินี้ได้ไหม ${location.href.split(/[?#]/)[0]}` }); const a = el('a', { href: URL.createObjectURL(b), download: f.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); msg.textContent = 'บันทึกภาพแล้ว'; } catch (e) { if (e.name !== 'AbortError') msg.textContent = 'ส่งไม่ได้ กดค้างที่ภาพแล้วบันทึกแทน'; } })), msg,
    el('p', { cls: 'why' }, 'รู้ไหม: พระวรสารไม่เคยบอกชื่อศิษย์ที่ทรงรักตรงๆ ธรรมเนียมของพระศาสนจักรถือว่าเป็นนักบุญยอห์น'), btn('อ่านเรื่องนักบุญยอห์นอีกครั้ง', () => bio(result), 1), el('div', { cls: 'two' }, btn('เล่นใหม่', start, 1), btn('หน้าแรก', home, 1)));
}
/* ภาพผลคะแนน 1080 x 1350 */
function paint(name) {
  const c = document.createElement('canvas'), k = [g, VW, VH, T]; c.width = 1080; c.height = 1350; g = c.getContext('2d'); g.scale(2.4, 2.4); VW = 450; VH = 562.5; T = 1.2;
  sky('#152a5c', '#e8925a'); twinkle(40, 240, .9); glow(225, 170, 230, '#ffd890', .8); hills(470, 22, 80, 10, '#2c4a70'); eagle(225, 128, 1.35); text('ยอห์น ศิษย์ที่ทรงรัก', 225, 250, 36, '#fff6e0', 700, 'center', 'Fahkwang'); text(name || 'ศิษย์นิรนาม', 225, 290, 25, '#ffe39a', 700); text(fmt(score), 225, 366, 76, '#fff', 700, 'center', 'Fahkwang'); text(rank(score), 225, 402, 27, '#ffe39a', 700);
  [['จับปลา', caught, '#c8843c'], ['ตอบถูก', `${right}/${asked}`, '#3f8f6a'], ['แหเหลือ', nets, '#3f6fa8']].forEach(([a, b, c], j) => { const x = 85 + j * 140; box(x - 63, 426, 126, 70, 14, c); text(a, x, 449, 16, '#fff'); text(String(b), x, 482, 25, '#fff', 700); }); box(0, 512, 450, 51, 0, '#fff6e0'); text('27 ธันวาคม ฉลองนักบุญยอห์น อัครสาวก', 225, 544, 18, '#2b1838', 600); [g, VW, VH, T] = k; return c;
}
/* พัก เสียง และการแตะ */
function pause() { if (mode !== 'play' || over) return; mode = 'pause'; G.cancel(); if (ac) ac.suspend().catch(() => {}); sheet('#c8443c', el('h2', {}, 'พักก่อน'), btn('เล่นต่อ', () => { shut(); mode = 'play'; }), btn('กลับหน้าแรก', home, 1)); }
function drawSnd() { document.querySelectorAll('.snd').forEach(b => { b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10z"/><path d="' + (snd ? 'M17 9a4 4 0 010 6' : 'M17 9l5 6M22 9l-5 6') + '"/></svg>'; b.setAttribute('aria-pressed', snd); b.onclick = () => { setSnd(!snd); drawSnd(); }; }); }
$('pz').onclick = pause; let lock = null; async function wake() { try { if (!lock) { lock = await navigator.wakeLock.request('screen'); lock.onrelease = () => { lock = null; }; } } catch (e) {} }
let pid = null; const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / SC, (e.clientY - r.top) / SC]; };
cv.addEventListener('pointerdown', e => { e.preventDefault(); audio(); if (mode !== 'play' || pid !== null) return; pid = e.pointerId; try { cv.setPointerCapture(pid); } catch (x) {} G.down(...at(e)); });
cv.addEventListener('pointermove', e => { if (mode === 'play' && e.pointerId === pid) G.move(...at(e)); });
cv.addEventListener('pointerup', e => { if (e.pointerId !== pid) return; pid = null; if (mode === 'play') { G.move(...at(e)); G.up(); } }); cv.addEventListener('pointercancel', e => { if (e.pointerId === pid) { pid = null; if (mode === 'play') G.cancel(); } });
addEventListener('keydown', e => { if (e.code === 'Escape') pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }); document.addEventListener('pointerdown', () => { if (mode !== 'pause') audio(); }); document.addEventListener('gesturestart', e => e.preventDefault());
function frame(ts) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (ts - prev) / 1000 || 0); prev = ts; if (!G) return; if (mode === 'play') { T += dt; shake = Math.max(0, shake - dt); G.step(dt); bitsStep(dt); } else if (mode !== 'pause') { T += dt; bitsStep(dt); }
  g.setTransform(DPR * SC, 0, 0, DPR * SC, 0, 0); g.globalAlpha = 1; g.save(); if (shake > 0) g.translate(Math.sin(T * 70) * shake * 16, 0); G.draw(); g.restore(); bitsDraw(); if (G !== HOME) { g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 5; text(fmt(score), VW / 2, 46, 27, '#fff', 700); g.shadowBlur = 0; }
}
document.fonts.load('700 20px Fahkwang', 'ก0'); document.fonts.load('600 20px K2D', 'ก0'); document.fonts.load('700 20px K2D', 'ก0');
home(); requestAnimationFrame(frame);
