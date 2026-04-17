'use strict';

const TRANSLATIONS = {
  en: {
    pageTitle:             'Dial Tiles',
    heading:               'Dial Tiles',
    placeholderName:       'Name',
    placeholderUrl:        'https://example.com',
    placeholderIconUrl:    'https://example.com/icon.png (optional)',
    placeholderSearch:     'Search tiles...',
    btnAdd:                'Add',
    btnSave:               'Save',
    btnCancel:             'Cancel',
    btnExport:             'Export',
    btnImport:             'Import',
    btnChooseFile:         'Choose file',
    btnOpenDial:           'Open tiles',
    btnConfirmOk:          'Delete',
    btnUndo:               'Undo',
    btnAddGroup:           'Add group',
    btnRenameGroup:        'Rename',
    btnDeleteGroup:        'Delete group',
    labelGridSettings:     'Grid:',
    labelLanguage:         'Language:',
    labelTheme:            'Theme:',
    labelTileCount:        'Tiles: $1 / $2',
    themeAuto:             'Auto',
    themeLight:            'Light',
    themeDark:             'Dark',
    tilesSmall:            'Small',
    tilesMedium:           'Medium',
    tilesLarge:            'Large',
    gapSmall:              'Small gap',
    gapMedium:             'Medium gap',
    gapLarge:              'Large gap',
    ariaEditTile:          'Edit $1',
    ariaRemoveTile:        'Remove $1',
    confirmDelete:         'Delete "$1"?',
    confirmDeleteGroup:    'Delete group "$1" and all its tiles?',
    emptyState:            'No tiles yet. Add your first bookmark above.',
    importModeReplace:     'Replace all',
    importModeMerge:       'Merge (skip duplicates by URL)',
    defaultGroupName:      'General',
    labelGroups:           'Groups',
    hintCtrlK:             'Ctrl+K \u2014 quick add',
    errSaveSettings:       'Error saving settings: $1',
    errLoad:               'Error loading: $1',
    errSave:               'Error saving: $1',
    errExport:             'Error exporting: $1',
    errImportFormat:       'Error: invalid file format',
    errImport:             'Error importing: $1',
    errImportFile:         'Error reading file: $1',
    errEnterName:          'Enter tile name',
    errEnterUrl:           'Enter a valid URL (http/https)',
    errQuota:              'Storage quota exceeded. Try removing some tiles.',
    errTileLimit:          'Tile limit reached ($1). Remove tiles to add more.',
    errCannotDeleteLastGroup: 'Cannot delete the only group',
    schemaVersionWarning:  'Warning: backup from newer version (schema $1). Some data may be skipped.',
    msgExportDone:         'Export complete',
    msgImported:           'Imported $1 tiles',
    msgImportedSkipped:    'Imported $1 tiles ($2 skipped due to errors)',
    msgMerged:             'Merged: +$1 new, $2 duplicates skipped',
    msgUndoDelete:         '"$1" deleted.',
    msgGroupAdded:         'Group "$1" added',
    msgGroupDeleted:       'Group "$1" deleted',
    msgSaved:              'Saved',
  },
  ru: {
    pageTitle:             'Dial Tiles',
    heading:               'Dial Tiles',
    placeholderName:       '\u0418\u043c\u044f',
    placeholderUrl:        'https://example.com',
    placeholderIconUrl:    'https://example.com/icon.png (\u043d\u0435\u043e\u0431\u044f\u0437\u0430\u0442\u0435\u043b\u044c\u043d\u043e)',
    placeholderSearch:     '\u041f\u043e\u0438\u0441\u043a плиток...',
    btnAdd:                '\u0414\u043e\u0431\u0430\u0432\u0438\u0442\u044c',
    btnSave:               '\u0421\u043e\u0445\u0440\u0430\u043d\u0438\u0442\u044c',
    btnCancel:             '\u041e\u0442\u043c\u0435\u043d\u0430',
    btnExport:             '\u042d\u043a\u0441\u043f\u043e\u0440\u0442',
    btnImport:             '\u0418\u043c\u043f\u043e\u0440\u0442',
    btnChooseFile:         '\u0412\u044b\u0431\u0440\u0430\u0442\u044c \u0444\u0430\u0439\u043b',
    btnOpenDial:           '\u041e\u0442\u043a\u0440\u044b\u0442\u044c \u043f\u043b\u0438\u0442\u043a\u0438',
    btnConfirmOk:          '\u0423\u0434\u0430\u043b\u0438\u0442\u044c',
    btnUndo:               '\u041e\u0442\u043c\u0435\u043d\u0438\u0442\u044c',
    btnAddGroup:           '\u0414\u043e\u0431\u0430\u0432\u0438\u0442\u044c \u0433\u0440\u0443\u043f\u043f\u0443',
    btnRenameGroup:        '\u041f\u0435\u0440\u0435\u0438\u043c\u0435\u043d\u043e\u0432\u0430\u0442\u044c',
    btnDeleteGroup:        '\u0423\u0434\u0430\u043b\u0438\u0442\u044c \u0433\u0440\u0443\u043f\u043f\u0443',
    labelGridSettings:     '\u0421\u0435\u0442\u043a\u0430:',
    labelLanguage:         '\u042f\u0437\u044b\u043a:',
    labelTheme:            '\u0422\u0435\u043c\u0430:',
    labelTileCount:        '\u041f\u043b\u0438\u0442\u043a\u0438: $1 / $2',
    themeAuto:             '\u0410\u0432\u0442\u043e',
    themeLight:            '\u0421\u0432\u0435\u0442\u043b\u0430\u044f',
    themeDark:             '\u0422\u0451\u043c\u043d\u0430\u044f',
    tilesSmall:            '\u041c\u0435\u043b\u043a\u0438\u0435',
    tilesMedium:           '\u0421\u0440\u0435\u0434\u043d\u0438\u0435',
    tilesLarge:            '\u041a\u0440\u0443\u043f\u043d\u044b\u0435',
    gapSmall:              '\u041c\u0430\u043b\u044b\u0439 \u043e\u0442\u0441\u0442\u0443\u043f',
    gapMedium:             '\u0421\u0440\u0435\u0434\u043d\u0438\u0439 \u043e\u0442\u0441\u0442\u0443\u043f',
    gapLarge:              '\u0411\u043e\u043b\u044c\u0448\u043e\u0439 \u043e\u0442\u0441\u0442\u0443\u043f',
    ariaEditTile:          '\u0420\u0435\u0434\u0430\u043a\u0442\u0438\u0440\u043e\u0432\u0430\u0442\u044c $1',
    ariaRemoveTile:        '\u0423\u0434\u0430\u043b\u0438\u0442\u044c $1',
    confirmDelete:         '\u0423\u0434\u0430\u043b\u0438\u0442\u044c "$1"?',
    confirmDeleteGroup:    '\u0423\u0434\u0430\u043b\u0438\u0442\u044c \u0433\u0440\u0443\u043f\u043f\u0443 "$1" \u0438 \u0432\u0441\u0435 \u0435\u0451 \u043f\u043b\u0438\u0442\u043a\u0438?',
    emptyState:            '\u041f\u043b\u0438\u0442\u043e\u043a \u043d\u0435\u0442. \u0414\u043e\u0431\u0430\u0432\u044c\u0442\u0435 \u043f\u0435\u0440\u0432\u0443\u044e \u0437\u0430\u043a\u043b\u0430\u0434\u043a\u0443 \u0432\u044b\u0448\u0435.',
    importModeReplace:     '\u0417\u0430\u043c\u0435\u043d\u0438\u0442\u044c \u0432\u0441\u0451',
    importModeMerge:       '\u041e\u0431\u044a\u0435\u0434\u0438\u043d\u0438\u0442\u044c (\u043f\u0440\u043e\u043f\u0443\u0441\u0442\u0438\u0442\u044c \u0434\u0443\u0431\u043b\u0438\u043a\u0430\u0442\u044b)',
    defaultGroupName:      '\u041e\u0431\u0449\u0435\u0435',
    labelGroups:           '\u0413\u0440\u0443\u043f\u043f\u044b',
    hintCtrlK:             'Ctrl+K \u2014 \u0431\u044b\u0441\u0442\u0440\u043e\u0435 \u0434\u043e\u0431\u0430\u0432\u043b\u0435\u043d\u0438\u0435',
    errSaveSettings:       '\u041e\u0448\u0438\u0431\u043a\u0430 \u0441\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u0438\u044f \u043d\u0430\u0441\u0442\u0440\u043e\u0435\u043a: $1',
    errLoad:               '\u041e\u0448\u0438\u0431\u043a\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043a\u0438: $1',
    errSave:               '\u041e\u0448\u0438\u0431\u043a\u0430 \u0441\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u0438\u044f: $1',
    errExport:             '\u041e\u0448\u0438\u0431\u043a\u0430 \u044d\u043a\u0441\u043f\u043e\u0440\u0442\u0430: $1',
    errImportFormat:       '\u041e\u0448\u0438\u0431\u043a\u0430: \u043d\u0435\u0432\u0435\u0440\u043d\u044b\u0439 \u0444\u043e\u0440\u043c\u0430\u0442 \u0444\u0430\u0439\u043b\u0430',
    errImport:             '\u041e\u0448\u0438\u0431\u043a\u0430 \u0438\u043c\u043f\u043e\u0440\u0442\u0430: $1',
    errImportFile:         '\u041e\u0448\u0438\u0431\u043a\u0430 \u043f\u0440\u0438 \u0447\u0442\u0435\u043d\u0438\u0438 \u0444\u0430\u0439\u043b\u0430: $1',
    errEnterName:          '\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u0438\u043c\u044f \u043f\u043b\u0438\u0442\u043a\u0438',
    errEnterUrl:           '\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u043a\u043e\u0440\u0440\u0435\u043a\u0442\u043d\u044b\u0439 URL (http/https)',
    errQuota:              '\u041f\u0440\u0435\u0432\u044b\u0448\u0435\u043d\u0430 \u043a\u0432\u043e\u0442\u0430 \u0445\u0440\u0430\u043d\u0438\u043b\u0438\u0449\u0430. \u0423\u0434\u0430\u043b\u0438\u0442\u0435 \u043b\u0438\u0448\u043d\u0438\u0435 \u043f\u043b\u0438\u0442\u043a\u0438.',
    errTileLimit:          '\u0414\u043e\u0441\u0442\u0438\u0433\u043d\u0443\u0442 \u043b\u0438\u043c\u0438\u0442 ($1) \u043f\u043b\u0438\u0442\u043e\u043a. \u0423\u0434\u0430\u043b\u0438\u0442\u0435 \u043b\u0438\u0448\u043d\u0438\u0435.',
    errCannotDeleteLastGroup: '\u041d\u0435\u043b\u044c\u0437\u044f \u0443\u0434\u0430\u043b\u0438\u0442\u044c \u0435\u0434\u0438\u043d\u0441\u0442\u0432\u0435\u043d\u043d\u0443\u044e \u0433\u0440\u0443\u043f\u043f\u0443',
    schemaVersionWarning:  '\u0412\u043d\u0438\u043c\u0430\u043d\u0438\u0435: \u0440\u0435\u0437\u0435\u0440\u0432\u043d\u0430\u044f \u043a\u043e\u043f\u0438\u044f \u0438\u0437 \u0431\u043e\u043b\u0435\u0435 \u043d\u043e\u0432\u043e\u0439 \u0432\u0435\u0440\u0441\u0438\u0438 (\u0441\u0445\u0435\u043c\u0430 $1). \u0427\u0430\u0441\u0442\u044c \u0434\u0430\u043d\u043d\u044b\u0445 \u043c\u043e\u0436\u0435\u0442 \u0431\u044b\u0442\u044c \u043f\u0440\u043e\u043f\u0443\u0449\u0435\u043d\u0430.',
    msgExportDone:         '\u042d\u043a\u0441\u043f\u043e\u0440\u0442 \u0432\u044b\u043f\u043e\u043b\u043d\u0435\u043d',
    msgImported:           '\u0418\u043c\u043f\u043e\u0440\u0442\u0438\u0440\u043e\u0432\u0430\u043d\u043e $1 \u043f\u043b\u0438\u0442\u043e\u043a',
    msgImportedSkipped:    '\u0418\u043c\u043f\u043e\u0440\u0442\u0438\u0440\u043e\u0432\u0430\u043d\u043e $1 \u043f\u043b\u0438\u0442\u043e\u043a (\u043f\u0440\u043e\u043f\u0443\u0449\u0435\u043d\u043e $2 \u0441 \u043e\u0448\u0438\u0431\u043a\u0430\u043c\u0438)',
    msgMerged:             '\u041e\u0431\u044a\u0435\u0434\u0438\u043d\u0435\u043d\u043e: +$1 \u043d\u043e\u0432\u044b\u0445, $2 \u0434\u0443\u0431\u043b\u0435\u0439 \u043f\u0440\u043e\u043f\u0443\u0449\u0435\u043d\u043e',
    msgUndoDelete:         '"$1" \u0443\u0434\u0430\u043b\u0435\u043d\u0430.',
    msgGroupAdded:         '\u0413\u0440\u0443\u043f\u043f\u0430 "$1" \u0434\u043e\u0431\u0430\u0432\u043b\u0435\u043d\u0430',
    msgGroupDeleted:       '\u0413\u0440\u0443\u043f\u043f\u0430 "$1" \u0443\u0434\u0430\u043b\u0435\u043d\u0430',
    msgSaved:              '\u0421\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u043e',
  },
  de: {
    pageTitle:             'Dial Tiles',
    heading:               'Dial Tiles',
    placeholderName:       'Name',
    placeholderUrl:        'https://example.com',
    placeholderIconUrl:    'https://example.com/icon.png (optional)',
    placeholderSearch:     'Kacheln suchen...',
    btnAdd:                'Hinzuf\u00fcgen',
    btnSave:               'Speichern',
    btnCancel:             'Abbrechen',
    btnExport:             'Exportieren',
    btnImport:             'Importieren',
    btnChooseFile:         'Datei w\u00e4hlen',
    btnOpenDial:           'Kacheln \u00f6ffnen',
    btnConfirmOk:          'L\u00f6schen',
    btnUndo:               'R\u00fckg\u00e4ngig',
    btnAddGroup:           'Gruppe hinzuf\u00fcgen',
    btnRenameGroup:        'Umbenennen',
    btnDeleteGroup:        'Gruppe l\u00f6schen',
    labelGridSettings:     'Raster:',
    labelLanguage:         'Sprache:',
    labelTheme:            'Design:',
    labelTileCount:        'Kacheln: $1 / $2',
    themeAuto:             'Automatisch',
    themeLight:            'Hell',
    themeDark:             'Dunkel',
    tilesSmall:            'Klein',
    tilesMedium:           'Mittel',
    tilesLarge:            'Gro\u00df',
    gapSmall:              'Kleiner Abstand',
    gapMedium:             'Mittlerer Abstand',
    gapLarge:              'Gro\u00dfer Abstand',
    ariaEditTile:          '$1 bearbeiten',
    ariaRemoveTile:        '$1 entfernen',
    confirmDelete:         '"$1" l\u00f6schen?',
    confirmDeleteGroup:    'Gruppe "$1" und alle Kacheln l\u00f6schen?',
    emptyState:            'Keine Kacheln vorhanden. F\u00fcgen Sie oben ein Lesezeichen hinzu.',
    importModeReplace:     'Alles ersetzen',
    importModeMerge:       'Zusammenf\u00fchren (Duplikate \u00fcberspringen)',
    defaultGroupName:      'Allgemein',
    labelGroups:           'Gruppen',
    hintCtrlK:             'Strg+K \u2014 schnell hinzuf\u00fcgen',
    errSaveSettings:       'Fehler beim Speichern der Einstellungen: $1',
    errLoad:               'Ladefehler: $1',
    errSave:               'Speicherfehler: $1',
    errExport:             'Exportfehler: $1',
    errImportFormat:       'Fehler: ung\u00fcltiges Dateiformat',
    errImport:             'Importfehler: $1',
    errImportFile:         'Fehler beim Lesen der Datei: $1',
    errEnterName:          'Kachelname eingeben',
    errEnterUrl:           'G\u00fcltige URL eingeben (http/https)',
    errQuota:              'Speicherkontingent \u00fcberschritten. L\u00f6schen Sie einige Kacheln.',
    errTileLimit:          'Kachellimit erreicht ($1). L\u00f6schen Sie Kacheln, um weitere hinzuzuf\u00fcgen.',
    errCannotDeleteLastGroup: 'Die letzte Gruppe kann nicht gel\u00f6scht werden',
    schemaVersionWarning:  'Warnung: Sicherung von neuerer Version (Schema $1). Einige Daten k\u00f6nnen fehlen.',
    msgExportDone:         'Export abgeschlossen',
    msgImported:           '$1 Kacheln importiert',
    msgImportedSkipped:    '$1 Kacheln importiert ($2 wegen Fehlern \u00fcbersprungen)',
    msgMerged:             'Zusammengef\u00fchrt: +$1 neu, $2 Duplikate \u00fcbersprungen',
    msgUndoDelete:         '"$1" gel\u00f6scht.',
    msgGroupAdded:         'Gruppe "$1" hinzugef\u00fcgt',
    msgGroupDeleted:       'Gruppe "$1" gel\u00f6scht',
    msgSaved:              'Gespeichert',
  },
};

// Display names for each language code
const LANG_NAMES = {
  en: 'English',
  ru: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439',
  de: 'Deutsch',
};

let _currentLang = 'en';

// Return translated string for key, substituting $1, $2, ... with args
function t(key, ...args) {
  const dict = TRANSLATIONS[_currentLang] || TRANSLATIONS.en;
  let msg = Object.prototype.hasOwnProperty.call(dict, key)
    ? dict[key]
    : (TRANSLATIONS.en[key] ?? key);
  args.forEach((arg, i) => {
    msg = msg.replace('$' + (i + 1), arg);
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

// Load saved language preference from storage (default: 'en')
function initI18n() {
  return new Promise(resolve => {
    chrome.storage.sync.get({ lang: 'en' }, data => {
      if (chrome.runtime.lastError) {
        _currentLang = 'en';
      } else {
        _currentLang = TRANSLATIONS[data.lang] ? data.lang : 'en';
      }
      resolve();
    });
  });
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
