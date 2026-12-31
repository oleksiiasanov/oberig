## Checkout diagnostics and sheet recovery — local candidate, 2026-11-21

Owner requested diagnostics after a sheet-only order remained missing in CRM, then
explicitly chose automatic ordinary CRM orders from saved sheet requests regardless
of anti-bot result, accepting potential spam. Candidate: fix/checkout-diagnostics
in paired crm_oberig-checkout-diagnostics and oberig-checkout-diagnostics worktrees.
The authenticated bridge retains capture grace/boundary, normal catalog/price
validation, tombstones and original-key deduplication. _crm_verified remains honest;
verification_required conflicts become retryable. No database migration.
Structured allowlisted logs cover browser, gateway, signed bridge and Apps Script.
A separate bounded browser telemetry budget does not consume checkout capacity.
Transient CRM delivery retries once with a fresh token and the original payload/key.
Browser evidence cannot authorize writes; no customer fields/tokens enter logs.
Owner explicitly authorized release after the policy choice. Do NOT manually
recover or wake the reported real order: owner will observe scheduled reconciliation.
Local checks passed (CRM152 unit/242 integration, website33 tests, both builds;
strict specifications36 CRM/13 website). Production rollout is pending. See CRM docs/CHECKOUT-DIAGNOSTICS.md and add-checkout-diagnostics.

## Retail state mirror — production complete, 2026-10-28

Owner approved one-way CRM → linked Orders synchronization of order status, manual payment/prepayment labels, customer-received detector quantity and an explicit manual problem flag. NEW sheet status stays blank. CRM is authoritative for these five columns; amounts, dates, comments and other fields remain manager-owned. Unkeyed historical/imported/manual orders are not automatically linked.

Migration034 adds the audited retail_problem flag and transactional requeue trigger. The signed bridge exports current state with order version; post-commit API wakes and the existing15-minute reconciliation repair delivery. Apps Script stores the applied revision in a seventh hidden column; stale snapshots and acknowledgements retry without overwriting newer state. The legacy payment dropdown is extended per linked cell for partial payment. Receipt uses physical DELIVERED and detector quantity only, never dispatch count. Production release is complete. CRM PR19 merged as8903cc51de692d91b404d80d58f42f822c4932fd; exact-main CI40713790688 passed both application (139 unit/226 integration) and packaged runtime jobs. Image sha256:411573a01e59575c1373223177ac8c46bea0d9a68587c861569795ac86ff387b, schema34. Website script PR49 merged asc3050a65af18a8fb7cde7ab5316f256bf4f72e35; Apps Script version4 published at the same endpoint and installer appended hidden AS/_crm_state_revision. Source readback verified.

Encrypted off-host backup restored and migration rehearsed twice preserving72 existing table projections (475 orders; only the new default-false flag excluded from old-row digests). Browser verified flag set/clear on board and detail. Live signed reconciliation verified OMS-408: Скасовано, Очікується оплата, no prepayment/problem, received0, revision4; all other cells and historical rows preserved. No artificial production payment/shipment or new order was created. This verifies real bridge/script delivery; a new user-driven production action was not exercised. All six containers running; all configured health checks healthy; delivery finalized, unblocked and timer resumed. Private evidence: .secrets/orders-state/.

## Direct Orders production cutover complete — 2026-10-28

Owner approved running the new standalone Apps Script under personal Google account
oleksii.asanov@gmail.com. Editor access to main Orders was granted and verified.
Project: https://script.google.com/home/projects/1VUgvbMbvS6LBLKmiv6cRbm7u75f2sOviLL7mBJ2hURTcY4foTVPEO3mr/edit
Published deployment, version3:
https://script.google.com/macros/s/AKfycbxOFCD9lkO7HLDUzXK6AP_bFbnu7MZCsm0s93qrfbfPUcWaJ8ZruKI2Uombf9MkkZv7/exec
Google script and CRM capture enabled at2026-10-28T13:53:33.327Z. Website PR46
merged as ee3c8e5512bf5503d78a689f2b08a5c79c016a21; production bundle verified
with NEW endpoint and without old endpoint. Vercel production configuration retains
API URL/sitekey and the new VITE_ORDER_WEBHOOK_URL.

Main Orders14h5grcwup_d5UNHABC8NiGCAL2wLMyZbeRXYdVpz3vo/gid337346995 has six
hidden technical columns AM:AR appended after the existing38 columns. Independent
website writes use clientOrderId; CRM assigns the shared visible number; initial
business/payment status stays blank. Event wake-up, short retry and one15-minute
reconcileDirectOrders trigger are active. No historical mass backfill was performed.
Original NOTIFY_EMAILS retained; failure notifications use Google's daily default.

