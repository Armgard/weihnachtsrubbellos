# Design

## Context

See `openspec/specs/scratch-card/spec.md` and `openspec/specs/card-back/spec.md`. Versions live in `CARDS` (`app.js`); the back is `.face.back` with a fixed `::before` gold frame and a scrolling `.back-scroll`. The reveal already plays a canvas sparkle burst (`playSparkles()`) over the card rect.

## Goals / Non-Goals

**Goals:** third version by configuration only; festive back without hurting readability.

**Non-Goals:** sparkles over the text area; new assets or libraries.

## Decisions

### Version C as a plain `CARDS` entry
`c` reuses `cards/gutschein-leutasch.jpg` and the default header texts; only `back` differs. No code change needed for selection beyond the spec/README wording (the lookup already accepts any key).

### Burst when turning to the back
`setFlipped(true)` calls `playSparkles()` about 400 ms in (when the back face starts to show), skipped under `prefers-reduced-motion`. Every turn to the back plays it; turning back to the front doesn't.
- *Alternative:* only on the first turn — less magic on repeat views; the burst is short (~1.5 s), so repeating is fine.

### Twinkling frame stars
`renderBack()` adds a non-scrolling `.back-stars` layer (sibling of `.back-scroll`, `pointer-events: none`, `aria-hidden`) with ~10 small four-point glints placed on the frame line (corners and along the edges, inside the 16 px border band, outside the text box). Each glint is a CSS-shaped `span` (clip-path star, gold-to-white radial gradient) with a `twinkle` keyframe animation (scale + opacity, ~2.4 s) and staggered `animation-delay`s. The animation runs only while `.card.flipped` (paused otherwise) to save battery. `@media (prefers-reduced-motion: reduce)` disables the animation (stars stay static).
- *Alternative:* continuous canvas particles on the back — heavier, and particles would drift over the text.

## Risks / Trade-offs

- [Stars on the frame could feel busy on small phones] → small sizes (6–12 px), low count, mostly in corners.
- [Date mismatch between Hanni's letter and the picture] → content issue, flagged to the owner; text kept as provided.
