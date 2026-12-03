#!/usr/bin/env node
/**
 * process_art.mjs — prepare art in art-inbox/ for the My Pictures gallery.
 *
 * One command, no inputs (run it from the project root):
 *
 *     node scripts/process_art.mjs        (or:  npm run process-art)
 *
 * For every image in art-inbox/commissions, art-inbox/fan-art and
 * art-inbox/originals it:
 *
 *   1. Bakes in EXIF rotation (the output is oriented the right way, and the
 *      EXIF — with all the location/camera data — is gone).
 *   2. Resizes so the longest side is 1500px. Smaller images are NOT upscaled.
 *   3. Adds a tiled, semi-transparent "@knoxler" watermark across the whole
 *      image (no clean corner to crop out).
 *   4. Strips ALL metadata: EXIF, GPS/location, camera/device info, software,
 *      timestamps, XMP, IPTC. The output is color-managed to sRGB, the web
 *      standard, so it displays correctly in every browser.
 *   5. Saves the result into pictures/<gallery>/ (PNG stays PNG, JPEG stays
 *      JPEG, WebP stays WebP).
 *   6. Adds the image to data/gallery.json (deduped) so the site shows it.
 *   7. MOVES the original into art-inbox/posted/ as <gallery>__<filename>.
 *      Originals are never deleted or edited, and moving them out of the inbox
 *      is what makes a second run a no-op (nothing gets processed twice).
 *
 * art-inbox/ is in .gitignore — only the processed pictures/ files and the
 * gallery.json update get committed and pushed.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const INBOX = path.join(ROOT, 'art-inbox');
const POSTED = path.join(INBOX, 'posted');
const PICTURES = path.join(ROOT, 'pictures');
const GALLERY_FILE = path.join(ROOT, 'data', 'gallery.json');

export const GALLERIES = ['commissions', 'fan-art', 'originals'];
export const MAX_SIDE = 1500;
const INPUT_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const WATERMARK_TEXT = '@knoxler';

export function prettyTitle(filename) {
  const stem = path.basename(filename, path.extname(filename));
  const pretty = stem.split(/[-_]+/).map((s) => s.trim()).filter(Boolean).join(' ');
  if (!pretty) return stem;
  return pretty.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

/** A tiled, rotated "@knoxler" watermark sized exactly to the output image. */
export function watermarkSvg(w, h) {
  const size = Math.max(16, Math.round(Math.min(w, h) / 14));
  const stepX = Math.max(Math.round(size * 3.2), Math.round(w / 3));
  const stepY = Math.max(Math.round(size * 5), Math.round(h / 5));
  const stroke = Math.max(1, Math.round(size / 14));
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' +
    '<defs><pattern id="wm" width="' + stepX + '" height="' + stepY + '" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">' +
    '<text x="4" y="' + size + '" font-family="Arial, Helvetica, sans-serif" font-size="' + size + '" font-weight="bold" ' +
    'fill="rgba(255,255,255,0.45)" stroke="rgba(15,12,30,0.55)" stroke-width="' + stroke + '" paint-order="stroke">' +
    WATERMARK_TEXT + '</text></pattern></defs>' +
    '<rect width="' + w + '" height="' + h + '" fill="url(#wm)"/></svg>'
  );
}

/** Pick the output encoder for the file extension (format is preserved). */
function encode(s, ext) {
  if (ext === '.png') return s.png({ compressionLevel: 9 });
  if (ext === '.webp') return s.webp({ quality: 90 });
  return s.jpeg({ quality: 90, progressive: true }); // .jpg / .jpeg
}

async function processOne(src, outDir) {
  const ext = path.extname(src).toLowerCase();

  // Stage 1: bake EXIF rotation, cap the longest side (never upscale), and do a
  // clean re-encode — a fresh sharp encode carries no EXIF/XMP/IPTC, so all the
  // location/camera metadata is dropped here.
  const base = await sharp(src)
    .rotate()
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
    .toBuffer();

  // Stage 2: composite the tiled watermark (sized to the exact output) and
  // re-encode to the target format. We deliberately do NOT call withMetadata():
  // sharp's default encode is already clean (no EXIF/XMP/IPTC) and outputs
  // web-ready sRGB, whereas a withMetadata() call makes this sharp build emit a
  // stray default EXIF block.
  const { width: w, height: h } = await sharp(base).metadata();
  const wm = await sharp(Buffer.from(watermarkSvg(w, h))).png().toBuffer();
  const outBuf = await encode(
    sharp(base).composite([{ input: wm, top: 0, left: 0 }]),
    ext
  ).toBuffer();

  fs.mkdirSync(outDir, { recursive: true });
  const outName = path.basename(src, path.extname(src)) + ext;
  const outPath = path.join(outDir, outName);
  fs.writeFileSync(outPath, outBuf);
  return { outName, outPath };
}

