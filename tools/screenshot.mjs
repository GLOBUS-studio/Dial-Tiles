/**
 * Capture DIAL screenshots with the real UI and mocked chrome.storage.
 *
 * Usage:
 *   node tools/screenshot.mjs
 *
 * Requires dependencies from tests/ (playwright is installed there):
 *   cd tests && npm install
 *
 * Outputs:
 *   docs/screenshot.png          - new tab, light
 *   docs/screenshot-dark.png     - new tab, dark
 *   docs/screenshot-settings.png - settings dialog
 *   docs/screenshot-popup.png    - extension popup
 */
import { createServer } from 'node:http';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..');
const siteRoot = path.join(repoRoot, 'extension');
const docs = path.join(repoRoot, 'docs');
const port = Number(process.env.PORT || 4180);

const require = createRequire(path.join(repoRoot, 'tests', 'package.json'));
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.error('Playwright is not installed. Run: cd tests && npm install');
  process.exit(1);
}

const mockSource = readFileSync(path.join(repoRoot, 'tests', 'mock-chrome.js'), 'utf8');

// Favicon fixtures so docs/ screenshots show real brand marks without
// depending on the network or on Chrome's local favicon cache.
const faviconDir = path.join(here, 'favicons');
const FAVICON_FILES = {
  'github.com': 'github.png',
  'notion.so': 'notion.png',
  'figma.com': 'figma.png',
  'linear.app': 'linear.png',
  'youtube.com': 'youtube.png',
  'vercel.com': 'vercel.png',
  'dribbble.com': 'dribbble.png',
  'developer.mozilla.org': 'mdn.png',
  'globus.studio': 'globus.png',
  'awwwards.com': 'awwwards.png',
  'are.na': 'arena.png',
  'dash.cloudflare.com': 'cloudflare.png'
};

async function mockFavicons(page) {
  await page.route(/\/_favicon\//, async route => {
    const target = new URL(route.request().url()).searchParams.get('pageUrl') || '';
    let host = '';
    try {
      host = new URL(target).hostname.replace(/^www\./, '');
    } catch { /* unknown target */ }
    const file = FAVICON_FILES[host];
    if (!file) return route.fulfill({ status: 404, body: '' });
    const body = await readFile(path.join(faviconDir, file));
    return route.fulfill({ status: 200, contentType: 'image/png', body });
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2'
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === '/') pathname = '/dial.html';

    const filePath = path.resolve(siteRoot, '.' + pathname);
    if (!filePath.startsWith(siteRoot + path.sep) && filePath !== siteRoot) {
      res.writeHead(403).end('Forbidden');
      return;
    }

    const info = await stat(filePath);
    if (!info.isFile()) throw new Error('not a file');

    const body = await readFile(filePath);
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
  }
});

const tiles = [
  { name: 'GitHub', url: 'https://github.com' },
  { name: 'Notion', url: 'https://www.notion.so' },
  { name: 'Figma', url: 'https://www.figma.com' },
  { name: 'Linear', url: 'https://linear.app' },
  { name: 'YouTube', url: 'https://www.youtube.com' },
  { name: 'Vercel', url: 'https://vercel.com' },
  { name: 'Dribbble', url: 'https://dribbble.com' },
  { name: 'MDN Web Docs', url: 'https://developer.mozilla.org' },
  { name: 'GLOBUS.studio', url: 'https://globus.studio' },
  { name: 'Awwwards', url: 'https://www.awwwards.com' },
  { name: 'Are.na', url: 'https://www.are.na' },
  { name: 'Cloudflare', url: 'https://dash.cloudflare.com' }
];

function seed(theme) {
  return {
    lang: 'en',
    theme,
    gridSize: 'medium',
    gridGap: 'medium',
    activeGroup: 'default',
    groups_meta: [
      { id: 'default', name: 'General' },
      { id: 'work', name: 'Work' },
      { id: 'design', name: 'Design' }
    ],
    group_default: tiles,
    group_work: [
      { name: 'Linear', url: 'https://linear.app' },
      { name: 'Vercel', url: 'https://vercel.com' },
      { name: 'Slack', url: 'https://slack.com' }
    ],
    group_design: [
      { name: 'Dribbble', url: 'https://dribbble.com' },
      { name: 'Awwwards', url: 'https://www.awwwards.com' }
    ]
  };
}

async function prepare(page, theme) {
  const data = seed(theme);
  await page.addInitScript({
    content: `window.__DIAL_SEED__ = ${JSON.stringify(data)};\n${mockSource}`
  });
}

async function settle(page) {
  await page.waitForLoadState('domcontentloaded');
  await page.locator('#tiles .tile').first().waitFor({ state: 'visible' });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.waitForFunction(
    () => Array.from(document.images).every(img => img.complete),
    null,
    { timeout: 8_000 }
  ).catch(() => {});
  await page.waitForTimeout(700);
}

async function main() {
  await mkdir(docs, { recursive: true });
  await new Promise(resolve => server.listen(port, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${port}`;

  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 960 },
      deviceScaleFactor: 1
    });

    const light = await context.newPage();
    await prepare(light, 'light');
    await mockFavicons(light);
    await light.goto(`${base}/dial.html`);
    await settle(light);
    await light.screenshot({ path: path.join(docs, 'screenshot.png'), fullPage: true });
    console.log('saved docs/screenshot.png');

    await light.locator('#settingsBtn').click();
    await light.locator('#settingsModal').waitFor();
    await light.waitForTimeout(350);
    await light.screenshot({ path: path.join(docs, 'screenshot-settings.png') });
    console.log('saved docs/screenshot-settings.png');

    const dark = await context.newPage();
    await prepare(dark, 'dark');
    await mockFavicons(dark);
    await dark.goto(`${base}/dial.html`);
    await settle(dark);
    await dark.screenshot({ path: path.join(docs, 'screenshot-dark.png'), fullPage: true });
    console.log('saved docs/screenshot-dark.png');

    const popupContext = await browser.newContext({
      viewport: { width: 330, height: 430 },
      deviceScaleFactor: 2
    });
    const popup = await popupContext.newPage();
    await prepare(popup, 'light');
    await popup.goto(`${base}/popup.html`);
    await popup.locator('#openDial').waitFor();
    await popup.evaluate(() => document.fonts && document.fonts.ready);
    await popup.waitForTimeout(300);
    await popup.screenshot({ path: path.join(docs, 'screenshot-popup.png'), fullPage: true });
    console.log('saved docs/screenshot-popup.png');
    await popupContext.close();

    await context.close();
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}

main().catch(err => {
  console.error(err);
  server.close(() => process.exit(1));
});
