# Dial Tiles

[![CI](https://github.com/GLOBUS-studio/Chrome-Dial/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/GLOBUS-studio/Chrome-Dial/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Visual bookmark manager that replaces the new tab page with a fast, quiet tile
grid. Redesigned in the GLOBUS.studio visual language: ink, red accent,
Manrope / Montserrat, subtle grid, generous spacing.

![Dial Tiles - light theme](docs/screenshot.png)

Dark theme: [docs/screenshot-dark.png](docs/screenshot-dark.png) · Settings: [docs/screenshot-settings.png](docs/screenshot-settings.png) · Popup: [docs/screenshot-popup.png](docs/screenshot-popup.png)

---

## Features

- Tile-based bookmarks with bundled default icons and Chrome's local favicon cache (no third-party requests)
- Command bar: search across names and URLs, `/` to focus
- Add / edit in a focused modal, `Ctrl+K` from anywhere
- Multiple groups (pill tab bar) with unlimited tiles per group
- Drag & drop reordering within a group
- Auto / Light / Dark theme (system preference + manual override + quick toggle)
- Settings sheet: theme, language, grid size, gap, open mode, import / export
- Useful default tiles on a fresh install: Google, Gmail, Wikipedia, GitHub, ChatGPT, Claude, Reddit
- Choose whether tiles open in the same tab or in a new one
- 11 interface languages with automatic detection: EN, RU, UK, DE, ES, PT, FR, PL, TR, IT, ID
- Export / Import (JSON, schema v2) with Replace or Merge modes
- Replace import asks for confirmation and rolls back on a failed write
- Undo tile deletion (5-second window; deletion is saved immediately)
- Keyboard-accessible, visible focus states, reduced-motion support
- Self-contained: bundled WOFF2 fonts, no external CSS/JS
- Manifest V3 · no bundler · no runtime npm dependencies

---

## Installation (developer mode)

1. Open `chrome://extensions/`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked** → select the `extension/` folder
4. Open a new tab - Dial Tiles appears instead of the default page

> After editing source files, click the ↺ **Update** button on `chrome://extensions/` and reload any open Dial tabs.
> To publish, zip the contents of `extension/` - that is the complete unpacked add-on.

---

## Keyboard shortcuts

| Key | Action |
|---|---|
| `Ctrl+K` / `Cmd+K` | Open the "Add tile" modal |
| `/` | Focus search |
| `Escape` | Close modal / clear search / cancel editing |
| `Tab` | Navigate between tiles and controls |
| `Enter` / `Space` | Open focused tile in a new tab |
| `E` | Edit the focused tile |
| `Delete` / `Backspace` | Delete the focused tile (with confirm) |
| `Arrow keys` | Move focus between tiles |
| `Ctrl+Shift+D` | Open the extension popup |

---

## Development

There is no build step: Chrome loads the files from `extension/` directly.

```powershell
# Unit / UI tests (Playwright)
cd tests
npm install
npm run check     # locales, manifest and icons sanity check
npx playwright test

# Preview the UI in a normal browser with mocked storage
cd tests
node serve.mjs   # http://127.0.0.1:4173/dial.html
```

The test harness lives in `tests/` and is not loaded by the extension. CI runs
the same suite on every push to `main` and on pull requests (see
`.github/workflows/ci.yml`).

To preview manually, `tests/serve.mjs` serves the `extension/` folder and
`tests/mock-chrome.js` provides an in-memory `chrome.storage.sync` mock. It can
also simulate a failed or partial write: set `window.__DIAL_FAIL_NEXT_SET__` or
`window.__DIAL_FAIL_NEXT_SET_AFTER_WRITE__`.

### Project structure

```
extension/             Unpacked add-on - load this folder in Chrome
  manifest.json        Manifest V3 entry point
  dial.html / dial.js  New tab page
  popup.html / popup.js Toolbar popup
  styles.css           Design tokens and all UI styles
  i18n.js              Translation engine (auto-detect, plurals, DOM binding)
  locales/             UI translations, one readable file per language
  _locales/            Extension name / description per Chrome locale
  icons/               Generated app icons + bundled default favicons
  fonts/               Bundled WOFF2 subsets
docs/                  README screenshots
docs/store/            Chrome Web Store screenshots and promo images
docs/privacy.html      Public privacy policy page
STORE.md               Chrome Web Store publishing checklist
tests/                 Playwright harness (dev only)
tools/                 Screenshot/store scripts, repo checks, packaging
```

---

## Adding a language

1. Copy `extension/locales/en.js` to `extension/locales/<code>.js` and translate the values.
2. Add the file to `extension/locales/index.js`.
3. Add `extension/_locales/<code>/messages.json` for the Chrome extension metadata.

No build step or other code changes are required. `extension/locales/en.js` is the
reference dictionary - keep the same keys in every locale. See
[CONTRIBUTING.md](CONTRIBUTING.md) for details.

The interface language is detected from Chrome / the browser on first run. If
the user picks a language explicitly, that choice is saved to
`chrome.storage.sync` and used on every device.

---

## Storage

Uses `chrome.storage.sync` - data is synced across all signed-in Chrome devices.
The only permissions are `storage` (tiles and settings) and `favicon` (local
favicon cache).

| Key | Content |
|---|---|
| `groups_meta` | `[{id, name}]` - group order and names |
| `group_<id>` | `TileObject[]` - tiles for that group |
| `theme` | `'auto' \| 'light' \| 'dark'` |
| `gridSize` / `gridGap` | `'small' \| 'medium' \| 'large'` |
| `openInNewTab` | `true` (default) opens a tile in a new tab, `false` in the current tab |
| `lang` | `'en' \| 'ru' \| 'uk' \| 'de' \| 'es' \| 'pt' \| 'fr' \| 'pl' \| 'tr' \| 'it' \| 'id'` (absent until the user picks one) |

**Limits:** 80 tiles per group · ~12 groups · 8 192 bytes per storage key.
Quota checks count UTF-8 bytes, so Cyrillic names and non-ASCII URLs are
measured correctly.

---

## Export format (schema v2)

```json
{
  "schemaVersion": 2,
  "groups": [
    { "id": "default", "name": "General", "tiles": [{ "name": "…", "url": "…" }] }
  ],
  "gridSize": "medium",
  "gridGap":  "medium",
  "openInNewTab": true,
  "exportDate": "2026-03-31T00:00:00.000Z"
}
```

---

## Privacy

No analytics, no tracking, no third-party favicon service. Bookmarks and
settings stay in Chrome sync. Read the full [privacy policy](PRIVACY.md) or the
[published policy page](docs/privacy.html).

---

## Design system

| Token | Value |
|---|---|
| Ink | `#182735` / `#101820` |
| Accent | `#EA4335` |
| Surface | `#F6F7F8` |
| Border | `#DDE1E6` |
| Radius | 20px cards · 12px fields · 10px buttons |
| Fonts | Manrope 600/700 · Montserrat 400/500/600/700 |

Fonts live in `fonts/` (latin + cyrillic subsets) and are loaded with
`@font-face`. Theme tokens are in `styles.css`; no build step is required.

---

## Screenshots

The capture script lives in `tools/` and uses the same mock storage:

```powershell
cd tests && npm install   # once
cd ..
node tools/screenshot.mjs
```

It writes `docs/screenshot.png`, `docs/screenshot-dark.png`,
`docs/screenshot-settings.png` and `docs/screenshot-popup.png`.

For the Chrome Web Store, generate the required 1280x800 screenshots and promo
images:

```powershell
node tools/store-assets.mjs
```

They are written to `docs/store/`. See [STORE.md](STORE.md) for the full
publishing checklist, listing copy and privacy answers.

---

## Publishing

Package the extension for the Chrome Web Store:

```powershell
cd tests
npm run package
```

The archive is written to `dist/dial-tiles-<version>.zip`. Store screenshots,
listing copy, permission justifications and the publishing checklist are in
[STORE.md](STORE.md).

---

## License

MIT © 2026 GLOBUS.studio (Yevhen Leonidov). See [LICENSE](LICENSE).
