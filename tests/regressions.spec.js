import { test, expect } from '@playwright/test';
import { defaultSeed, openDial, storage, tileByName } from './helpers.js';

const PNG_1X1 = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489' +
  '0000000d49444154789c6360000002000001e221bc330000000049454e44ae426082',
  'hex'
);

async function uploadBackup(page, payload, mode = 'replace') {
  await page.locator('#settingsBtn').click();
  await page.locator('#importTiles').click();
  if (mode === 'merge') {
    await page.locator('input[name="importMode"][value="merge"]').check();
  }
  await page.locator('#importFile').setInputFiles({
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(payload))
  });
}

test.describe('Quota and storage failures', () => {
  test('counts quota in UTF-8 bytes and keeps the add modal open', async ({ page }) => {
    const seed = {
      ...defaultSeed,
      groups_meta: [{ id: 'default', name: 'General' }],
      activeGroup: 'default',
      group_default: [{ name: 'Я'.repeat(5000), url: 'https://example.com' }]
    };
    await openDial(page, seed);

    await page.locator('#addTileBtn').click();
    await page.locator('#tileName').fill('Extra');
    await page.locator('#tileUrl').fill('example.org');
    await page.locator('#submitBtn').click();

    await expect(page.locator('#statusMsg')).toContainText('Storage quota exceeded');
    await expect(page.locator('#tileModal')).toBeVisible();
    await expect(page.locator('.tile')).toHaveCount(1);
    expect((await storage(page)).group_default).toHaveLength(1);
  });

  test('keeps the modal open and reports an error when the write fails', async ({ page }) => {
    await openDial(page);
    await page.evaluate(() => { window.__DIAL_FAIL_NEXT_SET__ = true; });

    await page.locator('#addTileBtn').click();
    await page.locator('#tileName').fill('Offline');
    await page.locator('#tileUrl').fill('https://offline.example');
    await page.locator('#submitBtn').click();

    await expect(page.locator('#statusMsg')).toContainText('Error saving: Simulated storage failure');
    await expect(page.locator('#tileModal')).toBeVisible();
    await expect(page.locator('#tileName')).toHaveValue('Offline');
    expect((await storage(page)).group_default).toHaveLength(3);
  });
});

