const { execFile, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { VALID_COOKIE_BROWSERS, loadConfig } = require('./config');

/**
 * Find an executable on PATH or in WinGet's standard package directory.
 * Returns { path, found } where found is true only when located on disk.
 */
function findExecutable(exeName, wingetSubdirPattern, preferredDirs = []) {
  for (const dir of preferredDirs.filter(Boolean)) {
    const candidate = path.join(dir, exeName);
    if (fs.existsSync(candidate)) {
      return { path: candidate, found: true };
    }
  }

  const pathDirs = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
  for (const dir of pathDirs) {
    const candidate = path.join(dir, exeName);
    if (fs.existsSync(candidate)) {
      return { path: candidate, found: true };
    }
  }

  const localAppData = process.env.LOCALAPPDATA;
  if (localAppData && wingetSubdirPattern) {
    const packagesRoot = path.join(localAppData, 'Microsoft', 'WinGet', 'Packages');
    if (fs.existsSync(packagesRoot)) {
      const matches = [];
      const stack = [{ dir: packagesRoot, depth: 0 }];
      while (stack.length > 0) {
        const { dir, depth } = stack.pop();
        let entries;
        try {
          entries = fs.readdirSync(dir, { withFileTypes: true });
        } catch {
          continue;
        }
        for (const entry of entries) {
          const full = path.join(dir, entry.name);
          if (entry.isFile() && entry.name.toLowerCase() === exeName.toLowerCase()) {
            matches.push(full);
          } else if (entry.isDirectory() && depth < 4) {
            if (depth === 0 && !entry.name.toLowerCase().includes(wingetSubdirPattern)) {
              continue;
            }
            stack.push({ dir: full, depth: depth + 1 });
          }
        }
      }
      if (matches.length > 0) {
        matches.sort();
        return { path: matches[0], found: true };
      }
    }
  }

  return { path: exeName, found: false };
}

function resolveTools() {
  const ytdlpRes = findExecutable('yt-dlp.exe', 'yt-dlp');
  const ffmpegRes = findExecutable('ffmpeg.exe', 'ffmpeg');
  const ffprobeRes = findExecutable(
    'ffprobe.exe',
    'ffmpeg',
    ffmpegRes.found ? [path.dirname(ffmpegRes.path)] : []
  );

  return {
    ytdlp: ytdlpRes.path,
    ytdlpFound: ytdlpRes.found,
    ffmpeg: ffmpegRes.path,
    ffmpegFound: ffmpegRes.found,
    ffprobe: ffprobeRes.path,
    ffprobeFound: ffprobeRes.found,
    ffmpegDir: ffmpegRes.found ? path.dirname(ffmpegRes.path) : '',
  };
}

function execFileAsync(cmd, args, options = {}) {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, { windowsHide: true, maxBuffer: 25 * 1024 * 1024, ...options }, (err, stdout, stderr) => {
      if (err) {
        const error = new Error((stderr || err.message || 'Command failed').trim());
        error.stderr = stderr;
        error.stdout = stdout;
        error.killed = Boolean(err.killed);
        error.code = err.code || null;
        return reject(error);
      }
      resolve({ stdout, stderr });
    });
  });
}

/**
 * Create a line-buffered stream handler so split chunks never corrupt lines.
 */
function createLineReader(onLine) {
  let buffer = '';
  return {
    push(chunk) {
      buffer += chunk;
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || '';
      for (const line of lines) {
        onLine(line);
      }
    },
    flush() {
      if (buffer.trim()) {
        onLine(buffer);
      }
      buffer = '';
    },
  };
}

/**
 * Validate Netscape-format cookies text without exposing cookie values.
 */
function inspectCookiesText(content) {
  const trimmedContent = String(content || '').trim();
  if (!trimmedContent) {
    return {
      status: 'invalid',
      valid: false,
      hasYouTube: false,
      message: 'The cookies content is empty.',
    };
  }

  if (trimmedContent.startsWith('{') || trimmedContent.startsWith('[')) {
    return {
      status: 'invalid_json',
      valid: false,
      hasYouTube: false,
      message: 'This file is in JSON format. Please export a plain-text cookies.txt file instead.',
    };
  }

  let cookieRowCount = 0;
  let hasYouTube = false;
  for (const rawLine of trimmedContent.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('#') && !line.startsWith('#HttpOnly_')) continue;
    const parts = rawLine.split('\t');
    if (parts.length >= 7) {
      cookieRowCount += 1;
      const domain = parts[0].replace(/^#HttpOnly_/i, '').toLowerCase();
      if (domain.includes('youtube.com') || domain.includes('google.com') || domain.includes('youtu.be')) {
        hasYouTube = true;
      }
    }
  }

  if (cookieRowCount === 0) {
    return {
      status: 'invalid_format',
      valid: false,
      hasYouTube: false,
      message: 'No valid sign-in entries found in that file. Please export a standard cookies.txt file.',
    };
  }

  if (!hasYouTube) {
    return {
      status: 'no_youtube',
      valid: true,
      hasYouTube: false,
      message: 'File loaded, but no YouTube sign-in info was found. Export it while signed in on youtube.com.',
    };
  }

  return {
    status: 'ready',
    valid: true,
    hasYouTube: true,
    message: 'Sign-in file ready.',
  };
}

