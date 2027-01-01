/**
 * RSVP backend. Paste into the Apps Script editor of the RSVP Google Sheet
 * (Extensions → Apps Script) and deploy as a web app (see CLAUDE.md).
 *
 * Sheet "Guests":    code | name | seats
 * Sheet "Responses": created automatically; one row per code, updated on repeat replies.
 *
 * Errors are returned as codes; js/i18n.js turns them into English/Czech messages.
 */

const GUESTS_SHEET = "Guests";
const RESPONSES_SHEET = "Responses";
// TODO: keep in sync with the final form fields in index.html.
const FIELDS = ["name", "attending", "guests", "tent", "diet", "message"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const code = String(data.code || "").trim().toUpperCase();

    const guest = findGuest(code);
    if (!guest) return reply({ ok: false, error: "unknown_code" });

    const guests = Number(data.guests) || 1;
    if (data.attending === "yes" && guests > guest.seats) {
      return reply({ ok: false, error: "too_many_guests", seats: guest.seats });
    }

    const updated = saveResponse(code, data);
    return reply({ ok: true, updated });
  } catch (err) {
    return reply({ ok: false, error: "failed" });
  } finally {
    lock.releaseLock();
  }
}

function findGuest(code) {
  if (!code) return null;
  const rows = SpreadsheetApp.getActive().getSheetByName(GUESTS_SHEET).getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).trim().toUpperCase() === code) {
      return { name: rows[i][1], seats: Number(rows[i][2]) || 1 };
    }
  }
  return null;
}

// Returns true if an earlier reply for this code was overwritten.
function saveResponse(code, data) {
  const ss = SpreadsheetApp.getActive();
  const sheet = ss.getSheetByName(RESPONSES_SHEET) || ss.insertSheet(RESPONSES_SHEET);
  if (sheet.getLastRow() === 0) sheet.appendRow(["code", ...FIELDS, "updated"]);

  const row = [code, ...FIELDS.map((f) => data[f] ?? ""), new Date()];
  const codes = sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues().flat();
  const index = codes.indexOf(code);

  if (index > 0) {
    sheet.getRange(index + 1, 1, 1, row.length).setValues([row]);
    return true;
  }
  sheet.appendRow(row);
  return false;
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
