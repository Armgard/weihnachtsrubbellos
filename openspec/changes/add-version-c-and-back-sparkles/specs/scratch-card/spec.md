# Spec Delta

## MODIFIED Requirements

### Requirement: Version selection via URL
The system SHALL support up to three voucher versions; the URL parameter `v` selects a version, and a missing or unknown value SHALL show the default version.

#### Scenario: No parameter
- **WHEN** the page is opened without a `v` parameter
- **THEN** the default voucher picture is shown under the layer

#### Scenario: Known second version
- **GIVEN** a second version is configured under the key `b`
- **WHEN** the page is opened with `?v=b`
- **THEN** the second version's picture is shown under the layer

#### Scenario: Known third version
- **GIVEN** a third version is configured under the key `c`
- **WHEN** the page is opened with `?v=c`
- **THEN** the third version's picture, texts and back side are shown

#### Scenario: Unknown version
- **WHEN** the page is opened with a `v` value that is not configured
- **THEN** the default voucher picture is shown
