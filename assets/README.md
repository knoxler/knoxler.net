# Art assets

Drop PNG files into this folder with **exactly** these names. The desktop detects new files on load and swaps in the matching art automatically — wallpaper layers just fill in, and icons / frog drop their dashed placeholder. No code changes needed.

## Wallpaper — 480×270 canvas, pixel art

The screen is 960×540, so 480×270 artwork scales to **exactly 2×** with no cropping. Draw at 480×270 and the layers align perfectly.

### Sky base — static backdrop behind all the bands

`sky_base.png` (in `assets/wallpaper/sky/`) — one full **480×270** canvas that fills the entire sky. It stacks **behind** the 7 bands, scales to exactly **2×** like every other wallpaper layer, and **never drifts** — the bands drift over it. It catches any gaps between the bands and holds sky content that should stay still (a moon, a distant sun…). Drop the PNG in and it shows — no code changes.

### Sky — 7 drifting bands (replaces the old single `wallpaper-sky.png`)

The dusk sky is exported as **7 full-canvas layers** into `assets/wallpaper/sky/` — each PNG is the full **480×270** canvas with that band's strip drawn at its correct y-position (below) and the rest **transparent**. The site stacks all 7 at the top, scales each to exactly 2× like the other wallpaper layers, tiles them left-to-right, and drifts **bands 01–06** (odd left, even right, slow seamless loops at 87.5–150s, different speeds) while **band 07 stays static**. Drop the PNGs in with these names and they work — no code changes.

- Every band is the full **480×270 canvas**. The 480px width tiles seamlessly left-to-right: the loop travels exactly one 480px tile, so the left and right edges have to match. The current art is solid color plus a dash pattern on a 4px period (2px on / 2px off), and 480 is a multiple of 4, so it tiles perfectly. If you add content (stars, clouds…), keep the edges matchable.
- Bands **02–07 include the 2px dashed line at their top** — that's what separates the bands in the current art. Band 01 has no dashes.
- Band **07 fills to the bottom of the frame** (y 130–269): it is the sky behind the hills, so no gap can show under the hill line.

| File (in `assets/wallpaper/sky/`) | Band occupies (y) | Size | Drift | Color |
|---|---|---|---|---|
| `sky_band_01.png` | 0–19 | 480×270 | ← left | `#2b2a5e` dark indigo |
| `sky_band_02.png` | 20–41 | 480×270 | → right | `#4b3f86` purple (dashes + solid) |
| `sky_band_03.png` | 42–63 | 480×270 | ← left | `#7d5aa8` light purple (dashes + solid) |
| `sky_band_04.png` | 64–85 | 480×270 | → right | `#b46fb0` orchid (dashes + solid) |
| `sky_band_05.png` | 86–107 | 480×270 | ← left | `#e78fae` pink (dashes + solid) |
| `sky_band_06.png` | 108–129 | 480×270 | → right | `#f6b39a` peach (dashes + solid) |
| `sky_band_07.png` | 130–269 | 480×270 | — static | `#fbd59a` pale gold (dashes + solid + fill to the bottom) |

> ⚠️ The sky bands are the **back** layer. The current `wallpaper-foreground.png` is the whole scene — sky included — and is opaque, so it will cover the bands until the foreground (and mountains/midground) is re-exported with a **transparent sky**.

| File | Layer | Notes |
|---|---|---|
| ~~`wallpaper-sky.png`~~ | ~~sky~~ | **Replaced by the 7 sky bands above — do not export** |
| `wallpaper-mountains.png` | mountains | Transparent background |
| `wallpaper-midground.png` | midground | Abandoned gas station + neon sign, transparent background |
| `wallpaper-foreground.png` | foreground | Fence, cactus, tumbleweed, transparent background — **sky area transparent** (the bands provide the sky) |

Layers render sky base → sky (7 bands) → mountains → midground → foreground (sky base at the very back). Each layer shows its art as soon as **its own** PNG exists — a missing layer just stays an empty slot, no placeholder frame.

## Desktop icons — 32×32 each, pixel art

`icon-about.png`, `icon-projects.png`, `icon-games.png`, `icon-art.png`, `icon-commissions.png`, `icon-streams.png`, `icon-reviews.png`, `icon-school.png`, `icon-achievements.png`, `icon-journal.png`, `icon-corner.png`, `icon-find-me.png`, `icon-music.png`, `icon-recycle.png`

## Frog assistant — 64×64

`frog.png` — idle frame. Talking / creepy frames come in a later phase (Phase 6).

## The Room (Phase 5) — sizes TBD until the room layout is drawn

The room the CRT sits in (salvaged wasteland hideout). File names below are suggestions — they lock in when Phase 5 is built.

| File | Purpose |
|---|---|
| `room-wall.png` | Hideout wall / background |
| `room-desk.png` | The desk |
| `room-lamp-on.png` / `room-lamp-off.png` | Desk lamp states (off = lights out, horror mode) |
| `room-radio.png` | Old radio (opens the Jukebox) |
| `room-polaroids.png` | Polaroid stack (opens the Travel Log) |
| `room-sticky-notes.png` | Sticky notes on the bezel (opens Weblinks) |
| `room-shelf.png` | Shelf with the 3D printed figure |
| `room-dirtbike.png` | Toy dirt bike |
| `room-window-sunrise.png` | Window sky — sunrise |
| `room-window-day.png` | Window sky — day |
| `room-window-sunset.png` | Window sky — sunset |
| `room-window-night.png` | Window sky — stars |
| `room-keys.png` | The key-hunt keys |

All room art starts as labeled placeholders. The room is hidden on phones.

## Not wired up yet

- CRT monitor frame (size TBD)
- Start button / taskbar art (size TBD)
- Achievement badges (32×32 each, Phase 2)

## Rules

- PNG format. `image-rendering: pixelated` is applied, so pixel art stays crisp.
- Strip EXIF/location data from photos before adding (Travel Log, Phase 2).
- Only Knoxler's own art — no logos, sprites, or assets from other games or companies.
