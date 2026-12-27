import {after, before, test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {JSDOM} from 'jsdom'
import {FALLBACK_STORAGE_KEY} from '../src/ui/storage.ts'

const originals = new Map()
const stored = new Map()
let saves = 0
let dom
let app
const localStorage = {
  getItem: (key) => stored.get(key) ?? null,
  setItem(key, value) {
    if (key === FALLBACK_STORAGE_KEY) saves++
    stored.set(key, value)
  },
  removeItem: (key) => void stored.delete(key),
}
const settle = () => new Promise((done) => setTimeout(done, 20))
const savedLight = () => JSON.parse(stored.get(FALLBACK_STORAGE_KEY)).profiles.find(([key]) => key === 0)[1].light
function drag(color) {
  const input = document.querySelector('#colors input')
  input.value = color
  input.dispatchEvent(new dom.window.Event('input', {bubbles: true}))
}

before(async () => {
  dom = new JSDOM(readFileSync(new URL('../index.html', import.meta.url), 'utf8'))
  for (const [key, value] of Object.entries({
    window: dom.window, document: dom.window.document, Option: dom.window.Option, navigator: {}, localStorage,
  })) {
    originals.set(key, Object.getOwnPropertyDescriptor(globalThis, key))
    Object.defineProperty(globalThis, key, {value, configurable: true})
  }
  app = await import('../src/ui/app.ts')
  await (await import('../src/ui/profiles.ts')).ready
  document.querySelector('[data-mode="1"]').click()
  await settle()
})
after(() => {
  for (const [key, original] of originals) {
    if (original) Object.defineProperty(globalThis, key, original)
    else delete globalThis[key]
  }
  dom.window.close()
})

test('a drag is saved a few times, not once per step, and always ends with the last step', async () => {
  saves = 0
  const colors = Array.from({length: 40}, (_, i) => `#0000${(i + 16).toString(16).padStart(2, '0')}`)
  for (const color of colors) drag(color)
  await settle()
  assert.ok(saves >= 1 && saves <= 2, `${saves} saves for 40 steps`)
  assert.equal(savedLight().color, colors.at(-1))
  drag('#123456')
  await settle()
  assert.equal(savedLight().color, '#123456', 'a later edit starts a new save')
})

test('undo still returns to the state before the drag, and later edits cannot reach saved copies', async () => {
  const before = structuredClone(app.getCurrentProfile())
  document.querySelector('#colors input').dispatchEvent(new dom.window.Event('blur'))
  for (const color of ['#aa0000', '#bb0000', '#cc0000']) drag(color)
  document.querySelector('#undo').click()
  await settle()
  assert.deepEqual(app.getCurrentProfile(), before)
  assert.equal(savedLight().color, before.light.color)
})
