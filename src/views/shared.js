import { ui } from '../ui-config.js';
import { https, photo } from '../model.js';

const paths = {
  check: 'M5 12l5 5L20 7',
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
    <span>${icon('check')}</span>${ui.bought}</button>`;
}

export function removeButton(item) {
  const target = item.id ? `data-remove="${escape(item.id)}"` : `data-remove-group="${escape(item.group)}"`;
  return `<button class="remove" ${target} aria-label="${ui.remove} ${escape(item.name)}">${ui.remove}</button>`;
}

export function visit(row) {
  const link = https(row.url);
  return link ? `<a class="visit" target="_blank" rel="noopener noreferrer" href="${escape(link)}">
    ${ui.visit} ${escape(row.store)} →</a>` : '';
}
