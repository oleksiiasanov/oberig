import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const code = readFileSync(new URL("../crm/service-requests/Code.gs", import.meta.url), "utf8");

// A tiny in-memory sheet: rows[0] is the header, values are kept as written.
// Like a Google Sheets table, it refuses format and validation changes that span several columns.
function fakeSheet(rows, rowRules = rows.map(() => [])) {
  const formats = new Map();
  const singleColumn = (numColumns) => {
    if (numColumns !== 1) throw new Error("Please make a selection within a single column to perform column level actions.");
  };
  const sheet = {
    rows,
    formats,
    validations: [],
    formatCopies: [],
    rowRules,
    getSheetId: () => 567467737,
    getLastRow: () => rows.length,
    getMaxRows: () => rows.length + 100,
    getMaxColumns: () => 19,
    widths: { 12: 145 },
    getColumnWidth: (column) => sheet.widths[column] ?? 100,
    setColumnWidth(column, width) { sheet.widths[column] = width; },
    insertRowBefore(row) {
      rows.splice(row - 1, 0, Array(19).fill(""));
      rowRules.splice(row - 1, 0, []);
    },
    getRange(row, column, numRows = 1, numColumns = 1) {
      const cells = [];
      for (let r = 0; r < numRows; r += 1) for (let c = 0; c < numColumns; c += 1) cells.push([row + r, column + c]);
      const range = {
        row,
        column,
        copyTo(target, type) {
          singleColumn(numColumns);
          singleColumn(target.numColumns);
          if (type === "format") {
            sheet.formatCopies.push({ from: [row, column], to: [target.row, target.column] });
            return;
          }
          assert.equal(type, "validation");
          for (let r = 0; r < numRows; r += 1) {
            if (rowRules[target.row - 1 + r]) rowRules[target.row - 1 + r][target.column - 1] = rowRules[row - 1 + r]?.[column - 1];
          }
        },
        numColumns,
        getValues: () => Array.from({ length: numRows }, (_, r) => Array.from({ length: numColumns }, (_, c) => rows[row - 1 + r]?.[column - 1 + c] ?? "")),
        setValues(values) {
          values.forEach((line, r) => line.forEach((value, c) => { rows[row - 1 + r][column - 1 + c] = value; }));
          return range;
        },
        setValue(value) {
          rows[row - 1][column - 1] = value;
          return range;
        },
        setNumberFormat(format) {
          singleColumn(numColumns);
          cells.forEach(([r, c]) => formats.set(`${r}:${c}`, format));
          return range;
        },
        getDataValidation: () => rowRules[row - 1]?.[column - 1] ?? null,
        setDataValidation(rule) {
          singleColumn(numColumns);
          for (let r = row; r < row + numRows; r += 1) if (rowRules[r - 1]) rowRules[r - 1][column - 1] = rule;
          sheet.validations.push({ row, column, numRows, rule });
        },
      };
      return range;
    },
  };
  return sheet;
}

