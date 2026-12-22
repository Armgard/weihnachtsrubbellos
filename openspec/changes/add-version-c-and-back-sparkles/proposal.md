# Proposal

## Why

The Leutasch voucher goes to two people (Daniel and Hanni) with slightly different personal letters, so a third version is needed. And the back with the letter should feel as festive as the scratch-off: recipients asked for Christmas sparkles there too.

## What Changes

- A third voucher version `c` (`…/?v=c`), with the same picture as version B and Hanni's letter on the back.
- Version selection supports up to three versions instead of two.
- Golden Christmas sparkles on the back side: a short sparkle burst when the card is turned to the back, and small stars twinkling in the gold frame around the text while the back is shown. This applies to every version with a back (B and C); the Tropical Islands card has no back and is unchanged.
- README and QR code for the third version.

Out of scope:
- Different pictures or header texts for version C (same as B).
- Sparkles that move over the text or distract from reading.

## Capabilities

### New Capabilities
- None.

### Modified Capabilities
- `scratch-card`: version selection allows up to three versions (adds a scenario for the third).
- `card-back`: adds Christmas sparkles on the back side.

## Impact

- `app.js`: `CARDS` entry `c`; sparkle burst when turning to the back; twinkling stars rendered into the back.
- `style.css`: twinkle animation for the frame stars, reduced-motion handling.
- `README.md`: three versions, QR code for `?v=c`.
- New QR code image outside the repo for `?v=c`.
