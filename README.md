# knoxler.net — Everything Knoxler

Knoxler's personal portfolio and "own corner of the internet," built as a fake retro computer: a CRT monitor on screen with a working Windows 98–style desktop inside. Click folders and icons to open windows.

- **Professional** — recruiters can find projects, art, resume, and contact fast (see **Quick View**).
- **Fun** — feels like a game: pixel art, a frog assistant, achievements, and a hidden easter-egg hunt (later phase).

The full plan, art direction, and rules live in **[CLAUDE.md](CLAUDE.md)**. Read it before making big changes, and keep it updated when decisions change.

---

## Where we are

| Phase | What | Status |
|---|---|---|
| **1. Static desktop** | CRT frame, placeholder wallpaper, desktop icons, draggable windows, taskbar, Quick View, Settings | ✅ Done |
| **2. Content** | Every content window filled from `data/*.json`; Quick View filled | ✅ Done |
| **3. Polish** | CRT boot animation ✅, flicker ✅, frog tips ✅, giscus code ✅ (needs IDs) · Jukebox (removed from desktop), custom domain ⬜ | 🚧 **In progress (current)** |
| 4. Interactive | Layered parallax wallpaper, clickable wallpaper, achievement popups | ⬜ Not started |
| 5. The Room | Wasteland hideout around the CRT (lamp → horror mode, radio, polaroids, Mountain-Time sky) | ⬜ Not started |
| 6. Secrets | Key hunt, horror easter eggs, creepy frog | ⬜ Not started |

### What's built (Phases 1–2)

