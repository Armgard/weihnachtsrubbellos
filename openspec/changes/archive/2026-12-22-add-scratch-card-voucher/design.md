# Design

## Context

Empty repository; the voucher must be live before Christmas (within ~2 days). Recipients open it from a QR code on their phones. The owner will design the final voucher as one complete picture (text baked in) and wants to drop it in later without touching code. See proposal.md for motivation and scope, and `specs/scratch-card/spec.md` for the behavior contract.

## Goals / Non-Goals

**Goals:**
- Plain static files that run by opening `index.html` or serving the folder — no build step, no dependencies.
- A scratch feel that's convincing on a phone: responsive, sharp, no page scrolling.
- A picture-swap contract that's simple enough to follow from the README alone.

**Non-Goals:**
- Supporting old browsers (no IE, no pre-2020 mobile browsers).
- Accessibility beyond an `alt` text and a reveal fallback for users who cannot rub (optional "Aufdecken" button only if trivial).
- Analytics, tracking, or any network calls besides loading the page's own files.

## Decisions

### Layered DOM: `<img>` underneath, `<canvas>` on top
The voucher picture is a normal `<img>`; a `<canvas>` of identical size is absolutely positioned over it and painted gold. Erasing uses `globalCompositeOperation = 'destination-out'` with round line caps, so strokes punch transparent holes.
- *Why:* The picture stays a plain image (any format, browser handles scaling/decoding); only the cover is drawn. Built into every target browser.
- *Alternative:* Drawing the picture into the canvas and revealing via a mask — more code, worse image quality, no benefit.

### Canvas sized from the loaded image, scaled by devicePixelRatio
After the image loads, the canvas takes the image's rendered CSS size; its backing store is multiplied by `devicePixelRatio`. It is redrawn on resize/orientation change (resetting the layer is acceptable there).
- *Why:* Any aspect ratio works (spec: different proportions) and the gold stays crisp on retina screens.

### Gold layer drawn procedurally
Linear/radial gold gradient plus light noise speckle and a subtle hint text like "Hier rubbeln ✨" drawn on the canvas.
- *Why:* No extra asset, scales to any size. *Alternative:* a foil texture image — nicer, but an extra file to manage; can be swapped in later if wanted.

### Pointer Events for input, `touch-action: none` on the canvas
One code path for touch, mouse, and pen (`pointerdown/move/up`, with `setPointerCapture`). Consecutive points are joined with line segments so fast swipes don't leave gaps. `touch-action: none` plus `overscroll-behavior: none` prevents scrolling/zooming while rubbing.
- *Alternative:* separate touch and mouse handlers — duplicate logic, no gain on current browsers.

### Threshold check by sampling, throttled
The erased share is estimated by reading the canvas alpha channel (`getImageData`) on a sparse grid (e.g. every 8th–16th pixel), at most every few hundred ms or on `pointerup`. At ≥ 55% the canvas fades out via CSS opacity transition, then a short golden sparkle burst plays: a few dozen small star/glint particles drawn on a separate overlay canvas, twinkling and fading within ~1.5 s (hand-written, no library). At the same moment the subline above the card switches to the "after" text (see Page texts).
- *Why:* Full-pixel scans on large retina canvases cause jank on phones; sampling is accurate enough.

### Version config as a small object in `app.js`
```js
const CARDS = {
  default: { img: "cards/card-a.svg", alt: "Wichtelgutschein von Elisabeth" },
  b:       { img: "cards/card-b.svg", alt: "Gutschein (Version B)" }
};
```
`new URLSearchParams(location.search).get("v")` selects the entry; unknown or missing → `default`. This block sits at the top of the file with a comment, and is the only line(s) the owner edits.
- *Alternative:* separate folders per version (duplicate code); a `cards.json` fetched at runtime (fails when opened via `file://`, extra request). The inline object is the simplest that satisfies the spec.

### Placeholder pictures as SVG, 1200x1600 viewBox
Hand-written SVG: dark red/green festive background, gold frame, stars/snowflakes, large "WICHTELGUTSCHEIN", "von Elisabeth", a dummy line ("gilt für: 1x Überraschung 🎁"). Version B gets a visibly different placeholder (e.g. other color, "Version B") so the `?v=` switch is testable.
- *Why:* Text-editable, sharp at every size, no image tooling needed. Same 3:4 frame the owner is asked to design for.

### Page layout
Full-viewport, centered card, festive background (dark with subtle snow/stars via CSS), heading and subline above the card (see Page texts). Card width = `min(92vw, (viewport height − header) × 3/4)` so it always fits on screen without scrolling. Viewport meta disables zoom.

### Page texts (German, Wichtel theme)
The page is German (`<html lang="de">`), informal "du", themed around Wichteln (Secret Santa). The texts name no giver ("dein Wichtel"); whether the giver is revealed is up to the voucher picture itself.

| Where | Text |
|---|---|
| Heading (always) | Deine Wichtelüberraschung 🎁 |
| Subline before reveal | Dein Wichtel hat hier etwas versteckt – rubbel es frei! |
| Subline after reveal | Frohe Weihnachten von deinem Wichtel! ✨ |
| Hint drawn on the gold | Hier rubbeln ✨ |

The texts live in `index.html` / one small object in `app.js`, shared by both versions. The subline swap is a soft cross-fade, timed with the sparkles.
- A version may override the texts with optional `title`, `before` and `after` in its `CARDS` entry; app.js swaps the `<h1>`, document title and subline spans before the picture loads. The Tropical Islands card uses "Frohe Weihnachten" / "Hier ist etwas für dich versteckt – rubbel es frei!" / "Juhu, das ist für dich! ✨", since its picture names the giver.

### Hosting: GitHub Pages from repo root
Files live at the repo root; Pages serves `main` / root. QR codes point at `https://<user>.github.io/<repo>/` and `…/?v=b`, generated with any QR generator (documented in README; no tooling committed).
- *Alternative:* Netlify drop — equally fine; README mentions it as a fallback.

## Risks / Trade-offs

- [Public URL can be found/guessed; `?v=b` is trivially guessable] → Accepted: low-stakes gift; out of scope per proposal.
- [Owner's final picture has a different aspect ratio] → Canvas adapts to the image; README recommends 3:4 for best fit.
- [Large PNG (several MB) loads slowly on mobile data] → README recommends JPG/PNG under ~1 MB; layer is only drawn after the image has loaded, so nothing is revealed early.
- [Orientation change mid-scratch resets the layer] → Accepted; rare and harmless.
- [GitHub Pages caching shows an old picture after swapping] → README notes to rename the file (e.g. `card-a-v2.png`) or wait/hard-reload.
- [Image could briefly flash before the canvas is drawn] → Image is hidden (`visibility: hidden`) until the canvas is painted over it.

## Migration Plan

1. Build and test locally (`python3 -m http.server`, open on phone via LAN IP or desktop devtools mobile mode).
2. Push to GitHub, enable Pages (main / root).
3. Generate QR code(s) from the public URL(s), scan with a real phone to verify.
4. Later: swap placeholder(s) for final picture(s) per README, push, re-test. QR codes stay valid since URLs don't change.

Rollback: not applicable (static page; revert the commit).