function load(sheet, { notifyEmails = "", mailFails = false } = {}) {
  const sent = [];
  const context = vm.createContext({
    sent,
    PropertiesService: { getScriptProperties: () => ({ getProperty: (key) => (key === "NOTIFY_EMAILS" ? notifyEmails : null) }) },
    MailApp: {
      sendEmail(message) {
        if (mailFails) throw new Error("quota");
        sent.push(message);
      },
    },
    console: { error() {} },
    Date, Math, JSON, Object, Array, Number, String, Error,
    SpreadsheetApp: {
      openById: () => ({ getSheets: () => [sheet] }),
      flush() {},
      CopyPasteType: { PASTE_DATA_VALIDATION: "validation", PASTE_FORMAT: "format" },
      newDataValidation() {
        const rule = {};
        const builder = {
          requireValueInList(list, dropdown) { rule.list = list; rule.dropdown = dropdown; return builder; },
          setAllowInvalid(allow) { rule.allowInvalid = allow; return builder; },
          build: () => rule,
        };
        return builder;
      },
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Utilities: { formatDate: () => "2026-12-11" },
    ContentService: {
      MimeType: { JSON: "json" },
      createTextOutput: (text) => ({ setMimeType: () => ({ body: JSON.parse(text) }) }),
    },
  });
  vm.runInContext(code, context);
  return context;
}

const valid = {
  name: "Іван",
  surname: "Петренко",
  whatsapp: "+380501234567",
  issue: "Не вмикається",
  city: "Київ",
  branch: "12",
  consent: true,
  website: "",
};

const post = (context, body) => context.doPost({ postData: { contents: JSON.stringify(body) } }).body;

test("new request goes on top with the next number, today's date and the NP address", () => {
  const sheet = fakeSheet(
    [
      ["№", "Дата", "Ім'я"],
      [7, "", "Old", "", "", "", "", "", "", "", "Корпус", "Дисплей"],
      [6, "", "Older"],
    ],
    [[], { 10: "defects", 11: "parts", 13: "checkbox" }, {}],
  );
  const context = load(sheet);

  assert.deepEqual(post(context, valid), { ok: true, requestNumber: 8 });
  const row = sheet.rows[1];
  assert.equal(row[0], 8);
  assert.equal(row[1].getFullYear(), 2026);
  assert.equal(row[1].getMonth(), 11);
  assert.equal(row[1].getDate(), 11);
  assert.deepEqual(row.slice(2, 7), ["Іван", "Петренко", "+380501234567", "Не вмикається", "Київ, НП 12"]);
  assert.equal(row[10], "", "defects stay empty");
  assert.equal(row[11], "", "spare parts stay empty");
  assert.equal(sheet.rows[2][2], "Old");
  assert.equal(sheet.formats.get("2:2"), "dd/mm/yy");
  assert.equal(sheet.formats.get("2:5"), "@", "phone is stored as text");
  assert.equal(sheet.rowRules[1][10], "defects", "new row keeps the defects dropdown");
  assert.equal(sheet.rowRules[1][11], "parts", "new row keeps the spare parts dropdown");
  assert.equal(sheet.rowRules[1][13], "checkbox", "new row keeps the checkboxes");
  assert.deepEqual(
    sheet.formatCopies.map((copy) => ({ ...copy })),
    [{ from: [3, 11], to: [2, 11] }, { from: [3, 12], to: [2, 12] }],
    "only K's and L's look is copied",
  );
});

test("first request in an empty sheet gets number 1", () => {
  const sheet = fakeSheet([["№"]]);
  assert.deepEqual(post(load(sheet), valid), { ok: true, requestNumber: 1 });
  assert.equal(sheet.rows[1][0], 1);
});

test("invalid requests write nothing", () => {
  const bad = [
    { ...valid, whatsapp: "+38050123" },
    { ...valid, whatsapp: "+3805012345678" },
    { ...valid, name: "  " },
    { ...valid, consent: false },
    { ...valid, issue: "x".repeat(2001) },
  ];
  for (const body of bad) {
    const sheet = fakeSheet([["№"], [3]]);
    const result = post(load(sheet), body);
    assert.equal(result.ok, false);
    assert.equal(sheet.rows.length, 2);
  }
});

test("a filled hidden field is treated as a bot and dropped quietly", () => {
  const sheet = fakeSheet([["№"], [3]]);
  assert.deepEqual(post(load(sheet), { ...valid, website: "spam.example" }), { ok: true });
  assert.equal(sheet.rows.length, 2);
});

test("spare parts dropdown covers column L under the header", () => {
  const sheet = fakeSheet([["№"], [1]]);
  load(sheet).setupSparePartsDropdown();
  const [{ row, column, rule }] = sheet.validations;
  assert.equal(row, 2);
  assert.equal(column, 12);
  assert.equal(rule.dropdown, true);
  assert.equal(rule.allowInvalid, false);
  assert.deepEqual([...rule.list], ["Дисплей", "Акумулятор", "Корпус", "Кнопка силіконова", "Шлейф для АКБ", "Гвинт М2х20", "Гвинт М2х16", "SMA роз'єм"]);
});

test("defects column K gets L's dropdown, look and width", () => {
  const sheet = fakeSheet([["№"], [2], [1]], [[], { 11: "parts" }, { 11: "parts" }]);
  load(sheet).setupDefectsColumn();
  assert.equal(sheet.rowRules[1][10], "parts");
  assert.equal(sheet.rowRules[2][10], "parts");
  assert.deepEqual(sheet.formatCopies.map((copy) => ({ ...copy })), [{ from: [2, 12], to: [2, 11] }]);
  assert.equal(sheet.widths[11], 145);
});

test("a new request is emailed with name, WhatsApp, problem and the sheet link", () => {
  const sheet = fakeSheet([["№"], [3]]);
  const context = load(sheet, { notifyEmails: "owner@example.com, helper@example.com" });
  assert.deepEqual(post(context, valid), { ok: true, requestNumber: 4 });
  assert.equal(context.sent.length, 1);
  const [mail] = context.sent;
  assert.equal(mail.to, "owner@example.com,helper@example.com");
  assert.match(mail.subject, /№4/);
  assert.match(mail.subject, /Іван Петренко/);
  assert.match(mail.body, /WhatsApp: \+380501234567/);
  assert.match(mail.body, /Не вмикається/);
  assert.match(mail.body, /Київ, НП 12/);
  assert.match(mail.body, /docs\.google\.com\/spreadsheets\/d\/15b_zMxDEgqDXBBXEC2YLATddXEynHFWCMYu-KAMjPEs\/edit#gid=567467737/);
});

test("no email without NOTIFY_EMAILS, for bots or for invalid requests; a mail failure keeps the request", () => {
  const quiet = load(fakeSheet([["№"], [3]]));
  post(quiet, valid);
  assert.equal(quiet.sent.length, 0);

  const watched = load(fakeSheet([["№"], [3]]), { notifyEmails: "owner@example.com" });
  post(watched, { ...valid, website: "spam.example" });
  post(watched, { ...valid, consent: false });
  assert.equal(watched.sent.length, 0);

  const sheet = fakeSheet([["№"], [3]]);
  assert.deepEqual(post(load(sheet, { notifyEmails: "owner@example.com", mailFails: true }), valid), { ok: true, requestNumber: 4 });
  assert.equal(sheet.rows[1][0], 4);
});
