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
- While the back has more text below the visible part, its bottom edge fades out softly; the fade disappears at the end of the text.
- After feedback from a recipient ("das Rubbelerlebnis wird ein bisschen früh beendet"), the automatic reveal starts only at about 90% rubbed free instead of 55%, for all versions.

Out of scope:
- Rich formatting (bold, links, images) on the back — plain text paragraphs only.
- Flipping before the reveal or peeking at the back through the gold.
- A back side for the default card (possible later by adding the config entry).

## Capabilities

### New Capabilities
- `card-back`: Optional text back side of a voucher version and turning the revealed card over to read it and back again.

### Modified Capabilities
- `scratch-card`: the automatic full reveal threshold rises from about 55% to about 90%. Everything else in the scratch-off is unchanged; the flip only starts after its full reveal.

## Impact

- `index.html`: card markup gains a front/back structure and a flip button.
- `style.css`: 3D flip styles, back-side styling, button, reduced-motion handling.
- `app.js`: optional `back` field in `CARDS`, rendering of the back, flip logic, scroll fade; lorem ipsum back for version B; reveal threshold 0.9.
- `README.md`: how to set or remove the back text.
- No new dependencies; still static files on GitHub Pages.
