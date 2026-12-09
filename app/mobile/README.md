# Mobile Application (Android .apk)

Native Android Capacitor wrapper pointing to the live synchronized chaos stream with background playback permissions (`WAKE_LOCK`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`) and autoplay enabled in WebView.

## Build APK Locally
```powershell
cd app/mobile
npm install
npx cap sync android
cd android
.\gradlew.bat assembleDebug
```
