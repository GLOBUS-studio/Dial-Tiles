import { test, expect } from '@playwright/test';
import { openPopup } from './helpers.js';

test.describe('Dial popup', () => {
  test('shows language, theme and opens the dial', async ({ page }) => {
    await openPopup(page);
    await expect(page.locator('#openDial')).toBeVisible();
    await expect(page.locator('#popupLangSelect option')).toHaveCount(11);
    await expect(page.locator('#popupThemeSelect')).toHaveValue('light');

    await page.locator('#popupThemeSelect').selectOption('dark');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.locator('#popupLangSelect').selectOption('de');
    await expect(page.locator('#openDial')).toContainText('Kacheln öffnen');
  });
});
