/**
 * Repo sanity check: keeps translations, manifest and icons consistent.
 *
 * Usage:
 *   node tools/check-locales.mjs
 *
 * Runs in CI before the Playwright suite (it takes milliseconds).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// The unpacked extension lives in extension/; locales and manifest are there.
const root = path.join(repoRoot, 'extension');
const localesDir = path.join(root, 'locales');
const errors = [];

const files = readdirSync(localesDir)
  .filter(name => /^[a-z]{2}(?:-[A-Z]{2})?\.js$/.test(name))
  .sort();

// Chrome uses region-specific folders for some languages.
const CHROME_LOCALE = { pt: 'pt_BR' };

const dictionaries = {};
for (const file of files) {
  const source = readFileSync(path.join(localesDir, file), 'utf8');
  let captured = null;
  try {
    new Function('registerLocale', source)((code, name, dictionary) => {
      captured = { code, name, dictionary };
    });
  } catch (error) {
    errors.push(`${file}: ${error.message}`);
    continue;
  }
  if (!captured) {
    errors.push(`${file}: registerLocale() was not called`);
    continue;
  }
  dictionaries[file] = captured;

  const chromeCode = CHROME_LOCALE[captured.code] || captured.code;
  const messages = path.join(root, '_locales', chromeCode, 'messages.json');
  if (!existsSync(messages)) {
    errors.push(`${file}: missing _locales/${chromeCode}/messages.json`);
  } else {
    try {
      JSON.parse(readFileSync(messages, 'utf8'));
    } catch (error) {
      errors.push(`_locales/${chromeCode}/messages.json: ${error.message}`);
    }
  }
}

const reference = dictionaries['en.js'];
if (!reference) {
  errors.push('locales/en.js is required (reference dictionary)');
} else {
  const referenceKeys = Object.keys(reference.dictionary).sort();
  for (const [file, { dictionary }] of Object.entries(dictionaries)) {
    const keys = Object.keys(dictionary).sort();
    const missing = referenceKeys.filter(key => !keys.includes(key));
    const extra = keys.filter(key => !referenceKeys.includes(key));
    if (missing.length) errors.push(`${file}: missing keys: ${missing.join(', ')}`);
    if (extra.length) errors.push(`${file}: extra keys: ${extra.join(', ')}`);
  }
}

const indexSource = readFileSync(path.join(localesDir, 'index.js'), 'utf8');
for (const file of files) {
  if (!indexSource.includes(`locales/${file}`)) {
    errors.push(`locales/index.js does not list ${file}`);
  }
}
for (const match of indexSource.matchAll(/['"]locales\/([^'"]+\.js)['"]/g)) {
  if (!existsSync(path.join(localesDir, match[1]))) {
    errors.push(`locales/index.js points to missing ${match[1]}`);
  }
}

try {
  const manifest = JSON.parse(readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  for (const [size, relative] of Object.entries(manifest.icons || {})) {
    if (!existsSync(path.join(root, relative))) {
      errors.push(`manifest.json: icon ${size} is missing (${relative})`);
    }
  }
  if (manifest.default_locale &&
      !existsSync(path.join(root, '_locales', manifest.default_locale, 'messages.json'))) {
    errors.push(`manifest.json: default_locale ${manifest.default_locale} has no messages.json`);
  }
} catch (error) {
  errors.push(`manifest.json: ${error.message}`);
}

// Guard against long dashes (em, en, horizontal bar) sneaking back into copy.
const BINARY_FILE = /\.(?:png|jpe?g|gif|webp|ico|woff2?|zip)$/i;
const LONG_DASHES = [0x2014, 0x2013, 0x2015];
try {
  const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: repoRoot, encoding: 'utf8' })
    .split('\0')
    .filter(Boolean);
  for (const file of tracked) {
    if (BINARY_FILE.test(file)) continue;
    const text = readFileSync(path.join(repoRoot, file), 'utf8');
    for (const code of LONG_DASHES) {
      if (text.includes(String.fromCharCode(code))) {
        errors.push(`${file}: contains a long dash (U+${code.toString(16).toUpperCase()})`);
      }
    }
  }
} catch (error) {
  errors.push(`long dash check failed: ${error.message}`);
}

if (errors.length) {
  console.error('Repo check failed:');
  for (const error of errors) console.error(` - ${error}`);
  process.exit(1);
}

console.log(
  `Repo check passed: ${Object.keys(dictionaries).length} languages, ` +
  `${Object.keys(reference.dictionary).length} keys each.`
);
