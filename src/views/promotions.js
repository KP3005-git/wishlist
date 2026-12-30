import { ui } from '../ui-config.js';
import { date, escape, icon, itemURL, visit } from './shared.js';

export function promotions(section, rows, items, renderOffer) {
  if (!rows.length) return `<section class="glass empty"><div>${icon(section.icon)}</div>
    <h2>${section.empty}</h2></section>`;
  return `<h2>${section.label}</h2><div class="list">${rows.map(row => {
    const item = items.find(item => item.id === row.item_id);
    return `<section class="glass promo">
      ${item ? `<a href="${itemURL(item)}">${escape(item.name)}</a>` : ui.storewide}
      ${renderOffer(row)}
      ${row.ends || row.expires ? `<p>${section.end} ${date(row.ends || row.expires)}</p>` : ''}
      ${visit(row)}</section>`;
  }).join('')}</div>`;
}
