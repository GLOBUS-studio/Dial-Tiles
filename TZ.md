# Техническое задание: Chrome-расширение "Dial Tiles"
### Версия 1.2 → 2.0 | Дата: 2026-03-31

---

## 1. Текущее состояние — Аудит

### 1.1 Архитектура

```
manifest.json      — MV3, CSP, icons, newtab override, i18n-namespace
i18n.js            — i18n-движок: t(), applyI18n(), setLanguage(), applyLanguageChange()
dial.js            — core: CRUD, drag&drop, export/import, grid-settings (~390 строк)
popup.js           — минимальный: open-tab + lang-switch (~40 строк)
styles.css         — стили (~240 строк), english-комментарии
_locales/en|ru/    — Chrome-native i18n для полей манифеста
icons/             — icon16/48/128.png
```

**Связи между файлами:**

```
popup.html  ──► i18n.js ──► chrome.storage.sync (lang)
                             ▲
dial.html   ──► i18n.js     │ storage.onChanged  ──► applyLanguageChange()
            ──► dial.js ──► chrome.storage.sync (tiles, gridSize, gridGap)
```

**Объём хранилища:** все плитки в одном ключе `tiles` → лимит `QUOTA_BYTES_PER_ITEM` = 8 192 байт (~50–80 плиток с типичными URL).

### 1.2 Оценка текущего состояния

| Критерий          | Оценка  | Комментарий |
|-------------------|---------|-------------|
| Безопасность      | 9.5/10  | XSS устранён, CSP, noopener, валидация URL и тайлов. Осталось: `confirm()` |
| Архитектура       | 9/10    | Чистое разделение, i18n гибко расширяем |
| Функциональность  | 8.5/10  | Есть CRUD, D&D, экспорт/импорт, i18n. Нет: поиск, категории, горячие клавиши |
| UX                | 8/10    | Статус-сообщения, aria-live, Escape-отмена. Нет: пустое состояние, undo, подсветка тайла при редактировании |
| Качество кода     | 9/10    | Читаемо, ошибки обрабатываются везде. `renderTiles()` пересоздаёт весь DOM |
| **Итог**          | **8.8/10** | Production-ready с рядом UX-незакрытий |

### 1.3 Обнаруженные проблемы

#### 🟡 Средние

| № | Описание | Файл | Строка |
|---|----------|------|--------|
| P1 | `confirm()` — синхронный, стилизовать нельзя, блокирует поток | dial.js | ~215 |
| P2 | Нет пустого состояния (empty state): при 0 плиток — пустой див без подсказки | dial.js | renderTiles() |
| P3 | Нет подсветки тайла при переходе в режим редактирования | dial.js | ~195 |
| P4 | `setTimeout(URL.revokeObjectURL, 100)` — 100 мс слишком мало на медленных ПК | dial.js | ~265 |
| P5 | Импорт заменяет ВСЕ плитки — нет режима «слияния» | dial.js | importTilesData() |
| P6 | Нет синхронизации между несколькими открытыми вкладками dial.html при изменении плиток (только lang синхронизируется через onChanged) | dial.js | — |
| P7 | В export-формате отсутствует поле версии схемы | dial.js | exportTilesData() |
| P8 | `<select>` для langSelect в dial.html заполняется JS, а не i18n-атрибутами — при медленном init возможен FOUC | dial.js | ~26–33 |

#### 🟢 Незначительные

| № | Описание |
|---|----------|
| P9 | `popup.html` использует `<h3>` вместо `<h1>` — нарушение семантики HTML |
| P10 | Нет `<meta name="viewport">` в dial.html (не критично для desktop-расширения) |
| P11 | CSS не использует переменные — сложно менять тему |
| P12 | Нет тёмной темы (prefers-color-scheme: dark) |
| P13 | Нет клавиатурной навигации по плиткам (Tab/Enter/Delete) |
| P14 | Нет горячей клавиши для открытия попапа расширения |
| P15 | Google Favicon API требует интернет — нет офлайн-заглушки (хотя SVG-fallback есть) |

