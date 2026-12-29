# Roadmap

Launch goal: v0.6, a full replacement for the vendor driver on the MK75, over all three connections. Extras come after launch. Evidence lives in [status](status.md).

| Stage | Done when | State |
|---|---|---|
| 1. Identify the receiver | Vendor collection, model tag and checksum confirmed | Done |
| 2. Browser inspection | WebHID picker and two matching lighting reads | Done |
| 3. Read reliability | Repeat scans, wake, unplug and reconnect | Done on 2.4 GHz rev 3001 |
| 4. Lighting | Mapped, then applied and kept after a power cycle | Done. Power cycle checked on USB-C |
| 5. Editor and profiles | Drafts, undo, diff, restore points, import and export | Done |
| 6. Keys and macros | Remap, FN1, wheel and macros verified on hardware | Remaps and storing macros passed on all connections, FN1 on both radio ones, playing macros on USB-C. Wheel not tried |
| 7. Other connections | USB-C and Bluetooth configure the keyboard | Done |
| 8. Launch | Everything under "Before launch" | Done, v0.6 beta |
| 9. Extras | Each item under "After launch" | Started in v0.67 |

## Before launch
1. ~~Pass the [hardware checklist](testing.md#hardware-checklist) on all three connections.~~ Passed 2026-12-25. Small gaps are listed in [status](status.md#known-gaps).
2. ~~Remove preview leftovers, set the version, point the footer at the repository, use relative asset paths.~~ Done 2026-12-25.
3. ~~Final pass on speed and animations.~~ Done 2026-12-25.
4. ~~First commit and public GitHub repository `MeHashOnHold/webmk75`.~~ Done 2026-12-25.
5. ~~HTTPS hosting.~~ Live at <https://webmk75.pages.dev> since 2026-12-25 (Cloudflare Pages, builds every push to `main`, needs `NODE_VERSION=24`).

## After launch
Agreed with the owner on 2026-12-24. They will be built, but do not block launch. Version 1.0 comes after polishing with real use.

- **Battery check:** seen falling from 94% to 92% on 2.4 GHz (2026-12-27). USB-C and Bluetooth are left.
- **Hardware gaps** listed in [status](status.md#known-gaps).
- **Dynamic effects:** built in v0.67 for 2.4 GHz. The colors on the keys match the page (2026-12-29). Effects the page streams to the keyboard. The vendor driver has nine modes (static, stars, snow, breathing, shrink, aspect, follow, rotating, none).
- **Music lighting:** built in v0.67, not yet seen with real sound. Needs an explicit audio source and stops when capture ends.
- **Live hardware preview** of lighting edits: built in v0.67 as "My draft" on the Live tab. Same streaming command (`88`), shown to store nothing on 2.4 GHz. Left: Bluetooth, and USB write `08`.
- **Hidden settings:** the FN2 layer is in v0.67. Left: tap time (`16`), the Tap layer and further lighting bytes, all with unknown meaning.
- ~~**README:** a fancier page with screenshots.~~ Done.
- **Browser equivalents** of vendor extras, such as launching programs, where possible.

Out of scope: firmware flashing, factory reset from the app, a local helper program.
