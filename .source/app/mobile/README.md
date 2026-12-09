# Mobile Background App (PWA + Capacitor Native Wrapper)

## Option 1 — Instant Install via PWA (Android & iOS)
1. Open `https://please-enjoy-the-silence-before-the-chaos.pinou007.fr` on your phone.
2. On Android Chrome, tap **Install App** (or Browser Menu → **Add to Home screen**).
3. On iOS Safari, tap **Share** → **Add to Home Screen**.
4. The Service Worker caches the sound arsenal and uses a silent `MediaSession` keepalive stream to maintain playback.

## Option 2 — Native Android / iOS Wrapper (Capacitor)
```bash
cd .source/app/mobile
npm install
npx cap add android
npx cap sync
npx cap open android
```

### Android Background Playback Notes
In Android Studio (`AndroidManifest.xml`), declare background audio permissions so Android does not suspend WebView audio when the screen locks:
- `android.permission.WAKE_LOCK`
- `android.permission.FOREGROUND_SERVICE`
- `android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK`
- `android:usesCleartextTraffic="false"`