---

## 2. Техническое задание на доработку

### 2.1 Принципы разработки

1. **Vanilla JS** — без внешних зависимостей и бандлеров
2. **MV3** — строгое соответствие Manifest V3
3. **Zero CVE** — OWASP Top 10, CSP, никакого eval/innerHTML с пользовательскими данными
4. **i18n-first** — каждый пользовательский текст через `t(key)`
5. **Backward-compatible storage** — миграция старого формата без потери данных
6. **Accessibility** — WCAG 2.1 AA: aria-атрибуты, фокус, keyboard nav

---

## 3. Фазы разработки

---

### Фаза 1 — Стабилизация (v1.3)
**Цель:** закрыть все найденные P1–P8 проблемы.

---

#### 3.1 P1 — Заменить `confirm()` на встроенный inline-диалог

**Файлы:** `dial.js`, `dial.html`, `styles.css`, `i18n.js`

**Техническое решение:**

В `dial.html` добавить HTML-разметку модального диалога:
```html
<div id="confirmModal" role="dialog" aria-modal="true" aria-labelledby="confirmText" hidden>
  <p id="confirmText"></p>
  <div class="confirm-actions">
    <button id="confirmOk"     data-i18n="btnConfirmOk">Delete</button>
    <button id="confirmCancel" data-i18n="btnCancel">Cancel</button>
  </div>
</div>
<div id="confirmOverlay" hidden></div>
```

В `dial.js` добавить функцию:
```js
function showConfirm(message, onConfirm) {
  confirmTextEl.textContent = message;
  confirmModalEl.hidden     = false;
  confirmOverlayEl.hidden   = false;
  confirmOkEl.focus();

  function cleanup() {
    confirmModalEl.hidden    = true;
    confirmOverlayEl.hidden  = true;
    confirmOkEl.removeEventListener('click', onOk);
    confirmCancelEl.removeEventListener('click', onCancel);
    document.removeEventListener('keydown', onKey);
  }
  function onOk()     { cleanup(); onConfirm(); }
  function onCancel() { cleanup(); }
  function onKey(e)   { if (e.key === 'Escape') cleanup(); }

  confirmOkEl.addEventListener('click', onOk, { once: true });
  confirmCancelEl.addEventListener('click', onCancel, { once: true });
  document.addEventListener('keydown', onKey);
}
```

Добавить в `i18n.js` ключи: `btnConfirmOk: 'Delete'` / `'Удалить'`.

**CSS:** позиционирование fixed overlay + card. Анимация fade-in.

---

#### 3.2 P2 — Empty state

**Файлы:** `dial.js`, `dial.html`, `styles.css`, `i18n.js`

В `renderTiles()`: если `tiles.length === 0`, показать:
```js
const emptyEl = document.createElement('p');
emptyEl.className = 'empty-state';
emptyEl.textContent = t('emptyState');
tilesDiv.appendChild(emptyEl);
```

Новые i18n ключи:
- `en`: `emptyState: 'No tiles yet. Add your first bookmark above.'`
- `ru`: `emptyState: 'Плиток нет. Добавьте первую закладку выше.'`

---

#### 3.3 P3 — Подсветка тайла при редактировании

В `editBtn.addEventListener('click')` добавить:
```js
tilesDiv.querySelectorAll('.tile').forEach(el => el.classList.remove('editing'));
tileEl.classList.add('editing');
```

В `resetForm()`: `tilesDiv.querySelectorAll('.tile.editing').forEach(el => el.classList.remove('editing'))`.

CSS:
```css
.tile.editing {
  outline: 2px solid #1976d2;
  outline-offset: 2px;
  background: #e3f2fd;
}
```

---

#### 3.4 P4 — Увеличить задержку revoke

```js
setTimeout(() => URL.revokeObjectURL(blobUrl), 5000); // было 100
```

---

#### 3.5 P5 — Режим импорта: merge или replace

