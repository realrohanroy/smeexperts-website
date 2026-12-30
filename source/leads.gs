/* Google Sheet side of the website's call-back form.

   1. Open a new Google Sheet. Extensions > Apps Script. Replace what is there with this file and save.
   2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Deploy and allow access.
   3. Copy the web app address (it ends in /exec) into LEADS_URL in source/gen.py and run gen.py.

   After changing this script: Deploy > Manage deployments > Edit > New version. The address stays the same. */

const HEAD = ['Time', 'Name', 'Phone', 'Needs help with', 'Page'];

function doPost(e) {
  const p = (e && e.parameter) || {}, reply = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  if (p.website) return reply({ ok: true }); // hidden field that only bots fill in
  const cut = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);
  const name = cut(p.name, 80), phone = cut(p.phone, 16);
  if (name.length < 2 || !/^\+?\d{8,15}$/.test(phone)) return reply({ ok: false });

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const book = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = book.getSheetByName('Leads');
    if (!sheet) { sheet = book.insertSheet('Leads'); sheet.appendRow(HEAD); sheet.setFrozenRows(1); }
    const text = v => "'" + v; // kept as plain text, so nothing a visitor types can run as a formula
    sheet.appendRow([new Date(), text(name), text(phone), text(cut(p.need, 60)), text(cut(p.page, 120))]);
    return reply({ ok: true });
  } catch (x) {
    return reply({ ok: false });
  } finally {
    lock.releaseLock();
  }
}
