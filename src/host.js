/* ================= จอพิธีกร ================= */
const $ = id => document.getElementById(id), cv = $('c'), fmt = n => n.toLocaleString('en-US'), PER = 10, LATE = 33000; g = cv.getContext('2d'); let VW = 1244, VH = 700, SC = 1;
const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const n in a) n.startsWith('on') ? e[n] = a[n] : n === 'cls' ? e.className = a[n] : e.setAttribute(n, a[n]); e.append(...k); return e; };
function size() { const d = Math.min(1.5, devicePixelRatio || 1); SC = innerHeight / 700 * d; VW = innerWidth / innerHeight * 700; cv.width = innerWidth * d; cv.height = innerHeight * d; } addEventListener('resize', size); size();
/* ข้อมูลจากที่เก็บคะแนน */
let data = null, off = 0, pin = '', page = 0, seen = null, fresh = {}, fails = 0, shown = 0, busy = false, seq = 0;
/* กระดานยืม: แปลงคำสั่งของจอนี้เป็นคำสั่งของกระดานเกมคริสต์มาส แตะเฉพาะเกมทูตสวรรค์ */
async function xhost(b) {
  const go = q => net(XMAS, { ...q, g: 'angel', pin: b.pin });
  if (b.a === 'board') return xconv(await net(XMAS + '?a=board&g=angel')); if (b.a === 'start') return xconv(await go({ a: 'start', game: 'angel', mins: b.mins }));
  if (b.a === 'hide') { let j = null; for (const r of data.top.filter(r => r.name === b.name)) j = await go({ a: 'hide', key: r.key }); return j ? xconv(j) : data; }
  return xconv(await go({ a: { check: 'check', stop: 'stop', open: 'resume' }[b.a] }));
}
async function call(b) { const t0 = Date.now(), j = await (BOARD ? net(BOARD, b) : xhost(b)); if (j.now) off = j.now - (t0 + Date.now()) / 2; return j; }
const now = () => Date.now() + off, left = () => data && data.round.end ? data.round.end - now() : Infinity, mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function take(j) {
  if (!data || data.round.n !== j.round.n) { seen = data ? {} : null; page = 0; if (data) $('pod').hidden = true; shown = 0; }
  if (!data && j.round.end && j.now > j.round.end + LATE) shown = j.round.end; // เปิดจอมาหลังจบรอบแล้ว ไม่ต้องประกาศเอง
  const m = {}; j.top.slice().reverse().forEach(r => { m[r.name] = Math.max(m[r.name] || 0, r.score); if (seen && !(seen[r.name] >= r.score)) { fresh[r.name] = Date.now(); tell(`${r.name} ขึ้นอันดับ ${r.n}`); } }); seen = m; data = j; draw();
}
async function poll() { const s = seq; try { const j = await call({ a: 'board' }); fails = 0; if (s === seq && !busy) take(j); } catch (e) { fails++; draw(); } setTimeout(poll, document.hidden ? 15000 : 4000 + Math.min(fails, 4) * 2000); }
/* กระดาน: หน้าละ 10 คน วนเองทุก 8 วินาที */
function draw() {
  const l = data ? data.top : [], pages = Math.max(1, Math.ceil(l.length / PER)); page %= pages; const rows = l.slice(page * PER, page * PER + PER);
  $('list').replaceChildren(...rows.map(r => el('li', { cls: (r.n < 4 ? 'p' + r.n : '') + (Date.now() - (fresh[r.name] || 0) < 1500 ? ' new' : '') }, el('b', {}, String(r.n)), el('span', {}, r.name), el('i', {}, fmt(r.score)))));
  $('none').textContent = !data ? fails ? 'เชื่อมต่อไม่ได้ กำลังลองใหม่' : 'กำลังเชื่อมต่อ' : l.length ? '' : data.round.n ? 'รอคนแรกที่จับปลาครบ 153 ตัว' : 'ยังไม่ได้เปิดรับคะแนน กดควบคุมเพื่อเริ่มรอบ';
  $('cnt').textContent = !data ? '' : `รอบที่ ${data.round.k || data.round.n} · ${data.of} คน` + (pages > 1 ? ` · หน้า ${page + 1}/${pages}` : '') + (fails > 1 ? ' · เชื่อมต่อไม่ได้ กำลังลองใหม่' : ''); $('bwin').disabled = !l.length; tick();
}
setInterval(() => { if (data && data.top.length > PER) { page++; draw(); } }, 8000);
function tick() {
  const c = $('clk'), t = left(); c.hidden = t === Infinity; if (c.hidden) return; const wait = t <= 0 && t > -LATE; c.textContent = t > 0 ? mmss(Math.min(t, data.round.end - data.round.start)) : wait ? 'รอคะแนนสุดท้าย' : 'จบรอบแล้ว'; c.classList.toggle('hot', t < 60000 && t > 0); c.classList.toggle('txt', t <= 0);
  if (t <= -LATE && shown !== data.round.end) { shown = data.round.end; if (data.top.length) podium(); }
}
setInterval(tick, 250);
/* ข้อความแจ้งคนขึ้นอันดับ */
const news = []; let talking = false; function tell(t) { if (news.length < 4) news.push(t); if (!talking) next(); }
function next() { const t = news.shift(); talking = !!t; $('toast').hidden = !t; if (!t) return; $('toast').textContent = t; play('bell'); setTimeout(next, 2600); }
/* ประกาศผล: เฉลยอันดับ 3 2 1 */
let show = 0;
function podium() {
  const id = ++show, t = data.top, mk = (i, h, c) => { const r = t[i], d = el('div', { cls: 'off' }, ...(r ? [el('p', {}, r.name), el('p', {}, fmt(r.score)), el('em', { style: `background:${c};height:calc(var(--u)*${h})` }, String(i + 1))] : [])); return d; }, a = [mk(0, 26, '#f2c14b'), mk(1, 19, '#d9dbe4'), mk(2, 14, '#e3b58c')];
  $('pod').replaceChildren(el('h2', {}, 'สุดยอดชาวประมง'), el('div', { cls: 'pd' }, a[1], a[0], a[2]), el('button', { onclick: () => { show++; $('pod').hidden = true; } }, 'ปิด')); $('pod').hidden = false;
  [2, 1, 0].filter(i => t[i]).forEach((i, k) => setTimeout(() => { if (id !== show) return; a[i].classList.remove('off'); play(i ? 'bell' : 'win'); if (!i) for (let j = 0; j < 5; j++) setTimeout(() => puff(VW * (.2 + .15 * j), VH * .35, '#ffe39a', 16, 260), j * 160); }, 900 + k * 1700));
}
$('bwin').onclick = () => { audio(); if (data && data.top.length) podium(); };
$('bfull').onclick = () => { audio(); const d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => {}); }; if (!document.documentElement.requestFullscreen) $('bfull').hidden = true;
/* ควบคุมการแข่ง */
let mins = 10; const MIN = [[5, '5 นาที'], [10, '10 นาที'], [15, '15 นาที'], [0, 'ไม่จับเวลา']], ERR = { pin: 'รหัสไม่ถูกต้อง', nopin: 'ยังไม่ได้ตั้งรหัสพิธีกรในที่เก็บคะแนน', busy: 'กระดานกำลังยุ่ง ลองใหม่อีกครั้ง', locked: 'ใส่รหัสผิดหลายครั้ง รอ 10 นาทีแล้วลองใหม่' };
function ops() {
  $('fpin').hidden = !!pin; $('ops').hidden = !pin; if (!pin) return; $('mins').replaceChildren(...MIN.map(([m, t]) => el('button', { type: 'button', 'aria-pressed': m === mins, onclick: () => { mins = m; ops(); } }, t)));
  const live = left() > 0; $('ostop').textContent = live ? 'หยุดรับคะแนน' : 'เปิดรับคะแนนต่อ ไม่จับเวลา'; $('ostop').onclick = () => act2(live ? 'stop' : 'open', {}, live ? 'หยุดรับคะแนนแล้ว' : 'เปิดรับคะแนนต่อแล้ว');
  $('ohide').replaceChildren(...(data && data.top.length ? data.top.map(r => { const b = el('button', { type: 'button' }, `${r.n}. ${r.name}`); b.onclick = () => { if (b.className) return act2('hide', { name: r.name }, 'ซ่อนแล้ว'); b.className = 'sure'; b.textContent = `แตะอีกครั้งเพื่อซ่อน ${r.name}`; }; return b; }) : ['ยังไม่มีชื่อ']));
}
async function act2(a, x, ok, p = pin) {
  if (busy) return; busy = true; seq++; const l = [...$('ctl').querySelectorAll('#fpin button,#ops button')]; l.forEach(b => { b.disabled = true; }); $('cmsg').textContent = 'กำลังส่งคำสั่ง';
  try { const j = await call({ a, pin: p, ...x }); pin = p; take(j); $('cmsg').textContent = ok; if (a === 'start') $('ctl').close(); } catch (e) { if (e.message === 'pin') pin = ''; $('cmsg').textContent = ERR[e.message] || 'เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'; }
  busy = false; l.forEach(b => { b.disabled = false; }); ops();
}
$('bctl').onclick = () => { audio(); $('cmsg').textContent = ''; ops(); $('ctl').showModal(); }; $('cx').onclick = () => $('ctl').close();
$('fpin').onsubmit = e => { e.preventDefault(); const p = $('pin').value.trim(); $('pin').value = ''; if (p) act2('check', {}, '', p); };
let sure = 0; $('ostart').onclick = () => { const b = $('ostart'); if (data && data.top.length && Date.now() - sure > 4000) { sure = Date.now(); b.textContent = 'แตะอีกครั้ง อันดับบนจอจะเริ่มใหม่'; setTimeout(() => { b.textContent = 'เริ่มรอบใหม่'; }, 4000); return; } sure = 0; b.textContent = 'เริ่มรอบใหม่'; act2('start', { mins }, ''); };
/* ฉากหลัง */
let prev = 0; function frame(ts) {
  requestAnimationFrame(frame); if (ts - prev < 30) return; const dt = Math.min(.1, (ts - prev) / 1000); prev = ts; T += dt; bitsStep(dt); g.setTransform(SC, 0, 0, SC, 0, 0); g.globalAlpha = 1;
  sky('#152a5c', '#e8925a'); twinkle(70, VH * .5, .9); const x = VW * .19, y = VH * .9 + Math.sin(T * 1.5) * 3; glow(x, VH * .72, 300, '#ffd890', .7); hills(VH * .74, 24, 110, 10, '#5a4a6e'); g.fillStyle = '#2c6a80'; g.fillRect(0, VH * .76, VW, VH);
  for (let i = 0; i < 26; i++) box(hash(i) * VW + Math.sin(T + i) * 8, VH * (.78 + hash(i + 9) * .2), 30 + hash(i + 4) * 50, 2.5, 1, 'rgba(255,225,170,.28)');
  if (VW > VH) { act('peter', x - 38, y - 2, { z: 1.05, noshade: 1 }); act('john', x + 14, y - 2, { z: 1.2, noshade: 1, a: .5 + Math.sin(T) * .3 }); g.fillStyle = '#7a4a2c'; g.beginPath(); g.moveTo(x - 95, y - 14); g.quadraticCurveTo(x, y + 6, x + 95, y - 14); g.quadraticCurveTo(x + 60, y + 32, x, y + 32); g.quadraticCurveTo(x - 60, y + 32, x - 95, y - 14); g.fill(); }
  bitsDraw();
}
document.addEventListener('pointerdown', () => audio()); (async () => { try { await navigator.wakeLock.request('screen'); } catch (e) {} })(); document.addEventListener('visibilitychange', () => { if (!document.hidden && navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {}); });
draw(); requestAnimationFrame(frame); poll(); if (!BOARD) document.querySelector('#ops .nt').textContent = 'รอบใหม่เริ่มนับจากศูนย์ คนที่เล่นค้างอยู่ต้องเริ่มเล่นใหม่ กระดานเกมทูตสวรรค์จะเริ่มรอบใหม่ด้วย แต่คะแนนเก่ายังอยู่ใน Sheet';
