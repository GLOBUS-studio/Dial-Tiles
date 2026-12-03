/**
 * Build the Chrome Web Store package from extension/.
 *
 * Usage:
 *   node tools/package.mjs
 *   cd tests && npm run package
 *
 * Output:
 *   dist/dial-tiles-<version>.zip
 */
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const extensionDir = path.join(repoRoot, 'extension');
const manifestPath = path.join(extensionDir, 'manifest.json');

if (!existsSync(manifestPath)) {
  console.error('extension/manifest.json not found. Run this from the repository.');
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
if (!manifest.version) {
  console.error('extension/manifest.json has no version.');
  process.exit(1);
}

const require = createRequire(path.join(repoRoot, 'tests', 'package.json'));
let AdmZip;
try {
  AdmZip = require('adm-zip');
} catch {
  console.error('adm-zip is not installed. Run: cd tests && npm install');
  process.exit(1);
}

const distDir = path.join(repoRoot, 'dist');
const output = path.join(distDir, `dial-tiles-${manifest.version}.zip`);
mkdirSync(distDir, { recursive: true });

const zip = new AdmZip();
zip.addLocalFolder(extensionDir);
zip.writeZip(output);

const entries = new AdmZip(output).getEntries().map(entry => entry.entryName.replace(/\\/g, '/'));
const problems = [];
if (!entries.includes('manifest.json')) {
  problems.push('manifest.json is not at the zip root');
}
if (entries.some(entry => entry.startsWith('extension/'))) {
  problems.push('the zip contains an extra extension/ folder');
}
if (entries.some(entry => /(^|\/)node_modules\//.test(entry))) {
  problems.push('the zip contains node_modules');
}
if (entries.some(entry => /(^|\/)(\.DS_Store|Thumbs\.db)$/.test(entry))) {
  problems.push('the zip contains OS metadata files');
}

if (problems.length) {
  rmSync(output, { force: true });
  console.error('Package check failed:');
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}

console.log(
  `Packaged ${path.relative(repoRoot, output)} ` +
  `(v${manifest.version}, ${entries.length} files)`
);
