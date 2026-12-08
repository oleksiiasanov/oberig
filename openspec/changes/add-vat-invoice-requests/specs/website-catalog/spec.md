## ADDED Requirements
### Requirement: Conditional VAT invoice
The system SHALL keep checkout at the sale price and accept a request for manual VAT review.
#### Scenario: Request with recipient and contact
- **WHEN** a buyer submits a VAT invoice request
- **THEN** the order retains the sale amount and the manager receives the recipient and contact once
#### Scenario: Catalog price configuration
- **WHEN** a product has a configured VAT-inclusive price
- **THEN** the public listing shows net before gross without changing historical orders

#### Scenario: Base price only
- **WHEN** the VAT-inclusive amount is empty
- **THEN** the storefront shows one ordinary price and checkout uses that amount
