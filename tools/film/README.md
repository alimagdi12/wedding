# Re-rendering "Our Film"

The 25-second film in `public/assets/video/our-film.mp4` is generated from the photos, the upright WhatsApp clip and the music track.

```
title card (names) → stairs photo → first-look portrait → three selfies → the clip → closing date card
```

Each photo gets a slow Ken Burns move; portrait photos sit in a gold frame over a blurred backdrop; bilingual captions fade in; everything crossfades, gets a warm grade, a vignette, light film grain, and the piano track fades in and out.

## Steps

1. Edit the text in `cards.html` (names, headline, date, venue) and `captions.html` if needed.
2. Render the cards (needs Chrome and `npm i puppeteer-core` in this folder):

   ```bash
   node render-cards.mjs
   node render-captions.mjs
   ```

3. Put the upright source clip at `images/our-film-source.mp4` (or change `CLIP` in `build.py`).
4. Build (needs ffmpeg on your PATH, or `set FFMPEG=C:\path\to\ffmpeg.exe`):

   ```bash
   python build.py
   ```

5. Pick a poster frame, e.g. `ffmpeg -ss 4.7 -i ../../public/assets/video/our-film.mp4 -frames:v 1 ../../public/assets/video/our-film-poster.jpg`, and also save a `.webp` copy.
