# Publishing Dial Tiles to the Chrome Web Store

This is the practical checklist for this repository. The extension itself is in
`extension/`; everything else is development tooling or documentation.

## 1. Build the package

```bash
cd tests
npm install
npm run package
```

The script creates `dist/dial-tiles-<version>.zip` with `manifest.json` at the
zip root and validates that the archive has no extra `extension/` folder. Bump
`version` in `extension/manifest.json` before every store upload; Chrome rejects
a version that was already submitted.

Manual alternative:

```powershell
cd extension
Compress-Archive -Path * -DestinationPath ..\dial-tiles-2.4.zip -Force
```

## 2. Store assets

Regenerate all store images from the real UI:

```bash
node tools/store-assets.mjs
```

| Asset | Path | Size | Required |
|---|---|---|---|
| Store icon | `docs/store/store-icon-128.png` | 128x128 PNG | Yes |
| Screenshot, light | `docs/store/screenshot-light-1280x800.png` | 1280x800 | At least 1 |
| Screenshot, dark | `docs/store/screenshot-dark-1280x800.png` | 1280x800 | Optional |
| Screenshot, settings | `docs/store/screenshot-settings-1280x800.png` | 1280x800 | Optional |
| Small promo tile | `docs/store/promo-440x280.png` | 440x280 | Recommended |
| Marquee | `docs/store/marquee-1400x560.png` | 1400x560 | Optional |

Chrome requires 1 to 5 screenshots at 1280x800 or 640x400, full bleed with
square corners. The generated screenshots already match those rules. The 440x280
promo tile improves how the listing looks in the store.

## 3. Listing copy

**Name:** Dial Tiles

**Short description (under 132 characters):**

> A quiet visual speed dial for your new tab: bookmarks, groups and search, synced with Chrome.

**Detailed description:**

> Dial Tiles replaces the new tab page with a calm grid of the sites you actually use.
>
> - Add, edit and delete bookmarks as tiles
> - Search across names and URLs from the command bar
> - Organise tiles into groups
> - Drag to reorder tiles
> - Light, dark and system theme
> - Small, medium and large grids with adjustable spacing
> - Open tiles in the current tab or a new one
> - Export and import backups as JSON
> - 11 interface languages with automatic detection
>
> Bookmarks and settings stay in Chrome sync. There are no analytics, no ads and
> no third-party favicon services. The extension has only two permissions:
> storage and favicon.
>
> Dial Tiles is open source:
> https://github.com/GLOBUS-studio/Chrome-Dial

**Category:** Productivity

**Language:** English. Add localized listings later if you want more reach.

## 4. Privacy practices

### Single purpose

> Dial Tiles replaces the new tab page with a visual bookmark speed dial.

### Permission justifications

- `storage`: Stores bookmark tiles, groups and preferences in
  `chrome.storage.sync` so they follow the user across signed-in Chrome devices.
- `favicon`: Displays site icons from Chrome's local favicon cache. Default
  tiles use small icons bundled with the extension. No third-party favicon
  service is contacted.

There are no host permissions.

### Data use answers

- The extension does not send bookmark data or settings to the developer.
- Bookmark names, URLs, group names and settings are stored locally and in
  Chrome sync, managed by Chrome.
- No analytics, advertising, tracking pixels or remote code.
- The developer does not sell or share user data.
- Limited Use certification can be accepted, because the extension only uses
  stored data to provide the bookmark speed dial.

### Privacy policy URL

Use a public URL to `docs/privacy.html` after enabling GitHub Pages for the
`docs/` folder, for example:

```text
https://globus-studio.github.io/Chrome-Dial/privacy.html
```

## 5. Submit

1. Open the Chrome Web Store Developer Dashboard.
2. Register the developer account. The fee is one-time, currently $5, and
   2-Step Verification is required.
3. Complete the publisher profile, contact email and trader declaration.
4. Click **Add new item** and upload the zip from `dist/`.
5. Fill in Store listing, Privacy and Distribution.
6. Choose visibility, regions and free pricing.
7. Leave Test instructions empty; the extension has no login.
8. Submit for review.

New developer accounts have a default publishing limit of two extensions. Review
usually takes a few days, but can take several weeks for a first submission.
After approval you can publish immediately or defer for up to 30 days.

## 6. Updates and maintenance

- Bump `version` in `extension/manifest.json` for every upload.
- Keep the description, screenshots and privacy answers aligned with the code.
- Run `npm run check` and `npx playwright test` before packaging.
- Regenerate store assets if the UI changes.
- Reply to reviews and watch the publisher email for policy notices.

## 7. Avoid common rejections

- Do not add remote code, `eval` or scripts loaded from a server.
- Do not request permissions the extension does not use.
- Do not keyword-stuff the listing with unrelated brands.
- Do not show features in screenshots that are not in the build.
- Make sure the privacy policy and the privacy fields describe the same behavior.
