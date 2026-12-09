// Makes the silver earring from the gold earring photo:
//   public/jewellery/huggie-gold.webp  (the real photo, kept exactly as supplied)
//   -> public/jewellery/huggie-silver.webp
// Run: node scripts/jewellery/generate.mjs
// Each pixel keeps its light and shade (and its transparency); only the colour changes, from
// warm gold to a cool polished silver. Uses the Edge or Chrome installed on this PC in headless
// mode, so it needs no packages.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const DIR = fileURLToPath(new URL('../../public/jewellery/', import.meta.url))
const GOLD = join(DIR, 'huggie-gold.webp')
const SILVER = join(DIR, 'huggie-silver.webp')

const BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
]
const browser = process.env.BROWSER || BROWSERS.find((b) => existsSync(b))
if (!browser) throw new Error('No Edge or Chrome found. Set BROWSER=/path/to/browser.')

// Read the photo's size from its WebP header (VP8X: 24-bit width-1 and height-1).
const buf = readFileSync(GOLD)
if (buf.toString('ascii', 12, 16) !== 'VP8X') throw new Error('Expected an extended WebP')
const W = buf.readUIntLE(24, 3) + 1
const H = buf.readUIntLE(27, 3) + 1
const src = `data:image/webp;base64,${buf.toString('base64')}`

const page = `<!DOCTYPE html><html><head><style>html,body{margin:0;background:transparent;overflow:hidden}canvas{display:block}</style></head>
<body><canvas id="c" width="${W}" height="${H}"></canvas><script>
const img = new Image()
img.onload = () => {
  const c = document.getElementById('c').getContext('2d')
  c.drawImage(img, 0, 0)
  const data = c.getImageData(0, 0, ${W}, ${H})
  const d = data.data
  for (let o = 0; o < d.length; o += 4) {
    const lum = (0.3 * d[o] + 0.59 * d[o + 1] + 0.11 * d[o + 2]) / 255
    // A touch more contrast reads as chrome; then a faint cool tint.
    const v = Math.min(1, Math.max(0, (lum - 0.5) * 1.18 + 0.56)) * 255
    d[o] = Math.min(255, v * 0.97)
    d[o + 1] = Math.min(255, v * 0.99)
    d[o + 2] = Math.min(255, v * 1.04)
  }
  c.putImageData(data, 0, 0)
  document.title = 'done'
}
img.src = ${JSON.stringify(src)}
</script></body></html>`

const tmp = mkdtempSync(join(tmpdir(), 'huggie-'))
try {
  const html = join(tmp, 'silver.html')
  writeFileSync(html, page)
  execFileSync(
    browser,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      `--window-size=${W},${H}`,
      '--default-background-color=00000000',
      '--virtual-time-budget=10000',
      `--user-data-dir=${join(tmp, 'profile')}`,
      `--screenshot=${SILVER}`,
      pathToFileURL(html).href,
    ],
    { stdio: 'ignore', timeout: 60000 },
  )
  console.log(`wrote public/jewellery/huggie-silver.webp (${W}x${H})`)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
