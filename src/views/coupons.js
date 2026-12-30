import { ui } from '../ui-config.js';
import { promotions } from './promotions.js';
import { escape, icon } from './shared.js';

export function coupons(rows, items) {
  return promotions(ui.coupons, rows, items, row => {
    const code = escape(row.code);
    return `<h3>${escape(row.store)} ${ui.separator} ${escape(row.description)}</h3>
      ${row.code ? `<button data-code="${code}" aria-label="${ui.copy} ${code}">${code} ${icon('copy')}</button>` : ''}
      ${row.conditions ? `<p>${escape(row.conditions)}</p>` : ''}`;
  });
}
