const fs = require('fs');
const path = require('path');
const { sanitizeFilename } = require('./ytdlp');

const TEMP_MARKERS = ['.tmp.', '.temp.', '.part', '.ytdl'];

function isMediaFile(filename) {
  const lower = filename.toLowerCase();
  if (TEMP_MARKERS.some((m) => lower.includes(m))) return false;
  return lower.endsWith('.mp3') || lower.endsWith('.mp4');
}

/**
 * Scan the active save folder (up to 2 levels deep) for verified .mp3 and .mp4 files.
 */
function scanLibrary(rootDir, maxItems = 400) {
  if (!rootDir || !fs.existsSync(rootDir)) return [];
  const baseDir = path.resolve(rootDir);
  const items = [];
  const stack = [{ dir: baseDir, depth: 0 }];

  while (stack.length > 0 && items.length < maxItems) {
    const { dir, depth } = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        if (depth < 2) {
          stack.push({ dir: fullPath, depth: depth + 1 });
        }
        continue;
      }

      if (!entry.isFile() || !isMediaFile(entry.name)) continue;

      let stat;
      try {
        stat = fs.statSync(fullPath);
      } catch {
        continue;
      }

      const ext = path.extname(entry.name).toLowerCase();
      const relFolder = path.relative(baseDir, dir);
      items.push({
        filePath: fullPath,
        filename: entry.name,
        folder: relFolder || '.',
        format: ext === '.mp4' ? 'mp4' : 'mp3',
        sizeBytes: stat.size,
        modifiedAt: stat.mtimeMs,
      });

      if (items.length >= maxItems) break;
    }
  }

  items.sort((a, b) => b.modifiedAt - a.modifiedAt);
  return items;
}

/**
 * Normalize a media stem for loose duplicate matching.
 */
function normalizeStem(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Check if a video or playlist title already appears in outputDir.
 */
function findDuplicate(title, format, outputDir, isPlaylist = false) {
  if (!title || !outputDir || !fs.existsSync(outputDir)) {
    return { exists: false, match: null };
  }

  const baseDir = path.resolve(outputDir);
  const safeTitle = sanitizeFilename(title);
  const targetNorm = normalizeStem(safeTitle || title);
  if (!targetNorm) return { exists: false, match: null };

  if (isPlaylist) {
    try {
      const entries = fs.readdirSync(baseDir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory() && normalizeStem(entry.name) === targetNorm) {
          const folderPath = path.join(baseDir, entry.name);
          const count = fs.readdirSync(folderPath).filter(isMediaFile).length;
          if (count > 0) {
            return {
              exists: true,
              match: `${entry.name} (${count} file${count > 1 ? 's' : ''})`,
              filePath: folderPath,
            };
          }
        }
      }
    } catch {
      return { exists: false, match: null };
    }
    return { exists: false, match: null };
  }

  const ext = format === 'mp4' ? '.mp4' : '.mp3';
  const library = scanLibrary(baseDir, 400);
  for (const item of library) {
    if (`.${item.format}` !== ext) continue;
    const itemNorm = normalizeStem(item.filename);
    if (itemNorm === targetNorm) {
      return {
        exists: true,
        match: item.folder && item.folder !== '.' ? `${item.folder}/${item.filename}` : item.filename,
        filePath: item.filePath,
      };
    }
  }

  return { exists: false, match: null };
}

/**
 * Verify targetPath resides inside one of allowedRoots (prevents arbitrary disk reads).
 */
function isPathWithinRoots(targetPath, allowedRoots) {
  const resolvedTarget = path.resolve(targetPath).toLowerCase();
  for (const root of allowedRoots) {
    if (!root) continue;
    const resolvedRoot = path.resolve(root).toLowerCase();
    const rootWithSep = resolvedRoot.endsWith(path.sep) ? resolvedRoot : resolvedRoot + path.sep;
    if (resolvedTarget.startsWith(rootWithSep)) {
      return true;
    }
  }
  return false;
}

module.exports = {
  scanLibrary,
  findDuplicate,
  isPathWithinRoots,
};
