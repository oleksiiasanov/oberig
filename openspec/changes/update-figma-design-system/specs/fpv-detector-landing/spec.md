## MODIFIED Requirements
### Requirement: Visual System And Responsiveness
The site SHALL use the D·Vision SDR green visual system defined in the Figma design system: tokens taken from the Figma `Green/*`, `Spacing/*`, `Padding/*` and `Corner radius/*` variables, Montserrat typography, a `#acd464` interface accent, and the logo from the Figma design. It SHALL remain readable across mobile, tablet and desktop.

#### Scenario: Visitor views responsive layouts
- **WHEN** a page is viewed at mobile, tablet, or desktop widths
- **THEN** sections, cards, CTAs, comparison rows, and header controls remain readable without incoherent overlap
- **AND** the CSS is mobile-first
- **AND** tap targets meet mobile usability expectations.

#### Scenario: Visitor views the visual theme
- **WHEN** a page renders
- **THEN** colours, spacing, radii and type sizes come from CSS custom properties that mirror the Figma variables
- **AND** the interface accent is `#acd464` (Figma `Green/accent/primary`)
- **AND** the logo is the one from the Figma design, and the old neon `#a2fb0a` is no longer used
- **AND** text is set in Montserrat served from the site itself
- **AND** the removed bronze/gold alternate theme is not part of the visual system
- **AND** the design avoids pure `#000000`.

#### Scenario: Text stays readable
- **WHEN** text is shown on any page background, surface or accent fill in either theme
- **THEN** the text and background pair meets WCAG AA contrast
- **AND** accent-coloured text uses the accent text token, not the accent fill colour.

## ADDED Requirements
### Requirement: Light And Dark Theme Switch
The site SHALL offer a dark theme and a light theme of the same green visual system, chosen from a switch in the header, with dark as the default and light as the secondary option.

#### Scenario: First visit
- **WHEN** a visitor opens the site with no saved theme
- **THEN** the dark theme is shown, whatever the system colour preference.

#### Scenario: Visitor switches theme
- **WHEN** the visitor uses the header theme switch
- **THEN** the whole site changes to the other theme without a reload
- **AND** the choice is saved and applied on later visits before the first paint, with no flash of the other theme
- **AND** the switch has an accessible name and shows the current state.

### Requirement: Catalog Page
The site SHALL offer a catalog page at `/shop`, opened from the header catalog link, that lists the products as cards.

#### Scenario: Visitor opens the catalog
- **WHEN** a visitor selects the catalog link in the header
- **THEN** `/shop` opens with every product card showing its photo, name, price, availability and an order action
- **AND** a sold-out product is marked as sold out and has no order action
- **AND** a direct visit to `/shop` shows the same page.

#### Scenario: Visitor filters the catalog
- **WHEN** a visitor selects a category
- **THEN** only the products of that category are shown
- **AND** the selected category is marked, visually and for assistive technology.

#### Scenario: Visitor needs help choosing
- **WHEN** a visitor uses the contact action in the help banner
- **THEN** the same contact channel as the header contacts link opens.

#### Scenario: A product is sold out
- **WHEN** a product is marked as sold out
- **THEN** it comes after all other products in the full list and in every category
- **AND** the other products keep their order.

### Requirement: Product Pages
The site SHALL offer a page at `/shop/<product id>` for every catalog product, opened from the home and catalog cards and the header catalog menu.

#### Scenario: Visitor starts from the home page
- **WHEN** a visitor uses the order action in the hero or in the detector tools section
- **THEN** the detector page opens
- **AND** the home product section lists every product that is not sold out, each opening its own page.

#### Scenario: Visitor opens a product
- **WHEN** a visitor selects a product card
- **THEN** the product page shows its photo, name, model, price, availability, description and characteristics
- **AND** a direct visit to the same address shows the same page
- **AND** an unknown product address shows the catalog.

#### Scenario: Visitor builds an order
- **WHEN** a visitor adds the product or an accessory
- **THEN** the item is marked as added, visually and for assistive technology, and the header bag shows the item count
- **AND** a bar at the bottom of the screen shows the order contents, the total and a checkout action that opens `/cart` with the same items
- **AND** selecting an added item again removes it.

#### Scenario: Visitor looks for additional equipment
- **WHEN** a visitor opens any product page
- **THEN** the additional equipment list holds every accessory that can be ordered, except the product itself
- **AND** on a laptop it scrolls inside its own box with four to five products in view.

