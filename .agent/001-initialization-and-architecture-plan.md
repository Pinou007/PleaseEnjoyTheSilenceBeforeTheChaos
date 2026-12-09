# Report 001 — Project Initialization & Architecture Plan

**Timestamp:** 2026-12-09 17:53 CET  
**Phase:** Initialization & Planning  
**Validation Status:** PASSED

## 1. Actions Performed
1. Audited existing workspace (`song/` containing 23 `.mp3` audio clips).
2. Verified installed host toolchains (`git`, `gh` authenticated as `Pinou007`, `node` v24.12.0, `python` 3.10.11).
3. Created mandatory project directory architecture:
   - `.agent/` — Operational reports, memory, and execution logs.
   - `.sauvegard/` — Timestamped complete project backups (initial backup created before any source generation).
   - `.documentation/` — Specifications, architecture diagrams, API/manifest contract, and user/developer guides.
   - `.source/` — Production code split cleanly into `.source/site/` (static GitHub Pages + PWA) and `.source/app/` (`desktop/` Electron + `mobile/` Capacitor Android).
   - `.extra/` — Zero-dependency tooling (`generate-manifest.mjs`, local dev server, icon generator, test suite).
   - `.github/workflows/` — Automated GitHub Pages build & deployment pipeline.

## 2. Rationale
- Separating `.source/site/` and `.source/app/` satisfies both the Master System Pre-Prompt directory layout and the user's explicit request for clean `site` and `app` organization.
- Storing all audio in `[ProjectRoot]/song/` and generating `sounds-manifest.json` automatically via Node.js (both locally and on GitHub Actions `push`) fulfills the requirement that dropping any audio file into the sound folder automatically registers it without manual list editing.
- Synchronized global playback uses UTC epoch bucketing + deterministic FNV-1a Rendezvous Hashing on `sound.filename` so all clients worldwide trigger the exact same sound at the exact same millisecond.

## 3. Next Steps
1. Run `generate-manifest.mjs` to extract exact durations and hashes for all 23 initial MP3 files.
2. Design and implement the persistent design system, live time-sync audio engine, changing backgrounds, EN/FR i18n, unmutable/unstoppable enforcement, PWA support, and 404 10-second countdown redirect page.
3. Build Electron desktop background app and mobile Capacitor/PWA configuration.

---
ExtraPrompte v 1.0.0
AI Model: Gemini 4 Hydrogen
Developed by: Pinou007
