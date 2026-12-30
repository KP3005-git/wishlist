import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const script = new vm.Script(readFileSync(new URL('../src/theme.js', import.meta.url), 'utf8'));

function renderTheme(hour, minute, dark) {
  const dataset = {};
  const meta = {};
  const now = new Date(2026, 11, 30, hour, minute);
  const listeners = {};
  const system = {
    matches: dark,
    addEventListener(event, callback) { listeners[event] = callback; },
  };
  const document = {
    documentElement: { dataset },
    querySelector: () => meta,
    addEventListener(event, callback) { listeners[event] = callback; },
  };
  script.runInNewContext({
    Date: class extends Date { constructor() { super(now); } },
    document,
    matchMedia: () => system,
    setInterval(callback, delay) {
      assert.ok(delay > 0 && delay <= 300000);
      listeners.tick = callback;
    },
  });
  return { dataset, meta, now, system, listeners };
}

for (const [hour, minute, dark, expected] of [
  [0, 0, false, 'night'],
  [6, 59, false, 'night'],
  [7, 0, false, 'day'],
  [18, 59, false, 'day'],
  [19, 0, false, 'night'],
  [23, 59, false, 'night'],
  [7, 0, true, 'night'],
  [12, 0, true, 'night'],
]) {
  test(`local ${hour}:${minute}, system dark = ${dark}`, () => {
    const { dataset, meta } = renderTheme(hour, minute, dark);
    assert.equal(dataset.theme, expected);
    assert.equal(meta.content, expected === 'night' ? '#000000' : '#ffffff');
  });
}

test('theme follows system changes, periodic checks and returning to the page', () => {
  const { dataset, now, system, listeners } = renderTheme(12, 0, true);
  system.matches = false;
  listeners.change();
  assert.equal(dataset.theme, 'day');
  now.setHours(19);
  listeners.tick();
  assert.equal(dataset.theme, 'night');
  now.setHours(7);
  listeners.visibilitychange();
  assert.equal(dataset.theme, 'day');
});
