/***********************************************************************
 * The Faith Convention: feedback backend (Google Apps Script)
 *
 * The feedback form on allabouttfc.com sends each entry to the website
 * (/api/tfc-feedback), which posts it here. Each one becomes a row on the
 * "Feedback" tab. A "Summary" tab counts them, and "To share" lists the
 * appreciation people said can be shared publicly.
 *
 * Keep this sheet to the few leaders who should read feedback. It is
 * separate from the registrations sheet on purpose.
 *
 * SETUP (once):
 *   1. Go to script.google.com -> New project (or open it from a Google
 *      Sheet: Extensions -> Apps Script). On its own, setup makes a
 *      "TFC Feedback" sheet in your Drive.
 *   2. Delete what's there, paste this file, Save.
 *   3. Set API_KEY below. It must equal TFC_FEEDBACK_API_KEY on the website.
 *   4. Pick setup in the function menu and press Run. Allow access when asked.
 *      It prints the sheet's link in the Execution log.
 *   5. Deploy -> New deployment -> type: Web app.
 *      Execute as: Me. Who has access: Anyone. Deploy.
 *      Copy the Web app URL (ends in /exec). It goes into
 *      TFC_FEEDBACK_WEBAPP_URL on the website (Vercel).
 *   After editing this script later: Deploy -> Manage deployments -> edit
 *   (pencil) -> Version: New version -> Deploy. The URL stays the same.
 ***********************************************************************/

const API_KEY = ""; // must equal TFC_FEEDBACK_API_KEY on the website

const SHEET = "Feedback";
const SUMMARY = "Summary";
const SHARE = "To share";
const HEADERS = [
  "Timestamp", "Type", "About", "Joined", "Feedback", "Name", "Phone",
  "OK to share publicly", "Status", "Notes",
];
const KINDS = ["Observation", "Suggestion", "Appreciation"];
const ABOUT = [
  "Worship", "The Word", "Prayer", "Children's church", "Welcome and ushering",
  "Venue and seating", "Sound and screens", "Livestream", "Food", "Other",
];
const STATUSES = ["New", "Read", "Acting on it", "Done"];

/* ------------------------------------------------------------ web app */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (API_KEY && (!e || !e.parameter || e.parameter.key !== API_KEY)) {
      return json_({ ok: false, error: "Unauthorized" });
    }
    const d = JSON.parse(e.postData.contents);
    if (d.website) return json_({ ok: true }); // bot trap
    if (KINDS.indexOf(d.kind) < 0 || !d.message) return json_({ ok: false, error: "Type and feedback are required" });

    lock.waitLock(20000);
    sheet_().appendRow([
      new Date(),
      clean_(d.kind),
      clean_((d.about || []).join(", ")),
      clean_(d.joined),
      clean_(d.message),
      clean_(d.name),
      d.phone ? "'" + String(d.phone).trim() : "",
      d.share ? "Yes" : "",
      "New",
      "",
    ]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/** Open the /exec URL in a browser to check it's running. */
function doGet() {
  return json_({ ok: true, message: "TFC feedback is running" });
}

/* --------------------------------------------------------------- setup */
function setup() {
  const ss = ss_();
  const sh = sheet_();

  // Status column: a dropdown leaders use to track what's been handled.
  sh.getRange("I2:I").setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build());

  const sum = ss.getSheetByName(SUMMARY) || ss.insertSheet(SUMMARY);
  sum.clear();
  const R = SHEET + "!";
  const rows = [
    ["TFC feedback", ""],
    ["Total", "=COUNTA(" + R + "B2:B)"],
    ["Not read yet", "=COUNTIF(" + R + "I2:I,\"New\")"],
    ["", ""],
    ["Type", ""],
  ];
  KINDS.forEach(function (k) { rows.push([k, "=COUNTIF(" + R + "B2:B,\"" + k + "\")"]); });
  rows.push(["", ""], ["About", ""]);
  ABOUT.forEach(function (a) { rows.push([a, "=COUNTIF(" + R + "C2:C,\"*" + a + "*\")"]); });
  rows.push(["", ""], ["Joined", ""]);
  ["In person", "Online", "Both"].forEach(function (j) { rows.push([j, "=COUNTIF(" + R + "D2:D,\"" + j + "\")"]); });
  rows.push(["", ""], ["Left a name", "=COUNTIF(" + R + "F2:F,\"?*\")"]);
  sum.getRange(1, 1, rows.length, 2).setValues(rows);
  sum.getRange("A1").setFontSize(14).setFontWeight("bold");
  rows.forEach(function (r, i) { if (r[0] && r[1] === "" && i) sum.getRange(i + 1, 1).setFontWeight("bold"); });
  sum.setColumnWidth(1, 240);

  // Appreciation people allowed us to share, newest first, first names only.
  const share = ss.getSheetByName(SHARE) || ss.insertSheet(SHARE);
  share.clear();
  share.getRange("A1").setFormula(
    "=IFERROR(QUERY({" + R + "A2:A," + R + "E2:E,ARRAYFORMULA(IF(" + R + "F2:F=\"\",\"\",REGEXEXTRACT(" + R + "F2:F&\" \",\"^\\S+\"))),"
    + R + "B2:B," + R + "H2:H},\"select Col1, Col2, Col3 where Col4 = 'Appreciation' and Col5 = 'Yes' order by Col1 desc label Col1 'When', Col2 'Appreciation', Col3 'First name'\",0),\"Nothing to share yet\")");
  share.setColumnWidth(2, 520);
  share.getRange("B:B").setWrap(true);

  Logger.log("Done. Your sheet: " + ss.getUrl());
  Logger.log("Now Deploy -> New deployment -> Web app (or a new version of the existing one).");
}

/* ------------------------------------------------------------- helpers */
function ss_() {
  const bound = SpreadsheetApp.getActiveSpreadsheet();
  if (bound) return bound;
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("SHEET_ID");
  if (id) return SpreadsheetApp.openById(id);
  const ss = SpreadsheetApp.create("TFC Feedback");
  props.setProperty("SHEET_ID", ss.getId());
  return ss;
}

function sheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET, 0);
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight("bold");
    sh.setFrozenRows(1);
    sh.getRange("A:A").setNumberFormat("d mmm yyyy, h:mm am/pm");
    sh.setColumnWidth(5, 480);
    sh.getRange("E:E").setWrap(true);
  }
  return sh;
}

/** Text that starts with = + - @ would run as a formula in Sheets. */
function clean_(v) {
  const s = String(v == null ? "" : v).trim();
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
