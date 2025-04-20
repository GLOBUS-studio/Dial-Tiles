document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('addTileForm');
  const tilesDiv = document.getElementById('tiles');
  const openDialButton = document.getElementById('openDial');

  function renderTiles(tiles) {
    if (!tilesDiv) return; // Проверяем наличие элемента
    tilesDiv.innerHTML = '';
    tiles.forEach((tile, idx) => {
      const tileEl = document.createElement('div');
      tileEl.className = 'tile';
      tileEl.innerHTML = `
        <a href="${tile.url}" target="_blank">${tile.name}</a>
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

  // Добавляем проверки на наличие элементов
  if (form) {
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
  }

  // Добавляем обработчик для кнопки открытия dial
  if (openDialButton) {
    openDialButton.addEventListener('click', () => {
      chrome.tabs.create({ url: 'dial.html' });
    });
  }

  // Загружаем плитки только если элемент tilesDiv существует
  if (tilesDiv) {
    loadTiles();
  }
});