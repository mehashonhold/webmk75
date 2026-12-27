import {test} from 'node:test'
import assert from 'node:assert/strict'
import {encodeProfileToHardwareBlocks, hydrateProfileFromSnapshot} from '../src/hardware/profile-mapper.ts'
import {MODEL_TAG, isProtectedSlot} from '../src/protocol/index.ts'
import {profile as createProfile} from '../src/ui/mk75-data.ts'
import {diffProfiles} from '../src/ui/profile-diff.ts'
import {isValidProfile, withAllLayers} from '../src/ui/storage.ts'
import {createVirtualKeyboard} from './virtual-keyboard.mjs'

test('the FN2 layer starts empty, needs a key that opens it, and is written on its own', () => {
  const snapshot = {transport: 'wireless', modelTag: Uint8Array.from(MODEL_TAG), capturedAt: 0, macrosBlank: true, ...createVirtualKeyboard('wireless').blocks()}
  const {profile} = hydrateProfileFromSnapshot(snapshot, createProfile(0, ['W', 'A']))
  assert.deepEqual(profile.maps[2], {})
  assert.ok([0, 1, 2].every((layer) => isProtectedSlot(layer, 59)), 'the FN key itself is never offered')
  profile.maps[0].PageDown = 'FN2 (hold)'
  profile.maps[2].J = 'Mute'
  const {changedBlocks, errors} = encodeProfileToHardwareBlocks(profile, snapshot)
  assert.deepEqual(errors, {})
  assert.deepEqual(Object.keys(changedBlocks).toSorted(), ['baseMatrix', 'fn2Matrix'])
  assert.deepEqual([...changedBlocks.baseMatrix.subarray(94 * 4, 95 * 4)], [0x0d, 1, 0, 0])
  assert.deepEqual([...changedBlocks.fn2Matrix.subarray(45 * 4, 46 * 4)], [2, 0, 0, 0xe2])
  const again = hydrateProfileFromSnapshot({...snapshot, ...changedBlocks}, profile).profile
  assert.deepEqual([again.maps[0].PageDown, again.maps[2]], ['FN2 (hold)', {J: 'Mute'}])
  assert.ok(isValidProfile(again))
  assert.deepEqual(diffProfiles(hydrateProfileFromSnapshot(snapshot, profile).profile, again)
    .find(({title}) => title === 'Keymap').changes.map(({layer, to}) => [layer, to]), [['Base', 'FN2 (hold)'], ['FN2', 'Mute']])
})

test('profiles from before the FN2 layer still load', () => {
  const old = createProfile(0, ['W', 'A'])
  old.maps = [{A: 'B', S: 'FN2'}, {F1: 'Mute'}]
  assert.ok(isValidProfile(old))
  assert.deepEqual(withAllLayers(old).maps, [{A: 'B', S: 'FN2 (hold)'}, {F1: 'Mute'}, {}])
  assert.equal(isValidProfile({...old, maps: [{}]}), false)
  assert.equal(isValidProfile({...old, maps: [{}, {}, {FN: 'A'}]}), false)
})