Live smoke exposed an Apps Script default-HMAC encoding mismatch for Ukrainian
text. Explicit Utilities.Charset.UTF_8 and HTTP charset fixed it; website PR47
merged as7c6cf951c3c8233c7fdc59734ad75194a4282e6d. Script version3 source was
readback verified. Regression tests cover Ukrainian names/emoji;22 tests/build pass.
Controlled smoke verified actual Apps Script writing, one row on replay, one CRM
order, automatic CRM wake-up, equal407 numbering, correct25000 total/quantities,
blank initial status, survey linkage and preservation of manager edits. Public
endpoint replay returned407. No test emails/Telegram messages were sent; the initial
row was created via the normal directWrite function without notify, CRM acceptance
used the private intake, so this is not a full browser/Turnstile end-to-end test.
Time-driven retries succeeded at14:09 and14:14 UTC; ORDERS_SYNC_LAST_OK advanced.

Boundary audit:403–405 were already in both destinations.406 existed in CRM and
old primary but was awaiting the old Contact checkbox. Transferred this one row
into Orders and verified its customer identity, quantity, total24000 and detector
price against CRM.406 remains a pre-cutover historical row outside automatic capture.
Synthetic407 was CANCELLED through normal workflow with a technical-test reason,
its sheet row and dedicated sync snapshot removed; audit history retained. Sequence
is not rewound (next number408 unless another real order arrives).

Old public deployment AKfycbzOeaAX0HWsMI0JMJ5WsO-ZmGUmTlhuAQJZl7ItiLaCBmQjiYtA1DGtiZhOr4tbDzuf
is archived and returns404. Old primary data remains as history. Its on-edit trigger
belongs to another user and cannot be deleted from this account; its Head handler
syncContactedOrder now returns immediately, so Contact edits no longer transfer.
No temporary operator helper functions remain in either project's current source.

CRM runtime:8fde7e42eda81b0d0a29fe9b117ceba30b283b89, schema33, image
sha256:6ddb05e1f4f7967fe337c3d1bef0859f97a469a2f13536334987509481a13f55.
Exact-main CI40694917306 passed139 unit/225 integration and packaged checks.
Encrypted backup restored; migration rehearsal preserved71 table digests/472 orders.
App/gateway healthy; DB, tunnel, access-sync and archive workers preserved. Controlled
delivery finalized/unblocked/resumed. Final sync queue empty with no errors after
synthetic cleanup. Private operator evidence: paired CRM .secrets/orders-cutover/.

# D·Vision landing — current change context

## Website display groups (2026-10-23)

Owner approved immediate release of `group-catalog-by-display-type`. The CRM public
catalog supplies displayGroup MAIN/ADDITIONAL. Catalog renders MAIN first and
ADDITIONAL below the “Комплектуючі” heading (English: Accessories), preserving the
API order within each group. Empty sections are omitted. This is exclusively a
website presentation field, unrelated to CRM inventory components. Existing cards,
identities, prices, fresh cart checks and explicit price consent are retained.
Older API responses without the field fall back to MAIN for compatibility.
Released through PR44, Vercel91d66eb; live API and desktop/mobile grouping verified.
Quick navigation targets individual product cards, including spare parts inside
the new display groups.

## Checkout price-consent visibility fix (2026-10-23)

Bug fix follows the existing website-catalog price-consent requirement. Previously
the change notice appeared above cart totals, outside the viewport when the buyer
submitted the form, leaving only a disabled button visible. The notice now sits
next to checkout, receives focus/scroll when a price or availability change occurs,
and shows old/new unit prices with explicit consent. Confirmation refreshes prices
and displays the new total plus the next checkout action. Contact/comment state,
server validation and idempotent replay remain intact. No catalog/data migration.
Validated with all11 unit tests, content/build and strict OpenSpec checks.
`scripts/cart-price-consent.qa.mjs` reproduces the old hidden notice and verifies
visible consent on1440px/390px viewports, repeated price changes, failed checks,
retained fields, final409, successful checkout, add cancellation and unavailable
items using fully intercepted synthetic endpoints. Independent review passed.
The price/availability warning uses a yellow border, focus ring, tinted surface
and confirmation button (owner-requested follow-up); accepted-cart feedback stays
in the standard success accent. Release evidence is recorded in the associated PR.


## Managed website catalog — production released (2026-10-22)

