import { ui } from '../ui-config.js';
import { date, escape, itemURL, visit } from './shared.js';

export function promotions(section, rows, items, renderOffer) {
  if (!rows.length) return `<h1>${section.label}</h1><p class="empty">${section.empty}</p>`;
  return `<h2>${section.label}</h2><div class="list">${rows.map(row => {
    const item = items.find(item => item.id === row.item_id);
    return `<section class="promo">
      ${item ? `<a class="item-link" href="${itemURL(item)}">${escape(item.name)}</a>` : ui.storewide}
      ${renderOffer(row)}
      ${row.ends || row.expires ? `<p>${section.end} ${date(row.ends || row.expires)}</p>` : ''}
      ${visit(row)}</section>`;
  }).join('')}</div>`;
}
