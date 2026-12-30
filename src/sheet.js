export function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let state = 'unquoted';
  text = text.replace(/^\uFEFF/, '');

  function endField() {
    row.push(field);
    field = '';
    state = 'unquoted';
  }

  function endRow() {
    endField();
    rows.push(row);
    row = [];
  }

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (state === 'quoted') {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        state = 'closed';
      } else {
        field += char;
      }
    } else if (char === ',') {
      endField();
    } else if (char === '\r' || char === '\n') {
      if (char === '\r' && text[i + 1] === '\n') i++;
      endRow();
    } else if (char === '"' && state === 'unquoted' && !field) {
      state = 'quoted';
    } else if (char === '"' || state === 'closed') {
      throw new Error('Malformed CSV field');
    } else {
      field += char;
    }
  }
  if (state === 'quoted') throw new Error('Unclosed CSV quote');
  if (row.length || field || state === 'closed') endRow();
  return rows;
}

// The one place the Google Sheet "Wishlist Data" is configured (id and tab gids).
export const SHEET = {
  id: '15UeGFaZT-ybVQGr6UvDCwxpoKBK6x80k34p0VNTmHzw',
  tabs: { Items: 2065757811, Offers: 1839643858, Deals: 889607605, Coupons: 1416255091 },
};

export const columns = {
  Items: 'id,name,group,priority,status,photo_url,notes',
  Offers: 'item_id,store,price,in_stock,url,shipping,pickup,checked_at,source',
  Deals: 'item_id,store,title,deal_price,ends,url,checked_at',
  Coupons: 'store,item_id,code,description,conditions,expires,verified_at,url',
};

function tabRows(name, csv) {
  const [header, ...rows] = parseCSV(csv);
  const fields = columns[name].split(',');
  const indexes = fields.map(field => header?.indexOf(field) ?? -1);
  if (indexes.includes(-1) || new Set(header).size !== header.length) {
    throw new Error('Invalid header for ' + name);
  }
  return rows.filter(row => row.some(value => value.trim())).map(row => {
    if (row.length !== header.length) throw new Error('Incomplete row in ' + name);
    return Object.fromEntries(fields.map((field, i) => [field, row[indexes[i]].trim()]));
  });
}

function valid(data) {
  return Object.keys(columns).every(tab => Array.isArray(data?.[tab.toLowerCase()]) &&
    data[tab.toLowerCase()].every(row => row && columns[tab].split(',').every(field => typeof row[field] === 'string'))) &&
    data.items.length && data.items.every(item => item.id && item.name);
}

export async function loadWishlist(bundle, store, display, fetcher = fetch) {
  const { id, tabs } = SHEET;
  const key = 'wishlist:sheet:' + id;
  let saved;
  try {
    saved = JSON.parse(store.getItem(key));
  } catch {
    // Private browsing and damaged caches can both prevent a read.
  }
  display(valid(saved) ? saved : bundle, true);

  let data;
  try {
    const signal = AbortSignal.timeout(3500);
    const results = await Promise.all(Object.keys(columns).map(async name => {
      const url = `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${tabs[name]}`;
      const response = await fetcher(url, { credentials: 'omit', cache: 'no-store', signal });
      if (!response.ok || /text\/html/i.test(response.headers.get('content-type'))) {
        throw new Error('Sheet unavailable');
      }
      return [name.toLowerCase(), tabRows(name, await response.text())];
    }));
    data = Object.fromEntries(results);
    if (!valid(data)) return;
  } catch {
    return;
  }
  try {
    store.setItem(key, JSON.stringify(data));
  } catch {
    // A full device can still show this session's data.
  }
  display(data, false);
}