- **The whole desktop:** monitor, 13 desktop icons, windows you can open / close / minimize / drag, taskbar, start menu, live clock, and a **Settings** window (toggle CRT flicker + motion; respects the browser's `prefers-reduced-motion`).
- **Every content window reads from its JSON file** — no hard-coded text (window names below are the 90s-flavored desktop labels):
  - README.txt, Order Form, knoxlerTV, My School, Junk Drawer, Weblinks → clean simple layouts.
  - **My Documents / Games** → cards (screenshot, role, tech chips, description, link buttons); Games can be flagged **"coming soon."**
  - **My Pictures** → folder-based gallery: **Commissions / Fan Art / Originals** folders → thumbnails → big view (prev/next, **arrow keys**, **Esc** closes, "← Folders" goes back).
  - **Travel Log** → an image viewer (prev/next buttons, **arrow keys** to move, **Esc** to close).
  - **Guestbook** → cards with optional cover + rating badge, each linking to the full review.
  - **Trophy Case** → a big total score at top (sum of **unlocked** points), grouped by Work / Art / Streaming / Life, locked ones dimmed with a hint.
- **Quick View** (`quick.html`) — the clean one-page recruiter view, filled from the same data: projects, games (with role), recent reviews, skills, resume, contact.
- **Recycle Bin** still shows "Coming soon" — *intentional*, it lands in a later phase.

### What's new in Phase 3 (so far)

- **CRT boot animation** (`js/boot.js`) — a short power-on effect on every load (black screen → bright line → wash out, ~1.2s). Skippable with any key press or click. Skipped entirely when motion is off in Settings or the OS prefers reduced motion. Quick View (`quick.html`) never boots.
- **CRT flicker + scanlines** — static scanline texture over the screen, plus a very slow (7s) gentle opacity wobble. Flicker is **on by default** (it's subtle), still toggleable in Settings, and always killed under `prefers-reduced-motion` / motion-off. No fast flashing.
- **CRT TV static** (`css/main.css`) — a faint moving grain layer over the desktop and windows. It's a **generated noise tile** (an inline SVG data URI — no art file, allowed by the CSP's `img-src data:`) drifting in a few slow steps per second at very low opacity. `pointer-events: none`, so it never blocks clicks. It's gated on the **same** flicker + motion Settings toggles and is completely off (not just frozen) under motion-off / `prefers-reduced-motion`. It only exists on the desktop (`index.html`) — **Quick View stays clean with no CRT effects.**
- **Frog assistant tips** (`js/frog.js`) — click the frog for a speech-bubble tip. Tips live in **`data/frog-tips.json`** (a plain array of strings — add your own there). Friendly for now; the creepy frog is Phase 6.
- **Giscus comments** (`K.comments` in `js/lib.js`, at the bottom of the **Junk Drawer** window) — the code is done. It reads config from **`data/comments.json`** and, while `repoId`/`categoryId` are still blank, shows "Comments are coming soon." and loads nothing from giscus. To turn comments on: fill both IDs in that file (from the giscus.app embed generator) and turn **Discussions** on in the repo (which needs to be public). The CSP already allows giscus; because it blocks the style tag giscus adds, the frame's `width: 100%` lives in `css/content.css`.
- **Jukebox** — removed from the desktop (no icon, no Start-menu entry). The window idea stays for a later phase (Phase 5 room radio, etc.).
- **Desktop icon labels** — folder names and the "32×32" placeholder labels inside icon slots are white with a dark drop shadow, so they read on the wallpaper. The frog placeholder keeps its dashed frame.
- **Single-click icons** (`js/main.js`) — desktop folders open on one click (web behavior, not Win98 double-click); Enter/Space still work for keyboard. The frog tips that said "double-click" now just say "click" (`data/frog-tips.json`).
- **Weblinks filled in** — `data/find-me.json` now holds the real contact email and account links. The first four (VGEN, Twitch, Instagram, Discord) are marked `"featured": true` and render as a larger featured row at the top of the Weblinks window (`js/render-findme.js`, style in `css/content.css`); the rest (Ko-Fi, Etsy, YouTube, TikTok, Twitter) follow in the regular grid. Quick View's contact section reads the same file, so it's updated too.

---

## Run it locally

The data files load with `fetch()`, which browsers **block on `file://`** — so don't double-click `index.html`. Serve the folder instead:

```
npx serve .
```

(…or `python -m http.server`, or any static server.) Then open the `http://localhost:…` URL it prints.

- `index.html` → the desktop
- `quick.html` → Quick View
- `404.html` → error page

## Where things live

```
index.html            The desktop (CRT + windows)
quick.html            Quick View / Resume Mode (clean recruiter page)
404.html              Error page
robots.txt            Blocks known AI-training crawlers

css/
  main.css            Desktop shell: monitor, icons, windows, taskbar, start menu, mobile
  content.css         Window + Quick View content: cards, badges, viewer, achievements

js/
  main.js             Desktop shell: window open/close/drag, taskbar, start menu, clock, asset probing
  boot.js             CRT power-on boot (Phase 3)
  frog.js             Frog assistant tips (Phase 3)
  lib.js              Shared helpers: load data, safe links, image fallback, card, viewer, error box
  render-<name>.js    One small file per window (about, projects, games, art, reviews, …)
  quick.js            Fills quick.html from the same data

data/
  *.json              The content (one file per window)
  gallery.json        My Pictures gallery: the folders + the images in each (the script updates it)
  frog-tips.json      Frog assistant tips (Phase 3) — a plain array of strings
  comments.json       Giscus comment config for the Junk Drawer window (repo + category IDs)
  README.md           How to add/edit content — a non-coder guide

pictures/             Processed gallery art (commissions/ fan-art/ originals/) — this is what goes to the site
art-inbox/            YOUR inbox — original art + posted/ archive. In .gitignore, never uploaded
scripts/
  process_art.mjs     The inbox → gallery script (resize, watermark, strip metadata, update gallery.json)

assets/
  README.md           How to drop in art (exact file names + sizes)
```

## Adding content

All text lives in `data/*.json` — **no code changes** to add a project, game, review, etc.

Open **[data/README.md](data/README.md)** for the step-by-step: it explains the three simple JSON rules, how to add an entry to each file, how to check a file with a free online JSON validator, and the image/EXIF/security notes.

> **Heads up:** every `data/*.json` file currently holds **fake "replace me" example entries**. The layout and behavior are real; the words and images are placeholders. Swap in real content when ready.

## Adding art

Art is swappable by dropping a PNG into `assets/` with the exact name — **no code changes**. File names and pixel sizes are in **[assets/README.md](assets/README.md)**. Until a file exists, icons and the frog show a labeled dashed placeholder (name + size). Wallpaper layers are the exception — a missing layer just stays an empty slot, so loaded art is never covered by a placeholder box.

### How the "placeholder → real art" swap works

- **Desktop art** (icons, wallpaper, frog): each element has `data-asset="name"`. `js/main.js` does a `HEAD` check for `assets/name.png` and swaps in the image if it exists. Wallpaper layers (static sky base, 7 drifting sky bands, mountains, midground, foreground) load **independently** — each fills in as soon as its own PNG exists, and a missing one stays an empty slot (no dashed box).
- **Content images** (screenshots, art, badges): set in the data file. `js/lib.js` tries to load it and, if the file is missing, shows a labeled dashed box instead of a broken-image icon.

**Wallpaper, current state:** mountains, foreground, and the 7 sky bands are in. The bands drift slowly (87.5–150s per loop; band 07 and the static sky base never move). The **sky base and midground have no files yet** — those slots stay empty until the PNGs land.

## Adding your art (the My Pictures inbox)

The My Pictures window is a folder-based gallery (Commissions / Fan Art / Originals). You never touch the code to add art — you drop files into an **inbox** and run **one script**.

### One-time setup (Windows)

The script uses Node.js + sharp. If you don't have Node, install it from nodejs.org, then, in a cmd window:

```
cd C:\Users\ktjhu\knoxler.net
npm install
```

That's the only install. (You only need it the first time.)

### Where the inbox is and what goes where

The inbox lives at **`art-inbox/`** in the project root, with a subfolder per gallery — put each image in the one that matches:

| Subfolder            | Shows up in (My Pictures) |
|---|---|
| `art-inbox/commissions/` | Commissions |
| `art-inbox/fan-art/`     | Fan Art |
| `art-inbox/originals/`   | Originals |
| `art-inbox/posted/`      | where processed originals are moved (you never drop files here) |

PNG, JPEG, and WebP all work.

### Run it

Open cmd, make sure you're in the project folder, then:

```
cd C:\Users\ktjhu\knoxler.net
node scripts\process_art.mjs
```

No other inputs. One run processes **everything** sitting in the three inbox folders.

### What the script does

For every image in the inbox it:

1. resizes so the longest side is **1500px** (smaller images are left alone — never upscaled),
2. bakes in the correct photo rotation (EXIF orientation),
3. adds a **semi-transparent "@knoxler" watermark tiled across the whole image** (white with a dark edge so it shows on light and dark art; it's spread over the whole picture, so cropping a corner doesn't remove it),
4. **strips all metadata** — EXIF, GPS/location, camera/device, software, timestamps, XMP, IPTC, embedded thumbnails — and converts the colors to **sRGB**, the web standard, so they display the same in every browser,
5. saves the finished image into **`pictures/<gallery>/`** (PNG stays PNG, JPEG stays JPEG),
6. adds it to **`data/gallery.json`** so the site shows it (no code edits),
7. **moves the original** into **`art-inbox/posted/`** as `<gallery>__<filename>` — originals are never deleted or edited, and moving them out of the inbox means nothing gets processed twice.

It prints a short summary of what it did.

### Then put it on the site

```
git add pictures data/gallery.json
git commit -m "Art: new pieces"
git push
```

That's it — GitHub Pages picks it up.

### Good to know

- **`art-inbox/` is in `.gitignore`** — the originals and the `posted/` archive **never get committed or pushed**. Only the processed files in `pictures/` ever go to GitHub.
- **Adding a new gallery folder later:** make `pictures/<name>/` and `art-inbox/<name>/`, add one entry to the `folders` list in `data/gallery.json` (`id`, `name`, `path`, `images`), and add the id to the `GALLERIES` list at the top of `scripts/process_art.mjs`. (Even if you skip the last step, the script still lists any image you point it at — but the clean way is all three.)
- **Protection against scrapers:** `robots.txt` blocks the known AI-training crawlers, the pages carry `noai, noimageai` robot meta tags, and the gallery images block right-click and drag. (None of this is a real wall — it's discouragement, and the watermark is the part that survives anyway.)

## Security rules (don't break these)

- **Static only** — no server, no database, no accounts. No secrets, keys, or tokens in the repo.
- **Never** put a home address or phone number on the site. Contact by a site email + social links only.
- **Strip GPS/EXIF** from all photos before adding them.
- External links use `rel="noopener noreferrer"` (and open in a new tab).
- All text is set with `textContent`, **never** `innerHTML`.
- **Strict CSP** in each HTML `<head>`: local scripts/styles only, plus giscus. No inline scripts or inline styles.
- Games link out to **itch.io** — never host an `.exe` on this site.
- **AI-scraper discouragement:** `robots.txt` disallows the known AI-training crawlers, the page `<head>`s carry `noai, noimageai` robot tags, and My Pictures images block right-click and drag. Strip EXIF (the script does this) and keep `art-inbox/` out of git.

## Notes & gotchas

- **The achievements total is calculated**, not stored — it sums the points of the non-locked entries. Don't hard-code a total.
- **Folder ids and data filenames don't always match:** `journal`→`field-journal.json`, `corner`→`my-corner.json`, `findme`→`find-me.json`. The mapping is `DATA_MAP` in `js/main.js`.
- **Adding a brand-new window** touches five places: an icon `<button>` in `index.html`, an entry in the `FOLDERS` list in `js/main.js`, a `render-<id>.js` file, a `data/<name>.json` file, a `<script>` tag in `index.html`, and (only if id ≠ filename) a `DATA_MAP` entry.
- **Motion is safe by default:** flicker is on by default but slow and subtle (7s wobble), everything respects `prefers-reduced-motion` plus the Settings toggles, and no animation runs under motion-off. No fast flashing.
- **CSP and giscus:** the CSP allows the giscus script + frame, but blocks the `<style>` tag giscus injects — so the `.giscus`/`.giscus-frame` width styling lives in `css/content.css`. Don't "fix" the CSP to allow styles; keep it strict.
- **Giscus is gated on `data/comments.json`:** while `repoId`/`categoryId` are blank, Junk Drawer shows "Comments are coming soon." and no giscus script loads. Fill both IDs and enable Discussions to switch it on.

## What's next (Phase 3 — Polish)

**Next goal: rework the phone experience** — the mobile layout (currently a tappable icon grid) gets a proper end-to-end rework so it feels intentional, not a shrunken desktop. *(Planned, not started — see "Next up" in CLAUDE.md.)*

Done: CRT boot animation ✅, flicker + scanlines ✅, frog assistant tips ✅, giscus comments code ✅ (still needs its IDs). Removed from the desktop: Jukebox.

Pick up here:

1. **giscus comments — switch on:** the code is done and reads `data/comments.json`. Fill in `repoId` and `categoryId` (from the giscus.app embed generator) and make sure the repo is **public with Discussions turned on**; visitors sign in with GitHub. Until then, Junk Drawer shows "Comments are coming soon."
2. **Custom domain** (knoxler.net) — wire up in GitHub Pages settings, plus HTTPS enforcement.
3. **Jukebox** window (later) — Winamp-style, ships with an empty playlist and a "no tracks loaded" message (only music Knoxler owns/rights to may be added).
