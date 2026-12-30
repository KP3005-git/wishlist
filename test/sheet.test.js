import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { columns, loadWishlist, parseCSV } from '../src/sheet.js';

const bundle = JSON.parse(await readFile(new URL('../data/wishlist.json', import.meta.url)));
const store = () => ({
  getItem() { return this.value; },
  setItem(key, value) { this.value = value; },
});

test('CSV handles BOM, escaped quotes, commas, quoted newlines, trailing blanks and CRLF', () => {
  assert.deepEqual(parseCSV('\uFEFFa,b,c\r\n"a, ""quote""","line\nbreak",\r\n'),
    [['a', 'b', 'c'], ['a, "quote"', 'line\nbreak', '']]);
  assert.throws(() => parseCSV('x,"oops'));
  assert.throws(() => parseCSV('"oops"x'));
});

async function snapshot(storage, failure) {
  const requests = [];
  const frames = [];
  await loadWishlist(bundle, storage, (data, saved) => frames.push([data, saved]), async (url, options) => {
    requests.push([url, options]);
    const tab = Object.keys(columns).find(name => url.endsWith('=' + bundle.sheet.tabs[name]));
    if (tab === 'Coupons' && failure) return failure();
    const row = tab === 'Items' ? '\r\nx,Live,,,not bought,,' : '';
    return new Response(columns[tab] + row);
  });
  assert.equal(new Set(requests.map(([url]) => url)).size, 4);
  for (const [url, options] of requests) {
    assert.ok(url.includes(bundle.sheet.id));
    assert.equal(options.credentials, 'omit');
    assert.ok(options.signal instanceof AbortSignal);
  }
  return frames;
}

test('first load uses bundled data after network failure, HTML, bad status or bad header', async () => {
  for (const failure of [
    () => { throw new Error('Offline'); },
    () => new Response('Private', { status: 403 }),
    () => new Response(columns.Coupons, { headers: { 'Content-Type': 'text/html' } }),
    () => new Response('wrong,columns'),
  ]) {
    assert.deepEqual(await snapshot(store(), failure), [[bundle, true]]);
  }
});

test('all four tabs refresh together and a later partial failure preserves that snapshot', async () => {
  const storage = store();
  const frames = await snapshot(storage);
  assert.equal(frames.length, 2);
  const [live, saved] = frames[1];
  assert.equal(saved, false);
  assert.equal(live.items[0].name, 'Live');
  assert.deepEqual(await snapshot(storage, () => new Response('invalid')), [[live, true]]);
  assert.deepEqual(JSON.parse(storage.value), live);
});
