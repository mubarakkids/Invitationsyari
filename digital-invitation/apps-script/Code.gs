/**
 * InvitationSyari backend. Paste into Extensions > Apps Script of a Google Sheet,
 * then Deploy as a Web app (Execute as: Me, Who has access: Anyone).
 * To hide a wish, type anything in the "sembunyikan" column of the RSVP sheet.
 */
var SHEETS = {
  Undangan: ['dibuat', 'id', 'kunci_hash', 'data'],
  RSVP: ['waktu', 'id', 'nama', 'kehadiran', 'jumlah', 'ucapan', 'sembunyikan']
};
var TEMPLATES = ['sakinah', 'mawaddah', 'rahmah', 'nusantara', 'hilal', 'raudhah'];
var ATTEND = ['hadir', 'tidak', 'ragu'];

function doGet(e) {
  return handle_(function () {
    var id = String((e && e.parameter && e.parameter.id) || '');
    var row = find_(id);
    if (!row) return { ok: false, error: 'Undangan tidak ditemukan.' };
    return { ok: true, invitation: JSON.parse(row.values[3]), wishes: wishes_(id) };
  });
}

function doPost(e) {
  return handle_(function () {
    var body = (e && e.postData && e.postData.contents) || '';
    if (body.length > 20000) return { ok: false, error: 'Data terlalu besar.' };
    var req = JSON.parse(body);
    if (req.action === 'publish') return locked_(function () { return publish_(req); });
    if (req.action === 'rsvp') return locked_(function () { return rsvp_(req); });
    return { ok: false, error: 'Permintaan tidak dikenal.' };
  });
}

function handle_(fn) {
  var out;
  try { out = fn(); } catch (err) {
    console.error(err);
    out = { ok: false, error: 'Server sedang bermasalah. Coba lagi.' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function locked_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return { ok: false, error: 'Server sedang sibuk. Coba lagi.' };
  try { return fn(); } finally { lock.releaseLock(); }
}

/* Simple spam brake shared by all visitors. */
function allow_(kind, perHour) {
  var cache = CacheService.getScriptCache();
  var key = kind + Math.floor(Date.now() / 3600000);
  var n = Number(cache.get(key) || 0);
  if (n >= perHour) return false;
  cache.put(key, String(n + 1), 3700);
  return true;
}

function sheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(SHEETS[name]);
  }
  return sh;
}

function text_(v, max) { return String(v == null ? '' : v).trim().slice(0, max); }
/* Stops visitors' text from being run as a spreadsheet formula. */
function cell_(v) { return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }

function hash_(v) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, v));
}

function find_(id) {
  if (!/^[a-f0-9]{12}$/.test(id)) return null;
  var rows = sheet_('Undangan').getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][1]) === id) return { row: i + 1, values: rows[i] };
  }
  return null;
}

/* Keeps only known fields, with length limits. */
function clean_(d) {
  d = d || {};
  var venue = d.venue || {}, verse = d.verse;
  var out = {
    template: TEMPLATES.indexOf(d.template) >= 0 ? d.template : TEMPLATES[0],
    eyebrow: text_(d.eyebrow, 40), title: text_(d.title, 40), date: text_(d.date, 10),
    intro: text_(d.intro, 400),
    hosts: (d.hosts || []).slice(0, 2).map(function (h) { return { name: text_(h.name, 60), note: text_(h.note, 120) }; }),
    events: (d.events || []).slice(0, 4).map(function (x) { return { name: text_(x.name, 60), time: text_(x.time, 40) }; }),
    venue: { name: text_(venue.name, 80), address: text_(venue.address, 200) },
    verse: verse ? { arabic: text_(verse.arabic, 600), meaning: text_(verse.meaning, 500), source: text_(verse.source, 60) } : null
  };
  var complete = out.title && /^\d{4}-\d{2}-\d{2}$/.test(out.date) && out.hosts.length &&
    out.hosts.every(function (h) { return h.name; }) && out.events.length &&
    out.events.every(function (x) { return x.name && x.time; }) && out.venue.name && out.venue.address;
  return complete ? out : null;
}

function publish_(req) {
  var data = clean_(req.data);
  if (!data) return { ok: false, error: 'Isian wajib belum lengkap.' };
  if (!allow_('publish', 60)) return { ok: false, error: 'Terlalu banyak permintaan. Coba satu jam lagi.' };
  var sh = sheet_('Undangan');
  if (req.id) {
    var old = find_(String(req.id));
    if (!old || old.values[2] !== hash_(String(req.key))) {
      return { ok: false, error: 'Undangan lama tidak bisa diperbarui dari perangkat ini.', gone: true };
    }
    sh.getRange(old.row, 4).setValue(JSON.stringify(data));
    return { ok: true, id: req.id, key: req.key };
  }
  var id = Utilities.getUuid().replace(/-/g, '').slice(0, 12);
  var key = Utilities.getUuid();
  /* The leading apostrophe keeps an all-digit id from becoming a number. */
  sh.appendRow([new Date(), "'" + id, hash_(key), JSON.stringify(data)]);
  return { ok: true, id: id, key: key };
}

function rsvp_(req) {
  var id = String(req.id || '');
  if (!find_(id)) return { ok: false, error: 'Undangan tidak ditemukan.' };
  var name = text_(req.name, 60), attend = String(req.attend);
  if (!name || ATTEND.indexOf(attend) < 0) return { ok: false, error: 'Isi nama dan kehadiran.' };
  var count = attend === 'hadir' ? Math.min(10, Math.max(1, parseInt(req.count, 10) || 1)) : 0;
  if (!allow_('rsvp', 300)) return { ok: false, error: 'Terlalu banyak kiriman. Coba satu jam lagi.' };
  sheet_('RSVP').appendRow([new Date(), "'" + id, cell_(name), attend, count, cell_(text_(req.message, 300)), '']);
  return { ok: true };
}

/* Newest 50 visible wishes. Attendance and head counts stay private. */
function wishes_(id) {
  return sheet_('RSVP').getDataRange().getValues().slice(1)
    .filter(function (r) { return String(r[1]) === id && r[5] && !r[6]; })
    .slice(-50).reverse()
    .map(function (r) { return { name: String(r[2]), message: String(r[5]) }; });
}
