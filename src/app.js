import { loadWishlist } from './sheet.js';
import { boughtState, catalog, removedState } from './model.js';
import { ui } from './ui-config.js';
import { home, removedList } from './views/card.js';
import { coupons } from './views/coupons.js';
import { deals } from './views/deals.js';
import { detail } from './views/detail.js';
import { date, escape, itemURL } from './views/shared.js';

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');

const main = document.querySelector('main');
const nav = document.querySelector('nav');
nav.setAttribute('aria-label', ui.navigation);
nav.innerHTML = ui.tabs.map(key => {
  const tab = ui[key];
  const href = key === 'home' ? '#/' : '#/' + key;
  return `<a href="${href}">${escape(tab.label)}</a>`;
}).join('');
const tabs = nav.querySelectorAll('a');

let storage;
try {
  storage = window.localStorage;
} catch {
  // Browser settings may block all device storage.
}
const bought = boughtState(storage);
const removed = removedState(storage);
const notice = document.querySelector('[role=status]');
let noticeTimer;

function notify(message, undo = false) {
  clearTimeout(noticeTimer);
  notice.textContent = message;
  if (undo) {
    const button = document.createElement('button');
    button.textContent = ui.undo;
    button.onclick = () => {
      removed.undo();
      notice.replaceChildren();
      render();
      main.querySelector('input, .back')?.focus({ preventScroll: true });
    };
    notice.append(button);
  }
  noticeTimer = setTimeout(() => notice.replaceChildren(), undo ? 6000 : 2000);
}

const expanded = new Set();
let hide = false;
let data;
let saved;

function render() {
  const snapshot = catalog(data, bought, new Date(), removed);
  const { items, newest, hidden } = snapshot;
  const route = location.hash;
  const item = items.find(item => route === itemURL(item));
  if (!item && hidden.some(row => route === itemURL(row))) {
    history.replaceState(null, '', '#/');
    window.scrollTo(0, 0);
  }
  const section = ['#/deals', '#/coupons'].includes(route) ? route : '#/';
  for (const tab of tabs) {
    if (section === tab.hash) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  }

  if (item) main.innerHTML = detail(item);
  else if (section === '#/deals') main.innerHTML = deals(snapshot.deals, items);
  else if (section === '#/coupons') main.innerHTML = coupons(snapshot.coupons, items);
  else if (route === '#/removed') main.innerHTML = removedList(hidden);
  else main.innerHTML = home(items, hide, expanded, hidden.length);

  document.title = item ? [item.name, ui.name].join(` ${ui.separator} `) : ui.name;
  document.querySelector('.updated').innerHTML = `${ui.updated} ${date(newest)}
    ${saved ? `<span>${ui.saved}</span>` : ''}`;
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
  notify(ui.copied);
}

main.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { id, group, code, remove, removeGroup, restore } = button.dataset;
  if (code) return copy(button);
  if (remove || removeGroup) {
    const ids = remove ? [remove] : data.items.filter(item => item.group === removeGroup).map(item => item.id);
    removed.remove(ids);
    render();
    notify(ui.removedMessage, true);
    notice.querySelector('button').focus({ preventScroll: true });
    return;
  }
  if (restore) {
    removed.restore(restore);
    notice.replaceChildren();
    render();
    (main.querySelector('[data-restore]') ?? main.querySelector('.back')).focus({ preventScroll: true });
    return;
  }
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
