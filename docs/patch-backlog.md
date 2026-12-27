# Patch backlog

Known improvements that are not built yet. One PR per item. Delete an item when its PR merges.

Numbers come from the performance hunt of 2026-12-26: headless Edge on a 4-thread laptop, medians, trial fixes against the live build. "Simulated" means the virtual keyboard, not the real one.

## Ready to build

| Patch | Today → trial | Notes |
|---|---|---|
| Save one restore point instead of rewriting the list (`ui/profiles.ts`) | 18.5 → 6.5 ms, 50.6 → 15.3 ms on a full profile | |
| Move the side light off the CSS variable it changes 30 times a second (`ui/lighting-engine.ts`, `ui/keyboard.css`) | Renderer load 10 → 5% while animating (upper bound) | The trial broke the side lights |
| Backup checksum with a lookup table (`hardware/backup-vault.ts`) | 10.5 → 3 ms for 15 backups | Same result, nobody would notice |

## Looked at, no gain worth having
Stopping macro reads early: the real keyboard sends only the page asked for, about 0.15 s. Startup and bundle splitting, database size, memory leaks (none found), battery polling, single clicks, the cost of each lighting effect, and Bluetooth Apply with the window in view, which is limited by the keyboard and the safety checks.
