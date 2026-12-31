import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { boughtState, removedState, catalog } from '../src/model.js';
import { home } from '../src/views/card.js';

const bundle = JSON.parse(readFileSync(new URL('../data/wishlist.json', import.meta.url), 'utf8'));

function render(removedIds = [], data = bundle) {
  const removed = removedState(null);
  removed.remove(removedIds);
  const { items } = catalog(data, boughtState(null), new Date('2026-12-30T12:00:00'), removed);
  const html = home(items, false, new Set(), removedIds.length);
  return [...html.matchAll(/data-group="[^"]+"[\s\S]*?<strong>(.*?)<\/strong>/g)].map(m => m[1]);
}

test('group cards show visible product names', () => {
  assert.deepEqual(render(), [
    'FlexiSpot C7 + 2 more',
    'ASUS ROG Azoth or Aula NOVA75',
  ]);
});

test('group titles follow removals and keep the remaining item full name', () => {
  assert.deepEqual(render(['flexispot-c7', 'asus-rog-azoth-white']), [
    'Secretlab ATLAS or Eurotech TEMPUR Apollo',
    'Aula NOVA75 · Gray White',
  ]);
  assert.equal(render(['secretlab-atlas-white', 'eurotech-tempur-apollo'])[0], 'FlexiSpot C7');
  const data = structuredClone(bundle);
  data.items.push({ ...data.items[0], id: 'fourth', name: 'Fourth chair · Black', priority: 1 });
  assert.equal(render([], data)[0], 'FlexiSpot C7 + 3 more');
  data.offers = [];
  assert.equal(render([], data)[0], 'FlexiSpot C7 + 3 more');
});

test('group cards keep the options button', () => {
  const { items } = catalog(bundle, boughtState(null), new Date('2026-12-30T12:00:00'));
  const html = home(items, false, new Set());
  assert.match(html, /<span class="action">3 options<\/span>/);
  assert.match(html, /<span class="action">2 options<\/span>/);
});
