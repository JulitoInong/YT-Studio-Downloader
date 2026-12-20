<p align="center">
  <img src="Glossy%20Red%20YT%20Studio%20Downloader%20Logo.png" alt="YT Studio Downloader Logo" width="120" />
</p>

<h1 align="center">YT Studio Downloader</h1>

<p align="center">
  A local, zero-dependency Node.js web application for downloading YouTube videos, audio, and playlists with a clean studio-style interface—powered by <code>yt-dlp</code>.
</p>

<p align="center">
  <img alt="Platform" src="https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows&logoColor=white" />
  <img alt="Runtime" src="https://img.shields.io/badge/Node.js-Built--in%20Modules-339933?logo=node.js&logoColor=white" />
  <img alt="Backend" src="https://img.shields.io/badge/Engine-yt--dlp-FF0000?logo=youtube&logoColor=white" />
  <img alt="Default Port" src="https://img.shields.io/badge/Local%20Port-3456-1f2937" />
</p>

---

## Overview

**YT Studio Downloader** runs completely on your local machine (`http://127.0.0.1:3456`). It provides a modern browser-based UI—launched as a standalone desktop-like window via Chrome or Edge `--app` mode—for fetching media info, downloading single tracks/videos or playlists, managing your downloaded library, and customizing output settings without requiring any `npm install`.

---

## Key Features

- **Audio & Video Downloads**
  - Download as **MP3** (configurable bitrate, default `320` kbps) or **MP4** (configurable quality, default `1080`p).
  - Automatic metadata embedding (`embedMetadata`).
- **Playlist Support**
  - Fetch playlist details and validate/download specific playlist ranges.
- **Built-in Library & Duplicate Detection**
  - Scans your output directory, prevents accidental duplicate downloads, and lets you open files/folders directly in Windows Explorer.
- **Native Windows Integration**
  - Native folder picker and `cookies.txt` file picker dialogs.
  - One-click launcher (`Start YT Downloader.bat`) that opens the app in Chrome/Edge app mode.
  - Quick-access preset folders: *App Downloads*, *Music*, *Videos*, *User Downloads*, and *Desktop*.
- **Authentication / Cookies Support**
  - Supports three cookie modes for age-restricted or member-only content:
    - `none` — No cookies (default)
    - `file` — Load a Netscape-format `cookies.txt` file
    - `browser` — Extract cookies directly from supported browsers (`firefox`, `chrome`, `edge`, `brave`, `opera`, `vivaldi`, `chromium`, `whale`, `safari`), with optional profile name.
- **Zero npm Dependencies**
  - Built entirely with Node.js built-in modules (`http`, `fs`, `path`, `os`).

---

## Prerequisites

Before running YT Studio Downloader, make sure you have:

1. **Windows 10 / 11**
2. **[Node.js](https://nodejs.org/)** (LTS recommended) installed and available in your `PATH`.
3. **[yt-dlp](https://github.com/yt-dlp/yt-dlp)** (installed in `PATH` or configured alongside the app).
4. **[FFmpeg](https://ffmpeg.org/)** (recommended/required for MP3 conversion, merging video+audio streams, and embedding metadata).
5. **Google Chrome** or **Microsoft Edge** (optional—used for standalone app-window mode; otherwise opens in your default browser).

---

## Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/JulitoInong/YT-Studio-Downloader.git
cd YT-Studio-Downloader
```

### 2. Launch the App

**Option A — One-Click Launcher (Recommended on Windows):**

Double-click **`Start YT Downloader.bat`**.

This automatically:
- Starts the local Node.js server at `http://127.0.0.1:3456`
- Opens the UI in Chrome or Edge `--app` mode (or your default browser if neither is found)

**Option B — Manual Start via Terminal:**

```bash
node server.js
```

Then open `http://127.0.0.1:3456` in your browser.

To run on a custom port, set the `PORT` environment variable:

```powershell
$env:PORT=4000; node server.js
```

---

## Configuration

Settings are automatically saved to a local `config.json` file (ignored by Git to protect your local paths and privacy).

| Option | Default | Description |
| :--- | :--- | :--- |
| `outputDir` | `./downloads` | Destination folder for downloaded files |
| `format` | `"mp3"` | Default output format (`"mp3"` or `"mp4"`) |
| `mp3Bitrate` | `"320"` | Audio bitrate in kbps for MP3 downloads |
| `mp4Quality` | `"1080"` | Preferred max video height for MP4 downloads |
| `embedMetadata` | `true` | Embed title, artist, and metadata into output files |
| `cookieMode` | `"none"` | Cookie source: `"none"`, `"file"`, or `"browser"` |
| `cookieFile` | `""` | Path to your `cookies.txt` file (when `cookieMode` is `"file"`) |
| `cookieBrowser` | `"firefox"` | Browser name (when `cookieMode` is `"browser"`) |
| `cookieBrowserProfile` | `""` | Optional browser profile name |

If `config.json` is missing or invalid, the app automatically falls back to safe default values.

---

## Project Structure

```text
YT-Studio-Downloader/
├── public/
│   ├── assets/
│   │   ├── favicon-32.png
│   │   ├── logo-192.png
│   │   └── logo.png
│   ├── app.js                  # Frontend application logic
│   ├── favicon.ico
│   ├── index.html              # Main UI shell
│   ├── manifest.webmanifest    # PWA / app manifest
│   └── styles.css              # UI styling
├── src/
│   ├── config.js               # Config loading, normalization, presets
│   ├── jobs.js                 # Download job queue & management
│   ├── library.js              # Library scanner & duplicate detection
│   ├── windows.js              # Native Windows dialogs & Explorer helpers
│   └── ytdlp.js                # yt-dlp wrapper, media info & cookie checks
├── server.js                   # Local HTTP server & API routes
├── Start YT Downloader.bat     # Windows one-click launcher
├── YT-Downloader.exe           # Standalone executable
├── Glossy Red YT Studio Downloader Logo.png
├── .gitignore                  # Protects cookies, config, and downloads
└── README.md
```

---

## Privacy & Security

This repository is configured with a `.gitignore` to ensure your personal data is **never** accidentally committed or pushed to GitHub:

- `cookies.txt` — Ignored (contains sensitive session cookies)
- `config.json` — Ignored (contains local Windows paths/preferences)
- `downloads/` — Ignored (your downloaded media files)
- `node_modules/`, `*.log`, `Thumbs.db`, `.DS_Store`, `desktop.ini` — Ignored

> **Security Tip:** Never share or upload your `cookies.txt` file publicly, as it can grant access to your logged-in accounts.

---

## Troubleshooting

- **`node` is not recognized:** Install [Node.js](https://nodejs.org/) and restart your terminal/PC so `PATH` updates.
- **MP3 conversion or HD MP4 merge fails:** Make sure `ffmpeg` is installed and accessible in your system `PATH`.
- **Port `3456` is already in use:** Close any previous `node server.js` window, or start with a custom port (`$env:PORT=4000; node server.js`).
- **Age-restricted / private video errors:** Enable **Cookies** in settings using either `browser` mode (e.g., Firefox) or a freshly exported `cookies.txt` file.

---

## Disclaimer

This tool is intended for **personal, educational, and archival use only**. Please respect copyright laws, content creators, and YouTube's Terms of Service. Only download content you own or have permission to download.

---

<p align="center">
  Made by <strong>Julito Inong Jr.</strong>
</p>
