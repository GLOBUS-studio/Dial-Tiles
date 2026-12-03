'use strict';

// Interface translations live in one file per language under locales/.
// Each bundle calls registerLocale(code, displayName, dictionary).
//
// To add a language:
//   1. copy locales/en.js to locales/<code>.js and translate the values;
//   2. add the file to locales/index.js;
//   3. add _locales/<code>/messages.json for the extension name/description.
// No build step and no other changes are required.

const TRANSLATIONS = Object.create(null);
const LANG_NAMES = Object.create(null);

function registerLocale(code, name, dictionary) {
  if (!code || !dictionary || typeof dictionary !== 'object') return;
  TRANSLATIONS[code] = dictionary;
  LANG_NAMES[code] = name || code;
}

let _localeLoadPromise = null;

function localeBundleFiles() {
  const files = typeof window !== 'undefined' ? window.DIAL_LOCALE_FILES : null;
  return Array.isArray(files) && files.length ? files : ['locales/en.js'];
}

// Load every registered locale bundle once, so the language can be switched
// instantly from the settings select without another round trip.
function loadLocaleBundles() {
  if (_localeLoadPromise) return _localeLoadPromise;
  _localeLoadPromise = Promise.all(localeBundleFiles().map(src => new Promise(resolve => {
    const script = document.createElement('script');
    script.src = src;
    // Keep the order of locales/index.js so the language select is stable.
    script.async = false;
    script.onload = () => resolve();
    // A broken translation file must not blank out the whole interface.
    script.onerror = () => resolve();
    document.head.appendChild(script);
  })));
  return _localeLoadPromise;
}

let _currentLang = 'en';

// Pick a plural form index (0 one, 1 few, 2 many/other) for an array-based
// translation. Object-based translations use CLDR categories directly.
function pluralFormIndex(lang, count) {
  try {
    const rule = new Intl.PluralRules(lang).select(Number(count));
    if (rule === 'one') return 0;
    if (rule === 'few') return 1;
    return 2;
  } catch {
    return 0;
  }
}

function pluralCategory(lang, count) {
  try {
    return new Intl.PluralRules(lang).select(Number(count));
  } catch {
    return 'other';
  }
}

// Return translated string for key, substituting $1, $2, ... with args.
// A translation may be:
//   - an array of plural forms (one / few / many), or
//   - an object keyed by CLDR categories: one, few, many, other.
// The form is selected from the first argument, which must be the count.
function t(key, ...args) {
  const dict = TRANSLATIONS[_currentLang] || TRANSLATIONS.en || {};
  const fallback = TRANSLATIONS.en || {};
  let msg = Object.prototype.hasOwnProperty.call(dict, key)
    ? dict[key]
    : (fallback[key] ?? key);
  if (Array.isArray(msg)) {
    const index = pluralFormIndex(_currentLang, args[0]);
    msg = msg[index] ?? msg[msg.length - 1];
  } else if (msg && typeof msg === 'object') {
    const category = pluralCategory(_currentLang, args[0]);
    msg = msg[category] ?? msg.other ?? msg.many ?? msg.few ?? msg.one ?? key;
  }
  args.forEach((arg, i) => {
    // Use a function replacement so `$&`, `$'` and similar sequences
    // inside user-provided values stay literal.
    msg = msg.replace('$' + (i + 1), () => String(arg));
  });
  return msg;
}

// Walk the DOM and apply translations via data attributes:
//   data-i18n              -> textContent
//   data-i18n-placeholder  -> placeholder attribute
//   data-i18n-aria         -> aria-label attribute
//   data-i18n-title        -> title attribute
function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
  });
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    el.title = t(el.getAttribute('data-i18n-title'));
  });
  document.title = t('pageTitle');
  document.documentElement.lang = _currentLang;
}

// Return array of all registered language codes
function getSupportedLanguages() {
  return Object.keys(TRANSLATIONS);
}

// Return human-readable name for a language code
function getLangName(code) {
  return LANG_NAMES[code] || code;
}

function getCurrentLang() {
  return _currentLang;
}

// True when `name` is one of the built-in "General" group names. The default
// group is stored with a translated name, so this lets callers tell an
// automatic name (safe to re-translate) from a name the user typed.
function isDefaultGroupName(name) {
  return Object.keys(TRANSLATIONS).some(code =>
    TRANSLATIONS[code].defaultGroupName === name
  );
}

// Match the browser / Chrome UI language against the bundled translations.
// Falls back to English when there is no bundle for that language.
function detectLanguage() {
  let tag = '';
  try {
    if (typeof chrome !== 'undefined' && chrome.i18n &&
        typeof chrome.i18n.getUILanguage === 'function') {
      tag = chrome.i18n.getUILanguage();
    }
  } catch { /* not running as an extension */ }
  if (!tag && typeof navigator !== 'undefined') {
    tag = (navigator.languages && navigator.languages[0]) || navigator.language || '';
  }
  const base = String(tag || 'en').toLowerCase().split(/[-_]/)[0];
  return TRANSLATIONS[base] ? base : 'en';
}

// Load the dictionaries, then use the saved language. On the first run the
// browser language is used and stays a live default until the user picks one.
function initI18n() {
  return loadLocaleBundles().then(() => new Promise(resolve => {
    const fallback = detectLanguage();
    chrome.storage.sync.get({ lang: fallback }, data => {
      if (chrome.runtime.lastError) {
        _currentLang = fallback;
      } else {
        _currentLang = TRANSLATIONS[data.lang] ? data.lang : fallback;
      }
      if (!TRANSLATIONS[_currentLang]) _currentLang = 'en';
      resolve();
    });
  }));
}

// Apply language change from an external source (storage.onChanged) without saving to storage
function applyLanguageChange(lang) {
  if (!TRANSLATIONS[lang] || lang === _currentLang) return;
  _currentLang = lang;
  applyI18n();
  window.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
}

// Persist language choice, update DOM, fire 'langchange' event on window
function setLanguage(lang, callback) {
  if (!TRANSLATIONS[lang]) return;
  chrome.storage.sync.set({ lang }, () => {
    if (chrome.runtime.lastError) return;
    _currentLang = lang;
    applyI18n();
    window.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
    if (typeof callback === 'function') callback();
  });
}
