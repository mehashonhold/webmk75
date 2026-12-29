# Status

v0.67 beta. First published on 2026-12-25 on GitHub and at <https://webmk75.pages.dev>. Update this after each milestone, with evidence. The [hardware checklist](testing.md#hardware-checklist) passed on the owner's keyboard over USB-C, 2.4 GHz and Bluetooth on 2026-12-25, apart from the gaps below. The parts added in v0.67 passed on all three connections on 2026-12-29. Next: music lighting with real sound.

## Proven on the real keyboard

Tested revisions: 2.4 GHz 3001, Bluetooth 6701, USB-C 2008.

| Check | USB-C | 2.4 GHz | Bluetooth |
|---|---|---|---|
| Full read, no warnings | 2026-12-24 | 2026-12-24 | 2026-12-24 |
| Write, read back, restore lighting byte `5A` | 2026-12-24 | 2026-12-24 | 2026-12-24 |
| Battery query | `64 10` | `64 01` | `64 10` |
| Code after the 2026-12-24 rewrite | read, backup, trial, Apply, cancel, restore 2026-12-25 | read, Apply, cancel, restore 2026-12-25 | read, Apply, cancel, restore 2026-12-25 |
| Apply: lighting, palette, per-key RGB, keymap, macros | all of them, 2026-12-25 | all of them. New palette color and new macros 2026-12-29, the rest 2026-12-25 | same as 2.4 GHz |
| Settings survive a power cycle | lighting, keymaps, per-key RGB, 2026-12-25 | untested | untested |
| Sleep at 3 min | untested | 187.5 s, 2026-12-25 | untested |
| Battery below 100%, live updates in the page | untested | 94% to 92%, 2026-12-27 | untested |
| Apply with the window minimized | under 0.5 s, 2026-12-29 | under 1.2 s, 2026-12-27 | 1.9 s for one block, 16.5 s for two, 2026-12-29 |
| Automatic Apply | 2026-12-29 | 2026-12-27 | 2026-12-29 |
| Macros over 512 B, then edited again | 1486 B, then 1494 B, 2026-12-29 | same, 2026-12-29 | same, 2026-12-29 |
| FN2 layer stored and restored | 2026-12-29 | 2026-12-27 | 2026-12-29 |
| Holding a key opens FN2 | untested | 2026-12-29 | untested |
| Live colors store nothing | nothing sent, 2026-12-29 | 2026-12-27 | nothing sent, 2026-12-29 |
| Live colors match the page | not allowed | seen by the owner, 2026-12-29 | not allowed |

## Known gaps

