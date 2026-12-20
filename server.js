const http = require('http');
const fs = require('fs');
const path = require('path');
const { ROOT_DIR, loadConfig, saveConfig, getPresetFolders, ensureDir } = require('./src/config');
const { pickFolderDialog, pickCookiesFileDialog, openInExplorer } = require('./src/windows');
const {
  fetchMediaInfo,
  resolveTools,
  inspectCookiesFile,
  inspectCookiesText,
  validatePlaylistRange,
} = require('./src/ytdlp');
const { scanLibrary, findDuplicate, isPathWithinRoots } = require('./src/library');
const { JobManager } = require('./src/jobs');

const PORT = Number(process.env.PORT) || 3456;
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const jobs = new JobManager();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
};

function sendJson(res, statusCode, payload) {
  if (res.headersSent || res.writableEnded) return;
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let settled = false;
    const fail = (message, statusCode = 400) => {
      if (settled) return;
      settled = true;
      const err = new Error(message);
      err.statusCode = statusCode;
      reject(err);
    };

    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      if (settled) return;
      raw += chunk;
      if (raw.length > 2 * 1024 * 1024) {
        fail('Request body too large (max 2 MB).', 413);
        req.destroy();
      }
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        const err = new Error('Invalid JSON body');
        err.statusCode = 400;
        reject(err);
      }
    });
    req.on('error', (err) => fail(err.message || 'Request read error', 400));
  });
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function serveStatic(reqPath, res) {
  const cleanPath = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
  const resolved = path.resolve(PUBLIC_DIR, cleanPath);

  if (!resolved.startsWith(PUBLIC_DIR + path.sep) && resolved !== PUBLIC_DIR) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(resolved, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(data);
  });
}

function pipeFileStream(filePath, req, res, streamOptions, statusCode, headers) {
  const stream = fs.createReadStream(filePath, streamOptions);
  const cleanup = () => {
    if (!stream.destroyed) {
      stream.destroy();
    }
  };
  res.on('close', cleanup);
  stream.on('error', () => {
    cleanup();
    if (!res.headersSent) {
      res.writeHead(500);
      res.end('Error streaming media');
    } else if (!res.writableEnded) {
      res.end();
    }
  });
  res.writeHead(statusCode, headers);
  stream.pipe(res);
}