#### Scenario: Visitor reads the site in English
- **WHEN** a visitor switches the language to English
- **THEN** the home, catalog, product, checkout and survey pages show all texts in English
- **AND** prices use the English format, for example "UAH 27,000 incl. VAT".

#### Scenario: Visitor has questions about a product
- **WHEN** a visitor opens any product page
- **THEN** the FAQ section shows up to five questions about that product
- **AND** car antennas of every cable length share the same questions.

#### Scenario: Product is sold out
- **WHEN** a visitor opens a sold-out product
- **THEN** the page marks it as sold out and does not let the visitor add it.

### Requirement: Hero Detector Photo
The home page hero SHALL show one photo of the black detector as the background of the whole section, with the detector interface showing a found drone on its screen.

#### Scenario: Visitor opens the home page on a laptop
- **WHEN** the hero is on screen
- **THEN** the title, tags and order button stand on the left over the dark part of the photo, and the detector is on the right.

#### Scenario: Visitor opens the home page on a phone or tablet
- **WHEN** the hero is on screen
- **THEN** the detector is at the top with its whole screen visible, and the text stands below it.

#### Scenario: Visitor uses the light theme
- **WHEN** the light theme is on
- **THEN** the hero stays dark with light text, so that the text remains readable.

### Requirement: Home Page Videos
The home page videos SHALL play in a pop-up over the page, without opening YouTube.

#### Scenario: Visitor plays a video
- **WHEN** a visitor presses a video picture
- **THEN** that video plays over the page
- **AND** the close button, Escape, the browser's back action or a press outside the video stops it and returns to the same place on the page.

#### Scenario: Visitor plays a video on a phone
- **WHEN** a visitor presses a video picture on a screen narrower than 768px
- **THEN** the player takes the whole screen
- **AND** the close button stays visible above the video.

### Requirement: Comparison Table On Phones
The home page comparison SHALL fit the screen width without sideways scrolling at every width from 320px.

#### Scenario: Visitor compares on a phone
- **WHEN** a visitor opens the comparison on a screen narrower than 768px
- **THEN** each row shows its name on top and the two detectors side by side under it
- **AND** wider screens show the table of the design.

### Requirement: Compact Sizes On Larger Screens
From 768px wide the site SHALL use the owner's compact text, spacing and card sizes instead of the larger Figma sizes, set in one shared list (`src/styles/tokens.css`) and identical on every page.

#### Scenario: Visitor opens the site on a laptop
- **WHEN** a page is opened on a screen at least 768px wide
- **THEN** page and section titles are 26px (44px for the home page title), regular text is 15px and the main button is 44px high
- **AND** product cards on the home, catalog and product pages have the same size, with product names in 14px capitals that are not bold.

#### Scenario: Visitor opens the site on a phone
- **WHEN** a page is opened on a screen narrower than 768px
- **THEN** it uses the phone text sizes, with regular text at 16px.

### Requirement: Header Contacts Menu
The header SHALL list the contact channels under "Контакти" and link "Каталог" straight to the catalog page.

#### Scenario: Visitor opens the contacts
- **WHEN** a visitor hovers, clicks or focuses and activates "Контакти"
- **THEN** a list shows WhatsApp first, then the social networks, and each link opens in a new tab
- **AND** in the phone menu the list unfolds in place.

#### Scenario: Visitor points at the catalog link
- **WHEN** a visitor hovers "Каталог"
- **THEN** no list opens, and a click opens `/shop`.

### Requirement: Prices With And Without VAT
The site SHALL show each price on two lines: the price with VAT, which the buyer pays, and below it the price without VAT.

#### Scenario: Visitor sees a price
- **WHEN** a visitor sees a price in the catalog, on a product page, in the home page comparison or at checkout
- **THEN** the first line is the price marked "з ПДВ" and the second, quieter line is the price marked "без ПДВ"
- **AND** order totals show both sums in the same way.

#### Scenario: The CRM has no price without VAT
- **WHEN** the CRM returns only one price for a product in the order
- **THEN** checkout shows that single price with no VAT label
- **AND** the total shows only the amount to pay.

### Requirement: Checkout Page
The site SHALL offer a checkout page at `/cart` that shows the order, suggests equipment, collects contact details and sends the request to the CRM.

