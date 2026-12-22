# Spec Delta

## ADDED Requirements

### Requirement: Christmas sparkles on the back
When the card is turned to its back, the system SHALL play a short golden sparkle burst over the card and SHALL show small golden stars twinkling in the frame around the text while the back is visible; the stars SHALL NOT cover the text.

#### Scenario: Turning to the back
- **WHEN** the user turns a revealed card to its back
- **THEN** a short golden sparkle burst plays over the card
- **AND** small stars twinkle in the gold frame of the back side

#### Scenario: Reading the text
- **WHEN** the back side is shown and the text is scrolled
- **THEN** the twinkling stars stay in the frame and the text remains fully readable

#### Scenario: Reduced motion
- **GIVEN** the operating system's reduced-motion setting is on
- **WHEN** the back side is shown
- **THEN** the frame stars are shown without twinkling and no sparkle burst plays
