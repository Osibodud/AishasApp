// Generates realistic makeup swatch artwork as self-contained SVGs in public/swatches/.
// Run: node scripts/swatches/generate.mjs
// Each stroke is drawn flat, then an SVG filter adds the real-product look: a soft wobbling
// edge, a rounded creamy body that catches the light, fine drag lines, pigment build-up at
// the rims, and a tail that breaks into dry streaks as the product runs out.
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const OUT = fileURLToPath(new URL('../../public/swatches/', import.meta.url))
mkdirSync(OUT, { recursive: true })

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

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const toHex = (c) =>
  '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t))
const f = (n) => Math.round(n * 10) / 10

/** One stroke along +x: a blunt, slightly slanted start at x=0 and a tail that thins out at x=L. */
function strokePath(L, w, r, s) {
  const side = (dir) => {
    const out = []
    const n = 16
    let drift = 0
    for (let i = 0; i <= n; i++) {
      const t = i / n
      drift += (r() - 0.5) * w * s.wobble
      drift *= 0.7
      const half = (w / 2) * (1 - s.taper * t ** 1.8)
      out.push([14 + t * (L * 0.93 - 14), dir * half + drift])
    }
    return out
  }
  const top = side(-1)
  const bot = side(1).reverse()
  const last = top[top.length - 1]
  const tipY = (r() - 0.5) * w * 0.3
  let d = `M ${f(top[0][0])} ${f(top[0][1])}`
  for (let i = 1; i < top.length; i++) {
    const [x, y] = top[i]
    const [px, py] = top[i - 1]
    d += ` Q ${f(px)} ${f(py)} ${f((px + x) / 2)} ${f((py + y) / 2)}`
  }
  d += ` Q ${f(last[0] + w * 0.35)} ${f(last[1] * 0.7)} ${f(L)} ${f(tipY)}`
  d += ` Q ${f(bot[0][0] + w * 0.3)} ${f(bot[0][1] * 0.7)} ${f(bot[0][0])} ${f(bot[0][1])}`
  for (let i = 1; i < bot.length; i++) {
    const [x, y] = bot[i]
    const [px, py] = bot[i - 1]
    d += ` Q ${f(px)} ${f(py)} ${f((px + x) / 2)} ${f((py + y) / 2)}`
  }
  // The start: the angled bullet leaves a squarish edge, a little slanted.
  d += ` C ${f(-4)} ${f(w * 0.4)} ${f(-10)} ${f(-w * 0.15)} ${f(top[0][0])} ${f(top[0][1])} Z`
  return d
}

