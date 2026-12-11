// Repair requests from /service-request → the repair spreadsheet.
// Standalone Apps Script project, deployed as a web app (see README.md in this folder).
//
// Columns written from the website (everything else is filled by hand):
//   A number  B date  C first name  D surname  E WhatsApp  F problem description  G return address
// Columns K (Брак, factory-defect parts replaced free) and L (Запчастини, parts the customer pays for)
// are multi-select dropdowns of the same parts list, see setupSparePartsDropdown().
// The newest request goes on top, right under the header.
// Each new request is emailed to the addresses in the script property NOTIFY_EMAILS (comma-separated).

const SPREADSHEET_ID = '15b_zMxDEgqDXBBXEC2YLATddXEynHFWCMYu-KAMjPEs';
const SHEET_GID = 567467737;
const HEADER_ROWS = 1;
const DEFECTS_COLUMN = 11; // K
const SPARE_PARTS_COLUMN = 12; // L
const PARTS_COLUMNS = [DEFECTS_COLUMN, SPARE_PARTS_COLUMN];
const SPARE_PARTS = [
  'Дисплей',
  'Акумулятор',
  'Корпус',
  'Кнопка силіконова',
  'Шлейф для АКБ',
  'Гвинт М2х20',
  'Гвинт М2х16',
  "SMA роз'єм",
];

const LIMITS = { name: 100, surname: 100, whatsapp: 16, issue: 2000, city: 100, branch: 20 };

function doPost(e) {
  try {
    const request = parseRequest(e);
    // A filled hidden field means a bot: answer "ok" so it doesn't retry, write nothing.
    if (request.website) return reply({ ok: true });
    const number = addRequest(request);
    notify(request, number);
    return reply({ ok: true, requestNumber: number });
  } catch (error) {
    console.error(JSON.stringify({ event: 'service_request_failed', message: String(error && error.message || error) }));
    return reply({ ok: false, error: error instanceof RequestError ? error.message : 'Server error' });
  }
}

function doGet() {
  return reply({ ok: true, service: 'service-requests' });
}

class RequestError extends Error {}

function parseRequest(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (error) {
    throw new RequestError('Invalid JSON');
  }
  const request = { website: String(body.website || '') };
  for (const field of Object.keys(LIMITS)) {
    const value = String(body[field] == null ? '' : body[field]).trim();
    if (!value) throw new RequestError('Missing ' + field);
    if (value.length > LIMITS[field]) throw new RequestError('Too long: ' + field);
    request[field] = value;
  }
  const digits = request.whatsapp.replace(/\D/g, '');
  const validPhone = digits.startsWith('380') ? digits.length === 12 : digits.length >= 8 && digits.length <= 15;
  if (!validPhone || !/^\+\d+$/.test(request.whatsapp)) throw new RequestError('Invalid WhatsApp number');
  if (body.consent !== true) throw new RequestError('Consent required');
  return request;
}

function repairSheet() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheets().find((s) => s.getSheetId() === SHEET_GID);
  if (!sheet) throw new Error('Repair sheet not found');
  return sheet;
}

// Inserts the request as the first row under the header and returns its number.
function addRequest(request) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = repairSheet();
    const row = HEADER_ROWS + 1;
    const number = nextRequestNumber(sheet);
    const hasRowBelow = sheet.getLastRow() >= row;

    // The sheet is a Google Sheets table: it styles the new row itself, and it only allows
    // format and validation changes one column at a time.
    sheet.insertRowBefore(row);
    if (hasRowBelow) {
      // Keep the K and L dropdowns and the checkboxes of the existing rows. copyTo keeps the dropdown's
      // chip style and multiple selection, which getDataValidation/setDataValidation would drop.
      for (let column = 1; column <= sheet.getMaxColumns(); column += 1) {
        sheet.getRange(row + 1, column)
          .copyTo(sheet.getRange(row, column), SpreadsheetApp.CopyPasteType.PASTE_DATA_VALIDATION, false);
      }
      // Parts chips stack one per line in a small font: keep K's and L's wrapping and font size.
      for (const column of PARTS_COLUMNS) {
        sheet.getRange(row + 1, column)
          .copyTo(sheet.getRange(row, column), SpreadsheetApp.CopyPasteType.PASTE_FORMAT, false);
      }
    }

    // Text columns are stored as plain text: "+380…" must not turn into a number or a formula.
    for (let column = 3; column <= 7; column += 1) sheet.getRange(row, column).setNumberFormat('@');
    sheet.getRange(row, 1).setNumberFormat('0').setValue(number);
    sheet.getRange(row, 2).setNumberFormat('dd/mm/yy').setValue(todayInKyiv());
    sheet.getRange(row, 3, 1, 5).setValues([[
      request.name,
      request.surname,
      request.whatsapp,
      request.issue,
      request.city + ', НП ' + request.branch,
    ]]);
    SpreadsheetApp.flush();
    return number;
  } finally {
    lock.releaseLock();
  }
}

