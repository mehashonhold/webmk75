<div align="center">

<img src="public/favicon.svg" width="88" alt="">

# WebMK75

**Configure your LINGBAO MK75 keyboard from the browser.**

[![Open the app](https://img.shields.io/badge/Open_the_app-ffae4c?style=for-the-badge)](https://webmk75.pages.dev)
[![Version 0.67 beta](https://img.shields.io/badge/version-0.67_beta-75c6b7?style=for-the-badge&labelColor=323539)](docs/status.md)
[![License GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-75c6b7?style=for-the-badge&labelColor=323539)](LICENSE)

<img src="docs/images/board.webp" width="100%" alt="The keyboard preview playing live effects in the four keycap colorways">

</div>

WebMK75 replaces the LINGBAO Windows app with a web page. There is nothing to install and no account. Your profiles, macros and backups stay in your browser.

It works over USB-C, the 2.4 GHz receiver and Bluetooth.

## Get started

1. Quit the LINGBAO app.
2. Open [webmk75.pages.dev](https://webmk75.pages.dev) in desktop Chrome or Edge.
3. Click **Connect** and choose your keyboard. Connecting only reads your settings, and it saves a backup in the browser.
4. Export that backup to a file before your first change. It is under **Settings**, **Backups and diagnostics**.
5. Edit, click **Apply**, and allow writing when the app asks.

## What you can change

<table>
<tr>
<td width="50%"><img src="docs/images/lighting.webp" alt="Lighting tab with 18 effects, brightness, speed and side light"></td>
<td width="50%"><img src="docs/images/per-key-rgb.webp" alt="Per-key RGB tab with a painted keyboard"></td>
</tr>
<tr>
<td valign="top"><b>Lighting</b><br>Choose from 18 built-in effects and set their color, speed and brightness. You can also control the side light, which the LINGBAO app cannot.</td>
<td valign="top"><b>Per-key RGB</b><br>Drag across the board to paint keys, or press them on your keyboard to paint them.</td>
</tr>
<tr>
<td><img src="docs/images/keymap.webp" alt="Keymap tab with the list of key actions"></td>
<td><img src="docs/images/macros.webp" alt="Macro editor with a timeline of steps"></td>
</tr>
<tr>
<td valign="top"><b>Keymap</b><br>Assign keys, shortcuts, media, mouse and macro actions on the base, FN1 and FN2 layers.</td>
<td valign="top"><b>Macros</b><br>Build up to 100 macros step by step and simulate them on the page before you apply them.</td>
</tr>
<tr>
<td><img src="docs/images/live.webp" alt="Live tab with effects that play from the page"></td>
<td><img src="docs/images/performance.webp" alt="Performance tab with debounce, sleep and a key tester"></td>
</tr>
<tr>
<td valign="top"><b>Live</b><br>Play effects from the page, follow your music, or preview a draft on the keys. Nothing is saved to the keyboard.</td>
<td valign="top"><b>Performance</b><br>Set debounce and wireless sleep, and test each key.</td>
</tr>
</table>

<sub>The screenshots show the simulated keyboard from the test suite.</sub>

The header shows the battery level, which the LINGBAO app hides. You can keep several profiles, undo edits, and import or export profiles as JSON.

## How Apply protects your settings

The app cannot write to the keyboard until you allow it. It locks writing again when the keyboard disconnects.

When you click Apply, the app does this:

1. It saves a backup of your current settings.
2. It writes only the settings you changed.
3. It reads them back and compares every byte.
4. If anything differs, it restores the backup and checks that too.

The app never sends the factory reset or firmware update commands. [Safety](docs/safety.md) lists every rule and how to recover.

## What has been tested

These are results from one real MK75.

| | USB-C | 2.4 GHz | Bluetooth |
|---|---|---|---|
| Read all settings | Tested | Tested | Tested |
| Apply lighting, per-key colors and keymap | Tested | Tested | Tested |
| Apply macros | Tested | Tested | Restore only |
| Apply edits automatically | Not yet | Tested | Not yet |
| Save the FN2 layer | Not yet | Tested | Not yet |
| Live effects | On the page only | Colors not checked yet | On the page only |

The app sends live effects over 2.4 GHz, but nobody has compared the colors on the keys. Holding a key to open FN2 and playing real music have not been tried yet. [Status](docs/status.md) has the dates and all known gaps, and the [roadmap](docs/roadmap.md) lists what comes next.

## Run it yourself

You need Node 24 or newer.

```sh
npm ci
npm run dev
```

Open <http://127.0.0.1:5173>. The browser stores profiles and backups separately for each address, so export them to move them between your copy and the website.

## Contribute

Run `npm test` and `npm run build` before you open a pull request. The tests use a simulated keyboard, so you do not need an MK75.

| Read | For |
|---|---|
| [Protocol](docs/protocol.md) | The commands and data layouts the keyboard uses |
| [Safety](docs/safety.md) | The rules for any code that writes |
| [Testing](docs/testing.md) | Setup and the hardware checklist |
| [Patch backlog](docs/patch-backlog.md) | Measured fixes that nobody has built yet |

If you own an MK75, a report of what works over your connection helps. [Open an issue](https://github.com/MeHashOnHold/webmk75/issues) with your connection type and what you saw.

## License

[GPL-3.0](LICENSE). WebMK75 is not affiliated with LINGBAO. Use it at your own risk.