В `dial.html` добавить radio-группу (скрытую до клика Import):
```html
<div id="importOptions" hidden>
  <label><input type="radio" name="importMode" value="replace" checked>
    <span data-i18n="importModeReplace">Replace all</span></label>
  <label><input type="radio" name="importMode" value="merge">
    <span data-i18n="importModeMerge">Merge (skip duplicates by URL)</span></label>
</div>
```

В `importTilesData(file)` читать `importMode`:
- `replace` — текущее поведение
- `merge` — загрузить существующие плитки, добавить только те тайлы, у которых URL не встречается в существующих

Новые i18n ключи: `importModeReplace`, `importModeMerge`, `msgMerged` (`'Merged: +$1 new, $2 duplicates skipped'`).

---

#### 3.6 P6 — Синхронизация плиток между вкладками

В `chrome.storage.onChanged` расширить обработчик:
```js
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'sync') return;
  if (changes.lang)     applyLanguageChange(changes.lang.newValue);
  if (changes.tiles)    renderTiles(changes.tiles.newValue || []);
  if (changes.gridSize || changes.gridGap) applyGridSettings();
});
```

Это гарантирует, что все открытые вкладки `dial.html` обновляются при любом изменении данных из другого окна/устройства.

---

#### 3.7 P7 — Версия схемы в экспорте

```js
const exportData = {
  schemaVersion: 1,   // <-- добавить
  tiles:      data.tiles,
  gridSize:   data.gridSize,
  gridGap:    data.gridGap,
  exportDate: new Date().toISOString(),
};
```

В импорте — проверять `schemaVersion` и логировать предупреждение если версия выше ожидаемой.

---

#### 3.8 P9 — Семантика popup.html

Заменить `<h3>` на `<h1>` в `popup.html`.

---

### Фаза 2 — UX & Accessibility (v1.5)

---

#### 3.9 Клавиатурная навигация по плиткам

**Цель:** полное управление без мыши.

Каждому `.tile` задать `tabindex="0"`. Обработчики:
- `keydown Enter` / `Space` → открыть ссылку
- `keydown Delete` / `Backspace` → удалить (с диалогом)
- `keydown e` → редактировать
- `keydown ArrowLeft` / `ArrowRight` / `ArrowUp` / `ArrowDown` → переход к соседней плитке

Реализация: хранить `NodeList` плиток, по стрелкам вычислять соседний индекс с учётом CSS-grid (columnCount через computed style).

---

#### 3.10 Тёмная тема

В `styles.css` добавить блок:
```css
@media (prefers-color-scheme: dark) {
  body                { background: #1a1a2e; color: #e0e0e0; }
  .tile               { background: #16213e; box-shadow: 0 2px 5px rgba(0,0,0,0.4); }
  .tile a             { color: #64b5f6; }
  #addTileForm input  { background: #0f3460; border-color: #444; color: #e0e0e0; }
  /* ... остальные переопределения */
}
```

Параллельно ввести CSS-переменные чтобы избежать дублирования:
```css
:root {
  --clr-primary:    #1976d2;
  --clr-surface:    #ffffff;
  --clr-bg:         #f7f7f7;
  --clr-text:       #212121;
  --radius-tile:    6px;
  --shadow-tile:    0 2px 5px rgba(0,0,0,0.1);
}
```

---

#### 3.11 Ручной выбор темы

Добавить в настройки селект/переключатель:  
`auto` (system) / `light` / `dark`

Сохранять в `chrome.storage.sync` ключ `theme`.  
При изменении — добавлять/убирать класс `.dark` на `<html>`.

---

#### 3.12 Счётчик и лимит плиток

Показывать в UI: `Tiles: 12 / 80`.  
Максимум 80 тайлов — рассчитан исходя из лимита 8 192 байт на среднем URL ~90 символов.  
При достижении 80 — отключать кнопку Add и показывать `errLimit`.

---

### Фаза 3 — Функциональное расширение (v2.0)

---

#### 3.13 Поиск / фильтрация плиток

В `dial.html` добавить над `#tiles`:
```html
<input type="search" id="searchTiles" data-i18n-placeholder="placeholderSearch" maxlength="100">
```

