/**
 * Papa's Lifeline: appointment requests -> Google Sheet
 *
 * Paste this whole file into Extensions > Apps Script of your Google Sheet,
 * then deploy it as a Web app (see SETUP-GOOGLE-SHEETS.md).
 */

// Optional: get an email for every new booking. Leave "" to turn off.
const NOTIFY_EMAIL = "papaslifeline.in@gmail.com";

const SHEET_NAME = "Appointments";
const HEADERS = [
  "Submitted at", "Status", "Name", "Phone", "Pet name", "Pet type",
  "Service", "Branch", "Preferred date", "Notes",
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const p = (e && e.parameter) || {};

    // Spam trap: real visitors never fill the hidden "website" field.
    if (p.website) return json({ ok: true });

    const name = clean(p.name, 100);
    const phone = clean(p.phone, 30);
    if (!name || !phone) return json({ ok: false, error: "Name and phone are required." });

    const row = [
      Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm"),
      "New",
      name,
      phone,
      clean(p.pet, 60),
      clean(p.petType, 30),
      clean(p.service, 80),
      clean(p.branch, 40),
      clean(p.date, 20),
      clean(p.message, 1000),
    ];

    getSheet().appendRow(row);

    if (NOTIFY_EMAIL) {
      try {
        MailApp.sendEmail({
          to: NOTIFY_EMAIL,
          subject: "New appointment: " + name + " (" + row[6] + ", " + row[7] + ")",
          body: HEADERS.map(function (h, i) { return h + ": " + row[i]; }).join("\n") +
            "\n\nOpen the sheet: " + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
        });
      } catch (mailErr) {
        // The booking is already saved; a mail failure shouldn't fail the request.
        console.error(mailErr);
      }
    }

    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: "Server error. Please call or WhatsApp us." });
  } finally {
    lock.releaseLock();
  }
}

// Visiting the web app URL in a browser shows this, which is handy to check it's live.
function doGet() {
  return json({ ok: true, message: "Papa's Lifeline booking endpoint is running." });
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#ffc72c");
    sheet.setFrozenRows(1);
    // Status column: dropdown so staff can track each request.
    const rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(["New", "Called", "Confirmed", "Completed", "Cancelled"], true)
      .build();
    sheet.getRange("B2:B").setDataValidation(rule);
  }
  return sheet;
}

// Trim, cap length, and stop text being treated as a spreadsheet formula.
function clean(value, max) {
  let s = String(value == null ? "" : value).trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
