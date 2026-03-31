document.addEventListener('DOMContentLoaded', () => {
  const form          = document.getElementById('addTileForm');
  const tileNameInput = document.getElementById('tileName');
  const tileUrlInput  = document.getElementById('tileUrl');
  const submitBtn     = document.getElementById('submitBtn');
  const cancelEditBtn = document.getElementById('cancelEdit');
  const tilesDiv      = document.getElementById('tiles');
  const gridSizeSelect   = document.getElementById('gridSize');
  const gridGapSelect    = document.getElementById('gridGap');
  const exportButton     = document.getElementById('exportTiles');
  const importButton     = document.getElementById('importTiles');
  const importFileInput  = document.getElementById('importFile');
  const statusEl         = document.getElementById('statusMsg');

  let editIndex = -1; // -1 = СЂРµР¶РёРј РґРѕР±Р°РІР»РµРЅРёСЏ, >=0 = СЂРµР¶РёРј СЂРµРґР°РєС‚РёСЂРѕРІР°РЅРёСЏ
  let statusTimer = null;

  // в”Ђв”Ђ РЈС‚РёР»РёС‚С‹ в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ

  function showStatus(msg, isError = false) {
    statusEl.textContent = msg;
    statusEl.className = isError ? 'status-error' : 'status-ok';
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      statusEl.textContent = '';
      statusEl.className = '';
    }, 3500);
  }

  // РџСЂРёРЅРёРјР°РµРј С‚РѕР»СЊРєРѕ http: Рё https: вЂ” РѕС‚РєР»РѕРЅСЏРµРј javascript:, data:, blob: Рё РґСЂ.
  function isValidHttpUrl(url) {
    try {
      const u = new URL(url);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
      return false;
    }
  }

  // Р’Р°Р»РёРґР°С†РёСЏ РѕРґРЅРѕР№ РїР»РёС‚РєРё РїРµСЂРµРґ СЃРѕС…СЂР°РЅРµРЅРёРµРј/РёРјРїРѕСЂС‚РѕРј
  function isValidTile(tile) {
    return (
      tile !== null &&
      typeof tile === 'object' &&
      typeof tile.name === 'string' && tile.name.trim() !== '' &&
      typeof tile.url === 'string' && isValidHttpUrl(tile.url)
    );
  }

  // в”Ђв”Ђ РќР°СЃС‚СЂРѕР№РєРё СЃРµС‚РєРё в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ

  function applyGridSettings() {
    chrome.storage.sync.get({ gridSize: 'medium', gridGap: 'medium' }, (settings) => {
      if (chrome.runtime.lastError) return;
      gridSizeSelect.value = settings.gridSize;
      gridGapSelect.value  = settings.gridGap;
      tilesDiv.className   = `size-${settings.gridSize} gap-${settings.gridGap}`;
    });
  }

  function saveGridSettings() {
    const gridSize = gridSizeSelect.value;
    const gridGap  = gridGapSelect.value;
    chrome.storage.sync.set({ gridSize, gridGap }, () => {
      if (chrome.runtime.lastError) {
        showStatus('РћС€РёР±РєР° СЃРѕС…СЂР°РЅРµРЅРёСЏ РЅР°СЃС‚СЂРѕРµРє: ' + chrome.runtime.lastError.message, true);
      }
    });
    tilesDiv.className = `size-${gridSize} gap-${gridGap}`;
  }

  // в”Ђв”Ђ Favicon в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ

  function getFaviconUrl(url) {
    try {
      const { hostname } = new URL(url);
      // РџРµСЂРµРґР°С‘Рј С‚РѕР»СЊРєРѕ hostname вЂ” РїРѕР»РЅС‹Р№ URL РїРѕР»СЊР·РѕРІР°С‚РµР»СЏ РЅРµ СѓС…РѕРґРёС‚ РЅР° СЃРµСЂРІРµСЂС‹ Google
      return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}`;
    } catch {
      return 'https://www.google.com/s2/favicons?domain=example.com';
    }
  }

  // в”Ђв”Ђ Drag & Drop в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ

  let dragSrcIdx = null;

  function addDragListeners(tileEl, idx, tiles) {
    tileEl.setAttribute('draggable', 'true');

    tileEl.addEventListener('dragstart', (e) => {
      dragSrcIdx = idx;
      e.dataTransfer.effectAllowed = 'move';
      tileEl.classList.add('dragging');
    });

    tileEl.addEventListener('dragend', () => {
      tileEl.classList.remove('dragging');
      tilesDiv.querySelectorAll('.tile').forEach(t => t.classList.remove('drag-over'));
    });

    tileEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      tilesDiv.querySelectorAll('.tile').forEach(t => t.classList.remove('drag-over'));
      tileEl.classList.add('drag-over');
    });

    tileEl.addEventListener('drop', (e) => {
      e.preventDefault();
      if (dragSrcIdx === null || dragSrcIdx === idx) return;
      chrome.storage.sync.get({ tiles: [] }, (data) => {
        if (chrome.runtime.lastError) return;
        const moved = data.tiles.splice(dragSrcIdx, 1)[0];
        data.tiles.splice(idx, 0, moved);
        saveTiles(data.tiles);
        renderTiles(data.tiles);
      });
    });
  }

  // в”Ђв”Ђ Р РµРЅРґРµСЂ РїР»РёС‚РѕРє в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
  // РСЃРїРѕР»СЊР·СѓРµРј createElement/textContent вЂ” РЅРёРєР°РєРѕРіРѕ innerHTML СЃ РґР°РЅРЅС‹РјРё РїРѕР»СЊР·РѕРІР°С‚РµР»СЏ

  function renderTiles(tiles) {
    tilesDiv.textContent = ''; // РѕС‡РёС‰Р°РµРј Р±РµР· innerHTML

    tiles.forEach((tile, idx) => {
      const tileEl = document.createElement('div');
      tileEl.className = 'tile';

      // --- СЃРѕРґРµСЂР¶РёРјРѕРµ ---
      const contentEl = document.createElement('div');
      contentEl.className = 'tile-content';

      const faviconEl = document.createElement('div');
      faviconEl.className = 'favicon';
      // getFaviconUrl РІРѕР·РІСЂР°С‰Р°РµС‚ URL С‚РѕР»СЊРєРѕ СЃ hostname вЂ” Р±РµР·РѕРїР°СЃРЅРѕ РґР»СЏ background-image
      faviconEl.style.backgroundImage = `url('${getFaviconUrl(tile.url)}')`;

      const linkEl = document.createElement('a');
      linkEl.href      = tile.url;   // tile.url РїСЂРѕС€С‘Р» isValidHttpUrl РїСЂРё СЃРѕС…СЂР°РЅРµРЅРёРё
      linkEl.target    = '_blank';
      linkEl.rel       = 'noopener noreferrer';
      linkEl.textContent = tile.name; // textContent вЂ” РЅРµ РёРЅС‚РµСЂРїСЂРµС‚РёСЂСѓРµС‚ HTML

      contentEl.appendChild(faviconEl);
      contentEl.appendChild(linkEl);

      // --- РєРЅРѕРїРєР° СЂРµРґР°РєС‚РёСЂРѕРІР°РЅРёСЏ ---
      const editBtn = document.createElement('button');
      editBtn.className = 'edit';
      editBtn.textContent = 'вњЋ';
      editBtn.setAttribute('aria-label', 'Р РµРґР°РєС‚РёСЂРѕРІР°С‚СЊ ' + tile.name);
      editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        editIndex = idx;
        tileNameInput.value = tile.name;
        tileUrlInput.value  = tile.url;
        submitBtn.textContent = 'РЎРѕС…СЂР°РЅРёС‚СЊ';
        cancelEditBtn.hidden  = false;
        tileNameInput.focus();
        form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });

      // --- РєРЅРѕРїРєР° СѓРґР°Р»РµРЅРёСЏ ---
      const removeBtn = document.createElement('button');
      removeBtn.className = 'remove';
      removeBtn.textContent = 'вњ•';
      removeBtn.setAttribute('aria-label', 'РЈРґР°Р»РёС‚СЊ ' + tile.name);
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm(`РЈРґР°Р»РёС‚СЊ "${tile.name}"?`)) {
          removeTile(idx);
        }
      });

      tileEl.appendChild(contentEl);
      tileEl.appendChild(editBtn);
      tileEl.appendChild(removeBtn);

      addDragListeners(tileEl, idx, tiles);
      tilesDiv.appendChild(tileEl);
    });
  }

  // в”Ђв”Ђ CRUD в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ

  function loadTiles() {
    chrome.storage.sync.get({ tiles: [] }, (data) => {
      if (chrome.runtime.lastError) {
        showStatus('РћС€РёР±РєР° Р·Р°РіСЂСѓР·РєРё: ' + chrome.runtime.lastError.message, true);
        return;
      }
      renderTiles(data.tiles);
    });
  }

  function saveTiles(tiles) {
    chrome.storage.sync.set({ tiles }, () => {
      if (chrome.runtime.lastError) {
        showStatus('РћС€РёР±РєР° СЃРѕС…СЂР°РЅРµРЅРёСЏ: ' + chrome.runtime.lastError.message, true);
      }
    });
  }

  function removeTile(idx) {
    chrome.storage.sync.get({ tiles: [] }, (data) => {
      if (chrome.runtime.lastError) return;
      data.tiles.splice(idx, 1);
      saveTiles(data.tiles);
      renderTiles(data.tiles);
    });
  }

  // в”Ђв”Ђ Р­РєСЃРїРѕСЂС‚ в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ

  function exportTilesData() {
    chrome.storage.sync.get({ tiles: [], gridSize: 'medium', gridGap: 'medium' }, (data) => {
      if (chrome.runtime.lastError) {
        showStatus('РћС€РёР±РєР° СЌРєСЃРїРѕСЂС‚Р°: ' + chrome.runtime.lastError.message, true);
        return;
      }
      const exportData = {
        tiles: data.tiles,
        gridSize: data.gridSize,
        gridGap: data.gridGap,
        exportDate: new Date().toISOString()
      };
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const blobUrl = URL.createObjectURL(blob);
      const isoDate = new Date().toISOString().slice(0, 10); // YYYY-MM-DD, РЅРµ Р·Р°РІРёСЃРёС‚ РѕС‚ Р»РѕРєР°Р»Рё
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `dial_tiles_backup_${isoDate}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
      showStatus('Р­РєСЃРїРѕСЂС‚ РІС‹РїРѕР»РЅРµРЅ');
    });
  }

  // в”Ђв”Ђ РРјРїРѕСЂС‚ в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ

  function importTilesData(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);

        if (!data.tiles || !Array.isArray(data.tiles)) {
          showStatus('РћС€РёР±РєР°: РЅРµРІРµСЂРЅС‹Р№ С„РѕСЂРјР°С‚ С„Р°Р№Р»Р°', true);
          return;
        }

        // Р¤РёР»СЊС‚СЂСѓРµРј РєР°Р¶РґС‹Р№ С‚Р°Р№Р» вЂ” РѕС‚Р±СЂР°СЃС‹РІР°РµРј Р·Р°РїРёСЃРё СЃ РЅРµРєРѕСЂСЂРµРєС‚РЅС‹РјРё РґР°РЅРЅС‹РјРё
        const validTiles = data.tiles.filter(isValidTile);
        const skipped = data.tiles.length - validTiles.length;

        chrome.storage.sync.set({
          tiles:    validTiles,
          gridSize: data.gridSize || 'medium',
          gridGap:  data.gridGap  || 'medium'
        }, () => {
          if (chrome.runtime.lastError) {
            showStatus('РћС€РёР±РєР° РёРјРїРѕСЂС‚Р°: ' + chrome.runtime.lastError.message, true);
            return;
          }
          applyGridSettings();
          renderTiles(validTiles);
          const msg = skipped
            ? `РРјРїРѕСЂС‚РёСЂРѕРІР°РЅРѕ ${validTiles.length} РїР»РёС‚РѕРє (РїСЂРѕРїСѓС‰РµРЅРѕ ${skipped} СЃ РѕС€РёР±РєР°РјРё)`
            : `РРјРїРѕСЂС‚РёСЂРѕРІР°РЅРѕ ${validTiles.length} РїР»РёС‚РѕРє`;
          showStatus(msg);
        });
      } catch (err) {
        showStatus('РћС€РёР±РєР° РїСЂРё С‡С‚РµРЅРёРё С„Р°Р№Р»Р°: ' + err.message, true);
      }
    };
    reader.readAsText(file);
  }

  // в”Ђв”Ђ Р¤РѕСЂРјР° РґРѕР±Р°РІР»РµРЅРёСЏ/СЂРµРґР°РєС‚РёСЂРѕРІР°РЅРёСЏ в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ

  function resetForm() {
    form.reset();
    editIndex = -1;
    submitBtn.textContent = 'Р”РѕР±Р°РІРёС‚СЊ';
    cancelEditBtn.hidden  = true;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = tileNameInput.value.trim();
    const rawUrl = tileUrlInput.value.trim();
    const formattedUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : 'https://' + rawUrl;

    if (!name) {
      showStatus('Р’РІРµРґРёС‚Рµ РёРјСЏ РїР»РёС‚РєРё', true);
      return;
    }
    if (!isValidHttpUrl(formattedUrl)) {
      showStatus('Р’РІРµРґРёС‚Рµ РєРѕСЂСЂРµРєС‚РЅС‹Р№ URL (http/https)', true);
      return;
    }

    chrome.storage.sync.get({ tiles: [] }, (data) => {
      if (chrome.runtime.lastError) return;
      if (editIndex >= 0) {
        data.tiles[editIndex] = { name, url: formattedUrl };
      } else {
        data.tiles.push({ name, url: formattedUrl });
      }
      saveTiles(data.tiles);
      renderTiles(data.tiles);
      resetForm();
    });
  });

  cancelEditBtn.addEventListener('click', resetForm);

  // РћС‚РјРµРЅР° СЂРµРґР°РєС‚РёСЂРѕРІР°РЅРёСЏ РїРѕ Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && editIndex >= 0) resetForm();
  });

  // в”Ђв”Ђ РќР°СЃС‚СЂРѕР№РєРё Рё СЂРµР·РµСЂРІРЅС‹Рµ РєРѕРїРёРё в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ

  gridSizeSelect.addEventListener('change', saveGridSettings);
  gridGapSelect.addEventListener('change', saveGridSettings);

  exportButton.addEventListener('click', exportTilesData);
  importButton.addEventListener('click', () => importFileInput.click());
  importFileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      importTilesData(e.target.files[0]);
      e.target.value = ''; // СЃР±СЂР°СЃС‹РІР°РµРј, С‡С‚РѕР±С‹ РјРѕР¶РЅРѕ Р±С‹Р»Рѕ РїРѕРІС‚РѕСЂРЅРѕ РёРјРїРѕСЂС‚РёСЂРѕРІР°С‚СЊ С‚РѕС‚ Р¶Рµ С„Р°Р№Р»
    }
  });

  // в”Ђв”Ђ РРЅРёС†РёР°Р»РёР·Р°С†РёСЏ в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ

  applyGridSettings();
  loadTiles();
});
