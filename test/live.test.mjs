import {test} from 'node:test'
import assert from 'node:assert/strict'
import {BASE_KEYS, MODEL_TAG, buildLiveFrames, canShowLive} from '../src/protocol/index.ts'
import {groupColors, streamLive} from '../src/hardware/live-stream.ts'
import {targetFor} from '../src/hardware/blocks.ts'
import {spotAt} from '../src/ui/effect-math.ts'
import {LIVE_EFFECTS, hexToRgb, hueToRgb, toBands} from '../src/ui/live-effects.ts'
import {createVirtualKeyboard} from './virtual-keyboard.mjs'

const SLOTS = BASE_KEYS.map((key) => key.slot)
const target = targetFor('wireless')
const wait = (ms) => new Promise((done) => setTimeout(done, ms))
/** What the keys show, by slot. */
const decode = (bytes) => {
  const keys = new Map()
  for (let i = 0; i < bytes.length;) {
    const [r, g, b, count] = bytes.slice(i, i + 4)
    for (const slot of bytes.slice(i + 4, i + 4 + count)) keys.set(slot, [r, g, b])
    i += 4 + count
  }
  return keys
}

test('a live picture uses the vendor format, and all-dark has its own selector', () => {
  const [frame] = buildLiveFrames(target, MODEL_TAG, [{color: [255, 0, 1], slots: [8, 14]}])
  assert.deepEqual([...frame.slice(0, 12)], [0x13, 0x88, 1, 0, 0x16, 255, 0, 1, 2, 8, 14, 0])
  const [dark] = buildLiveFrames(target, MODEL_TAG, [])
  assert.deepEqual([...dark.slice(0, 9)], [0x13, 0x88, 1, 0, 0x23, 0, 0, 0, 0])
  assert.equal(buildLiveFrames(target, MODEL_TAG, [{color: [9, 9, 9], slots: SLOTS}]).length, Math.ceil((SLOTS.length + 4) / 14))
})

test('live colors are refused for other connections, models, unknown keys and oversized pictures', () => {
  const groups = [{color: [255, 0, 0], slots: [8]}]
  for (const transport of ['wired', 'bluetooth']) {
    assert.equal(canShowLive(transport), false)
    assert.throws(() => buildLiveFrames(targetFor(transport), MODEL_TAG, groups), /not allowed/)
  }
  assert.throws(() => buildLiveFrames({...target, pid: 1}, MODEL_TAG, groups))
  assert.throws(() => buildLiveFrames(target, [3, 0, 0, 0, 0, 1], groups), /model tag/)
  for (const bad of [
    [{color: [256, 0, 0], slots: [8]}], [{color: [1, 2], slots: [8]}], [{color: [1, 2, 3], slots: []}],
    [{color: [1, 2, 3], slots: [6]}], [{color: [1, 2, 3], slots: [200]}], [{color: [1, 2, 3], slots: [8, 8]}],
    SLOTS.map((slot) => ({color: [1, 2, 3], slots: [slot]})),
  ]) assert.throws(() => buildLiveFrames(target, MODEL_TAG, bad))
})

test('any picture fits, few colors stay exact and many are merged into close ones', () => {
  const exact = new Map([[8, [255, 0, 0]], [14, [0, 255, 0]], [20, [255, 0, 0]], [26, [2, 2, 2]]])
  assert.deepEqual(groupColors(exact), [{color: [255, 0, 0], slots: [8, 20]}, {color: [0, 255, 0], slots: [14]}])
  const rainbow = new Map(SLOTS.map((slot, i) => [slot, hueToRgb(i * 360 / SLOTS.length)]))
  let random = 7
  const next = () => (random = random * 16807 % 2147483647) % 256
  const noise = new Map(SLOTS.map((slot) => [slot, [next(), next(), next()]]))
  for (const [picture, tolerance] of [[rainbow, 40], [noise, 128]]) {
    const frames = buildLiveFrames(target, MODEL_TAG, groupColors(picture))
    const shown = decode(frames.flatMap((frame) => [...frame.slice(5, 5 + (frame[4] & 15))]))
    for (const [slot, color] of picture) {
      if (Math.max(...color) < 6) continue
      shown.get(slot).forEach((channel, i) => assert.ok(Math.abs(channel - color[i]) <= tolerance, `slot ${slot}`))
    }
  }
})

