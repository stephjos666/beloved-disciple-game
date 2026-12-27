/**
 * ยอห์น ศิษย์ที่ทรงรัก - ตัวเก็บอันดับ
 * เก็บเฉพาะชื่อเล่นที่ผู้เล่นพิมพ์ คะแนน และรหัสสุ่มของเครื่อง ไม่ใช้ Google Sheet และไม่ขอสิทธิ์เข้าไฟล์ใดๆ
 */
const TOP = 50, KEEP = 2000, MAX = 20000;

function doGet() { return out_(board_('')); }

function doPost(e) {
  let q;
  try { q = JSON.parse(e.postData.contents) || {}; } catch (err) { return out_({ ok: false, error: 'bad' }); }
  const dev = String(q.dev || '').replace(/[^\w-]/g, '').slice(0, 40);
  if (q.a === 'score') {
    const name = clean_(q.name), score = Math.round(Number(q.score));
    if (!dev || !name || !(score > 0 && score <= MAX)) return out_({ ok: false, error: 'bad' });
    const store = PropertiesService.getScriptProperties(), key = 's:' + dev + ':' + name, old = JSON.parse(store.getProperty(key) || 'null');
    // หนึ่งชื่อต่อหนึ่งเครื่อง เก็บเฉพาะคะแนนที่ดีที่สุด
    if (!old || score > old[1]) { store.setProperty(key, JSON.stringify([name, score, Date.now(), dev])); CacheService.getScriptCache().remove('all'); }
    const b = board_(dev, name); b.best = old ? Math.max(old[1], score) : score;
    return out_(b);
  }
  return out_(board_(dev, clean_(q.name)));
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function clean_(v) { return String(v == null ? '' : v).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14); }

function all_() {
  const c = CacheService.getScriptCache(), hit = c.get('all');
  if (hit) return JSON.parse(hit);
  const store = PropertiesService.getScriptProperties(), m = store.getProperties();
  const keys = Object.keys(m).filter(function (k) { return k.indexOf('s:') === 0; });
  const l = keys.map(function (k) { return { k: k, v: JSON.parse(m[k]) }; }).sort(function (a, b) { return b.v[1] - a.v[1] || a.v[2] - b.v[2]; });
  // ที่เก็บมีจำกัด ถ้าเกินให้ตัดอันดับท้ายสุดออก
  l.splice(KEEP).forEach(function (x) { store.deleteProperty(x.k); });
  const v = l.map(function (x) { return x.v; }), s = JSON.stringify(v);
  if (s.length < 30000) c.put('all', s, 5);
  return v;
}

function board_(dev, name) {
  const l = all_(), row = function (x, i) { return { n: i + 1, name: x[0], score: x[1], me: !!dev && x[3] === dev && x[0] === name }; };
  const rows = l.map(row);
  return { ok: true, of: l.length, top: rows.slice(0, TOP), me: rows.filter(function (x) { return x.me; })[0] || null };
}

// ลบชื่อที่ไม่เหมาะสม: ใส่ชื่อในเครื่องหมายคำพูด เลือก removeName ด้านบน แล้วกด "เรียกใช้"
function removeName() {
  const NAME = '';
  const store = PropertiesService.getScriptProperties(), m = store.getProperties();
  Object.keys(m).forEach(function (k) { if (NAME && k.indexOf('s:') === 0 && JSON.parse(m[k])[0] === NAME) store.deleteProperty(k); });
  CacheService.getScriptCache().remove('all');
}

// ล้างอันดับทั้งหมด เริ่มแข่งใหม่
function clearAll() {
  PropertiesService.getScriptProperties().deleteAllProperties();
  CacheService.getScriptCache().remove('all');
}
