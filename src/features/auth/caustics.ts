/**
 * Swimming-pool caustics, rendered with WebGL.
 *
 * How it works: the water surface is a height field made of many small waves. Like real
 * ripples on a breezy day they mostly travel one way (down and to the right), but each has
 * its own size, angle and speed, with bigger ripples moving faster, so the light network
 * flows across the floor while it keeps stretching, splitting and merging, and never
 * visibly repeats. The sizes and speeds were measured from real footage of pool caustics. Sunlight passing through the surface is bent
 * by the surface slope. We take a fine grid of light rays, move each ray to where the
 * refraction sends it on the pool floor, and draw the grid there with additive blending.
 * Where the surface curvature squeezes rays together the light is brighter; where it spreads
 * them apart it is dimmer. The brightness of each ray is 1 / |det J|, where J is the Jacobian
 * of that mapping. That focusing forms the bright, connected light network seen on a pool
 * floor, and it is recalculated every frame from the moving waves.
 *
 * A second pass tints that light field onto the pink: deeper dusty pink where light is thin,
 * warm ivory where it gathers, with a soft glow.
 */

export interface CausticsColours {
  base: [number, number, number]
  light: [number, number, number]
  glow: [number, number, number]
  shade: [number, number, number]
  strength: number
}

interface Wave {
  angle: number // direction of travel, radians
  wavelength: number // CSS px
  period: number // seconds
  focus: number // how strongly this wave bends light (curvature x depth)
  phase: number
}

const WAVES: Wave[] = [
  // Long swell: slowly bends the whole network as it travels.
  { angle: 0.879, wavelength: 438.8, period: 1.019, focus: 0.1189, phase: 4.208 },
  { angle: 0.706, wavelength: 323.6, period: 0.988, focus: 0.1065, phase: 0.995 },
  { angle: 0.247, wavelength: 342.8, period: 0.853, focus: 0.1035, phase: 2.795 },
  // Main ripples: mostly travelling one way, with a spread of sizes and angles, so the
  // light cells drift across the floor while they stretch, squeeze and merge.
  { angle: 1.744, wavelength: 45.1, period: 0.548, focus: 0.2846, phase: 2.001 },
  { angle: 1.7, wavelength: 51.0, period: 0.496, focus: 0.1813, phase: 2.043 },
  { angle: 6.265, wavelength: 39.0, period: 0.281, focus: 0.3337, phase: 1.143 },
  { angle: 1.222, wavelength: 89.7, period: 0.478, focus: 0.3607, phase: 2.223 },
  { angle: 5.475, wavelength: 98.7, period: 0.729, focus: 0.3524, phase: 4.493 },
  { angle: 5.894, wavelength: 55.8, period: 0.436, focus: 0.3705, phase: 2.224 },
  { angle: 0.53, wavelength: 88.6, period: 0.564, focus: 0.3087, phase: 5.782 },
  { angle: 0.044, wavelength: 74.4, period: 0.45, focus: 0.2146, phase: 5.705 },
  { angle: 0.81, wavelength: 45.1, period: 0.443, focus: 0.4, phase: 4.437 },
  { angle: 5.59, wavelength: 58.5, period: 0.504, focus: 0.2244, phase: 3.216 },
  { angle: 0.588, wavelength: 93.8, period: 0.76, focus: 0.3679, phase: 4.561 },
  { angle: 1.345, wavelength: 91.1, period: 0.511, focus: 0.2397, phase: 1.424 },
  { angle: 2.292, wavelength: 87.9, period: 0.541, focus: 0.3758, phase: 1.538 },
  { angle: 1.517, wavelength: 42.3, period: 0.529, focus: 0.2606, phase: 1.08 },
  // Small ripples: the quick flicker along the light lines.
  { angle: 6.104, wavelength: 22.1, period: 0.216, focus: 0.1137, phase: 4.583 },
  { angle: 0.665, wavelength: 16.9, period: 0.297, focus: 0.2114, phase: 2.423 },
  { angle: 3.13, wavelength: 17.1, period: 0.306, focus: 0.1153, phase: 2.163 },
  { angle: 0.72, wavelength: 21.6, period: 0.378, focus: 0.1758, phase: 4.813 },
  { angle: 0.114, wavelength: 22.7, period: 0.241, focus: 0.2365, phase: 4.432 },
  { angle: 1.043, wavelength: 20.3, period: 0.346, focus: 0.1757, phase: 5.496 },
]

// Playback speed. 1 matches the reference footage; lower is calmer.
const SPEED = 0.45

const GRID_PX = 3 // spacing of the light-ray grid in CSS px (fine enough for thin lines)
const MARGIN_PX = 60 // rays start beyond the edges so the screen edges stay lit

// The wave sizes below are for a phone-sized screen (about 390 x 844); larger screens scale up.
const REFERENCE_PX = 574

const MAX_VERTICES = 65000 // 16-bit indices

