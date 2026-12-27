/* ================= อันดับรวมของทุกคน ================= */
let dev = store.get('dev', ''), sentRun = false, began = 0; if (!dev) { dev = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('dev', dev); }
/* ยังไม่มีที่เก็บคะแนนของเกมนี้เอง (BOARD ว่าง): ยืมกระดานเกมทูตสวรรค์ของเกมคริสต์มาส
   คะแนนของเกมนี้มีรหัสเครื่องขึ้นต้นด้วย john- จึงคัดเฉพาะของเกมนี้มาจัดอันดับได้ */
const XMAS = 'https://script.google.com/macros/s/AKfycbzehlSb-Ug1AQqrA8sv8OpUjpRzjUZmAfAn0-Rd7lYyhbZgm22cuCRRbyyF4braixPG/exec', TAG = 'john-', tidy = v => String(v).replace(/[\u0000-\u001f<>]/g, '').replace(/^[=+\-@\s]+/, '').trim().slice(0, 14); let runId = '';
async function net(u, b) { const a = new AbortController(), t = setTimeout(() => a.abort(), 30000); try { const j = await (await fetch(u, b ? { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(b), signal: a.signal } : { signal: a.signal })).json(); if (!j.ok) throw Error(j.error); return j; } finally { clearTimeout(t); } }
async function xmas(b) {
  const id = TAG + b.dev, name = tidy(b.name); let r = null;
  if (b.a === 'score') { if (!name) throw Error('bad'); r = await net(XMAS, { a: 'score', game: 'angel', team: 'solo', name, score: b.score, dist: caught, hero: 0, dev: id, run: runId, ans: '', sinceStart: b.age, sinceEnd: 0 }); if (!r.counted) return { counted: false, why: 'closed' }; }
  const l = (await net(XMAS + '?a=board&g=angel')).entries.filter(x => String(x.key).startsWith(TAG)).map((x, i) => ({ n: i + 1, name: String(x.name), score: Number(x.score) || 0, me: String(x.key).startsWith(id + '|') && x.name === name }));
  return { ok: true, counted: true, of: l.length, top: l.slice(0, 50), me: l.find(x => x.me) || null };
}
const call = b => { b = { dev, name: store.get('name', '').trim(), ...b }; return BOARD ? net(BOARD, b) : xmas(b); };
/* เปิดหน้าอันดับ: back = ปุ่มย้อนกลับไปไหน, got = ข้อมูลที่เพิ่งได้มาแล้ว */
async function board(back, got) {
  const list = el('div', { cls: 'rk', role: 'status' }, 'กำลังโหลดอันดับ'), sub = el('p', { cls: 'sub' }, 'คะแนนดีที่สุดของแต่ละคน');
  sheet('#e0a02a', sub, el('h2', {}, 'อันดับชาวประมง'), list, btn('ปิด', back));
  try {
    const j = got || await call({ a: 'board' }), row = r => el('li', { cls: r.me ? 'me' : null }, el('b', {}, String(r.n)), el('span', {}, r.name), el('i', {}, fmt(r.score)));
    if (!list.isConnected) return;
    if (!j.top.length) return list.replaceChildren('ยังไม่มีใครขึ้นอันดับ มาเป็นคนแรกกัน');
    const l = el('ol', {}, ...j.top.map(row)); if (j.me && j.me.n > j.top.length) l.append(row(j.me)); list.replaceChildren(l);
    sub.textContent = j.me ? `คุณอยู่อันดับ ${j.me.n} จาก ${j.of} คน` : `ทั้งหมด ${j.of} คน`; const m = l.querySelector('.me'); if (m) l.scrollTop = m.offsetTop - l.offsetTop - l.clientHeight / 2;
  } catch (e) { if (list.isConnected) list.replaceChildren('โหลดอันดับไม่ได้ เช็กอินเทอร์เน็ตแล้วลองใหม่', btn('ลองใหม่', () => board(back), 1)); }
}
/* ปุ่มส่งคะแนนในหน้าผล ส่งได้หนึ่งครั้งต่อหนึ่งรอบ */
function boardBtn(inp) {
  if (sentRun) return btn('ดูอันดับ', () => board(result));
  const note = el('p', { cls: 'sub', role: 'status' }, 'ทุกคนที่เปิดเกมจะเห็นชื่อนี้ ใช้ชื่อเล่นก็พอ'), b = btn('ส่งคะแนนขึ้นอันดับ', async () => {
    if (!inp.value.trim()) { note.textContent = 'ใส่ชื่อก่อนส่งคะแนน'; return inp.focus(); }
    b.disabled = inp.disabled = true; note.textContent = 'กำลังส่งคะแนน';
    try { const j = await call({ a: 'score', name: inp.value.trim(), score, age: Date.now() - began }); if (!j.counted) { b.hidden = true; note.textContent = j.why === 'closed' ? 'ตอนนี้ปิดรับคะแนนอยู่ คะแนนนี้ไม่ขึ้นอันดับ' : j.why === 'late' ? 'หมดเวลาแข่งแล้ว คะแนนนี้ไม่ขึ้นอันดับ' : 'พิธีกรเริ่มรอบใหม่ไปแล้ว เล่นใหม่อีกครั้งเพื่อเข้าแข่ง'; return; } sentRun = true; if (b.isConnected) board(result, j); } catch (e) { b.disabled = inp.disabled = false; note.textContent = 'ส่งไม่ได้ เช็กอินเทอร์เน็ตแล้วกดอีกครั้ง'; }
  }); return el('div', {}, b, note);
}
