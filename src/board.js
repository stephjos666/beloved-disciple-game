/* ================= อันดับรวมของทุกคน ================= */
let dev = store.get('dev', ''), sentRun = false, began = 0; if (!dev) { dev = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('dev', dev); }
async function call(b) {
  const a = new AbortController(), t = setTimeout(() => a.abort(), 25000);
  try { const j = await (await fetch(BOARD, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ dev, name: store.get('name', '').trim(), ...b }), signal: a.signal })).json(); if (!j.ok) throw Error(j.error); return j; } finally { clearTimeout(t); }
}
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
  if (!BOARD) return null; if (sentRun) return btn('ดูอันดับ', () => board(result));
  const note = el('p', { cls: 'sub', role: 'status' }, 'ทุกคนที่เปิดเกมจะเห็นชื่อนี้ ใช้ชื่อเล่นก็พอ'), b = btn('ส่งคะแนนขึ้นอันดับ', async () => {
    if (!inp.value.trim()) { note.textContent = 'ใส่ชื่อก่อนส่งคะแนน'; return inp.focus(); }
    b.disabled = inp.disabled = true; note.textContent = 'กำลังส่งคะแนน';
    try { const j = await call({ a: 'score', name: inp.value.trim(), score, age: Date.now() - began }); if (!j.counted) { b.hidden = true; note.textContent = j.why === 'late' ? 'หมดเวลาแข่งแล้ว คะแนนนี้ไม่ขึ้นอันดับ' : 'พิธีกรเริ่มรอบใหม่ไปแล้ว เล่นใหม่อีกครั้งเพื่อเข้าแข่ง'; return; } sentRun = true; if (b.isConnected) board(result, j); } catch (e) { b.disabled = inp.disabled = false; note.textContent = 'ส่งไม่ได้ เช็กอินเทอร์เน็ตแล้วกดอีกครั้ง'; }
  }); return el('div', {}, b, note);
}