test.describe('Import safety', () => {
  test('replace import requires confirmation and cancel keeps data', async ({ page }) => {
    await openDial(page);
    await uploadBackup(page, {
      schemaVersion: 2,
      groups: [{ id: 'imported', name: 'Imported', tiles: [{ name: 'MDN', url: 'https://developer.mozilla.org' }] }]
    });

    await expect(page.locator('#confirmModal')).toBeVisible();
    await expect(page.locator('#confirmText')).toContainText('1 groups and 1 tiles');
    await page.locator('#confirmCancel').click();
    await expect(page.locator('#confirmModal')).toBeHidden();

    const data = await storage(page);
    expect(data.groups_meta.map(g => g.id)).toEqual(['default', 'work']);
    expect(data.group_default).toHaveLength(3);
    expect(data.group_imported).toBeUndefined();
  });

  test('restores the previous snapshot when a replace write fails', async ({ page }) => {
    await openDial(page);
    await uploadBackup(page, {
      schemaVersion: 2,
      groups: [{ id: 'imported', name: 'Imported', tiles: [{ name: 'MDN', url: 'https://developer.mozilla.org' }] }]
    });
    await expect(page.locator('#confirmModal')).toBeVisible();

    await page.evaluate(() => { window.__DIAL_FAIL_NEXT_SET__ = true; });
    await page.locator('#confirmOk').click();

    await expect(page.locator('#statusMsg')).toContainText('Error importing: Simulated storage failure');
    const data = await storage(page);
    expect(data.groups_meta.map(g => g.id)).toEqual(['default', 'work']);
    expect(data.group_default).toHaveLength(3);
    expect(data.group_work).toHaveLength(2);
    expect(data.group_imported).toBeUndefined();
    await expect(page.locator('.group-tab').filter({ hasText: 'Imported' })).toHaveCount(0);
  });

  test('rolls back keys created by a partially applied import', async ({ page }) => {
    await openDial(page);
    await uploadBackup(page, {
      schemaVersion: 2,
      groups: [{ id: 'imported', name: 'Imported', tiles: [{ name: 'MDN', url: 'https://developer.mozilla.org' }] }]
    });
    await expect(page.locator('#confirmModal')).toBeVisible();

    await page.evaluate(() => { window.__DIAL_FAIL_NEXT_SET_AFTER_WRITE__ = true; });
    await page.locator('#confirmOk').click();

    await expect(page.locator('#statusMsg')).toContainText('Error importing: Simulated partial storage failure');
    const data = await storage(page);
    expect(data.groups_meta.map(g => g.id)).toEqual(['default', 'work']);
    expect(data.group_default).toHaveLength(3);
    expect(data.group_work).toHaveLength(2);
    expect(data.group_imported).toBeUndefined();
    await expect(page.locator('.group-tab').filter({ hasText: 'Imported' })).toHaveCount(0);
  });

  test('rejects an oversized item before touching existing data', async ({ page }) => {
    await openDial(page);
    await uploadBackup(page, {
      schemaVersion: 2,
      groups: [{
        id: 'huge',
        name: 'Huge',
        tiles: [{ name: 'Huge', url: 'https://example.com/' + 'a'.repeat(9000) }]
      }]
    });

    await expect(page.locator('#statusMsg')).toContainText('Storage quota exceeded');
    await expect(page.locator('#confirmModal')).toBeHidden();
    const data = await storage(page);
    expect(data.groups_meta.map(g => g.id)).toEqual(['default', 'work']);
    expect(data.group_default).toHaveLength(3);
    expect(data.group_huge).toBeUndefined();
  });

  test('rejects an import that would exceed total sync quota', async ({ page }) => {
    const groups = Array.from({ length: 15 }, (_, i) => ({
      id: `g${i}`,
      name: `Group ${i}`,
      tiles: [{ name: 'Large', url: 'https://example.com/' + 'a'.repeat(7000) }]
    }));
    await openDial(page);
    await uploadBackup(page, { schemaVersion: 2, groups });

    await expect(page.locator('#confirmModal')).toBeVisible();
    await page.locator('#confirmOk').click();

    await expect(page.locator('#statusMsg')).toContainText('Storage quota exceeded');
    const data = await storage(page);
    expect(data.groups_meta.map(g => g.id)).toEqual(['default', 'work']);
    expect(data.group_default).toHaveLength(3);
    expect(data.group_g0).toBeUndefined();
  });

  test('merge import adds new tiles and skips duplicates', async ({ page }) => {
    await openDial(page);
    await uploadBackup(page, {
      schemaVersion: 2,
      groups: [{
        id: 'work',
        name: 'Work',
        tiles: [
          { name: 'Linear', url: 'https://linear.app' },
          { name: 'Sentry', url: 'https://sentry.io' }
        ]
      }]
    }, 'merge');

    await expect(page.locator('#statusMsg')).toContainText('Merged: +1 new, 1 duplicates skipped');
    await expect.poll(async () => (await storage(page)).group_work.length).toBe(3);

    await page.locator('#doneSettings').click();
    await page.locator('.group-tab').filter({ hasText: 'Work' }).click();
    await expect(tileByName(page, 'Sentry')).toBeVisible();
  });

  test('merge import with no new tiles makes no write', async ({ page }) => {
    await openDial(page);
    await uploadBackup(page, {
      schemaVersion: 2,
      groups: [{
        id: 'work',
        name: 'Work',
        tiles: [
          { name: 'Linear', url: 'https://linear.app' },
          { name: 'Vercel', url: 'https://vercel.com' }
        ]
      }]
    }, 'merge');

    await expect(page.locator('#statusMsg')).toContainText('Merged: +0 new, 2 duplicates skipped');
    expect((await storage(page)).group_work).toHaveLength(2);
  });

  test('imports a legacy v1 backup with a flat tile list', async ({ page }) => {
    await openDial(page);
    await uploadBackup(page, {
      schemaVersion: 1,
      tiles: [{ name: 'Old', url: 'https://old.example' }]
    });
    await page.locator('#confirmOk').click();

    const data = await storage(page);
    expect(data.groups_meta.map(g => g.id)).toEqual(['default']);
    expect(data.group_default).toEqual([{ name: 'Old', url: 'https://old.example' }]);
    expect(data.group_work).toBeUndefined();
    await expect(tileByName(page, 'Old')).toBeVisible();
  });

  test('uses Russian plural form in the import status', async ({ page }) => {
    await openDial(page, { ...defaultSeed, lang: 'ru' });
    await uploadBackup(page, {
      schemaVersion: 2,
      groups: [{ id: 'one', name: 'One', tiles: [{ name: 'MDN', url: 'https://developer.mozilla.org' }] }]
    });
    await page.locator('#confirmOk').click();
    await expect(page.locator('#statusMsg')).toContainText('Импортирована 1 плитка');
  });
});