Owner approved central CRM-managed public product descriptions, parameters, models,
photos, prices, publishing, orderability and nullable unique display positions;
occupied positions move to the edited listing and clear the prior listing's position.
Website remains on Vercel. Eight public listings group ten sellable CRM variants.
Source captured from published bundle index-D4kHn_xV.js and public catalog, both
languages and all raster photos. Nine current finished products match; one is
missing, no extra finished products. Six internal components belong to detector
recipes and are preserved. Import updates current product names/SKUs/prices with
an optimistic catalog digest; historical product IDs/order/document snapshots stay.

CRM schema026 stores public listings/variant links and content-addressed raster
images, separate from private files. Authenticated product editor manages content;
public allowlisted gateway routes /catalog, /catalog/images/:hash, /cart/check
use the existing server-only intake token. No database/admin access in gateway.
Price and availability are checked fresh when adding and within the final CRM
transaction; successful replay precedes catalog validation. Browser retains shown
prices and unresolved request identity, prompts explicit confirmation of changed
prices/unavailable lines, preserves contacts, and never falls back to Sheets-only
success. Sheets remains the temporary independent copy. Money uses integer minor
units; no99-unit limit. Descriptions/images may be cached; checkout checks no-store.

Released CRM PR12, source/contract `82dc66aeb79d89a383a33f0887eb1d1f5cd3ceef`,
image `sha256:5f4eb69662f4058591d4408be468487e50de4362ac241429814844f13338f8ee`,
schema26. Exact-main CI39813840135 passed both jobs. Gateway independently pins
this same reviewed image. DB and tunnel were not recreated; access-sync retained
its container/image. Delivery timer resumed, state unblocked. Landing PR39 released
`077892980613e0d3ecae0ba8895d0075b5f3e0bd` to Vercel production. PR40 followed with
`bf39cfc777600178b177aede32884301d20b47da`: totals use the current catalog language
while retaining accepted prices and pending retry payloads.

Online and frozen encrypted backups were restored in isolated tmpfs environments;
migration26 passed twice (second run no-op), and the source import rehearsed twice.
Production reconciled8 listings/10 variants:9 updates,1 new antenna,0 deletions.
All58 untouched business-table digests plus protected existing product/inventory
fields matched. Existing IDs, stock, recipes, orders and document snapshots retained.
Public route expansion preserved unrelated routes and Access configuration.

Public verification at16:36UTC matched all source prices/SKUs, bilingual names,
descriptions and all8 image hashes. Catalog/check no-store, changed-price/unavailable
responses, foreign-origin and public-admin negatives passed. Real production browser
loaded catalog/photos and checked a500-UAH MOLLE cart addition on desktop/mobile;
no production orders submitted. Full local129 unit+199 integration tests and11 landing
tests passed; synthetic browser also covered price consent, removal, fast quantities,
lost-ack replay without duplicates and admin position displacement. Independent code
and release-helper review passed. See the CRM repository docs/WEBSITE-CATALOG.md for operation and limits.

### VAT prices and invoice requests
The existing single price is the base price without VAT, displayed simply as the price. A manager may configure a VAT-inclusive amount per SKU. When configured, the catalog displays the base amount first and the inclusive amount second. Checkout and new order lines use the inclusive amount when configured, otherwise the base. Historical orders and issued documents retain their stored amounts. The buyer can request invoice review with the final recipient and contact. A manager records the decision in the retail order and issues any agreed invoice separately. Checkout, retries, and Sheets recovery preserve the sale total.

Linked Orders rows display a ПДВ column. Website checkout captures whether the prices were inclusive, base-only or mixed. Invoice review takes precedence; earlier orders with no snapshot or request have no inferred label.

## Redesign release and CRM data
The storefront reads public CRM catalog v2 on page load. The home product list, comparison price and detector FAQ, catalog, product detail pages and checkout share this data. Product variants carry localized pages, ordered image IDs, links, FAQ and SEO. No embedded fallback product list or price table is used. A failed initial request offers a retry. The checkout checks current prices before sending and sends a separate surname to CRM while preserving the combined name for Sheets.

Publish the CRM gateway, migration and reviewed data first. The Vercel production build fetches the public catalog for prerendering and requires CRM page data. For isolated local prerender tests use CATALOG_SNAPSHOT with a public v2 JSON file. The browser always requests live data. New products appear in the browser immediately on reload. Static search metadata and sitemap refresh with a build.

## Orders product labels — release candidate 2026-12-31
The standalone Orders script refreshes Ukrainian product names from the public CRM catalog after the regular 15-minute reconciliation. It reads a variant page first, then the listing name, preserving cable lengths. Refresh is independent of checkout and keeps last known names on failure. Unknown products without a cached label display their identifier. Only new rows and notifications use these labels. The stored payload, conflict detection, existing rows and prices are unchanged. Prime the names before updating the existing Apps Script deployment as described in crm/DIRECT-ORDERS.md.