- Release leftovers are listed under [Before launch](roadmap.md#before-launch).
- The 2026-12-25 USB-C read lists 10 notes about unknown actions, all in slots the editor has no key for (base 23, 29, 41, 47, 70, 75, 76, 85, 86, FN1 75). They are kept as they are. Decide before launch whether to hide them.
- Music lighting has not been seen with real sound. In the one try, on 2026-12-29, no sound was shared from the browser's box and the app said so.
- Asking again for a lost 2.4 GHz packet is tested in simulation only, because none was lost.
- Not tried: remapping the wheel, pressing a macro key over 2.4 GHz and Bluetooth, unplugging the receiver or losing Bluetooth during a write.
- A hidden window used to make Bluetooth very slow (Apply over 1.5 min, one failed read), because browsers slow the timers of hidden pages. Waits now also run in a worker (`src/timer.ts`). With the window minimized for up to about 30 s it kept its pace on all three connections (2026-12-27 and 2026-12-29). Longer times are not tried, so the app still asks to keep the window in view.
- A restore cannot empty macro memory. If the backup had no macros, macros written later stay stored with no key using them.
- In "Until any key is pressed" the page did not receive the Shift press that should have stopped the macro. Either the keyboard swallows it or something else stopped it.

## History

**2026-12-29 · v0.67 on all three connections.** [HW] A script pressed the app's buttons in Brave against the owner's keyboard, on the build that is live. On USB-C and Bluetooth it ran Automatic Apply (including an edit made during a write), an FN2 key, a new palette color, a 1486 B macro set edited again to 1494 B, and Apply with the window minimized. On 2.4 GHz it ran the palette color and both macro steps. Only the expected bytes changed each time, and every restore gave back the first backup of the day byte for byte. Bluetooth took 10 to 25 s for most Applies and 18 to 34 s for a restore. Live effects sent no reports over USB-C and Bluetooth. Then the owner looked at live effects over 2.4 GHz: red, green and blue matched the page, Rotating moved the same way, unlit keys were fully dark, and the keyboard's own lighting came back by itself after Stop. With PgDn set to FN2 (hold) and J to `B` on FN2, J typed `J`, then `B` while PgDn was held, then `J` again. Music got no sound to follow, because none was shared.

**2026-12-28 · Tab bar.** The sixth tab and the FN2 button of v0.67 had made the bar too full between 661 and 1440 px: Performance slid under the battery level, and Layer under Lighting on the Keymap tab. Measured with the simulated keyboard connected, a full battery and 199 changes, at 56 widths from 360 to 2560 px and four heights: nothing overlaps or is cut off. Earlier checks ran without a battery reading, which is why they missed it. Simulation only.

**2026-12-27 · v0.67 on 2.4 GHz.** [HW] A script pressed the app's buttons against the owner's keyboard and read everything back after a reload. Apply took 0.7 s in view and under 1.2 s minimized for one block, and 4.1 s for three blocks after 20 s minimized. Automatic Apply wrote exactly the edits, including one made during a write. A macro set of 1486 B was written, verified and restored. Three findings changed the plan: macro memory is read in pages of 512 B, a new query cuts off a running reply, and the keyboard lists FN on the FN1 layer too, which had stopped the browser from saving the profile after every Connect. Live colors ran at about 8 pictures a second and left every stored byte unchanged. An FN2 key was stored and restored exactly. At the end the keyboard equalled the first backup of the day, byte for byte. No keys were pressed and nobody watched the lights.

**2026-12-25 · Website.** Live on Cloudflare Pages. All 4 files are byte-identical to the local build, and the page loads in headless Edge with no errors and WebHID allowed. Connecting a keyboard on that address has not been reported yet.

**2026-12-25 · Owner feedback after the comparison.** The Side LED switch is back above the board, the knob choices are written in full, and the preview is titled LINGBAO MK75 Live Preview, without the state badge. New setting: edits can apply by themselves. 182 of 182 tests passed. The board keeps its size at 13 window widths from 480 to 1920 px. Simulation only.

**2026-12-25 · v0.6 cleanup.** Removed the Win lock switch, which did nothing on the keyboard, and the preview wording. Old profile files still import. Asset paths are relative, so the build runs from any folder. On wide windows the main area had no definite row height, so the board was laid out twice at different sizes on most edits. With a definite row, one effect or key change takes 2 to 6 ms at seven window sizes from 1024×768 to 1920×1000, before 3 to 69 ms (headless Edge, same layout sizes). Dialogs fade in. Not run on the keyboard since, the hardware code did not change.

**2026-12-25 · Bluetooth writes.** [HW] Full read 13 s and identical to the USB-C backup apart from lighting byte `0E`. Apply of lighting, base keymap and per-key colors 15 s, only the expected bytes changed. PgDn typed `A` and FN + PgDn typed `C`. A cancel mid-write and a full restore (23 s) both ended with identical bytes. Byte `0E` names the connection: `00` USB-C, `01` 2.4 GHz, `02` Bluetooth.

**2026-12-25 · Sleep timing.** [HW] Set to 3 min over 2.4 GHz, the keyboard sent its offline message 187.5 s after the last key, and the owner saw the lights go off at the same moment.

**2026-12-25 · 2.4 GHz writes.** [HW] Two faults found and fixed. After a write the keyboard leaves old bytes in the unused end of a reply's last chunk. The app demanded zeros there, so it could not verify the write, roll back or even connect ("Nonzero frame padding"). And the link loses single chunks now and then, which cost a 5 s timeout and sometimes a whole block. The query is now repeated every 1.5 s and the replies merged. After that, 6 of 6 full reads passed, about 8 s each. One Apply of lighting, base keymap and per-key colors took 3.2 s and changed only the expected bytes. PgDn typed `A` and FN + PgDn typed `C`. A cancel mid-write and a full restore (14 s) both ended with identical bytes.

**2026-12-25 · Interrupted writes.** [HW] Pulling the cable during a write exposed a hang: Brave never settles a feature report cut off by an unplug, so the app stayed on "Writing FN1 keymap" for over a minute. A reload during a write also left half-saved settings with no warning. Now a disconnect ends the write at once, a USB report that takes 5 s counts as failed, and the backup to return to is remembered per connection until the write is finished. The next Connect then offers the restore. After the fix, on the owner's keyboard with each write report delayed by 0.9 s: a reload mid-write was brought up on the next Connect and restored, a pull mid-write asked for a restore within 3 s, and Restore Backup gave identical bytes. Lighting, both keymaps and per-key colors survived a power off. The remembered backup is not offered when connecting over a different connection.

**2026-12-25 · Automated USB-C run.** [HW] A script pressed the app's own buttons in Brave against the owner's keyboard, reloaded the page and read everything again after each Apply. Debounce changed only `03` (`02` to `03`), sleep 5 to 3 min only `18` (`0A` to `06`). PgDn to `A`, Back and Forward changed only that key's bytes, and the owner's presses arrived as `A`, button 3 and button 4 with clean releases. A macro (A, B, 120 ms steps) played exactly 3 times, repeated while held, and repeated until stopped, at 116 to 122 ms per step with no stuck key. That proves the key-up flag. A cancel after lighting had been written restored it, and a fresh read was identical. Restoring the first backup gave identical bytes, apart from the test macro left in memory.

**2026-12-25 · UI improvements.** The owner approved all 11 findings of a UI review. One Review button with change counts on the tabs. Writing is allowed in the review window and locks again on disconnect. Results and failures show in that window. Keycaps show their current function, with a list of changed keys. Grouped actions, colors in use, opt-in paint by typing, one undo step per stroke or drag, arrow keys on the board, a warning about macros on export. The lag came from two places: the side lights redrew the whole board, and a container unit in the stage height restyled every key on each edit. Headless Edge, before and after at 1440×900: GPU process load 56–59% to 9% of a core, one edit about 38–58 ms to 2–10 ms. Windows about 720 px high still take longer. 179 of 179 tests passed. Checked on a simulated keyboard, not yet by the owner.

**2026-12-25 · First USB-C session.** Connect read all blocks and exported a backup. The reversible trial was refused before anything was sent, because the keyboard was in Self-define stored as mode 21 (`09` = 1, `0A` = `15`), which the app wrongly treated as unsafe. The trailer was intact. Mode 21 is now accepted with the Self-define flag. After the fix the owner repeated the trial on the keyboard and reported that it passed. A Self-define brightness Apply (`75`) then worked and survived a power off, as reported by the owner. Rainbow Wave, speed 1 and 4, side light Solid and Off, and the return to Self-define then all passed as separate Applies. So did the palette: red, green, blue and `#FEEED7` on Always On, then Colorful and back to Self-define. Then per-key RGB: G and PgDn painted, erased and restored one Apply at a time.

**2026-12-24 · Battery.** A read-only probe over 2.4 GHz returned `64 01`: the first reading on battery. It also caught two messages the keyboard sends on its own, online (`02 01`) and battery (`05 64 01`). The app now refreshes the level while in use instead of once per sync, and shows no number until it has read one. The probe was a separate script. The page itself has not been tested on hardware.

**2026-12-24 · Audit and rewrite.** Source cut from 518 to about 330 KB with no feature removed. Fixed: sleep times were off by one step or more above 2 min, mouse Back and Forward were swapped, USB-C pages could be sent too fast. Simulation only.

**2026-12-24 · Connect, Apply and recovery UI.** One Connect button for all connections, Apply with backup, read-back and rollback, banners for interrupted work. Side light found at `12` by watching `Fn+RShift`.

**2026-12-24 · First writes.** The one-byte reversible trial passed on all connections. Bluetooth reads needed repeated queries with shifting gaps, because its transmit queue drops chunks.

**2026-12-24 · Full reads.** Every block read on USB-C and 2.4 GHz. Matrix and palette replies turned out shorter over radio. An 11-preset sweep confirmed the brightness, speed and color bytes.

**2026-12-23 · Lighting layout.** A 21-preset sweep over 2.4 GHz proved brightness at `38 + 2×mode`, Self-define brightness at `75` and the Off flag at `38`.

**2026-12-22 · Editor and codecs.** v0.5 editor, offline codecs for all connections, continuous mapper. Vendor driver analyzed with two decompilers and cross-checked.

**2026-12-21 to 22 · Reading works.** Identity and lighting read in the browser over 2.4 GHz. Three scans with six matching reads, wake from sleep and recovery after unplugging the receiver.
