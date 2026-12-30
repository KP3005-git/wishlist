import { ui } from '../ui-config.js';
import { stock } from '../model.js';
import { coupons } from './coupons.js';
import { deals } from './deals.js';
import { date, escape, money, picture, removeButton, toggle, visit } from './shared.js';

function history(rows) {
  const prices = rows.map(row => row.price).filter(n => n != null);
  if (!prices.length) return ui.noPrices;
  if (prices.length === 1) return ui.oneCheck;
  const low = Math.min(...prices);
  const range = Math.max(...prices) - low;
  const points = prices.map((n, i) =>
    `${3 + i * 94 / (prices.length - 1)},${range ? 23 - 20 * (n - low) / range : 13}`);
  return `<svg viewBox="0 0 100 26" role="img" aria-label="${prices.length} ${ui.checks}: ${prices.map(money).join(ui.priceSeparator)}">
    <title>${prices.map(money).join(ui.priceSeparator)}</title><polyline points="${points.join(' ')}"/></svg>`;
}

function offer(row, best) {
  return `<section class="offer">
    <div class="line"><h3>${escape(row.store)}</h3>${best ? `<span class="badge">${ui.lowest}</span>` : ''}</div>
    <div class="line"><strong class="price">${row.price == null ? ui.unverified : money(row.price)}</strong>
      <span>${escape(stock(row.in_stock))}</span></div>
    <dl>${Object.entries({
      [ui.shipping]: escape(row.shipping || ui.unknown), [ui.pickup]: escape(row.pickup || ui.unknown),
      [ui.checked]: date(row.checked_at), [ui.history]: history(row.history),
    }).map(([key, value]) => `<dt>${key}</dt><dd>${value}</dd>`).join('')}</dl>
    ${visit(row)}
  </section>`;
}

function stores(item) {
  return `<h2>${ui.stores}</h2>
    <div class="list">${item.stores.map(row => offer(row, row === item.best)).join('') || ui.noOffers}</div>`;
}

const sections = {
  stores,
  deals: item => item.deals.length ? deals(item.deals, [item]) : '',
  coupons: item => item.coupons.length ? coupons(item.coupons, [item]) : '',
};

export function detail(item) {
  return `<a class="back" href="#/">← ${ui.name}</a>
    <article class="hero">${picture(item)}
      <div class="line"><h1>${escape(item.name)}</h1>${toggle(item)}</div>
      <div class="line"><p>${escape(item.notes)}</p>${removeButton(item)}</div>
    </article>
    ${ui.detailSections.map(key => sections[key](item)).join('')}`;
}