// Emails the new request. The row is already saved, so a mail failure is only logged.
function notify(request, number) {
  try {
    const recipients = (PropertiesService.getScriptProperties().getProperty('NOTIFY_EMAILS') || '')
      .split(',')
      .map((email) => email.trim())
      .filter(Boolean);
    if (!recipients.length) return;
    const fullName = request.name + ' ' + request.surname;
    const body = [
      'Нова заявка на ремонт на dvision.com.ua',
      'Номер заявки: ' + number,
      '',
      'Імʼя: ' + fullName,
      'WhatsApp: ' + request.whatsapp,
      'Зворотна адреса: ' + request.city + ', НП ' + request.branch,
      '',
      'Опис проблеми:',
      request.issue,
      '',
      'Таблиця: https://docs.google.com/spreadsheets/d/' + SPREADSHEET_ID + '/edit#gid=' + SHEET_GID,
    ].join('\n');
    MailApp.sendEmail({
      to: recipients.join(','),
      subject: 'Нова заявка на ремонт №' + number + ' D·Vision SDR — ' + fullName,
      body: body,
    });
  } catch (error) {
    console.error(JSON.stringify({ event: 'service_request_email_failed', message: String(error && error.message || error) }));
  }
}

function nextRequestNumber(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= HEADER_ROWS) return 1;
  const numbers = sheet.getRange(HEADER_ROWS + 1, 1, lastRow - HEADER_ROWS, 1).getValues()
    .map(([value]) => Number(String(value).replace(/\D/g, '')))
    .filter((value) => Number.isFinite(value) && value > 0);
  return numbers.length ? Math.max(...numbers) + 1 : 1;
}

// A date without time, for today in Kyiv.
function todayInKyiv() {
  const [year, month, day] = Utilities.formatDate(new Date(), 'Europe/Kyiv', 'yyyy-MM-dd').split('-').map(Number);
  return new Date(year, month - 1, day);
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

// Run once from the editor: puts the spare parts list on column L for every request row.
// Then in Sheets: Data → Data validation → the L rule → Advanced options → Display style "Chip",
// then tick "Allow multiple selections" (Apps Script cannot switch that option on).
function setupSparePartsDropdown() {
  const sheet = repairSheet();
  const rows = sheet.getMaxRows() - HEADER_ROWS;
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(SPARE_PARTS, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(HEADER_ROWS + 1, SPARE_PARTS_COLUMN, rows, 1).setDataValidation(rule);
}

// Run once from the editor after L is set up: gives column K (Брак) the same dropdown, chip style,
// multiple selection, wrapping, font size and width as L. copyTo keeps the chip options.
function setupDefectsColumn() {
  const sheet = repairSheet();
  const rows = sheet.getMaxRows() - HEADER_ROWS;
  const source = sheet.getRange(HEADER_ROWS + 1, SPARE_PARTS_COLUMN, rows, 1);
  const target = sheet.getRange(HEADER_ROWS + 1, DEFECTS_COLUMN, rows, 1);
  source.copyTo(target, SpreadsheetApp.CopyPasteType.PASTE_DATA_VALIDATION, false);
  source.copyTo(target, SpreadsheetApp.CopyPasteType.PASTE_FORMAT, false);
  sheet.setColumnWidth(DEFECTS_COLUMN, sheet.getColumnWidth(SPARE_PARTS_COLUMN));
}

// Run once from the editor: asks for permission to send email and sends a sample alert.
function testNotifyEmail() {
  notify({
    name: 'Тест',
    surname: 'Сповіщення',
    whatsapp: '+380000000000',
    city: 'Київ',
    branch: '1',
    issue: 'Перевірка листа про нову заявку на ремонт.',
  }, 0);
}