/**
 * Inspect a local Netscape cookies.txt file without exposing any cookie values.
 */
function inspectCookiesFile(filePath) {
  const trimmed = String(filePath || '').trim();
  if (!trimmed) {
    return {
      status: 'empty',
      valid: false,
      hasYouTube: false,
      message: 'No cookies.txt file selected.',
    };
  }

  const resolved = path.resolve(trimmed);
  if (!fs.existsSync(resolved)) {
    return {
      status: 'missing',
      valid: false,
      hasYouTube: false,
      message: `Cookies file not found: ${resolved}`,
    };
  }

  let stat;
  try {
    stat = fs.statSync(resolved);
  } catch {
    return {
      status: 'missing',
      valid: false,
      hasYouTube: false,
      message: `Cannot read cookies file: ${resolved}`,
    };
  }

  if (!stat.isFile()) {
    return {
      status: 'invalid',
      valid: false,
      hasYouTube: false,
      message: 'Selected cookies path is a folder, not a file.',
    };
  }

  if (stat.size === 0) {
    return {
      status: 'invalid',
      valid: false,
      hasYouTube: false,
      message: 'The selected cookies.txt file is empty.',
    };
  }

  let content;
  try {
    const fd = fs.openSync(resolved, 'r');
    const maxBytes = Math.min(stat.size, 2 * 1024 * 1024);
    const buffer = Buffer.alloc(maxBytes);
    fs.readSync(fd, buffer, 0, maxBytes, 0);
    fs.closeSync(fd);
    content = buffer.toString('utf8');
  } catch {
    return {
      status: 'unreadable',
      valid: false,
      hasYouTube: false,
      message: `Permission denied reading cookies file: ${resolved}`,
    };
  }

  return inspectCookiesText(content);
}

/**
 * Build yt-dlp cookie flags from config, throwing a clear validation error if misconfigured.
 */
function getCookieArgs(cookieConfig) {
  const cfg = cookieConfig || loadConfig();
  const mode = cfg.cookieMode || 'none';

  if (mode === 'none') {
    return [];
  }

  if (mode === 'file') {
    const inspection = inspectCookiesFile(cfg.cookieFile);
    if (!inspection.valid) {
      const err = new Error(inspection.message);
      err.code = 'COOKIES_INVALID_CONFIG';
      throw err;
    }
    return ['--cookies', path.resolve(cfg.cookieFile.trim())];
  }

  if (mode === 'browser') {
    const browser = String(cfg.cookieBrowser || '').trim().toLowerCase();
    if (!VALID_COOKIE_BROWSERS.has(browser)) {
      const err = new Error('Browser cookies mode is enabled, but no supported browser is selected.');
      err.code = 'COOKIES_INVALID_CONFIG';
      throw err;
    }
    const profile = String(cfg.cookieBrowserProfile || '').replace(/[\r\n]/g, '').trim();
    const spec = profile ? `${browser}:${profile}` : browser;
    return ['--cookies-from-browser', spec];
  }

  return [];
}

/**
 * Validate user-entered playlist item range syntax (e.g. "1-5,7").
 */
function validatePlaylistRange(range) {
  const trimmed = String(range || '').trim();
  if (!trimmed) return '';
  if (!/^[\d,\-:\s]+$/.test(trimmed)) {
    const err = new Error('Invalid playlist items format. Use numbers, commas, and dashes like "1-5" or "1,3,7".');
    err.code = 'INVALID_PLAYLIST_RANGE';
    throw err;
  }
  return trimmed.replace(/\s+/g, '');
}

/**
 * Normalize raw yt-dlp/FFmpeg errors into actionable error objects.
 */
