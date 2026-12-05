'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  PREFS_KEY,
  LEGACY_PREF_KEYS,
  parseLegacyPref,
  createPrefsStore,
} = require('../src/prefs');

function memoryStore({ gm = {}, local = {}, isTopWindow = true } = {}) {
  const gmData = { ...gm };
  const localData = { ...local };
  const writes = [];
  const store = createPrefsStore({
    getGmValue: (key, fallback) => (key in gmData ? gmData[key] : fallback),
    setGmValue: (key, value) => {
      gmData[key] = value;
      writes.push({ key, value });
    },
    getLocalItem: (key) => (key in localData ? localData[key] : null),
    isTopWindow,
  });
  return { store, gmData, localData, writes };
}

test('parseLegacyPref parses 1.4.x fields and rejects malformed or array values', () => {
  assert.equal(parseLegacyPref('aspectSquare', '1'), true);
  assert.equal(parseLegacyPref('aspectSquare', '0'), false);
  assert.equal(parseLegacyPref('aspectSquare', 'true'), undefined);
  assert.equal(parseLegacyPref('liveCaptureMode', 'forward'), 'forward');
  assert.equal(parseLegacyPref('liveCaptureMode', 'anything'), 'rewind');

  const shortcut = { code: 'KeyG', ctrlKey: true, altKey: false, shiftKey: false, metaKey: false };
  assert.deepEqual(parseLegacyPref('shortcut', shortcut), shortcut);
  assert.deepEqual(parseLegacyPref('shortcut', JSON.stringify(shortcut)), shortcut);
  assert.equal(parseLegacyPref('shortcut', []), undefined);
  assert.equal(parseLegacyPref('shortcut', '[]'), undefined);
  assert.equal(parseLegacyPref('shortcut', '{broken'), undefined);

  assert.deepEqual(parseLegacyPref('exportPreferences', '{"fps":15}'), { fps: 15 });
  assert.equal(parseLegacyPref('panelGeometry', '[1,2]'), undefined);
  assert.equal(parseLegacyPref('launcherPosition', ''), undefined);
});

test('migrates 1.4.x localStorage and GM prefs once on top window without overwriting existing fields', () => {
  const { store, gmData, writes } = memoryStore({
    gm: {
      [PREFS_KEY]: { aspectSquare: false },
      [LEGACY_PREF_KEYS.shortcut]: JSON.stringify({ code: 'KeyK', ctrlKey: true, altKey: false, shiftKey: false, metaKey: false }),
      [LEGACY_PREF_KEYS.panelGeometry]: { left: 10, top: 20, width: 420, height: 640 },
    },
    local: {
      [LEGACY_PREF_KEYS.aspectSquare]: '1',
      [LEGACY_PREF_KEYS.liveCaptureMode]: 'forward',
      [LEGACY_PREF_KEYS.exportPreferences]: JSON.stringify({ fps: 15, quality: 'nai' }),
      [LEGACY_PREF_KEYS.launcherPosition]: JSON.stringify({ right: 20, bottom: 80 }),
    },
  });

  const prefs = store.readPrefs();
  assert.equal(prefs.aspectSquare, false);
  assert.equal(prefs.liveCaptureMode, 'forward');
  assert.deepEqual(prefs.exportPreferences, { fps: 15, quality: 'nai' });
  assert.deepEqual(prefs.launcherPosition, { right: 20, bottom: 80 });
  assert.equal(prefs.shortcut.code, 'KeyK');
  assert.deepEqual(prefs.panelGeometry, { left: 10, top: 20, width: 420, height: 640 });
  assert.equal(writes.length, 1);
  assert.equal(writes[0].key, PREFS_KEY);
  assert.deepEqual(gmData[PREFS_KEY], prefs);
});

test('child iframe reads stored prefs without triggering legacy migration writes', () => {
  const { store, writes } = memoryStore({
    isTopWindow: false,
    gm: {
      [PREFS_KEY]: { liveCaptureMode: 'rewind' },
      [LEGACY_PREF_KEYS.shortcut]: { code: 'KeyJ', ctrlKey: true },
    },
    local: {
      [LEGACY_PREF_KEYS.aspectSquare]: '1',
    },
  });

  const prefs = store.readPrefs();
  assert.deepEqual(prefs, { liveCaptureMode: 'rewind' });
  assert.equal(writes.length, 0);
});

test('writePrefs merges with latest stored prefs from other tabs', () => {
  const { store, gmData } = memoryStore({
    gm: { [PREFS_KEY]: { theme: 'light', aspectSquare: false } },
  });
  store.readPrefs();
  // Simulate another tab updating theme in GM storage.
  gmData[PREFS_KEY] = { theme: 'dark', aspectSquare: false };
  const updated = store.writePrefs({ aspectSquare: true });
  assert.deepEqual(updated, { theme: 'dark', aspectSquare: true });
  assert.deepEqual(gmData[PREFS_KEY], { theme: 'dark', aspectSquare: true });
});
