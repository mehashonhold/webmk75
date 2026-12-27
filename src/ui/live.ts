import {type LiveColors, type Rgb} from '../hardware/live-stream.ts'
import {KEY_SLOTS} from '../key-actions.ts'
import {isPlainObject} from '../shared.ts'
import {$, btn, button, on, selectOne, setText} from './dom.ts'
import {shade, spotAt} from './effect-math.ts'
import {keys, type Key} from './keyboard-renderer.ts'
import {getPresses, resumeAnimation, showLive} from './lighting-engine.ts'
import {LIVE_EFFECTS, hexToRgb, hueToRgb, isLiveEffect, type LiveEffectId} from './live-effects.ts'
import {OFF, SELF_DEFINE, fixed} from './mk75-data.ts'
import {listen, type Listener, type SoundSource} from './music.ts'
import {p} from './profiles.ts'

/** What the keyboard side reports back. `off` covers everything from no keyboard to one that cannot show colors. */
export type LiveLink = {readonly state: 'off' | 'starting' | 'on'; readonly text: string; readonly allow?: () => void}
type LiveHost = {
  /** Shows these colors on the real keys until called without a source. */
  stream(source?: (now: number) => LiveColors): void
}
type Choice = 'draft' | LiveEffectId
type Tools = {
  art(mode: number): Node
  buildPalette(id: string, apply: (color: string) => void): void
  showColor(id: string, color: string, active?: boolean): void
}

const STORAGE_KEY = 'webmk75-live:v1'
const RATES = [0.35, 0.65, 1, 1.6, 2.5]
const ART: Record<Choice, number> = {
  draft: 18, static: 0, stars: 7, snow: 3, breathing: 1, shrink: 6, spread: 16, rotating: 14, follow: 11, music: 12,
}
const HINTS: Partial<Record<Choice, string>> = {
  draft: 'Shows your unapplied lighting and per-key colors on the real keys, so you can try them before Apply.',
  follow: 'Follows keys pressed while this page is in front. A web page cannot see keys typed elsewhere.',
  music: 'Moves with your computer\u2019s sound or a microphone. The sound stays in this browser.',
}
const spots = Array.from(keys.values(), (k: Key) => ({id: k.id, slot: KEY_SLOTS.get(k.id), ...spotAt(k.x, k.y)}))

const settings = {effect: 'draft' as Choice, speed: 2, bright: 4, color: '#19e2d2', colorful: true, sound: 'computer' as SoundSource}
try {
  const saved: unknown = JSON.parse(globalThis.localStorage?.getItem(STORAGE_KEY) ?? 'null')
  if (isPlainObject(saved)) {
    const {effect, speed, bright, color, colorful, sound} = saved
    if (effect === 'draft' || isLiveEffect(effect)) settings.effect = effect
    if ([0, 1, 2, 3, 4].includes(speed as number)) settings.speed = speed as number
    if ([1, 2, 3, 4].includes(bright as number)) settings.bright = bright as number
    if (typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color)) settings.color = color
    if (typeof colorful === 'boolean') settings.colorful = colorful
    if (sound === 'computer' || sound === 'microphone') settings.sound = sound
  }
} catch { /* Storage is blocked or damaged */ }

let running = false
let asking = false // The browser is asking the user to share sound
let attempt = 0 // A newer start or a stop makes an older answer worthless
let tabOpen = false
let host: LiveHost | undefined
let link: LiveLink = {state: 'off', text: ''}
let listener: Listener | undefined
let time = 0
let seen = 0

/** One clock for the board and the real keys, whichever asks first. */
function clock(now: number, rate: number) {
  time += Math.max(0, Math.min(250, now - seen)) / 1000 * rate
  seen = Math.max(seen, now)
  return time
}

/** The draft's lighting as key colors. The effects are the preview's own version of the firmware's. */
function draftColors(now: number) {
  const {light, paint} = p
  const strength = light.bright / 4
  const t = clock(now, [0.38, 0.85, 1.6, 2.8, 4.6][light.speed])
  return (spot: (typeof spots)[number]): Rgb => {
    if (light.mode === OFF) return [0, 0, 0]
    if (light.mode === SELF_DEFINE) return paint[spot.id] ? hexToRgb(paint[spot.id], strength) : [0, 0, 0]
    const [v, hue] = shade(light.mode, spot, t)
    return light.colorful || fixed(light.mode) ? hueToRgb(hue, v * strength) : hexToRgb(light.color, v * strength)
  }
}
function effectColors(effect: LiveEffectId, now: number) {
  const scene = {t: clock(now, RATES[settings.speed]), now, presses: getPresses(), bands: listener?.bands() ?? []}
  const strength = settings.bright / 4
  return (spot: (typeof spots)[number]): Rgb => {
    const [v, hue] = LIVE_EFFECTS[effect].shade(spot, scene)
    return settings.colorful ? hueToRgb(hue, v * strength) : hexToRgb(settings.color, v * strength)
  }
}
const colorsAt = (now: number) => settings.effect === 'draft' ? draftColors(now) : effectColors(settings.effect, now)
const forKeyboard = (now: number): LiveColors => {
  const color = colorsAt(now)
  return new Map(spots.flatMap(spot => spot.slot === undefined ? [] : [[spot.slot, color(spot)] as const]))
}
const forBoard = (now: number) => {
  const color = colorsAt(now)
  return new Map(spots.map(spot => [spot.id, color(spot)] as const))
}