function normalizeYtdlpError(rawError, cookieConfig, meta = {}) {
  const rawText = String(rawError || '').trim();
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const errorLine = lines.find((l) => /^ERROR:/i.test(l)) || lines[lines.length - 1] || rawText || 'yt-dlp failed';
  const cleanRaw = errorLine.replace(/^ERROR:\s*/i, '');
  const cfg = cookieConfig || loadConfig();
  const hasCookies = cfg.cookieMode === 'file' || cfg.cookieMode === 'browser';

  let message = cleanRaw;
  let code = null;

  if (meta.killed || meta.code === 'ETIMEDOUT') {
    code = 'TIMEOUT_ERROR';
    message = 'Timed out connecting to YouTube. Check your internet connection or try a smaller playlist.';
  } else if (meta.code === 'ENOENT') {
    code = 'TOOL_MISSING';
    message = 'A required media helper was not found on this PC. Please check your installation and restart the app.';
  } else if (/sign in to confirm you.?re not a bot/i.test(rawText) || /use --cookies-from-browser or --cookies/i.test(rawText)) {
    code = 'YT_AUTH_REQUIRED';
    message = hasCookies
      ? "YouTube asked you to sign in again. Your sign-in session may have expired — refresh your sign-in file or browser session."
      : "YouTube asked to verify you're signed in. Open Account Sign-In below to connect a sign-in file or browser, then try again.";
  } else if (/sign in to confirm your age|age-restricted/i.test(rawText)) {
    code = 'YT_AUTH_REQUIRED';
    message = hasCookies
      ? 'This video is age-restricted and your current sign-in session could not open it. Try refreshing your sign-in file.'
      : 'This video is age-restricted on YouTube. Enable Account Sign-In below to download it.';
  } else if (/members-only|join this channel/i.test(rawText)) {
    code = 'YT_AUTH_REQUIRED';
    message = 'This video is for channel members only. Sign in with a member account in Account Sign-In below.';
  } else if (/private video/i.test(rawText)) {
    code = 'YT_PRIVATE_VIDEO';
    message = hasCookies
      ? 'This video is private and your signed-in account does not have access to it.'
      : 'This video is private. If your account has access, connect your sign-in in Account Sign-In below.';
  } else if (/failed to decrypt with dpapi/i.test(rawText) || /app-bound/i.test(rawText) || /could not decrypt/i.test(rawText)) {
    code = 'COOKIES_DPAPI_ERROR';
    message = 'Windows prevents reading sign-in info directly from Chrome, Edge, or Brave. Use a Sign-In File (.txt) or Firefox instead.';
  } else if (/could not copy .* cookie database/i.test(rawText) || /database is locked/i.test(rawText) || /permission denied.*cookie/i.test(rawText)) {
    code = 'COOKIES_LOCKED_ERROR';
    message = 'Your browser is currently locking its sign-in data while open. Close the browser and retry, or use Sign-In File mode (or Firefox).';
  } else if (/could not find .* cookies database/i.test(rawText)) {
    code = 'COOKIES_BROWSER_NOT_FOUND';
    message = 'Could not find saved sign-in data for that browser. Make sure it is installed and signed in to YouTube, or use Sign-In File mode.';
  } else if (/video unavailable|this video is not available|has been removed|account associated with this video has been terminated/i.test(rawText)) {
    code = 'YT_UNAVAILABLE';
    message = 'This video is unavailable or has been removed from YouTube.';
  } else if (/blocked it in your country|not made this video available in your country|copyright/i.test(rawText)) {
    code = 'YT_GEO_OR_COPYRIGHT';
    message = 'This video is not available in your region due to location or copyright restrictions.';
  } else if (/this live event will begin in|premieres in|recording of this live event is not available|is_live/i.test(rawText)) {
    code = 'YT_LIVE_UNAVAILABLE';
    message = 'This livestream or premiere is not ready to download yet.';
  } else if (/http error 429|too many requests/i.test(rawText)) {
    code = 'YT_RATE_LIMITED';
    message = 'YouTube temporarily paused downloads from this connection. Please wait a few minutes and try again.';
  } else if (/http error 403|forbidden/i.test(rawText)) {
    code = 'YT_FORBIDDEN';
    message = 'YouTube declined the download request. Try refreshing your sign-in file or retrying in a moment.';
  } else if (/requested format is not available/i.test(rawText)) {
    code = 'FORMAT_UNAVAILABLE';
    message = 'The selected quality option is not available for this video. Try "Best Available".';
  } else if (/no space left on device|enospc/i.test(rawText)) {
    code = 'DISK_FULL';
    message = 'Not enough free storage space in your Save Folder to finish this file.';
  } else if (/permission denied|eacces|ebusy|eperm/i.test(rawText)) {
    code = 'FILE_PERMISSION_ERROR';
    message = 'Could not save the file because it is open in another app or the folder is protected.';
  } else if (/unable to download|getaddrinfo failed|name or service not known|timed out|connection reset|ssl|tlsv1|network is unreachable/i.test(rawText)) {
    code = 'NETWORK_ERROR';
    message = 'Could not reach YouTube. Check your internet connection and try again.';
  }

  const normalized = new Error(message);
  normalized.code = code;
  normalized.rawMessage = cleanRaw;
  return normalized;
}

