# Wedding Invitation · دعوة زفاف

A cinematic, bilingual (Arabic + English) wedding invitation website built with **Angular 20**, **GSAP + ScrollTrigger**, **Lenis** smooth scrolling, **Tailwind CSS 4** and **Lucide** icons.

Sections: envelope opening intro → cinematic hero → invitation card → live countdown → photo gallery with lightbox → "Our Film" video → parallax interlude → wedding details with map and directions → closing message. Background music is optional and starts only from the guest's tap.

---

## 1. Run it locally

```bash
npm install
npm start          # http://localhost:4200
```

Production build (output goes to `dist/wedding/browser`):

```bash
npm run build
```

Node 22.12+ is required (Angular 20).

---

## 2. Change the names, time and event details

Everything editable lives in **one file**: [`src/app/config/wedding.config.ts`](src/app/config/wedding.config.ts).

| What | Where in the file |
| --- | --- |
| Groom / bride names (English + Arabic) | `couple.groom`, `couple.bride` — marked `TODO` |
| Wedding **time** | `event.time` — set as 24-hour `'HH:mm'`, e.g. `'19:30'`. While it is `''` the countdown targets midnight at the start of the day and the time row stays hidden. |
| Date | `event.date` (`'2026-12-25'`) plus the display strings `dayName`, `dateLong`, `dateFull` |
| Timezone of the venue | `event.timezoneOffset` (`'+02:00'` for Egypt in December) |
| Venue name, city, Google Maps link, embedded map | `venue.*` (`showEmbeddedMap: false` hides the map) |
| All headlines and messages, in both languages | `copy.*` |
| Start music automatically when the guest taps "Open the Invitation" | `music.startOnOpen` |
| Skip the envelope intro entirely | `intro.enabled` |

The page title and Open Graph title are generated from the names, so they update automatically.

---

## 3. Replace photos and video

Assets live in `public/assets/`:

```
public/assets/
├── photos/   hero-portrait.(jpg|webp)   ← phone / portrait hero
│             hero-landscape.(jpg|webp)  ← desktop hero + interlude band
│             memory-01..04.(jpg|webp)   ← gallery
├── video/    our-film.mp4, our-film-poster.(jpg|webp)
├── music/    heartwarming.mp3
└── og-image.jpg                          ← link preview (1200×630)
```

* Each photo needs a `.jpg` **and** a `.webp` with the same base name. The gallery list (`media.gallery`) stores the path *without* extension, plus width/height and bilingual captions. Add or remove entries freely; `span: 'tall' | 'wide' | 'normal'` controls the grid shape.
* `media.hero.portrait` / `media.hero.landscape` choose the hero photo per screen orientation.
* The video is a plain MP4 (`media.film.src`) with a poster frame (`media.film.poster`). The bundled 25-second film was composed from the photos and the WhatsApp clip (title card, Ken Burns photo sequence with bilingual captions, the clip, closing date card, warm grade, piano track). To re-render it after changing photos or names, see `tools/film/README.md`. The original clip stays untouched in `images/`.

---

## 4. Change the background music

Drop your licensed track into `public/assets/music/` and point `music.src` to it in the config. Set `music.credit` to the attribution your license requires, or to `''` to hide the credit line in the footer.

The bundled track is **"Heartwarming" by Kevin MacLeod** (incompetech.com), licensed under [Creative Commons: By Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Keeping that track requires keeping the credit.

---

## 5. Deploy and share

The site is fully static. Build it, then upload `dist/wedding/browser/` to any static host:

* **Netlify / Vercel / Cloudflare Pages** – connect the repo, build command `npm run build`, publish directory `dist/wedding/browser`.
* **Firebase Hosting** – `firebase init hosting` → public dir `dist/wedding/browser`.
* **GitHub Pages** – `npx ng build --base-href /<repo-name>/` then publish the `dist/wedding/browser` folder.

Then share the URL on WhatsApp. The link preview uses `public/assets/og-image.jpg` and the names from the config.

---

## Project structure

```
src/app/
├── config/wedding.config.ts      ← all editable content
├── core/                         ← motion (GSAP), smooth scroll (Lenis), music, app state
├── shared/                       ← reveal directive, particles, ornaments, botanical line-art, bilingual heading
├── sections/                     ← intro, hero, invitation, countdown, gallery, film, interlude, details, closing
└── ui/                           ← floating music control, back-to-top
```

Reduced-motion preferences are respected everywhere: animations are skipped and content simply appears.
