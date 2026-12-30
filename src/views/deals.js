import { ui } from '../ui-config.js';
import { price } from '../model.js';
import { promotions } from './promotions.js';
import { escape, money } from './shared.js';

export function deals(rows, items) {
  return promotions(ui.deals, rows, items, row => {
    const amount = price(row.deal_price);
    return `<h3>${escape(row.store)} ${ui.separator} ${escape(row.title)}</h3>
      ${amount != null ? `<strong class="price">${money(amount)}</strong>` : ''}`;
  });
}
