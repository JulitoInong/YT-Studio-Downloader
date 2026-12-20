const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { ROOT_DIR, ensureDir, loadConfig } = require('./config');
const { killProcessTree } = require('./windows');
const { runDownloadProcess, verifyAndNormalizeFile } = require('./ytdlp');

const TEMP_SUFFIXES = [
  '.part',
  '.ytdl',
  '.tmp.mp3',
  '.tmp.mp4',
  '.temp.mp3',
  '.temp.mp4',
  '.temp.m4a',
  '.temp.webm',
  '.temp.mkv',
  '.temp.jpg',
  '.temp.webp',
];

function cleanupTempFiles(rootDir) {
  if (!rootDir || !fs.existsSync(rootDir)) return;
  const dirs = [rootDir];
  try {
    for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        dirs.push(path.join(rootDir, entry.name));
      }
    }
  } catch {
    return;
  }

  for (const dir of dirs) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const lower = entry.name.toLowerCase();
      if (TEMP_SUFFIXES.some((suffix) => lower.endsWith(suffix) || lower.includes('.part-frag'))) {
        try {
          fs.unlinkSync(path.join(dir, entry.name));
        } catch {
          // Ignore locked temp files
        }
      }
    }
  }
}

class JobManager {
  constructor(options = {}) {
    this.historyPath = options.historyPath === undefined
      ? path.join(ROOT_DIR, 'history.json')
      : options.historyPath;
    this.jobs = this.loadHistory();
    this.sseClients = new Set();
    this.activeProcess = null;
    this.activeJobId = null;
    this.activeDonePromise = null;
    this.isProcessing = false;

    const heartbeat = setInterval(() => {
      for (const res of this.sseClients) {
        try {
          res.write(': ping\n\n');
        } catch {
          this.sseClients.delete(res);
        }
      }
    }, 20000);
    if (typeof heartbeat.unref === 'function') {
      heartbeat.unref();
    }
  }

  loadHistory() {
    if (!this.historyPath || !fs.existsSync(this.historyPath)) return [];
    try {
      const raw = fs.readFileSync(this.historyPath, 'utf8');
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.slice(0, 100).map((job) => {
        if (job.status === 'running' || job.status === 'queued') {
          return {
            ...job,
            status: 'cancelled',
            phase: 'cancelled',
            stage: 'Interrupted by server restart',
            speed: '',
            eta: '',
            completedAt: job.completedAt || Date.now(),
          };
        }
        return job;
      });
    } catch {
      return [];
    }
  }

