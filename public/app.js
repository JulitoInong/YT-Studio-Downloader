const state = {
  activePage: 'downloader',
  inputMode: 'single',
  format: 'mp3',
  mp3Bitrate: '320',
  mp4Quality: '1080',
  playlistMode: 'single',
  inspectedInfo: null,
  selectedPlaylistIndices: new Set(),
  duplicatePath: '',
  presets: [],
  jobs: [],
  libraryItems: [],
  libraryOutputDir: '',
  rightTab: 'queue',
  librarySearch: '',
  libraryFormatFilter: 'all',
  cookieMode: 'none',
  cookieFile: '',
  cookieBrowser: 'firefox',
  cookieBrowserProfile: '',
  cookieStatus: null,
  authExpanded: false,
  isInspecting: false,
  toolsInfo: { ytdlpReady: false, ffmpegReady: false, ffprobeReady: false },
  sseDisconnected: false,
  elapsedTimer: null,
  saveDirTimer: null,
  cookieSaveTimer: null,
  authHighlightTimer: null,
  miniQueue: [],
  miniIndex: -1,
  isSeekingMini: false,
  lastVolume: 1,
};

const els = {
  appShell: document.getElementById('appShell'),
  mainNav: document.getElementById('mainNav'),
  downloaderView: document.getElementById('downloaderView'),
  docsView: document.getElementById('docsView'),
  docsNavMenu: document.getElementById('docsNavMenu'),
  engineStatus: document.getElementById('engineStatus'),
  restartBanner: document.getElementById('restartBanner'),
  openFolderTopBtn: document.getElementById('openFolderTopBtn'),
  composerPanel: document.getElementById('composerPanel'),
  downloadForm: document.getElementById('downloadForm'),
  inputModeToggle: document.getElementById('inputModeToggle'),
  singleUrlWrap: document.getElementById('singleUrlWrap'),
  batchUrlWrap: document.getElementById('batchUrlWrap'),
  urlInput: document.getElementById('urlInput'),
  clearUrlBtn: document.getElementById('clearUrlBtn'),
  pasteBtn: document.getElementById('pasteBtn'),
  inspectBtn: document.getElementById('inspectBtn'),
  batchUrlsInput: document.getElementById('batchUrlsInput'),
  batchCountLabel: document.getElementById('batchCountLabel'),
  batchPasteBtn: document.getElementById('batchPasteBtn'),
  batchClearBtn: document.getElementById('batchClearBtn'),
  urlFeedback: document.getElementById('urlFeedback'),
  duplicateBanner: document.getElementById('duplicateBanner'),
  duplicateText: document.getElementById('duplicateText'),
  openDuplicateFolderBtn: document.getElementById('openDuplicateFolderBtn'),
  authQuickPrompt: document.getElementById('authQuickPrompt'),
  openAuthFromPromptBtn: document.getElementById('openAuthFromPromptBtn'),
  previewCard: document.getElementById('previewCard'),
  previewThumb: document.getElementById('previewThumb'),
  previewTypeBadge: document.getElementById('previewTypeBadge'),
  previewDuration: document.getElementById('previewDuration'),
  previewEstimatedSize: document.getElementById('previewEstimatedSize'),
  previewTitle: document.getElementById('previewTitle'),
  previewUploader: document.getElementById('previewUploader'),
  customFilenameWrap: document.getElementById('customFilenameWrap'),
  customFilenameInput: document.getElementById('customFilenameInput'),
  playlistControls: document.getElementById('playlistControls'),
  playlistRangeWrap: document.getElementById('playlistRangeWrap'),
  playlistRange: document.getElementById('playlistRange'),
  playlistListWrap: document.getElementById('playlistListWrap'),
  playlistSummary: document.getElementById('playlistSummary'),
  playlistSelectAllBtn: document.getElementById('playlistSelectAllBtn'),
  playlistClearAllBtn: document.getElementById('playlistClearAllBtn'),
  playlistEntries: document.getElementById('playlistEntries'),
  formatToggle: document.getElementById('formatToggle'),
  qualityLabel: document.getElementById('qualityLabel'),
  qualitySelect: document.getElementById('qualitySelect'),
  embedMetadataCheck: document.getElementById('embedMetadataCheck'),
  outputDirInput: document.getElementById('outputDirInput'),
  browseFolderBtn: document.getElementById('browseFolderBtn'),
  presetChips: document.getElementById('presetChips'),
  authSection: document.getElementById('authSection'),
  authToggleBtn: document.getElementById('authToggleBtn'),
  authStatusBadge: document.getElementById('authStatusBadge'),
  authBody: document.getElementById('authBody'),
  cookieModeToggle: document.getElementById('cookieModeToggle'),
  cookieFilePanel: document.getElementById('cookieFilePanel'),
  cookieFileInput: document.getElementById('cookieFileInput'),
  cookieFilePicker: document.getElementById('cookieFilePicker'),
  browseCookiesBtn: document.getElementById('browseCookiesBtn'),
  cookieFileStatusText: document.getElementById('cookieFileStatusText'),
  cookiePasteInput: document.getElementById('cookiePasteInput'),
  saveCookieTextBtn: document.getElementById('saveCookieTextBtn'),
  cookieBrowserPanel: document.getElementById('cookieBrowserPanel'),
  cookieBrowserSelect: document.getElementById('cookieBrowserSelect'),
  cookieProfileInput: document.getElementById('cookieProfileInput'),
  manualPlaylistRow: document.getElementById('manualPlaylistRow'),
  forcePlaylistCheck: document.getElementById('forcePlaylistCheck'),
  manualPlaylistRangeWrap: document.getElementById('manualPlaylistRangeWrap'),
  manualPlaylistRange: document.getElementById('manualPlaylistRange'),
  downloadBtn: document.getElementById('downloadBtn'),
  downloadBtnText: document.getElementById('downloadBtnText'),
  rightTabToggle: document.getElementById('rightTabToggle'),
  jobCountBadge: document.getElementById('jobCountBadge'),
  libraryCountBadge: document.getElementById('libraryCountBadge'),
  clearFinishedBtn: document.getElementById('clearFinishedBtn'),
  refreshLibraryBtn: document.getElementById('refreshLibraryBtn'),
  queueTabBody: document.getElementById('queueTabBody'),
  libraryTabBody: document.getElementById('libraryTabBody'),
  emptyQueue: document.getElementById('emptyQueue'),
  jobsList: document.getElementById('jobsList'),
  librarySearchInput: document.getElementById('librarySearchInput'),
  libraryFilterToggle: document.getElementById('libraryFilterToggle'),
  libraryFolderHint: document.getElementById('libraryFolderHint'),
  libraryEmpty: document.getElementById('libraryEmpty'),
  libraryList: document.getElementById('libraryList'),
  miniPlayer: document.getElementById('miniPlayer'),
  miniTitle: document.getElementById('miniTitle'),
  miniSubtitle: document.getElementById('miniSubtitle'),
  miniPrevBtn: document.getElementById('miniPrevBtn'),
  miniPlayPauseBtn: document.getElementById('miniPlayPauseBtn'),
  miniNextBtn: document.getElementById('miniNextBtn'),
  miniCurrentTime: document.getElementById('miniCurrentTime'),
  miniSeekInput: document.getElementById('miniSeekInput'),
  miniDuration: document.getElementById('miniDuration'),
  miniMuteBtn: document.getElementById('miniMuteBtn'),
  miniVolumeInput: document.getElementById('miniVolumeInput'),
  miniCloseBtn: document.getElementById('miniCloseBtn'),
  miniAudioEl: document.getElementById('miniAudioEl'),
  toastStack: document.getElementById('toastStack'),
  playerModal: document.getElementById('playerModal'),
  playerBackdrop: document.getElementById('playerBackdrop'),
  playerTitle: document.getElementById('playerTitle'),
  playerContainer: document.getElementById('playerContainer'),
  closePlayerBtn: document.getElementById('closePlayerBtn'),
};

const MP3_QUALITIES = [
  { value: '320', label: 'Best Audio Quality (320 kbps)' },
  { value: '192', label: 'Standard Quality (192 kbps)' },
  { value: '128', label: 'Smaller File Size (128 kbps)' },
];

const MP4_QUALITIES = [
  { value: '1080', label: '1080p Full HD' },
  { value: '720', label: '720p HD' },
  { value: '480', label: '480p Standard' },
  { value: 'best', label: 'Highest Available' },
];

