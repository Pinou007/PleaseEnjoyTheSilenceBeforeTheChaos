# User & Developer Manual

## Adding Sounds (Local Files or External URLs)
1. **Local Files**: Drop any `.mp3`, `.wav`, `.ogg`, `.opus`, `.m4a`, `.aac`, `.flac`, or `.webm` file into `song/` and run `node tools/generate-manifest.mjs`.
2. **External URLs**: Add direct audio links (one per line, or `Title | https://...`) to `sounds-urls.txt`. The site loads `sounds-urls.txt` automatically at runtime.

## Running Local Preview & Tests
```powershell
node --test tools/test-sync.mjs
node tools/dev-server.mjs
```

## Building Native Applications
- **Windows `.exe` Installer**: `cd app/desktop && npm install && npm run build:win`
- **Linux Package**: `cd app/desktop && npm run build:linux`
- **Android `.apk`**: See `app/mobile/` (`npx cap sync android && ./gradlew assembleDebug` / `assembleRelease`).
