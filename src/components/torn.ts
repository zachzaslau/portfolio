/** Small seeded PRNG so torn edges are identical on every render. */
function mulberry32(a: number) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Turns a coarse polyline into a ragged torn-paper edge.
 * Returns a list of points (left → right).
 */
export function tornEdge(points: [number, number][], seed = 1, step = 6, amp = 4.5): [number, number][] {
  const rand = mulberry32(seed)
  const out: [number, number][] = []
  let drift = 0
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i]
    const [x2, y2] = points[i + 1]
    const len = Math.hypot(x2 - x1, y2 - y1)
    const n = Math.max(1, Math.round(len / step))
    for (let k = 0; k < n; k++) {
      const t = k / n
      drift = drift * 0.7 + (rand() - 0.5) * amp
      const spike = rand() < 0.08 ? (rand() - 0.5) * amp * 2.4 : 0
      out.push([x1 + (x2 - x1) * t + (rand() - 0.5) * 2, y1 + (y2 - y1) * t + drift + spike])
    }
  }
  out.push(points[points.length - 1])
  return out
}

/** Paper polygon: torn edge at the bottom, everything above it is paper. */
export function paperAbove(edge: [number, number][], top = -10) {
  const first = edge[0]
  const last = edge[edge.length - 1]
  return `M${first[0] - 20},${top} L${last[0] + 20},${top} L${last[0] + 20},${last[1]} ${edge
    .slice()
    .reverse()
    .map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ')} L${first[0] - 20},${first[1]} Z`
}

/** Paper polygon: torn edge at the top, everything below it is paper. */
export function paperBelow(edge: [number, number][], bottom: number) {
  const first = edge[0]
  const last = edge[edge.length - 1]
  return `M${first[0] - 20},${bottom} L${first[0] - 20},${first[1]} ${edge
    .map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ')} L${last[0] + 20},${last[1]} L${last[0] + 20},${bottom} Z`
}

/**
 * Adds a mid-scale, irregular wander to a coarse edge (paper never tears in a
 * clean curve): resamples every `step` px and pushes points up/down by a
 * smoothed random amount up to ±amp.
 */
export function wobble(points: [number, number][], seed = 1, step = 70, amp = 12): [number, number][] {
  const rand = mulberry32(seed * 7919 + 13)
  const out: [number, number][] = []
  let v = 0
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i]
    const [x2, y2] = points[i + 1]
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / step))
    for (let k = 0; k < n; k++) {
      const t = k / n
      v = v * 0.55 + (rand() - 0.5) * 2 * amp * 0.75
      out.push([x1 + (x2 - x1) * t + (rand() - 0.5) * step * 0.3, y1 + (y2 - y1) * t + v])
    }
  }
  out.push(points[points.length - 1])
  return out
}

/** Seeded values in [lo, hi] — e.g. a different rim width at every edge point. */
export function seededRange(seed: number, lo: number, hi: number) {
  const rand = mulberry32(seed * 104729 + 7)
  return () => lo + rand() * (hi - lo)
}
