/**
 * ยอห์น ศิษย์ที่ทรงรัก - ตัวเก็บอันดับ
 * เก็บเฉพาะชื่อเล่นที่ผู้เล่นพิมพ์ คะแนน และรหัสสุ่มของเครื่อง ไม่ใช้ Google Sheet และไม่ขอสิทธิ์เข้าไฟล์ใดๆ
 */

// *** ตั้งรหัสพิธีกรตรงนี้ก่อนใช้งาน อย่างน้อย 6 ตัว ถ้าเว้นว่าง ปุ่มพิธีกรจะใช้ไม่ได้ ***
const HOST_PIN = '';

const TOP = 50, KEEP = 2000, MAX = 20000, GRACE = 30000;

function doGet() { return out_(board_('')); }

function doPost(e) {
  let q;
  try { q = JSON.parse(e.postData.contents) || {}; } catch (err) { return out_({ ok: false, error: 'bad' }); }
  if (q.pin !== undefined) return out_(host_(q));
  const dev = String(q.dev || '').replace(/[^\w-]/g, '').slice(0, 40), name = clean_(q.name);
  return out_(q.a === 'score' ? score_(q, dev, name) : board_(dev, name));
}

function score_(q, dev, name) {
  const score = Math.round(Number(q.score)), c = conf_(), now = Date.now(), began = now - Math.max(0, Number(q.age) || 0);
  if (!dev || !name || !(score > 0 && score <= MAX)) return { ok: false, error: 'bad' };
  const why = c.end && now > c.end + GRACE ? 'late' : c.start && began < c.start - 3000 ? 'early' : '';
  if (!why) {
    // หนึ่งชื่อต่อหนึ่งเครื่อง เก็บเฉพาะคะแนนที่ดีที่สุดของรอบ
    const store = store_(), key = 's:' + c.n + ':' + dev + ':' + name, old = JSON.parse(store.getProperty(key) || 'null');
    if (!old || score > old[1]) { store.setProperty(key, JSON.stringify([name, score, now, dev, old ? old[4] : 0])); drop_(); }
  }
  const b = board_(dev, name); b.counted = !why; b.why = why;
  return b;
}

// คำสั่งจากจอพิธีกร ต้องมีรหัส ใส่ผิดเกิน 20 ครั้งใน 10 นาทีจะล็อกชั่วคราว
function host_(q) {
  const cache = CacheService.getScriptCache(), bad = Number(cache.get('bad')) || 0;
  if (HOST_PIN.length < 6) return { ok: false, error: 'nopin' };
  if (bad >= 20) return { ok: false, error: 'locked' };
  if (String(q.pin) !== HOST_PIN) { cache.put('bad', String(bad + 1), 600); return { ok: false, error: 'pin' }; }
  const c = conf_(), now = Date.now(), store = store_();
  if (q.a === 'start') { const m = Math.min(180, Math.max(0, Number(q.mins) || 0)); save_({ n: c.n + 1, start: now, end: m ? now + m * 60000 : 0 }); }
  if (q.a === 'stop' && !(c.end && c.end <= now)) { c.end = now; save_(c); }
  if (q.a === 'open') { c.end = 0; save_(c); }
  if (q.a === 'hide') {
    const m = store.getProperties();
    Object.keys(m).forEach(function (k) { if (k.indexOf('s:' + c.n + ':') !== 0) return; const v = JSON.parse(m[k]); if (v[0] === q.name) { v[4] = 1; store.setProperty(k, JSON.stringify(v)); } });
    drop_();
  }
  return board_('');
}

function store_() { return PropertiesService.getScriptProperties(); }
function conf_() { return JSON.parse(store_().getProperty('conf') || '{"n":1,"start":0,"end":0}'); }
function save_(c) { store_().setProperty('conf', JSON.stringify(c)); drop_(); }
function drop_() { CacheService.getScriptCache().remove('all'); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function clean_(v) { return String(v == null ? '' : v).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14); }

// คะแนนของรอบปัจจุบัน เรียงมากไปน้อย พักในแคช 4 วินาที
function all_() {
  const cache = CacheService.getScriptCache(), hit = cache.get('all');
  if (hit) return JSON.parse(hit);
  const store = store_(), m = store.getProperties(), c = JSON.parse(m.conf || '{"n":1,"start":0,"end":0}'), pre = 's:' + c.n + ':', mine = [], old = [];
  Object.keys(m).forEach(function (k) { if (k.indexOf('s:') === 0) (k.indexOf(pre) === 0 ? mine : old).push({ k: k, v: JSON.parse(m[k]) }); });
  mine.sort(function (a, b) { return b.v[1] - a.v[1] || a.v[2] - b.v[2]; });
  old.sort(function (a, b) { return b.v[2] - a.v[2]; });
  // ที่เก็บมีจำกัด ถ้าเกินให้ตัดรอบเก่าที่สุดก่อน
  mine.concat(old).slice(KEEP).forEach(function (x) { store.deleteProperty(x.k); });
  const r = { c: c, l: mine.slice(0, KEEP).map(function (x) { return x.v; }).filter(function (v) { return !v[4]; }) }, s = JSON.stringify(r);
  if (s.length < 30000) cache.put('all', s, 4);
  return r;
}

function board_(dev, name) {
  const r = all_(), rows = r.l.map(function (x, i) { return { n: i + 1, name: x[0], score: x[1], me: !!dev && x[3] === dev && x[0] === name }; });
  return { ok: true, now: Date.now(), round: r.c, of: rows.length, top: rows.slice(0, TOP), me: rows.filter(function (x) { return x.me; })[0] || null };
}

// ล้างทุกอย่าง ใช้จากหน้านี้เท่านั้น: เลือก clearAll ด้านบน แล้วกด "เรียกใช้"
function clearAll() { store_().deleteAllProperties(); drop_(); }
