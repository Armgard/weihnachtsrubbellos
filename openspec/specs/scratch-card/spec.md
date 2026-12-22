# scratch-card Specification

## Purpose

Lets a recipient open a Christmas voucher on their phone and reveal it by rubbing off a golden scratch layer, like a paper "Rubbellos".

## Requirements

### Requirement: Voucher is covered by a golden layer
When the page loads, the system SHALL display the voucher picture fully covered by an opaque golden scratch layer that matches the picture's size and aspect ratio.

#### Scenario: Initial page load
- **WHEN** a user opens the voucher page
- **THEN** the voucher picture is not visible
- **AND** a golden layer with the exact footprint of the picture is shown in its place

#### Scenario: Different picture proportions
- **GIVEN** a voucher picture with an aspect ratio other than 3:4
- **WHEN** the page loads
- **THEN** the golden layer covers the whole picture with no part of the picture visible and no gold outside the picture

### Requirement: Rubbing removes the layer
The system SHALL remove the golden layer along the path of a finger (touch) or mouse drag, revealing the voucher picture underneath at those spots.

#### Scenario: Rubbing with a finger
- **WHEN** the user drags a finger across the golden layer
- **THEN** the layer is erased along the finger's path with a brush roughly a fingertip wide
- **AND** the picture becomes visible where the layer was erased

#### Scenario: Rubbing with a mouse
- **WHEN** the user presses the mouse button and drags across the golden layer on a desktop browser
- **THEN** the layer is erased along the drag path

### Requirement: Rubbing does not scroll or zoom the page
While the user rubs the golden layer, the system SHALL NOT scroll, zoom, or otherwise move the page.

#### Scenario: Vertical rub on a phone
- **WHEN** the user drags a finger up and down on the golden layer
- **THEN** the page stays still and only the layer is erased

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

### Requirement: Layer resets on every visit
The system SHALL show a fresh, fully covered layer every time the page is loaded, on any device, with no limit on the number of reveals.

#### Scenario: Reload after reveal
- **GIVEN** the voucher has been fully revealed
- **WHEN** the user reloads the page
- **THEN** the voucher is fully covered by the golden layer again

#### Scenario: Several people use the same link
- **WHEN** different people open the same voucher link on their own devices
- **THEN** each of them sees a fully covered voucher

### Requirement: Version selection via URL
The system SHALL support up to two voucher versions; the URL parameter `v` selects a version, and a missing or unknown value SHALL show the default version.

#### Scenario: No parameter
- **WHEN** the page is opened without a `v` parameter
- **THEN** the default voucher picture is shown under the layer

#### Scenario: Known second version
- **GIVEN** a second version is configured under the key `b`
- **WHEN** the page is opened with `?v=b`
- **THEN** the second version's picture is shown under the layer

#### Scenario: Unknown version
- **WHEN** the page is opened with a `v` value that is not configured
- **THEN** the default voucher picture is shown

### Requirement: Placeholder voucher picture
Until the owner provides final designs, the system SHALL ship a placeholder voucher picture in the recommended 3:4 portrait format that reads as a Christmas Wichtel voucher from Elisabeth.

#### Scenario: Testing with the placeholder
- **WHEN** the page is opened before any final picture has been added
- **THEN** rubbing reveals a festive placeholder voucher with the texts "Wichtelgutschein" and "von Elisabeth"

### Requirement: German Wichtel-themed page texts
The page SHALL be in German and SHALL show a heading above the card, a subline that changes when the voucher is revealed, and the hint "Hier rubbeln ✨" on the golden layer. A version MAY set its own heading and sublines; otherwise the Wichtel defaults apply. The texts SHALL NOT name the giver.

#### Scenario: Before the reveal
- **WHEN** the page loads
- **THEN** the heading reads "Deine Wichtelüberraschung 🎁"
- **AND** the subline reads "Dein Wichtel hat hier etwas versteckt – rubbel es frei!"
- **AND** the golden layer shows the hint "Hier rubbeln ✨"

#### Scenario: Version with its own texts
- **GIVEN** a version is configured with the heading "Frohe Weihnachten" and the sublines "Hier ist etwas für dich versteckt – rubbel es frei!" / "Juhu, das ist für dich! ✨"
- **WHEN** that version is opened and revealed
- **THEN** the heading reads "Frohe Weihnachten"
- **AND** the subline reads "Hier ist etwas für dich versteckt – rubbel es frei!" before the reveal and "Juhu, das ist für dich! ✨" after it

#### Scenario: After the reveal
- **WHEN** the automatic full reveal happens
- **THEN** the subline changes to "Frohe Weihnachten von deinem Wichtel! ✨"
- **AND** the heading stays the same

### Requirement: Voucher pictures are swappable without code changes
The system SHALL let the owner replace a voucher picture by adding a PNG, JPG, or SVG file to a documented folder and, at most, changing the file name in one configuration entry, with no other code changes.

#### Scenario: Replacing the placeholder
- **GIVEN** the owner has a final design as `cards/card-a.png`
- **WHEN** the owner points the default version's entry at that file and reloads the page
- **THEN** rubbing reveals the final design instead of the placeholder

#### Scenario: Instructions available
- **WHEN** the owner wants to swap a picture
- **THEN** the README states the folder, the accepted formats, the recommended size (1200x1600 px, 3:4 portrait), the safe margin, and the exact line to change

### Requirement: Works on current phone browsers
The system SHALL work in current mobile Safari (iOS) and Chrome (Android) without installing anything, and SHALL look sharp on high-resolution screens.

#### Scenario: Opening from a QR code
- **WHEN** a user scans the voucher's QR code with a phone camera and opens the link
- **THEN** the voucher page loads and can be scratched without any further steps

#### Scenario: High-resolution screen
- **WHEN** the page is shown on a high-pixel-density display
- **THEN** the golden layer and the revealed picture are rendered without visible blur
