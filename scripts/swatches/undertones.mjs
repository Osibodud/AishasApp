// Undertone swatch strips (warm, cool, neutral, olive) in several finishes, as SVGs in
// public/swatches/undertones/. Run: node scripts/swatches/undertones.mjs
// The colours are sampled from the guide's own strip; every finish keeps that exact colour
// as its base and only adds light, shadow and texture on top.
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const OUT = fileURLToPath(new URL('../../public/swatches/undertones/', import.meta.url))
mkdirSync(OUT, { recursive: true })

export const STRIPS = {
  warm: ['#673821', '#a76d47', '#d39161', '#c56941', '#844f46'],
  cool: ['#ac656f', '#a65969', '#733841', '#90788e', '#917077'],
  neutral: ['#593829', '#895741', '#9b7466', '#9d6f67', '#844829'],
  olive: ['#5e3a29', '#805c3e', '#806245', '#907559', '#7b6c57'],
}

function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const f = (n) => Math.round(n * 10) / 10

const SIZE = 120
const GAP = 22
const PAD = 26
const W = PAD * 2 + SIZE * 5 + GAP * 4
const H = PAD * 2 + SIZE

/** A wobbly closed blob around (cx, cy), for cream smears. */
function blob(cx, cy, rx, ry, r, wob = 0.12, n = 12) {
  const pts = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const k = 1 + (r() - 0.5) * wob * 2
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k])
  }
  let d = ''
  for (let i = 0; i < n; i++) {
    const p = pts[i]
    const q = pts[(i + 1) % n]
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
    d += i === 0 ? `M ${f(m[0])} ${f(m[1])}` : ''
    const nq = pts[(i + 2) % n]
    d += ` Q ${f(q[0])} ${f(q[1])} ${f((q[0] + nq[0]) / 2)} ${f((q[1] + nq[1]) / 2)}`
  }
  return d + ' Z'
}

const shared = `
  <filter id="soft-shadow" x="-30%" y="-30%" width="160%" height="170%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="4"/>
    <feOffset dy="4" result="o"/>
    <feFlood flood-color="#3a2018" flood-opacity="0.22"/>
    <feComposite in2="o" operator="in"/>
    <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <!-- Fine powder grain: light and dark specks that average out to the base colour. -->
  <filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.2 0 0 0 -0.7" result="light"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.2 0 0 0 0.5" result="dark"/>
    <feMerge result="specks"><feMergeNode in="light"/><feMergeNode in="dark"/></feMerge>
    <feComposite in="specks" in2="SourceAlpha" operator="in" result="g"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge>
  </filter>
  <radialGradient id="dome-light" cx="0.36" cy="0.3" r="0.7">
    <stop offset="0" stop-color="#fff" stop-opacity="0.42"/>
    <stop offset="0.45" stop-color="#fff" stop-opacity="0.06"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="dome-shade" cx="0.42" cy="0.38" r="0.62">
    <stop offset="0.6" stop-color="#1a0a06" stop-opacity="0"/>
    <stop offset="1" stop-color="#1a0a06" stop-opacity="0.3"/>
  </radialGradient>
  <radialGradient id="pan-depth" cx="0.5" cy="0.62" r="0.55">
    <stop offset="0.82" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.28"/>
  </radialGradient>
  <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f4f1ee"/>
    <stop offset="0.35" stop-color="#bdb7b2"/>
    <stop offset="0.55" stop-color="#e9e5e1"/>
    <stop offset="1" stop-color="#8f8984"/>
  </linearGradient>
  <linearGradient id="chip-light" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0.16"/>
    <stop offset="0.5" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.1"/>
  </linearGradient>
  <filter id="cream" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="9" result="e"/>
    <feDisplacementMap in="SourceGraphic" in2="e" scale="7" xChannelSelector="R" yChannelSelector="G" result="shape"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.012 0.2" numOctaves="3" seed="12" result="s"/>
    <feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="sa"/>
    <feGaussianBlur in="shape" stdDeviation="6" result="dome"/>
    <feComposite in="dome" in2="sa" operator="arithmetic" k2="1" k3="0.18" result="bump"/>
    <feSpecularLighting in="bump" surfaceScale="5" specularConstant="0.8" specularExponent="26" lighting-color="#fff" result="sp">
      <feDistantLight azimuth="235" elevation="45"/>
    </feSpecularLighting>
    <feComponentTransfer in="sp" result="spec"><feFuncA type="linear" slope="0.45"/></feComponentTransfer>
    <feColorMatrix in="s" type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.04  0 0 0 0 0.02  -0.5 0 0 0 0.28" result="drag"/>
    <feGaussianBlur in="shape" stdDeviation="3" result="sb"/>
    <feComposite in="shape" in2="sb" operator="arithmetic" k2="1" k3="-1" result="rimA"/>
    <feFlood flood-color="#1a0806" flood-opacity="0.35"/>
    <feComposite in2="rimA" operator="in" result="rim"/>
    <feMerge result="paint"><feMergeNode in="shape"/><feMergeNode in="drag"/><feMergeNode in="rim"/><feMergeNode in="spec"/></feMerge>
    <feComposite in="paint" in2="shape" operator="in" result="swatch"/>
    <feGaussianBlur in="shape" stdDeviation="2.5"/>
    <feOffset dy="2" result="so"/>
    <feFlood flood-color="#3a1a10" flood-opacity="0.16"/>
    <feComposite in2="so" operator="in" result="shadow"/>
    <feMerge><feMergeNode in="shadow"/><feMergeNode in="swatch"/></feMerge>
  </filter>
  <filter id="feather" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" seed="21" result="e"/>
    <feDisplacementMap in="SourceGraphic" in2="e" scale="10" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="d" stdDeviation="3.2" result="soft"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.4 0 0 0 -1.35" result="light"/>
    <feComposite in="light" in2="soft" operator="in" result="g"/>
    <feMerge><feMergeNode in="soft"/><feMergeNode in="g"/></feMerge>
  </filter>`

