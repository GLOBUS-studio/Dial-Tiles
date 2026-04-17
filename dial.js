'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  // ==================== DOM REFERENCES ====================
  const form            = document.getElementById('addTileForm');
  const tileNameInput   = document.getElementById('tileName');
  const tileUrlInput    = document.getElementById('tileUrl');
  const tileIconInput   = document.getElementById('tileIcon');
  const submitBtn       = document.getElementById('submitBtn');
  const cancelEditBtn   = document.getElementById('cancelEdit');
  const tilesDiv        = document.getElementById('tiles');
  const tabBar          = document.getElementById('tabBar');
  const searchInput     = document.getElementById('searchTiles');
  const gridSizeSelect  = document.getElementById('gridSize');
  const gridGapSelect   = document.getElementById('gridGap');
  const themeSelectEl   = document.getElementById('themeSelect');
  const exportButton    = document.getElementById('exportTiles');
  const importButton    = document.getElementById('importTiles');
  const importFileInput = document.getElementById('importFile');
  const chooseFileBtn   = document.getElementById('chooseFileBtn');
  const statusEl        = document.getElementById('statusMsg');
  const langSelectEl    = document.getElementById('langSelect');
  const tileCountEl     = document.getElementById('tileCount');
  const confirmModalEl   = document.getElementById('confirmModal');
  const confirmOverlayEl = document.getElementById('confirmOverlay');
  const confirmTextEl    = document.getElementById('confirmText');
  const confirmOkEl      = document.getElementById('confirmOk');
  const confirmCancelEl  = document.getElementById('confirmCancel');
  const inputModalEl     = document.getElementById('inputModal');
  const inputModalTitle  = document.getElementById('inputModalTitle');
  const inputModalField  = document.getElementById('inputModalField');
  const inputModalOk     = document.getElementById('inputModalOk');
  const inputModalCancel = document.getElementById('inputModalCancel');

  // ==================== STATE ====================
  let groupsMeta    = [];   // [{id, name}]
  let tilesMap      = {};   // {groupId: [{name, url, icon?}]}
  let activeGroupId = 'default';
  let editIndex     = -1;
  let cachedTiles   = [];
  let dragSrcIdx    = null;
  let pendingUndo   = null; // {timer, tile, idx, groupId}
  let statusTimer   = null;

  const MAX_TILES      = 80;
  const SCHEMA_VERSION = 2;

  // ==================== I18N INIT ====================
  await initI18n();
  applyI18n();

  getSupportedLanguages().forEach(code => {
    const opt = document.createElement('option');
    opt.value = code;
    opt.textContent = getLangName(code);
    if (code === getCurrentLang()) opt.selected = true;
    langSelectEl.appendChild(opt);
  });

  langSelectEl.addEventListener('change', () => {
    setLanguage(langSelectEl.value);
  });

  window.addEventListener('langchange', () => {
    applyI18n();
    langSelectEl.value = getCurrentLang();
    if (editIndex >= 0) submitBtn.textContent = t('btnSave');
    renderTabBar();
    renderTiles(cachedTiles);
  });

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

  // ==================== THEME ====================
  function applyTheme(theme) {
    const html = document.documentElement;
    html.removeAttribute('data-theme');
    if (theme === 'dark' || theme === 'light') {
      html.setAttribute('data-theme', theme);
    }
    if (themeSelectEl) themeSelectEl.value = theme || 'auto';
  }

  themeSelectEl.addEventListener('change', () => {
    const theme = themeSelectEl.value;
    chrome.storage.sync.set({ theme }, () => {
      if (!chrome.runtime.lastError) applyTheme(theme);
    });
  });

  // ==================== STATUS & UNDO ====================
  function clearStatus() {
    clearTimeout(statusTimer);
    statusEl.textContent = '';
    statusEl.className   = '';
    statusTimer = null;
  }

  function commitDelete() {
    if (!pendingUndo) return;
    const { groupId } = pendingUndo;
    pendingUndo = null;
    saveTilesForGroup(groupId, tilesMap[groupId] || []);
  }

  function showStatus(msg, isError = false, undoData = null) {
    if (pendingUndo && !undoData) commitDelete();
    clearTimeout(statusTimer);
    statusEl.textContent = '';

    if (undoData) {
      pendingUndo = undoData;
      statusEl.className = 'status-undo';
      const span = document.createElement('span');
      span.textContent = msg + ' ';
      const undoBtn = document.createElement('button');
      undoBtn.textContent = t('btnUndo');
      undoBtn.className = 'undo-btn';
      undoBtn.addEventListener('click', () => {
        clearTimeout(pendingUndo.timer);
        const undo = pendingUndo;
        pendingUndo = null;
        const tiles = tilesMap[undo.groupId] || [];
        tiles.splice(undo.idx, 0, undo.tile);
        tilesMap[undo.groupId] = tiles;
        saveTilesForGroup(undo.groupId, tiles);
        if (undo.groupId === activeGroupId) {
          cachedTiles = tiles;
          renderTiles(tiles);
          updateTileCounter(tiles.length);
        }
        clearStatus();
      });
      statusEl.appendChild(span);
      statusEl.appendChild(undoBtn);
      pendingUndo.timer = setTimeout(() => {
        commitDelete();
        clearStatus();
      }, 5000);
    } else {
      statusEl.textContent = msg;
      statusEl.className   = isError ? 'status-error' : 'status-ok';
      statusTimer = setTimeout(clearStatus, 3500);
    }
  }

  // ==================== FAVICON ====================
  const FAVICON_FALLBACK =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Crect width='16' height='16' rx='2' fill='%23bdbdbd'/%3E%3C/svg%3E";

  function getFaviconUrl(tile) {
    if (tile.icon && isValidHttpUrl(tile.icon)) return tile.icon;
    try {
      const { hostname } = new URL(tile.url);
      return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=32`;
    } catch { return FAVICON_FALLBACK; }
  }

  // ==================== CONFIRM MODAL ====================
  function showConfirm(message, onConfirm) {
    confirmTextEl.textContent = message;
    confirmModalEl.hidden     = false;
    confirmOverlayEl.hidden   = false;
    confirmOkEl.focus();

    function cleanup() {
      confirmModalEl.hidden   = true;
      confirmOverlayEl.hidden = true;
      confirmOkEl.removeEventListener('click', onOk);
      confirmCancelEl.removeEventListener('click', cleanup);
      document.removeEventListener('keydown', onKey);
      confirmOverlayEl.removeEventListener('click', cleanup);
    }
    function onOk()  { cleanup(); onConfirm(); }
    function onKey(e) { if (e.key === 'Escape') cleanup(); }

    confirmOkEl.addEventListener('click',     onOk);
    confirmCancelEl.addEventListener('click', cleanup);
    confirmOverlayEl.addEventListener('click', cleanup);
    document.addEventListener('keydown', onKey);
  }

  // ==================== INPUT MODAL (rename / add group) ====================
  function showInputModal(title, defaultValue, onConfirm) {
    inputModalTitle.textContent = title;
    inputModalField.value       = defaultValue;
    inputModalEl.hidden         = false;
    confirmOverlayEl.hidden     = false;
    inputModalField.focus();
    inputModalField.select();

    function cleanup() {
      inputModalEl.hidden     = true;
      confirmOverlayEl.hidden = true;
      document.removeEventListener('keydown', onKey);
      inputModalOk.removeEventListener('click', onOk);
      inputModalCancel.removeEventListener('click', cleanup);
      confirmOverlayEl.removeEventListener('click', cleanup);
    }
    function onOk() {
      const val = inputModalField.value.trim();
      if (!val) { inputModalField.focus(); return; }
      cleanup();
      onConfirm(val);
    }
    function onKey(e) {
      if (e.key === 'Enter')  { e.preventDefault(); onOk(); }
      if (e.key === 'Escape') cleanup();
    }

    inputModalOk.addEventListener('click',     onOk);
    inputModalCancel.addEventListener('click', cleanup, { once: true });
    confirmOverlayEl.addEventListener('click', cleanup);
    document.addEventListener('keydown', onKey);
  }

  // ==================== GRID SETTINGS ====================
  function applyGridSettings() {
    chrome.storage.sync.get({ gridSize: 'medium', gridGap: 'medium' }, s => {
      if (chrome.runtime.lastError) return;
      const validSizes = ['small', 'medium', 'large'];
      const sz = validSizes.includes(s.gridSize) ? s.gridSize : 'medium';
      const gp = validSizes.includes(s.gridGap)  ? s.gridGap  : 'medium';
      gridSizeSelect.value = sz;
      gridGapSelect.value  = gp;
      tilesDiv.className   = `size-${sz} gap-${gp}`;
    });
  }

  function saveGridSettings() {
    const validSizes = ['small', 'medium', 'large'];
    const gridSize = validSizes.includes(gridSizeSelect.value) ? gridSizeSelect.value : 'medium';
    const gridGap  = validSizes.includes(gridGapSelect.value)  ? gridGapSelect.value  : 'medium';
    chrome.storage.sync.set({ gridSize, gridGap }, () => {
      if (chrome.runtime.lastError) {
        showStatus(t('errSaveSettings', chrome.runtime.lastError.message), true);
      }
    });
    tilesDiv.className = `size-${gridSize} gap-${gridGap}`;
  }

  // ==================== STORAGE (GROUPED) ====================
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

  function saveTilesForGroup(groupId, tiles) {
    const estimated = JSON.stringify(tiles).length;
    if (estimated > chrome.storage.sync.QUOTA_BYTES_PER_ITEM * 0.9) {
      showStatus(t('errQuota'), true);
      return;
    }
    chrome.storage.sync.set({ [`group_${groupId}`]: tiles }, () => {
      if (chrome.runtime.lastError) {
        const msg = chrome.runtime.lastError.message || '';
        showStatus(
          msg.toLowerCase().includes('quota') ? t('errQuota') : t('errSave', msg),
          true
        );
      }
    });
  }

  // ==================== MIGRATION v1 -> v2 ====================
  function migrateV1(oldTiles) {
    const defaultGroup = { id: 'default', name: t('defaultGroupName') };
    groupsMeta    = [defaultGroup];
    tilesMap      = { default: oldTiles };
    activeGroupId = 'default';
    chrome.storage.sync.set({
      groups_meta:   groupsMeta,
      activeGroup:   'default',
      group_default: oldTiles,
    }, () => {
      if (!chrome.runtime.lastError) chrome.storage.sync.remove('tiles');
    });
  }

  // ==================== LOAD ALL DATA ====================
  async function loadAllData() {
    return new Promise(resolve => {
      chrome.storage.sync.get(null, allData => {
        if (chrome.runtime.lastError) {
          showStatus(t('errLoad', chrome.runtime.lastError.message), true);
          resolve();
          return;
        }

        // Apply theme
        applyTheme(allData.theme || 'auto');

        // v1 migration
        if (allData.tiles && !allData.groups_meta) {
          migrateV1(Array.isArray(allData.tiles) ? allData.tiles : []);
        } else {
          groupsMeta = allData.groups_meta;
          if (!Array.isArray(groupsMeta) || groupsMeta.length === 0) {
            groupsMeta = [{ id: 'default', name: t('defaultGroupName') }];
            saveGroupsMeta(groupsMeta);
          }
          activeGroupId = allData.activeGroup || groupsMeta[0].id;
          if (!groupsMeta.find(g => g.id === activeGroupId)) {
            activeGroupId = groupsMeta[0].id;
          }
          groupsMeta.forEach(g => {
            const key = `group_${g.id}`;
            tilesMap[g.id] = Array.isArray(allData[key]) ? allData[key] : [];
          });
        }

        // Grid settings
        const gs = allData.gridSize || 'medium';
        const gg = allData.gridGap  || 'medium';
        gridSizeSelect.value = gs;
        gridGapSelect.value  = gg;
        tilesDiv.className   = `size-${gs} gap-${gg}`;

        resolve();
      });
    });
  }

  // ==================== TILE COUNTER ====================
  // count    — displayed number (may be filtered by search)
  // total    — real tile count used for Add button / at-limit indicator
  function updateTileCounter(count, total = count) {
    tileCountEl.textContent = t('labelTileCount', count, MAX_TILES);
    submitBtn.disabled = (editIndex < 0) && (total >= MAX_TILES);
    tileCountEl.classList.toggle('at-limit', total >= MAX_TILES);
  }

  // ==================== RENDER TABS ====================
  function renderTabBar() {
    tabBar.textContent = '';

    groupsMeta.forEach(g => {
      const wrapper = document.createElement('div');
      wrapper.className = 'group-tab-wrapper';

      const btn = document.createElement('button');
      btn.className   = 'group-tab' + (g.id === activeGroupId ? ' active' : '');
      btn.textContent = g.name;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(g.id === activeGroupId));
      btn.dataset.groupId = g.id;
      btn.addEventListener('click', () => switchGroup(g.id));

      const renameBtn = document.createElement('button');
      renameBtn.className = 'tab-action-btn tab-action-rename';
      renameBtn.textContent = '\u270E';
      renameBtn.title = t('btnRenameGroup');
      renameBtn.setAttribute('aria-label', t('btnRenameGroup'));
      renameBtn.addEventListener('click', e => {
        e.stopPropagation();
        handleRenameGroup(g.id, g.name);
      });

      const deleteBtn = document.createElement('button');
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

    // Add group button
    const addBtn = document.createElement('button');
    addBtn.className = 'group-tab group-tab-add';
    addBtn.textContent = '+';
    addBtn.setAttribute('aria-label', t('btnAddGroup'));
    addBtn.title = t('btnAddGroup');
    addBtn.addEventListener('click', handleAddGroup);
    tabBar.appendChild(addBtn);
  }

  function switchGroup(id) {
    if (!groupsMeta.find(g => g.id === id)) return;
    if (pendingUndo) commitDelete();
    editIndex     = -1;
    activeGroupId = id;
    searchInput.value = '';
    chrome.storage.sync.set({ activeGroup: id });
    renderTabBar();
    const tiles = getActiveTiles();
    cachedTiles = tiles;
    renderTiles(tiles);
    updateTileCounter(tiles.length);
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
      }
    });
  }

  function handleDeleteGroup(id, name) {
    if (groupsMeta.length <= 1) {
      showStatus(t('errCannotDeleteLastGroup'), true);
      return;
    }
    showConfirm(t('confirmDeleteGroup', name), () => {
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
      updateTileCounter(tiles.length);
      showStatus(t('msgGroupDeleted', name));
    });
  }

  // ==================== DRAG & DROP ====================
  function addDragListeners(tileEl, idx) {
    tileEl.setAttribute('draggable', 'true');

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
      const tiles = [...(tilesMap[activeGroupId] || [])];
      const moved = tiles.splice(dragSrcIdx, 1)[0];
      tiles.splice(idx, 0, moved);
      tilesMap[activeGroupId] = tiles;
      cachedTiles = tiles;
      saveTilesForGroup(activeGroupId, tiles);
      renderTiles(tiles);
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
          window.open(tile.url, '_blank', 'noopener,noreferrer');
          break;
        case 'Delete':
        case 'Backspace':
          e.preventDefault();
          handleRemoveTile(idx, tile);
          break;
        case 'e':
        case 'E': {
          const el = allTiles[cur];
          if (el) handleEditTile(idx, tile, el);
          break;
        }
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
  function renderTiles(tiles) {
    dragSrcIdx = null;
    tilesDiv.textContent = '';

    const q = searchInput ? searchInput.value.trim().toLowerCase() : '';

    if (tiles.length === 0 && !q) {
      const emptyEl = document.createElement('p');
      emptyEl.className   = 'empty-state';
      emptyEl.textContent = t('emptyState');
      tilesDiv.appendChild(emptyEl);
      updateTileCounter(0);
      return;
    }

    let rendered = 0;
    tiles.forEach((tile, idx) => {
      if (q && !tile.name.toLowerCase().includes(q) && !tile.url.toLowerCase().includes(q)) return;
      rendered++;

      const tileEl     = document.createElement('div');
      tileEl.className = 'tile';
      if (idx === editIndex) tileEl.classList.add('editing');

      const contentEl     = document.createElement('div');
      contentEl.className = 'tile-content';

      const faviconEl = document.createElement('img');
      faviconEl.className = 'favicon';
      faviconEl.src       = getFaviconUrl(tile);
      faviconEl.alt       = '';
      faviconEl.width     = 16;
      faviconEl.height    = 16;
      faviconEl.addEventListener('error', () => { faviconEl.src = FAVICON_FALLBACK; }, { once: true });

      const linkEl       = document.createElement('a');
      linkEl.href        = tile.url;
      linkEl.target      = '_blank';
      linkEl.rel         = 'noopener noreferrer';
      linkEl.textContent = tile.name;

      contentEl.appendChild(faviconEl);
      contentEl.appendChild(linkEl);

      const editBtn       = document.createElement('button');
      editBtn.className   = 'edit';
      editBtn.textContent = '\u270E';
      editBtn.setAttribute('aria-label', t('ariaEditTile', tile.name));
      editBtn.addEventListener('click', e => {
        e.stopPropagation();
        handleEditTile(idx, tile, tileEl);
      });

      const removeBtn       = document.createElement('button');
      removeBtn.className   = 'remove';
      removeBtn.textContent = '\u2715';
      removeBtn.setAttribute('aria-label', t('ariaRemoveTile', tile.name));
      removeBtn.addEventListener('click', e => {
        e.stopPropagation();
        handleRemoveTile(idx, tile);
      });

      tileEl.appendChild(contentEl);
      tileEl.appendChild(editBtn);
      tileEl.appendChild(removeBtn);

      addDragListeners(tileEl, idx);
      addKeyboardListeners(tileEl, idx, tile);
      tilesDiv.appendChild(tileEl);
    });

    if (rendered === 0 && q) {
      const emptyEl = document.createElement('p');
      emptyEl.className   = 'empty-state';
      emptyEl.textContent = t('emptyState');
      tilesDiv.appendChild(emptyEl);
    }

    updateTileCounter(q ? rendered : tiles.length, tiles.length);
  }

  function handleEditTile(idx, tile, tileEl) {
    editIndex             = idx;
    tileNameInput.value   = tile.name;
    tileUrlInput.value    = tile.url;
    tileIconInput.value   = tile.icon || '';
    submitBtn.textContent = t('btnSave');
    submitBtn.disabled    = false;
    cancelEditBtn.hidden  = false;
    tileNameInput.focus();
    form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    tilesDiv.querySelectorAll('.tile').forEach(el => el.classList.remove('editing'));
    tileEl.classList.add('editing');
  }

  function handleRemoveTile(idx, tile) {
    showConfirm(t('confirmDelete', tile.name), () => {
      const tiles = [...(tilesMap[activeGroupId] || [])];
      tiles.splice(idx, 1);
      tilesMap[activeGroupId] = tiles;
      cachedTiles = tiles;
      renderTiles(tiles);
      updateTileCounter(tiles.length);
      // Defer actual storage save — allow undo
      showStatus(t('msgUndoDelete', tile.name), false, {
        tile,
        idx,
        groupId: activeGroupId,
      });
    });
  }

  // ==================== FORM CRUD ====================
  function resetForm() {
    form.reset();
    editIndex             = -1;
    submitBtn.textContent = t('btnAdd');
    cancelEditBtn.hidden  = true;
    tilesDiv.querySelectorAll('.tile.editing').forEach(el => el.classList.remove('editing'));
    const tiles = getActiveTiles();
    submitBtn.disabled = tiles.length >= MAX_TILES;
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name    = tileNameInput.value.trim();
    const rawUrl  = tileUrlInput.value.trim();
    const rawIcon = tileIconInput.value.trim();
    const formatted = /^https?:\/\//i.test(rawUrl) ? rawUrl : 'https://' + rawUrl;
    const iconUrl   = rawIcon && isValidHttpUrl(rawIcon) ? rawIcon : undefined;

    if (!name) { showStatus(t('errEnterName'), true); return; }
    if (!isValidHttpUrl(formatted)) { showStatus(t('errEnterUrl'), true); return; }

    const tiles = [...(tilesMap[activeGroupId] || [])];

    if (editIndex >= 0) {
      tiles[editIndex] = iconUrl ? { name, url: formatted, icon: iconUrl } : { name, url: formatted };
    } else {
      if (tiles.length >= MAX_TILES) {
        showStatus(t('errTileLimit', MAX_TILES), true);
        return;
      }
      tiles.push(iconUrl ? { name, url: formatted, icon: iconUrl } : { name, url: formatted });
    }

    tilesMap[activeGroupId] = tiles;
    cachedTiles = tiles;
    saveTilesForGroup(activeGroupId, tiles);
    renderTiles(tiles);
    resetForm();
    showStatus(t('msgSaved'));
  });

  cancelEditBtn.addEventListener('click', resetForm);

  // Global keyboard shortcuts
  document.addEventListener('keydown', e => {
    // Escape — cancel edit
    if (e.key === 'Escape' && editIndex >= 0) {
      resetForm();
      return;
    }
    // Ctrl+K — focus add form
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      if (document.activeElement !== tileNameInput) {
        e.preventDefault();
        tileNameInput.focus();
        form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  });

  // ==================== GRID & SETTINGS LISTENERS ====================
  gridSizeSelect.addEventListener('change', saveGridSettings);
  gridGapSelect.addEventListener('change',  saveGridSettings);

  // ==================== EXPORT ====================
  function exportTilesData() {
    const exportGroups = groupsMeta.map(g => ({
      id:    g.id,
      name:  g.name,
      tiles: tilesMap[g.id] || [],
    }));
    const exportData = {
      schemaVersion: SCHEMA_VERSION,
      groups:        exportGroups,
      gridSize:      gridSizeSelect.value,
      gridGap:       gridGapSelect.value,
      exportDate:    new Date().toISOString(),
    };
    try {
      const blob    = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const blobUrl = URL.createObjectURL(blob);
      const isoDate = new Date().toISOString().slice(0, 10);
      const a       = document.createElement('a');
      a.href        = blobUrl;
      a.download    = `dial_tiles_backup_${isoDate}.json`;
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

        // Normalize v1 and v2 formats
        let importedGroups;
        if (data.groups && Array.isArray(data.groups)) {
          importedGroups = data.groups;
        } else if (data.tiles && Array.isArray(data.tiles)) {
          importedGroups = [{ id: 'default', name: t('defaultGroupName'), tiles: data.tiles }];
        } else {
          showStatus(t('errImportFormat'), true);
          return;
        }

        if (importMode === 'replace') {
          const keysToRemove = groupsMeta.map(g => `group_${g.id}`);
          chrome.storage.sync.remove(keysToRemove);
          groupsMeta = [];
          tilesMap   = {};
          let totalImported = 0;
          let totalSkipped  = 0;

          importedGroups.forEach(g => {
            const valid = (g.tiles || []).filter(isValidTile);
            const capped = valid.slice(0, MAX_TILES);
            totalImported += capped.length;
            totalSkipped  += (g.tiles || []).length - capped.length;
            const id = g.id || generateId();
            groupsMeta.push({ id, name: g.name || t('defaultGroupName') });
            tilesMap[id] = capped;
          });

          if (groupsMeta.length === 0) {
            groupsMeta = [{ id: 'default', name: t('defaultGroupName') }];
            tilesMap   = { default: [] };
          }

          activeGroupId = groupsMeta[0].id;
          const toSave = {
            groups_meta: groupsMeta,
            activeGroup: activeGroupId,
            gridSize:    data.gridSize || 'medium',
            gridGap:     data.gridGap  || 'medium',
          };
          groupsMeta.forEach(g => { toSave[`group_${g.id}`] = tilesMap[g.id]; });

          chrome.storage.sync.set(toSave, () => {
            if (chrome.runtime.lastError) {
              showStatus(t('errImport', chrome.runtime.lastError.message), true);
              return;
            }
            applyGridSettings();
            renderTabBar();
            const tiles = getActiveTiles();
            cachedTiles = tiles;
            renderTiles(tiles);
            updateTileCounter(tiles.length);
            showStatus(
              totalSkipped
                ? t('msgImportedSkipped', totalImported, totalSkipped)
                : t('msgImported', totalImported)
            );
          });
        } else {
          // Merge by URL deduplication
          let newCount  = 0;
          let skipCount = 0;

          importedGroups.forEach(importedGroup => {
            const targetId = groupsMeta.find(g => g.id === importedGroup.id)?.id
              || groupsMeta.find(g => g.name === importedGroup.name)?.id
              || activeGroupId;

            const existing     = [...(tilesMap[targetId] || [])];
            const existingUrls = new Set(existing.map(tile => tile.url));

            (importedGroup.tiles || []).filter(isValidTile).forEach(tile => {
              if (existingUrls.has(tile.url)) {
                skipCount++;
              } else if (existing.length >= MAX_TILES) {
                skipCount++;
              } else {
                existing.push(tile);
                existingUrls.add(tile.url);
                newCount++;
              }
            });
            tilesMap[targetId] = existing;
            saveTilesForGroup(targetId, existing);
          });

          const tiles = getActiveTiles();
          cachedTiles = tiles;
          renderTabBar();
          renderTiles(tiles);
          updateTileCounter(tiles.length);
          showStatus(t('msgMerged', newCount, skipCount));
        }
      } catch (err) {
        showStatus(t('errImportFile', err.message), true);
      }
    };
    reader.readAsText(file);
  }

  // ==================== SEARCH ====================
  searchInput.addEventListener('input', () => {
    renderTiles(cachedTiles);
  });

  // ==================== IMPORT/EXPORT BUTTONS ====================
  exportButton.addEventListener('click', exportTilesData);

  importButton.addEventListener('click', () => {
    const opts = document.getElementById('importOptions');
    opts.hidden = !opts.hidden;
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
      const opts = document.getElementById('importOptions');
      if (opts) opts.hidden = true;
    }
  });

  // ==================== STORAGE SYNC ACROSS TABS ====================
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    if (changes.lang)  applyLanguageChange(changes.lang.newValue);
    if (changes.theme) applyTheme(changes.theme.newValue);

    const activeKey = `group_${activeGroupId}`;
    if (changes[activeKey]) {
      const newTiles = changes[activeKey].newValue || [];
      tilesMap[activeGroupId] = newTiles;
      cachedTiles = newTiles;
      renderTiles(newTiles);
      updateTileCounter(newTiles.length);
    }
    if (changes.groups_meta) {
      groupsMeta = changes.groups_meta.newValue || [];
      renderTabBar();
    }
    if (changes.gridSize || changes.gridGap) {
      applyGridSettings();
    }
  });

  // ==================== INIT ====================
  await loadAllData();
  renderTabBar();
  const initialTiles = getActiveTiles();
  cachedTiles = initialTiles;
  renderTiles(initialTiles);

});
