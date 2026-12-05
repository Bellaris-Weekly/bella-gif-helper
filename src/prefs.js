'use strict';

const PREFS_KEY = 'biliGifMakerPrefsV1';

const LEGACY_PREF_KEYS = Object.freeze({
  launcherPosition: 'biliGifMakerLauncherPositionV1',
  exportPreferences: 'biliGifMakerExportPreferencesV1',
  liveCaptureMode: 'biliGifMakerLiveCaptureModeV1',
  aspectSquare: 'biliGifMakerAspectSquareV1',
  shortcut: 'biliGifMakerShortcutV1',
  panelGeometry: 'biliGifMakerPanelGeometry',
});

const LEGACY_LOCAL_PREF_FIELDS = Object.freeze([
  'launcherPosition',
  'exportPreferences',
  'liveCaptureMode',
  'aspectSquare',
]);

const LEGACY_GM_PREF_FIELDS = Object.freeze(['shortcut', 'panelGeometry']);

function parseLegacyPref(field, raw, debugLog = null) {
  if (raw === null || raw === undefined || raw === '') return undefined;
  if (field === 'aspectSquare') {
    if (raw === '0') return false;
    if (raw === '1') return true;
    return undefined;
  }
  if (field === 'liveCaptureMode') return raw === 'forward' ? 'forward' : 'rewind';
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
  } catch (error) {
    debugLog?.('parseLegacyPref', error);
  }
  return undefined;
}

function createPrefsStore({
  getGmValue,
  setGmValue,
  getLocalItem,
  isTopWindow = true,
  debugLog = null,
}) {
  let prefsCache = null;

  function readStoredPrefs() {
    try {
      const stored = getGmValue(PREFS_KEY, null);
      if (stored && typeof stored === 'object' && !Array.isArray(stored)) return stored;
    } catch (error) {
      debugLog?.('readPrefs', error);
    }
    return null;
  }

  function writePrefs(patch) {
    // 其它标签页可能刚保存过外观或导出设置，只覆盖本次改动的字段。
    const prefs = { ...(readStoredPrefs() || prefsCache), ...patch };
    prefsCache = prefs;
    try {
      setGmValue(PREFS_KEY, prefs);
    } catch (error) {
      debugLog?.('writePrefs', error);
    }
    return prefs;
  }

  function migrateLegacyPrefs() {
    const prefs = prefsCache;
    if (!prefs) return;
    // 直播活动页的播放器 iframe 也会走到 readPrefs()。子 frame 只读不写，
    // 避免每个 iframe 各写一次 GM_setValue，也避免整对象覆盖写互相顶掉字段。
    const topWindow = typeof isTopWindow === 'function' ? isTopWindow() : isTopWindow;
    if (!topWindow) return;
    const patch = {};
    for (const field of LEGACY_LOCAL_PREF_FIELDS) {
      if (field in prefs) continue;
      let raw = null;
      try { raw = getLocalItem(LEGACY_PREF_KEYS[field]); } catch (_) { continue; }
      const value = parseLegacyPref(field, raw, debugLog);
      if (value !== undefined) patch[field] = value;
    }
    for (const field of LEGACY_GM_PREF_FIELDS) {
      if (field in prefs) continue;
      let raw = null;
      try { raw = getGmValue(LEGACY_PREF_KEYS[field], null); } catch (_) { continue; }
      const value = parseLegacyPref(field, raw, debugLog);
      if (value !== undefined) patch[field] = value;
    }
    if (Object.keys(patch).length) writePrefs(patch);
  }

  function readPrefs() {
    if (prefsCache) return prefsCache;
    prefsCache = readStoredPrefs() || {};
    migrateLegacyPrefs();
    return prefsCache;
  }

  return { readPrefs, writePrefs };
}

module.exports = {
  PREFS_KEY,
  LEGACY_PREF_KEYS,
  LEGACY_LOCAL_PREF_FIELDS,
  LEGACY_GM_PREF_FIELDS,
  parseLegacyPref,
  createPrefsStore,
};