function waveGlsl(): string {
  return WAVES.map((w, i) => {
    const k = (2 * Math.PI) / w.wavelength
    const dx = Math.cos(w.angle)
    const dy = Math.sin(w.angle)
    const f = (n: number) => n.toFixed(6)
    return `  wave(p, vec2(${f(dx)}, ${f(dy)}), ${f(k)}, ${f(w.focus)}, uPhase[${i}], offset, hxx, hyy, hxy);`
  }).join('\n')
}

const LIGHT_VERTEX = `
precision highp float;
#define WAVE_COUNT ${WAVES.length}
attribute vec2 aPos;    // ray start, CSS px
uniform vec2 uSize;     // CSS px
uniform float uPhase[WAVE_COUNT]; // each wave's phase now, worked out in JS
uniform float uZoom;   // grows the pattern on larger screens
varying float vLight;

// One surface wave: adds its slope (where it sends the light) and curvature (how it focuses it).
void wave(vec2 p, vec2 dir, float k, float focus, float phase,
          inout vec2 offset, inout float hxx, inout float hyy, inout float hxy) {
  float theta = k * dot(dir, p) + phase;
  offset += dir * (focus / k) * cos(theta);
  float c = focus * sin(theta);
  hxx -= c * dir.x * dir.x;
  hyy -= c * dir.y * dir.y;
  hxy -= c * dir.x * dir.y;
}

void main() {
  vec2 p = aPos / uZoom;
  vec2 offset = vec2(0.0);
  float hxx = 0.0;
  float hyy = 0.0;
  float hxy = 0.0;
${waveGlsl()}
  float det = (1.0 + hxx) * (1.0 + hyy) - hxy * hxy;
  vLight = min(1.0 / max(abs(det), 0.001), 12.0);
  vec2 floorPos = aPos + offset * uZoom;
  vec2 clip = floorPos / uSize * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}
`

const LIGHT_FRAGMENT = `
precision mediump float;
varying float vLight;
uniform float uScale;
void main() {
  gl_FragColor = vec4(vec3(vLight * uScale), 1.0);
}
`

const QUAD_VERTEX = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

const COMPOSE_FRAGMENT = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uLight;
uniform vec2 uTexel;
uniform float uUnscale;
uniform vec3 uBase;
uniform vec3 uHighlight;
uniform vec3 uGlow;
uniform vec3 uShade;
uniform float uStrength;

float lightAt(vec2 uv) { return texture2D(uLight, uv).r * uUnscale; }

