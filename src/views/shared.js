import { ui } from '../ui-config.js';
import { https, photo } from '../model.js';

const paths = {
  heart: 'M12 21 3.9 13C-2 6.4 6.3 0 12 6.5 17.7 0 26 6.4 20.1 13Z',
  tag: 'M3 4Q3 3 4 3H12L21 12Q22 13 21 14L14 21Q13 22 12 21L3 12ZM8 8h.1',
  ticket: 'M3 5H21V9a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6ZM14 6v2m0 3v2m0 3v2',
  layers: 'M12 3 2 8l10 5 10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
  down: 'M6 9l6 6 6-6',
  back: 'M19 12H4m7-7-7 7 7 7',
  check: 'M5 12l5 5L20 7',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  external: 'M14 4h6v6m0-6-9 9m-1-8H5v14h14v-5',
  copy: 'M9 9H21V21H9ZM5 15H3V3H15V5',
};

export function icon(name) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
}

export const escape = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const money = value => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
export const count = (n, [one, many]) => n + ' ' + (n === 1 ? one : many);
export const itemURL = item => '#/item/' + encodeURIComponent(item.id);

export function date(value) {
  if (!value) return ui.unknown;
  const day = new Date(value);
  return Number.isNaN(day.getTime()) ? ui.unknown : day.toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    timeZone: value.includes('T') ? undefined : 'UTC',
  });
}

export function picture(item) {
  const src = photo(item.photo_url);
  return src ? `<span class="photo"><img src="${escape(src)}" alt="" class="product" referrerpolicy="no-referrer"></span>` : '';
}

export function toggle(item) {
  return `<button class="buy" data-id="${escape(item.id)}" aria-pressed="${item.bought}"
    aria-label="${ui.bought} ${ui.separator} ${escape(item.name)}" title="${item.bought ? ui.markNotBought : ui.markBought}">
    <span>${icon('check')}</span></button>`;
}

export function visit(row) {
  const link = https(row.url);
  return link ? `<a class="visit" target="_blank" rel="noopener noreferrer" href="${escape(link)}">
    ${ui.visit} ${escape(row.store)} ${icon('external')}</a>` : '';
}
