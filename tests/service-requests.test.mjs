import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const code = readFileSync(new URL("../crm/service-requests/Code.gs", import.meta.url), "utf8");

// A tiny in-memory sheet: rows[0] groups the columns and rows[1] names them (a two-row header, like the real
// sheet); values are kept as written.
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
    getMaxColumns: () => 26,
    getLastColumn: () => Math.max(...rows.map((line) => line.length)),
    conditionalRules: [],
    getConditionalFormatRules: () => [...sheet.conditionalRules],
    setConditionalFormatRules(rules) { sheet.conditionalRules = rules; },
    insertRowBefore(row) {
      rows.splice(row - 1, 0, Array(26).fill(""));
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
        numRows,
        getDisplayValues: () => range.getValues().map((line) => line.map(String)),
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
      newConditionalFormatRule() {
        const rule = {};
        const builder = {
          whenFormulaSatisfied(formula) { rule.formula = formula; return builder; },
          setBackground(color) { rule.background = color; return builder; },
          setRanges(ranges) { rule.ranges = ranges; return builder; },
          build: () => ({ ...rule, getBooleanCondition: () => ({ getCriteriaValues: () => [rule.formula] }) }),
        };
        return builder;
      },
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
      ["", "", "", "", "", "", "", "", "", "", "Використані запчастини"],
      ["№", "Дата", "Ім'я"],
      [7, "", "Old", "", "", "", "", "", "", "", "Корпус", 2, 1],
      [6, "", "Older"],
    ],
    [[], [], { 10: "defects", 21: "checkbox" }, {}],
  );
  const context = load(sheet);

  assert.deepEqual(post(context, valid), { ok: true, requestNumber: 8 });
  assert.deepEqual(sheet.rows[1].slice(0, 3), ["№", "Дата", "Ім'я"], "both header rows stay on top");
  const row = sheet.rows[2];
  assert.equal(row[0], 8);
  assert.equal(row[1].getFullYear(), 2026);
  assert.equal(row[1].getMonth(), 11);
  assert.equal(row[1].getDate(), 11);
  assert.deepEqual(row.slice(2, 7), ["Іван", "Петренко", "+380501234567", "Не вмикається", "Київ, НП 12"]);
  assert.equal(row[10], "", "defects stay empty");
  assert.deepEqual(row.slice(11, 20), Array(9).fill(""), "part quantities stay empty");
  assert.equal(sheet.rows[3][2], "Old");
  assert.equal(sheet.formats.get("3:2"), "dd/mm/yy");
  assert.equal(sheet.formats.get("3:5"), "@", "phone is stored as text");
  assert.equal(sheet.rowRules[2][10], "defects", "new row keeps the defects dropdown");
  assert.equal(sheet.rowRules[2][21], "checkbox", "new row keeps the checkboxes");
  assert.deepEqual(
    sheet.formatCopies.map((copy) => ({ ...copy })),
    Array.from({ length: 26 }, (_, i) => ({ from: [4, i + 1], to: [3, i + 1] })),
    "the new row copies the look of the request below, not the header's",
  );
});

test("first request in an empty sheet gets number 1", () => {
  const sheet = fakeSheet([[""], ["№"]]);
  assert.deepEqual(post(load(sheet), valid), { ok: true, requestNumber: 1 });
  assert.equal(sheet.rows[2][0], 1);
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
    const sheet = fakeSheet([[""], ["№"], [3]]);
    const result = post(load(sheet), body);
    assert.equal(result.ok, false);
    assert.equal(sheet.rows.length, 3);
  }
});

test("a filled hidden field is treated as a bot and dropped quietly", () => {
  const sheet = fakeSheet([[""], ["№"], [3]]);
  assert.deepEqual(post(load(sheet), { ...valid, website: "spam.example" }), { ok: true });
  assert.equal(sheet.rows.length, 3);
});

test("a new request is emailed with name, WhatsApp, problem and the sheet link", () => {
  const sheet = fakeSheet([[""], ["№"], [3]]);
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
  const quiet = load(fakeSheet([[""], ["№"], [3]]));
  post(quiet, valid);
  assert.equal(quiet.sent.length, 0);

  const watched = load(fakeSheet([[""], ["№"], [3]]), { notifyEmails: "owner@example.com" });
  post(watched, { ...valid, website: "spam.example" });
  post(watched, { ...valid, consent: false });
  assert.equal(watched.sent.length, 0);

  const sheet = fakeSheet([[""], ["№"], [3]]);
  assert.deepEqual(post(load(sheet, { notifyEmails: "owner@example.com", mailFails: true }), valid), { ok: true, requestNumber: 4 });
  assert.equal(sheet.rows[2][0], 4);
});

test("a row turns grey once its return ТТН (not the incoming one) is filled in", () => {
  const header = Array(26).fill("");
  header[7] = "ТТН отримання";
  header[25] = "ТТН";
  const sheet = fakeSheet([Array(26).fill(""), header, [2], [1]]);
  const other = { getBooleanCondition: () => ({ getCriteriaValues: () => ["=$A1>5"] }) };
  sheet.conditionalRules = [other];
  const context = load(sheet);

  context.setupCompletedHighlight();
  context.setupCompletedHighlight();
  assert.equal(sheet.conditionalRules.length, 2, "running it again replaces the rule and keeps the others");
  assert.equal(sheet.conditionalRules[0], other);
  const rule = sheet.conditionalRules[1];
  assert.equal(rule.formula, '=AND(ROW()>2,$Z1<>"")', "both header rows stay as they are");
  assert.equal(rule.background, "#d9d9d9");
  const [range] = rule.ranges;
  assert.deepEqual([range.row, range.column, range.numRows, range.numColumns], [1, 1, sheet.getMaxRows(), 26]);
  assert.equal(context.columnLetter(28), "AB");
});

test("the grey-row setup refuses a sheet without a ТТН column", () => {
  assert.throws(() => load(fakeSheet([["ТТН"], ["№", "ТТН отримання"]])).setupCompletedHighlight(), /ТТН/, "the names are read from row 2");
});
