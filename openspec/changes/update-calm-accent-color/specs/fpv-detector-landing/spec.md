## MODIFIED Requirements
### Requirement: Visual System And Responsiveness
The landing page SHALL use the green D·Vision SDR visual system, with a calm green accent for the interface and the neon brand green reserved for the logo, and remain readable across mobile, tablet, and desktop.

#### Scenario: Visitor views responsive layouts
- **WHEN** the page is viewed at mobile, tablet, or desktop widths
- **THEN** sections, cards, CTAs, comparison rows, and header controls remain readable without incoherent overlap
- **AND** the CSS is mobile-first
- **AND** tap targets meet mobile usability expectations.

#### Scenario: Visitor views the visual theme
- **WHEN** the page renders
- **THEN** the default accent color is based on `rgb(156, 194, 94)` / `#9cc25e`
- **AND** the neon `rgb(162, 251, 10)` / `#a2fb0a` is used only for the logo
- **AND** the removed bronze/gold alternate theme is not part of the visual system
- **AND** the design avoids pure `#000000`.
