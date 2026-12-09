# User & Developer Manual

## 1. Adding New Sounds (Zero Manual Code Edits)
1. Drop any audio file (`.mp3`, `.wav`, `.ogg`, `.opus`, `.m4a`, `.aac`, `.flac`, `.webm`) directly into the root `song/` folder.
2. Commit and push to `main`.
3. The GitHub Actions workflow `.github/workflows/deploy-pages.yml` automatically scans `song/`, extracts durations and hashes, regenerates `sounds-manifest.json`, and deploys to GitHub Pages.

For local testing after adding a sound:
```powershell
node .extra/tools/generate-manifest.mjs
node .extra/tools/dev-server.mjs
```
Then open `http://127.0.0.1:4173/`.

## 2. Running Automated Tests
```powershell
node --test .extra/tools/test-sync.mjs
```

## 3. Desktop Background App (Electron)
Runs silently in the system tray with `--autoplay-policy=no-user-gesture-required` (no click required to start audio):
```powershell
cd .source/app/desktop
npm install
npm start          # Loads live CNAME site (falls back to local if offline)
npm run start:local # Forces local preview
npm run build      # Builds Windows/macOS/Linux installers into dist/
```

## 4. Mobile App (PWA & Capacitor)
- **PWA**: Visit the live HTTPS URL on Android Chrome or iOS Safari and install to Home Screen.
- **Native Android Wrapper**: See `.source/app/mobile/README.md` for `npx cap add android` and foreground media playback configuration.

## 5. Cloudflare DNS Configuration (`pinou007.fr`)
Create the following DNS record in Cloudflare for zone `pinou007.fr`:
- **Type:** `CNAME`
- **Name:** `please-enjoy-the-silence-before-the-chaos`
- **Target:** `pinou007.github.io`
- **Proxy status:** `DNS only` (recommended while GitHub provisions TLS certificate, or `Proxied` with SSL/TLS mode set to **Full (strict)** once GitHub Pages TLS is active).
