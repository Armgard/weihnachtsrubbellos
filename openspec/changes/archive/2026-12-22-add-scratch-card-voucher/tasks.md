# Tasks

## 1. Page skeleton and placeholder pictures

- [x] 1.1 Create `index.html` (`lang="de"`, viewport meta with zoom disabled, heading "Deine Wichtelüberraschung 🎁", subline "Dein Wichtel hat hier etwas versteckt – rubbel es frei!", card container with `<img>` + `<canvas>`), `style.css`, and an empty `app.js`; verify the page opens via `python3 -m http.server` with no console errors and the German texts display correctly (umlauts, dash, emoji)
- [x] 1.2 Design placeholder `cards/card-a.svg` (1200x1600 viewBox, festive background, gold frame, "WICHTELGUTSCHEIN", "von Elisabeth", dummy "gilt für" line); verify it renders sharply when opened directly in a browser
- [x] 1.3 Design visibly different placeholder `cards/card-b.svg` for version B; verify it is distinguishable from card A at a glance
- [x] 1.4 Style the page: full-viewport festive background, centered card sized `min(92vw, (100vh - header) * 3/4)`, no scrolling; verify in desktop devtools at iPhone and Android sizes, portrait and landscape, that the whole card fits on screen

## 2. Version selection

- [x] 2.1 Add the `CARDS` config object at the top of `app.js` (commented as the only part to edit) and select the entry via `?v=`, falling back to `default` for missing/unknown values; verify `/`, `/?v=b`, and `/?v=xyz` show card A, card B, and card A respectively

## 3. Scratch layer

- [x] 3.1 Size the canvas to the loaded image (CSS size × `devicePixelRatio`), keep the image hidden until the gold is painted, and redraw on resize/orientation change; verify there's no image flash on load and the gold covers exactly the picture, also with a temporarily swapped non-3:4 test image
- [x] 3.2 Paint the gold layer procedurally (gradient + noise speckle + "Hier rubbeln ✨" hint); verify it looks crisp on a retina screen / 3x devtools emulation
- [x] 3.3 Implement rubbing with Pointer Events (`destination-out`, round caps, fingertip-sized brush, line segments between points, pointer capture); verify fast swipes leave continuous strokes with mouse and touch emulation
- [x] 3.4 Prevent scroll/zoom while rubbing (`touch-action: none`, `overscroll-behavior: none`); verify on a real phone that vertical rubbing does not move the page

## 4. Reveal and celebration

- [x] 4.1 Estimate the erased share via sparse, throttled alpha sampling; at ≥ 55% fade out the canvas (~1 s); verify the reveal triggers at roughly half erased and not earlier, without visible jank on a phone
- [x] 4.2 Add a golden sparkle burst on reveal (star/glint particles on a separate overlay canvas, twinkling and fading within ~1.5 s, no library); verify it plays once per reveal, does not block touches, and leaves the picture fully visible
- [x] 4.3 Cross-fade the subline to "Frohe Weihnachten von deinem Wichtel! ✨" in time with the sparkles, keeping the heading unchanged; verify the text switches exactly once on reveal and is back to the "before" text after a reload
- [x] 4.4 Verify reload after a full reveal shows a fully covered voucher again

## 5. Picture swap documentation

- [x] 5.1 Write `README.md` with "Swap the picture" (folder `cards/`, formats PNG/JPG/SVG, 1200x1600 px 3:4 portrait, ~5% safe margin, keep under ~1 MB, exact `CARDS` line to change, rename file to beat caching) and "Deploy & QR code" sections; verify by following the swap steps with a test PNG and confirming it appears under the layer

## 6. Deploy and end-to-end check

- [x] 6.1 Push to GitHub and enable GitHub Pages (main / root) — after the owner confirms the repo/visibility; verify the public URL serves the page
- [x] 6.2 Generate QR codes for the default URL and `?v=b`; verify by scanning each with a real iPhone and/or Android phone, scratching to full reveal, and reloading
