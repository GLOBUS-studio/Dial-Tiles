# Dial Tiles — Chrome Extension

Visual bookmark manager that replaces the new tab page with a customisable tile grid.

---

## Features

- Tile-based bookmarks with auto-loaded favicons
- Multiple groups (tab bar) with unlimited tiles per group
- Drag & drop reordering within a group
- Auto/Light/Dark theme (system preference + manual override)
- Full-text search across tile names and URLs
- Export / Import (JSON, schema v2) with Replace or Merge modes
- Undo tile deletion (5-second window)
- EN / RU / DE interface
- Fully keyboard-accessible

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
| `Ctrl+K` / `Cmd+K` | Focus the "Add tile" name field |
| `Escape` | Cancel tile editing |
| `Tab` | Navigate between tiles |
| `Enter` / `Space` | Open focused tile in new tab |
| `E` | Start editing the focused tile |
| `Delete` / `Backspace` | Delete the focused tile (with confirm) |
| `Arrow keys` | Move focus between tiles |
| `Ctrl+Shift+D` | Open the extension popup |

---

## Storage

Uses `chrome.storage.sync` — data is synced across all signed-in Chrome devices.

| Key | Content |
|---|---|
| `groups_meta` | `[{id, name}]` — group order and names |
| `group_<id>` | `TileObject[]` — tiles for that group |
| `theme` | `'auto' \| 'light' \| 'dark'` |
| `gridSize` / `gridGap` | `'small' \| 'medium' \| 'large'` |
| `lang` | `'en' \| 'ru' \| 'de'` |

**Limits:** 80 tiles per group · ~12 groups · 8 192 bytes per storage key.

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

## Tech stack

Vanilla JS (ES2020+) · HTML5 · CSS3 Custom Properties  
Manifest V3 · No bundler · No npm · No external dependencies