/**
 * Inspect a YouTube/media URL without downloading it.
 * Returns normalized metadata for either a single video or a playlist.
 */
async function fetchMediaInfo(url, playlistMode = 'auto', cookieConfig = null) {
  const tools = resolveTools();
  if (!tools.ytdlpFound) {
    throw normalizeYtdlpError('yt-dlp.exe not found', cookieConfig, { code: 'ENOENT' });
  }

  const activeConfig = cookieConfig || loadConfig();
  const cookieArgs = getCookieArgs(activeConfig);
  const args = [
    '--js-runtimes', `node:${process.execPath}`,
    ...cookieArgs,
    '--dump-single-json',
    '--flat-playlist',
    '--no-warnings',
    '--playlist-end',
    '100',
  ];

  if (playlistMode === 'single') {
    args.push('--no-playlist');
  } else if (playlistMode === 'playlist') {
    args.push('--yes-playlist');
  }

  args.push(url);

  let stdout;
  try {
    ({ stdout } = await execFileAsync(tools.ytdlp, args, {
      timeout: 90000,
      env: { ...process.env, PYTHONUNBUFFERED: '1' },
    }));
  } catch (err) {
    throw normalizeYtdlpError(err.stderr || err.message, activeConfig, {
      killed: err.killed,
      code: err.code,
    });
  }

  let data;
  try {
    data = JSON.parse(stdout);
  } catch {
    throw new Error('yt-dlp returned invalid or empty metadata for this link.');
  }

  const isPlaylist = data._type === 'playlist' || Array.isArray(data.entries);
  if (isPlaylist) {
    const entries = (data.entries || [])
      .filter(Boolean)
      .map((entry, idx) => ({
        index: entry.playlist_index || idx + 1,
        id: entry.id || '',
        title: entry.title || `Track ${idx + 1}`,
        duration: entry.duration || null,
        uploader: entry.uploader || entry.channel || data.uploader || '',
        url: entry.url || entry.webpage_url || '',
      }));

    return {
      isPlaylist: true,
      id: data.id || '',
      title: data.title || 'YouTube Playlist',
      uploader: data.uploader || data.channel || '',
      thumbnail: data.thumbnails && data.thumbnails.length > 0
        ? data.thumbnails[data.thumbnails.length - 1].url
        : '',
      entryCount: data.playlist_count || entries.length,
      entries,
      webpageUrl: data.webpage_url || url,
    };
  }

  return {
    isPlaylist: false,
    id: data.id || '',
    title: data.title || 'YouTube Video',
    uploader: data.uploader || data.channel || '',
    duration: data.duration || null,
    thumbnail: data.thumbnail || '',
    entryCount: 1,
    entries: [],
    webpageUrl: data.webpage_url || url,
  };
}

/**
 * Sanitize a user-provided filename stem for Windows compatibility.
 */
function sanitizeFilename(name) {
  const cleaned = String(name || '')
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/g, '');
  return cleaned.slice(0, 140).trim();
}

/**
 * Build yt-dlp arguments that force true MP3 or true MP4 output.
 */
