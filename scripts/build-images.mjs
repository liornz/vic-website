// Pre-resizes every image in public/images to WebP at the widths next/image asks for
// (image-sizes.json), so the site never uses Vercel's paid Image Optimization.
// Output: public/_img/images/<path>-<width>.webp (see src/lib/image-loader.ts).
// Results are cached in .next/cache (kept between Vercel builds); unchanged images are skipped.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const VERSION = 1; // bump to force a full rebuild (e.g. after changing encoder settings)
const QUALITY = 75;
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

const outName = (rel, w) => `${rel.replace(/\.[^./]+$/, '')}-${w}.webp`;

// PWA icons are served as is, never through next/image.
const files = walk(SRC).filter((f) => !path.relative(SRC, f).startsWith(`icons${path.sep}`));
const seen = new Map();
for (const f of files) {
  const key = outName(path.relative(SRC, f), 0);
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
  const hash = crypto.createHash('sha1').update(buf).update(`${VERSION}|${QUALITY}|${WIDTHS}`).digest('hex');
  next[rel] = hash;
  const outs = WIDTHS.map((w) => path.join(CACHE_FILES, outName(rel, w)));
  if (manifest[rel] === hash && outs.every((o) => fs.existsSync(o))) return;

  const meta = await sharp(buf).metadata();
  // EXIF orientation 5–8 swaps width and height once rotated.
  const srcWidth = (meta.orientation ?? 1) >= 5 ? meta.height : meta.width;
  const encoded = new Map(); // never upscale: widths past the original share one file
  for (const [i, w] of WIDTHS.entries()) {
    const target = Math.min(w, srcWidth);
    if (!encoded.has(target)) {
      encoded.set(
        target,
        await sharp(buf).rotate().resize({ width: target, withoutEnlargement: true }).webp({ quality: QUALITY }).toBuffer()
      );
    }
    fs.mkdirSync(path.dirname(outs[i]), { recursive: true });
    fs.writeFileSync(outs[i], encoded.get(target));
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
    const name = outName(rel, w);
    const dest = path.join(OUT, name);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(CACHE_FILES, name), dest);
  }
}
console.log(
  `build-images: ${files.length} images × ${WIDTHS.length} widths, ${built} (re)built, ${((Date.now() - started) / 1000).toFixed(1)}s`
);
