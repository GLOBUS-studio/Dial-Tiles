# Contributing

Thanks for taking the time to improve Dial Tiles.

## Before you start

- Open an issue for larger changes so the direction can be discussed first.
- Keep pull requests focused: one fix or feature per PR.
- The extension is plain HTML/CSS/JS. There is no build step and no runtime
  dependencies - please keep it that way.

## Local setup

```bash
# 1. Load the extension
#    chrome://extensions/ -> Developer mode -> Load unpacked -> select extension/

# 2. Install the test harness (once)
cd tests
npm install

# 3. Run the tests
npx playwright test

# 4. Check that locales, manifest and icons are consistent
npm run check

# 5. Or preview the UI in a normal browser
node serve.mjs   # http://127.0.0.1:4173/dial.html
```

After changing source files, press the reload button on `chrome://extensions/`
and refresh any open Dial tabs.

CI runs the same Playwright suite on every push to `main` and on pull requests.

## Adding or updating a translation

1. Copy `extension/locales/en.js` to `extension/locales/<code>.js` and translate
   the values. Keep every key - `extension/locales/en.js` is the reference
   dictionary.
2. Add the file to `extension/locales/index.js`. The order there is the order
   shown in the language select.
3. Add `extension/_locales/<code>/messages.json` for the extension name and
   description shown by Chrome (`extension/manifest.json` uses
   `__MSG_appName__`). Chrome may use a regional folder for some languages,
   e.g. `extension/_locales/pt_BR` for `pt`; add the mapping to `CHROME_LOCALE`
   in `tools/check-locales.mjs`.

The interface language is detected from Chrome / the browser on first run.
A language the user picks explicitly is saved to `chrome.storage.sync`.

## Pull request checklist

- [ ] `npm run check` passes in `tests/`
- [ ] `npx playwright test` passes in `tests/`
- [ ] New UI strings are added to every file in `extension/locales/`
- [ ] No long dashes (em/en) in text - use a hyphen or punctuation
- [ ] No new external dependencies or remote assets
- [ ] Screenshots in `docs/` were regenerated if the visual design changed
      (`node tools/screenshot.mjs`)
- [ ] Store assets in `docs/store/` were regenerated if the UI changed
      (`node tools/store-assets.mjs`)
- [ ] `npm run package` produces a valid zip in `dist/`
