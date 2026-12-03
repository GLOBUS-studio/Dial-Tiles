/**
 * Generate Chrome Web Store screenshots and promotional images.
 *
 * Usage:
 *   node tools/store-assets.mjs
 *
 * Outputs (docs/store/):
 *   screenshot-light-1280x800.png
 *   screenshot-dark-1280x800.png
 *   screenshot-settings-1280x800.png
 *   store-icon-128.png
 *   promo-440x280.png
 *   marquee-1400x560.png
 */
import { createServer } from 'node:http';
import { mkdir, readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..');
const siteRoot = path.join(repoRoot, 'extension');
const outDir = path.join(repoRoot, 'docs', 'store');
const faviconDir = path.join(here, 'favicons');
const port = Number(process.env.PORT || 4181);

const require = createRequire(path.join(repoRoot, 'tests', 'package.json'));
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.error('Playwright is not installed. Run: cd tests && npm install');
  process.exit(1);
}

const mockSource = readFileSync(path.join(repoRoot, 'tests', 'mock-chrome.js'), 'utf8');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2'
};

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
  'dash.cloudflare.com': 'cloudflare.png',
  'google.com': 'google.png',
  'mail.google.com': 'gmail.png',
  'wikipedia.org': 'wikipedia.png',
  'chatgpt.com': 'chatgpt.png',
  'claude.ai': 'claude.png',
  'reddit.com': 'reddit.png'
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

const groups = [
  { id: 'default', name: 'General' },
  { id: 'work', name: 'Work' },
  { id: 'design', name: 'Design' }
];

const generalTiles = [
  { name: 'Google', url: 'https://www.google.com' },
  { name: 'Gmail', url: 'https://mail.google.com' },
  { name: 'YouTube', url: 'https://www.youtube.com' },
  { name: 'Wikipedia', url: 'https://www.wikipedia.org' },
  { name: 'GitHub', url: 'https://github.com' },
  { name: 'ChatGPT', url: 'https://chatgpt.com' },
  { name: 'Claude', url: 'https://claude.ai' },
  { name: 'Reddit', url: 'https://www.reddit.com' }
];

function seed(theme) {
  return {
    lang: 'en',
    theme,
    gridSize: 'medium',
    gridGap: 'medium',
    activeGroup: 'default',
    groups_meta: groups,
    group_default: generalTiles,
    group_work: [
      { name: 'Notion', url: 'https://www.notion.so' },
      { name: 'Linear', url: 'https://linear.app' },
      { name: 'Figma', url: 'https://www.figma.com' }
    ],
    group_design: [
      { name: 'Dribbble', url: 'https://dribbble.com' },
      { name: 'Awwwards', url: 'https://www.awwwards.com' },
      { name: 'Are.na', url: 'https://www.are.na' }
    ]
  };
}

