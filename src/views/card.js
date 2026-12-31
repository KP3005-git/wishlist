import { ui } from '../ui-config.js';
import { cards } from '../model.js';
import { count, escape, itemURL, money, picture, removeButton, toggle } from './shared.js';

function summary(row, grouped = false) {
  const { best, deals, coupons } = row;
  const label = (row.stores ?? row.options.flatMap(item => item.stores)).some(store => store.price != null) ? ui.stock.out : ui.unverified;
  const unknownStore = row.stores?.length === 1 ? row.stores[0].store : null;
  return `<span class="price">${best ? `${grouped ? `<small>${ui.from}</small> ` : ''}${money(best.price)}` : label}</span>
    ${best || unknownStore ? `<span class="seller">${escape(best?.store ?? unknownStore)}</span>` : ''}
    ${best?.dropped ? `<span class="badge">${ui.dropped}</span>` : ''}
    ${deals.length ? `<span class="badge">${ui.deal}</span>` : ''}
    ${coupons.length ? `<span class="badge">${count(coupons.length, ui.coupon)}</span>` : ''}`;
}

function single(item) {
  return `<div class="row ${item.bought ? 'bought' : ''}">
    <a href="${itemURL(item)}">${picture(item)}
      <span class="info"><strong>${escape(item.name)}</strong>${summary(item)}<span class="arrow" aria-hidden="true">→</span></span>
    </a>${toggle(item)}${removeButton(item)}</div>`;
}

function card(row, open) {
  if (!row.group) return `<article>${single(row.options[0])}</article>`;
  const cover = row.options.find(item => item.best === row.best) ?? row.options[0];
  const short = item => item.name.split(' ' + ui.separator + ' ')[0].trim();
  const options = row.options;
  const name = options.length === 1 ? options[0].name
    : options.length === 2 ? options.map(short).join(ui.groupChoice)
    : short(cover) + ' ' + ui.groupMore(options.length - 1);
  return `<article class="group">
    <div class="group-head">
      <button class="expand" data-group="${escape(row.group)}" aria-expanded="${open}">
        ${picture(cover)}
        <span class="info">
          <strong>${escape(name)}</strong>${summary(row, true)}
        </span>
        <span class="action">${open ? ui.collapse : count(row.options.length, ui.option)}</span>
      </button>
      ${removeButton({ group: row.group, name })}
    </div>
    ${open ? `<div class="children">${row.options.map(single).join('')}</div>` : ''}
  </article>`;
}

export function home(items, hide, expanded, removedCount = 0) {
  const visible = cards(items, hide);
  const total = visible.reduce((sum, row) => sum + row.options.length, 0);
  return `<div class="toolbar"><h1>${count(total, ui.item)}</h1>
    <label>${ui.hideBought}<input role="switch" type="checkbox" ${hide ? 'checked' : ''}></label></div>
    <div class="list">${visible.map(row => card(row, expanded.has(row.group))).join('') ||
      `<p>${items.length ? ui.allBought : ui.home.empty}</p>`}</div>
    ${removedCount ? `<a class="removed-link" href="#/removed">${ui.removed} (${removedCount}) →</a>` : ''}`;
}

export function removedList(items) {
  return `<a class="back" href="#/">← ${ui.name}</a>
    <h1>${ui.removed} (${items.length})</h1>
    ${items.map(item => `<article class="line">
      <strong>${escape(item.name)}</strong>
      <button data-restore="${escape(item.id)}" aria-label="${ui.restore} ${escape(item.name)}">${ui.restore}</button>
    </article>`).join('') || `<p>${ui.noneRemoved}</p>`}`;
}
