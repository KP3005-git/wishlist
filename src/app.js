import { loadWishlist } from './sheet.js';
import { boughtState, catalog } from './model.js';
import { ui } from './ui-config.js';
import { home } from './views/card.js';
import { coupons } from './views/coupons.js';
import { deals } from './views/deals.js';
import { detail } from './views/detail.js';
import { date, escape, icon } from './views/shared.js';

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');

const main = document.querySelector('main');
const nav = document.querySelector('nav');
nav.setAttribute('aria-label', ui.navigation);
nav.innerHTML = ui.tabs.map(key => {
  const tab = ui[key];
  const href = key === 'home' ? '#/' : '#/' + key;
  return `<a href="${href}">${icon(tab.icon)}${escape(tab.label)}</a>`;
}).join('');
const tabs = nav.querySelectorAll('a');

let storage;
try {
  storage = window.localStorage;
} catch {
  // Browser settings may block all device storage.
}
const bought = boughtState(storage);
const expanded = new Set();
let hide = false;
let data;
let saved;

function render() {
  const snapshot = catalog(data, bought);
  const { items, newest } = snapshot;
  const route = location.hash;
  const item = items.find(item => route === '#/item/' + encodeURIComponent(item.id));
  const section = ['#/deals', '#/coupons'].includes(route) ? route : '#/';
  for (const tab of tabs) {
    if (section === tab.hash) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  }

  if (item) main.innerHTML = detail(item);
  else if (section === '#/deals') main.innerHTML = deals(snapshot.deals, items);
  else if (section === '#/coupons') main.innerHTML = coupons(snapshot.coupons, items);
  else main.innerHTML = home(items, hide, expanded);

  document.title = item ? [item.name, ui.name].join(` ${ui.separator} `) : ui.name;
  document.querySelector('footer').innerHTML = `${icon('clock')} ${ui.updated} ${date(newest)}
    ${saved ? `<span data-separator="${escape(ui.separator)}">${ui.saved}</span>` : ''}`;
}

async function copy(button) {
  const code = button.dataset.code;
  try {
    await navigator.clipboard.writeText(code);
  } catch {
    const field = document.createElement('textarea');
    field.value = code;
    button.after(field);
    field.select();
    try {
      if (!document.execCommand('copy')) return;
    } catch {
      // Leave the selected code available for manual copying.
      return;
    }
    field.remove();
    button.focus();
  }
  const status = document.querySelector('[role=status]');
  status.textContent = ui.copied;
  setTimeout(() => status.textContent = '', 2000);
}

main.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { id, group, code } = button.dataset;
  if (code) return copy(button);
  if (group) {
    if (expanded.has(group)) expanded.delete(group);
    else expanded.add(group);
  }
  if (id) bought.toggle(data.items.find(item => item.id === id));
  render();
  const focus = [...main.querySelectorAll('button')].find(el =>
    group ? el.dataset.group === group : el.dataset.id === id);
  (focus ?? main.querySelector('input'))?.focus({ preventScroll: true });
});

main.addEventListener('change', event => {
  hide = event.target.checked;
  render();
  main.querySelector('input').focus({ preventScroll: true });
});

window.addEventListener('hashchange', () => {
  if (data) render();
  window.scrollTo(0, 0);
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && data) render();
});

const bundle = await fetch('./data/wishlist.json').then(response => response.json());
loadWishlist(bundle, storage, (snapshot, fallback) => {
  data = snapshot;
  saved = fallback;
  render();
});
