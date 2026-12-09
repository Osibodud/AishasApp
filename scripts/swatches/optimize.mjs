// Turns the app's cropped photos into WebP: smaller files, same look.
// Run after crop-skin.ps1 / crop-colours.ps1:  node scripts/swatches/optimize.mjs
// Raise or lower the numbers below to trade size against quality.
import { readdir, unlink, stat } from 'node:fs/promises'
import { join, extname, basename } from 'node:path'
import sharp from 'sharp'

const jobs = [
  { dir: 'public/swatches/skin', ext: '.jpg', webp: { quality: 90, effort: 6 } },
  { dir: 'public/swatches/colours', ext: '.png', webp: { quality: 95, alphaQuality: 100, effort: 6 } },
  { dir: 'public/jewellery', ext: '.png', webp: { quality: 95, alphaQuality: 100, effort: 6 } },
  { dir: 'public', ext: '.jpg', only: ['aisha-face.jpg'], webp: { quality: 90, effort: 6 } },
]
let before = 0
let after = 0
for (const { dir, ext, webp, only } of jobs) {
  for (const f of await readdir(dir)) {
    if (extname(f) !== ext || (only && !only.includes(f))) continue
    const out = join(dir, basename(f, ext) + '.webp')
    before += (await stat(join(dir, f))).size
    const info = await sharp(join(dir, f)).webp(webp).toFile(out)
    after += info.size
    console.log(out, info.size)
    await unlink(join(dir, f))
  }
}
console.log(`total ${before} -> ${after} bytes`)
