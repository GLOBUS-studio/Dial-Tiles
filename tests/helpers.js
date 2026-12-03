import { readFileSync } from 'node:fs';

const mockSource = readFileSync(new URL('./mock-chrome.js', import.meta.url), 'utf8');

export const defaultSeed = {
  lang: 'en',
  theme: 'light',
  gridSize: 'medium',
  gridGap: 'medium',
  activeGroup: 'default',
  groups_meta: [
    { id: 'default', name: 'General' },
    { id: 'work', name: 'Work' }
  ],
  group_default: [
    { name: 'GitHub', url: 'https://github.com' },
    { name: 'Figma', url: 'https://www.figma.com' },
    { name: 'Notion', url: 'https://www.notion.so' }
  ],
  group_work: [
    { name: 'Linear', url: 'https://linear.app' },
    { name: 'Vercel', url: 'https://vercel.com' }
  ]
};

export async function openDial(page, seed = defaultSeed) {
  await page.addInitScript({
    content: `window.__DIAL_SEED__ = ${JSON.stringify(seed)};\n${mockSource}`
  });
  await page.goto('/dial.html');
  await page.locator('#tiles .tile, #tiles .empty-state').first().waitFor();
}

export async function openPopup(page, seed = defaultSeed) {
  await page.addInitScript({
    content: `window.__DIAL_SEED__ = ${JSON.stringify(seed)};\n${mockSource}`
  });
  await page.goto('/popup.html');
  await page.locator('#openDial').waitFor();
}

export async function storage(page) {
  return page.evaluate(() => window.__DIAL_MOCK_DATA__);
}

export function tileByName(page, name) {
  return page.locator('.tile').filter({ has: page.locator('.tile-name', { hasText: name }) });
}
