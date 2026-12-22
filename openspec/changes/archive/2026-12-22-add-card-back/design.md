# Design

## Context

The page is a static scratch card (see `openspec/specs/scratch-card/spec.md`). `.card` holds the `<img>` and the scratch `<canvas>`, sized from the picture's aspect ratio, with `overflow: hidden` and rounded corners. Per-version settings live in the `CARDS` object at the top of `app.js` (`img`, `alt`, `title`, `before`, `after`). See proposal.md for motivation and `specs/card-back/spec.md` for the behavior.

## Goals / Non-Goals

**Goals:**
- A convincing card flip on phones, without libraries.
- No change at all for versions without a back (layout, behavior, tests).
- Back text editable in the same `CARDS` block as everything else.

**Non-Goals:**
- Rich text, HTML, or images on the back.
- Swipe-to-flip gestures (tap and button only; swipes on the back are for scrolling).

## Decisions

### Config: optional `back` object in `CARDS`
```js
b: {
  img: "cards/card-b.svg",
  alt: "…",
  back: {
    title: "Liebe …",            // optional
    text: `Absatz eins …

Absatz zwei …`,                  // blank line = new paragraph
  },
},
```
Paragraphs are split on blank lines and rendered as `<p>` elements via `textContent` (no HTML injection, no escaping worries for the owner). Single line breaks inside a paragraph are kept (`white-space: pre-line`).
- *Alternative:* an array of paragraph strings — harder to edit for a non-developer than one template string.

### Markup: flipper with two faces
```
.card                     (size, perspective; no overflow clipping)
  .card-inner             (transform-style: preserve-3d; rotates)
    .face.front           (img + scratch canvas; rounded, overflow hidden)
    .face.back            (rotateY(180deg); paper + text; scrolls)
.actions > button.flip    (directly below the card, only for versions with a back)
```
Rounded corners, clipping and shadow move from `.card` to the faces, because `overflow: hidden` on an element in a 3D context flattens it (the flip would degrade into a squash). Both faces use `backface-visibility: hidden` (plus `-webkit-` prefix for iOS Safari). Flipping toggles a `.flipped` class on `.card`, which sets `rotateY(180deg)` on `.card-inner` with a ~0.8 s ease transition.
- *Alternative:* swap content with a scale-X "fake flip" — no prefix concerns, but looks cheaper; the real 3D flip is well supported on current iOS/Android.

### Flip control and layout
The button sits directly under the card; card and button are centered together in the stage (a flex column). For versions with a back, the button row is always present and the card height reserves room for it (`--actions-space`, space kept with `visibility: hidden`) so the card does not jump or shrink when the button appears; it fades in ~0.6 s after the reveal (after the sparkles have mostly played). Label "Umdrehen ↻" on the front, "Zurück ↺" on the back; `aria-pressed` reflects the state. For versions without a back the footer isn't rendered, so their layout is unchanged.

A tap on the revealed front also flips (listener on the front face, active only when revealed and a back exists). Taps on the back do not flip, so the text can be scrolled and selected freely; only "Zurück" turns it back.

### Back styling
Cream paper background (`#fbf3dd` with a subtle radial tint), double gold frame matching the placeholder cards, dark red serif text, heading in a larger gold-brown serif. Body text ~`clamp(1rem, 4.2vw, 1.15rem)`, line-height 1.5. The back face is `overflow-y: auto` with `touch-action: pan-y` and `overscroll-behavior: contain`, so scrolling stays inside the card and never moves the page.

### Interaction with the scratch layer
Before the reveal nothing changes: the flip button is hidden and not focusable (`disabled`), the front-face tap listener ignores taps, and the scratch canvas keeps `touch-action: none`. After the reveal the canvas already has `pointer-events: none`, so taps reach the front face. The back face is `aria-hidden` and `inert` while the front is shown (and vice versa), so screen readers and keyboard focus only reach the visible side.

### Scroll hint on the back
While `scrollTop + clientHeight < scrollHeight` (minus a few px), `.back-scroll` gets a `.more` class that applies a `mask-image` (with `-webkit-` prefix) fading the bottom ~3.5em to transparent. The mask sits on the scroll container's box, so the text scrolls underneath a fixed fade. The class is updated on scroll (passive listener), after the card is sized, and on resize. Versions without a back never get the class.
- *Alternative:* an arrow or "weiterlesen" hint — more visual noise; the fade is the familiar pattern on phones.

### Reveal threshold raised to 90%
Recipient feedback: the reveal ended too early. `REVEAL_THRESHOLD` goes from 0.55 to 0.9. The sampling estimate (48×64 probe, alpha < 128) is accurate to about ±1% in tests, so 85% stays covered and 92% reveals. 90% still leaves the last few corners and edges to the automatic reveal, so nobody has to hunt for tiny gold specks.

### Reduced motion
`@media (prefers-reduced-motion: reduce)` sets the `.card-inner` transition to none: the class toggle swaps sides instantly.

## Risks / Trade-offs

- [iOS Safari rendering glitches with `backface-visibility` (back face bleeding through)] → Prefixed property, `transform: translateZ(0)`-free faces, and the back face explicitly `rotateY(180deg)`; verified in WebKit-like headless runs and on the owner's phone.
- [Footer row makes the card slightly smaller for version B] → Accepted; only for versions with a back, and it avoids a layout jump.
- [Very long back text on small phones] → Scrolls inside the card; README suggests keeping it to a few short paragraphs.
- [Tapping the picture to flip could surprise users who only wanted to look] → It flips back with one tap on "Zurück"; matches the physical-card metaphor.
