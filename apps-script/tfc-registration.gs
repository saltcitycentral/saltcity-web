/***********************************************************************
 * The Faith Convention 2026: registration backend (Google Apps Script)
 *
 * The form on allabouttfc.com sends each registration to the website
 * (/api/tfc-register), which posts it here. Each one becomes a row on the
 * "Registrations" tab. A "Summary" tab counts them up.
 *
 * SETUP (once):
 *   1. Open the script: either from a Google Sheet (Extensions -> Apps
 *      Script) or on its own at script.google.com. Both work: on its own,
 *      setup makes a "TFC 2026 Registrations" sheet in your Drive.
 *   2. Delete what's there, paste this file, Save.
 *   3. Set API_KEY below. It must equal TFC_REGISTER_API_KEY on the website.
 *   4. Pick setup in the function menu and press Run. Allow access when asked.
 *      It makes the Registrations and Summary tabs and prints the sheet's
 *      link in the Execution log.
 *   5. Deploy -> New deployment -> type: Web app.
 *      Execute as: Me. Who has access: Anyone. Deploy.
 *      Copy the Web app URL (ends in /exec). It goes into
 *      TFC_REGISTER_WEBAPP_URL on the website (Vercel).
 *   After editing this script later: Deploy -> Manage deployments -> edit
 *   (pencil) -> Version: New version -> Deploy. The URL stays the same.
 ***********************************************************************/

const API_KEY = ""; // must equal TFC_REGISTER_API_KEY on the website

const SHEET = "Registrations";
const SUMMARY = "Summary";
const HEADERS = [
  "Timestamp", "Full name", "Phone", "Email", "Location", "Gender", "Age",
  "Joining", "First TFC?", "Heard about TFC via", "Heard via (other)", "Registered before?",
];
const HEARD_VIA = [
  "Banner", "Flyer", "Rally", "Church announcement", "WhatsApp", "Instagram",
  "Facebook", "YouTube", "TikTok", "Friend or family", "Other",
];
const AGE_RANGES = ["Under 18", "18–24", "25–34", "35–44", "45–54", "55+"];

/* ------------------------------------------------------------ web app */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (API_KEY && (!e || !e.parameter || e.parameter.key !== API_KEY)) {
      return json_({ ok: false, error: "Unauthorized" });
    }
    const d = JSON.parse(e.postData.contents);
    if (d.website) return json_({ ok: true }); // bot trap
    if (!d.fullName || !d.phone) return json_({ ok: false, error: "Name and phone are required" });

    lock.waitLock(20000); // two people registering at the same moment
    const sh = sheet_();
    const phone = digits_(d.phone);
    const before = sh.getLastRow() > 1
      ? sh.getRange(2, 3, sh.getLastRow() - 1, 1).getValues().some(function (r) { return digits_(r[0]) === phone; })
      : false;

    sh.appendRow([
      new Date(),
      clean_(d.fullName),
      "'" + String(d.phone).trim(), // kept as text: leading 0 and + survive
      clean_(d.email),
      clean_(d.location),
      clean_(d.gender),
      clean_(d.ageRange),
      clean_(d.attending),
      clean_(d.firstTime),
      clean_((d.heardVia || []).join(", ")),
      clean_(d.heardOther),
      before ? "Yes" : "",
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
  return json_({ ok: true, message: "TFC 2026 registration is running" });
}

/* --------------------------------------------------------------- setup */
function setup() {
  const ss = ss_();
  sheet_();

  const sum = ss.getSheetByName(SUMMARY) || ss.insertSheet(SUMMARY);
  sum.clear();
  const R = SHEET + "!";
  const rows = [
    ["TFC 2026 registrations", ""],
    ["Total", "=COUNTA(" + R + "B2:B)"],
    ["People who registered more than once", "=COUNTIF(" + R + "L2:L,\"Yes\")"],
    ["", ""],
    ["Joining", ""],
    ["In person", "=COUNTIF(" + R + "H2:H,\"In person\")"],
    ["Online", "=COUNTIF(" + R + "H2:H,\"Online\")"],
    ["", ""],
    ["First TFC", "=COUNTIF(" + R + "I2:I,\"Yes*\")"],
    ["Been before", "=COUNTIF(" + R + "I2:I,\"No*\")"],
    ["", ""],
    ["Gender", ""],
    ["Male", "=COUNTIF(" + R + "F2:F,\"Male\")"],
    ["Female", "=COUNTIF(" + R + "F2:F,\"Female\")"],
    ["", ""],
    ["Age", ""],
  ];
  AGE_RANGES.forEach(function (a) { rows.push([a, "=COUNTIF(" + R + "G2:G,\"" + a + "\")"]); });
  rows.push(["", ""], ["Heard about TFC via", ""]);
  HEARD_VIA.forEach(function (h) { rows.push([h, "=COUNTIF(" + R + "J2:J,\"*" + h + "*\")"]); });
  sum.getRange(1, 1, rows.length, 2).setValues(rows);

  // Where people are coming from, most first (spelling tidied up).
  sum.getRange(1, 4).setValue("Coming from");
  sum.getRange(2, 4).setFormula(
    "=IFERROR(QUERY({ARRAYFORMULA(PROPER(TRIM(" + R + "E2:E)))}," +
    "\"select Col1, count(Col1) where Col1 <> '' group by Col1 order by count(Col1) desc label count(Col1) ''\",0),\"\")");

  sum.getRange("A1").setFontSize(14).setFontWeight("bold");
  ["A5", "A12", "A16", "D1"].forEach(function (a) { sum.getRange(a).setFontWeight("bold"); });
  sum.getRange(rows.length - HEARD_VIA.length, 1).setFontWeight("bold");
  sum.setColumnWidth(1, 280);
  sum.setColumnWidth(4, 200);
  Logger.log("Done. Your sheet: " + ss.getUrl());
  Logger.log("Now Deploy -> New deployment -> Web app (or a new version of the existing one).");
}

/* ------------------------------------------------------------- helpers */
/**
 * The registrations spreadsheet: the one this script was opened from, or
 * (for a script made on its own) one it creates once and remembers.
 */
function ss_() {
  const bound = SpreadsheetApp.getActiveSpreadsheet();
  if (bound) return bound;
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("SHEET_ID");
  if (id) return SpreadsheetApp.openById(id);
  const ss = SpreadsheetApp.create("TFC 2026 Registrations");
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
  }
  return sh;
}

function digits_(v) {
  let s = String(v || "").replace(/\D/g, "");
  if (s.indexOf("234") === 0) s = "0" + s.slice(3); // +234 803… and 0803… are the same number
  return s;
}

/** Text that starts with = + - @ would run as a formula in Sheets. */
function clean_(v) {
  const s = String(v == null ? "" : v).trim();
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
