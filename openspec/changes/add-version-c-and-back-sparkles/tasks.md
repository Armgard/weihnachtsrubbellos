# Tasks

## 1. Third version

- [x] 1.1 Add `CARDS.c` (same picture and alt as B, back with "Liebe Hanni," and Hanni's letter as given); verify in the headless run that `?v=c` shows the Leutasch picture, the heading "Liebe Hanni," and 7 paragraphs on the back, and `?v=b` still shows Daniel's letter

## 2. Back sparkles

- [x] 2.1 Play the sparkle burst when turning to the back (not when turning to the front, not with reduced motion); verify in the headless run that the sparkle canvas draws after "Umdrehen" and stays blank after "Zurück" and under emulated reduced motion
- [x] 2.2 Add the twinkling frame stars on the back (non-scrolling layer, in the frame band, paused unless flipped, static with reduced motion); verify by screenshot that the stars sit in the frame and don't cover text, and in the headless run that their animation runs only while flipped and is off with reduced motion

## 3. Docs and deploy

- [x] 3.1 Update `README.md` (three versions, `?v=c`, QR code); verify the README matches `CARDS`
- [ ] 3.2 Commit, push, verify `?v=c` and the back sparkles on the live site, and create `qr-version-c.png` next to the other QR codes
- [ ] 3.3 Owner checks version C on a real phone and confirms the date in Hanni's letter
