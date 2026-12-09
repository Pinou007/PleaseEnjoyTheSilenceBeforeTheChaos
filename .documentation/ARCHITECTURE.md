# Architecture Overview — Please enjoy the silence before the chaos

## 1. System Architecture

The system is a 100% static, serverless global audio broadcast hosted on GitHub Pages with custom domain `please-enjoy-the-silence-before-the-chaos.pinou007.fr`, backed by an automated GitHub Actions manifest builder and companion Desktop/Mobile background wrappers.

```mermaid
flowchart LR
  Drop["Drop Audio in song/"] --> Action["GitHub Actions Build"]
  Action --> Manifest["Generate sounds-manifest.json"]
  Manifest --> Pages["GitHub Pages Static Host + CNAME"]
  Pages --> Web["Web Browser (EN/FR, PWA, 404 10s)"]
  Pages --> Electron["Desktop Electron App (Tray Background)"]
  Pages --> Mobile["Mobile PWA / Capacitor Android"]
```

## 2. Deterministic UTC Sync Engine

All clients compute identical chaos triggers without a backend WebSocket server:

1. **UTC Time Buckets**: Time is segmented into 120-second UTC blocks (`blockIndex = floor(utcNowMs / 120000)`).
2. **Schedule Timing**: `mulberry32(fnv1a32("chaos-block-v1:" + blockIndex))` places 2–4 events inside each 2-minute window with a minimum 16-second silence gap.
3. **Rendezvous Sound Selection**: For each slot `(blockIndex, eventIndex)`, every sound in `sounds-manifest.json` is scored via `fnv1a32("chaos-sound-v1:" + blockIndex + ":" + eventIndex + ":" + sound.filename)`. The highest score wins.
4. **Auto-Integration**: Dropping any new `.mp3`, `.wav`, `.ogg`, `.opus`, `.m4a`, `.aac`, `.flac`, or `.webm` file into `song/` and pushing updates `sounds-manifest.json` automatically via GitHub Actions.

## 3. Directory Structure

| Directory | Purpose |
| :--- | :--- |
| `.agent/` | Execution reports, operational logs, and security audits |
| `.documentation/` | Architecture specifications and user/developer manuals |
| `.extra/` | Zero-dependency tooling (`generate-manifest.mjs`, `generate-icons.mjs`, `dev-server.mjs`, `test-sync.mjs`) |
| `.github/workflows/` | GitHub Pages automated manifest build & deploy workflow |
| `.sauvegard/` | Timestamped local project backups |
| `.source/site/` | Static web application, PWA manifest, service worker, `404.html`, and `CNAME` |
| `.source/app/` | Desktop (`desktop/` Electron) and Mobile (`mobile/` Capacitor) wrappers |
| `song/` | Drop-in audio asset folder (23 initial MP3 tracks) |

## 4. `sounds-manifest.json` Contract

```json
{
  "version": 1,
  "count": 23,
  "poolHash": "682dc75182134409",
  "sounds": [
    {
      "id": "metal-pipe-clang",
      "filename": "metal-pipe-clang.mp3",
      "title": "Metal Pipe Clang",
      "path": "song/metal-pipe-clang.mp3",
      "sizeBytes": 45694,
      "durationMs": 2847,
      "nameHash": "8ff02047",
      "sha256": "..."
    }
  ]
}
```