test.describe('Multi-tab storage sync', () => {
  test('updates a non-active group from storage changes', async ({ page }) => {
    await openDial(page);
    await page.evaluate(() => chrome.storage.sync.set({
      group_work: [{ name: 'Sentry', url: 'https://sentry.io' }]
    }));

    await page.locator('.group-tab').filter({ hasText: 'Work' }).click();
    await expect(page.locator('.tile')).toHaveCount(1);
    await expect(tileByName(page, 'Sentry')).toBeVisible();
  });

  test('follows activeGroup changes made elsewhere', async ({ page }) => {
    await openDial(page);
    await page.evaluate(() => chrome.storage.sync.set({ activeGroup: 'work' }));

    await expect(page.locator('#groupTitle')).toHaveText('Work');
    await expect(tileByName(page, 'Linear')).toBeVisible();
  });

  test('adds groups created elsewhere and loads their tiles', async ({ page }) => {
    await openDial(page);
    await page.evaluate(() => chrome.storage.sync.set({
      groups_meta: [
        { id: 'default', name: 'General' },
        { id: 'work', name: 'Work' },
        { id: 'later', name: 'Later' }
      ],
      group_later: [{ name: 'Readwise', url: 'https://readwise.io' }]
    }));

    await page.locator('.group-tab').filter({ hasText: 'Later' }).click();
    await expect(page.locator('.tile')).toHaveCount(1);
    await expect(tileByName(page, 'Readwise')).toBeVisible();
  });
});

test.describe('Undo', () => {
  test('keeps the deletion when undo cannot be persisted', async ({ page }) => {
    await openDial(page);
    const tile = tileByName(page, 'Notion');
    await tile.hover();
    await tile.locator('.tile-actions .remove').click();
    await page.locator('#confirmOk').click();
    await expect(page.locator('.tile')).toHaveCount(2);

    await page.evaluate(() => { window.__DIAL_FAIL_NEXT_SET__ = true; });
    await page.locator('.undo-btn').click();

    await expect(page.locator('#statusMsg')).toContainText('Error saving: Simulated storage failure');
    expect((await storage(page)).group_default).toHaveLength(2);
    await expect(page.locator('.tile')).toHaveCount(2);
  });

  test('undo restores a tile after switching groups', async ({ page }) => {
    await openDial(page);
    const tile = tileByName(page, 'Notion');
    await tile.hover();
    await tile.locator('.tile-actions .remove').click();
    await page.locator('#confirmOk').click();
    await expect(page.locator('.tile')).toHaveCount(2);

    await page.locator('.group-tab').filter({ hasText: 'Work' }).click();
    await page.locator('.undo-btn').click();
    await expect.poll(async () => (await storage(page)).group_default.length).toBe(3);

    await page.locator('.group-tab').filter({ hasText: 'General' }).click();
    await expect(tileByName(page, 'Notion')).toBeVisible();
  });
});

