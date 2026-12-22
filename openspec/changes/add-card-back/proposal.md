# Proposal

## Why

A voucher picture holds only a few words. For the second voucher the owner wants room for a longer personal message, revealed as a second step after the scratch-off: like a real card, the recipient turns it over and reads the back.

## What Changes

- A voucher version can have a back side: an optional heading plus one or more paragraphs of text, configured in that version's `CARDS` entry.
- After the voucher is fully revealed, an "Umdrehen" control appears; tapping it (or the revealed picture) turns the card over with a 3D flip and shows the back.
- The back has the card's size and shape, is styled to match (paper and gold), and scrolls if the text is longer than the card.
- A "Zurück" control turns the card back to the picture; flipping can be repeated.
- Version B gets a back side with lorem ipsum placeholder text, to be replaced by the owner later.
- Versions without a back (the Tropical Islands card) look and behave exactly as before.

Out of scope:
- Rich formatting (bold, links, images) on the back — plain text paragraphs only.
- Flipping before the reveal or peeking at the back through the gold.
- A back side for the default card (possible later by adding the config entry).

## Capabilities

### New Capabilities
- `card-back`: Optional text back side of a voucher version and turning the revealed card over to read it and back again.

### Modified Capabilities
- None. The scratch-off behavior in `scratch-card` is unchanged; the flip only starts after its full reveal.

## Impact

- `index.html`: card markup gains a front/back structure and a flip button.
- `style.css`: 3D flip styles, back-side styling, button, reduced-motion handling.
- `app.js`: optional `back` field in `CARDS`, rendering of the back, flip logic; lorem ipsum back for version B.
- `README.md`: how to set or remove the back text.
- No new dependencies; still static files on GitHub Pages.
