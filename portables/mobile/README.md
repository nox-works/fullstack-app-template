# Mobile App — Capacitor v7

Wraps your deployed web app into downloadable iOS and Android apps.

## Prerequisites

- Node.js 18+
- **Android**: Android Studio + Android SDK
- **iOS**: Xcode (macOS only)

## Setup

1. **Set your web app URL** in `capacitor.config.json`:
   ```json
   "server": { "url": "https://your-app.vercel.app" }
   ```

2. **Update app name/ID** in `capacitor.config.json`:
   - `appId`: "com.yourapp.mobile"
   - `appName`: "Your App"

## Build

```bash
npm install
npm run build     # builds web assets + syncs to native projects
```

### Android

```bash
npm run android   # opens Android Studio
# Then: Build > Build Bundle(s) / APK(s)
```

### iOS

```bash
npm run ios       # opens Xcode
# Then: Product > Archive
```

## Notes

- The WebView loads your live web app URL — updates deploy via web, no app store review needed for content changes.
- For native push notifications, camera, etc., add Capacitor plugins as needed.
