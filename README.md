<p align="center">
  <img src="assets/icons/icon.svg" alt="Please enjoy the silence before the chaos logo" width="140" />
</p>

<h1 align="center">Please enjoy the silence before the chaos</h1>

<p align="center">
  <strong>A minimalist, globally synchronized audio experiment where apparent calm is shattered without warning by loud, unpredictable sound effects.</strong>
</p>

<p align="center">
  <a href="https://please-enjoy-the-silence-before-the-chaos.pinou007.fr">Live Website</a> •
  <a href="https://github.com/Pinou007/PleaseEnjoyTheSilenceBeforeTheChaos/releases/latest">Download Apps (.exe / .apk / Linux)</a> •
  <a href="docs/ARCHITECTURE.md">Architecture</a> •
  <a href="docs/USER_AND_DEV_MANUAL.md">Developer Manual</a>
</p>

---

## Overview

Inspired by classic *"1 hour of silence occasionally broken by random sounds"* videos, **Please enjoy the silence before the chaos** turns the joke into a live, serverless, synchronized experience across browsers, desktop computers, and mobile devices.

Everyone connected hears the exact same silence at the exact same UTC second—until a deterministic time-seeded algorithm selects an audio clip and breaks the stillness simultaneously for every user worldwide. Once inside the live room, there are no mute or pause controls.

---

## Screenshots

### Landing & Concept View
Flat, distraction-free interface supporting **System**, **Light**, and **Dark** themes, auto-detected multi-language UI (**EN**, **FR**, **ES**, **DE**), and mobile burger navigation.

![Landing Page Preview](assets/images/preview-home.png)

### Live Fullscreen Stage (`live.html`)
Displays only the passing UTC clock, a minimal real-time audio curve, and the currently loaded sound file—with a simple **Back** button and zero volume/mute controls.

![Live Fullscreen View](assets/images/preview-live.png)

### Companion App Downloads (`download.html`)
Dedicated download page with direct native installers for Windows, Android, and Linux.

![Download Page Preview](assets/images/preview-download.png)

---

## Key Features

- **100% Static & Serverless GitHub Pages Hosting**: Runs cleanly from the repository root (`index.html`, `live.html`, `download.html`, `privacy.html`, `404.html`, `CNAME`) with zero backend servers required.
- **Deterministic Global UTC Sync**: Divides UTC time into 60-second windows (`time-sync.js`) and uses FNV-1a + Mulberry32 + Rendezvous Hashing keyed by filename/URL so all connected devices trigger the exact same sound at the exact same millisecond.
- **Zero-Config Audio Pool (`song/` + `sounds-urls.txt`)**:
  - Drop any `.mp3`, `.wav`, `.ogg`, `.opus`, `.m4a`, `.aac`, `.flac`, or `.webm` file into `song/` and run `node tools/generate-manifest.mjs`.
  - Or paste external audio links directly into `sounds-urls.txt` (one URL per line) and the client loads them automatically.
- **True Native Background Companions (`app/`)**:
  - **Windows (`.exe` NSIS Installer)** & **Linux (`.tar.gz`)**: Electron desktop app with `--autoplay-policy=no-user-gesture-required` and persistent system tray background mode.
  - **Android (`.apk`)**: Native Capacitor Android wrapper featuring a `FOREGROUND_SERVICE_MEDIA_PLAYBACK` background service, `WAKE_LOCK`, and autoplay-enabled WebView.
- **Flat System/Light/Dark Theme & Auto-Language Detection**: Automatically detects the visitor's OS theme and browser language (`EN`, `FR`, `ES`, `DE`), adjustable anytime from the footer.
- **GDPR Privacy by Design**: Standalone `privacy.html` legal notice with zero cookies, zero third-party analytics, and zero personal data collection.
- **Clean 404 Auto-Redirect**: Custom `404.html` silently returns visitors to `/` after 10 seconds.

---

## Repository Structure

```text
├── index.html          # Main landing page
├── live.html           # Minimalist live curve & UTC clock view
├── download.html       # Native Windows / Android / Linux download page
├── privacy.html        # Standalone GDPR & Legal Notice page
├── 404.html            # Clean 404 page with silent 10s auto-redirect
├── CNAME               # please-enjoy-the-silence-before-the-chaos.pinou007.fr
├── sounds-urls.txt     # Optional external sound URLs (one per line)
├── sounds.json         # Generated manifest combining song/ and sounds-urls.txt
├── song/               # Local MP3 sound library (23 clips included)
├── assets/             # CSS tokens, ES6+ modules, broken-wave SVG, screenshots
├── app/
│   ├── desktop/        # Electron desktop wrapper + NSIS .exe & Linux builders
│   └── mobile/         # Capacitor Android wrapper + foreground background service
├── docs/               # Technical architecture & developer manual
└── tools/              # Manifest generator, preview server, and unit tests
```

---

## Quick Start (Local Development)

```bash
# Regenerate sounds.json after adding audio files to song/ or sounds-urls.txt
node tools/generate-manifest.mjs

# Run automated unit tests
node --test tools/test-sync.mjs

# Start local preview server (http://127.0.0.1:4174/)
node tools/dev-server.mjs
```

---

## Releases & Installation

Download pre-built binaries directly from [GitHub Releases](https://github.com/Pinou007/PleaseEnjoyTheSilenceBeforeTheChaos/releases/latest):

| Platform | Package | Background Mode |
| :--- | :--- | :--- |
| **Windows** | `Silence-Before-Chaos-Setup-1.0.0.exe` | System Tray + Login Auto-Start |
| **Android** | `Silence-Before-Chaos-1.0.0.apk` | Foreground Media Service + WakeLock |
| **Linux** | `Silence-Before-Chaos-1.0.0-linux.tar.gz` | System Tray Background |