function buildDownloadArgs(options, tools) {
  const {
    url,
    format,
    mp3Bitrate = '320',
    mp4Quality = '1080',
    outputDir,
    playlistMode = 'single',
    playlistRange = '',
    customFilename = '',
    embedMetadata = true,
    cookieConfig = null,
  } = options;

  const cookieArgs = getCookieArgs(cookieConfig);
  const isPlaylist = playlistMode === 'playlist';
  const cleanRange = isPlaylist ? validatePlaylistRange(playlistRange) : '';
  const safeCustomName = !isPlaylist ? sanitizeFilename(customFilename) : '';

  const outputTemplate = isPlaylist
    ? path.join(outputDir, '%(playlist_title,title)s', '%(playlist_autonumber)02d - %(title)s.%(ext)s')
    : safeCustomName
      ? path.join(outputDir, `${safeCustomName}.%(ext)s`)
      : path.join(outputDir, '%(title)s.%(ext)s');

  const args = [
    ...(tools.ffmpegDir ? ['--ffmpeg-location', tools.ffmpegDir] : []),
    '--js-runtimes', `node:${process.execPath}`,
    ...cookieArgs,
    '--newline',
    '--progress',
    '--no-simulate',
    '--force-overwrites',
    '--no-warnings',
    '--windows-filenames',
    '--trim-filenames', '160',
    '--no-mtime',
    '--progress-template',
    'download:PROGRESS|%(progress._percent_str)s|%(progress._speed_str)s|%(progress._eta_str)s|%(info.title)s|%(info.playlist_autonumber)s|%(info.n_entries)s|%(info.vcodec)s|%(info.acodec)s',
    '--progress-template',
    'postprocess:STAGE|%(progress.status)s|%(progress.postprocessor)s',
    '--print',
    'after_move:FINAL_FILE|%(filepath)s',
    '-o',
    outputTemplate,
  ];

  if (isPlaylist) {
    args.push('--yes-playlist', '--ignore-errors');
    if (cleanRange) {
      args.push('--playlist-items', cleanRange);
    }
  } else {
    args.push('--no-playlist');
  }

  if (format === 'mp3') {
    const bitrate = ['128', '192', '256', '320'].includes(String(mp3Bitrate))
      ? String(mp3Bitrate)
      : '320';
    args.push(
      '-f', 'bestaudio/best',
      '-x',
      '--audio-format', 'mp3',
      '--audio-quality', `${bitrate}K`,
      '--postprocessor-args', 'ExtractAudio+ffmpeg:-ar 44100 -ac 2 -id3v2_version 3 -write_id3v1 1'
    );
  } else {
    const validHeights = new Set(['2160', '1440', '1080', '720', '480', '360']);
    const heightFilter = validHeights.has(String(mp4Quality))
      ? `[height<=${mp4Quality}]`
      : '';
    const formatSelector =
      `bestvideo${heightFilter}[vcodec^=avc1]+bestaudio[acodec^=mp4a]/` +
      `best${heightFilter}[vcodec^=avc1][acodec^=mp4a]/` +
      `bestvideo${heightFilter}+bestaudio/best${heightFilter}/best`;

    args.push(
      '-f', formatSelector,
      '--merge-output-format', 'mp4',
      '--remux-video', 'mp4'
    );
  }

  if (embedMetadata) {
    args.push(
      '--add-metadata',
      '--parse-metadata', ':(?s)(?P<meta_description>)',
      '--parse-metadata', ':(?s)(?P<meta_synopsis>)',
      '--embed-thumbnail',
      '--convert-thumbnails', 'jpg'
    );
  }

  args.push(url);
  return args;
}

/**
 * Probe a media file with ffprobe and return format + stream codecs.
 */
async function probeMediaFile(filePath, tools) {
  const { stdout } = await execFileAsync(tools.ffprobe, [
    '-v', 'quiet',
    '-print_format', 'json',
    '-show_format',
    '-show_streams',
    filePath,
  ], { timeout: 30000 });
  return JSON.parse(stdout);
}

/**
 * Run FFmpeg via spawn with live progress parsing and cancellation handle.
 */
function runFfmpegWithProgress(ffmpegPath, ffArgs, totalDurationSec, onProgress, onChild) {
  return new Promise((resolve, reject) => {
    const args = ['-progress', 'pipe:1', '-nostats', '-v', 'error', ...ffArgs];
    const child = spawn(ffmpegPath, args, {
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    onChild?.(child);

    const stderrLines = [];
    const outReader = createLineReader((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('out_time_us=') && totalDurationSec > 0) {
        const us = Number(trimmed.slice('out_time_us='.length));
        if (Number.isFinite(us) && us >= 0) {
          const pct = Math.min(99, Math.max(0, Math.round((us / 1e6 / totalDurationSec) * 100)));
          onProgress?.(pct);
        }
      }
    });
    const errReader = createLineReader((line) => {
      const trimmed = line.trim();
      if (trimmed) {
        stderrLines.push(trimmed);
        if (stderrLines.length > 20) stderrLines.shift();
      }
    });

    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk) => outReader.push(chunk));
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (chunk) => errReader.push(chunk));

    child.on('error', (err) => reject(normalizeYtdlpError(err.message, null, { code: err.code })));
    child.on('close', (code) => {
      outReader.flush();
      errReader.flush();
      if (code === 0) {
        onProgress?.(100);
        resolve();
      } else {
        const msg = stderrLines.join('\n').trim() || `FFmpeg exited with code ${code}`;
        reject(normalizeYtdlpError(msg, null));
      }
    });
  });
}

