/**
 * Petzi early-access backend — Google Apps Script bound to a Google Sheet.
 * Each sign-up becomes one row in the "Signups" tab; duplicates are ignored.
 *
 * Setup (once), signed in as the Sheet's owner:
 *   1. Open the "Website Responses" Sheet → Extensions → Apps Script → paste this file → Save.
 *   2. Deploy → New deployment → type: Web app → Execute as: Me, Who has access: Anyone → Deploy,
 *      and approve the permission prompt.
 *   3. Copy the Web app URL (ends in /exec).
 *   4. Put that URL in formEndpoint in src/lib/site.ts (or override it with NEXT_PUBLIC_FORM_ENDPOINT
 *      on Render) and redeploy: the URL is baked in at build time.
 * If the deploy dialog says "Something went wrong", retry in an Incognito window signed in to
 * the Sheet owner's account only; Apps Script breaks with several Google accounts signed in.
 * After editing this script later, use Deploy → Manage deployments → Edit → New version,
 * so the /exec URL stays the same.
 */

const SHEET_NAME = "Signups";
const NOTIFY_EMAIL = ""; // optional: address to email on every new sign-up

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const data = JSON.parse((e.postData && e.postData.contents) || "{}");
    const email = String(data.email || "").trim().toLowerCase().slice(0, 254);
    // strip leading = + - @ so Sheets never treats the input as a formula
    const city = String(data.city || "").trim().replace(/^[=+\-@\s]+/, "").slice(0, 80);
    const page = String(data.page || "").slice(0, 300);
    // must start with a letter/digit, so it can never be read as a formula
    if (!/^[a-z0-9][^\s@"'()]*@[^\s@"'()]+\.[^\s@"'()]+$/.test(email)) return reply({ ok: false, error: "invalid_email" });

    lock.waitLock(10000); // serialise writes so concurrent sign-ups never collide
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(["Signed up at", "Email", "City", "Page"]);
      sheet.setFrozenRows(1);
    }
    const last = sheet.getLastRow();
    const known = last > 1 ? sheet.getRange(2, 2, last - 1, 1).getValues().flat() : [];
    if (known.indexOf(email) !== -1) return reply({ ok: true, duplicate: true });

    sheet.appendRow([new Date(), email, city, page.replace(/^[=+\-@\s]+/, "")]);
    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, "New Petzi early-access sign-up", email + (city ? " — " + city : ""));
    }
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: "server_error" });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function doGet() {
  return reply({ ok: true, service: "petzi-early-access" });
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
