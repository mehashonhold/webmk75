import {type Rgb} from '../hardware/live-stream.ts'

/** Where a key sits. `x` and `y` are in key widths, `r` and `a` are polar around the middle, `s` is a fixed random number. */
export type Spot = {readonly id: string; readonly x: number; readonly y: number; readonly r: number; readonly a: number; readonly s: number}
export type Press = {readonly x: number; readonly y: number; readonly at: number}
type Scene = {
  readonly t: number // Seconds at normal speed
  readonly now: number
  readonly presses: readonly Press[]
  readonly bands: readonly number[] // Loudness from low to high notes, 0..1
}
type LiveEffect = {
  readonly name: string
  /** Strength 0..1 and hue for one key. The hue counts only with Colorful on. */
  readonly shade: (spot: Spot, scene: Scene) => readonly [number, number]
}

export const COLUMNS = 17
const PRESS_MS = 900
const clamp = (v: number) => Math.max(0, Math.min(1, v))
const wave = (v: number) => 0.5 + 0.5 * Math.sin(v)
const fract = (v: number) => v - Math.floor(v)
const REACH = 10 // From the middle to the far corners

const ring = ({r}: Spot, at: number) => clamp(1 - Math.abs(r - at * REACH) / 1.6)
/** How far apart two directions are, 0..PI. */
const turn = (a: number, b: number) => Math.abs(fract((a - b) / (2 * Math.PI) + 0.5) - 0.5) * 2 * Math.PI

export const LIVE_EFFECTS = {
  static: {name: 'Static', shade: ({x, y}) => [1, x * 19 + y * 9]},
  stars: {name: 'Stars', shade: ({s}, {t}) => [Math.max(0, Math.sin(Math.PI * 2 * fract(s + t * (0.12 + s * 0.16)))) ** 6, s * 360 + t * 9]},
  snow: {name: 'Snow', shade: ({x, y, s}, {t}) => {
    const lane = Math.floor(x)
    const seed = fract(Math.sin(lane * 12.99) * 437.5)
    const drop = fract(seed + t * (0.16 + seed * 0.14)) * 10 - 2
    return [clamp(1 - Math.abs(y - drop) / 1.1) * (0.6 + 0.4 * s), 185 + seed * 45]
  }},
  breathing: {name: 'Breathing', shade: ({x}, {t}) => [0.03 + 0.97 * wave(t * 1.7) ** 2, t * 40 + x * 6]},
  shrink: {name: 'Shrink', shade: (spot, {t}) => [ring(spot, 1.15 - 1.3 * fract(t * 0.32)), spot.r * 24 + t * 50]},
  spread: {name: 'Spread', shade: (spot, {t}) => [ring(spot, 1.3 * fract(t * 0.32) - 0.15), spot.r * 24 - t * 50]},
  rotating: {name: 'Rotating', shade: ({a}, {t}) => [
    Math.max(clamp(1 - turn(a, t * 1.5) / 0.75), clamp(1 - turn(a, t * 1.5 + Math.PI) / 0.75)), a * 57.3 + t * 20]},
  follow: {name: 'Follow keys', shade: ({x, y}, {now, presses}) => {
    let v = 0
    for (const press of presses) {
      const age = (now - press.at) / PRESS_MS
      if (age < 0 || age >= 1) continue
      v = Math.max(v, clamp(1 - Math.hypot(press.x - x, press.y - y) / (1.1 + age * 2.6)) * (1 - age))
    }
    return [v, x * 21]
  }},
  music: {name: 'Music', shade: ({x, y}, {bands}) => {
    const level = bands[Math.min(bands.length - 1, Math.floor(x / COLUMNS * bands.length))] ?? 0
    return [clamp(level * 6.6 - (6.2 - y)), 130 - level * 30 - (6 - y) * 24]
  }},
} as const satisfies Record<string, LiveEffect>
export type LiveEffectId = keyof typeof LIVE_EFFECTS
export const isLiveEffect = (id: unknown): id is LiveEffectId => typeof id === 'string' && Object.hasOwn(LIVE_EFFECTS, id)

export function hueToRgb(hue: number, value = 1): Rgb {
  const h = fract(hue / 360) * 6
  const channel = (shift: number) => Math.round(255 * clamp(value) * clamp(Math.abs((h + shift) % 6 - 3) - 1))
  return [channel(0), channel(4), channel(2)]
}
export const hexToRgb = (hex: string, value = 1): Rgb => {
  const n = parseInt(hex.slice(1), 16)
  return [n >> 16, n >> 8 & 255, n & 255].map(channel => Math.round(channel * clamp(value))) as unknown as Rgb
}

/** Loudness per band from an analyser's bytes. Bands widen towards high notes, as hearing does. */
export function toBands(spectrum: ArrayLike<number>, sampleRate: number, count = COLUMNS): number[] {
  const [low, high] = [45, 12_000]
  const hertz = sampleRate / 2 / spectrum.length
  return Array.from({length: count}, (_, i) => {
    const from = Math.floor(low * (high / low) ** (i / count) / hertz)
    const to = Math.max(from + 1, Math.ceil(low * (high / low) ** ((i + 1) / count) / hertz))
    let peak = 0
    for (let k = from; k < to && k < spectrum.length; k++) peak = Math.max(peak, spectrum[k])
    return clamp((peak / 255 - 0.25) / 0.65)
  })
}
