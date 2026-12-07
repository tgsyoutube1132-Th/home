/**
 * Tra cứu căn hộ: phần máy chủ chạy trên Google Apps Script.
 * Gắn vào một Google Sheet, đọc và ghi danh sách căn hộ cho trang web.
 *
 * ĐỔI MÃ NHÓM trước khi triển khai. Ai có mã này mới thêm, nhập, xóa được.
 * Ai cũng đọc được danh sách khi có link của trang web.
 */
const CODE = "doi-ma-nay";
const SHEET = "Dữ liệu";

const HEAD = ["Tên", "Chủ đầu tư", "Địa điểm", "Số tầng", "Trạng thái", "Diện tích", "Giá tiền", "Tổng tiền",
              "Vị trí", "Liên hệ", "Nguồn", "Note", "ID", "Ngày thêm"];
const KEYS = ["name", "investor", "location", "floors", "status", "area", "price", "total",
              "position", "contact", "source", "note", "id", "added"];
const NUMERIC = ["floors", "area", "price", "total"];
const ID_COL = 13;

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) sh = ss.insertSheet(SHEET);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight("bold");
    sh.getRange("J:J").setNumberFormat("@"); // giữ số 0 đầu của số điện thoại
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function clean_(key, v) {
  if (v === null || v === undefined || v === "") return "";
  if (NUMERIC.indexOf(key) > -1) {
    const n = Number(v);
    return isFinite(n) ? n : "";
  }
  let s = String(v).trim().slice(0, 1000);
  if (/^[=+\-@]/.test(s)) s = " " + s; // tránh bị Google Sheets hiểu là công thức
  return s;
}

function doGet() {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet_();
    const last = sh.getLastRow();
    if (last < 2) return json_({ ok: true, rows: [] });

    const values = sh.getRange(2, 1, last - 1, HEAD.length).getValues();
    let fixed = false;
    const rows = [];
    values.forEach(function (v) {
      if (!String(v[0]).trim()) return;
      if (!v[ID_COL - 1]) { v[ID_COL - 1] = Utilities.getUuid(); fixed = true; } // dòng nhập tay trong Sheet
      const o = {};
      KEYS.forEach(function (k, j) { o[k] = v[j] === "" ? null : v[j]; });
      rows.push(o);
    });
    if (fixed) {
      const ids = values.map(function (v) { return [v[ID_COL - 1]]; });
      sh.getRange(2, ID_COL, ids.length, 1).setValues(ids);
    }
    return json_({ ok: true, rows: rows.reverse() }); // mới nhất trước
  } finally {
    lock.releaseLock();
  }
}

function doPost(e) {
  let req;
  try {
    req = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: "bad_request" });
  }
  if (!req || req.code !== CODE) return json_({ ok: false, error: "wrong_code" });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet_();

    if (req.action === "add" || req.action === "import") {
      const list = req.action === "add" ? [req.row] : req.rows;
      if (!Array.isArray(list) || !list.length) return json_({ ok: false, error: "bad_request" });
      const now = new Date().toISOString();
      const out = [];
      list.forEach(function (r) {
        if (!r || !String(r.name || "").trim()) return;
        out.push(KEYS.map(function (k) {
          if (k === "id") return Utilities.getUuid();
          if (k === "added") return now;
          return clean_(k, r[k]);
        }));
      });
      if (out.length) sh.getRange(sh.getLastRow() + 1, 1, out.length, HEAD.length).setValues(out);
      return json_({ ok: true, added: out.length });
    }

    if (req.action === "delete") {
      const last = sh.getLastRow();
      if (last >= 2) {
        const ids = sh.getRange(2, ID_COL, last - 1, 1).getValues();
        for (let i = 0; i < ids.length; i++) {
          if (ids[i][0] === req.id) { sh.deleteRow(i + 2); return json_({ ok: true }); }
        }
      }
      return json_({ ok: false, error: "not_found" });
    }

    return json_({ ok: false, error: "unknown_action" });
  } finally {
    lock.releaseLock();
  }
}