В `dial.js`:
```js
searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  tilesDiv.querySelectorAll('.tile').forEach((el, idx) => {
    const tile = cachedTiles[idx];
    el.hidden = q && !tile.name.toLowerCase().includes(q) && !tile.url.toLowerCase().includes(q);
  });
});
```

Кеш `cachedTiles` — массив плиток последнего рендера, исключает повторный запрос к storage.

---

#### 3.14 Категории / группы плиток

**Модель данных (storage v2):**
```js
// было:
{ tiles: [{ name, url }] }

// станет:
{
  schemaVersion: 2,
  groups: [
    { id: 'default', name: 'General', tiles: [{ name, url }] },
    { id: 'work',    name: 'Work',    tiles: [...] },
  ]
}
```

**Миграция:** при загрузке проверять `schemaVersion`. Если `1` (или нет) — оборачивать в `groups[0]` автоматически.

**UI:** горизонтальные вкладки над `#tiles`. Кнопки «Добавить группу» / «Переименовать» / «Удалить группу».  
Drag & Drop работает внутри группы и между группами.

**Влияние на storage:** группы разбить по отдельным ключам: `group_default`, `group_work` и т.д. — это обходит лимит 8 192 байт на ключ, позволяя иметь сотни плиток.

---

#### 3.15 Разбивка хранилища по ключам (преодоление лимита)

**Текущая проблема:** всё в одном ключе `tiles`, лимит ~80 плиток.

**Решение:**
```js
// Запись:
function saveTiles(groupId, tiles) {
  chrome.storage.sync.set({ [`group_${groupId}`]: tiles }, cb);
}

// Чтение всех групп:
chrome.storage.sync.get(null, data => {
  const groups = Object.entries(data)
    .filter(([k]) => k.startsWith('group_'))
    .map(([k, v]) => ({ id: k.slice(6), tiles: v }));
});
```

`QUOTA_BYTES` (102 400) / `QUOTA_BYTES_PER_ITEM` (8 192) = до 12 групп по ~80 плиток = ~960 плиток суммарно.

---

#### 3.16 Кастомные иконки плиток

Добавить третье поле в форму: `Icon URL (optional)` — принимать только `https://` (валидация через `isValidHttpUrl`).

В модель данных: `{ name, url, icon? }`.

В `renderTiles()`:
```js
faviconEl.src = tile.icon || getFaviconUrl(tile.url);
```

---

#### 3.17 Undo-удаления

Реализация через "toast с отменой":
1. При удалении — не удалять немедленно, а показывать status: `'YouTube deleted. Undo'` (ссылка-кнопка) на 5 сек.
2. Хранить `pendingDelete = { idx, tile }`.
3. По истечении таймера — выполнить реальное удаление из storage.
4. Клик "Undo" — очистить таймер, вставить тайл обратно.

---

#### 3.18 Горячая клавиша Ctrl+K для быстрого добавления

В `dial.js`:
```js
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    tileNameInput.focus();
    form.scrollIntoView({ behavior: 'smooth' });
  }
});
```

В `manifest.json` можно добавить:
```json
"commands": {
  "_execute_action": {
    "suggested_key": { "default": "Ctrl+Shift+D" },
    "description": "Open Dial Tiles popup"
  }
}
```

---

#### 3.19 Добавление нового языка (инструкция)

Добавить язык за 3 шага:

1. В `i18n.js` → `TRANSLATIONS` добавить объект с ключами (копировать `en`, перевести все строки):
   ```js
   de: { pageTitle: 'Dial Tiles', btnAdd: 'Hinzufügen', ... }
   ```

2. В `i18n.js` → `LANG_NAMES` добавить:
   ```js
   de: 'Deutsch',
   ```

3. Создать файл `_locales/de/messages.json` для перевода имени и описания расширения в Chrome Store.

---

## 4. Нефункциональные требования

### 4.1 Производительность

