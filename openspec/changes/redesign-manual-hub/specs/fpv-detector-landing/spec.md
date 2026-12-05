## ADDED Requirements
### Requirement: Manual Section Hub
The manual page SHALL present the manual as an overview of section cards, and SHALL show each section on its own linkable view with a table of contents for moving between sections.

#### Scenario: Visitor opens the manual overview
- **WHEN** a visitor opens `/manual` without a section
- **THEN** the page shows the manual title and one card per top-level manual section
- **AND** each card shows an icon and the section title
- **AND** cards sit 3 per row on desktop and 2 per row on tablets and phones.

#### Scenario: Visitor opens a section
- **WHEN** a visitor selects a section card or opens `/manual/<section-name>` (for example `/manual/technical-specifications`)
- **THEN** only that section's content is shown
- **AND** a table of contents of all sections is shown on the left on tablets and desktop, and as a "Зміст" dropdown on phones
- **AND** only the active section's sub-topics are expanded in the table of contents
- **AND** links to the previous and next sections are shown at the bottom.

#### Scenario: Visitor follows a readable or old manual link
- **WHEN** a visitor opens `/manual/<section-name>#<sub-topic-name>`
- **THEN** the section opens at that sub-topic
- **AND** an old link of the form `/manual#<notion-id>` is redirected to the readable address
- **AND** an unknown section name shows the overview at `/manual`.

#### Scenario: Visitor shares a section
- **WHEN** a visitor activates the link icon next to the section title
- **THEN** the section URL is copied to the clipboard
- **AND** the icon confirms the copy.

#### Scenario: Visitor reads a table on a phone
- **WHEN** a manual table is shown on a phone at least 375px wide
- **THEN** the table fits the screen width without horizontal scrolling.
