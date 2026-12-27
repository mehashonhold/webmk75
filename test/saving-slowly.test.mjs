import {after, before, test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {JSDOM} from 'jsdom'

// A browser database that finishes a save only when told to.
const originals = new Map()
const later = (work) => setTimeout(work, 0)
const rows = new Map()
const running = []
const request = (result) => {
  const asked = {result}
  later(() => asked.onsuccess?.())
  return asked
}
const database = {
  objectStoreNames: {contains: () => true},
  transaction([name], mode) {
    const tx = {
      objectStore: () => ({
        getAllKeys: () => request([]), getAll: () => request([]),
        put: (value, key) => void rows.set(key, structuredClone(value)), delete: (key) => void rows.delete(key),
      }),
    }
    if (mode === 'readwrite') running.push(() => tx.oncomplete?.())
    else later(() => later(() => tx.oncomplete?.()))
    return tx
  },
}
const pause = (ms = 15) => new Promise((done) => setTimeout(done, ms))
let dom
const drag = (color) => {
  const input = document.querySelector('#colors input')
  input.value = color
  input.dispatchEvent(new dom.window.Event('input', {bubbles: true}))
}

before(async () => {
  dom = new JSDOM(readFileSync(new URL('../index.html', import.meta.url), 'utf8'))
  for (const [key, value] of Object.entries({
    window: dom.window, document: dom.window.document, Option: dom.window.Option, navigator: {},
    indexedDB: {open: () => request(database)},
  })) {
    originals.set(key, Object.getOwnPropertyDescriptor(globalThis, key))
    Object.defineProperty(globalThis, key, {value, configurable: true})
  }
  await import('../src/ui/app.ts')
  await (await import('../src/ui/profiles.ts')).ready
})
after(() => {
  for (const [key, original] of originals) {
    if (original) Object.defineProperty(globalThis, key, original)
    else delete globalThis[key]
  }
  dom.window.close()
})

test('edits made while a save runs share one more save, which holds the last of them', async () => {
  drag('#110000')
  await pause()
  assert.equal(running.length, 1, 'the first save is running')
  assert.equal(rows.get(0).light.color, '#110000')
  for (const color of ['#220000', '#330000', '#440000']) {
    drag(color)
    await pause(5)
  }
  assert.equal(running.length, 1, 'later edits wait for it')
  running[0]()
  await pause()
  assert.equal(running.length, 2, 'one save for all of them')
  assert.equal(rows.get(0).light.color, '#440000')
  running[1]()
  await pause()
  assert.equal(running.length, 2)
})
