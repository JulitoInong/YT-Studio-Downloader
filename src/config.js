const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(ROOT_DIR, 'config.json');
const DEFAULT_DOWNLOADS_DIR = path.join(ROOT_DIR, 'downloads');

const DEFAULT_CONFIG = {
  outputDir: DEFAULT_DOWNLOADS_DIR,
  format: 'mp3',
  mp3Bitrate: '320',
  mp4Quality: '1080',
  embedMetadata: true,
  cookieMode: 'none',
  cookieFile: '',
  cookieBrowser: 'firefox',
  cookieBrowserProfile: '',
};

const VALID_COOKIE_MODES = new Set(['none', 'file', 'browser']);
const VALID_COOKIE_BROWSERS = new Set([
  'firefox',
  'chrome',
  'edge',
  'brave',
  'opera',
  'vivaldi',
  'chromium',
  'whale',
  'safari',
]);

function normalizeConfig(rawConfig = {}) {
  const merged = {
    ...DEFAULT_CONFIG,
    ...rawConfig,
  };

  const outputDir = typeof merged.outputDir === 'string' && merged.outputDir.trim()
    ? path.resolve(merged.outputDir.trim())
    : DEFAULT_DOWNLOADS_DIR;

  const cookieMode = VALID_COOKIE_MODES.has(merged.cookieMode) ? merged.cookieMode : 'none';
  const cookieFile = typeof merged.cookieFile === 'string' && merged.cookieFile.trim()
    ? path.resolve(merged.cookieFile.trim())
    : '';
  const browserCandidate = typeof merged.cookieBrowser === 'string'
    ? merged.cookieBrowser.trim().toLowerCase()
    : 'firefox';
  const cookieBrowser = VALID_COOKIE_BROWSERS.has(browserCandidate) ? browserCandidate : 'firefox';
  const cookieBrowserProfile = typeof merged.cookieBrowserProfile === 'string'
    ? merged.cookieBrowserProfile.replace(/[\r\n]/g, '').trim()
    : '';

  return {
    ...merged,
    outputDir,
    cookieMode,
    cookieFile,
    cookieBrowser,
    cookieBrowserProfile,
  };
}

/**
 * Return quick-access preset folders for the current Windows user.
 */
function getPresetFolders() {
  const home = os.homedir();
  return [
    { id: 'app', label: 'App Downloads', path: DEFAULT_DOWNLOADS_DIR },
    { id: 'music', label: 'Music', path: path.join(home, 'Music') },
    { id: 'videos', label: 'Videos', path: path.join(home, 'Videos') },
    { id: 'downloads', label: 'User Downloads', path: path.join(home, 'Downloads') },
    { id: 'desktop', label: 'Desktop', path: path.join(home, 'Desktop') },
  ];
}

/**
 * Load persisted configuration, falling back to safe defaults.
 */
function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      return normalizeConfig(parsed);
    }
  } catch {
    // Fall back to defaults if config.json is malformed.
  }
  return normalizeConfig();
}

/**
 * Save configuration updates to config.json.
 */
function saveConfig(partial) {
  const current = loadConfig();
  const next = normalizeConfig({
    ...current,
    ...partial,
  });
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(next, null, 2), 'utf8');
  return next;
}

/**
 * Ensure the given output directory exists and is writable.
 */
function ensureDir(dirPath) {
  const resolved = path.resolve(dirPath);
  fs.mkdirSync(resolved, { recursive: true });
  return resolved;
}

module.exports = {
  ROOT_DIR,
  DEFAULT_DOWNLOADS_DIR,
  VALID_COOKIE_BROWSERS,
  getPresetFolders,
  loadConfig,
  saveConfig,
  ensureDir,
};
