/**
 * MAWARIS LEARNING PORTAL - Google Apps Script Backend
 * SMA Pesantren Terpadu Hayatan Thayyibah
 *
 * Cara Deployment:
 * 1. Buat Google Spreadsheet baru di Google Drive Anda.
 * 2. Buka menu Extensions > Apps Script.
 * 3. Tempel seluruh kode ini ke dalam file Code.gs lalu simpan.
 * 4. Jalankan fungsi setupDatabase() sekali untuk membuat 17 sheet otomatis.
 * 5. Klik Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * 6. Salin Web App URL dan masukkan di menu Pengaturan > Koneksi Google Sheets pada aplikasi.
 */

var SHEET_SCHEMAS = {
  Users: ['id', 'username', 'name', 'title', 'role', 'passwordHash', 'salt', 'createdAt'],
  Students: ['id', 'name', 'kelas', 'groupId', 'groupName', 'isLeader', 'lastLoginAt'],
  Groups: ['id', 'name', 'kelas', 'leaderId', 'leaderName', 'status', 'createdAt'],
  GroupMembers: ['id', 'groupId', 'studentId', 'name', 'kelas', 'role', 'joinedAt'],
  Sessions: ['sessionId', 'sessionName', 'status', 'durationSec', 'startedAt', 'accumulatedSec', 'updatedAt'],
  Materials: ['id', 'number', 'title', 'category', 'updatedAt'],
  Presentations: ['id', 'title', 'description', 'order', 'type', 'fileName', 'fileUrl', 'embedUrl', 'uploadedBy', 'uploadedAt'],
  LKPD: ['id', 'groupId', 'groupName', 'kelas', 'leaderName', 'judulPermasalahan', 'identifikasiMasalah', 'analisisKasus', 'identifikasiAhliWaris', 'perhitunganPembagian', 'analisisKeadilan', 'berpikirKomputasional', 'kesimpulan', 'refleksiKelompok', 'status', 'teacherFeedback', 'updatedAt', 'submittedAt'],
  CalculatorHistory: ['id', 'savedBy', 'role', 'groupName', 'caseLabel', 'netEstate', 'heirSummary', 'statusNote', 'createdAt'],
  QuizQuestions: ['id', 'category', 'difficulty', 'question', 'correctKey'],
  QuizResults: ['id', 'studentId', 'studentName', 'kelas', 'groupId', 'groupName', 'score', 'correctCount', 'wrongCount', 'totalQuestions', 'passed', 'durationSec', 'submittedAt'],
  GroupAssessments: ['id', 'groupId', 'groupName', 'pemahamanMateri', 'ketepatanAhliWaris', 'ketepatanPerhitungan', 'berpikirKomputasional', 'kerjaSamaKelompok', 'komunikasiPresentasi', 'sikapAmanah', 'totalScore', 'finalScore', 'predicate', 'teacherNotes', 'gradedBy', 'gradedAt'],
  IndividualAssessments: ['id', 'groupId', 'studentName', 'bonusScore', 'note', 'gradedBy', 'gradedAt'],
  Reflections: ['id', 'studentId', 'studentName', 'kelas', 'groupId', 'groupName', 'q1Penting', 'q2Keadilan', 'q3Tantangan', 'q4KerjaSama', 'q5TeknologiKka', 'q6Karakter', 'submittedAt'],
  Announcements: ['id', 'title', 'content', 'date', 'priority', 'author', 'createdAt'],
  Settings: ['key', 'value', 'updatedAt'],
  ActivityLogs: ['id', 'actor', 'role', 'action', 'detail', 'timestamp']
};

function getSpreadsheet_(spreadsheetId) {
  if (spreadsheetId) {
    return SpreadsheetApp.openById(spreadsheetId);
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * Setup otomatis 17 sheet beserta header jika belum tersedia.
 */
function setupDatabase(spreadsheetId) {
  var ss = getSpreadsheet_(spreadsheetId);
  var created = [];
  var names = Object.keys(SHEET_SCHEMAS);
  for (var i = 0; i < names.length; i++) {
    var sheetName = names[i];
    var headers = SHEET_SCHEMAS[sheetName];
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#0F2854').setFontColor('#FFFFFF');
      sheet.setFrozenRows(1);
      created.push(sheetName);
    } else if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#0F2854').setFontColor('#FFFFFF');
      sheet.setFrozenRows(1);
    }
  }
  return {
    ok: true,
    spreadsheetName: ss.getName(),
    totalSheets: names.length,
    createdSheets: created
  };
}

function hashPassword_(plain, salt) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + ':' + plain);
  return bytes.map(function(b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function replaceSheetRows_(ss, sheetName, rows) {
  var headers = SHEET_SCHEMAS[sheetName];
  if (!headers) return;
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  sheet.clearContents();
  var values = [headers];
  for (var i = 0; i < rows.length; i++) {
    var rowObj = rows[i];
    var line = headers.map(function(h) {
      var val = rowObj[h];
      if (val === undefined || val === null) return '';
      if (typeof val === 'object') return JSON.stringify(val);
      return val;
    });
    values.push(line);
  }
  sheet.getRange(1, 1, values.length, headers.length).setValues(values);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#0F2854').setFontColor('#FFFFFF');
  sheet.setFrozenRows(1);
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'ping';
    var spreadsheetId = (e && e.parameter && e.parameter.spreadsheetId) ? e.parameter.spreadsheetId : '';
    if (action === 'ping') {
      var info = setupDatabase(spreadsheetId);
      return jsonResponse_({
        ok: true,
        service: 'Mawaris Learning Portal Apps Script',
        timestamp: new Date().toISOString(),
        database: info
      });
    }
    return jsonResponse_({ ok: false, error: 'Action GET tidak dikenali.' });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents || '{}');
    var action = payload.action || '';
    var spreadsheetId = payload.spreadsheetId || '';

    if (action === 'ping' || action === 'setup') {
      var setupInfo = setupDatabase(spreadsheetId);
      return jsonResponse_({
        ok: true,
        message: 'Koneksi Google Sheets berhasil dan 17 sheet siap digunakan.',
        database: setupInfo,
        timestamp: new Date().toISOString()
      });
    }

    if (action === 'syncAll') {
      var ss = getSpreadsheet_(spreadsheetId);
      setupDatabase(spreadsheetId);
      var data = payload.data || {};
      var sheetKeys = Object.keys(data);
      var syncedCount = 0;
      for (var i = 0; i < sheetKeys.length; i++) {
        var name = sheetKeys[i];
        if (SHEET_SCHEMAS[name] && Array.isArray(data[name])) {
          replaceSheetRows_(ss, name, data[name]);
          syncedCount++;
        }
      }
      return jsonResponse_({
        ok: true,
        message: 'Sinkronisasi berhasil ke ' + syncedCount + ' sheet Google Sheets.',
        syncedSheets: syncedCount,
        timestamp: new Date().toISOString()
      });
    }

    return jsonResponse_({ ok: false, error: 'Action POST tidak didukung: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}
