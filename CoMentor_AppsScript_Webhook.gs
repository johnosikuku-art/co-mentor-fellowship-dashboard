/**
 * Educate! Co-Mentor Fellowship — Kobo live submission receiver
 * ---------------------------------------------------------------
 * HOW TO USE:
 * 1. Open the Google Sheet "Educate! Co-Mentor Fellowship Recruitment Data - 2027".
 * 2. Extensions -> Apps Script.
 * 3. Delete anything in the default Code.gs file and paste this whole file in.
 * 4. Click Deploy -> New deployment -> type "Web app".
 *      - Description: "Kobo co-mentor webhook"
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 5. Click Deploy, authorize when prompted, and COPY the "Web app URL" it gives you
 *    (looks like https://script.google.com/macros/s/XXXXXXXX/exec).
 * 6. In Kobo: open the Co-Mentor Application project -> Settings -> REST Services
 *    -> "Add a service" -> paste that URL as the Endpoint URL -> Email notification: off
 *    -> Save. Kobo will now POST every new (and resubmitted) submission here instantly.
 * 7. Submit a real test entry in the Kobo form and check that a new row appears
 *    in the "Co-Mentor Applications" tab within a few seconds.
 *
 * This script is idempotent: if Kobo resends the same submission (retries, or you
 * click "Send old data" from the REST Services page), it will not create a duplicate
 * row — it checks the _uuid column (AI) first.
 */

var SPREADSHEET_ID = '1LHZJTjko-NEaL0xhfK44WhTTPg0m5j7YzZtMq0SdpF8';
var SHEET_NAME = 'Co-Mentor Applications';
var UUID_COLUMN = 35; // column AI
var DATA_COLUMN_COUNT = 34; // columns A..AH

// Raw-code -> human label lookups, pulled from the deployed XLSForm's choices sheet.
var LOOKUPS = {
  region: {"west":"West","central":"Central","north":"North","south":"South","east":"East"},
  community_unit: {"entebbe":"Entebbe","kawempe":"Kawempe","luweero_nakasongola":"Luweero - Nakasongola","makindye":"Makindye","mpigi":"Mpigi","mukono":"Mukono","nakawa":"Nakawa","rubaga":"Rubaga","busia_namayingo":"Busia Namayingo","iganga_bugiri":"Iganga -Bugiri","jinja_1":"Jinja 1","jinja_2":"Jinja 2","kamuli":"Kamuli","kapchorwa_sironko":"Kapchorwa -Sironko","lugazi":"Lugazi","mayuge":"Mayuge","mbale":"Mbale","pallisa":"Pallisa","soroti_serere":"Soroti-Serere","tororo":"Tororo","adjumani_moyo":"Adjumani-Moyo","arua":"Arua","gulu":"Gulu","kitgum_pader":"Kitgum-Pader","koboko_yumbe":"Koboko-Yumbe","kole_oyam":"Kole-Oyam","lira":"Lira","masindi_kiryandongo":"Masindi - Kiryandongo","bushenyi_mitooma":"Bushenyi-Mitooma","ibanda":"Ibanda","isingiro":"Isingiro","kabale":"Kabale","kanungu":"Kanungu","masaka":"Masaka","mbarara":"Mbarara","ntungamo":"Ntungamo","rukungiri":"Rukungiri","sheema":"Sheema","bundibugyo_ntoroko":"Bundibugyo-Ntoroko","hoima":"Hoima","kabarole_1":"Kabarole 1","kabarole_2":"Kabarole 2","kamwenge":"Kamwenge","kasese_1":"Kasese 1","kasese_2":"Kasese 2","kyenjojo":"Kyenjojo"},
  gender: {"male":"Male","female":"Female"},
  fellowship_year: {"1st_year":"1st year","2nd_year":"2nd year","other":"Other"},
  tenure: {"two_years":"I have completed two years in the fellowship and have a fellowship certificate.","one_year":"I have completed at least one full year of active service and have a fellowship certificate.","none":"I do not meet either tenure option."},
  performance_history: {"one_year_met":"I am a 1-year Mentor and have been rated Exceeding Expectations for 2 terms.","two_year_met":"I am a 2-year Mentor and have been rated Exceeding Expectations for 4 terms.","not_met":"I do not meet the performance-history requirement.","unsure":"I am unsure and request verification against my performance records."},
  conduct_record: {"clean":"I am not aware of any record of gross misconduct or unresolved disciplinary action against me.","disclose":"I have a matter I wish to disclose for review.","unsure":"I am unsure and request verification."},
  mobility: {"yes":"Yes, I am able and willing to travel across schools in my CU whenever needed.","no":"No, I am unable to meet this requirement."},
  residence_accessibility: {"central":"My residence is centrally located and accessible to schools across the CU.","within_not_central":"My residence is within the CU but may not be centrally located.","outside":"I am currently based outside the Primary CU location."},
  declaration_confirm: {"confirm":"I confirm the above declaration is true and complete."}
};