async function prepare(page, theme) {
  const data = seed(theme);
  await page.addInitScript({
    content: `window.__DIAL_SEED__ = ${JSON.stringify(data)};\n${mockSource}`
  });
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

async function settle(page) {
  await page.locator('#tiles .tile').first().waitFor({ state: 'visible' });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.waitForFunction(
    () => Array.from(document.images).every(img => img.complete),
    null,
    { timeout: 8_000 }
  ).catch(() => {});
  await page.waitForTimeout(500);
}

function brandMark(size) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <rect width="32" height="32" rx="9" fill="#182735"/>
    <circle cx="16" cy="16" r="7.25" stroke="#EA4335" stroke-width="2"/>
    <circle cx="16" cy="16" r="2.25" fill="#EA4335"/>
    <path d="M16 8.75V5.5M16 26.5v-3.25M8.75 16H5.5M26.5 16h-3.25" stroke="#EA4335" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`;
}

function dataUri(file) {
  return `data:image/png;base64,${readFileSync(path.join(faviconDir, file)).toString('base64')}`;
}

function promoHtml(width, height) {
  const big = width > 700;
  const pad = big ? 68 : 28;
  const logo = big ? 70 : 42;
  const title = big ? 96 : 46;
  const tagline = big ? 22 : 13;
  const kicker = big ? 13 : 10;
  const card = big ? 92 : 46;
  const icons = ['google.png', 'github.png', 'chatgpt.png', 'wikipedia.png'];
  const cards = icons.map((file, index) => `
    <div class="mini" style="--i:${index}">
      <img src="${dataUri(file)}" alt="">
    </div>
  `).join('');

  return `<!doctype html>
  <html><head><meta charset="utf-8"><style>
    @font-face { font-family: 'Manrope'; src: url('http://127.0.0.1:${port}/fonts/manrope-700-latin.woff2') format('woff2'); font-weight: 700; }
    @font-face { font-family: 'Montserrat'; src: url('http://127.0.0.1:${port}/fonts/montserrat-500-latin.woff2') format('woff2'); font-weight: 500; }
    * { box-sizing: border-box; }
    html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; }
    body {
      background: #182735;
      color: #F6F7F8;
      font-family: 'Montserrat', sans-serif;
      position: relative;
    }
    body::before {
      content: '';
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px);
      background-size: ${big ? 54 : 30}px ${big ? 54 : 30}px;
    }
    body::after {
      content: '';
      position: absolute;
      width: ${big ? 620 : 260}px;
      height: ${big ? 620 : 260}px;
      right: ${big ? -180 : -100}px;
      top: ${big ? -220 : -110}px;
      background: radial-gradient(circle, rgba(234,67,53,0.28), transparent 65%);
    }
    .wrap {
      position: relative;
      z-index: 1;
      height: 100%;
      padding: ${pad}px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .brand { display: flex; align-items: center; gap: ${big ? 14 : 9}px; }
    .brand .name {
      font-family: 'Manrope', sans-serif;
      font-size: ${big ? 22 : 13}px;
      font-weight: 700;
      letter-spacing: 0.16em;
    }
    .brand .by {
      margin-top: ${big ? 4 : 2}px;
      color: #93a1ad;
      font-family: monospace;
      font-size: ${big ? 10 : 7}px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
    }
    .copy { max-width: ${big ? 760 : 290}px; }
    .kicker {
      margin: 0 0 ${big ? 14 : 7}px;
      color: #EA4335;
      font-family: monospace;
      font-size: ${kicker}px;
      letter-spacing: 0.2em;
      text-transform: uppercase;
    }
    h1 {
      margin: 0;
      font-family: 'Manrope', sans-serif;
      font-size: ${title}px;
      font-weight: 700;
      line-height: 0.94;
      letter-spacing: -0.055em;
    }
    p {
      margin: ${big ? 20 : 9}px 0 0;
      max-width: ${big ? 640 : 260}px;
      color: #b9c3cc;
      font-size: ${tagline}px;
      line-height: 1.5;
    }
    .tiles {
      position: absolute;
      right: ${big ? 70 : 24}px;
      bottom: ${big ? 66 : 24}px;
      display: grid;
      grid-template-columns: repeat(2, ${card}px);
      gap: ${big ? 12 : 6}px;
      transform: rotate(-4deg);
    }
    .mini {
      width: ${card}px;
      height: ${card}px;
      display: grid;
      place-items: center;
      border: 1px solid rgba(255,255,255,0.14);
      border-radius: ${big ? 20 : 11}px;
      background: rgba(246,247,248,0.07);
      box-shadow: 0 18px 40px rgba(0,0,0,0.18);
      animation: fade 0.6s ease both;
      animation-delay: calc(var(--i) * 70ms);
    }
    .mini img { width: ${big ? 42 : 22}px; height: ${big ? 42 : 22}px; object-fit: contain; }
    @keyframes fade { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
  </style></head>
  <body>
    <div class="wrap">
      <div class="brand">
        ${brandMark(logo)}
        <div>
          <div class="name">DIAL TILES</div>
          <div class="by">by GLOBUS.studio</div>
        </div>
      </div>
      <div class="copy">
        <p class="kicker">Quiet new tab</p>
        <h1>Your dial.</h1>
        <p>Less noise. More order. Everything you open in one place.</p>
      </div>
    </div>
    <div class="tiles">${cards}</div>
  </body></html>`;
}

async function screenshotPage(browser, theme, name) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1
  });
  const page = await context.newPage();
  await prepare(page, theme);
  await page.goto(`http://127.0.0.1:${port}/dial.html`);
  await settle(page);
  await page.screenshot({ path: path.join(outDir, name) });
  await context.close();
}

async function screenshotSettings(browser) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1
  });
  const page = await context.newPage();
  await prepare(page, 'light');
  await page.goto(`http://127.0.0.1:${port}/dial.html`);
  await settle(page);
  await page.locator('#settingsBtn').click();
  await page.locator('#settingsModal').waitFor();
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(outDir, 'screenshot-settings-1280x800.png') });
  await context.close();
}

async function screenshotPromo(browser, width, height, name) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1
  });
  const page = await context.newPage();
  await page.setContent(promoHtml(width, height), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outDir, name) });
  await context.close();
}

async function screenshotStoreIcon(browser) {
  const context = await browser.newContext({
    viewport: { width: 128, height: 128 },
    deviceScaleFactor: 1
  });
  const page = await context.newPage();
  await page.setContent(`<!doctype html><style>
    html, body { margin: 0; width: 128px; height: 128px; background: transparent; }
    body { display: grid; place-items: center; }
  </style>${brandMark(96)}`);
  await page.screenshot({
    path: path.join(outDir, 'store-icon-128.png'),
    omitBackground: true
  });
  await context.close();
}

async function main() {
  await mkdir(outDir, { recursive: true });
  await new Promise(resolve => server.listen(port, '127.0.0.1', resolve));

  const browser = await chromium.launch();
  try {
    await screenshotPage(browser, 'light', 'screenshot-light-1280x800.png');
    await screenshotPage(browser, 'dark', 'screenshot-dark-1280x800.png');
    await screenshotSettings(browser);
    await screenshotStoreIcon(browser);
    await screenshotPromo(browser, 440, 280, 'promo-440x280.png');
    await screenshotPromo(browser, 1400, 560, 'marquee-1400x560.png');
    console.log('Store assets written to docs/store/');
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}

main().catch(error => {
  console.error(error);
  server.close(() => process.exit(1));
});
