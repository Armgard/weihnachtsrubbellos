# Spec Delta

## MODIFIED Requirements

### Requirement: Automatic full reveal
Once a set share of the layer (about 90%) has been erased, the system SHALL remove the rest of the layer automatically and play a short golden sparkle effect.

#### Scenario: Threshold reached
- **WHEN** the erased share of the layer reaches the reveal threshold
- **THEN** the remaining layer fades out within about one second
- **AND** a short golden sparkle effect plays
- **AND** the full voucher picture is visible

#### Scenario: Below threshold
- **WHEN** the user has erased less than the reveal threshold
- **THEN** the remaining layer stays in place

#### Scenario: Most of the card rubbed free
- **GIVEN** about 85% of the layer has been erased
- **WHEN** the user lifts the finger
- **THEN** the remaining gold stays in place, so the rubbing continues until about 90%