/** Add an image to the right folder in gallery.json (deduped by src). */
export function addToGallery(galleryId, filename, galleryFile = GALLERY_FILE) {
  let data;
  try {
    data = JSON.parse(fs.readFileSync(galleryFile, 'utf8'));
  } catch {
    data = { folders: [] };
  }
  if (!Array.isArray(data.folders)) data.folders = [];
  let entry = data.folders.find((f) => f && f.id === galleryId);
  if (!entry) {
    entry = {
      id: galleryId,
      name: galleryId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      path: 'pictures/' + galleryId + '/',
      images: [],
    };
    data.folders.push(entry);
  }
  if (!Array.isArray(entry.images)) entry.images = [];
  if (!entry.images.some((i) => i && i.src === filename)) {
    entry.images.push({ src: filename, title: prettyTitle(filename), note: '' });
  }
  fs.writeFileSync(galleryFile, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

/** Move the original out of the inbox into posted/ (tagged with its gallery). */
export function moveToPosted(src, galleryId, postedDir = POSTED) {
  fs.mkdirSync(postedDir, { recursive: true });
  const name = path.basename(src);
  let dest = path.join(postedDir, galleryId + '__' + name);
  let n = 1;
  while (fs.existsSync(dest)) dest = path.join(postedDir, galleryId + '__' + n + '_' + name);
  fs.renameSync(src, dest);
  return dest;
}

/** Process the whole inbox. Returns a small summary. */
export async function processInbox() {
  if (!fs.existsSync(INBOX)) {
    throw new Error('art-inbox/ not found — run this inside the knoxler.net project.');
  }
  const total = { processed: 0, skipped: 0, perGallery: {} };
  for (const gallery of GALLERIES) {
    total.perGallery[gallery] = 0;
    const srcDir = path.join(INBOX, gallery);
    const outDir = path.join(PICTURES, gallery);
    let names = [];
    if (fs.existsSync(srcDir) && fs.statSync(srcDir).isDirectory()) {
      names = fs.readdirSync(srcDir).filter((n) => INPUT_EXTS.has(path.extname(n).toLowerCase()));
    }
    names.sort();
    for (const name of names) {
      const src = path.join(srcDir, name);
      try {
        if (!fs.existsSync(src) || !fs.statSync(src).isFile()) continue;
        const { outName } = await processOne(src, outDir);
        addToGallery(gallery, outName);
        moveToPosted(src, gallery);
        total.processed++;
        total.perGallery[gallery]++;
        process.stdout.write('  + ' + gallery + '/' + name + '  ->  pictures/' + gallery + '/' + outName + '\n');
      } catch (err) {
        total.skipped++;
        process.stdout.write('  ! ' + gallery + '/' + name + ' skipped (' + err.message + ')\n');
      }
    }
  }
  return total;
}

// Run as a CLI when invoked directly (not when imported by the test harness).
const invokedDirectly =
  typeof process.argv[1] === 'string' &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (invokedDirectly) {
  processInbox()
    .then((t) => {
      process.stdout.write('\n');
      if (t.processed === 0) {
        process.stdout.write('Nothing to process — the inbox was empty.\n');
        process.stdout.write('Drop images in art-inbox/<gallery>/ and run this script again.\n');
      } else {
        process.stdout.write('Done: processed ' + t.processed + ' image(s), ' + t.skipped + ' skipped.\n');
        for (const g of GALLERIES) process.stdout.write('  ' + g + ': ' + t.perGallery[g] + '\n');
        process.stdout.write('\nFinished images -> pictures/ (listed in data/gallery.json)\n');
        process.stdout.write('Originals       -> art-inbox/posted/ (kept safe, never uploaded)\n');
      }
    })
    .catch((err) => {
      process.stderr.write('ERROR: ' + err.message + '\n');
      process.exitCode = 1;
    });
}
