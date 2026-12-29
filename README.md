<div align="center">

<img src="public/favicon.svg" width="88" alt="">

# WebMK75

**Configure your LINGBAO MK75 keyboard from the browser.**

[![Open the app](https://img.shields.io/badge/Open_the_app-ffae4c?style=for-the-badge)](https://webmk75.pages.dev)
[![Version 0.67 beta](https://img.shields.io/badge/version-0.67_beta-75c6b7?style=for-the-badge&labelColor=323539)](docs/status.md)
[![License GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-75c6b7?style=for-the-badge&labelColor=323539)](LICENSE)

<img src="docs/images/board.webp" width="100%" alt="The keyboard preview playing live effects in the four keycap colorways">

</div>

WebMK75 is a web page that replaces the LINGBAO Windows app. You don't install anything or make an account, and your profiles, macros and backups stay in your browser. It works over USB-C, the 2.4 GHz receiver and Bluetooth.

## Get started

1. Quit the LINGBAO app.
2. Open [webmk75.pages.dev](https://webmk75.pages.dev) in desktop Chrome or Edge.
3. Click **Connect** and choose your keyboard. This only reads your settings and saves a backup of them in the browser.
4. Before your first change, export that backup to a file from **Settings**, **Backups and diagnostics**.
5. Edit, click **Apply**, and allow writing when the app asks.

## What you can change

<table>
<tr>
<td width="50%"><img src="docs/images/lighting.webp" alt="Lighting tab with 18 effects, brightness, speed and side light"></td>
<td width="50%"><img src="docs/images/per-key-rgb.webp" alt="Per-key RGB tab with a painted keyboard"></td>
</tr>
<tr>
<td valign="top"><b>Lighting</b><br>Pick one of 18 built-in effects and set its color, speed and brightness. You can control the side light too, which the LINGBAO app can't do.</td>
<td valign="top"><b>Per-key RGB</b><br>Drag across the board to paint keys, or press them on your keyboard to paint them.</td>
</tr>
<tr>
<td><img src="docs/images/keymap.webp" alt="Keymap tab with the list of key actions"></td>
<td><img src="docs/images/macros.webp" alt="Macro editor with a timeline of steps"></td>
</tr>
<tr>
<td valign="top"><b>Keymap</b><br>Assign keys, shortcuts, media, mouse and macro actions on the base, FN1 and FN2 layers.</td>
<td valign="top"><b>Macros</b><br>Build up to 100 macros step by step, and try them on the page before you apply them.</td>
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

You also get the battery level in the header, which the LINGBAO app hides. You can undo edits, keep several profiles, and import or export them as JSON.

## How Apply protects your settings

The app can't write to the keyboard until you allow it, and it locks writing again when the keyboard disconnects. When you click **Apply**, it:

1. Saves a backup of your current settings.
2. Writes only the settings you changed.
3. Reads them back and compares every byte.
4. Restores the backup if anything differs, and checks that too.

It never sends the factory reset or firmware update commands. [Safety](docs/safety.md) has the full list of rules and what to do if something goes wrong.

## What has been tested

I've only tested the app on one keyboard, my own MK75. After each change, the app read the settings back from the keyboard to check them.

| | USB-C | 2.4 GHz | Bluetooth |
|---|---|---|---|
| Read all settings | Tested | Tested | Tested |
| Apply lighting, colors and keymap | Tested | Tested | Tested |
| Apply macros | Tested | Tested | Tested |
| Save the FN2 layer | Tested | Tested | Tested |
| Apply edits automatically | Tested | Tested | Tested |
| Play live effects on the keys | Page only | Tested | Page only |

"Page only" means the effect plays in the preview and isn't sent to the keyboard. Over 2.4 GHz, the colors on the keys matched the page, and my own lighting came back when I stopped.

I haven't seen music mode follow real music yet. Bluetooth is also slow, so an Apply can take 10 to 25 seconds. [Status](docs/status.md) has the test dates and all known gaps, and the [roadmap](docs/roadmap.md) has what comes next.

## Run it yourself

You need Node 24 or newer.

```sh
npm ci
npm run dev
```

Open <http://127.0.0.1:5173>. Browsers keep separate storage for each address, so your local copy won't see profiles and backups from the website. Export them from one and import them into the other.

## Contribute

Run `npm test` and `npm run build` before you open a pull request. The tests use a simulated keyboard, so you don't need an MK75.

| Read | For |
|---|---|
| [Protocol](docs/protocol.md) | The commands and data layouts the keyboard uses |
| [Safety](docs/safety.md) | The rules for any code that writes |
| [Testing](docs/testing.md) | Setup and the hardware checklist |
| [Patch backlog](docs/patch-backlog.md) | Measured fixes that still need building |

If you do have one, please [open an issue](https://github.com/MeHashOnHold/webmk75/issues) with your connection type and what worked or didn't.

## License

[GPL-3.0](LICENSE). WebMK75 is not affiliated with LINGBAO. Use it at your own risk.
