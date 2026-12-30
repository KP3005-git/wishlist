import test from 'node:test';
import assert from 'node:assert/strict';
import { boughtState, catalog, cards, active, storesFor, lowest, price, photo, https } from '../src/model.js';
import { home } from '../src/views/card.js';
import { detail } from '../src/views/detail.js';

const offer = (store, amount, day = 1, availability = 'yes') => ({
  store, item_id: 'first', price: amount, in_stock: availability, checked_at: '2026-06-0' + day,
});
const bundle = {
  items: [
    { id: 'other', priority: 2, group: '', name: 'Other' },
    { id: 'second', priority: 3, group: 'chair', name: 'Second' },
    { id: 'first', priority: 1, group: 'chair', name: 'First' },
  ],
  offers: [offer('Shop', 30), { ...offer('A', 10), item_id: 'second' }],
  deals: [], coupons: [],
};

test('prices parse currency and thousands, never default blanks to zero', () => {
  for (const value of [299.99, '299.99', '$299.99']) assert.equal(price(value), 299.99);
  assert.equal(price('1,299.00'), 1299);
  for (const value of ['', '   ', null, '$', 'unknown', '12,34']) assert.equal(price(value), null);
});

test('each size has its own latest check, blanks and unavailable prices cannot win', () => {
  const rows = storesFor([
    offer('Shop (Regular)', '$30', 2), offer('Shop (Regular)', 10),
    offer('Shop (Large)', 40), offer('A', 12), offer('A', '', 2), offer('B', 5, 1, 'No'),
  ]);
  assert.equal(rows.length, 4);
  assert.equal(lowest(rows).price, 30);
  assert.equal(rows[2].price, null);
  assert.equal(lowest(rows.slice(2)), undefined);
  assert.equal(rows[0].dropped, false);
});

test('drops compare the same store and break ties using append order', () => {
  const [shop, a, b] = storesFor([
    offer('Shop', 25), offer('A', 10), offer('Shop', 21), offer('B', ''),
    offer('A', 10), offer('B', 2),
  ]);
  assert.equal(shop.dropped, true);
  assert.equal(a.dropped, false);
  assert.equal(b.dropped, false);
  assert.equal(shop.history.length, 2);
  const { items } = catalog({ ...bundle, offers: shop.history }, boughtState());
  assert.match(home(items, false, new Set()), /Dropped/);
  assert.match(detail(items[0]), /polyline/);
});

test('expiry includes the local calendar day and respects an exact timestamp', () => {
  const now = new Date(2026, 5, 2, 15);
  assert.equal(active('2026-06-01', now), false);
  assert.equal(active('2026-06-02', now), true);
  assert.equal(active('2026-06-02T14:00:00', now), false);
  const { items, coupons, deals } = catalog({
    ...bundle,
    coupons: [
      { store: 'Shop', item_id: '', expires: '2026-06-01' },
      { store: 'Shop', item_id: '', expires: '2026-06-02' },
      { store: 'Shop', item_id: 'second', expires: '' },
    ],
    deals: [{ item_id: 'first', ends: '2026-06-01' }],
  }, boughtState(), now);
  assert.equal(coupons.length, 2);
  assert.equal(deals.length, 0);
  assert.deepEqual(items.map(item => item.coupons.length), [1, 0, 1]);
});

test('groups use best priority and cheapest current option, hiding bought candidates', () => {
  const { items } = catalog(bundle, boughtState());
  const rows = cards(items, false);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0].options.map(item => item.id), ['first', 'second']);
  assert.equal(rows[0].best.price, 10);
  items[2].bought = true;
  assert.equal(cards(items, true)[0].best.price, 30);
});

test('local bought override persists both ways over sheet changes', () => {
  const storage = new Map();
  storage.getItem = storage.get;
  storage.setItem = storage.set;
  const item = { id: 'item', status: 'bought' };
  const state = boughtState(storage);
  assert.equal(state.has(item), true);
  state.toggle(item);
  assert.equal(boughtState(storage).has(item), false);
  state.toggle(item);
  assert.equal(boughtState(storage).has({ ...item, status: 'not bought' }), true);
});

test('links and photos reject unsafe schemes and paths', () => {
  for (const value of ['http://x.com', '//example.org', 'javascript:alert(1)', '../data/file.png',
    'a/../../secret.jpg', 'data:text/html,hi', 'https://user:pass@example.com']) {
    assert.equal(photo(value), '');
    assert.equal(https(value), '');
  }
  assert.equal(photo('assets/products/a.jpg'), 'assets/products/a.jpg');
  assert.equal(photo('https://example.com/x'), 'https://example.com/x');
  assert.equal(https('assets/x'), '');
});

test('deal and coupon output escapes sheet text, hides expired entries and supports store coupons', () => {
  const today = new Date('2026-06-03T12:00:00');
  const { items } = catalog({
    ...bundle,
    deals: [
      { item_id: 'first', store: 'Shop', title: '<sale>', deal_price: '$19.99', ends: '2026-06-04' },
      { item_id: 'first', store: 'Shop', title: 'old sale', ends: '2026-06-02' },
    ],
    coupons: [
      { store: 'Shop', item_id: '', code: 'SAVE', conditions: 'Online only', expires: '2026-07-01' },
      { store: 'Shop', item_id: 'first', code: 'OLD', expires: '2024-01-01' },
    ],
  }, boughtState(), today);
  const markup = detail(items[0]);
  assert.match(markup, /&lt;sale&gt;/);
  assert.match(markup, /\$19.99/);
  assert.match(markup, /data-code="SAVE"/);
  assert.match(markup, /Online only/);
  assert.doesNotMatch(markup, /old sale|OLD|<sale>/);
  assert.match(home(items, false, new Set()), /1 coupon/);
});

test('unknown stock is a fallback when there are no confirmed prices', () => {
  const rows = storesFor([offer('A', 10, 1, ''), offer('B', 15)]);
  assert.equal(lowest(rows).price, 15);
  assert.equal(lowest(rows.slice(0, 1)).price, 10);
});