const MP4_EST_KBPS = {
  '2160': 12000,
  '1440': 6500,
  '1080': 3200,
  '720': 1700,
  '480': 900,
  '360': 550,
  best: 3500,
};

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type === 'ok' ? 'ok' : type === 'err' ? 'err' : ''}`;
  toast.textContent = message;
  els.toastStack.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3200);
}

function formatDuration(seconds) {
  if (!seconds || !Number.isFinite(seconds)) return '0:00';
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  return `${val.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function looksLikePlaylistUrl(url) {
  return /[?&]list=/.test(url) || /\/playlist\b/i.test(url);
}

function extractBatchUrls() {
  const raw = els.batchUrlsInput.value || '';
  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const valid = [];
  const seen = new Set();
  for (const line of lines) {
    try {
      const parsed = new URL(line);
      if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && !seen.has(line)) {
        seen.add(line);
        valid.push(line);
      }
    } catch {
      // Ignore non-URL lines
    }
  }
  return { totalLines: lines.length, valid };
}

function compressIndicesToRange(indicesSet) {
  const sorted = [...indicesSet].filter((n) => Number.isInteger(n) && n > 0).sort((a, b) => a - b);
  if (sorted.length === 0) return '';
  const ranges = [];
  let start = sorted[0];
  let prev = sorted[0];
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === prev + 1) {
      prev = sorted[i];
    } else {
      ranges.push(start === prev ? `${start}` : `${start}-${prev}`);
      start = sorted[i];
      prev = sorted[i];
    }
  }
  ranges.push(start === prev ? `${start}` : `${start}-${prev}`);
  return ranges.join(',');
}

function parseRangeToIndices(rangeStr, maxIndex) {
  const out = new Set();
  const clean = String(rangeStr || '').trim();
  if (!clean) return out;
  for (const part of clean.split(',')) {
    const seg = part.trim();
    if (!seg) continue;
    const dashMatch = /^(\d+)\s*-\s*(\d+)$/.exec(seg);
    if (dashMatch) {
      const a = Number(dashMatch[1]);
      const b = Number(dashMatch[2]);
      const lo = Math.max(1, Math.min(a, b));
      const hi = Math.min(maxIndex, Math.max(a, b));
      for (let i = lo; i <= hi; i++) out.add(i);
    } else if (/^\d+$/.test(seg)) {
      const n = Number(seg);
      if (n >= 1 && n <= maxIndex) out.add(n);
    }
  }
  return out;
}

const AUTH_ERROR_CODES = new Set([
  'YT_AUTH_REQUIRED',
  'COOKIES_INVALID_CONFIG',
  'COOKIES_DPAPI_ERROR',
  'COOKIES_LOCKED_ERROR',
  'COOKIES_BROWSER_NOT_FOUND',
]);

function isAuthErrorCode(code) {
  return AUTH_ERROR_CODES.has(code);
}

const DOC_PAGES = new Set(['terms', 'privacy', 'copyright', 'faq', 'developer']);