function filterDef(id, seed, s) {
  const sparkle = s.sparkle
    ? `
    <feTurbulence type="turbulence" baseFrequency="0.9" numOctaves="1" seed="${seed + 3}" result="glitRaw"/>
    <feColorMatrix in="glitRaw" type="matrix" values="0 0 0 0 1  0 0 0 0 0.97  0 0 0 0 0.92  ${s.sparkle} 0 0 0 ${-s.sparkle * 0.56}" result="glitter"/>`
    : ''
  return `
  <filter id="${id}" x="-12%" y="-45%" width="124%" height="190%" color-interpolation-filters="sRGB">
    <!-- Soft hand wobble on the edge, plus a fine ragged grain. -->
    <feTurbulence type="fractalNoise" baseFrequency="${s.edgeFreq}" numOctaves="4" seed="${seed}" result="edgeN"/>
    <feDisplacementMap in="SourceGraphic" in2="edgeN" scale="${s.edge}" xChannelSelector="R" yChannelSelector="G" result="shape"/>
    <!-- Drag lines run along the stroke. -->
    <feTurbulence type="fractalNoise" baseFrequency="${s.streakFreq}" numOctaves="4" seed="${seed + 7}" result="streakRaw"/>
    <feColorMatrix in="streakRaw" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="streak"/>
    <!-- Coverage: solid where there is plenty of product, breaking up into streaks at the dry tail. -->
    <feComposite in="shape" in2="streak" operator="arithmetic" k2="1" k3="${s.dry}" k4="${-s.dry * 0.55 - 0.3}" result="maskRaw"/>
    <feComponentTransfer in="maskRaw" result="mask"><feFuncA type="linear" slope="${s.maskSlope}"/></feComponentTransfer>
    <!-- How dry each spot is (more towards the tail), used to strengthen the drag lines there. -->
    <feColorMatrix in="shape" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.45" result="dryness"/>
    <feColorMatrix in="streakRaw" type="matrix" values="0 0 0 0 ${s.shade[0]}  0 0 0 0 ${s.shade[1]}  0 0 0 0 ${s.shade[2]}  ${-s.drag * 2.4} 0 0 0 ${s.drag * 1.3}" result="dragAll"/>
    <feComposite in="dragAll" in2="dryness" operator="arithmetic" k1="0.75" k2="0.35" result="drag"/>
    <!-- Pigment builds up along the rims. -->
    <feGaussianBlur in="mask" stdDeviation="${s.rimBlur}" result="maskBlur"/>
    <feComposite in="mask" in2="maskBlur" operator="arithmetic" k2="1" k3="-1" result="rimA"/>
    <feFlood flood-color="${s.rimColor}" flood-opacity="${s.rim}"/>
    <feComposite in2="rimA" operator="in" result="rim"/>
    <!-- Body: the product sits in a soft rounded layer that catches one broad highlight. -->
    <feGaussianBlur in="mask" stdDeviation="${s.domeBlur}" result="dome"/>
    <feComposite in="dome" in2="streak" operator="arithmetic" k2="1" k3="${s.ridge}" result="bump"/>
    <feSpecularLighting in="bump" surfaceScale="${s.surface}" specularConstant="${s.specK}" specularExponent="${s.specExp}" lighting-color="#fff6f4" result="specRaw">
      <feDistantLight azimuth="${s.azimuth}" elevation="${s.elevation}"/>
    </feSpecularLighting>
    <feComponentTransfer in="specRaw" result="specA"><feFuncA type="linear" slope="${s.sheen}"/></feComponentTransfer>
    <!-- No shine where the product has worn thin. -->
    <feColorMatrix in="shape" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 2.6 -1.4" result="thick"/>
    <feComposite in="specA" in2="thick" operator="in" result="spec"/>
    <feDiffuseLighting in="bump" surfaceScale="${s.surface}" diffuseConstant="1" lighting-color="#fff" result="diffRaw">
      <feDistantLight azimuth="${s.azimuth}" elevation="${s.elevation + 10}"/>
    </feDiffuseLighting>${sparkle}
    <feMerge result="paint">
      <feMergeNode in="shape"/>
      <feMergeNode in="drag"/>
      <feMergeNode in="rim"/>
    </feMerge>
    <feBlend in="paint" in2="diffRaw" mode="multiply" result="lit"/>
    <feComposite in="lit" in2="paint" operator="arithmetic" k2="${s.shadeMix}" k3="${1 - s.shadeMix}" result="shaded"/>
    <feMerge result="painted">
      <feMergeNode in="shaded"/>
      <feMergeNode in="spec"/>
      ${s.sparkle ? '<feMergeNode in="glitter"/>' : ''}
    </feMerge>
    <feComposite in="painted" in2="mask" operator="in" result="swatch"/>
    <!-- The product has a little thickness, so it lifts off the surface. -->
    <feGaussianBlur in="mask" stdDeviation="${s.shadowBlur}" result="sb"/>
    <feOffset in="sb" dx="${s.shadowDx}" dy="${s.shadowDy}" result="so"/>
    <feFlood flood-color="#3a1a22" flood-opacity="${s.shadow}"/>
    <feComposite in2="so" operator="in" result="shadow"/>
    <feMerge><feMergeNode in="shadow"/><feMergeNode in="swatch"/></feMerge>
  </filter>`
}