| Метрика | Цель |
|---------|------|
| Время открытия новой вкладки (DOMContentLoaded) | < 100 мс |
| Отрисовка 100 плиток | < 50 мс |
| Размер всех JS-файлов (gzip) | < 20 КБ |
| Количество storage-запросов при открытии | ≤ 2 |

### 4.2 Совместимость

- Chrome ≥ 109 (MV3 stable)
- Edge ≥ 109 (Chromium-based)
- Не требует Node.js, бандлера, внешних CDN

### 4.3 Доступность (Accessibility)

- WCAG 2.1 AA
- Все интерактивные элементы достижимы через Tab
- `aria-live="polite"` для статус-сообщений ✅ (уже есть)
- `role="dialog"` и `aria-modal="true"` для confirm-диалога (Фаза 1)
- Contrast ratio текста ≥ 4.5:1

---

## 5. Структура файлов после v2.0

```
manifest.json          — version: "2.0", +commands
i18n.js                — +новые ключи для всех фаз
dial.html              — +#confirmModal, #searchTiles, #importOptions, #tabBar
dial.js                — +showConfirm, +search, +groups, +keyboard nav, +undo
popup.js               — без изменений (добавить shortcut-hint)
popup.html             — без изменений
styles.css             — +CSS vars, +dark mode, +.editing, +empty-state, +confirm-modal
_locales/en/           — обновить описание
_locales/ru/           — обновить описание
_locales/de/           — (пример третьего языка)
icons/                 — без изменений
```

---

## 6. Приоритизированный бэклог

| ID  | Задача                                  | Фаза | Приоритет | Сложность |
|-----|-----------------------------------------|------|-----------|-----------|
| T01 | Inline confirm-диалог вместо confirm()  | 1    | HIGH      | M         |
| T02 | Empty state при 0 плиток                | 1    | HIGH      | S         |
| T03 | Подсветка тайла при редактировании      | 1    | HIGH      | S         |
| T04 | Синхронизация плиток между вкладками    | 1    | HIGH      | S         |
| T05 | Версия схемы в экспорте                 | 1    | MED       | S         |
| T06 | Import merge/replace mode               | 1    | MED       | M         |
| T07 | Исправить h3→h1 в popup.html            | 1    | LOW       | S         |
| T08 | Клавиатурная навигация по плиткам       | 2    | HIGH      | L         |
| T09 | Тёмная тема через CSS vars              | 2    | HIGH      | M         |
| T10 | Ручной выбор темы (auto/light/dark)     | 2    | MED       | M         |
| T11 | Счётчик и лимит плиток                  | 2    | MED       | S         |
| T12 | Поиск / фильтрация                      | 3    | HIGH      | M         |
| T13 | Категории и группы плиток               | 3    | HIGH      | XL        |
| T14 | Разбивка storage по группам             | 3    | HIGH      | L         |
| T15 | Кастомные иконки                        | 3    | MED       | M         |
| T16 | Undo-удаления                           | 3    | MED       | M         |
| T17 | Горячие клавиши (Ctrl+K, Ctrl+Shift+D)  | 3    | LOW       | S         |

Размеры: S = 1–2 ч, M = 2–4 ч, L = 4–8 ч, XL = 1–2 дня

---

## 7. Итоговая оценка и вектор развития

### Текущее состояние (v1.2): **8.8 / 10**

Расширение прошло путь от небезопасного прототипа до production-ready уровня. Код чистый, безопасный, интернационализированный.

### Цель (v2.0): **9.5 / 10**

После реализации всех фаз "Dial Tiles" станет полноценным менеджером визуальных закладок с:
- неограниченным количеством плиток (через группы)
- полной keyboard-accessibility
- тёмной и светлой темой
- встроенным поиском
- надёжной синхронизацией между устройствами

### Что намеренно не включено

- **React/Vue/любой фреймворк** — нет смысла: добавляет 40–100 КБ и усложняет публикацию
- **TypeScript** — оправдан только если проект перейдёт к команде >2 человек
- **Server-side sync** — `chrome.storage.sync` полностью закрывает задачу
- **AI-советы** по закладкам — выходит за рамки privacy-friendly расширения
