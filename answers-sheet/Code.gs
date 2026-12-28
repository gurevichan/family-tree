// Receives answers from the family page and adds each one as a row in this spreadsheet.
const LIMIT = 4000;
const clean = v => { const s = String(v == null ? '' : v).slice(0, LIMIT); return /^[=+\-@\t]/.test(s) ? "'" + s : s; };
function doPost(e) {
  const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  const lock = LockService.getScriptLock();
  try {
    const a = JSON.parse(e.postData.contents);
    if (!a.q || !a.text) return out({ ok: false });
    lock.waitLock(10000);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(['Received', 'Name', 'Question', 'Answer', 'Question id', 'Answer id']);
    sheet.appendRow([new Date(), clean(a.who), clean(a.question), clean(a.text), clean(a.q), clean(a.id)]);
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false });
  } finally {
    lock.releaseLock();
  }
}