test.describe('Favicons', () => {
  test('uses the local Chrome favicon cache for non-bundled sites', async ({ page }) => {
    await page.route('**/_favicon/**', route => route.fulfill({
      status: 200,
      contentType: 'image/png',
      body: PNG_1X1
    }));
    await openDial(page, {
      ...defaultSeed,
      group_default: [{ name: 'Example', url: 'https://example.com' }]
    });

    const src = await page.locator('.favicon').first().getAttribute('src');
    expect(src).toContain('/_favicon/?pageUrl=');
    expect(src).not.toContain('google.com');
  });

  test('keeps a custom icon URL', async ({ page }) => {
    await page.route('**/icon.png', route => route.fulfill({
      status: 200,
      contentType: 'image/png',
      body: PNG_1X1
    }));
    await openDial(page, {
      ...defaultSeed,
      group_default: [{
        name: 'Custom',
        url: 'https://example.com',
        icon: 'https://cdn.example/icon.png'
      }]
    });

    const src = await page.locator('.favicon').first().getAttribute('src');
    expect(src).toBe('https://cdn.example/icon.png');
  });
});

test.describe('Search and drag', () => {
  test('persists a drag reorder and keeps the new order', async ({ page }) => {
    await openDial(page);
    await tileByName(page, 'GitHub').dragTo(tileByName(page, 'Notion'));

    await expect.poll(async () => (await storage(page)).group_default.map(t => t.name))
      .toEqual(['Figma', 'Notion', 'GitHub']);
    await expect(page.locator('.tile-name')).toHaveText(['Figma', 'Notion', 'GitHub']);
  });

  test('disables drag reordering while a search filter is active', async ({ page }) => {
    await openDial(page);
    await expect(tileByName(page, 'GitHub')).toHaveAttribute('draggable', 'true');

    await page.locator('#searchTiles').fill('Git');
    await expect(page.locator('.tile').first()).toHaveAttribute('draggable', 'false');

    await page.locator('#searchTiles').fill('');
    await expect(tileByName(page, 'GitHub')).toHaveAttribute('draggable', 'true');
  });
});

test.describe('Focus handling', () => {
  test('does not steal focus from a field already being edited', async ({ page }) => {
    await openDial(page);
    await page.evaluate(() => {
      document.getElementById('addTileBtn').click();
      document.getElementById('tileUrl').focus();
    });
    // Let the frame that used to re-focus the name field pass.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve())));

    await expect(page.locator('#tileUrl')).toBeFocused();
  });
});

