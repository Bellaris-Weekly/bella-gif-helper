'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { JSDOM } = require('jsdom');
const { bindPanelPickers } = require('../src/ui/pickers');
const { enhanceSegmentedSelects } = require('../src/ui/controls');

function mount(t) {
  const { window } = new JSDOM('<div id="host"></div>');
  t.after(() => window.close());
  const root = window.document.getElementById('host').attachShadow({ mode: 'open' });
  root.innerHTML = readFileSync(join(__dirname, '../src/ui/panel.html'), 'utf8');
  bindPanelPickers(root);
  enhanceSegmentedSelects(root);
  return { root, window, id: key => root.getElementById(key) };
}

test('all selects are panel controls and rebuilt sizes keep the selected value', async t => {
  const { root, window, id } = mount(t);
  assert.equal(root.querySelectorAll('select:not([hidden]), input[type=color]').length, 0);
  const source = id('resolutionSelect');
  const trigger = id('resolutionButton');
  const key = value => trigger.dispatchEvent(new window.KeyboardEvent('keydown', { key: value, bubbles: true }));
  source.replaceChildren(new window.Option('640 px', '640'), new window.Option('320 px', '320', true, true));
  await Promise.resolve();
  assert.equal(trigger.textContent, '320 px');
  trigger.click();
  const events = [];
  for (const type of ['input', 'change']) source.addEventListener(type, () => events.push(type));
  key('Home');
  key('Escape');
  assert.deepEqual(events, []);
  assert.equal(source.value, '320');
  key('Home');
  key('Enter');
  assert.equal(source.value, '640');
  assert.deepEqual(events, ['input', 'change']);
  trigger.click();
  source.replaceChildren(new window.Option('162 px', '162'));
  await Promise.resolve();
  assert.equal(trigger.textContent, '162 px');
  assert.equal(id('resolutionMenu').querySelector('[aria-selected=true]').textContent, '162 px');
});

test('one picker edits either color and only publishes complete RGB values', t => {
  const { window, id } = mount(t);
  const text = id('textColor');
  const stroke = id('strokeColor');
  const hex = id('colorHex');
  text.click();
  hex.value = '#123';
  hex.dispatchEvent(new window.Event('input'));
  assert.equal(text.value, '#ffffff');
  hex.value = 'a0B1C2';
  hex.dispatchEvent(new window.Event('input'));
  assert.equal(text.value, '#a0b1c2');
  stroke.click();
  assert.equal(hex.value, '#FFFFFF');
  const red = id('colorPicker').querySelector('input[type=range]');
  red.value = '0';
  red.dispatchEvent(new window.Event('input'));
  assert.equal(stroke.value, '#00ffff');
  assert.equal(hex.value, '#00FFFF');
  assert.equal(text.value, '#a0b1c2');
  hex.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(id('colorPicker').hidden, true);
});