  saveHistory() {
    if (!this.historyPath) return;
    try {
      const tmpPath = `${this.historyPath}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(this.jobs.slice(0, 100), null, 2), 'utf8');
      fs.renameSync(tmpPath, this.historyPath);
    } catch {
      // Non-fatal persistence failure
    }
  }

  addSseClient(res) {
    this.sseClients.add(res);
    res.write(`data: ${JSON.stringify({ type: 'snapshot', jobs: this.jobs })}\n\n`);
    const remove = () => this.sseClients.delete(res);
    res.on('close', remove);
    res.on('error', remove);
  }

  broadcast(payload) {
    const data = `data: ${JSON.stringify(payload)}\n\n`;
    for (const res of this.sseClients) {
      try {
        res.write(data);
      } catch {
        this.sseClients.delete(res);
      }
    }
  }

  emitJobUpdate(job) {
    this.broadcast({ type: 'job', job });
  }

  getJobs() {
    return this.jobs;
  }

  getCompletedFileByPath(targetPath) {
    const normalized = path.resolve(targetPath);
    for (const job of this.jobs) {
      for (const file of job.files) {
        if (path.resolve(file.filePath) === normalized) {
          return file;
        }
      }
    }
    return null;
  }

  enqueue(options) {
    const outputDir = ensureDir(options.outputDir);
    const job = {
      id: crypto.randomUUID(),
      url: options.url,
      title: options.title || options.url,
      thumbnail: options.thumbnail || '',
      format: options.format === 'mp4' ? 'mp4' : 'mp3',
      mp3Bitrate: String(options.mp3Bitrate || '320'),
      mp4Quality: String(options.mp4Quality || '1080'),
      playlistMode: options.playlistMode === 'playlist' ? 'playlist' : 'single',
      playlistRange: options.playlistRange || '',
      customFilename: options.customFilename || '',
      embedMetadata: options.embedMetadata !== false,
      outputDir,
      status: 'queued',
      phase: 'queued',
      stage: 'Waiting in queue...',
      percent: 0,
      speed: '',
      eta: '',
      playlistIndex: null,
      playlistTotal: null,
      files: [],
      warnings: [],
      error: null,
      errorCode: null,
      errorDetail: null,
      createdAt: Date.now(),
      startedAt: null,
      completedAt: null,
    };

    this.jobs.unshift(job);
    if (this.jobs.length > 100) {
      this.jobs = this.jobs.slice(0, 100);
    }

    this.saveHistory();
    this.emitJobUpdate(job);
    this.processNext();
    return job;
  }

  retry(jobId) {
    const existing = this.jobs.find((j) => j.id === jobId);
    if (!existing || existing.status === 'running' || existing.status === 'queued') {
      return null;
    }
    return this.enqueue({
      url: existing.url,
      title: existing.title,
      thumbnail: existing.thumbnail,
      format: existing.format,
      mp3Bitrate: existing.mp3Bitrate,
      mp4Quality: existing.mp4Quality,
      playlistMode: existing.playlistMode,
      playlistRange: existing.playlistRange,
      customFilename: existing.customFilename || '',
      embedMetadata: existing.embedMetadata,
      outputDir: existing.outputDir,
    });
  }

  clearFinished() {
    const before = this.jobs.length;
    this.jobs = this.jobs.filter((j) => j.status === 'running' || j.status === 'queued');
    if (this.jobs.length !== before) {
      this.saveHistory();
      this.broadcast({ type: 'snapshot', jobs: this.jobs });
    }
    return before - this.jobs.length;
  }

  async cancel(jobId) {
    const job = this.jobs.find((j) => j.id === jobId);
    if (!job) return null;

    if (job.status === 'queued') {
      job.status = 'cancelled';
      job.phase = 'cancelled';
      job.stage = 'Cancelled';
      job.completedAt = Date.now();
      this.saveHistory();
      this.emitJobUpdate(job);
      return job;
    }

    if (job.status === 'running' && this.activeJobId === job.id) {
      job.status = 'cancelled';
      job.phase = 'cancelled';
      job.stage = 'Cancelling...';
      job.speed = '';
      job.eta = '';
      this.emitJobUpdate(job);

      if (this.activeProcess) {
        await killProcessTree(this.activeProcess.pid, this.activeProcess);
      }

      if (this.activeDonePromise) {
        await Promise.race([
          this.activeDonePromise,
          new Promise((r) => setTimeout(r, 4000)),
        ]);
      }
      if (job.stage !== 'Cancelled') {
        await new Promise((r) => setTimeout(r, 150));
        cleanupTempFiles(job.outputDir);
        setTimeout(() => cleanupTempFiles(job.outputDir), 1000).unref();
        job.stage = 'Cancelled';
        job.completedAt = job.completedAt || Date.now();
        this.saveHistory();
        this.emitJobUpdate(job);
      }
      return job;
    }

    return job;
  }

  remove(jobId) {
    const idx = this.jobs.findIndex((j) => j.id === jobId);
    if (idx === -1) return false;
    const job = this.jobs[idx];
    if (job.status === 'running') return false;
    this.jobs.splice(idx, 1);
    this.saveHistory();
    this.broadcast({ type: 'snapshot', jobs: this.jobs });
    return true;
  }

  async processNext() {
    if (this.isProcessing) return;

    const nextJob = [...this.jobs].reverse().find((j) => j.status === 'queued');
    if (!nextJob) return;

    this.isProcessing = true;
    this.activeJobId = nextJob.id;
    nextJob.status = 'running';
    nextJob.phase = 'download';
    nextJob.startedAt = Date.now();
    nextJob.stage = 'Connecting to YouTube...';
    this.emitJobUpdate(nextJob);

    let lastEmitAt = 0;
    let lastEmittedStage = nextJob.stage;
    const emitProgressThrottled = (force = false) => {
      const now = Date.now();
      if (force || nextJob.stage !== lastEmittedStage || now - lastEmitAt >= 180) {
        lastEmitAt = now;
        lastEmittedStage = nextJob.stage;
        this.emitJobUpdate(nextJob);
      }
    };

    const run = async () => {
      try {
        const { child, completion } = runDownloadProcess(
          {
            url: nextJob.url,
            format: nextJob.format,
            mp3Bitrate: nextJob.mp3Bitrate,
            mp4Quality: nextJob.mp4Quality,
            outputDir: nextJob.outputDir,
            playlistMode: nextJob.playlistMode,
            playlistRange: nextJob.playlistRange,
            customFilename: nextJob.customFilename || '',
            embedMetadata: nextJob.embedMetadata,
            cookieConfig: loadConfig(),
          },
          {
            onProgress: (p) => {
              if (nextJob.status !== 'running') return;
              nextJob.phase = 'download';
              nextJob.speed = p.speed || '';
              nextJob.eta = p.eta || '';
              if (p.title) nextJob.title = p.title;
              if (p.playlistIndex) nextJob.playlistIndex = p.playlistIndex;
              if (p.playlistTotal) nextJob.playlistTotal = p.playlistTotal;

              if (p.percent !== null) {
                if (nextJob.playlistIndex && nextJob.playlistTotal && nextJob.playlistTotal > 1) {
                  const overall = ((nextJob.playlistIndex - 1) + (p.percent / 100)) / nextJob.playlistTotal * 100;
                  nextJob.percent = Math.min(99, Math.max(0, overall));
                } else {
                  nextJob.percent = p.percent;
                }
              }

              if (nextJob.playlistIndex && nextJob.playlistTotal && nextJob.playlistTotal > 1) {
                nextJob.stage = `Downloading item ${nextJob.playlistIndex} of ${nextJob.playlistTotal} (${Math.round(p.percent || 0)}%)...`;
              } else if (p.streamKind === 'video') {
                nextJob.stage = 'Downloading video...';
              } else if (p.streamKind === 'audio') {
                nextJob.stage = 'Downloading audio...';
              } else {
                nextJob.stage = 'Downloading...';
              }

              emitProgressThrottled(p.percent === 100);
            },
            onStage: (stage) => {
              if (nextJob.status !== 'running') return;
              nextJob.phase = 'postprocess';
              nextJob.speed = '';
              nextJob.eta = '';
              nextJob.stage = nextJob.playlistIndex && nextJob.playlistTotal && nextJob.playlistTotal > 1
                ? `Item ${nextJob.playlistIndex}/${nextJob.playlistTotal}: ${stage}`
                : stage;
              if (!nextJob.playlistTotal || nextJob.playlistTotal <= 1) {
                nextJob.percent = 100;
              }
              emitProgressThrottled(true);
            },
          }
        );

        this.activeProcess = child;
        const result = await completion;

        if (nextJob.status === 'cancelled') {
          return;
        }

        if (!result.producedFiles.length) {
          throw new Error('No output files were produced. Check the URL or playlist visibility.');
        }

        nextJob.phase = 'verify';
        nextJob.stage = 'Finishing up...';
        nextJob.percent = 100;
        nextJob.speed = '';
        nextJob.eta = '';
        emitProgressThrottled(true);

        const verifiedFiles = [];
        const warnings = [];
        if (result.skippedCount > 0) {
          warnings.push(`${result.skippedCount} playlist item${result.skippedCount > 1 ? 's' : ''} could not be downloaded and ${result.skippedCount > 1 ? 'were' : 'was'} skipped.`);
        }

        for (let i = 0; i < result.producedFiles.length; i++) {
          if (nextJob.status === 'cancelled') return;
          const rawPath = result.producedFiles[i];
          try {
            const verified = await verifyAndNormalizeFile(
              rawPath,
              nextJob,
              {
                onStatus: (statusMsg) => {
                  if (nextJob.status !== 'running') return;
                  nextJob.phase = 'verify';
                  nextJob.stage = result.producedFiles.length > 1
                    ? `Item ${i + 1}/${result.producedFiles.length}: ${statusMsg}`
                    : statusMsg;
                  emitProgressThrottled(true);
                },
                onProgress: (pct) => {
                  if (nextJob.status !== 'running') return;
                  nextJob.phase = 'verify';
                  if (result.producedFiles.length <= 1 && Number.isFinite(pct)) {
                    nextJob.percent = pct;
                  }
                  emitProgressThrottled(pct === 100);
                },
                onChild: (ffmpegChild) => {
                  this.activeProcess = ffmpegChild;
                },
              }
            );
            verifiedFiles.push(verified);
          } catch (itemErr) {
            if (nextJob.status === 'cancelled') return;
            if (result.producedFiles.length === 1) {
              throw itemErr;
            }
            warnings.push(`Skipped "${path.basename(rawPath)}": ${itemErr.message}`);
          }
        }

        if (nextJob.status === 'cancelled') {
          return;
        }

        if (!verifiedFiles.length) {
          throw new Error(warnings[0] || 'No valid output files could be verified.');
        }

        nextJob.files = verifiedFiles;
        nextJob.warnings = warnings;
        nextJob.status = 'completed';
        nextJob.phase = 'completed';
        nextJob.percent = 100;
        nextJob.speed = '';
        nextJob.eta = '';
        nextJob.stage = verifiedFiles.length > 1
          ? `Saved · ${verifiedFiles.length} ${nextJob.format.toUpperCase()} files${warnings.length ? ' (with notes)' : ''}`
          : `Saved · ${verifiedFiles[0].codecLabel}`;
        nextJob.completedAt = Date.now();
        this.saveHistory();
        this.emitJobUpdate(nextJob);
      } catch (err) {
        if (nextJob.status !== 'cancelled') {
          cleanupTempFiles(nextJob.outputDir);
          nextJob.status = 'failed';
          nextJob.phase = 'failed';
          nextJob.error = err.message || 'Download failed';
          nextJob.errorCode = err.code || null;
          nextJob.errorDetail = err.rawMessage && err.rawMessage !== err.message ? err.rawMessage : null;
          nextJob.stage = 'Failed';
          nextJob.speed = '';
          nextJob.eta = '';
          nextJob.completedAt = Date.now();
          this.saveHistory();
          this.emitJobUpdate(nextJob);
        }
      } finally {
        if (nextJob.status === 'cancelled') {
          await new Promise((r) => setTimeout(r, 150));
          cleanupTempFiles(nextJob.outputDir);
          setTimeout(() => cleanupTempFiles(nextJob.outputDir), 1000).unref();
          nextJob.phase = 'cancelled';
          nextJob.stage = 'Cancelled';
          nextJob.speed = '';
          nextJob.eta = '';
          nextJob.completedAt = nextJob.completedAt || Date.now();
          this.saveHistory();
          this.emitJobUpdate(nextJob);
        }
        this.activeProcess = null;
        this.activeJobId = null;
        this.activeDonePromise = null;
        this.isProcessing = false;
        this.processNext();
      }
    };

    this.activeDonePromise = run();
    await this.activeDonePromise;
  }
}

module.exports = {
  JobManager,
  cleanupTempFiles,
};
