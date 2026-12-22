# Weihnachts-Rubbellos 🎁

A small Christmas voucher in the style of a "Rubbellos": scan the QR code, rub off the golden layer on your phone, and the voucher picture appears with golden sparkles.

- Plain static files (`index.html`, `style.css`, `app.js`, `cards/`). No build step, no backend.
- The gold comes back on every reload, so the same link works any number of times for anyone.
- Up to three versions: `…/` shows the default card, `…/?v=b` card B, `…/?v=c` card C. Versions can share a picture (B and C do) and differ only in their texts.

## Try it locally

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 (or `http://<your-computer's-IP>:8000` on a phone in the same Wi-Fi).

## Swap the picture

1. **Design your voucher as one complete picture**, text included.
   - Format: **portrait 3:4, 1200 × 1600 px** (other sizes work, the card adapts, but 3:4 fills the phone best)
   - Keep important text and faces about **5 % (≈ 60 px) away from the edges**; the corners are rounded.
   - File type: **PNG or JPG** (SVG also works). Keep it **under ~1 MB** so it loads fast on mobile data.

2. **Put the file into the `cards/` folder**, e.g. `cards/gutschein-mama.jpg`.

3. **Point the version at it.** Open `app.js` and change the `img` value in the `CARDS` block at the very top. That is the only part you edit:

   ```js
   const CARDS = {
     default: { img: "cards/gutschein-mama.jpg", alt: "Wichtelgutschein für Mama" },
     b:       { img: "cards/card-b.svg",         alt: "Wichtelgutschein (Version B)" },
   };
   ```

   - `default` is the card for the plain link, `b` is the card for `?v=b`, `c` for `?v=c`.
   - `alt` is a short description for screen readers.
   - Only need one version? Just ignore `b` and `c`.

4. Reload the page and rub to check it. If the page says *"Bild nicht gefunden: …"*, the path in `app.js` doesn't match the file name. Watch upper/lower case: on a Mac a wrong case still works locally, but online on GitHub Pages it won't.

> **Old picture still showing after deploying?** Browsers and GitHub Pages cache images. Give the new file a new name (e.g. `gutschein-mama-v2.jpg`) and update the line, or force-reload.

## Change the texts

The heading and the two sublines ("before" and "after" the reveal) are in `index.html`. To give one version its own texts, add any of `title` (heading), `before` and `after` (the line under the heading before/after the reveal) to its entry in `CARDS`, e.g. `title: "Frohe Weihnachten"`. Versions without them keep the texts from `index.html`. The "Hier rubbeln ✨" hint on the gold is `HINT_TEXT` in `app.js`.

## Text on the back of the card

A version can have a back side with a longer message. After the card is rubbed free, an **"Umdrehen ↻"** button appears; tapping it (or the picture) turns the card over with a burst of golden sparkles, and little stars twinkle in the frame around the text. **"Zurück ↺"** turns it back. Add `back` to the version's entry in `CARDS` in `app.js`:

```js
b: {
  img: "cards/card-b.svg",
  alt: "Wichtelgutschein (Version B)",
  back: {
    title: "Liebe Malin,",
    text: `Erster Absatz …

Zweiter Absatz …

Frohe Weihnachten!`,
  },
},
```

- `title` is the heading on the back (optional).
- `text` goes between the two backticks `` ` ``. A **blank line** starts a new paragraph.
- Keep it to a few short paragraphs; longer text scrolls inside the card.
- To remove the back again, delete the whole `back: { … },` part. Without it there is no button and the card behaves as before.

## Deploy & QR code

**GitHub Pages (free):**

1. Push this folder to a GitHub repository.
2. On GitHub: *Settings → Pages → Build and deployment → Source: Deploy from a branch*, choose `main` and `/ (root)`, then save.
3. After a minute the page is live at `https://<your-user>.github.io/<repo-name>/`.

   Note: on a free account the repository has to be **public** for Pages. The URL is not secret either: anyone who has it (or guesses `?v=b` / `?v=c`) can open the voucher.

**Alternative:** drag the folder onto https://app.netlify.com/drop.

**QR codes:** create one per version with any QR generator (e.g. the "Create QR code" option in Chrome's share menu, or `qrencode`):

```sh
qrencode -o qr-default.png -s 12 "https://<your-user>.github.io/<repo-name>/"
qrencode -o qr-b.png       -s 12 "https://<your-user>.github.io/<repo-name>/?v=b"
qrencode -o qr-c.png       -s 12 "https://<your-user>.github.io/<repo-name>/?v=c"
```

Scan each code with a real phone, rub to the full reveal, and reload once to check that the gold is back. The QR codes stay valid when you swap pictures later, because the URLs don't change.