function store() {
  try { globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(settings)) } catch { /* Storage is blocked */ }
}

/** The board shows the live effect only on its own tab. Elsewhere it keeps showing the draft being edited. */
function syncBoard() {
  showLive(running && tabOpen && settings.effect !== 'draft' ? forBoard : undefined)
}

let tools: Tools | undefined
function render() {
  const {effect, speed, bright, color, colorful, sound} = settings
  const draft = effect === 'draft'
  ;[...$('liveEffects').children].forEach(b => on(b, (b as HTMLElement).dataset.live === effect))
  setText($('livePower'), running ? 'Stop' : 'Start')
  $('livePower').classList.toggle('primary', !running)
  setText($('liveState'), link.text)
  $('liveAllow').hidden = !running || !link.allow
  $('liveState').dataset.state = running ? link.state : 'off'
  setText($('liveHint'), HINTS[effect] ?? 'Plays for as long as this page stays open. Your saved settings stay as they are.')
  for (const [id, value, off] of [
    ['liveBright', bright, draft], ['liveSpeed', speed, draft || ['static', 'follow', 'music'].includes(effect)],
  ] as const) {
    const input = document.getElementById(id) as HTMLInputElement
    input.value = String(value)
    input.disabled = off
    input.style.setProperty('--pct', `${100 * (value - +input.min) / (+input.max - +input.min)}%`)
    setText($(id + 'Out'), off ? '—' : `${value} / 4`)
  }
  for (const id of ['liveSolid', 'liveColorful']) btn(id).disabled = draft
  ;($('liveColors') as HTMLElement as HTMLFieldSetElement).disabled = draft
  on($('liveSolid'), !draft && !colorful)
  on($('liveColorful'), !draft && colorful)
  tools?.showColor('liveColors', color, !draft && !colorful)
  $('liveSound').hidden = effect !== 'music'
  selectOne('liveSource', sound === 'computer' ? 0 : 1)
  document.querySelector('.tab[data-tab=live]')?.classList.toggle('playing', running)
}

export function stopLive() {
  attempt++
  asking = false
  listener?.stop()
  listener = undefined
  if (!running) return
  running = false
  host?.stream()
  syncBoard()
  render()
}
async function start() {
  const mine = ++attempt
  asking = false
  listener?.stop()
  listener = undefined
  if (settings.effect === 'music') {
    asking = true
    try {
      const heard = await listen(settings.sound, stopLive)
      if (mine !== attempt) {
        heard.stop()
        return
      }
      listener = heard
    } catch (error) {
      if (mine !== attempt) return
      stopLive()
      setText($('liveHint'), error instanceof Error ? error.message : 'No sound was shared.')
      return
    }
  }
  asking = false
  running = true
  resumeAnimation()
  host?.stream(forKeyboard)
  syncBoard()
  render()
}
function update(patch: Partial<typeof settings>) {
  const restart = (running || asking) && ('effect' in patch || ('sound' in patch && settings.effect === 'music'))
  Object.assign(settings, patch)
  store()
  render()
  if (restart) void start()
}

export function bindLive(next: LiveHost) {
  host = next
}
/** Called when the keyboard starts or stops showing the colors. */
export function setLiveLink(next: LiveLink) {
  link = next
  render()
}
export function liveTab(open: boolean) {
  tabOpen = open
  syncBoard()
}
export function setupLive(next: Tools) {
  tools = next
  const choices: [Choice, string][] = [['draft', 'My draft'],
    ...Object.entries(LIVE_EFFECTS).map(([id, {name}]) => [id as LiveEffectId, name] as [Choice, string])]
  for (const [id, name] of choices) {
    const b = button(name, () => update({effect: id}), 'effect')
    b.dataset.live = id
    b.prepend(tools.art(ART[id]))
    $('liveEffects').append(b)
  }
  tools.buildPalette('liveColors', color => update({color, colorful: false}))
  for (const [id, key] of [['liveBright', 'bright'], ['liveSpeed', 'speed']] as const) {
    const input = document.getElementById(id) as HTMLInputElement
    input.oninput = () => update({[key]: Number(input.value)})
  }
  $('liveSolid').onclick = () => update({colorful: false})
  $('liveColorful').onclick = () => update({colorful: true})
  ;[...$('liveSource').children].forEach((b, i) => {
    (b as HTMLButtonElement).onclick = () => update({sound: i ? 'microphone' : 'computer'})
  })
  $('liveAllow').onclick = () => link.allow?.()
  $('livePower').onclick = () => {
    if (running) stopLive()
    else void start()
  }
  render()
}
