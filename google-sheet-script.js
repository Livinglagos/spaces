/*
  SPACES BY LIVING LAGOS · waitlist and enquiry collector for Google Sheets
  Paste this into Extensions > Apps Script in the Google Sheet, then Deploy as a web app.
  Every waitlist sign-up lands in the "Waitlist" tab, every enquiry in the "Enquiries" tab.
*/
var NOTIFY_EMAIL = '';   // optional: an email address to alert for each new enquiry, e.g. 'hello@yourdomain.com'
var DIGEST_EMAIL = 'spaces@mylivinglagos.com';   // gets one email a day listing new waitlist sign-ups (none on quiet days)

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents || '{}');
    if (d.website || d.company) return ok_();            // spam trap filled in: ignore quietly
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (d.form === 'enquiry') {
      var sh = sheet_(ss, 'Enquiries', ['Received', 'Name', 'Email', 'Phone', 'Topic', 'City', 'Dates', 'Message', 'Page']);
      sh.appendRow([new Date(), d.name || '', d.email || '', d.phone || '', d.topic || '', d.city || '', d.dates || '', d.message || '', d.page || '']);
      if (NOTIFY_EMAIL) MailApp.sendEmail(NOTIFY_EMAIL, 'New Spaces enquiry from ' + (d.name || d.email),
        'Name: ' + d.name + '\nEmail: ' + d.email + '\nPhone: ' + (d.phone || '') + '\nTopic: ' + (d.topic || '') +
        '\nCity: ' + (d.city || '') + '\nDates: ' + (d.dates || '') + '\n\n' + (d.message || ''));
    } else {
      var email = String(d.email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return ok_();
      var w = sheet_(ss, 'Waitlist', ['Joined', 'Email', 'Signed up on']);
      var last = w.getLastRow();
      var seen = last > 1 ? w.getRange(2, 2, last - 1, 1).getValues().some(function (r) { return String(r[0]).toLowerCase() === email; }) : false;
      if (!seen) w.appendRow([new Date(), email, d.source || '']);
    }
    return ok_();
  } finally {
    lock.releaseLock();
  }
}

function sheet_(ss, name, head) {
  var sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(head); sh.setFrozenRows(1); sh.getRange(1, 1, 1, head.length).setFontWeight('bold'); }
  return sh;
}
function ok_() { return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON); }

/* ---- daily waitlist summary ----
   Run setupDailyDigest() once (Run button above) to switch it on: every morning around 8am Lagos time,
   DIGEST_EMAIL gets one email listing the people who joined since the last one. No email on days nobody joins. */
function setupDailyDigest() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'dailyDigest') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('dailyDigest').timeBased().everyDays(1).atHour(8).inTimezone('Africa/Lagos').create();
  var w = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Waitlist');
  PropertiesService.getScriptProperties().setProperty('lastRow', String(w ? w.getLastRow() : 1));
}
function dailyDigest() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), w = ss.getSheetByName('Waitlist');
  if (!w || !DIGEST_EMAIL) return;
  var props = PropertiesService.getScriptProperties();
  var from = Number(props.getProperty('lastRow') || 1), last = w.getLastRow();
  if (last <= from) return;
  var rows = w.getRange(from + 1, 1, last - from, 3).getValues();
  var tz = 'Africa/Lagos', total = last - 1;
  var lines = rows.map(function (r) { return '\u2022 ' + r[1] + '  (' + Utilities.formatDate(new Date(r[0]), tz, 'd MMM, h:mm a') + ', ' + (r[2] || 'site') + ')'; });
  var n = rows.length;
  MailApp.sendEmail({
    to: DIGEST_EMAIL,
    subject: n + (n === 1 ? ' new person' : ' new people') + ' joined the Spaces waitlist',
    body: n + (n === 1 ? ' person' : ' people') + ' joined the waitlist since the last update:\n\n' + lines.join('\n') +
          '\n\nTotal on the waitlist: ' + total + '\nFull list: ' + ss.getUrl()
  });
  props.setProperty('lastRow', String(last));
}