test('the stream sends changes at once, repeats a still picture rarely, and hands the keys back', async (t) => {
  const keyboard = createVirtualKeyboard('wireless')
  const before = structuredClone(keyboard.memory)
  const stop = new AbortController()
  let color = [255, 0, 0]
  const done = streamLive(keyboard.device, () => new Map([[8, color]]), {signal: stop.signal, chunkGapMs: 0})
  t.after(() => { stop.abort(); return done }) // Also when a check fails, or the stream keeps the run alive
  await wait(250)
  assert.equal(keyboard.live.length, 1, 'an unchanged picture is not repeated right away')
  color = [0, 0, 255]
  await wait(80)
  assert.deepEqual(keyboard.live[1].bytes, [0, 0, 255, 1, 8])

  const message = (...bytes) => keyboard.emit(Uint8Array.of(0x13, 0x0a, 1, 0, 4, ...bytes, ...Array(14 - bytes.length).fill(0), 0))
  message(2, 0) // Asleep
  color = [1, 99, 1]
  await wait(80)
  assert.equal(keyboard.live.length, 2, 'nothing is sent to a sleeping keyboard')
  message(2, 1)
  await wait(80)
  assert.deepEqual(keyboard.live[2].bytes, [1, 99, 1, 1, 8])

  stop.abort()
  await done
  assert.deepEqual(keyboard.live.at(-1), {selector: 2, bytes: [0, 0, 0]})
  assert.equal(keyboard.device.opened, false)
  assert.equal(keyboard.listeners.size, 0)
  assert.deepEqual(keyboard.memory, before)
  assert.deepEqual(keyboard.writes, [])
})

test('a lost connection ends the stream with an error', async () => {
  const keyboard = createVirtualKeyboard('wireless')
  let hue = 0
  const done = streamLive(keyboard.device, () => new Map([[8, hueToRgb(hue += 40)]]), {signal: new AbortController().signal, chunkGapMs: 0})
  const failed = assert.rejects(done, /opened/)
  await wait(60)
  keyboard.device.opened = false
  await failed
})

test('a report that never settles ends the stream instead of blocking the next Apply', async () => {
  const keyboard = createVirtualKeyboard('wireless')
  const send = keyboard.device.sendReport
  keyboard.device.sendReport = (id, data) => (data[0] === 0x88 ? new Promise(() => {}) : send(id, data))
  const started = Date.now()
  await assert.rejects(streamLive(keyboard.device, () => new Map([[8, [255, 0, 0]]]), {signal: new AbortController().signal}), /stopped answering/)
  assert.ok(Date.now() - started < 4000)
  assert.equal(keyboard.device.opened, false)
})

test('every effect stays in range, moves when it should and lights some keys', () => {
  const spots = SLOTS.map((_, i) => ({id: String(i), ...spotAt(i % 17 + 0.5, Math.floor(i / 17) + 0.5)}))
  const bands = Array.from({length: 17}, (_, i) => i / 17)
  for (const [id, {shade}] of Object.entries(LIVE_EFFECTS)) {
    const at = (t) => spots.map((spot) => shade(spot, {t, now: 100, presses: [{x: 5.5, y: 3.5, at: 0}], bands}))
    let most = 0
    for (let t = 0; t < 12; t += 0.37) {
      for (const [v, hue] of at(t)) {
        assert.ok(v >= 0 && v <= 1 && Number.isFinite(hue), `${id} at ${t}`)
        most = Math.max(most, v)
      }
    }
    assert.ok(most > 0.5, `${id} lights keys`)
    if (!['static', 'follow', 'music'].includes(id)) assert.notDeepEqual(at(1), at(1.4), `${id} moves`)
  }
  const quiet = LIVE_EFFECTS.music.shade(spots[0], {t: 0, now: 0, presses: [], bands: []})
  assert.equal(quiet[0], 0, 'silence is dark')
})

test('colors and sound levels convert as expected', () => {
  assert.deepEqual([0, 120, 240, 360].map((hue) => hueToRgb(hue)), [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 0, 0]])
  assert.deepEqual(hexToRgb('#ff8000', 0.5), [128, 64, 0])
  const spectrum = new Uint8Array(1024)
  spectrum[Math.round(440 / (48000 / 2048))] = 255
  const bands = toBands(spectrum, 48000)
  assert.equal(bands.length, 17)
  assert.ok(bands.filter(Boolean).length >= 1 && bands.filter(Boolean).length <= 2)
  assert.deepEqual(toBands(new Uint8Array(1024), 48000), Array(17).fill(0))
})
