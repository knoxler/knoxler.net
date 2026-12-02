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
  - **My Pictures / Travel Log** → an image viewer (prev/next buttons, **arrow keys** to move, **Esc** to close).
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
  frog-tips.json      Frog assistant tips (Phase 3) — a plain array of strings
  comments.json       Giscus comment config for the Junk Drawer window (repo + category IDs)
  README.md           How to add/edit content — a non-coder guide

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

## Security rules (don't break these)

- **Static only** — no server, no database, no accounts. No secrets, keys, or tokens in the repo.
- **Never** put a home address or phone number on the site. Contact by a site email + social links only.
- **Strip GPS/EXIF** from all photos before adding them.
- External links use `rel="noopener noreferrer"` (and open in a new tab).
- All text is set with `textContent`, **never** `innerHTML`.
- **Strict CSP** in each HTML `<head>`: local scripts/styles only, plus giscus. No inline scripts or inline styles.
- Games link out to **itch.io** — never host an `.exe` on this site.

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
