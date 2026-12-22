# Tasks

## 1. Card structure

- [x] 1.1 Restructure the card markup into `.card` > `.card-inner` > `.face.front` (img + scratch canvas) and `.face.back`, moving rounded corners, clipping and shadow to the faces; verify with the existing headless test suite that scratching, reveal, sparkles, version selection and layout still pass unchanged for both versions

## 2. Back side

- [x] 2.1 Add the optional `back: { title, text }` field to `CARDS`, render the heading and blank-line-separated paragraphs into the back face via `textContent`, and give version B a heading plus lorem ipsum paragraphs; verify in the headless run that version B's back contains the heading and the expected number of paragraphs and the default card has no back content
- [x] 2.2 Style the back (paper background, gold frame, readable serif text, vertical scrolling contained in the card with `touch-action: pan-y`); verify by screenshot at iPhone and small-phone sizes, and that swiping on a long back scrolls its content without flipping or moving the page

## 3. Flip interaction

- [x] 3.1 Add the flip button in a footer row rendered only for versions with a back (space reserved, hidden and disabled until the reveal, fades in after it); verify the default card has no footer and an unchanged card size, and version B shows the button only after the reveal
- [x] 3.2 Implement flipping: button and tap on the revealed front toggle `.flipped` with a ~0.8 s 3D rotation; button label switches "Umdrehen ↻" / "Zurück ↺" with `aria-pressed`; hidden side is `aria-hidden` and `inert`; taps on the back don't flip; verify in the headless run that flip, flip back and repeated flips work, taps before the reveal don't flip, and mid-animation screenshots show a 3D rotation
- [x] 3.3 Add the reduced-motion rule; verify with emulated `prefers-reduced-motion: reduce` that the back appears without a transition
- [x] 3.4 Verify reload after flipping shows the gold-covered front again with the button hidden

## 4. Documentation

- [x] 4.1 Document in `README.md` how to set, change or remove the back text (`back`, `title`, `text`, blank lines for paragraphs, keep it short); verify the README example matches the code

## 5. Feedback round

- [x] 5.1 Add the bottom-edge fade on the back while more text follows; verify in the headless run that the fade is present at the top of a long text and gone at its end, and by screenshot
- [x] 5.2 Raise the automatic reveal threshold to about 90% (spec delta for `scratch-card`); verify erasing 85% keeps the gold, 92% reveals, and a full rub still reveals

## 6. Deploy and check

- [x] 6.1 Commit and push to GitHub Pages; verify on the live URL `?v=b` that the back can be flipped to and back, and the default card is unchanged
- [x] 6.2 Owner checks version B on a real phone: reveal, turn over, scroll the back, turn back
