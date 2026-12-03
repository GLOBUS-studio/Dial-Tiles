'use strict';

// Every locale bundle is loaded at startup by i18n.js. Adding a language is:
//   1. create locales/<code>.js (copy locales/en.js and translate the values);
//   2. add its path below;
//   3. add _locales/<code>/messages.json for the extension metadata.
// The order here is the order of the language select in settings.
window.DIAL_LOCALE_FILES = [
  'locales/en.js',
  'locales/ru.js',
  'locales/uk.js',
  'locales/de.js',
  'locales/es.js',
  'locales/pt.js',
  'locales/fr.js',
  'locales/pl.js',
  'locales/tr.js',
  'locales/it.js',
  'locales/id.js'
];
