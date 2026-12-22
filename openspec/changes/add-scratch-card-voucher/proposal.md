# Proposal

## Why

A Christmas voucher should feel like a small surprise, not a plain image in a chat. A "Rubbellos"-style page — open it via QR code, rub off a golden layer on the phone, and the voucher appears — turns a simple gift into a moment. It needs to be ready within days, so it must be a tiny, static, zero-maintenance build.

## What Changes

- New static web page (HTML/CSS/JS, no build step, no backend) that shows a voucher picture covered by a golden scratch layer.
- Rubbing the layer with a finger (or mouse) erases it; once enough is uncovered, the rest is revealed automatically with a small celebration effect.
- The layer resets on every page load, so the same link/QR code works any number of times for anyone who opens it.
- Up to two voucher versions, selected by a URL parameter (`?v=...`); without a parameter the default version is shown.
- A self-designed placeholder voucher picture ("Gutschein von Elisabeth") for testing, to be replaced later by the owner's own full-picture design.
- A documented, code-free way to swap in the final pictures (fixed folder, recommended format 3:4 portrait, 1200x1600 px, PNG/JPG).
- Hosting on a free static host (GitHub Pages) and one QR code per version.

Out of scope:
- Any backend, database, or one-time redemption ("scratched once, stays scratched for everyone").
- More than two voucher versions, per-recipient secrets, or protection against guessing the other version's URL.
- Text rendered by the page on top of the picture — the voucher text is part of the picture.

## Capabilities

### New Capabilities
- `scratch-card`: The scratch-off voucher experience — golden cover layer, rubbing to reveal, automatic full reveal, reset on reload, version selection via URL, and swappable voucher pictures.

### Modified Capabilities
- None.

## Impact

- New files at the repository root: page, styles, script, `cards/` folder with placeholder picture(s), README with picture-swap and deploy instructions.
- No dependencies, no build tooling, no server-side code.
- Deployment: GitHub Pages (or any static host); QR codes generated from the public URL(s).