test.describe('Translations', () => {
  test('does not treat $ patterns in user values as replacement tokens', async ({ page }) => {
    await openDial(page);
    const msg = await page.evaluate(() => t('confirmDelete', 'A$&B'));
    expect(msg).toBe('Delete "A$&B"?');
  });

  test('re-translates the automatic default group name on a language switch', async ({ page }) => {
    await openDial(page, {
      ...defaultSeed,
      lang: 'ru',
      groups_meta: [{ id: 'default', name: 'Общее' }, { id: 'work', name: 'Work' }]
    });
    await expect(page.locator('#groupTitle')).toHaveText('Общее');

    await page.evaluate(() => new Promise(resolve => setLanguage('en', resolve)));

    await expect(page.locator('#groupTitle')).toHaveText('General');
    await expect(page.locator('.group-tab').filter({ hasText: 'General' })).toHaveCount(1);
    await expect.poll(async () => (await storage(page)).groups_meta[0].name).toBe('General');
  });

  test('re-translates an automatic default group name when the page loads', async ({ page }) => {
    await openDial(page, {
      ...defaultSeed,
      lang: 'en',
      groups_meta: [{ id: 'default', name: 'Общее' }, { id: 'work', name: 'Work' }]
    });

    await expect(page.locator('#groupTitle')).toHaveText('General');
    await expect.poll(async () => (await storage(page)).groups_meta[0].name).toBe('General');
  });

  test('keeps a custom default group name on a language switch', async ({ page }) => {
    await openDial(page, {
      ...defaultSeed,
      lang: 'ru',
      groups_meta: [{ id: 'default', name: 'Моя папка' }, { id: 'work', name: 'Work' }]
    });

    await page.evaluate(() => new Promise(resolve => setLanguage('en', resolve)));

    await expect(page.locator('#groupTitle')).toHaveText('Моя папка');
    await expect.poll(async () => (await storage(page)).groups_meta[0].name).toBe('Моя папка');
  });

  test('uses Russian plural forms for bookmark counts', async ({ page }) => {
    await openDial(page, { ...defaultSeed, lang: 'ru' });
    await expect(page.locator('#groupMeta')).toContainText('3 закладки');

    await page.evaluate(() => chrome.storage.sync.set({
      group_default: [{ name: 'One', url: 'https://one.example' }]
    }));
    await expect(page.locator('#groupMeta')).toContainText('1 закладка');

    await page.evaluate(() => chrome.storage.sync.set({
      group_default: Array.from({ length: 5 }, (_, i) => ({
        name: `Tile ${i}`,
        url: `https://e${i}.example`
      }))
    }));
    await expect(page.locator('#groupMeta')).toContainText('5 закладок');
  });

  test('uses Ukrainian plural forms for bookmark counts', async ({ page }) => {
    await openDial(page, { ...defaultSeed, lang: 'uk' });
    await expect(page.locator('#groupMeta')).toContainText('3 закладки');

    await page.evaluate(() => chrome.storage.sync.set({
      group_default: [{ name: 'One', url: 'https://one.example' }]
    }));
    await expect(page.locator('#groupMeta')).toContainText('1 закладка');

    await page.evaluate(() => chrome.storage.sync.set({
      group_default: Array.from({ length: 5 }, (_, i) => ({
        name: `Tile ${i}`,
        url: `https://e${i}.example`
      }))
    }));
    await expect(page.locator('#groupMeta')).toContainText('5 закладок');
  });

  test('uses Spanish plural forms for bookmark counts', async ({ page }) => {
    await openDial(page, { ...defaultSeed, lang: 'es' });
    await expect(page.locator('#groupMeta')).toContainText('3 marcadores');

    await page.evaluate(() => chrome.storage.sync.set({
      group_default: [{ name: 'One', url: 'https://one.example' }]
    }));
    await expect(page.locator('#groupMeta')).toContainText('1 marcador');

    await page.evaluate(() => chrome.storage.sync.set({
      group_default: Array.from({ length: 5 }, (_, i) => ({
        name: `Tile ${i}`,
        url: `https://e${i}.example`
      }))
    }));
    await expect(page.locator('#groupMeta')).toContainText('5 marcadores');
  });

  test('uses Polish plural forms for bookmark counts', async ({ page }) => {
    await openDial(page, { ...defaultSeed, lang: 'pl' });
    await expect(page.locator('#groupMeta')).toContainText('3 zakładki');

    await page.evaluate(() => chrome.storage.sync.set({
      group_default: [{ name: 'One', url: 'https://one.example' }]
    }));
    await expect(page.locator('#groupMeta')).toContainText('1 zakładka');

    await page.evaluate(() => chrome.storage.sync.set({
      group_default: Array.from({ length: 5 }, (_, i) => ({
        name: `Tile ${i}`,
        url: `https://e${i}.example`
      }))
    }));
    await expect(page.locator('#groupMeta')).toContainText('5 zakładek');
  });
});