/** Each finish draws one swatch of colour c in the box at (x, y). */
const FINISHES = {
  flat: {
    label: 'Flat',
    note: 'Clean flat circles, exactly like the guide strip.',
    draw: (c, x, y) => `<circle cx="${x + SIZE / 2}" cy="${y + SIZE / 2}" r="${SIZE / 2 - 4}" fill="${c}"/>`,
  },
  domed: {
    label: 'Domed gloss',
    note: 'Rounded and glossy, like a bead of cream or a lip balm pot.',
    draw: (c, x, y) => {
      const cx = x + SIZE / 2
      const cy = y + SIZE / 2
      const r = SIZE / 2 - 6
      return `<g filter="url(#soft-shadow)"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#dome-shade)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#dome-light)"/>
    <ellipse cx="${f(cx - r * 0.34)}" cy="${f(cy - r * 0.44)}" rx="${f(r * 0.26)}" ry="${f(r * 0.12)}" transform="rotate(-28 ${f(cx - r * 0.34)} ${f(cy - r * 0.44)})" fill="#fff" opacity="0.55"/></g>`
    },
  },
  powder: {
    label: 'Pressed powder pan',
    note: 'Powder pressed into a metal pan, with a fine grain.',
    draw: (c, x, y) => {
      const cx = x + SIZE / 2
      const cy = y + SIZE / 2
      return `<g filter="url(#soft-shadow)"><circle cx="${cx}" cy="${cy}" r="${SIZE / 2 - 3}" fill="url(#metal)"/>
    <circle cx="${cx}" cy="${cy}" r="${SIZE / 2 - 9}" fill="#6d6762" opacity="0.5"/></g>
    <circle cx="${cx}" cy="${cy}" r="${SIZE / 2 - 10}" fill="${c}" filter="url(#grain)"/>
    <circle cx="${cx}" cy="${cy}" r="${SIZE / 2 - 10}" fill="url(#pan-depth)"/>`
    },
  },
  cream: {
    label: 'Cream smear',
    note: 'A finger-swiped cream swatch with a soft sheen and drag lines.',
    draw: (c, x, y, r) => {
      const cx = x + SIZE / 2
      const cy = y + SIZE / 2
      return `<g transform="rotate(${f(-18 + (r() - 0.5) * 10)} ${cx} ${cy})"><path d="${blob(cx, cy, SIZE * 0.46, SIZE * 0.34, r, 0.1)}" fill="${c}" filter="url(#cream)"/></g>`
    },
  },
  chip: {
    label: 'Rounded chips',
    note: 'Soft squares like paint chips, matte with a faint grain.',
    draw: (c, x, y) => `<g filter="url(#soft-shadow)"><rect x="${x + 4}" y="${y + 4}" width="${SIZE - 8}" height="${SIZE - 8}" rx="28" fill="${c}" filter="url(#grain)"/>
    <rect x="${x + 4}" y="${y + 4}" width="${SIZE - 8}" height="${SIZE - 8}" rx="28" fill="url(#chip-light)"/></g>`,
  },
  swipe: {
    label: 'Powder swipe',
    note: 'A soft fingertip swipe of loose powder with feathered edges.',
    draw: (c, x, y, r) => {
      const cx = x + SIZE / 2
      const cy = y + SIZE / 2
      return `<g transform="rotate(${f(-30 + (r() - 0.5) * 12)} ${cx} ${cy})"><path d="${blob(cx, cy, SIZE * 0.44, SIZE * 0.27, r, 0.16, 14)}" fill="${c}" filter="url(#feather)"/></g>`
    },
  },
}

function strip(name, finish, colors) {
  const r = rng(name.length * 97 + finish.length * 13)
  const items = colors.map((c, i) => FINISHES[finish].draw(c, PAD + i * (SIZE + GAP), PAD, r)).join('\n  ')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
<defs>${shared}
</defs>
  ${items}
</svg>
`
}

for (const finish of Object.keys(FINISHES)) {
  for (const [name, colors] of Object.entries(STRIPS)) {
    writeFileSync(`${OUT}${finish}-${name}.svg`, strip(name, finish, colors))
  }
}
writeFileSync(
  `${OUT}finishes.json`,
  JSON.stringify(Object.entries(FINISHES).map(([k, v]) => ({ id: k, label: v.label, note: v.note })), null, 2),
)
console.log(`wrote ${Object.keys(FINISHES).length * 4} strips to public/swatches/undertones/`)
