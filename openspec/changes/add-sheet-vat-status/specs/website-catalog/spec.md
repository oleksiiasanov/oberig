## ADDED Requirements
### Requirement: Order VAT processing label
The Orders sheet SHALL show the recorded tax basis or the VAT invoice review outcome for linked website orders.
#### Scenario: Review requested
- **WHEN** a buyer requests a VAT-exclusive invoice
- **THEN** the row indicates review is required until a manager records a decision
#### Scenario: Missing historical evidence
- **WHEN** an order has no recorded price basis and no review
- **THEN** its VAT treatment is left unspecified