function replaceFileSafely(sourcePath, tempPath, targetPath) {
  if (fs.existsSync(sourcePath) && path.resolve(sourcePath) !== path.resolve(targetPath)) {
    fs.unlinkSync(sourcePath);
  }
  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
  }
  fs.renameSync(tempPath, targetPath);
}

/**
 * Guarantee the output file is an authentic MP3 or H.264+AAC MP4.
 * If YouTube only supplied VP9/AV1/Opus/WebM, transcode only the non-conforming streams.
 */
async function verifyAndNormalizeFile(filePath, options, callbacks = {}) {
  const onStatus = typeof callbacks === 'function' ? callbacks : callbacks.onStatus;
  const onProgress = typeof callbacks === 'function' ? null : callbacks.onProgress;
  const onChild = typeof callbacks === 'function' ? null : callbacks.onChild;

  const tools = resolveTools();
  if (!tools.ffmpegFound || !tools.ffprobeFound) {
    throw normalizeYtdlpError('FFmpeg or FFprobe not found', null, { code: 'ENOENT' });
  }
  if (!fs.existsSync(filePath)) {
    throw new Error(`Expected output file not found: ${filePath}`);
  }

  const probe = await probeMediaFile(filePath, tools);
  const streams = probe.streams || [];
  const totalDurationSec = probe.format && probe.format.duration ? Number(probe.format.duration) : 0;
  const ext = path.extname(filePath).toLowerCase();

  if (options.format === 'mp3') {
    const audioStream = streams.find((s) => s.codec_type === 'audio');
    const picStream = streams.find((s) => s.codec_type === 'video' && s.disposition?.attached_pic === 1);
    const isActualMp3 = ext === '.mp3' && audioStream && audioStream.codec_name === 'mp3';
    const isUniversalSampleRate = audioStream && String(audioStream.sample_rate) === '44100';

    if (!isActualMp3 || !isUniversalSampleRate) {
      onStatus?.('Preparing MP3 audio...');
      const bitrate = `${options.mp3Bitrate || '320'}k`;
      const targetPath = filePath.replace(/\.[^.]+$/, '') + '.mp3';
      const tempPath = targetPath + '.tmp.mp3';

      const ffArgs = ['-y', '-i', filePath];
      if (audioStream) {
        ffArgs.push('-map', `0:${audioStream.index}`);
      } else {
        ffArgs.push('-map', '0:a:0');
      }
      ffArgs.push('-c:a', 'libmp3lame', '-ar', '44100', '-ac', '2', '-b:a', bitrate);

      if (picStream) {
        ffArgs.push(
          '-map', `0:${picStream.index}`,
          '-c:v', 'copy',
          '-disposition:v:0', 'attached_pic',
          '-metadata:s:v', 'title=Album cover',
          '-metadata:s:v', 'comment=Cover (front)'
        );
      } else {
        ffArgs.push('-vn');
      }

      ffArgs.push('-id3v2_version', '3', '-write_id3v1', '1', tempPath);

      try {
        await runFfmpegWithProgress(tools.ffmpeg, ffArgs, totalDurationSec, onProgress, onChild);
        replaceFileSafely(filePath, tempPath, targetPath);
        filePath = targetPath;
      } catch (err) {
        if (fs.existsSync(tempPath)) {
          try { fs.unlinkSync(tempPath); } catch {}
        }
        throw err;
      }
    }

    const finalProbe = await probeMediaFile(filePath, tools);
    const stat = fs.statSync(filePath);
    const audio = (finalProbe.streams || []).find((s) => s.codec_type === 'audio');
    const kbps = audio && audio.bit_rate ? Math.round(Number(audio.bit_rate) / 1000) : Number(options.mp3Bitrate || 320);

    return {
      filePath,
      filename: path.basename(filePath),
      sizeBytes: stat.size,
      duration: finalProbe.format && finalProbe.format.duration ? Number(finalProbe.format.duration) : null,
      codecLabel: `MP3 · ${kbps} kbps`,
    };
  }

  // MP4 mode: require .mp4 container + H.264 video + AAC audio (when audio exists)
  const videoStream = streams.find((s) => s.codec_type === 'video' && s.disposition?.attached_pic !== 1);
  const audioStream = streams.find((s) => s.codec_type === 'audio');
  const picStream = streams.find((s) => s.codec_type === 'video' && s.disposition?.attached_pic === 1);

  const vOk = !videoStream || videoStream.codec_name === 'h264';
  const aOk = !audioStream || audioStream.codec_name === 'aac';
  const extOk = ext === '.mp4';

  if (!extOk || !vOk || !aOk) {
    onStatus?.('Preparing MP4 video...');
    const targetPath = filePath.replace(/\.[^.]+$/, '') + '.mp4';
    const tempPath = targetPath + '.tmp.mp4';

    const ffArgs = ['-y', '-i', filePath];
    let outVideoIdx = 0;
    if (videoStream) {
      ffArgs.push('-map', `0:${videoStream.index}`);
      if (vOk) {
        ffArgs.push(`-c:v:${outVideoIdx}`, 'copy');
      } else {
        ffArgs.push(`-c:v:${outVideoIdx}`, 'libx264', '-preset', 'fast', '-crf', '20', '-pix_fmt', 'yuv420p');
      }
      outVideoIdx += 1;
    }
    if (audioStream) {
      ffArgs.push('-map', `0:${audioStream.index}`);
      if (aOk) {
        ffArgs.push('-c:a', 'copy');
      } else {
        ffArgs.push('-c:a', 'aac', '-b:a', '192k');
      }
    }
    if (picStream) {
      ffArgs.push(
        '-map', `0:${picStream.index}`,
        `-c:v:${outVideoIdx}`, 'copy',
        `-disposition:v:${outVideoIdx}`, 'attached_pic'
      );
    }
    ffArgs.push('-movflags', '+faststart', tempPath);

    try {
      await runFfmpegWithProgress(tools.ffmpeg, ffArgs, totalDurationSec, onProgress, onChild);
      replaceFileSafely(filePath, tempPath, targetPath);
      filePath = targetPath;
    } catch (err) {
      if (fs.existsSync(tempPath)) {
        try { fs.unlinkSync(tempPath); } catch {}
      }
      throw err;
    }
  }

  const finalProbe = await probeMediaFile(filePath, tools);
  const finalVideo = (finalProbe.streams || []).find((s) => s.codec_type === 'video' && s.disposition?.attached_pic !== 1);
  const finalAudio = (finalProbe.streams || []).find((s) => s.codec_type === 'audio');
  const stat = fs.statSync(filePath);
  const res = finalVideo && finalVideo.height ? `${finalVideo.height}p` : 'HD';

  return {
    filePath,
    filename: path.basename(filePath),
    sizeBytes: stat.size,
    duration: finalProbe.format && finalProbe.format.duration ? Number(finalProbe.format.duration) : null,
    codecLabel: `MP4 · ${res}`,
  };
}

