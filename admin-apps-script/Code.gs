/**
 * MI LIFESTYLE HUB — PRIVATE ADMIN CRM
 * Separate Apps Script project from the public lead form.
 * Deploy: Execute as user accessing; access: Google account users.
 */
const ADMIN_CONFIG = Object.freeze({
  SPREADSHEET_ID: '1gil6EJxtF1CEQ0BstQa6zEPb0iYSjAf3i2S353086sY',
  SHEET_NAME: 'தாள்1',
  ADMIN_EMAIL_ALLOWLIST: ['Sathiyarajkkt@gmail.com']
});

function doGet() {
  requireAdmin_();
  return HtmlService.createHtmlOutputFromFile('Admin')
    .setTitle('Mi Lifestyle Hub — Admin CRM')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function getDashboardData() {
  requireAdmin_();
  const sheet = getSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return {rows: [], summary: emptySummary_(), generatedAt: new Date().toISOString()};
  const values = sheet.getRange(2, 1, lastRow - 1, 14).getValues();
  const rows = values.map((r, i) => ({
    rowNumber: i + 2,
    createdAt: r[0] instanceof Date ? r[0].toISOString() : String(r[0] || ''),
    name: String(r[1] || ''), whatsapp: String(r[2] || ''),
    city: String(r[3] || ''), interest: String(r[4] || ''),
    occupation: String(r[5] || ''), email: String(r[6] || ''),
    leadType: String(r[7] || ''), source: String(r[8] || ''),
    referral: String(r[9] || ''), message: String(r[10] || ''),
    status: String(r[11] || 'New'), notes: String(r[12] || ''),
    nextFollowUp: r[13] instanceof Date
      ? Utilities.formatDate(r[13], Session.getScriptTimeZone(), 'yyyy-MM-dd')
      : String(r[13] || '')
  })).reverse();

  const summary = emptySummary_();
  summary.total = rows.length;
  rows.forEach(row => {
    if (row.status === 'New') summary.newLeads++;
    if (row.status === 'Contacted') summary.contacted++;
    if (row.status === 'Interested') summary.interested++;
    if (row.status === 'Converted') summary.converted++;
    if (row.status === 'Not Interested') summary.notInterested++;
    const source = row.source || 'Unknown';
    summary.sources[source] = (summary.sources[source] || 0) + 1;
  });
  return {rows, summary, generatedAt: new Date().toISOString()};
}

function updateLead(payload) {
  requireAdmin_();
  if (!payload || !Number.isInteger(Number(payload.rowNumber))) throw new Error('Invalid lead row.');
  const rowNumber = Number(payload.rowNumber);
  const sheet = getSheet_();
  if (rowNumber < 2 || rowNumber > sheet.getLastRow()) throw new Error('Lead record not found.');
  const allowed = ['New', 'Contacted', 'Interested', 'Converted', 'Not Interested'];
  const status = String(payload.status || 'New').trim();
  if (!allowed.includes(status)) throw new Error('Invalid status.');
  const notes = String(payload.notes || '').replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, 1000);
  const followUp = String(payload.nextFollowUp || '').trim();
  if (followUp && !/^\d{4}-\d{2}-\d{2}$/.test(followUp)) throw new Error('Invalid follow-up date.');
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    sheet.getRange(rowNumber, 12, 1, 3).setValues([[
      status, notes, followUp ? new Date(followUp + 'T12:00:00') : ''
    ]]);
  } finally { lock.releaseLock(); }
  return {success: true};
}

function requireAdmin_() {
  const email = String(Session.getActiveUser().getEmail() || '').toLowerCase();
  const allowed = ADMIN_CONFIG.ADMIN_EMAIL_ALLOWLIST.map(x => x.toLowerCase());
  if (!email || !allowed.includes(email)) {
    throw new Error('Access denied. Sign in with the authorised administrator Google account.');
  }
}

function getSheet_() {
  const ss = SpreadsheetApp.openById(ADMIN_CONFIG.SPREADSHEET_ID);
  const sheet = ss.getSheetByName(ADMIN_CONFIG.SHEET_NAME);
  if (!sheet) throw new Error('CRM sheet not found: ' + ADMIN_CONFIG.SHEET_NAME);
  if (sheet.getLastColumn() < 14) throw new Error('CRM sheet does not contain all 14 columns.');
  return sheet;
}

function emptySummary_() {
  return {total: 0, newLeads: 0, contacted: 0, interested: 0, converted: 0, notInterested: 0, sources: {}};
}