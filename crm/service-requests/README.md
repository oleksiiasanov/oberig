# Repair requests → repair spreadsheet

The `/service-request` form on the website posts each request to this Apps Script
web app. The header takes two rows (row 1 groups columns, e.g. «Використані запчастини»;
row 2 names them). The script adds the request as row 3, right under the header
(newest on top), and fills only columns A–G:

| Column | Value |
| --- | --- |
| A № | previous highest number + 1 |
| B (date) | today (Kyiv), `dd/mm/yy` like the existing rows, no time |
| C first name, D surname, E WhatsApp, F problem description | from the form |
| G Зворотня адреса | `Місто, НП 12` |

Everything else (TTN, dates, repair notes, parts…) is filled by hand. K (Брак:
factory-defect parts, replaced free) is a multi-select chip dropdown of the parts list.
L–T («Використані запчастини») hold how many of each part was used, one number column
per part in `SPARE_PARTS` order (Дисплей … SMA роз'єм, Плата), so several detectors in
one request can use the same part more than once.
The sheet is a plain range, not a Google Sheets table (a table puts a menu arrow on every
header). A row inserted under the header would take the header's look, so the new row
copies the look, the K dropdown and the checkboxes of the request below it, one column at
a time (which would also work if the sheet became a table again).

## Setup (once)

1. Go to script.google.com → New project, signed in as the owner of the repair sheet.
2. Replace `Code.gs` with this folder's `Code.gs`. In Project settings tick
   "Show appsscript.json" and replace it with this folder's `appsscript.json`.
3. In the sheet, K needs a dropdown of the parts list (Data → Data validation, Display
   style **Chip**, **Allow multiple selections**), wrapping and font size **8**; L–T need
   number format `0`, centred. New rows from the website copy this from the row below.
4. Run `setupCompletedHighlight` once: a row turns grey (#d9d9d9) as soon as the return
   **ТТН** (column AA, titled in row 2; not «ТТН отримання») is filled in, which marks the
   repair as done. Both header rows stay as they are. It is a conditional format, so it
   needs no trigger; run it again if the ТТН column moves.
5. Project settings → Script properties → add `NOTIFY_EMAILS` with the address(es) that
   should get an email for every new request (comma-separated). Then run `testNotifyEmail`
   once from the editor and allow sending email.
6. Deploy → New deployment → Web app, execute as **Me**, access **Anyone** → Deploy.
7. The live `/exec` URL is the default in `src/lib/submitServiceRequest.js`; if the
   deployment ever changes, update it there. `VITE_SERVICE_REQUEST_WEBHOOK_URL`
   (Vercel or local `.env`) overrides it, e.g. to test against a copy of the script.

After a change to `Code.gs`: Deploy → Manage deployments → edit → New version,
so the URL stays the same.

To add a spare part: insert a number column for it after the last part (before «Сума»),
add it to the end of
`SPARE_PARTS`, add it to K's dropdown list, and publish a new version.
