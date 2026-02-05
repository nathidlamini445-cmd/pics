// Map RGB to human color names (simple distance to predefined colors)
const NAMED_COLORS = [
  { name: 'red', r: 220, g: 60, b: 60 },
  { name: 'orange', r: 255, g: 140, b: 0 },
  { name: 'yellow', r: 255, g: 215, b: 0 },
  { name: 'green', r: 60, g: 180, b: 80 },
  { name: 'teal', r: 0, g: 180, b: 160 },
  { name: 'blue', r: 50, g: 120, b: 220 },
  { name: 'purple', r: 160, g: 80, b: 200 },
  { name: 'pink', r: 255, g: 150, b: 180 },
  { name: 'white', r: 250, g: 250, b: 250 },
  { name: 'gray', r: 128, g: 128, b: 128 },
  { name: 'black', r: 30, g: 30, b: 30 },
  { name: 'brown', r: 140, g: 90, b: 60 },
  { name: 'beige', r: 220, g: 200, b: 170 },
]

function dist(a, b) {
  return Math.sqrt(
    (a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2
  )
}

export function rgbToColorName(r, g, b) {
  let best = NAMED_COLORS[0]
  let bestD = dist({ r, g, b }, best)
  for (let i = 1; i < NAMED_COLORS.length; i++) {
    const d = dist({ r, g, b }, NAMED_COLORS[i])
    if (d < bestD) {
      bestD = d
      best = NAMED_COLORS[i]
    }
  }
  return best.name
}

/** Get up to 3 dominant color names from ImageData (sample step for speed) */
export function getDominantColorNames(imageData, sampleStep = 8) {
  const data = imageData.data
  const buckets = {}
  for (let i = 0; i < data.length; i += sampleStep * 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const a = data[i + 3]
    if (a < 60) continue
    const name = rgbToColorName(r, g, b)
    buckets[name] = (buckets[name] || 0) + 1
  }
  const sorted = Object.entries(buckets)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name)
  return sorted.length ? sorted : ['gray']
}
