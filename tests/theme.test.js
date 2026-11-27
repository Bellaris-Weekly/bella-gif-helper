'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { JSDOM } = require('jsdom');

const script = readFileSync(join(__dirname, '..', 'bella-gif-helper.user.js'), 'utf8');
const prefsKey = 'biliGifMakerPrefsV1';

function openEditor(t, store, dark) {
  const { window } = new JSDOM('<!doctype html><body></body>', {
    url: 'https://www.bilibili.com/video/test/',
    pretendToBeVisual: true,
    runScripts: 'outside-only',
  });
  t.after(() => window.close());
  const system = new window.EventTarget();
  system.matches = dark;
  window.matchMedia = query => query.includes('color-scheme') ? system : { matches: false };
  window.GM_getValue = (key, fallback) => structuredClone(store[key] ?? fallback);
  window.GM_setValue = (key, value) => { store[key] = structuredClone(value); };
  window.eval(script);
  const host = window.document.querySelector('#bili-gif-maker-host');
  const group = host.shadowRoot.querySelector('#themeSelect + .segmented-elastic');
  const checked = () => group.querySelector('[aria-checked="true"]').dataset.value;
  const choose = value => group.querySelector(`[data-value="${value}"]`).click();
  function changeSystem(matches) {
    system.matches = matches;
    system.dispatchEvent(new window.Event('change'));
  }
  return { host, checked, choose, changeSystem };
}

test('system appearance follows live changes, explicit choices survive reopening in the opposite scheme', t => {
  const store = {};
  const editor = openEditor(t, store, true);
  assert.equal(editor.checked(), 'system');
  assert.equal(editor.host.dataset.theme, 'dark');
  editor.changeSystem(false);
  assert.equal(editor.host.dataset.theme, 'light');
  editor.choose('dark');
  editor.changeSystem(true);
  editor.changeSystem(false);
  assert.equal(editor.host.dataset.theme, 'dark');
  const reopened = openEditor(t, store, false);
  assert.equal(reopened.checked(), 'dark');
  assert.equal(reopened.host.dataset.theme, 'dark');
  reopened.choose('light');
  reopened.changeSystem(true);
  assert.equal(reopened.host.dataset.theme, 'light');
  reopened.choose('system');
  assert.equal(reopened.host.dataset.theme, 'dark');
  assert.equal(store[prefsKey].theme, 'system');
});

test('invalid appearance falls back to system and saving preserves changes from other tabs', t => {
  const store = { [prefsKey]: { theme: 'unknown' } };
  const editor = openEditor(t, store, false);
  assert.equal(editor.checked(), 'system');
  assert.equal(editor.host.dataset.theme, 'light');
  store[prefsKey].aspectSquare = false;
  editor.choose('dark');
  assert.deepEqual(store[prefsKey], { theme: 'dark', aspectSquare: false });
});
