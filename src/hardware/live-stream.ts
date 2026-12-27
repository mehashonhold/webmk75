import {LIVE_FRAME_BYTES, TRANSPORTS, buildLiveFrames, type LiveGroup} from '../protocol/index.ts'
import {delay, within} from '../shared.ts'
import {parsePower, targetFor, type Power} from './blocks.ts'
import {radioTransport, withRadioSession, type RadioOnlineOptions} from './radio-transport.ts'

export type Rgb = readonly [number, number, number]
/** The color of each lit key, by LED slot. */
export type LiveColors = ReadonlyMap<number, Rgb>
type LiveOptions = Pick<RadioOnlineOptions, 'onWait'> & {
  signal: AbortSignal
  onStart?: () => void
  onPower?: (power: Power) => void
  chunkGapMs?: number
}

const CHUNK_GAP_MS = 10 // As the vendor driver paces it
const FRAME_MS = 33 // At most 30 pictures a second
const REPEAT_MS = 1000 // Frames are not acknowledged, so a picture that stands still is sent again
const SEND_TIMEOUT_MS = 1500 // A report cut off by a disconnect may never settle
const DARK = 6 // Too dim to see, and every lit key takes room in the frame
const STEPS = [1, 8, 16, 24, 32, 48, 64, 128]

/** Fits a picture into one frame. When it has too many colors, close ones are merged into their average. */
export function groupColors(colors: LiveColors): LiveGroup[] {
  const lit = [...colors].filter(([, color]) => Math.max(...color) >= DARK)
  const room = Math.floor((LIVE_FRAME_BYTES - lit.length) / 4)
  for (const step of STEPS) {
    const groups = new Map<string, {sum: [number, number, number]; slots: number[]}>()
    for (const [slot, color] of lit) {
      const key = color.map(channel => Math.round(channel / step)).join()
      let group = groups.get(key)
      if (!group) groups.set(key, group = {sum: [0, 0, 0], slots: []})
      color.forEach((channel, i) => { group.sum[i] += channel })
      group.slots.push(slot)
    }
    if (groups.size > room) continue
    return [...groups.values()].map(({sum, slots}) => {
      const [r, g, b] = sum.map(channel => Math.round(channel / slots.length))
      return {color: [r, g, b], slots}
    })
  }
  throw Error('Too many live colors')
}

/**
 * Shows what `source` returns on the keys until the signal aborts, then hands the keys back.
 * Stored settings stay as they are. Runs with one open handle, so nothing else can use the keyboard meanwhile.
 */
export async function streamLive(
  device: HIDDevice, source: (now: number) => LiveColors, options: LiveOptions,
): Promise<void> {
  const {signal, onWait, onStart, onPower, chunkGapMs = CHUNK_GAP_MS} = options
  const target = targetFor(radioTransport(device))
  const {reportId} = TRANSPORTS.wireless
  let online = true
  let last = ''

  function onReport({reportId: id, data}: HIDInputReportEvent) {
    // Unasked messages: type 02 is online or offline, type 05 is the battery.
    if (id !== reportId || data.byteLength < 7 || data.getUint8(0) !== 0x0a) return
    const type = data.getUint8(4)
    if (type === 0x02) {
      online = data.getUint8(5) === 1
      last = ''
    } else if (type === 0x05) onPower?.(parsePower(Uint8Array.of(data.getUint8(5), data.getUint8(6))))
  }

  await withRadioSession(device, {signal, onWait, lenient: true}, async ({tag}) => {
    const send = async (groups: readonly LiveGroup[]) => {
      for (const frame of buildLiveFrames(target, tag, groups)) {
        await within(device.sendReport(reportId, frame.subarray(1) as BufferSource), SEND_TIMEOUT_MS)
        await delay(chunkGapMs) // Never stop halfway through a picture
      }
    }
    device.addEventListener('inputreport', onReport)
    try {
      onStart?.()
      for (let sentAt = 0; !signal.aborted;) {
        const now = performance.now()
        const groups = online ? groupColors(source(now)) : []
        const picture = JSON.stringify(groups)
        if (online && (picture !== last || now - sentAt >= REPEAT_MS)) {
          await send(groups)
          last = picture
          sentAt = now
        }
        await delay(Math.max(1, now + FRAME_MS - performance.now()), signal).catch(() => {})
      }
    } finally {
      device.removeEventListener('inputreport', onReport)
      if (device.opened) await send([]).catch(() => {})
    }
  })
}