const BASE = {
  edgeFreq: 0.018, edge: 9, streakFreq: '0.004 0.22', dry: 0.9, maskSlope: 3.4,
  drag: 0.2, shade: [0.16, 0.03, 0.07], rimBlur: 4, rim: 0.28,
  domeBlur: 9, ridge: 0.12, surface: 6, specK: 0.9, specExp: 28, sheen: 0.55,
  azimuth: 250, elevation: 42, shadeMix: 0.35,
  shadow: 0.14, shadowBlur: 2.5, shadowDx: 0, shadowDy: 2,
  wobble: 0.06, taper: 0.22, fade: [1, 1, 0.82, 0.42],
}
const STYLES = {
  cream: { ...BASE },
  matte: {
    ...BASE, edge: 5, edgeFreq: 0.022, streakFreq: '0.005 0.26', dry: 0.55, maskSlope: 5,
    drag: 0.12, rim: 0.42, rimBlur: 2.5, domeBlur: 6, ridge: 0.04, surface: 2, specK: 0.35,
    specExp: 10, sheen: 0.1, shadeMix: 0.18, shadow: 0.05, shadowBlur: 1.2, shadowDy: 1,
    fade: [1, 1, 0.9, 0.6],
  },
  shimmer: {
    ...BASE, specK: 1.15, specExp: 18, sheen: 0.75, ridge: 0.2, sparkle: 9, drag: 0.16,
  },
  foundation: {
    ...BASE, edge: 14, edgeFreq: 0.014, streakFreq: '0.0035 0.12', dry: 1, maskSlope: 3,
    drag: 0.14, shade: [0.1, 0.05, 0.02], rim: 0.2, rimBlur: 6, domeBlur: 11, ridge: 0.1,
    surface: 5, specK: 0.7, specExp: 22, sheen: 0.38, wobble: 0.1, taper: 0.12,
    fade: [1, 1, 0.78, 0.36],
  },
}

function swatchSet({ name, colors, style, seed, W = 1200, H = 600, L = 410, w = 116, angle = -58, step = 150 }) {
  const s = STYLES[style]
  const r = rng(seed)
  let defs = ''
  let body = ''
  // Strokes lean right, so start them left of centre to keep the set centred.
  const x0 = (W - step * (colors.length - 1)) / 2 - (L * Math.cos((angle * Math.PI) / 180)) / 2
  colors.forEach((c, i) => {
    const id = `${name}-${i}`
    const dark = mix(c, '#2a0a12', 0.1)
    const light = mix(c, '#ffffff', 0.05)
    defs += `
  <linearGradient id="g-${id}" x1="0" x2="${L}" y1="0" y2="0" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${dark}" stop-opacity="${s.fade[0]}"/>
    <stop offset="0.55" stop-color="${c}" stop-opacity="${s.fade[1]}"/>
    <stop offset="0.82" stop-color="${light}" stop-opacity="${s.fade[2]}"/>
    <stop offset="1" stop-color="${light}" stop-opacity="${s.fade[3]}"/>
  </linearGradient>`
    defs += filterDef(`f-${id}`, Math.floor(r() * 900) + 1, { ...s, rimColor: mix(c, '#1a0408', 0.4) })
    const cx = x0 + i * step + (r() - 0.5) * 12
    const cy = H / 2 + (L * Math.sin((-angle * Math.PI) / 180)) / 2 + (r() - 0.5) * 18
    const a = angle + (r() - 0.5) * 5
    const len = L * (0.93 + r() * 0.12)
    body += `
  <g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(a)})">
    <path d="${strokePath(len, w * (0.93 + r() * 0.12), r, s)}" fill="url(#g-${id})" filter="url(#f-${id})"/>
  </g>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
<defs>${defs}
</defs>${body}
</svg>
`
}

const SETS = [
  { name: 'cream-rose', colors: ['#8a2b42', '#a03a54', '#b54f66', '#c4667a', '#d1808f', '#e0a0a9'], style: 'cream', seed: 11 },
  { name: 'matte-liquid-rose', colors: ['#7a2236', '#93304a', '#ad4560', '#c25d74', '#d27a8b', '#e29ba5'], style: 'matte', seed: 23 },
  { name: 'shimmer-rose', colors: ['#8e3448', '#a8495d', '#bd6273', '#cc7a88', '#d995a0', '#e6b2b8'], style: 'shimmer', seed: 37 },
  { name: 'foundation-deep', colors: ['#3b2219', '#4e2d20', '#62392a', '#774734', '#8d5a42', '#a46f53'], style: 'foundation', seed: 53 },
]

for (const set of SETS) {
  writeFileSync(`${OUT}swatch-${set.name}.svg`, swatchSet(set))
  console.log('wrote', `public/swatches/swatch-${set.name}.svg`)
}
