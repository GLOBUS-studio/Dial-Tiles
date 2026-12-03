# Dial Tiles — Chrome Extension

Visual bookmark manager that replaces the new tab page with a fast, quiet tile grid.
Redesigned in the GLOBUS.studio visual language: ink, red accent, Manrope / Montserrat,
subtle grid, generous spacing.

![Dial Tiles — light theme](docs/screenshot.png)

Dark theme: [docs/screenshot-dark.png](docs/screenshot-dark.png) · Settings: [docs/screenshot-settings.png](docs/screenshot-settings.png) · Popup: [docs/screenshot-popup.png](docs/screenshot-popup.png)

---

## Features

- Tile-based bookmarks with favicons from Chrome's local cache (no third-party requests)
- Command bar: search across names and URLs, `/` to focus
- Add / edit in a focused modal, `Ctrl+K` from anywhere
- Multiple groups (pill tab bar) with unlimited tiles per group
- Drag & drop reordering within a group
- Auto / Light / Dark theme (system preference + manual override + quick toggle)
- Settings sheet: theme, language, grid size, gap, import / export
- Export / Import (JSON, schema v2) with Replace or Merge modes
- Replace import asks for confirmation and rolls back on a failed write
- Undo tile deletion (5-second window; deletion is saved immediately)
- EN / RU / DE interface
- Keyboard-accessible, visible focus states, reduced-motion support
- Self-contained: bundled WOFF2 fonts, no external CSS/JS

---

## Installation (developer mode)

1. Open `chrome://extensions/`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked** → select this folder (`Chrome-Dial/`)
4. Open a new tab — Dial Tiles appears instead of the default page

> After editing source files, click the ↺ **Update** button on `chrome://extensions/` and reload any open Dial tabs.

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

## Storage

Uses `chrome.storage.sync` — data is synced across all signed-in Chrome devices.
The only permissions are `storage` (tiles and settings) and `favicon` (local favicon cache).

| Key | Content |
|---|---|
| `groups_meta` | `[{id, name}]` — group order and names |
| `group_<id>` | `TileObject[]` — tiles for that group |
| `theme` | `'auto' \| 'light' \| 'dark'` |
| `gridSize` / `gridGap` | `'small' \| 'medium' \| 'large'` |
| `lang` | `'en' \| 'ru' \| 'de'` |

**Limits:** 80 tiles per group · ~12 groups · 8 192 bytes per storage key.
Quota checks count UTF-8 bytes, so Cyrillic names and non-ASCII URLs are measured correctly.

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
  "exportDate": "2026-03-31T00:00:00.000Z"
}
```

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

Fonts live in `fonts/` (latin + cyrillic subsets) and are loaded with `@font-face`.
Theme tokens are in `styles.css`; no build step is required.

---

## Tests (not part of CI)

The `tests/` folder is a local-only Playwright harness. It is **not** wired into CI and is
not loaded by the extension.

```powershell
cd tests
npm install
npx playwright test
```

What is covered: rendering, add / edit / delete + undo, search, groups, grid / theme /
language settings, import, keyboard shortcuts, popup. `tests/regressions.spec.js` adds
quota and failed-write handling, import confirmation / rollback, multi-tab storage sync,
favicon source, drag rules and pluralization.

`tests/mock-chrome.js` provides an in-memory `chrome.storage.sync` mock so the UI can run
on a plain static server. It can also simulate a failed or partial write for regression
tests: set `window.__DIAL_FAIL_NEXT_SET__` or `window.__DIAL_FAIL_NEXT_SET_AFTER_WRITE__`.

To preview manually:

```powershell
cd tests
node serve.mjs   # http://127.0.0.1:4173/dial.html
```

---

## Screenshots

The capture script lives in `tools/` and uses the same mock storage:

```powershell
cd tests && npm install   # once
cd ..
node tools/screenshot.mjs
```

It writes `docs/screenshot.png`, `docs/screenshot-dark.png`, `docs/screenshot-settings.png`
and `docs/screenshot-popup.png`.

---

## Tech stack

Vanilla JS (ES2020+) · HTML5 · CSS3 Custom Properties · bundled WOFF2  
Manifest V3 · No bundler · No runtime npm · No external dependencies  
Playwright is a dev-only dependency inside `tests/`.
