'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  // ==================== DOM REFERENCES ====================
  const form            = document.getElementById('addTileForm');
  const tileNameInput   = document.getElementById('tileName');
  const tileUrlInput    = document.getElementById('tileUrl');
  const tileIconInput   = document.getElementById('tileIcon');
  const submitBtn       = document.getElementById('submitBtn');
  const cancelEditBtn   = document.getElementById('cancelEdit');
  const addTileBtn      = document.getElementById('addTileBtn');
  const tilesDiv        = document.getElementById('tiles');
  const tabBar          = document.getElementById('tabBar');
  const searchInput     = document.getElementById('searchTiles');
  const gridSizeSelect  = document.getElementById('gridSize');
  const gridGapSelect   = document.getElementById('gridGap');
  const openTilesSelect = document.getElementById('openTiles');
  const themeSelectEl   = document.getElementById('themeSelect');
  const themeToggleBtn  = document.getElementById('themeToggle');
  const settingsBtn     = document.getElementById('settingsBtn');
  const exportButton    = document.getElementById('exportTiles');
  const importButton    = document.getElementById('importTiles');
  const importFileInput = document.getElementById('importFile');
  const chooseFileBtn   = document.getElementById('chooseFileBtn');
  const statusEl        = document.getElementById('statusMsg');
  const langSelectEl    = document.getElementById('langSelect');
  const tileCountEl     = document.getElementById('tileCount');
  const groupTitleEl    = document.getElementById('groupTitle');
  const groupMetaEl     = document.getElementById('groupMeta');

  const overlay         = document.getElementById('modalOverlay');
  const tileModal       = document.getElementById('tileModal');
  const tileModalEyebrow = document.getElementById('tileModalEyebrow');
  const tileModalTitle  = document.getElementById('tileModalTitle');
  const closeTileModal  = document.getElementById('closeTileModal');
  const settingsModal   = document.getElementById('settingsModal');
  const closeSettings   = document.getElementById('closeSettings');
  const doneSettings    = document.getElementById('doneSettings');
  const confirmModal    = document.getElementById('confirmModal');
  const confirmTextEl   = document.getElementById('confirmText');
  const confirmOkEl     = document.getElementById('confirmOk');
  const confirmCancelEl = document.getElementById('confirmCancel');
  const inputModal      = document.getElementById('inputModal');
  const inputModalTitle = document.getElementById('inputModalTitle');
  const inputModalField = document.getElementById('inputModalField');
  const inputModalOk    = document.getElementById('inputModalOk');
  const inputModalCancel = document.getElementById('inputModalCancel');
  const importOptions   = document.getElementById('importOptions');

  // ==================== STATE ====================
  let groupsMeta    = [];   // [{id, name}]
  let tilesMap      = {};   // {groupId: [{name, url, icon?}]}
  let activeGroupId = 'default';
  let editIndex     = -1;
  let cachedTiles   = [];
  let dragSrcIdx    = null;
  let pendingUndo   = null; // {timer, tile, idx, groupId}
  let statusTimer   = null;
  let activeModal   = null;
  let currentTheme  = 'auto';
  let openInNewTab  = true;

  const MAX_TILES            = 80;
  const SCHEMA_VERSION       = 2;
  const SYNC_ITEM_QUOTA      = 8192;    // chrome.storage.sync.QUOTA_BYTES_PER_ITEM
  const SYNC_TOTAL_QUOTA     = 102400;  // chrome.storage.sync.QUOTA_BYTES
  const SYNC_MAX_ITEMS       = 512;     // chrome.storage.sync.MAX_ITEMS
  const textEncoder          = new TextEncoder();

  // Seeded only on a completely fresh install (see loadAllData).
  const DEFAULT_TILES = [
    { name: 'Google',   url: 'https://www.google.com' },
    { name: 'Gmail',    url: 'https://mail.google.com' },
    { name: 'Wikipedia', url: 'https://www.wikipedia.org' },
    { name: 'GitHub',   url: 'https://github.com' },
    { name: 'ChatGPT',  url: 'https://chatgpt.com' },
    { name: 'Claude',   url: 'https://claude.ai' },
    { name: 'Reddit',   url: 'https://www.reddit.com' },
  ];

  function utf8Bytes(value) {
    return textEncoder.encode(typeof value === 'string' ? value : JSON.stringify(value)).length;
  }

  function groupItemBytes(groupId, tiles) {
    return utf8Bytes(`group_${groupId}`) + utf8Bytes(tiles);
  }

  function fitsItemQuota(groupId, tiles) {
    return groupItemBytes(groupId, tiles) <= SYNC_ITEM_QUOTA;
  }

  // Returns 'item', 'total' or null. Mirrors Chrome sync quota accounting:
  // key length plus UTF-8 bytes of the JSON-stringified value.
  function syncUsageError(items) {
    let total = 0;
    let count = 0;
    for (const [key, value] of Object.entries(items)) {
      const itemBytes = utf8Bytes(key) + utf8Bytes(value);
      if (itemBytes > SYNC_ITEM_QUOTA) return 'item';
      total += itemBytes;
      count++;
    }
    if (total > SYNC_TOTAL_QUOTA || count > SYNC_MAX_ITEMS) return 'total';
    return null;
  }

  // ==================== I18N ====================
  await initI18n();
  applyI18n();
  buildLanguageOptions();

  langSelectEl.addEventListener('change', () => {
    setLanguage(langSelectEl.value);
  });

  window.addEventListener('langchange', () => {
    applyI18n();
    langSelectEl.value = getCurrentLang();
    updateTileModalLabels();
    localizeDefaultGroupName();
    renderTabBar();
    renderTiles(cachedTiles);
  });

  function buildLanguageOptions() {
    langSelectEl.textContent = '';
    getSupportedLanguages().forEach(code => {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = getLangName(code);
      if (code === getCurrentLang()) opt.selected = true;
      langSelectEl.appendChild(opt);
    });
  }

  // ==================== UTILS ====================
  function isValidHttpUrl(url) {
    try {
      const u = new URL(url);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch { return false; }
  }

  function isValidTile(tile) {
    return (
      tile !== null && typeof tile === 'object' &&
      typeof tile.name === 'string' && tile.name.trim() !== '' &&
      typeof tile.url  === 'string' && isValidHttpUrl(tile.url)
    );
  }

  function generateId() {
    const arr = new Uint32Array(2);
    crypto.getRandomValues(arr);
    return '_' + arr[0].toString(36) + arr[1].toString(36) + Date.now().toString(36);
  }

  function getHost(url) {
    try {
      return new URL(url).hostname.replace(/^www\./i, '');
    } catch { return ''; }
  }

  function iconSvg(name) {
    const icons = {
      edit: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m14 6 3 3" stroke="currentColor" stroke-width="1.7"/></svg>',
      remove: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 7h14M10 11v6M14 11v6M8 7l.7-2h6.6l.7 2M6.5 7l.8 12h9.4l.8-12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      plus: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
      empty: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="2" stroke="currentColor" stroke-width="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="2" stroke="currentColor" stroke-width="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M17 14v6M14 17h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      search: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.7"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
    };
    return icons[name] || '';
  }

  // ==================== THEME ====================
  function applyTheme(theme) {
    currentTheme = theme === 'light' || theme === 'dark' ? theme : 'auto';
    const html = document.documentElement;
    html.removeAttribute('data-theme');
    if (currentTheme !== 'auto') html.setAttribute('data-theme', currentTheme);
    if (themeSelectEl) themeSelectEl.value = currentTheme;
  }

  function saveTheme(theme) {
    chrome.storage.sync.set({ theme }, () => {
      if (!chrome.runtime.lastError) applyTheme(theme);
    });
  }

  themeSelectEl.addEventListener('change', () => saveTheme(themeSelectEl.value));

  themeToggleBtn.addEventListener('click', () => {
    const resolved = document.documentElement.getAttribute('data-theme')
      || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    saveTheme(resolved === 'dark' ? 'light' : 'dark');
  });

  // ==================== MODALS ====================
  let lastFocusedEl = null;

  function openModal(modal, focusEl) {
    if (activeModal && activeModal !== modal) activeModal.hidden = true;
    lastFocusedEl = document.activeElement;
    activeModal = modal;
    overlay.hidden = false;
    modal.hidden = false;
    // Focus synchronously: a deferred focus can steal the caret from a field
    // the user (or an automation script) has already started typing into.
    if (focusEl) focusEl.focus();
  }

  function closeModal(modal = activeModal) {
    if (!modal) return;
    modal.hidden = true;
    if (activeModal === modal) activeModal = null;
    if (!activeModal) {
      overlay.hidden = true;
      if (lastFocusedEl && document.contains(lastFocusedEl) && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
      }
      lastFocusedEl = null;
    }
  }

  function closeAllModals() {
    [tileModal, settingsModal, confirmModal, inputModal].forEach(m => { m.hidden = true; });
    overlay.hidden = true;
    activeModal = null;
    lastFocusedEl = null;
  }

  function closeActiveModal() {
    if (activeModal === tileModal) closeTileEditor();
    else closeModal();
  }

  overlay.addEventListener('click', closeActiveModal);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && activeModal) {
      e.preventDefault();
      closeActiveModal();
      return;
    }

    if (e.key === 'Tab' && activeModal) {
      const focusables = Array.from(activeModal.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      )).filter(el => el.offsetParent !== null);

      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // ==================== STATUS & UNDO ====================
  function clearPendingUndo() {
    if (!pendingUndo) return;
    clearTimeout(pendingUndo.timer);
    pendingUndo = null;
  }

  function clearStatus() {
    clearTimeout(statusTimer);
    statusTimer = null;
    clearPendingUndo();
    statusEl.textContent = '';
    statusEl.className = 'toast';
  }

  function showStatus(msg, isError = false, undoData = null) {
    clearTimeout(statusTimer);
    statusEl.textContent = '';

    if (undoData) {
      clearPendingUndo();
      pendingUndo = undoData;
      statusEl.className = 'toast status-undo';

      const span = document.createElement('span');
      span.textContent = msg;

      const undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.textContent = t('btnUndo');
      undoBtn.className = 'undo-btn';
      undoBtn.addEventListener('click', () => {
        if (!pendingUndo) return;
        clearTimeout(pendingUndo.timer);
        const undo = pendingUndo;
        pendingUndo = null;
        const current = tilesMap[undo.groupId] || [];
        const next = current.slice();
        next.splice(Math.min(Math.max(undo.idx, 0), next.length), 0, undo.tile);
        saveTilesForGroup(undo.groupId, next, ok => {
          if (!ok) return;
          tilesMap[undo.groupId] = next;
          if (undo.groupId === activeGroupId) {
            cachedTiles = next;
            renderTiles(next);
          }
          clearStatus();
        });
      });

      statusEl.appendChild(span);
      statusEl.appendChild(undoBtn);
      // The deletion is already persisted; the timer only hides the undo UI.
      pendingUndo.timer = setTimeout(clearStatus, 5000);
    } else {
      clearPendingUndo();
      statusEl.textContent = msg;
      statusEl.className = 'toast ' + (isError ? 'status-error' : 'status-ok');
      statusTimer = setTimeout(clearStatus, 3800);
    }
  }

  // ==================== FAVICON ====================
  // Bundled icons keep the default tiles predictable even when Chrome's local
  // favicon cache is empty on a fresh profile.
  const BUNDLED_FAVICONS = {
    'google.com': 'google.png',
    'mail.google.com': 'gmail.png',
    'wikipedia.org': 'wikipedia.png',
    'github.com': 'github.png',
    'chatgpt.com': 'chatgpt.png',
    'claude.ai': 'claude.png',
    'reddit.com': 'reddit.png',
  };

  function getBundledFavicon(tile) {
    const file = BUNDLED_FAVICONS[getHost(tile.url)];
    if (!file || !chrome.runtime || typeof chrome.runtime.getURL !== 'function') return '';
    return chrome.runtime.getURL(`icons/favicons/${file}`);
  }

  function getMonogramIcon(tile) {
    const label = (Array.from(tile.name.trim())[0] || '?').toUpperCase();
    const safe = label.replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
    const palette = ['#182735', '#EA4335', '#2F6F6B', '#5A4B8A', '#A85C2A', '#3F5C7A'];
    const source = getHost(tile.url) || tile.name;
    let hash = 0;
    for (const ch of source) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
    const background = palette[hash % palette.length];
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64">` +
      `<rect width="64" height="64" rx="15" fill="${background}"/>` +
      `<text x="32" y="43" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" ` +
      `font-size="30" font-weight="700" fill="#ffffff">${safe}</text></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }

  function getFaviconFallback(tile) {
    return getBundledFavicon(tile) || getMonogramIcon(tile);
  }

  function getFaviconUrl(tile) {
    if (tile.icon && isValidHttpUrl(tile.icon)) return tile.icon;
    const bundled = getBundledFavicon(tile);
    if (bundled) return bundled;
    try {
      const pageUrl = new URL(tile.url).href;
      // Chrome's local favicon cache: no third-party request, no hostname leak.
      if (chrome.runtime && typeof chrome.runtime.getURL === 'function') {
        return chrome.runtime.getURL(
          `/_favicon/?pageUrl=${encodeURIComponent(pageUrl)}&size=64`
        );
      }
    } catch { /* fall through to the monogram fallback */ }
    return getMonogramIcon(tile);
  }

  // ==================== CONFIRM / INPUT MODALS ====================
  function showConfirm(message, onConfirm) {
    confirmTextEl.textContent = message;
    openModal(confirmModal, confirmOkEl);

    confirmOkEl.onclick = () => {
      closeModal(confirmModal);
      onConfirm();
    };
    confirmCancelEl.onclick = () => closeModal(confirmModal);
  }

  function showInputModal(title, defaultValue, onConfirm) {
    inputModalTitle.textContent = title;
    inputModalField.value = defaultValue || '';
    openModal(inputModal, inputModalField);
    inputModalField.select();

    function submit() {
      const val = inputModalField.value.trim();
      if (!val) { inputModalField.focus(); return; }
      closeModal(inputModal);
      onConfirm(val);
    }

    inputModalOk.onclick = submit;
    inputModalCancel.onclick = () => closeModal(inputModal);
    inputModalField.onkeydown = e => {
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
      if (e.key === 'Escape') { e.preventDefault(); closeModal(inputModal); }
    };
  }

  // ==================== TILE MODAL ====================
  function updateTileModalLabels() {
    if (editIndex >= 0) {
      tileModalEyebrow.textContent = t('modalEditEyebrow');
      tileModalTitle.textContent = t('modalEditTitle');
      submitBtn.textContent = t('btnSave');
    } else {
      tileModalEyebrow.textContent = t('modalAddEyebrow');
      tileModalTitle.textContent = t('modalAddTitle');
      submitBtn.textContent = t('btnAdd');
    }
  }

  function resetForm() {
    form.reset();
    editIndex = -1;
    updateTileModalLabels();
    tilesDiv.querySelectorAll('.tile.editing').forEach(el => el.classList.remove('editing'));
  }

  function openAddTile() {
    resetForm();
    openModal(tileModal, tileNameInput);
  }

  function openEditTile(idx, tile) {
    editIndex = idx;
    tileNameInput.value = tile.name;
    tileUrlInput.value = tile.url;
    tileIconInput.value = tile.icon || '';
    updateTileModalLabels();
    openModal(tileModal, tileNameInput);
    tilesDiv.querySelectorAll('.tile').forEach(el => el.classList.remove('editing'));
    const el = tilesDiv.querySelector(`.tile[data-index="${idx}"]`);
    if (el) el.classList.add('editing');
  }

  function closeTileEditor() {
    resetForm();
    closeModal(tileModal);
  }

  addTileBtn.addEventListener('click', openAddTile);
  closeTileModal.addEventListener('click', closeTileEditor);
  cancelEditBtn.addEventListener('click', closeTileEditor);

  // ==================== GRID SETTINGS ====================
  function setGridClasses(size, gap) {
    const sizes = ['small', 'medium', 'large'];
    const sz = sizes.includes(size) ? size : 'medium';
    const gp = sizes.includes(gap) ? gap : 'medium';
    ['size-small', 'size-medium', 'size-large', 'gap-small', 'gap-medium', 'gap-large']
      .forEach(c => tilesDiv.classList.remove(c));
    tilesDiv.classList.add(`size-${sz}`, `gap-${gp}`);
  }

  function applyGridSettings() {
    chrome.storage.sync.get({ gridSize: 'medium', gridGap: 'medium' }, s => {
      if (chrome.runtime.lastError) return;
      const validSizes = ['small', 'medium', 'large'];
      const sz = validSizes.includes(s.gridSize) ? s.gridSize : 'medium';
      const gp = validSizes.includes(s.gridGap) ? s.gridGap : 'medium';
      gridSizeSelect.value = sz;
      gridGapSelect.value = gp;
      setGridClasses(sz, gp);
    });
  }

  function saveGridSettings() {
    const validSizes = ['small', 'medium', 'large'];
    const gridSize = validSizes.includes(gridSizeSelect.value) ? gridSizeSelect.value : 'medium';
    const gridGap  = validSizes.includes(gridGapSelect.value) ? gridGapSelect.value : 'medium';
    chrome.storage.sync.set({ gridSize, gridGap }, () => {
      if (chrome.runtime.lastError) {
        showStatus(t('errSaveSettings', chrome.runtime.lastError.message), true);
      }
    });
    setGridClasses(gridSize, gridGap);
  }

  gridSizeSelect.addEventListener('change', saveGridSettings);
  gridGapSelect.addEventListener('change', saveGridSettings);

  // ==================== STORAGE ====================
  function getActiveTiles() {
    return tilesMap[activeGroupId] ? [...tilesMap[activeGroupId]] : [];
  }

  function saveGroupsMeta(meta) {
    chrome.storage.sync.set({ groups_meta: meta }, () => {
      if (chrome.runtime.lastError) {
        showStatus(t('errSave', chrome.runtime.lastError.message), true);
      }
    });
  }

  // Persists one group. Calls back with true only after storage confirms the
  // write, so callers never update the UI and report success on a failed save.
  function saveTilesForGroup(groupId, tiles, onDone) {
    const done = ok => { if (typeof onDone === 'function') onDone(ok); };

    if (!fitsItemQuota(groupId, tiles)) {
      showStatus(t('errQuota'), true);
      done(false);
      return false;
    }

    chrome.storage.sync.set({ [`group_${groupId}`]: tiles }, () => {
      const err = chrome.runtime.lastError;
      if (err) {
        const msg = err.message || '';
        showStatus(
          msg.toLowerCase().includes('quota') ? t('errQuota') : t('errSave', msg),
          true
        );
        done(false);
        return;
      }
      done(true);
    });
    return true;
  }

  // Writes several keys as one logical operation and restores the previous
  // storage snapshot if the write fails. Used by import so a failed import
  // never destroys existing tiles.
  function commitSyncBatch(toSave, keysToRemove, onDone) {
    chrome.storage.sync.get(null, oldData => {
      const finish = ok => { if (typeof onDone === 'function') onDone(ok); };
      if (chrome.runtime.lastError) {
        showStatus(t('errSave', chrome.runtime.lastError.message), true);
        finish(false);
        return;
      }
      const previous = oldData || {};

      chrome.storage.sync.set(toSave, () => {
        const err = chrome.runtime.lastError;
        if (err) {
          const message = err.message || '';
          const newOnly = Object.keys(toSave).filter(k => !(k in previous));
          const reportFailure = () => {
            showStatus(
              message.toLowerCase().includes('quota') ? t('errQuota') : t('errImport', message),
              true
            );
            finish(false);
          };
          // Restore the snapshot, then drop keys that did not exist before.
          chrome.storage.sync.set(previous, () => {
            if (newOnly.length) chrome.storage.sync.remove(newOnly, reportFailure);
            else reportFailure();
          });
          return;
        }

        if (keysToRemove && keysToRemove.length) {
          chrome.storage.sync.remove(keysToRemove, () => finish(true));
        } else {
          finish(true);
        }
      });
    });
  }

  // ==================== MIGRATION v1 -> v2 ====================
  function migrateV1(oldTiles) {
    const defaultGroup = { id: 'default', name: t('defaultGroupName') };
    groupsMeta    = [defaultGroup];
    tilesMap      = { default: oldTiles };
    activeGroupId = 'default';
    chrome.storage.sync.set({
      groups_meta: groupsMeta,
      activeGroup: 'default',
      group_default: oldTiles,
    }, () => {
      if (!chrome.runtime.lastError) chrome.storage.sync.remove('tiles');
    });
  }

  // ==================== LOAD ====================
  async function loadAllData() {
    return new Promise(resolve => {
      chrome.storage.sync.get(null, allData => {
        if (chrome.runtime.lastError) {
          showStatus(t('errLoad', chrome.runtime.lastError.message), true);
          resolve();
          return;
        }

        applyTheme(allData.theme || 'auto');

        if (allData.tiles && !allData.groups_meta) {
          migrateV1(Array.isArray(allData.tiles) ? allData.tiles : []);
        } else {
          const hasGroups = Array.isArray(allData.groups_meta) && allData.groups_meta.length > 0;
          const hasGroupData = Object.keys(allData).some(key => key.startsWith('group_'));
          let seededTiles = null;

          if (!hasGroups) {
            groupsMeta = [{ id: 'default', name: t('defaultGroupName') }];
            if (!hasGroupData && !allData.tiles) {
              seededTiles = DEFAULT_TILES.map(tile => ({ ...tile }));
            }
            if (seededTiles) {
              chrome.storage.sync.set({
                groups_meta: groupsMeta,
                activeGroup: 'default',
                group_default: seededTiles,
              }, () => {
                if (chrome.runtime.lastError) {
                  showStatus(t('errSave', chrome.runtime.lastError.message), true);
                }
              });
            } else {
              saveGroupsMeta(groupsMeta);
            }
          } else {
            groupsMeta = allData.groups_meta;
          }

          activeGroupId = allData.activeGroup || groupsMeta[0].id;
          if (!groupsMeta.find(g => g.id === activeGroupId)) {
            activeGroupId = groupsMeta[0].id;
          }
          groupsMeta.forEach(g => {
            const key = `group_${g.id}`;
            if (Array.isArray(allData[key])) {
              tilesMap[g.id] = allData[key];
            } else if (g.id === 'default' && seededTiles) {
              tilesMap[g.id] = seededTiles;
            } else {
              tilesMap[g.id] = [];
            }
          });
        }

        setGridClasses(allData.gridSize || 'medium', allData.gridGap || 'medium');
        gridSizeSelect.value = allData.gridSize || 'medium';
        gridGapSelect.value = allData.gridGap || 'medium';
        openInNewTab = allData.openInNewTab !== false;
        openTilesSelect.value = openInNewTab ? 'new' : 'same';

        resolve();
      });
    });
  }

  // ==================== COUNTER / HEADER ====================
  function updateTileCounter(count, total = count) {
    tileCountEl.textContent = t('labelTileCount', count, MAX_TILES);
    submitBtn.disabled = (editIndex < 0) && (total >= MAX_TILES);
    tileCountEl.classList.toggle('at-limit', total >= MAX_TILES);
  }

  function updateGroupHeader(total) {
    const group = groupsMeta.find(g => g.id === activeGroupId);
    groupTitleEl.textContent = group ? group.name : t('defaultGroupName');
    groupMetaEl.textContent = t('groupMeta', total);
  }

  // The default group is created with the interface language of that moment.
  // Re-translate its name when the language changes, but only while it still
  // has an automatic name, so a name the user typed is never overwritten.
  function localizeDefaultGroupName() {
    const defaultGroup = groupsMeta.find(g => g.id === 'default');
    if (!defaultGroup) return;
    const localized = t('defaultGroupName');
    if (defaultGroup.name === localized) return;
    if (!isDefaultGroupName(defaultGroup.name)) return;
    defaultGroup.name = localized;
    saveGroupsMeta(groupsMeta);
  }

  // ==================== TABS ====================
  function renderTabBar() {
    tabBar.textContent = '';

    groupsMeta.forEach(g => {
      const wrapper = document.createElement('div');
      wrapper.className = 'group-tab-wrapper';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'group-tab' + (g.id === activeGroupId ? ' active' : '');
      btn.textContent = g.name;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(g.id === activeGroupId));
      btn.dataset.groupId = g.id;
      btn.addEventListener('click', () => switchGroup(g.id));

      const renameBtn = document.createElement('button');
      renameBtn.type = 'button';
      renameBtn.className = 'tab-action-btn tab-action-rename';
      renameBtn.textContent = '\u270E';
      renameBtn.title = t('btnRenameGroup');
      renameBtn.setAttribute('aria-label', t('btnRenameGroup'));
      renameBtn.addEventListener('click', e => {
        e.stopPropagation();
        handleRenameGroup(g.id, g.name);
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'tab-action-btn tab-action-delete';
      deleteBtn.textContent = '\u2715';
      deleteBtn.title = t('btnDeleteGroup');
      deleteBtn.setAttribute('aria-label', t('btnDeleteGroup'));
      deleteBtn.hidden = groupsMeta.length <= 1;
      deleteBtn.addEventListener('click', e => {
        e.stopPropagation();
        handleDeleteGroup(g.id, g.name);
      });

      wrapper.appendChild(btn);
      wrapper.appendChild(renameBtn);
      wrapper.appendChild(deleteBtn);
      tabBar.appendChild(wrapper);
    });

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'group-tab-add';
    addBtn.innerHTML = iconSvg('plus') + `<span>${t('btnAddGroup')}</span>`;
    addBtn.setAttribute('aria-label', t('btnAddGroup'));
    addBtn.title = t('btnAddGroup');
    addBtn.addEventListener('click', handleAddGroup);
    tabBar.appendChild(addBtn);
  }

  function switchGroup(id) {
    if (!groupsMeta.find(g => g.id === id)) return;
    editIndex = -1;
    activeGroupId = id;
    searchInput.value = '';
    chrome.storage.sync.set({ activeGroup: id });
    closeAllModals();
    renderTabBar();
    const tiles = getActiveTiles();
    cachedTiles = tiles;
    renderTiles(tiles);
    resetForm();
  }

  function handleAddGroup() {
    showInputModal(t('btnAddGroup'), '', name => {
      const id = generateId();
      groupsMeta.push({ id, name });
      tilesMap[id] = [];
      saveGroupsMeta(groupsMeta);
      chrome.storage.sync.set({ [`group_${id}`]: [] });
      renderTabBar();
      switchGroup(id);
      showStatus(t('msgGroupAdded', name));
    });
  }

  function handleRenameGroup(id, currentName) {
    showInputModal(t('btnRenameGroup'), currentName, newName => {
      if (newName === currentName) return;
      const g = groupsMeta.find(x => x.id === id);
      if (g) {
        g.name = newName;
        saveGroupsMeta(groupsMeta);
        renderTabBar();
        if (id === activeGroupId) updateGroupHeader((tilesMap[id] || []).length);
        showStatus(t('msgGroupRenamed', newName));
      }
    });
  }

  function handleDeleteGroup(id, name) {
    if (groupsMeta.length <= 1) {
      showStatus(t('errCannotDeleteLastGroup'), true);
      return;
    }
    showConfirm(t('confirmDeleteGroup', name), () => {
      if (pendingUndo && pendingUndo.groupId === id) clearStatus();
      chrome.storage.sync.remove(`group_${id}`);
      groupsMeta = groupsMeta.filter(g => g.id !== id);
      delete tilesMap[id];
      saveGroupsMeta(groupsMeta);
      if (activeGroupId === id) {
        activeGroupId = groupsMeta[0].id;
        chrome.storage.sync.set({ activeGroup: activeGroupId });
      }
      renderTabBar();
      const tiles = getActiveTiles();
      cachedTiles = tiles;
      renderTiles(tiles);
      showStatus(t('msgGroupDeleted', name));
    });
  }

  // ==================== DRAG & DROP ====================
  function addDragListeners(tileEl, idx, canDrag = true) {
    tileEl.setAttribute('draggable', canDrag ? 'true' : 'false');
    // Reordering a filtered grid would silently move hidden tiles, so drag is
    // disabled while the search query is active.
    if (!canDrag) return;

    tileEl.addEventListener('dragstart', e => {
      dragSrcIdx = idx;
      e.dataTransfer.effectAllowed = 'move';
      tileEl.classList.add('dragging');
    });

    tileEl.addEventListener('dragend', () => {
      tileEl.classList.remove('dragging');
      tilesDiv.querySelectorAll('.tile').forEach(el => el.classList.remove('drag-over'));
    });

    tileEl.addEventListener('dragover', e => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      tilesDiv.querySelectorAll('.tile').forEach(el => el.classList.remove('drag-over'));
      tileEl.classList.add('drag-over');
    });

    tileEl.addEventListener('drop', e => {
      e.preventDefault();
      if (dragSrcIdx === null || dragSrcIdx === idx) return;
      const groupId = activeGroupId;
      const previous = [...(tilesMap[groupId] || [])];
      const next = previous.slice();
      const moved = next.splice(dragSrcIdx, 1)[0];
      if (!moved) return;
      next.splice(Math.min(idx, next.length), 0, moved);
      saveTilesForGroup(groupId, next, ok => {
        if (!ok) {
          if (groupId === activeGroupId) renderTiles(previous);
          return;
        }
        tilesMap[groupId] = next;
        if (groupId === activeGroupId) {
          cachedTiles = next;
          renderTiles(next);
        }
      });
    });
  }

  // ==================== KEYBOARD NAV ====================
  function addKeyboardListeners(tileEl, idx, tile) {
    tileEl.setAttribute('tabindex', '0');

    tileEl.addEventListener('keydown', e => {
      const allTiles = Array.from(tilesDiv.querySelectorAll('.tile[tabindex]'));
      const cur = allTiles.indexOf(tileEl);

      switch (e.key) {
        case 'Enter':
        case ' ':
          e.preventDefault();
          if (openInNewTab) {
            window.open(tile.url, '_blank', 'noopener,noreferrer');
          } else {
            window.location.assign(tile.url);
          }
          break;
        case 'Delete':
        case 'Backspace':
          e.preventDefault();
          handleRemoveTile(idx, tile);
          break;
        case 'e':
        case 'E':
          e.preventDefault();
          handleEditTile(idx, tile);
          break;
        case 'ArrowRight':
        case 'ArrowDown': {
          e.preventDefault();
          const nxt = allTiles[cur + 1];
          if (nxt) nxt.focus();
          break;
        }
        case 'ArrowLeft':
        case 'ArrowUp': {
          e.preventDefault();
          const prv = allTiles[cur - 1];
          if (prv) prv.focus();
          break;
        }
      }
    });
  }

  // ==================== RENDER TILES ====================
  function createEmptyState(query) {
    const q = (query || '').trim();
    const wrap = document.createElement('div');
    wrap.className = 'empty-state';

    const icon = document.createElement('div');
    icon.className = 'empty-icon';
    icon.innerHTML = iconSvg(q ? 'search' : 'empty');

    const title = document.createElement('h3');
    title.textContent = q ? t('emptySearchTitle') : t('emptyTitle');

    const sub = document.createElement('p');
    sub.textContent = q ? t('emptySearchSub', q) : t('emptySub');

    wrap.appendChild(icon);
    wrap.appendChild(title);
    wrap.appendChild(sub);

    if (!q) {
      const cta = document.createElement('button');
      cta.type = 'button';
      cta.className = 'btn btn-accent';
      cta.innerHTML = iconSvg('plus') + `<span>${t('btnAddFirst')}</span>`;
      cta.addEventListener('click', openAddTile);
      wrap.appendChild(cta);
    }

    return wrap;
  }

  function renderTiles(tiles) {
    dragSrcIdx = null;
    tilesDiv.textContent = '';

    const q = searchInput ? searchInput.value.trim().toLowerCase() : '';

    if (tiles.length === 0 && !q) {
      tilesDiv.appendChild(createEmptyState(''));
      updateTileCounter(0);
      updateGroupHeader(0);
      return;
    }

    let rendered = 0;
    tiles.forEach((tile, idx) => {
      if (q && !tile.name.toLowerCase().includes(q) && !tile.url.toLowerCase().includes(q)) return;
      rendered++;

      const tileEl = document.createElement('div');
      tileEl.className = 'tile';
      tileEl.dataset.index = String(idx);
      tileEl.style.setProperty('--i', String(rendered - 1));
      if (idx === editIndex) tileEl.classList.add('editing');

      const linkEl = document.createElement('a');
      linkEl.className = 'tile-link';
      linkEl.href = tile.url;
      if (openInNewTab) {
        linkEl.target = '_blank';
        linkEl.rel = 'noopener noreferrer';
      }
      linkEl.setAttribute('aria-label', t('ariaOpenTile', tile.name));

      const iconEl = document.createElement('span');
      iconEl.className = 'tile-icon';

      const faviconEl = document.createElement('img');
      faviconEl.className = 'favicon';
      faviconEl.alt = '';
      faviconEl.width = 24;
      faviconEl.height = 24;
      faviconEl.addEventListener('error', () => {
        const fallback = getFaviconFallback(tile);
        if (faviconEl.src !== fallback) {
          faviconEl.src = fallback;
        } else {
          faviconEl.src = getMonogramIcon(tile);
        }
      }, { once: true });
      faviconEl.src = getFaviconUrl(tile);

      const metaEl = document.createElement('span');
      metaEl.className = 'tile-meta';

      const nameEl = document.createElement('span');
      nameEl.className = 'tile-name';
      nameEl.textContent = tile.name;
      nameEl.title = tile.name;

      const host = getHost(tile.url);
      const hostEl = document.createElement('span');
      hostEl.className = 'tile-host';
      hostEl.textContent = host;
      hostEl.title = host;

      metaEl.appendChild(nameEl);
      metaEl.appendChild(hostEl);

      iconEl.appendChild(faviconEl);
      linkEl.appendChild(iconEl);
      linkEl.appendChild(metaEl);

      const actionsEl = document.createElement('span');
      actionsEl.className = 'tile-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'edit';
      editBtn.innerHTML = iconSvg('edit');
      editBtn.setAttribute('aria-label', t('ariaEditTile', tile.name));
      editBtn.title = t('ariaEditTile', tile.name);
      editBtn.addEventListener('click', e => {
        e.stopPropagation();
        e.preventDefault();
        handleEditTile(idx, tile);
      });

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'remove';
      removeBtn.innerHTML = iconSvg('remove');
      removeBtn.setAttribute('aria-label', t('ariaRemoveTile', tile.name));
      removeBtn.title = t('ariaRemoveTile', tile.name);
      removeBtn.addEventListener('click', e => {
        e.stopPropagation();
        e.preventDefault();
        handleRemoveTile(idx, tile);
      });

      actionsEl.appendChild(editBtn);
      actionsEl.appendChild(removeBtn);

      tileEl.appendChild(linkEl);
      tileEl.appendChild(actionsEl);

      addDragListeners(tileEl, idx, !q);
      addKeyboardListeners(tileEl, idx, tile);
      tilesDiv.appendChild(tileEl);
    });

    if (rendered === 0 && q) {
      tilesDiv.appendChild(createEmptyState(q));
    }

    updateTileCounter(q ? rendered : tiles.length, tiles.length);
    updateGroupHeader(tiles.length);
  }

  function handleEditTile(idx, tile) {
    openEditTile(idx, tile);
  }

  function handleRemoveTile(idx, tile) {
    showConfirm(t('confirmDelete', tile.name), () => {
      const groupId = activeGroupId;
      const current = [...(tilesMap[groupId] || [])];
      let actualIdx = idx;
      if (current[actualIdx] !== tile) actualIdx = current.indexOf(tile);
      if (actualIdx < 0) return;

      const next = current.slice();
      next.splice(actualIdx, 1);
      // Persist immediately. Keep an undo affordance for 5 seconds, but a
      // closed tab must not resurrect the deleted tile.
      saveTilesForGroup(groupId, next, ok => {
        if (!ok) return;
        tilesMap[groupId] = next;
        if (groupId === activeGroupId) {
          cachedTiles = next;
          renderTiles(next);
        }
        showStatus(t('msgUndoDelete', tile.name), false, {
          tile,
          idx: actualIdx,
          groupId,
        });
      });
    });
  }

  // ==================== FORM CRUD ====================
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (submitBtn.disabled) return;

    const name    = tileNameInput.value.trim();
    const rawUrl  = tileUrlInput.value.trim();
    const rawIcon = tileIconInput.value.trim();
    const formatted = /^https?:\/\//i.test(rawUrl) ? rawUrl : 'https://' + rawUrl;
    const iconUrl = rawIcon && isValidHttpUrl(rawIcon) ? rawIcon : undefined;

    if (!name) { showStatus(t('errEnterName'), true); return; }
    if (!isValidHttpUrl(formatted)) { showStatus(t('errEnterUrl'), true); return; }

    const groupId = activeGroupId;
    const current = [...(tilesMap[groupId] || [])];
    const next = current.slice();
    const record = iconUrl ? { name, url: formatted, icon: iconUrl } : { name, url: formatted };
    const wasEditing = editIndex >= 0;

    if (wasEditing) {
      next[editIndex] = record;
    } else {
      if (next.length >= MAX_TILES) {
        showStatus(t('errTileLimit', MAX_TILES), true);
        return;
      }
      next.push(record);
    }

    submitBtn.disabled = true;
    saveTilesForGroup(groupId, next, ok => {
      if (!ok) {
        // Keep the modal open and the form filled so the user can retry.
        submitBtn.disabled = (editIndex < 0) && (current.length >= MAX_TILES);
        return;
      }
      tilesMap[groupId] = next;
      if (groupId === activeGroupId) {
        cachedTiles = next;
        resetForm();
        closeModal(tileModal);
        renderTiles(next);
      }
      showStatus(t(wasEditing ? 'msgUpdated' : 'msgSaved'));
    });
  });

  // Global shortcuts
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented) return;
    const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select'
      || (document.activeElement && document.activeElement.isContentEditable);

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openAddTile();
      return;
    }

    if (e.key === '/' && !typing && !activeModal) {
      e.preventDefault();
      searchInput.focus();
      return;
    }

    if (e.key === 'Escape' && !activeModal) {
      if (searchInput.value) {
        searchInput.value = '';
        renderTiles(cachedTiles);
      } else if (editIndex >= 0) {
        closeTileEditor();
      }
    }
  });

  // ==================== SEARCH ====================
  searchInput.addEventListener('input', () => {
    renderTiles(cachedTiles);
  });

  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      searchInput.value = '';
      renderTiles(cachedTiles);
      searchInput.blur();
    }
  });

  // ==================== SETTINGS ====================
  function openSettings() {
    openModal(settingsModal, closeSettings);
  }

  function closeSettingsModal() {
    closeModal(settingsModal);
  }

  settingsBtn.addEventListener('click', openSettings);
  closeSettings.addEventListener('click', closeSettingsModal);
  doneSettings.addEventListener('click', closeSettingsModal);

  function applyOpenMode() {
    tilesDiv.querySelectorAll('.tile-link').forEach(link => {
      if (openInNewTab) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      } else {
        link.removeAttribute('target');
        link.removeAttribute('rel');
      }
    });
  }

  function saveOpenMode() {
    const previous = openInNewTab;
    const next = openTilesSelect.value !== 'same';
    chrome.storage.sync.set({ openInNewTab: next }, () => {
      if (chrome.runtime.lastError) {
        openTilesSelect.value = previous ? 'new' : 'same';
        showStatus(t('errSaveSettings', chrome.runtime.lastError.message), true);
        return;
      }
      openInNewTab = next;
      applyOpenMode();
    });
  }

  openTilesSelect.addEventListener('change', saveOpenMode);

  // ==================== EXPORT ====================
  function exportTilesData() {
    const exportGroups = groupsMeta.map(g => ({
      id: g.id,
      name: g.name,
      tiles: tilesMap[g.id] || [],
    }));
    const exportData = {
      schemaVersion: SCHEMA_VERSION,
      groups: exportGroups,
      gridSize: gridSizeSelect.value,
      gridGap: gridGapSelect.value,
      openInNewTab,
      exportDate: new Date().toISOString(),
    };
    try {
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const blobUrl = URL.createObjectURL(blob);
      const isoDate = new Date().toISOString().slice(0, 10);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `dial_tiles_backup_${isoDate}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      showStatus(t('msgExportDone'));
    } catch (err) {
      showStatus(t('errExport', err.message), true);
    }
  }

  // ==================== IMPORT ====================
  const VALID_SIZES = ['small', 'medium', 'large'];

  function normalizeSize(value) {
    return VALID_SIZES.includes(value) ? value : 'medium';
  }

  function parseImportedGroups(data) {
    let rawGroups;
    if (Array.isArray(data.groups)) {
      rawGroups = data.groups;
    } else if (Array.isArray(data.tiles)) {
      rawGroups = [{ id: 'default', name: t('defaultGroupName'), tiles: data.tiles }];
    } else {
      return null;
    }

    const usedIds = new Set();
    const groups = [];
    let totalTiles = 0;
    let skippedTiles = 0;

    rawGroups.forEach(raw => {
      if (!raw || typeof raw !== 'object') return;

      let id = typeof raw.id === 'string' && raw.id ? raw.id : generateId();
      while (usedIds.has(id)) id = generateId();
      usedIds.add(id);

      const rawTiles = Array.isArray(raw.tiles) ? raw.tiles : [];
      const valid = rawTiles.filter(isValidTile);
      const capped = valid.slice(0, MAX_TILES);
      skippedTiles += rawTiles.length - capped.length;
      totalTiles += capped.length;

      const name = typeof raw.name === 'string' && raw.name.trim()
        ? raw.name.trim()
        : t('defaultGroupName');
      groups.push({ id, name, tiles: capped });
    });

    return { groups, totalTiles, skippedTiles };
  }

  function buildReplacePlan(parsed, data) {
    const groupsMetaNext = parsed.groups.map(g => ({ id: g.id, name: g.name }));
    const tilesMapNext = {};
    parsed.groups.forEach(g => { tilesMapNext[g.id] = g.tiles; });

    if (groupsMetaNext.length === 0) {
      groupsMetaNext.push({ id: 'default', name: t('defaultGroupName') });
      tilesMapNext.default = [];
    }

    const nextActiveGroup = groupsMetaNext[0].id;
    const gridSize = normalizeSize(data.gridSize);
    const gridGap = normalizeSize(data.gridGap);
    const openInNewTab = data.openInNewTab !== false;
    const toSave = {
      groups_meta: groupsMetaNext,
      activeGroup: nextActiveGroup,
      gridSize,
      gridGap,
      openInNewTab,
    };
    groupsMetaNext.forEach(g => { toSave[`group_${g.id}`] = tilesMapNext[g.id]; });

    return {
      groupsMetaNext,
      tilesMapNext,
      activeGroupId: nextActiveGroup,
      gridSize,
      gridGap,
      openInNewTab,
      toSave,
    };
  }

  function buildMergePlan(parsed) {
    const nextMap = {};
    groupsMeta.forEach(g => { nextMap[g.id] = [...(tilesMap[g.id] || [])]; });

    let newCount = 0;
    let skipCount = 0;

    parsed.groups.forEach(importedGroup => {
      const targetId = groupsMeta.find(g => g.id === importedGroup.id)?.id
        || groupsMeta.find(g => g.name === importedGroup.name)?.id
        || activeGroupId;

      const existing = [...(nextMap[targetId] || [])];
      const existingUrls = new Set(existing.map(tile => tile.url));

      importedGroup.tiles.forEach(tile => {
        if (existingUrls.has(tile.url) || existing.length >= MAX_TILES) {
          skipCount++;
        } else {
          existing.push(tile);
          existingUrls.add(tile.url);
          newCount++;
        }
      });
      nextMap[targetId] = existing;
    });

    const toSave = {};
    groupsMeta.forEach(g => {
      if (JSON.stringify(nextMap[g.id]) !== JSON.stringify(tilesMap[g.id] || [])) {
        toSave[`group_${g.id}`] = nextMap[g.id];
      }
    });

    return { nextMap, toSave, newCount, skipCount };
  }

  function applyReplaceImport(parsed, data) {
    const plan = buildReplacePlan(parsed, data);

    chrome.storage.sync.get(null, oldData => {
      if (chrome.runtime.lastError) {
        showStatus(t('errLoad', chrome.runtime.lastError.message), true);
        return;
      }
      const previous = oldData || {};
      const finalItems = {};
      Object.keys(previous).forEach(key => {
        if (!key.startsWith('group_')) finalItems[key] = previous[key];
      });
      Object.assign(finalItems, plan.toSave);

      if (syncUsageError(finalItems)) {
        showStatus(t('errQuota'), true);
        return;
      }

      const newGroupKeys = new Set(
        Object.keys(plan.toSave).filter(key => key.startsWith('group_'))
      );
      const keysToRemove = Object.keys(previous).filter(
        key => key.startsWith('group_') && !newGroupKeys.has(key)
      );

      commitSyncBatch(plan.toSave, keysToRemove, ok => {
        if (!ok) return;

        clearStatus();
        groupsMeta = plan.groupsMetaNext;
        tilesMap = plan.tilesMapNext;
        activeGroupId = plan.activeGroupId;
        searchInput.value = '';
        gridSizeSelect.value = plan.gridSize;
        gridGapSelect.value = plan.gridGap;
        setGridClasses(plan.gridSize, plan.gridGap);
        openInNewTab = plan.openInNewTab;
        openTilesSelect.value = openInNewTab ? 'new' : 'same';
        renderTabBar();
        cachedTiles = getActiveTiles();
        renderTiles(cachedTiles);
        showStatus(
          parsed.skippedTiles
            ? t('msgImportedSkipped', parsed.totalTiles, parsed.skippedTiles)
            : t('msgImported', parsed.totalTiles)
        );
      });
    });
  }

  function applyMergeImport(parsed) {
    const plan = buildMergePlan(parsed);

    chrome.storage.sync.get(null, oldData => {
      if (chrome.runtime.lastError) {
        showStatus(t('errLoad', chrome.runtime.lastError.message), true);
        return;
      }
      const previous = oldData || {};
      const finalItems = { ...previous, ...plan.toSave };

      if (syncUsageError(finalItems)) {
        showStatus(t('errQuota'), true);
        return;
      }

      const finishMerge = () => {
        Object.keys(plan.toSave).forEach(key => {
          const id = key.slice('group_'.length);
          tilesMap[id] = plan.nextMap[id];
        });
        cachedTiles = getActiveTiles();
        renderTabBar();
        renderTiles(cachedTiles);
        showStatus(t('msgMerged', plan.skipCount, plan.newCount));
      };

      if (Object.keys(plan.toSave).length === 0) {
        finishMerge();
        return;
      }

      commitSyncBatch(plan.toSave, [], ok => {
        if (ok) finishMerge();
      });
    });
  }

  function importTilesData(file) {
    const importMode = document.querySelector('input[name="importMode"]:checked')?.value || 'replace';
    const reader = new FileReader();

    reader.onerror = () => {
      showStatus(t('errImportFile', reader.error?.message || 'unknown'), true);
    };

    reader.onload = e => {
      try {
        const data = JSON.parse(e.target.result);

        if (data.schemaVersion && data.schemaVersion > SCHEMA_VERSION) {
          showStatus(t('schemaVersionWarning', data.schemaVersion), false);
        }

        const parsed = parseImportedGroups(data);
        if (!parsed) {
          showStatus(t('errImportFormat'), true);
          return;
        }

        // Reject oversized payloads before touching existing data.
        if (parsed.groups.some(g => !fitsItemQuota(g.id, g.tiles))) {
          showStatus(t('errQuota'), true);
          return;
        }

        if (importMode === 'replace') {
          showConfirm(
            t('confirmImportReplace', parsed.groups.length, parsed.totalTiles),
            () => applyReplaceImport(parsed, data)
          );
        } else {
          applyMergeImport(parsed);
        }
      } catch (err) {
        showStatus(t('errImportFile', err.message), true);
      }
    };
    reader.readAsText(file);
  }

  // ==================== IMPORT/EXPORT BUTTONS ====================
  exportButton.addEventListener('click', exportTilesData);

  importButton.addEventListener('click', () => {
    importOptions.hidden = !importOptions.hidden;
  });

  chooseFileBtn.addEventListener('click', () => importFileInput.click());

  importFileInput.addEventListener('change', e => {
    if (e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.size > 512 * 1024) {
        showStatus(t('errImportFormat'), true);
        e.target.value = '';
        return;
      }
      importTilesData(file);
      e.target.value = '';
      importOptions.hidden = true;
    }
  });

  // ==================== STORAGE SYNC ACROSS TABS ====================
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;

    const changedKeys = Object.keys(changes);
    if (changedKeys.length === 0) return;

    if (changes.lang) applyLanguageChange(changes.lang.newValue);
    if (changes.theme) applyTheme(changes.theme.newValue);
    if (changes.openInNewTab) {
      openInNewTab = changes.openInNewTab.newValue !== false;
      openTilesSelect.value = openInNewTab ? 'new' : 'same';
      applyOpenMode();
    }

    let shouldRender = false;

    // Process the group list first: group_* changes must be checked against
    // the new list, not against the stale in-memory one.
    if (changes.groups_meta) {
      const nextMeta = Array.isArray(changes.groups_meta.newValue)
        ? changes.groups_meta.newValue
        : [];
      if (nextMeta.length > 0) {
        groupsMeta = nextMeta;
        const ids = new Set(groupsMeta.map(g => g.id));
        Object.keys(tilesMap).forEach(id => {
          if (!ids.has(id)) delete tilesMap[id];
        });
        groupsMeta.forEach(g => {
          if (!Array.isArray(tilesMap[g.id])) tilesMap[g.id] = [];
        });
        if (!ids.has(activeGroupId)) activeGroupId = groupsMeta[0].id;
        renderTabBar();
        shouldRender = true;
      }
    }

    if (changes.activeGroup) {
      const nextId = changes.activeGroup.newValue;
      if (nextId && nextId !== activeGroupId && groupsMeta.some(g => g.id === nextId)) {
        activeGroupId = nextId;
        editIndex = -1;
        shouldRender = true;
      }
    }

    changedKeys.forEach(key => {
      if (!key.startsWith('group_')) return;
      const id = key.slice('group_'.length);
      if (!groupsMeta.some(g => g.id === id)) return;
      const newTiles = Array.isArray(changes[key].newValue)
        ? changes[key].newValue
        : [];
      tilesMap[id] = newTiles;
      if (id === activeGroupId) shouldRender = true;
    });

    if (changes.gridSize || changes.gridGap) {
      applyGridSettings();
    }

    if (shouldRender) {
      cachedTiles = getActiveTiles();
      renderTiles(cachedTiles);
    }
  });

  // ==================== INIT ====================
  await loadAllData();
  localizeDefaultGroupName();
  renderTabBar();
  const initialTiles = getActiveTiles();
  cachedTiles = initialTiles;
  renderTiles(initialTiles);
});
