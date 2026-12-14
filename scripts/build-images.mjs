// Pre-resizes every image in public/images (and public/videos posters) to AVIF + WebP at the widths next/image asks for
// (image-sizes.json), so the site never uses Vercel's paid Image Optimization.
// Output: public/_img/images/<path>-<width>.{avif,webp} (see src/lib/image-loader.ts and
// src/components/ui/picture.tsx: browsers pick AVIF, WebP is the fallback).
// Results are cached in .next/cache (kept between Vercel builds); unchanged images are skipped.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const VERSION = 2; // bump to force a full rebuild (e.g. after changing encoder settings)
// AVIF q50 ≈ WebP q75 visually, ~30% smaller (checked on plaster/ink/installation photos).
// effort 2: ~8× faster than the default 4 at the same size/look; Vercel Hobby builds on 2 cores.
const FORMATS = [
  { ext: 'webp', encode: (s) => s.webp({ quality: 75 }) },
  { ext: 'avif', encode: (s) => s.avif({ quality: 50, effort: 2 }) },
];
const SETTINGS = 'webp75|avif50e2';
const SRC = path.join('public', 'images');
const OUT = path.join('public', '_img', 'images');
const CACHE = path.join('.next', 'cache', 'vic-img');
const CACHE_FILES = path.join(CACHE, 'files');
const MANIFEST = path.join(CACHE, 'manifest.json');
const IMAGE_RE = /\.(jpe?g|png|webp|jfif)$/i;

const { deviceSizes, imageSizes } = JSON.parse(fs.readFileSync('image-sizes.json', 'utf8'));
const WIDTHS = [...new Set([...imageSizes, ...deviceSizes])].sort((a, b) => a - b);

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : IMAGE_RE.test(e.name) ? [p] : [];
  });

const outName = (rel, w, ext) => `${rel.replace(/\.[^./]+$/, '')}-${w}.${ext}`;

// PWA icons are served as is, never through next/image. Video posters (public/videos) are paths
// relative to SRC too ("../videos/…"), so they land in public/_img/videos and the cache keys of
// existing images stay the same.
const files = [
  ...walk(SRC).filter((f) => !path.relative(SRC, f).startsWith(`icons${path.sep}`)),
  ...walk(path.join('public', 'videos')),
];
const seen = new Map();
for (const f of files) {
  const key = outName(path.relative(SRC, f), 0, '');
  if (seen.has(key)) throw new Error(`build-images: ${seen.get(key)} and ${f} would share output names`);
  seen.set(key, f);
}

const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
const next = {};
let built = 0;
const started = Date.now();
sharp.concurrency(1); // parallelism comes from the worker pool below

async function processFile(file) {
  const rel = path.relative(SRC, file);
  const buf = fs.readFileSync(file);
  const hash = crypto.createHash('sha1').update(buf).update(`${VERSION}|${SETTINGS}|${WIDTHS}`).digest('hex');
  next[rel] = hash;
  const outs = (ext) => WIDTHS.map((w) => path.join(CACHE_FILES, outName(rel, w, ext)));
  if (manifest[rel] === hash && FORMATS.every(({ ext }) => outs(ext).every((o) => fs.existsSync(o)))) return;

  const meta = await sharp(buf).metadata();
  // EXIF orientation 5–8 swaps width and height once rotated.
  const srcWidth = (meta.orientation ?? 1) >= 5 ? meta.height : meta.width;
  for (const { ext, encode } of FORMATS) {
    const paths = outs(ext);
    const encoded = new Map(); // never upscale: widths past the original share one file
    for (const [i, w] of WIDTHS.entries()) {
      const target = Math.min(w, srcWidth);
      if (!encoded.has(target)) {
        encoded.set(target, await encode(sharp(buf).rotate().resize({ width: target, withoutEnlargement: true })).toBuffer());
      }
      fs.mkdirSync(path.dirname(paths[i]), { recursive: true });
      fs.writeFileSync(paths[i], encoded.get(target));
    }
  }
  built++;
}

const queue = [...files];
const workers = Array.from({ length: Math.max(2, Math.min(8, os.availableParallelism())) }, async () => {
  while (queue.length) {
    const file = queue.shift();
    try {
      await processFile(file);
    } catch (err) {
      throw new Error(`build-images: failed on ${file}: ${err.message}`);
    }
  }
});
await Promise.all(workers);

fs.mkdirSync(CACHE, { recursive: true });
fs.writeFileSync(MANIFEST, JSON.stringify(next));
fs.rmSync(path.join('public', '_img'), { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const [rel] of Object.entries(next)) {
  for (const w of WIDTHS) {
    for (const { ext } of FORMATS) {
      const name = outName(rel, w, ext);
      const dest = path.join(OUT, name);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(path.join(CACHE_FILES, name), dest);
    }
  }
}
console.log(
  `build-images: ${files.length} images × ${WIDTHS.length} widths × ${FORMATS.length} formats, ${built} (re)built, ${((Date.now() - started) / 1000).toFixed(1)}s`
);