void main() {
  // A touch of blur keeps every line soft-edged.
  vec2 s = uTexel * 1.1;
  float core = 0.4 * lightAt(vUv) + 0.15 * (lightAt(vUv + vec2(s.x, 0.0)) + lightAt(vUv - vec2(s.x, 0.0))
             + lightAt(vUv + vec2(0.0, s.y)) + lightAt(vUv - vec2(0.0, s.y)));
  // A wider, softer sample for the faint glow around the lines.
  vec2 o = uTexel * 3.0;
  float halo = 0.25 * (lightAt(vUv + vec2(o.x, o.y)) + lightAt(vUv + vec2(-o.x, o.y))
                     + lightAt(vUv + vec2(o.x, -o.y)) + lightAt(vUv + vec2(-o.x, -o.y)));
  // 1.0 means the light is spread evenly; above gathers into lines, below thins out.
  float bright = 1.0 - exp(-max(core - 1.7, 0.0) * 0.45);
  float glow = 1.0 - exp(-max(halo - 0.9, 0.0) * 0.45);
  float dim = clamp(1.0 - min(core, halo), 0.0, 1.0);

  vec3 col = mix(uBase, uShade, clamp(0.5 + dim * 0.8, 0.0, 1.0) * uStrength);
  col = mix(col, uGlow, glow * 0.8 * uStrength);
  col = mix(col, uHighlight, bright * 0.9 * uStrength);
  gl_FragColor = vec4(col, 1.0);
}
`

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('[caustics]', gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function link(gl: WebGLRenderingContext, vsSource: string, fsSource: string): WebGLProgram | null {
  const vs = compile(gl, gl.VERTEX_SHADER, vsSource)
  const fs = compile(gl, gl.FRAGMENT_SHADER, fsSource)
  const program = gl.createProgram()
  if (!vs || !fs || !program) return null
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

export interface CausticsHandle {
  /** Draws the frame for a time in seconds. */
  render: (seconds: number) => void
  resize: () => void
  destroy: () => void
}

/** Sets up the renderer on a canvas, or returns null if WebGL is not available. */
export function createCaustics(
  canvas: HTMLCanvasElement,
  colours: CausticsColours,
): CausticsHandle | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false })
  if (!gl) return null
  const lightProgram = link(gl, LIGHT_VERTEX, LIGHT_FRAGMENT)
  const composeProgram = link(gl, QUAD_VERTEX, COMPOSE_FRAGMENT)
  if (!lightProgram || !composeProgram) return null

  // Additive light is stored scaled down so overlapping bright lines fit in 8-bit colour.
  const LIGHT_SCALE = 0.12

  const quad = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, quad)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)

  const gridBuffer = gl.createBuffer()
  const indexBuffer = gl.createBuffer()
  let indexCount = 0
  const lightTexture = gl.createTexture()
  const framebuffer = gl.createFramebuffer()
  let cssW = 1
  let cssH = 1
  let lightW = 1
  let lightH = 1
  let zoom = 1
  const phases = new Float32Array(WAVES.length)

  const buildGrid = () => {
    let step = GRID_PX
    let cols: number
    let rows: number
    do {
      cols = Math.ceil((cssW + 2 * MARGIN_PX) / step) + 1
      rows = Math.ceil((cssH + 2 * MARGIN_PX) / step) + 1
      if (cols * rows > MAX_VERTICES) step += 0.5
    } while (cols * rows > MAX_VERTICES)
    const positions = new Float32Array(cols * rows * 2)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 2
        positions[i] = x * step - MARGIN_PX
        positions[i + 1] = y * step - MARGIN_PX
      }
    }
    const indices = new Uint16Array((cols - 1) * (rows - 1) * 6)
    let n = 0
    for (let y = 0; y < rows - 1; y++) {
      for (let x = 0; x < cols - 1; x++) {
        const a = y * cols + x
        const b = a + 1
        const c = a + cols
        const d = c + 1
        indices[n++] = a
        indices[n++] = b
        indices[n++] = c
        indices[n++] = b
        indices[n++] = d
        indices[n++] = c
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gridBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
    indexCount = indices.length
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect()
    cssW = Math.max(1, Math.round(rect.width))
    cssH = Math.max(1, Math.round(rect.height))
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(cssW * dpr)
    canvas.height = Math.round(cssH * dpr)
    // The light field is drawn at CSS-pixel size: the soft upscale gives translucent edges.
    zoom = Math.min(Math.max(Math.sqrt(cssW * cssH) / REFERENCE_PX, 0.8), 2.2)
    lightW = cssW
    lightH = cssH
    gl.bindTexture(gl.TEXTURE_2D, lightTexture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, lightW, lightH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, lightTexture, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    buildGrid()
  }

  const lightLoc = {
    pos: gl.getAttribLocation(lightProgram, 'aPos'),
    size: gl.getUniformLocation(lightProgram, 'uSize'),
    phase: gl.getUniformLocation(lightProgram, 'uPhase'),
    zoom: gl.getUniformLocation(lightProgram, 'uZoom'),
    scale: gl.getUniformLocation(lightProgram, 'uScale'),
  }
  const composeLoc = {
    pos: gl.getAttribLocation(composeProgram, 'aPos'),
    light: gl.getUniformLocation(composeProgram, 'uLight'),
    texel: gl.getUniformLocation(composeProgram, 'uTexel'),
    unscale: gl.getUniformLocation(composeProgram, 'uUnscale'),
  }
  gl.useProgram(composeProgram)
  gl.uniform3fv(gl.getUniformLocation(composeProgram, 'uBase'), colours.base)
  gl.uniform3fv(gl.getUniformLocation(composeProgram, 'uHighlight'), colours.light)
  gl.uniform3fv(gl.getUniformLocation(composeProgram, 'uGlow'), colours.glow)
  gl.uniform3fv(gl.getUniformLocation(composeProgram, 'uShade'), colours.shade)
  gl.uniform1f(gl.getUniformLocation(composeProgram, 'uStrength'), colours.strength)

  const render = (seconds: number) => {
    // Pass 1: refract the grid of light rays onto the floor and add up the light.
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.viewport(0, 0, lightW, lightH)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    gl.useProgram(lightProgram)
    gl.uniform2f(lightLoc.size, cssW, cssH)
    // Phases are wrapped here in double precision, so long sessions stay smooth on the GPU.
    WAVES.forEach((w, i) => {
      const turns = w.phase / (2 * Math.PI) - (seconds * SPEED) / w.period
      phases[i] = (turns - Math.floor(turns)) * 2 * Math.PI
    })
    gl.uniform1fv(lightLoc.phase, phases)
    gl.uniform1f(lightLoc.zoom, zoom)
    gl.uniform1f(lightLoc.scale, LIGHT_SCALE)
    gl.bindBuffer(gl.ARRAY_BUFFER, gridBuffer)
    gl.enableVertexAttribArray(lightLoc.pos)
    gl.vertexAttribPointer(lightLoc.pos, 2, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer)
    gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0)
    gl.disable(gl.BLEND)

    // Pass 2: tint the light onto the pink.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.useProgram(composeProgram)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, lightTexture)
    gl.uniform1i(composeLoc.light, 0)
    gl.uniform2f(composeLoc.texel, 1 / lightW, 1 / lightH)
    gl.uniform1f(composeLoc.unscale, 1 / LIGHT_SCALE)
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.enableVertexAttribArray(composeLoc.pos)
    gl.vertexAttribPointer(composeLoc.pos, 2, gl.FLOAT, false, 0, 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  resize()

  return {
    render,
    resize,
    destroy: () => {
      gl.deleteBuffer(quad)
      gl.deleteBuffer(gridBuffer)
      gl.deleteBuffer(indexBuffer)
      gl.deleteTexture(lightTexture)
      gl.deleteFramebuffer(framebuffer)
      gl.deleteProgram(lightProgram)
      gl.deleteProgram(composeProgram)
    },
  }
}
