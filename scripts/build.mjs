import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { photo, https } from '../src/model.js';
import { columns } from '../src/sheet.js';
import { ui } from '../src/ui-config.js';
import { escape } from '../src/views/shared.js';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const bundle = JSON.parse(await readFile('data/wishlist.json', 'utf8'));
const shell = new Set([
  'index.html', 'manifest.json', 'src/styles.css', 'src/model.js', 'src/app.js',
  'src/sheet.js', 'src/ui-config.js', 'src/views/shared.js', 'src/views/card.js',
  'src/views/detail.js', 'src/views/deals.js', 'src/views/coupons.js', 'src/views/promotions.js',
  'data/wishlist.json', 'assets/icon.svg', 'src/theme.js',
  'assets/fonts/CourierPrime-Regular.woff2', 'assets/fonts/CourierPrime-Bold.woff2', 'assets/fonts/OFL.txt',
  'assets/icon-180.png', 'assets/icon-192.png', 'assets/icon-512.png', 'assets/icon-maskable-512.png',
]);

for (const [tab, header] of Object.entries(columns)) {
  const rows = bundle[tab.toLowerCase()];
  if (!Number.isInteger(bundle.sheet.tabs[tab]) || !Array.isArray(rows) ||
      rows.some(row => !header.split(',').every(key => Object.hasOwn(row, key)))) {
    throw new Error('Invalid bundled tab ' + tab);
  }
  for (const row of rows) {
    if (row.url && !https(row.url)) throw new Error('Unsafe store link');
    if (!row.photo_url) continue;
    const path = photo(row.photo_url);
    if (!path) throw new Error('Unsafe photo');
    if (!https(path)) {
      if (!/^assets\/products\/[\w.-]+\.(?:png|jpe?g|webp)$/i.test(path)) {
        throw new Error('Unexpected product asset');
      }
      shell.add(path);
    }
  }
}
if (!bundle.items.length || !bundle.sheet.id) throw new Error('Incomplete bundle');

const template = await readFile('scripts/sw-template.js', 'utf8');
const hash = createHash('sha256').update(template);
const files = [...shell].sort();
const credentials = /-----BEGIN [\w ]*PRIVATE KEY-----|AIza[\w-]{35}|gh[pousr]_\w{36}|\bBearer\s+[\w.-]{20,}|"(?:password|private_key|access_token|client_secret)"\s*:/i;
// Fill the initial shell before hashing so the precache version matches the served bytes.
const generated = new Map([
  ['index.html', (await readFile('index.html', 'utf8'))
    .replaceAll('{{name}}', () => escape(ui.name))
    .replace('{{loading}}', () => escape(ui.loading))],
  ['manifest.json', (await readFile('manifest.json', 'utf8'))
    .replaceAll('"{{name}}"', () => JSON.stringify(ui.name))],
]);
for (const file of files) {
  const contents = generated.get(file) ?? await readFile(file);
  if (credentials.test(contents.toString())) throw new Error('Possible credential in ' + file);
  hash.update(JSON.stringify(file)).update(contents);
}
await rm('dist', { recursive: true, force: true });
await mkdir('dist');
for (const file of files) {
  if (generated.has(file)) await writeFile('dist/' + file, generated.get(file));
  else await cp(file, 'dist/' + file);
}
await writeFile('dist/sw.js', template
  .replace('__VERSION__', hash.digest('hex').slice(0, 16))
  .replace('/* SHELL_FILES */ []', JSON.stringify(files)));
console.log(`Built ${files.length} offline files in dist.`);
