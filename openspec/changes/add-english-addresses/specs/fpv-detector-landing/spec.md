## ADDED Requirements

### Requirement: Language Addresses
The site SHALL offer Ukrainian and English, each at its own address: Ukrainian at the root and English under `/en`. The address alone SHALL decide the language.

#### Scenario: Manual language switch
- **WHEN** a visitor selects Ukrainian or English from the header language dropdown
- **THEN** the same page opens at the address of the selected language
- **AND** links on the page and the browser's back button keep working in the language of the address.

#### Scenario: Link opened from anywhere
- **WHEN** a visitor from any country opens an address without `/en`
- **THEN** the page is shown in Ukrainian
- **AND** the same address under `/en` is shown in English.

### Requirement: Pages Readable By Search Engines
The production build SHALL write static HTML for every page in both languages, with the page's text, its own title, description and canonical address, and links to the other language version.

#### Scenario: Crawler requests a page
- **WHEN** a crawler requests `/shop/detector` or `/en/shop/detector`
- **THEN** the HTML contains the product text, including all FAQ answers, in that language without running JavaScript
- **AND** the canonical address is the requested page and `hreflang` links name both language versions.

#### Scenario: Sitemap
- **WHEN** the site is built
- **THEN** `sitemap.xml` lists every page meant for search in both languages
- **AND** leaves out the cart, the survey, the old `/order` page and sample news.

### Requirement: Open FAQ Answers
The FAQ sections on the home page and product pages SHALL show every answer without a click.

#### Scenario: Visitor reaches the FAQ
- **WHEN** a visitor scrolls to a FAQ section
- **THEN** all questions and answers are visible.

## REMOVED Requirements

### Requirement: Multilingual Landing Experience
**Reason**: The language is decided by the address, not by the visitor's country, browser or a stored choice, so that search engines can keep both versions.
**Migration**: See "Language Addresses". Old addresses keep working and show Ukrainian.
