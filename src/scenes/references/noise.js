/**
 * Small seeded value-noise utilities (no dependencies).
 *
 *   const n = createNoise(42)
 *   n.noise2(x, y)            // ≈ [-1, 1]
 *   n.noise3(x, y, z)
 *   n.fbm2(x, y, octaves)     // fractal sum, ≈ [-1, 1]
 *   n.fbm3(x, y, z, octaves)
 *   n.random()                // seeded uniform [0, 1)
 */
export function createNoise(seed = 1) {
  let s = (seed >>> 0) || 1
  const random = () => {
    // mulberry32
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  const perm = new Uint8Array(512)
  const values = new Float32Array(256)
  for (let i = 0; i < 256; i++) {
    perm[i] = i
    values[i] = random() * 2 - 1
  }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const tmp = perm[i]
    perm[i] = perm[j]
    perm[j] = tmp
  }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i]

  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10)
  const lerp = (a, b, t) => a + (b - a) * t

  function noise2(x, y) {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const xf = x - xi
    const yf = y - yi
    const X = xi & 255
    const Y = yi & 255
    const u = fade(xf)
    const v = fade(yf)
    const a = values[perm[perm[X] + Y]]
    const b = values[perm[perm[X + 1] + Y]]
    const c = values[perm[perm[X] + Y + 1]]
    const d = values[perm[perm[X + 1] + Y + 1]]
    return lerp(lerp(a, b, u), lerp(c, d, u), v)
  }

  function noise3(x, y, z) {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const zi = Math.floor(z)
    const X = xi & 255
    const Y = yi & 255
    const Z = zi & 255
    const u = fade(x - xi)
    const v = fade(y - yi)
    const w = fade(z - zi)
    const h = (i, j, k) => values[perm[perm[perm[X + i] + Y + j] + Z + k]]
    return lerp(
      lerp(lerp(h(0, 0, 0), h(1, 0, 0), u), lerp(h(0, 1, 0), h(1, 1, 0), u), v),
      lerp(lerp(h(0, 0, 1), h(1, 0, 1), u), lerp(h(0, 1, 1), h(1, 1, 1), u), v),
      w
    )
  }

  function fbm2(x, y, octaves = 5, lacunarity = 2, gain = 0.5) {
    let sum = 0
    let amp = 0.5
    let norm = 0
    for (let o = 0; o < octaves; o++) {
      sum += amp * noise2(x, y)
      norm += amp
      x *= lacunarity
      y *= lacunarity
      amp *= gain
    }
    return sum / norm
  }

  function fbm3(x, y, z, octaves = 4, lacunarity = 2, gain = 0.5) {
    let sum = 0
    let amp = 0.5
    let norm = 0
    for (let o = 0; o < octaves; o++) {
      sum += amp * noise3(x, y, z)
      norm += amp
      x *= lacunarity
      y *= lacunarity
      z *= lacunarity
      amp *= gain
    }
    return sum / norm
  }

  return { random, noise2, noise3, fbm2, fbm3 }
}
