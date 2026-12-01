# Sky bands

Drop the exported sky PNGs here with **exactly** these names:

`sky_base.png` (static backdrop — full 480×270 canvas, sits behind all 7 bands, never drifts) and `sky_band_01.png` … `sky_band_07.png`

Every band is a **full 480×270 canvas** — the band's strip drawn at its y-range, the rest transparent: **01: y 0–19**, **02: 20–41**, **03: 42–63**, **04: 64–85**, **05: 86–107**, **06: 108–129** (bands 02–06 = 2px dashed line on top + 20px solid), **07: 130–269** (dashes + solid + sky fill to the bottom of the frame).

Bands 01–06 drift (odd left, even right — slow, seamless, motion-safe); **band 07 is static**. Full details and the exact y-positions: [`../../README.md`](../../README.md).
