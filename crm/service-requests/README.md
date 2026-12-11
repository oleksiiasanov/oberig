# Repair requests → repair spreadsheet

The `/service-request` form on the website posts each request to this Apps Script
web app. The script adds it as the first row under the header of the repair sheet
(newest on top) and fills only columns A–G:

| Column | Value |
| --- | --- |
| A № | previous highest number + 1 |
| B (date) | today (Kyiv), `dd/mm/yy` like the existing rows, no time |
| C first name, D surname, E WhatsApp, F problem description | from the form |
| G Зворотня адреса | `Місто, НП 12` |

Everything else (TTN, dates, repair notes, K Запчастини…) is filled by hand.
The sheet is a Google Sheets table, which styles new rows itself; the new row copies
the K dropdown and the checkboxes of the row below it. Tables only accept format and
validation changes one column at a time, so the script never touches several at once.

## Setup (once)

1. Go to script.google.com → New project, signed in as the owner of the repair sheet.
2. Replace `Code.gs` with this folder's `Code.gs`. In Project settings tick
   "Show appsscript.json" and replace it with this folder's `appsscript.json`.
3. Run `setupSparePartsDropdown` once and allow access to the spreadsheet.
4. In the sheet: Data → Data validation → the rule on column K → Advanced
   options → Display style **Chip**, then tick **Allow multiple selections** → Done.
   Then select K2:K, set Format → Wrapping → **Wrap** and font size **8**, and make
   column K **145 px** wide: the chips then stack one per line and the longest part
   name fits. New rows from the website copy K's look from the row below.
5. Deploy → New deployment → Web app, execute as **Me**, access **Anyone** → Deploy.
6. The live `/exec` URL is the default in `src/lib/submitServiceRequest.js`; if the
   deployment ever changes, update it there. `VITE_SERVICE_REQUEST_WEBHOOK_URL`
   (Vercel or local `.env`) overrides it, e.g. to test against a copy of the script.

After a change to `Code.gs`: Deploy → Manage deployments → edit → New version,
so the URL stays the same.

To add a spare part: edit `SPARE_PARTS`, run `setupSparePartsDropdown` again and
switch on Chip and **Allow multiple selections** again.
