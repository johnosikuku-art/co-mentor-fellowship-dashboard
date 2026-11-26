/**
 * Co-Mentor Recruitment Dashboard — in-sheet viewer
 * ---------------------------------------------------------------
 * HOW TO USE:
 * 1. Open the Google Sheet -> Extensions -> Apps Script (same project
 *    that already has the Kobo webhook code, CoMentor_AppsScript_Webhook.gs).
 * 2. Paste this ENTIRE file in as a NEW script file:
 *      File icon (+) next to "Files" -> Script -> name it "Dashboard"
 *      -> delete the placeholder content -> paste this in.
 * 3. Add a second new file, this time an HTML file:
 *      File icon (+) -> HTML -> name it exactly "Dashboard" (no .html needed,
 *      Apps Script adds it) -> delete the placeholder -> paste in the
 *      contents of "Dashboard_AppsScript_Addon.html" (sent alongside this file).
 * 4. Click the Save icon (or Ctrl/Cmd+S).
 * 5. Close the Apps Script tab and RELOAD the Google Sheet tab (a normal
 *    browser refresh). After reload you'll see a new menu in the Sheets
 *    menu bar: "📊 Co-Mentor Dashboard".
 * 6. Click it -> "Open Dashboard". The first time, Google will ask you to
 *    authorize the script (same authorization as step 2 of the webhook
 *    setup) -> Review permissions -> allow it -> the dashboard opens in a
 *    pop-up window inside Sheets.
 *
 * The dashboard reads directly from the "Dashboard Data" tab (no external
 * connector needed) every time you open it, so it's always current.
 */

var DASH_SPREADSHEET_ID = '1LHZJTjko-NEaL0xhfK44WhTTPg0m5j7YzZtMq0SdpF8';
var DASH_DATA_SHEET = 'Dashboard Data';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('📊 Co-Mentor Dashboard')
    .addItem('Open Dashboard', 'showDashboard')
    .addToUi();
}

function showDashboard() {
  var html = HtmlService.createHtmlOutputFromFile('Dashboard')
    .setWidth(1150)
    .setHeight(820);
  SpreadsheetApp.getUi().showModalDialog(html, 'Co-Mentor Recruitment Dashboard');
}

/** Called from the dashboard HTML via google.script.run. */
function getDashboardData() {
  var ss = SpreadsheetApp.openById(DASH_SPREADSHEET_ID);
  var sh = ss.getSheetByName(DASH_DATA_SHEET);
  var values = sh.getRange(1, 1, sh.getLastRow(), 53).getDisplayValues(); // display values so dates show as yyyy-mm-dd text; extended to col BA for eligibility blocks

  function pairRows(colLabel, colCount) {
    var rows = [];
    for (var i = 1; i < values.length; i++) {
      var label = values[i][colLabel];
      if (label === '' || label === undefined) continue;
      rows.push({ label: label, count: Number(values[i][colCount]) || 0 });
    }
    return rows;
  }

  function metricValue(name) {
    for (var i = 1; i < values.length; i++) {
      if (values[i][30] === name) return Number(values[i][31]) || 0;
    }
    return null;
  }

  return {
    totals: {
      totalSubmissions: metricValue('Total submissions'),
      uniqueApplicants: metricValue('Unique applicants'),
      reSubmissions: metricValue('Re-submissions')
    },
    region: pairRows(0, 1),
    gender: pairRows(3, 4),
    fellowshipYear: pairRows(6, 7),
    tenure: pairRows(9, 10),
    performance: pairRows(12, 13),
    conduct: pairRows(15, 16),
    mobility: pairRows(18, 19),
    residence: pairRows(21, 22),
    communityUnit: pairRows(24, 25),
    timeline: pairRows(27, 28),
    eligibility: pairRows(33, 34),
    eligibleRegion: pairRows(36, 37),
    eligibleCu: pairRows(39, 40),
    tenureCriterion: pairRows(42, 43),
    performanceCriterion: pairRows(45, 46),
    conductCriterion: pairRows(48, 49),
    mobilityCriterion: pairRows(51, 52)
  };
}
