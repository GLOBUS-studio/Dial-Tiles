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
    confirmImportReplace:  'Replace all tiles with $1 groups and $2 tiles? This cannot be undone.',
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
    msgMerged:             'Merged: +$2 new, $1 duplicates skipped',
    msgUndoDelete:         '"$1" deleted.',
    msgGroupAdded:         'Group "$1" added',
    msgGroupDeleted:       'Group "$1" deleted',
    msgSaved:              'Saved',
    ariaHome:              'Dial Tiles home',
    eyebrow:               'GLOBUS.studio \u00b7 new tab',
    heroTitle:             'Your dial.',
    heroSub:               'One quiet place for everything you open. Search, launch, organise \u2014 no clutter.',
    shortcutAdd:           'quick add',
    ariaTheme:             'Toggle theme',
    settingsBtn:           'Settings',
    settingsTitle:         'Settings',
    ariaSettings:          'Open settings',
    btnAddTile:            'Add tile',
    labelCollection:       'Collection',
    footerHint:            'Ctrl+K add \u00b7 / search \u00b7 drag to reorder',
    labelName:             'Name',
    labelUrl:              'URL',
    labelIcon:             'Icon URL',
    optional:              'optional',
    modalAddEyebrow:       'New bookmark',
    modalAddTitle:         'Add a tile',
    modalEditEyebrow:      'Edit bookmark',
    modalEditTitle:        'Edit tile',
    tileFormHint:          'Leave the icon empty \u2014 we fetch the site favicon automatically.',
    btnClose:              'Close',
    settingsEyebrow:       'Preferences',
    settingsSub:           'Tune the dial to your taste.',
    labelAppearance:       'Appearance',
    themeHint:             'System, light or dark \u2014 your choice is saved.',
    labelLayout:           'Layout',
    labelGap:              'Gap:',
    layoutHint:            'Change tile size and spacing on the grid.',
    labelData:             'Data',
    dataHint:              'Everything stays in Chrome sync. Export a backup or move your tiles to another device.',
    btnDone:               'Done',
    confirmEyebrow:        'Please confirm',
    confirmTitle:          'Are you sure?',
    placeholderGroupName:  'Group name',
    groupMeta:             '$1 bookmarks \u00b7 drag to reorder',
    emptyTitle:            'Your dial is empty',
    emptySub:              'Add the first bookmark and it will be waiting here every time you open a new tab.',
    emptySearchTitle:      'No matches',
    emptySearchSub:        'Nothing here for "$1". Try another name or URL.',
    btnAddFirst:           'Add first tile',
    ariaOpenTile:          'Open $1',
    msgUpdated:            'Tile updated',
    msgGroupRenamed:       'Group renamed to "$1"',
    popupSub:              'Search, launch and organise your bookmarks from one quiet place.',
    popupHint:             'Ctrl+K to add from a new tab',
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
    confirmImportReplace:  '\u0417\u0430\u043c\u0435\u043d\u0438\u0442\u044c \u0432\u0441\u0435 \u043f\u043b\u0438\u0442\u043a\u0438: \u0433\u0440\u0443\u043f\u043f $1, \u043f\u043b\u0438\u0442\u043e\u043a $2? \u041e\u0442\u043c\u0435\u043d\u0438\u0442\u044c \u0431\u0443\u0434\u0435\u0442 \u043d\u0435\u043b\u044c\u0437\u044f.',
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
    msgImported: [
      '\u0418\u043c\u043f\u043e\u0440\u0442\u0438\u0440\u043e\u0432\u0430\u043d\u0430 $1 \u043f\u043b\u0438\u0442\u043a\u0430',
      '\u0418\u043c\u043f\u043e\u0440\u0442\u0438\u0440\u043e\u0432\u0430\u043d\u043e $1 \u043f\u043b\u0438\u0442\u043a\u0438',
      '\u0418\u043c\u043f\u043e\u0440\u0442\u0438\u0440\u043e\u0432\u0430\u043d\u043e $1 \u043f\u043b\u0438\u0442\u043e\u043a',
    ],
    msgImportedSkipped: [
      '\u0418\u043c\u043f\u043e\u0440\u0442\u0438\u0440\u043e\u0432\u0430\u043d\u0430 $1 \u043f\u043b\u0438\u0442\u043a\u0430 (\u043f\u0440\u043e\u043f\u0443\u0449\u0435\u043d\u043e $2)',
      '\u0418\u043c\u043f\u043e\u0440\u0442\u0438\u0440\u043e\u0432\u0430\u043d\u043e $1 \u043f\u043b\u0438\u0442\u043a\u0438 (\u043f\u0440\u043e\u043f\u0443\u0449\u0435\u043d\u043e $2)',
      '\u0418\u043c\u043f\u043e\u0440\u0442\u0438\u0440\u043e\u0432\u0430\u043d\u043e $1 \u043f\u043b\u0438\u0442\u043e\u043a (\u043f\u0440\u043e\u043f\u0443\u0449\u0435\u043d\u043e $2)',
    ],
    msgMerged: [
      '\u041e\u0431\u044a\u0435\u0434\u0438\u043d\u0435\u043d\u043e: +$2, \u043f\u0440\u043e\u043f\u0443\u0449\u0435\u043d $1 \u0434\u0443\u0431\u043b\u044c',
      '\u041e\u0431\u044a\u0435\u0434\u0438\u043d\u0435\u043d\u043e: +$2, \u043f\u0440\u043e\u043f\u0443\u0449\u0435\u043d\u043e $1 \u0434\u0443\u0431\u043b\u044f',
      '\u041e\u0431\u044a\u0435\u0434\u0438\u043d\u0435\u043d\u043e: +$2, \u043f\u0440\u043e\u043f\u0443\u0449\u0435\u043d\u043e $1 \u0434\u0443\u0431\u043b\u0435\u0439',
    ],
    msgUndoDelete:         '"$1" \u0443\u0434\u0430\u043b\u0435\u043d\u0430.',
    msgGroupAdded:         '\u0413\u0440\u0443\u043f\u043f\u0430 "$1" \u0434\u043e\u0431\u0430\u0432\u043b\u0435\u043d\u0430',
    msgGroupDeleted:       '\u0413\u0440\u0443\u043f\u043f\u0430 "$1" \u0443\u0434\u0430\u043b\u0435\u043d\u0430',
    msgSaved:              '\u0421\u043e\u0445\u0440\u0430\u043d\u0435\u043d\u043e',
    ariaHome:              '\u0413\u043b\u0430\u0432\u043d\u0430\u044f Dial Tiles',
    eyebrow:               'GLOBUS.studio \u00b7 \u043d\u043e\u0432\u0430\u044f \u0432\u043a\u043b\u0430\u0434\u043a\u0430',
    heroTitle:             '\u0422\u0432\u043e\u0439 \u0441\u0442\u0430\u0440\u0442.',
    heroSub:               '\u041e\u0434\u043d\u043e \u0442\u0438\u0445\u043e\u0435 \u043c\u0435\u0441\u0442\u043e \u0434\u043b\u044f \u0432\u0441\u0435\u0433\u043e, \u0447\u0442\u043e \u0432\u044b \u043e\u0442\u043a\u0440\u044b\u0432\u0430\u0435\u0442\u0435. \u041f\u043e\u0438\u0441\u043a, \u0437\u0430\u043f\u0443\u0441\u043a, \u043f\u043e\u0440\u044f\u0434\u043e\u043a \u2014 \u0431\u0435\u0437 \u043b\u0438\u0448\u043d\u0435\u0433\u043e.',
    shortcutAdd:           '\u0431\u044b\u0441\u0442\u0440\u043e\u0435 \u0434\u043e\u0431\u0430\u0432\u043b\u0435\u043d\u0438\u0435',
    ariaTheme:             '\u041f\u0435\u0440\u0435\u043a\u043b\u044e\u0447\u0438\u0442\u044c \u0442\u0435\u043c\u0443',
    settingsBtn:           '\u041d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0438',
    settingsTitle:         '\u041d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0438',
    ariaSettings:          '\u041e\u0442\u043a\u0440\u044b\u0442\u044c \u043d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0438',
    btnAddTile:            '\u0414\u043e\u0431\u0430\u0432\u0438\u0442\u044c',
    labelCollection:       '\u041a\u043e\u043b\u043b\u0435\u043a\u0446\u0438\u044f',
    footerHint:            'Ctrl+K \u0434\u043e\u0431\u0430\u0432\u0438\u0442\u044c \u00b7 / \u043f\u043e\u0438\u0441\u043a \u00b7 \u043f\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435 \u0434\u043b\u044f \u043f\u043e\u0440\u044f\u0434\u043a\u0430',
    labelName:             '\u0418\u043c\u044f',
    labelUrl:              'URL',
    labelIcon:             'URL \u0438\u043a\u043e\u043d\u043a\u0438',
    optional:              '\u043d\u0435\u043e\u0431\u044f\u0437\u0430\u0442\u0435\u043b\u044c\u043d\u043e',
    modalAddEyebrow:       '\u041d\u043e\u0432\u0430\u044f \u0437\u0430\u043a\u043b\u0430\u0434\u043a\u0430',
    modalAddTitle:         '\u0414\u043e\u0431\u0430\u0432\u0438\u0442\u044c \u043f\u043b\u0438\u0442\u043a\u0443',
    modalEditEyebrow:      '\u0420\u0435\u0434\u0430\u043a\u0442\u0438\u0440\u043e\u0432\u0430\u043d\u0438\u0435',
    modalEditTitle:        '\u0418\u0437\u043c\u0435\u043d\u0438\u0442\u044c \u043f\u043b\u0438\u0442\u043a\u0443',
    tileFormHint:          '\u041e\u0441\u0442\u0430\u0432\u044c\u0442\u0435 \u0438\u043a\u043e\u043d\u043a\u0443 \u043f\u0443\u0441\u0442\u043e\u0439 \u2014 favicon \u0441\u0430\u0439\u0442\u0430 \u043f\u043e\u0434\u0442\u044f\u043d\u0435\u0442\u0441\u044f \u0430\u0432\u0442\u043e\u043c\u0430\u0442\u0438\u0447\u0435\u0441\u043a\u0438.',
    btnClose:              '\u0417\u0430\u043a\u0440\u044b\u0442\u044c',
    settingsEyebrow:       '\u041f\u0430\u0440\u0430\u043c\u0435\u0442\u0440\u044b',
    settingsSub:           '\u041d\u0430\u0441\u0442\u0440\u043e\u0439\u0442\u0435 \u0434\u0430\u0439\u043b \u043f\u043e\u0434 \u0441\u0435\u0431\u044f.',
    labelAppearance:       '\u0412\u043d\u0435\u0448\u043d\u0438\u0439 \u0432\u0438\u0434',
    themeHint:             '\u0421\u0438\u0441\u0442\u0435\u043c\u043d\u0430\u044f, \u0441\u0432\u0435\u0442\u043b\u0430\u044f \u0438\u043b\u0438 \u0442\u0451\u043c\u043d\u0430\u044f \u2014 \u0432\u044b\u0431\u043e\u0440 \u0441\u043e\u0445\u0440\u0430\u043d\u0438\u0442\u0441\u044f.',
    labelLayout:           '\u0421\u0435\u0442\u043a\u0430',
    labelGap:              '\u041e\u0442\u0441\u0442\u0443\u043f\u044b:',
    layoutHint:            '\u0420\u0430\u0437\u043c\u0435\u0440 \u043f\u043b\u0438\u0442\u043e\u043a \u0438 \u0440\u0430\u0441\u0441\u0442\u043e\u044f\u043d\u0438\u0435 \u043c\u0435\u0436\u0434\u0443 \u043d\u0438\u043c\u0438.',
    labelData:             '\u0414\u0430\u043d\u043d\u044b\u0435',
    dataHint:              '\u0412\u0441\u0451 \u0445\u0440\u0430\u043d\u0438\u0442\u0441\u044f \u0432 Chrome sync. \u042d\u043a\u0441\u043f\u043e\u0440\u0442\u0438\u0440\u0443\u0439\u0442\u0435 \u0440\u0435\u0437\u0435\u0440\u0432\u043d\u0443\u044e \u043a\u043e\u043f\u0438\u044e \u0438\u043b\u0438 \u043f\u0435\u0440\u0435\u043d\u0435\u0441\u0438\u0442\u0435 \u043f\u043b\u0438\u0442\u043a\u0438 \u043d\u0430 \u0434\u0440\u0443\u0433\u043e\u0435 \u0443\u0441\u0442\u0440\u043e\u0439\u0441\u0442\u0432\u043e.',
    btnDone:               '\u0413\u043e\u0442\u043e\u0432\u043e',
    confirmEyebrow:        '\u041f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043d\u0438\u0435',
    confirmTitle:          '\u0412\u044b \u0443\u0432\u0435\u0440\u0435\u043d\u044b?',
    placeholderGroupName:  '\u041d\u0430\u0437\u0432\u0430\u043d\u0438\u0435 \u0433\u0440\u0443\u043f\u043f\u044b',
    groupMeta: [
      '$1 \u0437\u0430\u043a\u043b\u0430\u0434\u043a\u0430 \u00b7 \u043f\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435 \u0434\u043b\u044f \u043f\u043e\u0440\u044f\u0434\u043a\u0430',
      '$1 \u0437\u0430\u043a\u043b\u0430\u0434\u043a\u0438 \u00b7 \u043f\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435 \u0434\u043b\u044f \u043f\u043e\u0440\u044f\u0434\u043a\u0430',
      '$1 \u0437\u0430\u043a\u043b\u0430\u0434\u043e\u043a \u00b7 \u043f\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435 \u0434\u043b\u044f \u043f\u043e\u0440\u044f\u0434\u043a\u0430',
    ],
    emptyTitle:            '\u0414\u0430\u0439\u043b \u043f\u043e\u043a\u0430 \u043f\u0443\u0441\u0442',
    emptySub:              '\u0414\u043e\u0431\u0430\u0432\u044c\u0442\u0435 \u043f\u0435\u0440\u0432\u0443\u044e \u0437\u0430\u043a\u043b\u0430\u0434\u043a\u0443 \u2014 \u043e\u043d\u0430 \u0431\u0443\u0434\u0435\u0442 \u0436\u0434\u0430\u0442\u044c \u0437\u0434\u0435\u0441\u044c \u043f\u0440\u0438 \u043a\u0430\u0436\u0434\u043e\u043c \u043e\u0442\u043a\u0440\u044b\u0442\u0438\u0438 \u043d\u043e\u0432\u043e\u0439 \u0432\u043a\u043b\u0430\u0434\u043a\u0438.',
    emptySearchTitle:      '\u041d\u0438\u0447\u0435\u0433\u043e \u043d\u0435 \u043d\u0430\u0439\u0434\u0435\u043d\u043e',
    emptySearchSub:        '\u041f\u043e \u0437\u0430\u043f\u0440\u043e\u0441\u0443 \u00ab$1\u00bb \u043d\u0438\u0447\u0435\u0433\u043e \u043d\u0435\u0442. \u041f\u043e\u043f\u0440\u043e\u0431\u0443\u0439\u0442\u0435 \u0434\u0440\u0443\u0433\u043e\u0435 \u0438\u043c\u044f \u0438\u043b\u0438 URL.',
    btnAddFirst:           '\u0414\u043e\u0431\u0430\u0432\u0438\u0442\u044c \u043f\u0435\u0440\u0432\u0443\u044e',
    ariaOpenTile:          '\u041e\u0442\u043a\u0440\u044b\u0442\u044c $1',
    msgUpdated:            '\u041f\u043b\u0438\u0442\u043a\u0430 \u043e\u0431\u043d\u043e\u0432\u043b\u0435\u043d\u0430',
    msgGroupRenamed:       '\u0413\u0440\u0443\u043f\u043f\u0430 \u043f\u0435\u0440\u0435\u0438\u043c\u0435\u043d\u043e\u0432\u0430\u043d\u0430 \u0432 "$1"',
    popupSub:              '\u041f\u043e\u0438\u0441\u043a, \u0437\u0430\u043f\u0443\u0441\u043a \u0438 \u043f\u043e\u0440\u044f\u0434\u043e\u043a \u0432 \u0437\u0430\u043a\u043b\u0430\u0434\u043a\u0430\u0445 \u2014 \u0432 \u043e\u0434\u043d\u043e\u043c \u0442\u0438\u0445\u043e\u043c \u043c\u0435\u0441\u0442\u0435.',
    popupHint:             'Ctrl+K \u0434\u043b\u044f \u0434\u043e\u0431\u0430\u0432\u043b\u0435\u043d\u0438\u044f \u0438\u0437 \u043d\u043e\u0432\u043e\u0439 \u0432\u043a\u043b\u0430\u0434\u043a\u0438',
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
    confirmImportReplace:  'Alle Kacheln durch $1 Gruppen und $2 Kacheln ersetzen? Das kann nicht r\u00fcckg\u00e4ngig gemacht werden.',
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
    msgMerged:             'Zusammengef\u00fchrt: +$2 neu, $1 Duplikate \u00fcbersprungen',
    msgUndoDelete:         '"$1" gel\u00f6scht.',
    msgGroupAdded:         'Gruppe "$1" hinzugef\u00fcgt',
    msgGroupDeleted:       'Gruppe "$1" gel\u00f6scht',
    msgSaved:              'Gespeichert',
    ariaHome:              'Dial Tiles Startseite',
    eyebrow:               'GLOBUS.studio \u00b7 neuer Tab',
    heroTitle:             'Dein Dial.',
    heroSub:               'Ein ruhiger Ort f\u00fcr alles, was du \u00f6ffnest. Suchen, starten, ordnen \u2014 ohne Ballast.',
    shortcutAdd:           'schnell hinzuf\u00fcgen',
    ariaTheme:             'Design wechseln',
    settingsBtn:           'Einstellungen',
    settingsTitle:         'Einstellungen',
    ariaSettings:          'Einstellungen \u00f6ffnen',
    btnAddTile:            'Kachel hinzuf\u00fcgen',
    labelCollection:       'Sammlung',
    footerHint:            'Strg+K hinzuf\u00fcgen \u00b7 / suchen \u00b7 ziehen zum Sortieren',
    labelName:             'Name',
    labelUrl:              'URL',
    labelIcon:             'Icon-URL',
    optional:              'optional',
    modalAddEyebrow:       'Neues Lesezeichen',
    modalAddTitle:         'Kachel hinzuf\u00fcgen',
    modalEditEyebrow:      'Lesezeichen bearbeiten',
    modalEditTitle:        'Kachel bearbeiten',
    tileFormHint:          'Icon leer lassen \u2014 das Favicon der Seite wird automatisch geladen.',
    btnClose:              'Schlie\u00dfen',
    settingsEyebrow:       'Voreinstellungen',
    settingsSub:           'Stelle dein Dial nach deinem Geschmack ein.',
    labelAppearance:       'Darstellung',
    themeHint:             'System, hell oder dunkel \u2014 die Auswahl wird gespeichert.',
    labelLayout:           'Layout',
    labelGap:              'Abstand:',
    layoutHint:            'Kachelgr\u00f6\u00dfe und Abstand im Raster \u00e4ndern.',
    labelData:             'Daten',
    dataHint:              'Alles bleibt in Chrome Sync. Exportiere eine Sicherung oder \u00fcbertrage deine Kacheln auf ein anderes Ger\u00e4t.',
    btnDone:               'Fertig',
    confirmEyebrow:        'Bitte best\u00e4tigen',
    confirmTitle:          'Bist du sicher?',
    placeholderGroupName:  'Gruppenname',
    groupMeta:             '$1 Lesezeichen \u00b7 ziehen zum Sortieren',
    emptyTitle:            'Dein Dial ist leer',
    emptySub:              'F\u00fcge das erste Lesezeichen hinzu \u2014 es wartet hier bei jedem neuen Tab.',
    emptySearchTitle:      'Keine Treffer',
    emptySearchSub:        'Nichts f\u00fcr \u201e$1\u201c. Versuche einen anderen Namen oder eine URL.',
    btnAddFirst:           'Erste Kachel hinzuf\u00fcgen',
    ariaOpenTile:          '$1 \u00f6ffnen',
    msgUpdated:            'Kachel aktualisiert',
    msgGroupRenamed:       'Gruppe umbenannt in "$1"',
    popupSub:              'Suchen, starten und Lesezeichen ordnen \u2014 an einem ruhigen Ort.',
    popupHint:             'Strg+K zum Hinzuf\u00fcgen aus einem neuen Tab',
  },
};

// Display names for each language code
const LANG_NAMES = {
  en: 'English',
  ru: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439',
  de: 'Deutsch',
};

let _currentLang = 'en';

// Pick a plural form index (0 one, 1 few, 2 many/other) for a count.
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

// Return translated string for key, substituting $1, $2, ... with args.
// A translation may be an array of plural forms; the form is selected
// from the first argument, which must be the count the phrase agrees with.
function t(key, ...args) {
  const dict = TRANSLATIONS[_currentLang] || TRANSLATIONS.en;
  let msg = Object.prototype.hasOwnProperty.call(dict, key)
    ? dict[key]
    : (TRANSLATIONS.en[key] ?? key);
  if (Array.isArray(msg)) {
    const index = pluralFormIndex(_currentLang, args[0]);
    msg = msg[index] ?? msg[msg.length - 1];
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
