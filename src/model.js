import { ui } from './ui-config.js';

export function price(value) {
  const amount = String(value ?? '').trim().replace(/^\$\s*/, '');
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(amount)) return null;
  const number = Number(amount.replaceAll(',', ''));
  return Number.isFinite(number) ? number : null;
}

export function photo(value) {
  if (/^https:\/\//i.test(value)) return https(value);
  if (!/^(?:\.\/)?[\w-]+(?:\/[\w.-]+)*\.[a-z0-9]+$/i.test(value) ||
      value.split('/').includes('..')) return '';
  return value;
}

export function https(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch {
    // Missing or malformed store link.
  }
  return '';
}

export function active(end, now = new Date()) {
  if (!end) return true;
  if (!/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(end) || !Number.isFinite(Date.parse(end))) return false;
  if (end.includes('T')) return Date.parse(end) >= now.getTime();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return end >= local.toISOString().slice(0, 10);
}

function availability(value) {
  if (/^(false|no|0|out of stock|unavailable)$/i.test(value)) return 'out';
  if (/^(true|yes|1|in stock|available)$/i.test(value)) return 'in';
  return 'unknown';
}

export function stock(value) {
  const state = availability(value);
  return state === 'unknown' && value ? value : ui.stock[state];
}

export function storesFor(offers) {
  const histories = new Map();
  for (const offer of offers) {
    if (!histories.has(offer.store)) histories.set(offer.store, []);
    histories.get(offer.store).push({ ...offer, price: price(offer.price) });
  }

  return Array.from(histories.values(), history => {
    history.sort((a, b) => Date.parse(a.checked_at) - Date.parse(b.checked_at));
    const latest = history.at(-1);
    const previous = history.at(-2);
    return {
      ...latest, history,
      dropped: latest.price != null && previous?.price != null && latest.price < previous.price,
    };
  });
}

export function lowest(offers) {
  const eligible = offers.filter(row => row.price != null && availability(row.in_stock) !== 'out');
  const confirmed = eligible.filter(row => availability(row.in_stock) === 'in');
  return (confirmed.length ? confirmed : eligible).sort((a, b) => a.price - b.price)[0];
}

export function boughtState(storage) {
  const key = 'wishlist:bought';
  let overrides = new Map();
  try {
    const saved = JSON.parse(storage.getItem(key) ?? '{}');
    overrides = new Map(Object.entries(saved).filter(([, value]) => typeof value === 'boolean'));
  } catch {
    // Use sheet defaults until a local preference exists.
  }
  return {
    has: item => overrides.get(item.id) ?? (item.status === 'bought'),
    toggle(item) {
      overrides.set(item.id, !this.has(item));
      try {
        storage.setItem(key, JSON.stringify(Object.fromEntries(overrides)));
      } catch {
        // Retain in-memory preferences if storage is disabled.
      }
    },
  };
}

export function removedState(storage) {
  const key = 'wishlist:removed';
  let ids = new Set();
  let last = [];
  try {
    const saved = JSON.parse(storage.getItem(key));
    if (Array.isArray(saved)) ids = new Set(saved.filter(id => typeof id === 'string'));
  } catch {
    // Start with the full wishlist if local preferences are unavailable.
  }
  function save() {
    try {
      storage.setItem(key, JSON.stringify([...ids]));
    } catch {
      // Keep changes in memory when storage is disabled.
    }
  }
  return {
    has: id => ids.has(id),
    remove(itemIds) {
      last = itemIds.filter(id => !ids.has(id));
      for (const id of last) ids.add(id);
      save();
    },
    undo() {
      for (const id of last) ids.delete(id);
      last = [];
      save();
    },
    restore(id) {
      ids.delete(id);
      save();
    },
  };
}

export function catalog(data, bought, now = new Date(), removed = new Set()) {
  const visible = row => !removed.has(row.item_id);
  const deals = data.deals.filter(row => visible(row) && active(row.ends, now));
  const coupons = data.coupons.filter(row => visible(row) && active(row.expires, now));
  const hidden = data.items.filter(item => removed.has(item.id));
  const items = data.items.filter(item => !removed.has(item.id)).map(item => {
    const stores = storesFor(data.offers.filter(row => row.item_id === item.id));
    const sells = coupon => stores.some(row =>
      row.store === coupon.store || row.store.startsWith(coupon.store + ' ('));
    return {
      ...item, stores, best: lowest(stores), bought: bought.has(item),
      deals: deals.filter(row => row.item_id === item.id),
      coupons: coupons.filter(row => row.item_id ? row.item_id === item.id : sells(row)),
    };
  }).sort((a, b) => a.priority - b.priority);
  const newest = [...data.offers, ...data.deals].map(row => row.checked_at)
    .filter(value => Number.isFinite(Date.parse(value)))
    .sort((a, b) => Date.parse(b) - Date.parse(a))[0];
  return { items, deals, coupons, newest, hidden };
}

export function cards(items, hideBought) {
  const groups = new Map();
  for (const item of items) {
    if (hideBought && item.bought) continue;
    const key = item.group || item;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return Array.from(groups.values(), options => ({
    group: options[0].group,
    options,
    best: lowest(options.flatMap(item => item.stores)),
    deals: options.flatMap(item => item.deals),
    coupons: [...new Set(options.flatMap(item => item.coupons))],
  }));
}