function navigateToPage(page, updateHash = true) {
  const target = DOC_PAGES.has(page) ? page : 'downloader';
  state.activePage = target;
  const isDocs = target !== 'downloader';

  els.downloaderView.classList.toggle('hidden', isDocs);
  els.docsView.classList.toggle('hidden', !isDocs);

  for (const btn of els.mainNav.querySelectorAll('[data-nav-view]')) {
    const view = btn.dataset.navView;
    const active = target === view || (view === 'terms' && target === 'copyright');
    btn.classList.toggle('active', active);
  }

  if (isDocs) {
    for (const item of els.docsNavMenu.querySelectorAll('[data-doc-tab]')) {
      item.classList.toggle('active', item.dataset.docTab === target);
    }
    for (const panel of els.docsView.querySelectorAll('[data-doc-panel]')) {
      panel.classList.toggle('hidden', panel.dataset.docPanel !== target);
    }
  }

  if (updateHash) {
    const desiredHash = `#${target}`;
    if (window.location.hash !== desiredHash) {
      history.replaceState(null, '', desiredHash);
    }
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getShortErrorToast(err) {
  if (err && isAuthErrorCode(err.code)) {
    return err.code === 'YT_AUTH_REQUIRED'
      ? 'YouTube asked for sign-in — open Account Sign-In below.'
      : 'Check Account Sign-In settings below.';
  }
  const msg = String(err?.message || 'Request failed');
  return msg.length > 160 ? `${msg.slice(0, 157)}...` : msg;
}

async function apiJson(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data.code || null;
    err.detail = data.detail || null;
    throw err;
  }
  return data;
}

async function persistConfig(partial) {
  try {
    const data = await apiJson('/api/config', {
      method: 'POST',
      body: JSON.stringify(partial),
    });
    if (data.cookieStatus) {
      state.cookieStatus = data.cookieStatus;
      syncAuthUI();
    }
    return data;
  } catch {
    return null;
  }
}

async function flushPendingConfigSaves() {
  let hasPending = false;
  const payload = {};

  if (state.saveDirTimer) {
    clearTimeout(state.saveDirTimer);
    state.saveDirTimer = null;
    const outputDir = els.outputDirInput.value.trim();
    if (outputDir) {
      payload.outputDir = outputDir;
      hasPending = true;
    }
  }

  if (state.cookieSaveTimer) {
    clearTimeout(state.cookieSaveTimer);
    state.cookieSaveTimer = null;
    payload.cookieMode = state.cookieMode;
    payload.cookieFile = els.cookieFileInput.value.trim();
    payload.cookieBrowser = els.cookieBrowserSelect.value;
    payload.cookieBrowserProfile = els.cookieProfileInput.value.trim();
    hasPending = true;
  }

  if (hasPending) {
    await persistConfig(payload);
  }
}

function setAuthExpanded(expanded, highlight = false) {
  state.authExpanded = Boolean(expanded);
  els.authBody.classList.toggle('hidden', !state.authExpanded);
  els.authSection.classList.toggle('expanded', state.authExpanded);
  els.authToggleBtn.setAttribute('aria-expanded', String(state.authExpanded));

  if (highlight) {
    els.authSection.classList.remove('attention');
    void els.authSection.offsetWidth;
    els.authSection.classList.add('attention');
    els.authSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    clearTimeout(state.authHighlightTimer);
    state.authHighlightTimer = setTimeout(() => {
      els.authSection.classList.remove('attention');
    }, 2400);
  }
}

function syncAuthUI() {
  for (const btn of els.cookieModeToggle.querySelectorAll('[data-cookie-mode]')) {
    btn.classList.toggle('active', btn.dataset.cookieMode === state.cookieMode);
  }

  els.cookieFilePanel.classList.toggle('hidden', state.cookieMode !== 'file');
  els.cookieBrowserPanel.classList.toggle('hidden', state.cookieMode !== 'browser');

  els.authStatusBadge.className = 'badge';
  if (state.cookieMode === 'none') {
    els.authStatusBadge.classList.add('badge-muted');
    els.authStatusBadge.textContent = 'Off';
  } else if (state.cookieMode === 'file') {
    const status = state.cookieStatus;
    if (status && status.valid && status.hasYouTube) {
      els.authStatusBadge.classList.add('badge-ok');
      els.authStatusBadge.textContent = 'Signed In';
    } else if (status && status.valid) {
      els.authStatusBadge.classList.add('badge-warn');
      els.authStatusBadge.textContent = 'Check File';
    } else {
      els.authStatusBadge.classList.add('badge-err');
      els.authStatusBadge.textContent = 'File Needed';
    }
  } else {
    const label = els.cookieBrowserSelect.selectedOptions[0]?.textContent?.split(' (')[0] || state.cookieBrowser;
    els.authStatusBadge.classList.add('badge-accent');
    els.authStatusBadge.textContent = `Browser: ${label}`;
  }

  els.cookieFileStatusText.className = 'hint-text';
  if (state.cookieMode === 'file') {
    const status = state.cookieStatus;
    if (!els.cookieFileInput.value.trim()) {
      els.cookieFileStatusText.textContent = 'Select or drop your cookies.txt file.';
    } else if (status) {
      els.cookieFileStatusText.textContent = status.message || '';
      if (status.valid && status.hasYouTube) {
        els.cookieFileStatusText.classList.add('ok');
      } else if (status.valid) {
        els.cookieFileStatusText.classList.add('warn');
      } else {
        els.cookieFileStatusText.classList.add('error');
      }
    }
  } else {
    els.cookieFileStatusText.textContent = '';
  }
}

function updateEstimatedSizeBadge() {
  const info = state.inspectedInfo;
  if (!info) {
    els.previewEstimatedSize.classList.add('hidden');
    return;
  }

  let totalSec = 0;
  if (info.isPlaylist && state.playlistMode === 'playlist') {
    const entries = info.entries || [];
    const selectedEntries = entries.filter((e) => state.selectedPlaylistIndices.has(e.index));
    const durations = selectedEntries.map((e) => e.duration).filter((d) => Number.isFinite(d) && d > 0);
    if (durations.length > 0) {
      const avg = durations.reduce((a, b) => a + b, 0) / durations.length;
      const count = selectedEntries.length > 0 ? selectedEntries.length : 0;
      totalSec = avg * count;
    }
  } else {
    totalSec = Number(info.duration || 0);
  }

  if (!totalSec || totalSec <= 0) {
    els.previewEstimatedSize.classList.add('hidden');
    return;
  }

  const kbps = state.format === 'mp3'
    ? Number(state.mp3Bitrate || 320)
    : (MP4_EST_KBPS[state.mp4Quality] || 3200);
  const estBytes = (totalSec * kbps * 1000) / 8;
  els.previewEstimatedSize.textContent = `~${formatBytes(estBytes)} est.`;
  els.previewEstimatedSize.classList.remove('hidden');
}

async function checkDuplicateMedia() {
  const info = state.inspectedInfo;
  if (!info || state.inputMode !== 'single') {
    els.duplicateBanner.classList.add('hidden');
    state.duplicatePath = '';
    return;
  }

  const isPlaylist = info.isPlaylist && state.playlistMode === 'playlist';
  const title = !isPlaylist && els.customFilenameInput.value.trim()
    ? els.customFilenameInput.value.trim()
    : info.title;
  const outputDir = els.outputDirInput.value.trim();

  try {
    const res = await apiJson('/api/check-duplicate', {
      method: 'POST',
      body: JSON.stringify({
        title,
        format: state.format,
        outputDir,
        isPlaylist,
      }),
    });
    if (res.exists && res.match) {
      state.duplicatePath = res.filePath || outputDir;
      els.duplicateText.textContent = `Already in Save Folder: ${res.match}`;
      els.duplicateBanner.classList.remove('hidden');
    } else {
      state.duplicatePath = '';
      els.duplicateBanner.classList.add('hidden');
    }
  } catch {
    state.duplicatePath = '';
    els.duplicateBanner.classList.add('hidden');
  }
}

function syncFormatUI() {
  for (const btn of els.formatToggle.querySelectorAll('.seg-btn')) {
    btn.classList.toggle('active', btn.dataset.format === state.format);
  }

  const options = state.format === 'mp3' ? MP3_QUALITIES : MP4_QUALITIES;
  const currentVal = state.format === 'mp3' ? state.mp3Bitrate : state.mp4Quality;
  els.qualityLabel.textContent = state.format === 'mp3' ? 'Audio Quality' : 'Video Quality';
  els.qualitySelect.innerHTML = options
    .map((o) => `<option value="${o.value}" ${o.value === currentVal ? 'selected' : ''}>${o.label}</option>`)
    .join('');

  if (state.inputMode === 'batch') {
    const { valid } = extractBatchUrls();
    const countLabel = valid.length > 0 ? `${valid.length} ` : '';
    els.downloadBtnText.textContent = `Queue ${countLabel}${state.format.toUpperCase()} Download${valid.length === 1 ? '' : 's'}`;
  } else {
    const isPlaylistSelected = state.inspectedInfo
      ? (state.inspectedInfo.isPlaylist && state.playlistMode === 'playlist')
      : els.forcePlaylistCheck.checked;
    els.downloadBtnText.textContent = `Download ${state.format.toUpperCase()}${isPlaylistSelected ? ' Playlist' : ''}`;
  }

  updateEstimatedSizeBadge();
}

function syncInputModeUI() {
  for (const btn of els.inputModeToggle.querySelectorAll('[data-input-mode]')) {
    btn.classList.toggle('active', btn.dataset.inputMode === state.inputMode);
  }
  const isBatch = state.inputMode === 'batch';
  els.singleUrlWrap.classList.toggle('hidden', isBatch);
  els.batchUrlWrap.classList.toggle('hidden', !isBatch);

  if (isBatch) {
    els.previewCard.classList.add('hidden');
    els.playlistListWrap.classList.add('hidden');
    els.manualPlaylistRow.classList.add('hidden');
    els.duplicateBanner.classList.add('hidden');
    els.authQuickPrompt.classList.add('hidden');
    syncBatchCountUI();
  } else {
    if (state.inspectedInfo) {
      els.previewCard.classList.remove('hidden');
      syncPlaylistToggleUI();
    }
    syncUrlInputControls();
  }
  syncFormatUI();
}

function syncBatchCountUI() {
  const { totalLines, valid } = extractBatchUrls();
  if (totalLines === 0) {
    els.batchCountLabel.textContent = '0 valid links ready';
  } else if (valid.length === totalLines) {
    els.batchCountLabel.textContent = `${valid.length} valid YouTube link${valid.length === 1 ? '' : 's'} ready`;
  } else {
    els.batchCountLabel.textContent = `${valid.length} valid of ${totalLines} lines`;
  }
  syncFormatUI();
}

function renderPresetChips() {
  const current = els.outputDirInput.value.trim().toLowerCase();
  els.presetChips.innerHTML = state.presets
    .map((preset) => {
      const active = preset.path.toLowerCase() === current ? 'active' : '';
      return `<button type="button" class="chip ${active}" data-path="${escapeHtml(preset.path)}">${escapeHtml(preset.label)}</button>`;
    })
    .join('');
}

function setFeedback(message, isError = false, showAuthPrompt = false) {
  els.urlFeedback.textContent = message || '';
  els.urlFeedback.classList.toggle('error', Boolean(isError));
  els.authQuickPrompt.classList.toggle('hidden', !showAuthPrompt);
}

function syncUrlInputControls() {
  const val = els.urlInput.value.trim();
  els.clearUrlBtn.classList.toggle('hidden', val.length === 0);
  if (state.inputMode === 'single' && !state.inspectedInfo && looksLikePlaylistUrl(val)) {
    els.manualPlaylistRow.classList.remove('hidden');
  } else if (!state.inspectedInfo) {
    els.manualPlaylistRow.classList.add('hidden');
    els.forcePlaylistCheck.checked = false;
    els.manualPlaylistRangeWrap.classList.add('hidden');
    els.manualPlaylistRange.value = '';
  }
  syncFormatUI();
}

function updatePlaylistSummaryUI() {
  const info = state.inspectedInfo;
  if (!info || !info.isPlaylist) return;
  const totalShown = info.entries.length;
  const selectedCount = state.selectedPlaylistIndices.size;
  els.playlistSummary.textContent = `Selected ${selectedCount} of ${totalShown} previewed items${info.entryCount > totalShown ? ` (${info.entryCount} total)` : ''}`;
  updateEstimatedSizeBadge();
}

function renderPlaylistEntries() {
  const info = state.inspectedInfo;
  if (!info || !info.isPlaylist) return;
  els.playlistEntries.innerHTML = info.entries
    .map((entry) => {
      const checked = state.selectedPlaylistIndices.has(entry.index) ? 'checked' : '';
      const dur = entry.duration ? formatDuration(entry.duration) : '';
      return `
        <li>
          <label class="playlist-check-row">
            <span class="playlist-check-left">
              <input type="checkbox" data-track-index="${entry.index}" ${checked} />
              <span class="playlist-check-title">${entry.index}. ${escapeHtml(entry.title)}</span>
            </span>
            <span class="playlist-check-dur">${dur}</span>
          </label>
        </li>
      `;
    })
    .join('');
  updatePlaylistSummaryUI();
}

function renderPreview(info) {
  state.inspectedInfo = info;
  if (!info) {
    state.selectedPlaylistIndices = new Set();
    els.previewCard.classList.add('hidden');
    els.playlistListWrap.classList.add('hidden');
    els.customFilenameWrap.classList.add('hidden');
    els.customFilenameInput.value = '';
    els.duplicateBanner.classList.add('hidden');
    syncUrlInputControls();
    return;
  }

  els.manualPlaylistRow.classList.add('hidden');
  els.previewCard.classList.remove('hidden');
  els.previewTitle.textContent = info.title;
  els.previewUploader.textContent = info.uploader || 'YouTube';
  els.previewThumb.src = info.thumbnail || '';
  els.previewThumb.classList.toggle('hidden', !info.thumbnail);

  if (info.isPlaylist) {
    els.previewTypeBadge.textContent = `Playlist · ${info.entryCount} videos`;
    els.previewDuration.textContent = 'Multiple items';
    els.playlistControls.classList.remove('hidden');
    els.customFilenameWrap.classList.add('hidden');
    state.playlistMode = 'playlist';
    state.selectedPlaylistIndices = new Set((info.entries || []).map((e) => e.index));
    els.playlistRange.value = '';
    renderPlaylistEntries();
    syncPlaylistToggleUI();
  } else {
    els.previewTypeBadge.textContent = 'Single Video';
    els.previewDuration.textContent = info.duration ? formatDuration(info.duration) : 'Video';
    els.playlistControls.classList.add('hidden');
    els.playlistListWrap.classList.add('hidden');
    els.customFilenameWrap.classList.remove('hidden');
    els.customFilenameInput.value = '';
    state.playlistMode = 'single';
    state.selectedPlaylistIndices = new Set();
  }

  syncFormatUI();
  checkDuplicateMedia();
}

function syncPlaylistToggleUI() {
  for (const btn of els.playlistControls.querySelectorAll('[data-playlist-mode]')) {
    btn.classList.toggle('active', btn.dataset.playlistMode === state.playlistMode);
  }
  const showPlaylistDetails = state.playlistMode === 'playlist';
  els.playlistRangeWrap.classList.toggle('hidden', !showPlaylistDetails);
  els.playlistListWrap.classList.toggle('hidden', !showPlaylistDetails || !state.inspectedInfo?.entries?.length);
  els.customFilenameWrap.classList.toggle('hidden', showPlaylistDetails);
  syncFormatUI();
  checkDuplicateMedia();
}

async function inspectUrl() {
  if (state.isInspecting) return;

  const url = els.urlInput.value.trim();
  if (!url) {
    setFeedback('Paste a YouTube video or playlist link first.', true);
    els.urlInput.focus();
    return;
  }

  state.isInspecting = true;
  els.inspectBtn.disabled = true;
  els.inspectBtn.textContent = 'Checking...';
  setFeedback('Fetching video / playlist details...');

  try {
    await flushPendingConfigSaves();
    const data = await apiJson('/api/info', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
    renderPreview(data.info);
    setFeedback(data.info.isPlaylist
      ? `Playlist found (${data.info.entryCount} items). Uncheck tracks you want to skip.`
      : 'Link verified and ready to download.');
  } catch (err) {
    renderPreview(null);
    const authErr = isAuthErrorCode(err.code);
    setFeedback(err.message, true, authErr);
    if (authErr) {
      setAuthExpanded(true, true);
    }
    showToast(getShortErrorToast(err), 'err');
  } finally {
    state.isInspecting = false;
    els.inspectBtn.disabled = false;
    els.inspectBtn.textContent = 'Check Link';
  }
}

function getJobProgressView(job) {
  const isPostprocess = job.status === 'running' && (
    job.phase === 'postprocess' ||
    (job.phase === 'verify' && Number(job.percent || 0) >= 100)
  );
  const pct = Math.round(job.percent || 0);
  const elapsedSec = job.startedAt ? Math.max(0, Math.floor((Date.now() - job.startedAt) / 1000)) : 0;
  const elapsedLabel = job.startedAt ? `Elapsed ${formatDuration(elapsedSec)}` : '';

  if (isPostprocess) {
    return {
      isIndeterminate: true,
      widthPct: 100,
      leftText: 'Preparing file...',
      rightText: elapsedLabel || 'Working...',
    };
  }

  const speedAndEta = [job.speed, job.eta ? `ETA ${job.eta}` : ''].filter(Boolean).join(' · ');
  return {
    isIndeterminate: false,
    widthPct: pct,
    leftText: `${pct}%`,
    rightText: speedAndEta || (job.status === 'running' ? elapsedLabel : ''),
  };
}

function patchRunningJobCard(job) {
  const card = els.jobsList.querySelector(`[data-job-id="${CSS.escape(job.id)}"]`);
  if (!card) return false;

  const titleEl = card.querySelector('.job-title');
  const stageEl = card.querySelector('.job-stage');
  const fillEl = card.querySelector('.progress-fill');
  const statLeftEl = card.querySelector('.job-stat-left');
  const statRightEl = card.querySelector('.job-stat-right');
  if (!titleEl || !stageEl || !fillEl || !statLeftEl || !statRightEl) return false;

  const view = getJobProgressView(job);
  titleEl.textContent = job.title;
  stageEl.textContent = job.stage;
  fillEl.classList.toggle('indeterminate', view.isIndeterminate);
  fillEl.style.width = `${view.widthPct}%`;
  statLeftEl.textContent = view.leftText;
  statRightEl.textContent = view.rightText;
  return true;
}

function syncElapsedTimer() {
  const hasRunning = state.jobs.some((j) => j.status === 'running');
  if (hasRunning && !state.elapsedTimer) {
    state.elapsedTimer = setInterval(() => {
      for (const job of state.jobs) {
        if (job.status === 'running') {
          patchRunningJobCard(job);
        }
      }
    }, 1000);
  } else if (!hasRunning && state.elapsedTimer) {
    clearInterval(state.elapsedTimer);
    state.elapsedTimer = null;
  }
}

function renderJobs() {
  els.jobCountBadge.textContent = String(state.jobs.length);
  els.emptyQueue.classList.toggle('hidden', state.jobs.length > 0);

  const hasFinished = state.jobs.some((j) => j.status === 'completed' || j.status === 'failed' || j.status === 'cancelled');
  els.clearFinishedBtn.classList.toggle('hidden', state.rightTab !== 'queue' || !hasFinished);

  els.jobsList.innerHTML = state.jobs.map((job) => {
    let statusBadge = '<span class="badge badge-muted">Queued</span>';
    if (job.status === 'running') statusBadge = '<span class="badge badge-warn">In Progress</span>';
    if (job.status === 'completed') statusBadge = '<span class="badge badge-ok">Saved</span>';
    if (job.status === 'failed') statusBadge = '<span class="badge badge-err">Failed</span>';
    if (job.status === 'cancelled') statusBadge = '<span class="badge badge-muted">Cancelled</span>';

    const formatBadge = `<span class="badge badge-accent">${escapeHtml(job.format.toUpperCase())}</span>`;
    const showProgress = job.status === 'running' || job.status === 'queued';
    const progressView = showProgress ? getJobProgressView(job) : null;

    const filesHtml = (job.files || []).map((file) => `
      <div class="file-row">
        <div class="file-info">
          <div class="file-name" title="${escapeHtml(file.filePath)}">${escapeHtml(file.filename)}</div>
          <div class="file-meta">
            <span class="badge badge-ok">${escapeHtml(file.codecLabel)}</span>
            <span>${formatBytes(file.sizeBytes)}</span>
          </div>
        </div>
        <div class="file-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-play="${escapeHtml(file.filePath)}" data-format="${job.format}" data-name="${escapeHtml(file.filename)}" data-source="queue" data-sub="${escapeHtml(file.codecLabel)}">Play</button>
          <button type="button" class="btn btn-secondary btn-sm" data-reveal="${escapeHtml(file.filePath)}">Folder</button>
        </div>
      </div>
    `).join('');

    const warningsHtml = (job.warnings || []).length
      ? `<div class="job-warnings">${job.warnings.map((w) => `<div>${escapeHtml(w)}</div>`).join('')}</div>`
      : '';

    const errorDetailHtml = job.errorDetail
      ? `<details class="job-error-detail"><summary>Error details</summary><pre>${escapeHtml(job.errorDetail)}</pre></details>`
      : '';

    let actionButtons = '';
    if (job.status === 'running' || job.status === 'queued') {
      actionButtons = `<button type="button" class="btn btn-danger btn-sm" data-cancel="${escapeHtml(job.id)}">Cancel</button>`;
    } else {
      const fixAuthBtn = job.status === 'failed' && isAuthErrorCode(job.errorCode)
        ? `<button type="button" class="btn btn-secondary btn-sm" data-fix-auth="1">Connect Sign-In</button>`
        : '';
      const retryBtn = (job.status === 'failed' || job.status === 'cancelled')
        ? `<button type="button" class="btn btn-secondary btn-sm" data-retry="${escapeHtml(job.id)}">Retry</button>`
        : '';
      actionButtons = `${fixAuthBtn}${retryBtn}<button type="button" class="btn btn-secondary btn-sm" data-remove="${escapeHtml(job.id)}">Remove</button>`;
    }

    return `
      <article class="job-card" data-job-id="${escapeHtml(job.id)}">
        <div class="job-top">
          <div>
            <h3 class="job-title">${escapeHtml(job.title)}</h3>
            <p class="job-stage">${escapeHtml(job.stage)}</p>
          </div>
          <div class="job-badges">${formatBadge}${statusBadge}</div>
        </div>

        ${showProgress ? `
          <div class="progress-track">
            <div class="progress-fill${progressView.isIndeterminate ? ' indeterminate' : ''}" style="width: ${progressView.widthPct}%"></div>
          </div>
          <div class="job-stats">
            <span class="job-stat-left">${escapeHtml(progressView.leftText)}</span>
            <span class="job-stat-right">${escapeHtml(progressView.rightText)}</span>
          </div>
        ` : ''}

        ${job.error ? `<div class="job-error">${escapeHtml(job.error)}${errorDetailHtml}</div>` : ''}
        ${warningsHtml}
        ${filesHtml ? `<div class="job-files">${filesHtml}</div>` : ''}

        <div class="job-actions">${actionButtons}</div>
      </article>
    `;
  }).join('');

  syncElapsedTimer();
}

function upsertJob(job) {
  const idx = state.jobs.findIndex((j) => j.id === job.id);
  const prevStatus = idx === -1 ? null : state.jobs[idx].status;
  if (idx === -1) {
    state.jobs.unshift(job);
    renderJobs();
  } else {
    state.jobs[idx] = job;
    if (prevStatus === 'running' && job.status === 'running' && patchRunningJobCard(job)) {
      syncElapsedTimer();
    } else {
      renderJobs();
    }
  }

  if (prevStatus !== 'failed' && job.status === 'failed' && isAuthErrorCode(job.errorCode)) {
    setAuthExpanded(true, true);
  }
  if (prevStatus !== 'completed' && job.status === 'completed') {
    loadLibrary().catch(() => {});
    checkDuplicateMedia();
  }
}

function getFilteredLibraryItems() {
  const q = state.librarySearch.trim().toLowerCase();
  return state.libraryItems.filter((item) => {
    if (state.libraryFormatFilter !== 'all' && item.format !== state.libraryFormatFilter) {
      return false;
    }
    if (q) {
      const hay = `${item.filename} ${item.folder}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderLibrary() {
  els.libraryCountBadge.textContent = String(state.libraryItems.length);
  els.libraryFolderHint.textContent = state.libraryOutputDir
    ? `Folder: ${state.libraryOutputDir}`
    : '';

  const filtered = getFilteredLibraryItems();
  els.libraryEmpty.classList.toggle('hidden', filtered.length > 0);
  const activeMiniPath = state.miniIndex >= 0 && state.miniQueue[state.miniIndex]
    ? state.miniQueue[state.miniIndex].filePath
    : '';

  els.libraryList.innerHTML = filtered.map((item) => {
    const isPlaying = activeMiniPath && item.filePath === activeMiniPath;
    const folderBadge = item.folder && item.folder !== '.'
      ? `<span class="badge badge-muted">${escapeHtml(item.folder)}</span>`
      : '';
    return `
      <div class="library-row${isPlaying ? ' playing' : ''}">
        <div class="file-info">
          <div class="file-name" title="${escapeHtml(item.filePath)}">${escapeHtml(item.filename)}</div>
          <div class="library-sub">
            <span class="badge ${item.format === 'mp3' ? 'badge-accent' : 'badge-info'}">${item.format.toUpperCase()}</span>
            ${folderBadge}
            <span>${formatBytes(item.sizeBytes)}</span>
          </div>
        </div>
        <div class="file-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-play="${escapeHtml(item.filePath)}" data-format="${item.format}" data-name="${escapeHtml(item.filename)}" data-source="library" data-sub="${escapeHtml(item.folder !== '.' ? item.folder : 'Saved MP3')}">Play</button>
          <button type="button" class="btn btn-secondary btn-sm" data-reveal="${escapeHtml(item.filePath)}">Folder</button>
        </div>
      </div>
    `;
  }).join('');
}

async function loadLibrary() {
  try {
    const data = await apiJson('/api/library');
    state.libraryItems = data.items || [];
    state.libraryOutputDir = data.outputDir || '';
    renderLibrary();
  } catch {
    // Non-blocking library refresh
  }
}

function syncRightTabsUI() {
  for (const btn of els.rightTabToggle.querySelectorAll('[data-right-tab]')) {
    btn.classList.toggle('active', btn.dataset.rightTab === state.rightTab);
  }
  const isQueue = state.rightTab === 'queue';
  els.queueTabBody.classList.toggle('hidden', !isQueue);
  els.libraryTabBody.classList.toggle('hidden', isQueue);

  const hasFinished = state.jobs.some((j) => j.status === 'completed' || j.status === 'failed' || j.status === 'cancelled');
  els.clearFinishedBtn.classList.toggle('hidden', !isQueue || !hasFinished);
  els.refreshLibraryBtn.classList.toggle('hidden', isQueue);
}

// Sticky Bottom Mini-Player (MP3) + Modal (MP4)
function buildAudioQueue(sourceContext, fallbackTrack) {
  const list = [];
  if (sourceContext === 'library') {
    for (const item of getFilteredLibraryItems()) {
      if (item.format === 'mp3') {
        list.push({
          filePath: item.filePath,
          filename: item.filename,
          subtitle: item.folder && item.folder !== '.' ? item.folder : 'Library MP3',
        });
      }
    }
  } else {
    for (const job of state.jobs) {
      if (job.status !== 'completed' || job.format !== 'mp3') continue;
      for (const file of job.files || []) {
        list.push({
          filePath: file.filePath,
          filename: file.filename,
          subtitle: file.codecLabel || 'Saved MP3',
        });
      }
    }
  }

  if (list.length === 0 && fallbackTrack) {
    list.push(fallbackTrack);
  }
  return list;
}

function syncMiniPlayerControls() {
  const playing = !els.miniAudioEl.paused && !els.miniAudioEl.ended;
  els.miniPlayer.classList.toggle('is-playing', playing);
  els.miniPlayPauseBtn.innerHTML = playing ? '&#10074;&#10074;' : '&#9654;';
  els.miniPrevBtn.disabled = state.miniIndex <= 0;
  els.miniNextBtn.disabled = state.miniIndex < 0 || state.miniIndex >= state.miniQueue.length - 1;
  els.miniMuteBtn.textContent = els.miniAudioEl.muted || els.miniAudioEl.volume === 0 ? 'Muted' : 'Vol';
}

function loadMiniTrackAt(index) {
  if (index < 0 || index >= state.miniQueue.length) return;
  state.miniIndex = index;
  const track = state.miniQueue[index];
  els.miniTitle.textContent = track.filename;
  els.miniSubtitle.textContent = track.subtitle || 'MP3';
  els.miniSeekInput.value = '0';
  els.miniCurrentTime.textContent = '0:00';
  els.miniDuration.textContent = '0:00';
  els.miniAudioEl.src = `/api/media?path=${encodeURIComponent(track.filePath)}`;
  els.miniPlayer.classList.remove('hidden');
  els.appShell.classList.add('with-mini-player');
  els.toastStack.classList.add('above-player');
  els.miniAudioEl.play().catch(() => {});
  syncMiniPlayerControls();
  renderLibrary();
}

function closeMiniPlayer() {
  els.miniAudioEl.pause();
  els.miniAudioEl.removeAttribute('src');
  els.miniAudioEl.load();
  state.miniQueue = [];
  state.miniIndex = -1;
  els.miniPlayer.classList.add('hidden');
  els.appShell.classList.remove('with-mini-player');
  els.toastStack.classList.remove('above-player');
  renderLibrary();
}

function playMedia(filePath, format, filename, sourceContext, subtitle) {
  if (format === 'mp4') {
    if (!els.miniAudioEl.paused) {
      els.miniAudioEl.pause();
      syncMiniPlayerControls();
    }
    els.playerTitle.textContent = filename;
    const mediaUrl = `/api/media?path=${encodeURIComponent(filePath)}`;
    els.playerContainer.innerHTML = `<video controls autoplay src="${mediaUrl}"></video>`;
    els.playerModal.classList.remove('hidden');
    return;
  }

  const queue = buildAudioQueue(sourceContext, { filePath, filename, subtitle });
  let idx = queue.findIndex((t) => t.filePath === filePath);
  if (idx === -1) {
    queue.unshift({ filePath, filename, subtitle: subtitle || 'MP3' });
    idx = 0;
  }
  state.miniQueue = queue;
  loadMiniTrackAt(idx);
}

function closePlayerModal() {
  els.playerModal.classList.add('hidden');
  els.playerContainer.innerHTML = '';
}

function setEnginePill(tools) {
  els.engineStatus.classList.remove('ready', 'warn', 'error');
  const missing = [];
  if (!tools.ytdlpReady) missing.push('yt-dlp');
  if (!tools.ffmpegReady) missing.push('FFmpeg');
  if (tools.ffprobeReady === false) missing.push('FFprobe');

  if (missing.length === 0) {
    els.engineStatus.textContent = 'Ready';
    els.engineStatus.title = 'All download helpers are ready';
    els.engineStatus.classList.add('ready');
  } else {
    els.engineStatus.textContent = 'Setup Needed';
    els.engineStatus.title = `Missing helper: ${missing.join(', ')}`;
    els.engineStatus.classList.add('error');
  }
}

async function loadInitialConfig() {
  const data = await apiJson('/api/config');
  const { config, presets, tools, cookieStatus, supportsCookies } = data;
  state.toolsInfo = tools || { ytdlpReady: false, ffmpegReady: false, ffprobeReady: false };
  els.restartBanner.classList.toggle('hidden', Boolean(supportsCookies));

  state.format = config.format === 'mp4' ? 'mp4' : 'mp3';
  state.mp3Bitrate = config.mp3Bitrate || '320';
  state.mp4Quality = config.mp4Quality || '1080';
  state.presets = presets || [];
  state.cookieMode = config.cookieMode || 'none';
  state.cookieFile = config.cookieFile || '';
  state.cookieBrowser = config.cookieBrowser || 'firefox';
  state.cookieBrowserProfile = config.cookieBrowserProfile || '';
  state.cookieStatus = cookieStatus || null;

  els.outputDirInput.value = config.outputDir || '';
  els.embedMetadataCheck.checked = config.embedMetadata !== false;
  els.cookieFileInput.value = state.cookieFile;
  els.cookieBrowserSelect.value = state.cookieBrowser;
  els.cookieProfileInput.value = state.cookieBrowserProfile;

  setEnginePill(state.toolsInfo);
  syncFormatUI();
  renderPresetChips();
  syncUrlInputControls();
  syncAuthUI();
  syncRightTabsUI();
}

async function init() {
  const initialHash = (window.location.hash || '').replace(/^#/, '');
  navigateToPage(initialHash || 'downloader', false);

  try {
    await loadInitialConfig();
    setAuthExpanded(state.cookieMode !== 'none');
    await loadLibrary();
  } catch (err) {
    showToast(`Startup error: ${err.message}`, 'err');
  }

  const sse = new EventSource('/api/events');
  sse.onopen = () => {
    setEnginePill(state.toolsInfo);
    if (state.sseDisconnected) {
      state.sseDisconnected = false;
      loadInitialConfig().then(() => loadLibrary()).catch(() => {});
    }
  };
  sse.onerror = () => {
    state.sseDisconnected = true;
    els.engineStatus.classList.remove('ready', 'error');
    els.engineStatus.classList.add('warn');
    els.engineStatus.textContent = 'Reconnecting...';
  };
  sse.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data);
      if (payload.type === 'snapshot') {
        state.jobs = payload.jobs || [];
        renderJobs();
      } else if (payload.type === 'job' && payload.job) {
        upsertJob(payload.job);
      }
    } catch {
      // Ignore malformed SSE event payload
    }
  };
}

// Event Listeners
els.inputModeToggle.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-input-mode]');
  if (!btn) return;
  state.inputMode = btn.dataset.inputMode;
  syncInputModeUI();
});

els.batchUrlsInput.addEventListener('input', syncBatchCountUI);

els.batchPasteBtn.addEventListener('click', async () => {
  try {
    const text = (await navigator.clipboard.readText()).trim();
    if (!text) {
      showToast('Clipboard is empty.', 'err');
      return;
    }
    const existing = els.batchUrlsInput.value.trim();
    els.batchUrlsInput.value = existing ? `${existing}\n${text}` : text;
    syncBatchCountUI();
  } catch {
    els.batchUrlsInput.focus();
    showToast('Clipboard blocked — press Ctrl+V inside the box.', 'err');
  }
});

els.batchClearBtn.addEventListener('click', () => {
  els.batchUrlsInput.value = '';
  syncBatchCountUI();
  els.batchUrlsInput.focus();
});

els.formatToggle.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-format]');
  if (!btn) return;
  state.format = btn.dataset.format;
  syncFormatUI();
  checkDuplicateMedia();
  persistConfig({ format: state.format });
});

els.qualitySelect.addEventListener('change', () => {
  if (state.format === 'mp3') {
    state.mp3Bitrate = els.qualitySelect.value;
    persistConfig({ mp3Bitrate: state.mp3Bitrate });
  } else {
    state.mp4Quality = els.qualitySelect.value;
    persistConfig({ mp4Quality: state.mp4Quality });
  }
  updateEstimatedSizeBadge();
});

els.embedMetadataCheck.addEventListener('change', () => {
  persistConfig({ embedMetadata: els.embedMetadataCheck.checked });
});

els.customFilenameInput.addEventListener('input', () => {
  clearTimeout(state.saveDirTimer);
  state.saveDirTimer = setTimeout(() => {
    checkDuplicateMedia();
  }, 300);
});

els.openDuplicateFolderBtn.addEventListener('click', async () => {
  if (!state.duplicatePath) return;
  try {
    const isFile = /\.(mp3|mp4)$/i.test(state.duplicatePath);
    await apiJson('/api/open-folder', {
      method: 'POST',
      body: JSON.stringify(isFile ? { filePath: state.duplicatePath } : { folderPath: state.duplicatePath }),
    });
  } catch (err) {
    showToast(err.message, 'err');
  }
});

els.playlistControls.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-playlist-mode]');
  if (!btn) return;
  state.playlistMode = btn.dataset.playlistMode;
  syncPlaylistToggleUI();
});

els.playlistEntries.addEventListener('change', (e) => {
  const cb = e.target.closest('[data-track-index]');
  if (!cb || !state.inspectedInfo) return;
  const idx = Number(cb.dataset.trackIndex);
  if (cb.checked) {
    state.selectedPlaylistIndices.add(idx);
  } else {
    state.selectedPlaylistIndices.delete(idx);
  }

  const allCount = (state.inspectedInfo.entries || []).length;
  if (state.selectedPlaylistIndices.size === allCount) {
    els.playlistRange.value = '';
  } else {
    els.playlistRange.value = compressIndicesToRange(state.selectedPlaylistIndices);
  }
  updatePlaylistSummaryUI();
});

els.playlistRange.addEventListener('input', () => {
  if (!state.inspectedInfo || !state.inspectedInfo.isPlaylist) return;
  const entries = state.inspectedInfo.entries || [];
  const val = els.playlistRange.value.trim();
  if (!val) {
    state.selectedPlaylistIndices = new Set(entries.map((e) => e.index));
  } else {
    state.selectedPlaylistIndices = parseRangeToIndices(val, entries.length);
  }
  renderPlaylistEntries();
});

els.playlistSelectAllBtn.addEventListener('click', () => {
  if (!state.inspectedInfo || !state.inspectedInfo.isPlaylist) return;
  state.selectedPlaylistIndices = new Set((state.inspectedInfo.entries || []).map((e) => e.index));
  els.playlistRange.value = '';
  renderPlaylistEntries();
});

els.playlistClearAllBtn.addEventListener('click', () => {
  if (!state.inspectedInfo || !state.inspectedInfo.isPlaylist) return;
  state.selectedPlaylistIndices = new Set();
  els.playlistRange.value = '';
  renderPlaylistEntries();
});

els.forcePlaylistCheck.addEventListener('change', () => {
  els.manualPlaylistRangeWrap.classList.toggle('hidden', !els.forcePlaylistCheck.checked);
  syncFormatUI();
});

els.urlInput.addEventListener('input', () => {
  if (state.inspectedInfo && els.urlInput.value.trim() !== state.inspectedInfo.webpageUrl) {
    renderPreview(null);
    setFeedback('');
  } else {
    syncUrlInputControls();
  }
});

els.urlInput.addEventListener('paste', () => {
  setTimeout(() => {
    const val = els.urlInput.value.trim();
    syncUrlInputControls();
    if (/^https?:\/\//i.test(val)) {
      inspectUrl();
    }
  }, 30);
});

els.clearUrlBtn.addEventListener('click', () => {
  els.urlInput.value = '';
  renderPreview(null);
  setFeedback('');
  syncUrlInputControls();
  els.urlInput.focus();
});

els.pasteBtn.addEventListener('click', async () => {
  try {
    const text = (await navigator.clipboard.readText()).trim();
    if (!text) {
      showToast('Clipboard is empty — copy a YouTube link first.', 'err');
      els.urlInput.focus();
      return;
    }
    els.urlInput.value = text;
    syncUrlInputControls();
    await inspectUrl();
  } catch {
    els.urlInput.focus();
    setFeedback('Clipboard access blocked by browser — press Ctrl+V in the box.');
  }
});

els.inspectBtn.addEventListener('click', inspectUrl);

els.outputDirInput.addEventListener('input', () => {
  renderPresetChips();
  clearTimeout(state.saveDirTimer);
  state.saveDirTimer = setTimeout(async () => {
    const val = els.outputDirInput.value.trim();
    if (val) {
      await persistConfig({ outputDir: val });
      loadLibrary();
      checkDuplicateMedia();
    }
  }, 450);
});

els.presetChips.addEventListener('click', async (e) => {
  const chip = e.target.closest('[data-path]');
  if (!chip) return;
  els.outputDirInput.value = chip.dataset.path;
  renderPresetChips();
  await persistConfig({ outputDir: chip.dataset.path });
  loadLibrary();
  checkDuplicateMedia();
  showToast(`Save folder set to ${chip.textContent}`, 'ok');
});

els.browseFolderBtn.addEventListener('click', async () => {
  els.browseFolderBtn.disabled = true;
  els.browseFolderBtn.textContent = 'Opening...';
  try {
    const data = await apiJson('/api/browse-folder', {
      method: 'POST',
      body: JSON.stringify({ initialDir: els.outputDirInput.value.trim() }),
    });
    if (!data.cancelled && data.path) {
      els.outputDirInput.value = data.path;
      renderPresetChips();
      loadLibrary();
      checkDuplicateMedia();
      showToast('Save folder updated.', 'ok');
    }
  } catch (err) {
    showToast(err.message, 'err');
  } finally {
    els.browseFolderBtn.disabled = false;
    els.browseFolderBtn.textContent = 'Browse...';
  }
});

els.openFolderTopBtn.addEventListener('click', async () => {
  try {
    await apiJson('/api/open-folder', {
      method: 'POST',
      body: JSON.stringify({ folderPath: els.outputDirInput.value.trim() }),
    });
  } catch (err) {
    showToast(err.message, 'err');
  }
});

els.authToggleBtn.addEventListener('click', () => {
  setAuthExpanded(!state.authExpanded);
});

els.openAuthFromPromptBtn.addEventListener('click', () => {
  setAuthExpanded(true, true);
});

els.cookieModeToggle.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-cookie-mode]');
  if (!btn) return;
  state.cookieMode = btn.dataset.cookieMode;
  syncAuthUI();
  persistConfig({ cookieMode: state.cookieMode });
});

async function saveCookiesContent(content) {
  const text = String(content || '');
  if (!text.trim()) {
    showToast('Paste or select non-empty cookies.txt content first.', 'err');
    return;
  }

  els.browseCookiesBtn.disabled = true;
  els.saveCookieTextBtn.disabled = true;
  try {
    const data = await apiJson('/api/cookies/save', {
      method: 'POST',
      body: JSON.stringify({ content: text }),
    });
    state.cookieMode = 'file';
    state.cookieFile = data.path;
    state.cookieStatus = data.cookieStatus || null;
    els.cookieFileInput.value = data.path;
    els.cookiePasteInput.value = '';
    els.restartBanner.classList.add('hidden');
    syncAuthUI();
    showToast(
      data.cookieStatus?.valid && data.cookieStatus?.hasYouTube
        ? 'YouTube cookies saved and ready!'
        : 'Cookies file saved.',
      data.cookieStatus?.valid ? 'ok' : 'info'
    );
  } catch (err) {
    if (err.status === 404) {
      els.restartBanner.classList.remove('hidden');
      const msg = 'Server restart needed — close and re-run Start YT Downloader.bat first.';
      els.cookieFileStatusText.className = 'hint-text error';
      els.cookieFileStatusText.textContent = msg;
      showToast(msg, 'err');
    } else {
      els.cookieFileStatusText.className = 'hint-text error';
      els.cookieFileStatusText.textContent = err.message;
      showToast(err.message, 'err');
    }
  } finally {
    els.browseCookiesBtn.disabled = false;
    els.saveCookieTextBtn.disabled = false;
  }
}

els.cookieFileInput.addEventListener('paste', (e) => {
  const pasted = e.clipboardData?.getData('text') || '';
  if (pasted.includes('# Netscape HTTP Cookie File') || pasted.includes('\t') || pasted.includes('\n')) {
    e.preventDefault();
    saveCookiesContent(pasted);
  }
});

els.cookieFileInput.addEventListener('input', () => {
  state.cookieFile = els.cookieFileInput.value.trim();
  if (!state.cookieFile) {
    state.cookieStatus = null;
    syncAuthUI();
  }
  clearTimeout(state.cookieSaveTimer);
  state.cookieSaveTimer = setTimeout(() => {
    persistConfig({
      cookieMode: state.cookieMode,
      cookieFile: state.cookieFile,
    });
  }, 450);
});

els.browseCookiesBtn.addEventListener('click', () => {
  els.cookieFilePicker.value = '';
  els.cookieFilePicker.click();
});

els.cookieFilePicker.addEventListener('change', async () => {
  const file = els.cookieFilePicker.files?.[0];
  if (!file) return;
  try {
    const content = await file.text();
    await saveCookiesContent(content);
  } catch (err) {
    showToast(err.message || 'Unable to read selected file.', 'err');
  } finally {
    els.cookieFilePicker.value = '';
  }
});

els.saveCookieTextBtn.addEventListener('click', () => {
  saveCookiesContent(els.cookiePasteInput.value);
});

els.cookieBrowserSelect.addEventListener('change', () => {
  state.cookieBrowser = els.cookieBrowserSelect.value;
  syncAuthUI();
  persistConfig({
    cookieMode: state.cookieMode,
    cookieBrowser: state.cookieBrowser,
  });
});

els.cookieProfileInput.addEventListener('input', () => {
  state.cookieBrowserProfile = els.cookieProfileInput.value.trim();
  clearTimeout(state.cookieSaveTimer);
  state.cookieSaveTimer = setTimeout(() => {
    persistConfig({
      cookieMode: state.cookieMode,
      cookieBrowserProfile: state.cookieBrowserProfile,
    });
  }, 450);
});

els.downloadForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const outputDir = els.outputDirInput.value.trim();
  if (!outputDir) {
    showToast('Please choose a Save Folder.', 'err');
    els.outputDirInput.focus();
    return;
  }

  if (state.inputMode === 'batch') {
    const { valid } = extractBatchUrls();
    if (valid.length === 0) {
      setFeedback('Paste at least one valid YouTube URL in Batch Links mode.', true);
      els.batchUrlsInput.focus();
      return;
    }

    els.downloadBtn.disabled = true;
    try {
      await flushPendingConfigSaves();
      const data = await apiJson('/api/download-batch', {
        method: 'POST',
        body: JSON.stringify({
          urls: valid,
          format: state.format,
          mp3Bitrate: state.mp3Bitrate,
          mp4Quality: state.mp4Quality,
          embedMetadata: els.embedMetadataCheck.checked,
          outputDir,
        }),
      });
      for (const job of (data.jobs || []).slice().reverse()) {
        upsertJob(job);
      }
      state.rightTab = 'queue';
      syncRightTabsUI();
      setFeedback(`Queued ${valid.length} download${valid.length === 1 ? '' : 's'}!`);
      showToast(`Queued ${valid.length} ${state.format.toUpperCase()} download${valid.length === 1 ? '' : 's'}`, 'ok');
    } catch (err) {
      setFeedback(err.message, true);
      showToast(err.message, 'err');
    } finally {
      els.downloadBtn.disabled = false;
    }
    return;
  }

  const url = els.urlInput.value.trim();
  if (!url) {
    setFeedback('Please enter a YouTube URL.', true);
    els.urlInput.focus();
    return;
  }

  const playlistMode = state.inspectedInfo
    ? state.playlistMode
    : (els.forcePlaylistCheck.checked ? 'playlist' : 'single');

  if (state.inspectedInfo?.isPlaylist && playlistMode === 'playlist' && state.selectedPlaylistIndices.size === 0 && !els.playlistRange.value.trim()) {
    showToast('Select at least one playlist track or click Select All.', 'err');
    return;
  }

  const playlistRange = state.inspectedInfo
    ? els.playlistRange.value.trim()
    : els.manualPlaylistRange.value.trim();

  els.downloadBtn.disabled = true;
  try {
    await flushPendingConfigSaves();
    const data = await apiJson('/api/download', {
      method: 'POST',
      body: JSON.stringify({
        url,
        title: state.inspectedInfo?.title || url,
        thumbnail: state.inspectedInfo?.thumbnail || '',
        format: state.format,
        mp3Bitrate: state.mp3Bitrate,
        mp4Quality: state.mp4Quality,
        playlistMode,
        playlistRange,
        customFilename: playlistMode === 'single' ? els.customFilenameInput.value.trim() : '',
        embedMetadata: els.embedMetadataCheck.checked,
        outputDir,
      }),
    });
    upsertJob(data.job);
    state.rightTab = 'queue';
    syncRightTabsUI();
    setFeedback('Added to download queue!');
    showToast(`Queued ${state.format.toUpperCase()} download`, 'ok');
  } catch (err) {
    setFeedback(err.message, true);
    showToast(err.message, 'err');
  } finally {
    els.downloadBtn.disabled = false;
  }
});

// Right Panel Tabs & Library
els.rightTabToggle.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-right-tab]');
  if (!btn) return;
  state.rightTab = btn.dataset.rightTab;
  syncRightTabsUI();
  if (state.rightTab === 'library') {
    loadLibrary();
  }
});

els.refreshLibraryBtn.addEventListener('click', () => {
  loadLibrary();
  showToast('Library refreshed.');
});

els.librarySearchInput.addEventListener('input', () => {
  state.librarySearch = els.librarySearchInput.value;
  renderLibrary();
});

els.libraryFilterToggle.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-lib-filter]');
  if (!btn) return;
  state.libraryFormatFilter = btn.dataset.libFilter;
  for (const pill of els.libraryFilterToggle.querySelectorAll('[data-lib-filter]')) {
    pill.classList.toggle('active', pill.dataset.libFilter === state.libraryFormatFilter);
  }
  renderLibrary();
});

els.clearFinishedBtn.addEventListener('click', async () => {
  try {
    const data = await apiJson('/api/jobs/clear', { method: 'POST' });
    state.jobs = data.jobs || [];
    renderJobs();
    if (data.cleared > 0) {
      showToast(`Cleared ${data.cleared} finished item${data.cleared > 1 ? 's' : ''}.`);
    }
  } catch (err) {
    showToast(err.message, 'err');
  }
});

async function handleMediaAndRevealClicks(e) {
  try {
    const cancelBtn = e.target.closest('[data-cancel]');
    if (cancelBtn) {
      cancelBtn.disabled = true;
      await apiJson(`/api/cancel/${cancelBtn.dataset.cancel}`, { method: 'POST' });
      showToast('Download cancelled.');
      return;
    }

    const fixAuthBtn = e.target.closest('[data-fix-auth]');
    if (fixAuthBtn) {
      setAuthExpanded(true, true);
      return;
    }

    const retryBtn = e.target.closest('[data-retry]');
    if (retryBtn) {
      await flushPendingConfigSaves();
      const data = await apiJson(`/api/jobs/${retryBtn.dataset.retry}/retry`, { method: 'POST' });
      upsertJob(data.job);
      showToast('Re-queued download.', 'ok');
      return;
    }

    const removeBtn = e.target.closest('[data-remove]');
    if (removeBtn) {
      await apiJson(`/api/jobs/${removeBtn.dataset.remove}`, { method: 'DELETE' });
      return;
    }

    const revealBtn = e.target.closest('[data-reveal]');
    if (revealBtn) {
      await apiJson('/api/open-folder', {
        method: 'POST',
        body: JSON.stringify({ filePath: revealBtn.dataset.reveal }),
      });
      return;
    }

    const playBtn = e.target.closest('[data-play]');
    if (playBtn) {
      playMedia(
        playBtn.dataset.play,
        playBtn.dataset.format,
        playBtn.dataset.name,
        playBtn.dataset.source || 'queue',
        playBtn.dataset.sub || ''
      );
    }
  } catch (err) {
    showToast(err.message, 'err');
  }
}

els.jobsList.addEventListener('click', handleMediaAndRevealClicks);
els.libraryList.addEventListener('click', handleMediaAndRevealClicks);

// Mini-Player Controls
els.miniPlayPauseBtn.addEventListener('click', () => {
  if (!els.miniAudioEl.src) return;
  if (els.miniAudioEl.paused) {
    els.miniAudioEl.play().catch(() => {});
  } else {
    els.miniAudioEl.pause();
  }
  syncMiniPlayerControls();
});

els.miniPrevBtn.addEventListener('click', () => {
  if (state.miniIndex > 0) loadMiniTrackAt(state.miniIndex - 1);
});

els.miniNextBtn.addEventListener('click', () => {
  if (state.miniIndex < state.miniQueue.length - 1) loadMiniTrackAt(state.miniIndex + 1);
});

els.miniCloseBtn.addEventListener('click', closeMiniPlayer);

els.miniSeekInput.addEventListener('input', () => {
  state.isSeekingMini = true;
  if (els.miniAudioEl.duration) {
    const targetSec = (Number(els.miniSeekInput.value) / 1000) * els.miniAudioEl.duration;
    els.miniCurrentTime.textContent = formatDuration(targetSec);
  }
});

els.miniSeekInput.addEventListener('change', () => {
  if (els.miniAudioEl.duration) {
    els.miniAudioEl.currentTime = (Number(els.miniSeekInput.value) / 1000) * els.miniAudioEl.duration;
  }
  state.isSeekingMini = false;
});

els.miniVolumeInput.addEventListener('input', () => {
  const val = Number(els.miniVolumeInput.value);
  els.miniAudioEl.volume = val;
  els.miniAudioEl.muted = val === 0;
  if (val > 0) state.lastVolume = val;
  syncMiniPlayerControls();
});

els.miniMuteBtn.addEventListener('click', () => {
  if (els.miniAudioEl.muted || els.miniAudioEl.volume === 0) {
    els.miniAudioEl.muted = false;
    els.miniAudioEl.volume = state.lastVolume || 1;
    els.miniVolumeInput.value = String(els.miniAudioEl.volume);
  } else {
    state.lastVolume = els.miniAudioEl.volume || 1;
    els.miniAudioEl.muted = true;
    els.miniVolumeInput.value = '0';
  }
  syncMiniPlayerControls();
});

els.miniAudioEl.addEventListener('loadedmetadata', () => {
  els.miniDuration.textContent = formatDuration(els.miniAudioEl.duration);
});

els.miniAudioEl.addEventListener('timeupdate', () => {
  if (state.isSeekingMini || !els.miniAudioEl.duration) return;
  els.miniCurrentTime.textContent = formatDuration(els.miniAudioEl.currentTime);
  els.miniSeekInput.value = String(Math.round((els.miniAudioEl.currentTime / els.miniAudioEl.duration) * 1000));
});

els.miniAudioEl.addEventListener('play', syncMiniPlayerControls);
els.miniAudioEl.addEventListener('pause', syncMiniPlayerControls);
els.miniAudioEl.addEventListener('ended', () => {
  if (state.miniIndex < state.miniQueue.length - 1) {
    loadMiniTrackAt(state.miniIndex + 1);
  } else {
    syncMiniPlayerControls();
  }
});

// Drag-and-drop (cookies.txt onto Step 4, or YouTube URLs onto Composer)
els.authSection.addEventListener('dragover', (e) => {
  e.preventDefault();
  e.stopPropagation();
  els.authSection.classList.add('drop-active');
});

els.authSection.addEventListener('dragleave', () => {
  els.authSection.classList.remove('drop-active');
});

els.authSection.addEventListener('drop', async (e) => {
  e.preventDefault();
  e.stopPropagation();
  els.authSection.classList.remove('drop-active');
  const file = e.dataTransfer?.files?.[0];
  if (!file) return;
  setAuthExpanded(true);
  try {
    const content = await file.text();
    await saveCookiesContent(content);
  } catch (err) {
    showToast(err.message || 'Could not read dropped file.', 'err');
  }
});

els.composerPanel.addEventListener('dragover', (e) => {
  if (e.target.closest('#authSection')) return;
  e.preventDefault();
  els.composerPanel.classList.add('drop-active');
});

els.composerPanel.addEventListener('dragleave', (e) => {
  if (!els.composerPanel.contains(e.relatedTarget)) {
    els.composerPanel.classList.remove('drop-active');
  }
});

els.composerPanel.addEventListener('drop', async (e) => {
  if (e.target.closest('#authSection')) return;
  e.preventDefault();
  els.composerPanel.classList.remove('drop-active');

  const file = e.dataTransfer?.files?.[0];
  if (file && /\.txt$/i.test(file.name)) {
    setAuthExpanded(true, true);
    const content = await file.text();
    await saveCookiesContent(content);
    return;
  }

  const droppedUrl = (e.dataTransfer?.getData('text/uri-list') || e.dataTransfer?.getData('text/plain') || '').trim();
  if (/^https?:\/\//i.test(droppedUrl)) {
    if (state.inputMode === 'batch') {
      const cur = els.batchUrlsInput.value.trim();
      els.batchUrlsInput.value = cur ? `${cur}\n${droppedUrl}` : droppedUrl;
      syncBatchCountUI();
    } else {
      els.urlInput.value = droppedUrl;
      syncUrlInputControls();
      await inspectUrl();
    }
  }
});

// Page & Legal/Developer Navigation
document.addEventListener('click', (e) => {
  const navBtn = e.target.closest('[data-nav-view]');
  if (navBtn) {
    e.preventDefault();
    navigateToPage(navBtn.dataset.navView);
    return;
  }

  const docTab = e.target.closest('[data-doc-tab]');
  if (docTab) {
    navigateToPage(docTab.dataset.docTab);
  }
});

window.addEventListener('hashchange', () => {
  const hashPage = (window.location.hash || '').replace(/^#/, '');
  navigateToPage(hashPage || 'downloader', false);
});

// Keyboard Shortcuts & Global Paste
els.closePlayerBtn.addEventListener('click', closePlayerModal);
els.playerBackdrop.addEventListener('click', closePlayerModal);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !els.playerModal.classList.contains('hidden')) {
    closePlayerModal();
    return;
  }

  if (e.key === ' ' && state.activePage === 'downloader' && !els.miniPlayer.classList.contains('hidden') && els.playerModal.classList.contains('hidden')) {
    const tag = document.activeElement?.tagName;
    if (!['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(tag)) {
      e.preventDefault();
      els.miniPlayPauseBtn.click();
    }
  }
});

document.addEventListener('paste', (e) => {
  if (state.activePage !== 'downloader') return;
  const tag = document.activeElement?.tagName;
  if (['INPUT', 'TEXTAREA'].includes(tag) || !els.playerModal.classList.contains('hidden')) {
    return;
  }
  const text = (e.clipboardData?.getData('text') || '').trim();
  if (!/^https?:\/\//i.test(text)) return;
  e.preventDefault();
  if (state.inputMode === 'batch') {
    const cur = els.batchUrlsInput.value.trim();
    els.batchUrlsInput.value = cur ? `${cur}\n${text}` : text;
    syncBatchCountUI();
  } else {
    els.urlInput.value = text;
    syncUrlInputControls();
    inspectUrl();
  }
});

init();
