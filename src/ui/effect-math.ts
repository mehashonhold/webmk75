type Spot = {readonly x: number; readonly y: number; readonly r: number; readonly a: number; readonly s: number}

const clamp = (v: number) => Math.max(0, Math.min(1, v)),
  wave = (a: number) => 0.5 + 0.5 * Math.sin(a),
  fract = (a: number) => a - Math.floor(a)

/** Where a key sits: polar around the middle of the board, plus a fixed random number. */
export const spotAt = (x: number, y: number) => ({
  x, y, r: Math.hypot(x - 8, y - 4), a: Math.atan2(y - 4, x - 8), s: fract(Math.sin(x * 2.71 + y * 13.12) * 438.1),
})

/** Strength 0..1 and hue of one key in one of the keyboard's own effects, as the preview draws them. */
export function shade(mode: number, {x, y, r, a, s}: Spot, t: number): [number, number] {
  let v = 1,
    h = x * 19 + y * 9 - t * 46
  switch (mode) {
    case 0:
      h = x * 20
      break
    case 1:
      v = 0.08 + 0.92 * wave(t * 1.9)
      h = t * 39
      break
    case 2:
      h = x * 26 + Math.sin(y + t) * 48 - t * 75
      break
    case 3:
      v = wave(y * 1.7 - t * 2 + x * 7) ** 5
      h = 190 + v * 60
      break
    case 4:
      v = fract(s + t * 0.57) ** 7
      break
    case 5:
      v = 0.45 + 0.55 * wave(x * 0.6 + t + y * 0.43)
      h = 185 + 80 * Math.sin(a + t)
      break
    case 6:
      v = 0.08 + wave(r * 1.8 - t * 4) ** 4
      break
    case 7:
      v = wave(t * 3 + s * 26) ** 9
      break
    case 8:
      v = 1 - wave(x * 0.53 - t * 2) ** 2
      break
    case 9:
      v = fract((Math.floor(y) % 2 ? x : 17 - x) / 17 - t * 0.44) ** 5
      break
    case 10:
      v = 0.72 + 0.28 * wave(x * 0.6 + y * 0.8 - t * 2)
      h = x * 20 + y * 6 - t * 59
      break
    case 11:
      v = 0.025
      break
    case 12:
      v = 0.05 + 0.95 * clamp(1 - Math.abs(y - 4 + 2 * Math.sin(x * 0.65 - t * 2)) / 2)
      break
    case 13:
      v = wave(y * 2.1 - t * 5) ** 10
      break
    case 14:
      v = 0.1 + 0.9 * wave(a * 4 + t * 3) ** 3
      h = a * 57 + t * 55
      break
    case 15:
      v = fract(y * 0.14 - t * 0.54 + Math.sin(x * 3) * 0.2) ** 2
      h = 180 + y * 25 - t * 80
      break
    case 16:
      v = wave(r - t * 3) ** 2
      h = r * 42 - t * 80
      break
    case 17:
      v = fract((x + y) / 20 - t * 0.4) ** 6
      break
    case 19:
      v = 0
  }
  return [v, h]
}