#### Scenario: Visitor edits the order
- **WHEN** a visitor changes a quantity, removes an item (in the order or in the total box) or adds suggested equipment
- **THEN** the item prices, the item count and the total update at once
- **AND** an empty order shows a link to the catalog and cannot be sent.

#### Scenario: Visitor scrolls the checkout on a laptop
- **WHEN** a visitor opens the checkout on a screen at least 1040px wide
- **THEN** the total starts level with the first product and stays on screen while they scroll
- **AND** at the end of the page it is level with the order terms.

#### Scenario: Visitor checks the total on a phone
- **WHEN** a visitor opens the checkout on a screen narrower than 1040px
- **THEN** the total box comes right after the order terms, before the options and the order button.

#### Scenario: Visitor sends the order
- **WHEN** a visitor submits the form with a name, a surname and a valid phone number
- **THEN** the prices and availability are checked against the CRM before the order is sent
- **AND** a pop-up confirms the order, and closing it opens the questionnaire.

#### Scenario: Visitor answers the questionnaire
- **WHEN** a visitor closes the "order sent" pop-up
- **THEN** `/questionnaire` asks only where they heard about the product, and the answer is saved with their order
- **AND** opening `/questionnaire` without an order in that tab leads to the home page.

#### Scenario: Notification consent
- **WHEN** a visitor opens the checkout
- **THEN** the WhatsApp notification consent is ticked, and the visitor can untick it before ordering.

#### Scenario: Details are missing or invalid
- **WHEN** a visitor submits the form without a name or surname, or with an invalid phone number
- **THEN** the order is not sent, each field shows its error and the first one receives focus.

#### Scenario: Price or availability has changed
- **WHEN** the CRM reports a different price or an unavailable item
- **THEN** the page shows the change and sends nothing until the visitor confirms it
- **AND** the contact details and comment stay filled in.

#### Scenario: The CRM catalog cannot be loaded
- **WHEN** the CRM catalog does not answer
- **THEN** the page still shows the order with the prices from the site data
- **AND** the order is sent only after the CRM has confirmed the prices.

### Requirement: Information Pages
The `/service`, `/service-request`, `/payment-and-delivery`, `/news`, `/news/<id>`, `/manual` and `/manual/<section>` pages SHALL use the shared design system (breadcrumbs, headings, cards, buttons, help banner, header and footer) in both themes, keeping their existing texts.

#### Scenario: Visitor reads an information page
- **WHEN** a visitor opens one of these pages
- **THEN** it shows breadcrumbs to the home page, the page title and its content on design-system cards
- **AND** it ends with the same footer as the home page

#### Scenario: Visitor needs a repair
- **WHEN** a visitor selects the repair button on `/service`
- **THEN** the repair request form opens

#### Scenario: Visitor reads a long manual section
- **WHEN** a visitor scrolls through a manual section on a desktop screen
- **THEN** the list of sections stays in view beside the text
- **AND** the back-to-top button appears only after the visitor scrolls down
- **AND** the back-to-top button never covers the footer

#### Scenario: Visitor sees the shared header and footer
- **WHEN** a visitor opens any page
- **THEN** the theme button shows a sun in the dark theme and a moon in the light theme
- **AND** the footer icons are 32px and ordered Instagram, TikTok, Facebook, YouTube
- **AND** the phone menu opens in view at any scroll position

#### Scenario: Visitor opens a section from the end of the contents list
- **WHEN** a visitor opens a manual section or sub-topic whose link is outside the visible part of the contents list
- **THEN** the list scrolls so the highlighted link is in view

#### Scenario: Visitor opens payment and delivery directly
- **WHEN** a visitor opens or reloads `/payment-and-delivery` by its address
- **THEN** the page loads instead of a "not found" error

## ADDED Requirements
### Requirement: Managed storefront release
The redesigned catalog SHALL consume live CRM variants, show approved prices consistently and preserve a buyer's selected price through checkout. The independent sheet copy SHALL retain a full name.

#### Scenario: Edited variant
- **WHEN** a customer selects a visible item and its price later changes
- **THEN** checkout requests confirmation before sending the changed order

#### Scenario: Pasting contact details
- **WHEN** a full phone number is pasted over the Ukrainian prefix
- **THEN** the form keeps one country code and rejects non-integer item quantities
