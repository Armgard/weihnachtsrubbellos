# card-back Specification

## Purpose

Lets a voucher carry a longer personal message on its back, which the recipient reads by turning the card over after scratching it free.

## Requirements

### Requirement: Back side is optional per version
A voucher version SHALL have a back side only if one is configured for it; versions without a back side SHALL show no flip control and behave as before.

#### Scenario: Version without back
- **GIVEN** the default version has no back side configured
- **WHEN** it is opened and fully revealed
- **THEN** no flip control is shown and tapping the picture does nothing

#### Scenario: Version with back
- **GIVEN** version B has a back side configured
- **WHEN** it is opened and fully revealed
- **THEN** a flip control labeled "Umdrehen" becomes visible

### Requirement: Flipping is available only after the reveal
The system SHALL NOT allow turning the card over before the automatic full reveal has happened.

#### Scenario: Before the reveal
- **GIVEN** a version with a back side whose gold layer is not yet removed
- **WHEN** the user rubs or taps the card
- **THEN** the card is not turned over and no flip control is usable

#### Scenario: After reload
- **GIVEN** the card was turned to its back
- **WHEN** the page is reloaded
- **THEN** the front is shown, covered by gold, and flipping is unavailable until the next reveal

### Requirement: Turning the card over
After the reveal, the system SHALL turn the card over to its back with a 3D flip animation of about one second when the user taps the "Umdrehen" control or the revealed picture.

#### Scenario: Tap the control
- **WHEN** the user taps "Umdrehen" after the reveal
- **THEN** the card rotates around its vertical axis and shows the back side

#### Scenario: Tap the picture
- **WHEN** the user taps the revealed picture
- **THEN** the card turns over to the back side

### Requirement: Back side shows a heading and paragraphs
The back side SHALL have the same size and shape as the card, show an optional heading and the configured paragraphs in a clearly readable size, and SHALL scroll vertically when the text does not fit.

#### Scenario: Text with several paragraphs
- **GIVEN** a back text whose paragraphs are separated by blank lines
- **WHEN** the back side is shown
- **THEN** each paragraph is displayed separately, below the heading if one is configured

#### Scenario: Long text
- **GIVEN** a back text longer than the card can show
- **WHEN** the user swipes up or down on the back side
- **THEN** the text scrolls and the card is not turned over

#### Scenario: Hint that more text follows
- **GIVEN** a back text longer than the card can show
- **WHEN** the back side is shown and not scrolled to the end
- **THEN** the text fades out softly at the bottom edge of the card
- **AND** the fade disappears once the end of the text is reached

### Requirement: Turning the card back
While the back is shown, the system SHALL offer a "Zurück" control that turns the card back to the picture; turning over SHALL be repeatable any number of times.

#### Scenario: Back to the picture
- **WHEN** the user taps "Zurück" on a card showing its back
- **THEN** the card rotates back and shows the revealed picture
- **AND** the control is labeled "Umdrehen" again

### Requirement: Reduced motion
When the device requests reduced motion, the system SHALL switch between front and back without the rotation animation.

#### Scenario: Reduced motion enabled
- **GIVEN** the operating system's reduced-motion setting is on
- **WHEN** the user taps "Umdrehen"
- **THEN** the back side appears immediately without rotating

### Requirement: Placeholder back text for version B
Until the owner provides the real message, version B SHALL have a back side with a heading and lorem ipsum placeholder paragraphs.

#### Scenario: Placeholder content
- **WHEN** version B is revealed and turned over
- **THEN** the back side shows a heading and several lorem ipsum paragraphs