const POSTPROCESSOR_LABELS = {
  ThumbnailsConvertor: 'Preparing cover image...',
  ExtractAudio: 'Converting to MP3...',
  Merger: 'Combining video and audio...',
  VideoRemuxer: 'Saving MP4 video...',
  FixupM3u8: 'Preparing media file...',
  FixupM4a: 'Preparing media file...',
  FixupDuration: 'Preparing media file...',
  FixupTimestamp: 'Preparing media file...',
  ModifyChapters: 'Updating track info...',
  Metadata: 'Adding song & video details...',
  EmbedThumbnail: 'Adding cover art...',
  MoveFiles: 'Saving final file...',
};

/**
 * Spawn yt-dlp for a download job and stream structured progress callbacks.
 */
function runDownloadProcess(options, callbacks) {
  const tools = resolveTools();
  if (!tools.ytdlpFound) {
    return {
      child: null,
      completion: Promise.reject(normalizeYtdlpError('yt-dlp.exe not found', options.cookieConfig, { code: 'ENOENT' })),
    };
  }

  const activeCookieConfig = options.cookieConfig || loadConfig();
  let args;
  try {
    args = buildDownloadArgs({ ...options, cookieConfig: activeCookieConfig }, tools);
  } catch (err) {
    return {
      child: null,
      completion: Promise.reject(err),
    };
  }

  const child = spawn(tools.ytdlp, args, {
    windowsHide: true,
    env: { ...process.env, PYTHONUNBUFFERED: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const stderrLines = [];
  const producedFiles = [];
  let playlistErrorCount = 0;

  const handleLine = (line, isStderr = false) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    if (trimmed.startsWith('PROGRESS|')) {
      const parts = trimmed.split('|');
      const percentStr = (parts[1] || '').replace('%', '').trim();
      const percent = Number.parseFloat(percentStr);
      const speed = (parts[2] || '').trim();
      const eta = (parts[3] || '').trim();
      const title = (parts[4] || '').trim();
      const playlistIndex = parts[5] && parts[5] !== 'NA' ? Number(parts[5]) : null;
      const playlistTotal = parts[6] && parts[6] !== 'NA' ? Number(parts[6]) : null;
      const vcodec = (parts[7] || '').trim();
      const acodec = (parts[8] || '').trim();

      let streamKind = 'stream';
      if (options.format === 'mp4') {
        const hasV = vcodec && vcodec !== 'NA' && vcodec !== 'none';
        const hasA = acodec && acodec !== 'NA' && acodec !== 'none';
        if (hasV && !hasA) streamKind = 'video';
        else if (!hasV && hasA) streamKind = 'audio';
      }

      callbacks.onProgress?.({
        percent: Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : null,
        speed: speed && speed !== 'NA' ? speed : '',
        eta: eta && eta !== 'NA' ? eta : '',
        title: title && title !== 'NA' ? title : '',
        playlistIndex,
        playlistTotal,
        streamKind,
      });
      return;
    }

    if (trimmed.startsWith('STAGE|')) {
      const [, status, postprocessor] = trimmed.split('|');
      if (status === 'started' && postprocessor !== 'MetadataParser') {
        const label = POSTPROCESSOR_LABELS[postprocessor] || `Running ${postprocessor}...`;
        callbacks.onStage?.(label, postprocessor);
      }
      return;
    }

    if (trimmed.startsWith('FINAL_FILE|')) {
      const filePath = trimmed.slice('FINAL_FILE|'.length).trim();
      if (filePath) {
        producedFiles.push(filePath);
        callbacks.onFileProduced?.(filePath);
      }
      return;
    }

    if (trimmed.startsWith('[ExtractAudio]') || trimmed.startsWith('[Merger]') || trimmed.startsWith('[VideoRemuxer]')) {
      callbacks.onStage?.(
        options.format === 'mp3'
          ? 'Converting to MP3...'
          : 'Saving MP4 video...'
      );
      return;
    }

    if (trimmed.startsWith('[EmbedThumbnail]') || trimmed.startsWith('[Metadata]')) {
      callbacks.onStage?.('Adding cover art & song details...');
      return;
    }

    if (isStderr) {
      if (/^ERROR:/i.test(trimmed)) {
        playlistErrorCount += 1;
      }
      stderrLines.push(trimmed);
      if (stderrLines.length > 30) stderrLines.shift();
    }
  };

  const stdoutReader = createLineReader((line) => handleLine(line, false));
  const stderrReader = createLineReader((line) => handleLine(line, true));

  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk) => stdoutReader.push(chunk));

  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (chunk) => stderrReader.push(chunk));

  const completion = new Promise((resolve, reject) => {
    let settled = false;
    let exitFallbackTimer = null;

    const finish = (code) => {
      if (settled) return;
      settled = true;
      if (exitFallbackTimer) {
        clearTimeout(exitFallbackTimer);
        exitFallbackTimer = null;
      }
      stdoutReader.flush();
      stderrReader.flush();
      if (code === 0 || (options.playlistMode === 'playlist' && producedFiles.length > 0)) {
        resolve({
          code,
          producedFiles,
          stderrLines,
          skippedCount: code !== 0 ? Math.max(1, playlistErrorCount) : 0,
        });
      } else {
        const combined = stderrLines.join('\n').trim() || `yt-dlp exited with code ${code}`;
        reject(normalizeYtdlpError(combined, activeCookieConfig));
      }
    };

    child.on('error', (err) => {
      if (settled) return;
      settled = true;
      if (exitFallbackTimer) clearTimeout(exitFallbackTimer);
      reject(normalizeYtdlpError(err.message, activeCookieConfig, { code: err.code }));
    });

    child.on('exit', (code) => {
      if (settled) return;
      exitFallbackTimer = setTimeout(() => {
        try { child.stdout?.destroy(); } catch {}
        try { child.stderr?.destroy(); } catch {}
        finish(code);
      }, 1000);
    });

    child.on('close', (code) => finish(code));
  });

  return { child, completion };
}

module.exports = {
  resolveTools,
  inspectCookiesText,
  inspectCookiesFile,
  getCookieArgs,
  validatePlaylistRange,
  sanitizeFilename,
  normalizeYtdlpError,
  fetchMediaInfo,
  buildDownloadArgs,
  verifyAndNormalizeFile,
  runDownloadProcess,
};
