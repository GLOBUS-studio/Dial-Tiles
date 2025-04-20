document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('addTileForm');
  const tilesDiv = document.getElementById('tiles');
  const gridSizeSelect = document.getElementById('gridSize');
  const gridGapSelect = document.getElementById('gridGap');
  const exportButton = document.getElementById('exportTiles');
  const importButton = document.getElementById('importTiles');
  const importFileInput = document.getElementById('importFile');

  // Применение настроек сетки
  function applyGridSettings() {
    // Получаем сохраненные настройки или используем стандартные
    chrome.storage.sync.get({
      gridSize: 'medium',
      gridGap: 'medium'
    }, (settings) => {
      // Устанавливаем значения выпадающих списков
      gridSizeSelect.value = settings.gridSize;
      gridGapSelect.value = settings.gridGap;
      
      // Применяем классы к контейнеру плиток
      tilesDiv.className = `size-${settings.gridSize} gap-${settings.gridGap}`;
    });
  }

  // Сохранение настроек сетки
  function saveGridSettings() {
    const gridSize = gridSizeSelect.value;
    const gridGap = gridGapSelect.value;
    
    chrome.storage.sync.set({
      gridSize,
      gridGap
    });
    
    tilesDiv.className = `size-${gridSize} gap-${gridGap}`;
  }

  // Получение favicon для URL
  function getFaviconUrl(url) {
    try {
      const urlObj = new URL(url);
      return `https://www.google.com/s2/favicons?domain=${urlObj.hostname}`;
    } catch (e) {
      // Если URL неправильный, используем стандартный favicon
      return `https://www.google.com/s2/favicons?domain=example.com`;
    }
  }

  function renderTiles(tiles) {
    tilesDiv.innerHTML = '';
    tiles.forEach((tile, idx) => {
      const tileEl = document.createElement('div');
      tileEl.className = 'tile';
      
      const faviconUrl = getFaviconUrl(tile.url);
      
      tileEl.innerHTML = `
        <div class="tile-content">
          <div class="favicon" style="background-image: url('${faviconUrl}')"></div>
          <a href="${tile.url}" target="_blank">${tile.name}</a>
        </div>
        <button data-idx="${idx}" class="remove">✕</button>
      `;
      tilesDiv.appendChild(tileEl);
    });
    document.querySelectorAll('.remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = +e.target.getAttribute('data-idx');
        removeTile(idx);
      });
    });
  }

  function loadTiles() {
    chrome.storage.sync.get({tiles: []}, (data) => {
      renderTiles(data.tiles);
    });
  }

  function saveTiles(tiles) {
    chrome.storage.sync.set({tiles});
  }

  function removeTile(idx) {
    chrome.storage.sync.get({tiles: []}, (data) => {
      data.tiles.splice(idx, 1);
      saveTiles(data.tiles);
      renderTiles(data.tiles);
    });
  }

  // Экспорт плиток
  function exportTilesData() {
    chrome.storage.sync.get({tiles: [], gridSize: 'medium', gridGap: 'medium'}, (data) => {
      const exportData = {
        tiles: data.tiles,
        gridSize: data.gridSize,
        gridGap: data.gridGap,
        exportDate: new Date().toISOString()
      };
      
      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], {type: 'application/json'});
      const url = URL.createObjectURL(dataBlob);
      
      // Создаем временную ссылку для скачивания
      const a = document.createElement('a');
      a.href = url;
      a.download = `dial_tiles_backup_${new Date().toLocaleDateString().replace(/\//g, '-')}.json`;
      a.click();
      
      // Очищаем URL
      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 100);
    });
  }
  
  // Импорт плиток
  function importTilesData(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const data = JSON.parse(e.target.result);
        
        // Проверяем, что данные имеют правильную структуру
        if (!data.tiles || !Array.isArray(data.tiles)) {
          alert('Ошибка: неверный формат файла');
          return;
        }
        
        // Загружаем плитки и настройки
        chrome.storage.sync.set({
          tiles: data.tiles,
          gridSize: data.gridSize || 'medium',
          gridGap: data.gridGap || 'medium'
        }, () => {
          // Применяем настройки и перерисовываем плитки
          applyGridSettings();
          renderTiles(data.tiles);
          alert('Плитки успешно импортированы!');
        });
        
      } catch (error) {
        alert('Ошибка при чтении файла: ' + error.message);
      }
    };
    reader.readAsText(file);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('tileName').value.trim();
    const url = document.getElementById('tileUrl').value.trim();
    
    // Проверяем и форматируем URL
    let formattedUrl = url;
    if (!/^https?:\/\//i.test(url)) {
      formattedUrl = 'https://' + url;
    }
    
    if (!name || !url) return;
    
    chrome.storage.sync.get({tiles: []}, (data) => {
      data.tiles.push({name, url: formattedUrl});
      saveTiles(data.tiles);
      renderTiles(data.tiles);
      form.reset();
    });
  });

  // Обработчики изменения настроек сетки
  gridSizeSelect.addEventListener('change', saveGridSettings);
  gridGapSelect.addEventListener('change', saveGridSettings);
  
  // Обработчики экспорта/импорта
  exportButton.addEventListener('click', exportTilesData);
  importButton.addEventListener('click', () => {
    importFileInput.click();
  });
  importFileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      importTilesData(e.target.files[0]);
    }
  });

  // Инициализация
  applyGridSettings();
  loadTiles();
});