import { test, expect } from '@playwright/test';
import { defaultSeed, openDial, storage, tileByName } from './helpers.js';

test.describe('Dial new tab', () => {
  test('renders groups, tiles and counts', async ({ page }) => {
    await openDial(page);
    await expect(page.locator('.tile')).toHaveCount(3);
    await expect(page.locator('#groupTitle')).toHaveText('General');
    await expect(page.locator('.group-tab')).toHaveCount(2);
    await expect(page.locator('#tileCount')).toHaveText('Tiles: 3 / 80');
    await expect(page.locator('.tile-name').first()).toBeVisible();
  });

  test('adds a tile through the modal', async ({ page }) => {
    await openDial(page);
    await page.locator('#addTileBtn').click();
    await expect(page.locator('#tileModal')).toBeVisible();
    await page.locator('#tileName').fill('Example');
    await page.locator('#tileUrl').fill('example.org');
    // Enter submits without depending on the modal's opening animation.
    await page.locator('#tileUrl').press('Enter');

    await expect(page.locator('#tileModal')).toBeHidden();
    await expect(tileByName(page, 'Example')).toBeVisible();
    await expect(page.locator('.tile')).toHaveCount(4);

    const data = await storage(page);
    expect(data.group_default).toHaveLength(4);
    expect(data.group_default[3]).toEqual({ name: 'Example', url: 'https://example.org' });
  });

  test('searches by name and URL and shows an empty state', async ({ page }) => {
    await openDial(page);
    await page.locator('#searchTiles').fill('fig');
    await expect(page.locator('.tile')).toHaveCount(1);
    await expect(page.locator('.tile-name')).toHaveText('Figma');
    await expect(page.locator('#tileCount')).toHaveText('Tiles: 1 / 80');

    await page.locator('#searchTiles').fill('nothing-like-this');
    await expect(page.locator('.empty-state')).toBeVisible();
    await expect(page.locator('.empty-state h3')).toHaveText('No matches');

    await page.locator('#searchTiles').press('Escape');
    await expect(page.locator('.tile')).toHaveCount(3);
  });

  test('edits an existing tile', async ({ page }) => {
    await openDial(page);
    const tile = tileByName(page, 'GitHub');
    await tile.hover();
    await tile.locator('.tile-actions .edit').click();
    await expect(page.locator('#tileModal')).toBeVisible();
    await expect(page.locator('#tileModalTitle')).toHaveText('Edit tile');
    await page.locator('#tileName').fill('GitHub Enterprise');
    await page.locator('#submitBtn').click();

    await expect(tileByName(page, 'GitHub Enterprise')).toBeVisible();
    const data = await storage(page);
    expect(data.group_default[0].name).toBe('GitHub Enterprise');
  });

  test('deletes a tile with confirmation and restores it with undo', async ({ page }) => {
    await openDial(page);
    const tile = tileByName(page, 'Notion');
    await tile.hover();
    await tile.locator('.tile-actions .remove').click();
    await expect(page.locator('#confirmModal')).toBeVisible();
    await page.locator('#confirmOk').click();

    await expect(page.locator('.tile')).toHaveCount(2);
    await expect(page.locator('#statusMsg')).toContainText('deleted');
    // Deletion is persisted immediately, not after the undo window.
    await expect.poll(async () => (await storage(page)).group_default.length).toBe(2);
    await page.locator('.undo-btn').click();
    await expect(page.locator('.tile')).toHaveCount(3);
    await expect(tileByName(page, 'Notion')).toBeVisible();
    await expect.poll(async () => (await storage(page)).group_default.length).toBe(3);
  });

  test('creates and switches groups', async ({ page }) => {
    await openDial(page);
    await page.locator('.group-tab-add').click();
    await page.locator('#inputModalField').fill('Reading');
    await page.locator('#inputModalOk').click();

    await expect(page.locator('.group-tab').filter({ hasText: 'Reading' })).toBeVisible();
    await expect(page.locator('#groupTitle')).toHaveText('Reading');

    await page.locator('.group-tab').filter({ hasText: 'Work' }).click();
    await expect(page.locator('#groupTitle')).toHaveText('Work');
    await expect(page.locator('.tile')).toHaveCount(2);
    await expect(tileByName(page, 'Linear')).toBeVisible();
  });

  test('applies grid, theme and language settings', async ({ page }) => {
    await openDial(page);
    await page.locator('#settingsBtn').click();
    await expect(page.locator('#settingsModal')).toBeVisible();
    await expect(page.locator('#settingsModal h2')).toHaveText('Settings');

    await page.locator('#gridSize').selectOption('small');
    await expect(page.locator('#tiles')).toHaveClass(/size-small/);

    await page.locator('#themeSelect').selectOption('dark');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.locator('#langSelect').selectOption('ru');
    await expect(page.locator('.hero h1')).toHaveText('Твой старт.');
    await expect(page.locator('#tileCount')).toHaveText('Плитки: 3 / 80');
  });

  test('opens tiles in a new tab by default and can switch to the same tab', async ({ page }) => {
    await openDial(page);
    const link = page.locator('.tile-link').first();
    await expect(link).toHaveAttribute('target', '_blank');

    await page.locator('#settingsBtn').click();
    await page.locator('#openTiles').selectOption('same');
    await expect.poll(async () => (await storage(page)).openInNewTab).toBe(false);

    await page.locator('#doneSettings').click();
    expect(await link.getAttribute('target')).toBeNull();
  });

  test('seeds default tiles on a fresh install', async ({ page }) => {
    await openDial(page, {});

    const names = ['Google', 'Gmail', 'Wikipedia', 'GitHub', 'ChatGPT', 'Claude', 'Reddit'];
    await expect(page.locator('.tile-name')).toHaveText(names);
    await expect(page.locator('.tile-icon img').first())
      .toHaveAttribute('src', /icons\/favicons\/google\.png/);
    await expect.poll(async () =>
      page.locator('.tile-icon img').evaluateAll(images =>
        images.every(image => image.complete && image.naturalWidth > 0)
      )
    ).toBe(true);

    const data = await storage(page);
    expect(data.groups_meta).toEqual([{ id: 'default', name: 'General' }]);
    expect(data.group_default.map(tile => tile.name)).toEqual(names);
  });

  test('imports a backup in replace mode', async ({ page }) => {
    await openDial(page);
    await page.locator('#settingsBtn').click();
    await page.locator('#importTiles').click();
    await expect(page.locator('#importOptions')).toBeVisible();

    await page.locator('#importFile').setInputFiles({
      name: 'backup.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({
        schemaVersion: 2,
        groups: [
          { id: 'imported', name: 'Imported', tiles: [{ name: 'MDN', url: 'https://developer.mozilla.org' }] }
        ],
        gridSize: 'large',
        gridGap: 'small',
        openInNewTab: false
      }))
    });

    await expect(page.locator('#confirmModal')).toBeVisible();
    await expect(page.locator('#confirmText')).toContainText('This cannot be undone');
    await page.locator('#confirmOk').click();

    await expect(page.locator('.group-tab').filter({ hasText: 'Imported' })).toBeVisible();
    await expect(page.locator('#tiles')).toHaveClass(/size-large/);
    await expect(page.locator('#openTiles')).toHaveValue('same');
    expect(await page.locator('.tile-link').first().getAttribute('target')).toBeNull();
    await expect(tileByName(page, 'MDN')).toBeVisible();
    await expect(page.locator('#statusMsg')).toContainText('Imported 1');

    const data = await storage(page);
    expect(data.groups_meta).toEqual([{ id: 'imported', name: 'Imported' }]);
    expect(data.group_imported).toHaveLength(1);
    expect(data.group_default).toBeUndefined();
    expect(data.group_work).toBeUndefined();
  });

  test('keyboard: Ctrl+K opens add modal, Escape closes it', async ({ page }) => {
    await openDial(page);
    await page.keyboard.press('Control+K');
    await expect(page.locator('#tileModal')).toBeVisible();
    await expect(page.locator('#tileName')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#tileModal')).toBeHidden();
  });

  test('empty collection shows the first-tile call to action', async ({ page }) => {
    await openDial(page, {
      lang: 'en',
      theme: 'light',
      activeGroup: 'default',
      groups_meta: [{ id: 'default', name: 'General' }],
      group_default: []
    });
    await expect(page.locator('.empty-state')).toBeVisible();
    await expect(page.locator('.empty-state h3')).toHaveText('Your dial is empty');
    await page.locator('.empty-state .btn-accent').click();
    await expect(page.locator('#tileModal')).toBeVisible();
  });

  test('mobile layout stays inside the viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openDial(page);
    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(1);
    await expect(page.locator('#searchTiles')).toBeVisible();
    await expect(page.locator('.tile')).toHaveCount(3);
  });

  test('small tiles keep short names and hosts unclipped', async ({ page }) => {
    await openDial(page, {
      ...defaultSeed,
      gridSize: 'small',
      group_default: [
        { name: 'LinkedIn', url: 'https://www.linkedin.com/feed/' },
        { name: 'GS APAC', url: 'https://glassdoor.com/partner/GS-APAC' }
      ]
    });

    const overflow = await page.locator('.tile').first().evaluate(tile => {
      const name = tile.querySelector('.tile-name');
      const host = tile.querySelector('.tile-host');
      return {
        name: name.scrollWidth - name.clientWidth,
        host: host.scrollWidth - host.clientWidth
      };
    });

    expect(overflow.name).toBeLessThanOrEqual(1);
    expect(overflow.host).toBeLessThanOrEqual(1);

    // Actions live in their own column on the right: they must not cover
    // the favicon or the text.
    const layout = await page.locator('.tile').first().evaluate(tile => {
      const rect = selector => tile.querySelector(selector).getBoundingClientRect();
      const icon = rect('.tile-icon');
      const name = rect('.tile-name');
      const actions = rect('.tile-actions');
      return {
        iconRight: icon.right,
        nameRight: name.right,
        actionsLeft: actions.left,
        actionsRight: actions.right,
        tileRight: tile.getBoundingClientRect().right
      };
    });

    expect(layout.actionsLeft).toBeGreaterThan(layout.iconRight);
    expect(layout.nameRight).toBeLessThanOrEqual(layout.actionsLeft);
    expect(layout.actionsRight).toBeLessThanOrEqual(layout.tileRight);
  });

  test('small tile delete asks for confirmation', async ({ page }) => {
    await openDial(page, { ...defaultSeed, gridSize: 'small' });
    const tile = tileByName(page, 'GitHub');
    await tile.hover();
    await tile.locator('.tile-actions .remove').click();

    await expect(page.locator('#confirmModal')).toBeVisible();
    await expect(page.locator('#confirmText')).toContainText('GitHub');

    await page.locator('#confirmCancel').click();
    await expect(page.locator('#confirmModal')).toBeHidden();
    await expect(page.locator('.tile')).toHaveCount(3);
  });

  test('hero subtitle stays on one line on desktop for every locale', async ({ page }) => {
    await openDial(page);
    const langs = await page.evaluate(() => getSupportedLanguages());
    const wrapped = [];

    for (const lang of langs) {
      await page.evaluate(code => new Promise(resolve => setLanguage(code, resolve)), lang);
      const lines = await page.locator('.hero-sub').evaluate(el => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return range.getClientRects().length;
      });
      if (lines !== 1) wrapped.push(lang);
    }

    expect(wrapped).toEqual([]);
  });

  test('loads all 11 interface languages', async ({ page }) => {
    await openDial(page);
    const langs = await page.evaluate(() => getSupportedLanguages());
    expect(langs).toEqual(['en', 'ru', 'uk', 'de', 'es', 'pt', 'fr', 'pl', 'tr', 'it', 'id']);
    await expect(page.locator('#langSelect option')).toHaveCount(11);
  });
});

test.describe('Language', () => {
  test.use({ locale: 'de-DE' });

  test('auto-detects the browser language on first run', async ({ page }) => {
    const seed = { ...defaultSeed };
    delete seed.lang;

    await openDial(page, seed);

    await expect(page.locator('.hero h1')).toHaveText('Dein Dial.');
    await expect(page.locator('#langSelect')).toHaveValue('de');
  });
});

test.describe('Language: Ukrainian', () => {
  test.use({ locale: 'uk-UA' });

  test('auto-detects Ukrainian on first run', async ({ page }) => {
    const seed = { ...defaultSeed };
    delete seed.lang;

    await openDial(page, seed);

    await expect(page.locator('.hero h1')).toHaveText('Твій старт.');
    await expect(page.locator('#langSelect')).toHaveValue('uk');
  });
});

test.describe('Language: Portuguese (Brazil)', () => {
  test.use({ locale: 'pt-BR' });

  test('maps pt-BR to the Portuguese locale', async ({ page }) => {
    const seed = { ...defaultSeed };
    delete seed.lang;

    await openDial(page, seed);

    await expect(page.locator('.hero h1')).toHaveText('Seu início.');
    await expect(page.locator('#langSelect')).toHaveValue('pt');
  });
});
