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