function serveCompletedMedia(req, res, targetPath) {
  if (!targetPath) {
    res.writeHead(400);
    res.end('Missing media path');
    return;
  }

  let resolvedPath = null;
  const fileRecord = jobs.getCompletedFileByPath(targetPath);
  if (fileRecord && fs.existsSync(fileRecord.filePath)) {
    resolvedPath = fileRecord.filePath;
  } else {
    const candidate = path.resolve(targetPath);
    const ext = path.extname(candidate).toLowerCase();
    const allowedRoots = [
      loadConfig().outputDir,
      ...getPresetFolders().map((p) => p.path),
    ];
    if ((ext === '.mp3' || ext === '.mp4') && isPathWithinRoots(candidate, allowedRoots) && fs.existsSync(candidate)) {
      const st = fs.statSync(candidate);
      if (st.isFile()) {
        resolvedPath = candidate;
      }
    }
  }

  if (!resolvedPath) {
    res.writeHead(404);
    res.end('Media not found');
    return;
  }

  const stat = fs.statSync(resolvedPath);
  const ext = path.extname(resolvedPath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const range = req.headers.range;

  if (range) {
    const match = /bytes=(\d+)-(\d*)/.exec(range);
    if (match) {
      const start = Number(match[1]);
      const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
      if (start <= end && start < stat.size) {
        pipeFileStream(resolvedPath, req, res, { start, end }, 206, {
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
          'Content-Type': contentType,
        });
        return;
      }
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
      res.end();
      return;
    }
  }

  pipeFileStream(resolvedPath, req, res, undefined, 200, {
    'Content-Length': stat.size,
    'Accept-Ranges': 'bytes',
    'Content-Type': contentType,
  });
}

const server = http.createServer(async (req, res) => {
  try {
    let parsedUrl;
    try {
      parsedUrl = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
    } catch {
      return sendJson(res, 400, { error: 'Malformed request URL' });
    }
    const pathname = parsedUrl.pathname;

    if (req.method === 'GET' && pathname === '/api/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      });
      jobs.addSseClient(res);
      return;
    }

    if (req.method === 'GET' && pathname === '/api/config') {
      const config = loadConfig();
      const tools = resolveTools();
      return sendJson(res, 200, {
        supportsCookies: true,
        config,
        presets: getPresetFolders(),
        cookieStatus: inspectCookiesFile(config.cookieFile),
        tools: {
          ytdlpReady: tools.ytdlpFound,
          ffmpegReady: tools.ffmpegFound,
          ffprobeReady: tools.ffprobeFound,
        },
      });
    }

    if (req.method === 'POST' && pathname === '/api/config') {
      const body = await readJsonBody(req);
      const updated = saveConfig(body);
      try {
        ensureDir(updated.outputDir);
      } catch (err) {
        const dirErr = new Error(`Save folder is not accessible or writable: ${updated.outputDir} (${err.message})`);
        dirErr.statusCode = 400;
        throw dirErr;
      }
      return sendJson(res, 200, {
        supportsCookies: true,
        config: updated,
        cookieStatus: inspectCookiesFile(updated.cookieFile),
      });
    }

    if (req.method === 'POST' && pathname === '/api/cookies/save') {
      const body = await readJsonBody(req);
      const content = typeof body.content === 'string' ? body.content : '';
      const inspection = inspectCookiesText(content);
      if (!inspection.valid) {
        return sendJson(res, 400, {
          error: inspection.message,
          code: 'COOKIES_INVALID_CONFIG',
          cookieStatus: inspection,
        });
      }

      const targetPath = path.join(ROOT_DIR, 'cookies.txt');
      fs.writeFileSync(targetPath, content, 'utf8');
      const updated = saveConfig({ cookieMode: 'file', cookieFile: targetPath });
      return sendJson(res, 200, {
        path: updated.cookieFile,
        config: updated,
        cookieStatus: inspectCookiesFile(updated.cookieFile),
      });
    }

    if (req.method === 'POST' && pathname === '/api/browse-cookies') {
      const body = await readJsonBody(req);
      const current = loadConfig();
      const selected = await pickCookiesFileDialog(body.initialPath || current.cookieFile);
      if (!selected) {
        return sendJson(res, 200, {
          cancelled: true,
          config: current,
          cookieStatus: inspectCookiesFile(current.cookieFile),
        });
      }
      const updated = saveConfig({ cookieMode: 'file', cookieFile: selected });
      return sendJson(res, 200, {
        cancelled: false,
        path: updated.cookieFile,
        config: updated,
        cookieStatus: inspectCookiesFile(updated.cookieFile),
      });
    }

    if (req.method === 'POST' && pathname === '/api/browse-folder') {
      const body = await readJsonBody(req);
      const current = loadConfig();
      const selected = await pickFolderDialog(body.initialDir || current.outputDir);
      if (!selected) {
        return sendJson(res, 200, { cancelled: true, config: current });
      }
      const updated = saveConfig({ outputDir: selected });
      ensureDir(updated.outputDir);
      return sendJson(res, 200, { cancelled: false, path: updated.outputDir, config: updated });
    }

    if (req.method === 'POST' && pathname === '/api/open-folder') {
      const body = await readJsonBody(req);
      const target = (body.filePath || body.folderPath || loadConfig().outputDir || '').trim();
      if (!target) {
        return sendJson(res, 400, { error: 'Save folder path is empty.' });
      }
      openInExplorer(target, Boolean(body.filePath));
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'POST' && pathname === '/api/info') {
      const body = await readJsonBody(req);
      const url = (body.url || '').trim();
      if (!isValidHttpUrl(url)) {
        return sendJson(res, 400, { error: 'Please paste a valid YouTube URL (starting with http:// or https://).' });
      }
      const info = await fetchMediaInfo(url, body.playlistMode || 'auto');
      return sendJson(res, 200, { info });
    }

    if (req.method === 'GET' && pathname === '/api/library') {
      const outputDir = loadConfig().outputDir;
      return sendJson(res, 200, {
        outputDir,
        items: scanLibrary(outputDir),
      });
    }

    if (req.method === 'POST' && pathname === '/api/check-duplicate') {
      const body = await readJsonBody(req);
      const outputDir = (body.outputDir || loadConfig().outputDir || '').trim();
      const result = findDuplicate(
        body.title || '',
        body.format === 'mp4' ? 'mp4' : 'mp3',
        outputDir,
        Boolean(body.isPlaylist)
      );
      return sendJson(res, 200, result);
    }

    if (req.method === 'GET' && pathname === '/api/jobs') {
      return sendJson(res, 200, { jobs: jobs.getJobs() });
    }

    if (req.method === 'POST' && pathname === '/api/download') {
      const body = await readJsonBody(req);
      const url = (body.url || '').trim();
      if (!isValidHttpUrl(url)) {
        return sendJson(res, 400, { error: 'Please paste a valid YouTube URL.' });
      }

      const format = body.format === 'mp4' ? 'mp4' : 'mp3';
      const playlistMode = body.playlistMode === 'playlist' ? 'playlist' : 'single';
      const playlistRange = playlistMode === 'playlist' ? validatePlaylistRange(body.playlistRange || '') : '';
      const customFilename = playlistMode === 'single' ? String(body.customFilename || '').trim() : '';
      const outputDir = (body.outputDir || loadConfig().outputDir || '').trim();

      try {
        ensureDir(outputDir);
      } catch (err) {
        const dirErr = new Error(`Save folder is not accessible or writable: ${outputDir} (${err.message})`);
        dirErr.statusCode = 400;
        throw dirErr;
      }

      const config = saveConfig({
        outputDir,
        format,
        mp3Bitrate: body.mp3Bitrate || '320',
        mp4Quality: body.mp4Quality || '1080',
        embedMetadata: body.embedMetadata !== false,
      });

      const job = jobs.enqueue({
        url,
        title: customFilename || body.title || url,
        thumbnail: body.thumbnail || '',
        format,
        mp3Bitrate: config.mp3Bitrate,
        mp4Quality: config.mp4Quality,
        playlistMode,
        playlistRange,
        customFilename,
        embedMetadata: config.embedMetadata,
        outputDir: config.outputDir,
      });

      return sendJson(res, 202, { job });
    }

    if (req.method === 'POST' && pathname === '/api/download-batch') {
      const body = await readJsonBody(req);
      const rawUrls = Array.isArray(body.urls) ? body.urls : [];
      const urls = rawUrls.map((u) => String(u || '').trim()).filter(Boolean);
      if (urls.length === 0) {
        return sendJson(res, 400, { error: 'Paste at least one YouTube URL.' });
      }
      if (urls.length > 50) {
        return sendJson(res, 400, { error: 'Batch limit is 50 URLs at a time.' });
      }
      const invalid = urls.find((u) => !isValidHttpUrl(u));
      if (invalid) {
        return sendJson(res, 400, { error: `Invalid URL in batch: ${invalid}` });
      }

      const format = body.format === 'mp4' ? 'mp4' : 'mp3';
      const outputDir = (body.outputDir || loadConfig().outputDir || '').trim();
      try {
        ensureDir(outputDir);
      } catch (err) {
        const dirErr = new Error(`Save folder is not accessible or writable: ${outputDir} (${err.message})`);
        dirErr.statusCode = 400;
        throw dirErr;
      }

      const config = saveConfig({
        outputDir,
        format,
        mp3Bitrate: body.mp3Bitrate || '320',
        mp4Quality: body.mp4Quality || '1080',
        embedMetadata: body.embedMetadata !== false,
      });

      const queuedJobs = urls.map((url) => jobs.enqueue({
        url,
        title: url,
        thumbnail: '',
        format,
        mp3Bitrate: config.mp3Bitrate,
        mp4Quality: config.mp4Quality,
        playlistMode: 'single',
        playlistRange: '',
        customFilename: '',
        embedMetadata: config.embedMetadata,
        outputDir: config.outputDir,
      }));

      return sendJson(res, 202, { jobs: queuedJobs });
    }

    if (req.method === 'POST' && pathname === '/api/jobs/clear') {
      const cleared = jobs.clearFinished();
      return sendJson(res, 200, { cleared, jobs: jobs.getJobs() });
    }

    if (req.method === 'POST' && pathname.startsWith('/api/jobs/') && pathname.endsWith('/retry')) {
      const jobId = pathname.slice('/api/jobs/'.length, -'/retry'.length);
      const retried = jobs.retry(jobId);
      if (!retried) return sendJson(res, 400, { error: 'Unable to retry this job' });
      return sendJson(res, 202, { job: retried });
    }

    if (req.method === 'POST' && pathname.startsWith('/api/cancel/')) {
      const jobId = pathname.slice('/api/cancel/'.length);
      const job = await jobs.cancel(jobId);
      if (!job) return sendJson(res, 404, { error: 'Job not found' });
      return sendJson(res, 200, { job });
    }

    if (req.method === 'DELETE' && pathname.startsWith('/api/jobs/')) {
      const jobId = pathname.slice('/api/jobs/'.length);
      const removed = jobs.remove(jobId);
      return sendJson(res, removed ? 200 : 400, { removed });
    }

    if (req.method === 'GET' && pathname === '/api/media') {
      const targetPath = parsedUrl.searchParams.get('path') || '';
      return serveCompletedMedia(req, res, targetPath);
    }

    if (req.method === 'GET') {
      return serveStatic(pathname, res);
    }

    sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    const statusCode = err.statusCode
      || (err.code === 'COOKIES_INVALID_CONFIG' || err.code === 'INVALID_PLAYLIST_RANGE' ? 400 : 500);
    sendJson(res, statusCode, {
      error: err.message || 'Internal server error',
      code: err.code || null,
      detail: err.rawMessage || null,
    });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`YT Studio Downloader running at http://127.0.0.1:${PORT}`);
});
