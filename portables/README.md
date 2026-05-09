# Portables — Native Wrappers for Web Starter

Wrap your deployed web app into downloadable desktop and mobile apps.

## Folder Structure

- `desktop/` — Tauri v2 app (Windows/macOS/Linux binary, ~5MB)
- `mobile/` — Capacitor app (iOS/Android via WebView)

## How It Works

1. Deploy your web starter to Vercel (get your live URL)
2. Set that URL in each wrapper's config
3. Build the native binary/app
4. Distribute: direct download, app stores, or sideload

## Prerequisites

- **Desktop**: Rust toolchain + system webview (built-in)
- **Mobile**: Node.js + Android Studio (for Android) or Xcode (for iOS)

## Quick Start

```bash
# Desktop
cd desktop
npm run build    # produces installer in src-tauri/target/release

# Mobile
cd mobile
npm run build    # syncs web + opens native IDE for building
```