function lookup(listName, rawValue) {
  if (!rawValue) return '';
  var table = LOOKUPS[listName];
  if (!table) return rawValue;
  return table[rawValue] || rawValue; // fall back to raw value if not found
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var sheet = ss.getSheetByName(SHEET_NAME);

    var payload = JSON.parse(e.postData.contents);

    function g(path) {
      var v = payload[path];
      return (v === undefined || v === null) ? '' : v;
    }

    var uuid = g('_uuid') || g('meta/rootUuid') || '';

    // Dedup: skip if this _uuid is already in the sheet.
    var lastRow = sheet.getLastRow();
    if (uuid && lastRow > 1) {
      var existing = sheet.getRange(2, UUID_COLUMN, lastRow - 1, 1).getValues();
      for (var i = 0; i < existing.length; i++) {
        if (existing[i][0] === uuid) {
          return ContentService.createTextOutput(JSON.stringify({ status: 'duplicate_skipped', uuid: uuid }))
            .setMimeType(ContentService.MimeType.JSON);
        }
      }
    }

    var row = [
      g('start'),
      g('end'),
      g('today'),
      g('deviceid'),
      lookup('region', g('applicant_info/region')),
      lookup('community_unit', g('applicant_info/community_unit')),
      g('applicant_info/mentor_display_name'),              // mentor_name column -> readable name
      g('applicant_info/mentor_phone_key'),
      g('applicant_info/mentor_display_name'),
      g('applicant_info/whatsapp_no'),
      g('applicant_info/email_address'),
      g('applicant_info/date_of_birth'),
      lookup('gender', g('applicant_info/gender')),
      g('applicant_info/district'),
      g('applicant_info/subcounty'),
      g('applicant_info/parish'),
      g('applicant_info/village_residence'),
      g('applicant_info/schools_assigned'),
      g('applicant_info/mentor_id'),
      g('applicant_info/date_started_mentor'),
      lookup('fellowship_year', g('applicant_info/fellowship_year')),
      lookup('tenure', g('eligibility_self_check/tenure')),
      g('eligibility_self_check/tenure_certificate_detail'),
      lookup('performance_history', g('eligibility_self_check/performance_history')),
      g('eligibility_self_check/performance_terms_detail'),
      lookup('conduct_record', g('eligibility_self_check/conduct_record')),
      g('eligibility_self_check/conduct_detail'),
      lookup('mobility', g('eligibility_self_check/mobility')),
      g('eligibility_self_check/mobility_detail'),
      g('eligibility_self_check/residence_location'),
      lookup('residence_accessibility', g('eligibility_self_check/residence_accessibility')),
      g('eligibility_self_check/q1_why_co_mentor'),
      g('eligibility_self_check/q2_colleague_example'),
      lookup('declaration_confirm', g('applicant_declaration/declaration_confirm')),
      uuid,
      g('_submission_time')
    ];

    sheet.appendRow(row);

    return ContentService.createTextOutput(JSON.stringify({ status: 'ok', uuid: uuid }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

/** Optional: lets you open the Web App URL in a browser to sanity-check it's alive. */
function doGet(e) {
  return ContentService.createTextOutput('Co-Mentor webhook is running.');
}
