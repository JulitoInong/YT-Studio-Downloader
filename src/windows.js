const { execFile, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

/**
 * Run a TopMost Windows Forms dialog via STA PowerShell and return the selected path or null.
 */
function runTopMostDialog(setupLines, resultProperty) {
  return new Promise((resolve, reject) => {
    const script = [
      'Add-Type -AssemblyName System.Windows.Forms',
      ...setupLines,
      '$owner = New-Object System.Windows.Forms.Form',
      '$owner.TopMost = $true',
      '$owner.StartPosition = [System.Windows.Forms.FormStartPosition]::Manual',
      '$owner.Location = New-Object System.Drawing.Point(-32000, -32000)',
      '$owner.ShowInTaskbar = $false',
      '$result = $dialog.ShowDialog($owner)',
      '$owner.Dispose()',
      'if ($result -eq [System.Windows.Forms.DialogResult]::OK) {',
      '  [Console]::OutputEncoding = [System.Text.Encoding]::UTF8',
      `  [Console]::Out.Write($dialog.${resultProperty})`,
      '}',
    ].filter(Boolean).join('; ');

    execFile(
      'powershell.exe',
      ['-NoProfile', '-STA', '-Command', script],
      { windowsHide: true, timeout: 120000 },
      (err, stdout, stderr) => {
        if (err) {
          return reject(new Error(stderr || err.message));
        }
        const selected = (stdout || '').trim();
        resolve(selected || null);
      }
    );
  });
}

/**
 * Open a native Windows FolderBrowserDialog on top of the browser window.
 * Resolves to the selected folder path, or null if the user cancelled.
 */
function pickFolderDialog(initialDir) {
  const safeInitial = initialDir && fs.existsSync(initialDir)
    ? path.resolve(initialDir).replace(/'/g, "''")
    : '';

  return runTopMostDialog(
    [
      '$dialog = New-Object System.Windows.Forms.FolderBrowserDialog',
      "$dialog.Description = 'Choose folder for MP3 / MP4 downloads'",
      '$dialog.UseDescriptionForTitle = $true',
      '$dialog.ShowNewFolderButton = $true',
      safeInitial ? `$dialog.SelectedPath = '${safeInitial}'` : '',
    ],
    'SelectedPath'
  );
}

/**
 * Open a native Windows OpenFileDialog to select a Netscape cookies.txt file.
 * Resolves to the selected file path, or null if the user cancelled.
 */
function pickCookiesFileDialog(initialPath) {
  let initialDir = '';
  if (initialPath) {
    const candidateDir = fs.existsSync(initialPath) && fs.statSync(initialPath).isDirectory()
      ? initialPath
      : path.dirname(initialPath);
    if (candidateDir && fs.existsSync(candidateDir)) {
      initialDir = path.resolve(candidateDir).replace(/'/g, "''");
    }
  }

  return runTopMostDialog(
    [
      '$dialog = New-Object System.Windows.Forms.OpenFileDialog',
      "$dialog.Title = 'Select YouTube cookies.txt file (Netscape format)'",
      "$dialog.Filter = 'Cookies text files (*.txt)|*.txt|All files (*.*)|*.*'",
      '$dialog.CheckFileExists = $true',
      '$dialog.Multiselect = $false',
      initialDir ? `$dialog.InitialDirectory = '${initialDir}'` : '',
    ],
    'FileName'
  );
}

/**
 * Open a folder or highlight a file in Windows File Explorer.
 */
function openInExplorer(targetPath, selectFile = false) {
  const resolved = path.resolve(targetPath);
  if (selectFile) {
    if (fs.existsSync(resolved)) {
      const child = spawn('explorer.exe', ['/select,', resolved], {
        detached: true,
        stdio: 'ignore',
        windowsHide: false,
      });
      child.unref();
      return;
    }
    const parentDir = path.dirname(resolved);
    if (fs.existsSync(parentDir)) {
      const child = spawn('explorer.exe', [parentDir], {
        detached: true,
        stdio: 'ignore',
        windowsHide: false,
      });
      child.unref();
      return;
    }
    throw new Error('Saved file and folder no longer exist on disk.');
  }

  fs.mkdirSync(resolved, { recursive: true });
  const child = spawn('explorer.exe', [resolved], {
    detached: true,
    stdio: 'ignore',
    windowsHide: false,
  });
  child.unref();
}

/**
 * Terminate a process and all of its child processes (e.g. yt-dlp + ffmpeg) on Windows.
 */
function killProcessTree(pid, childProcess = null) {
  if (!pid && !childProcess) return Promise.resolve();
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(guard);
      resolve();
    };

    const guard = setTimeout(() => {
      try {
        if (childProcess && typeof childProcess.kill === 'function') {
          childProcess.kill('SIGKILL');
        } else if (pid) {
          process.kill(pid);
        }
      } catch {
        // Process may already have exited
      }
      finish();
    }, 2500);

    if (pid) {
      execFile(
        'taskkill.exe',
        ['/PID', String(pid), '/T', '/F'],
        { windowsHide: true, timeout: 2000 },
        () => {
          try {
            if (childProcess && typeof childProcess.kill === 'function') {
              childProcess.kill('SIGKILL');
            }
          } catch {
            // Ignore
          }
          finish();
        }
      );
    } else {
      try {
        childProcess.kill('SIGKILL');
      } catch {
        // Ignore
      }
      finish();
    }
  });
}

module.exports = {
  pickFolderDialog,
  pickCookiesFileDialog,
  openInExplorer,
  killProcessTree,
};
