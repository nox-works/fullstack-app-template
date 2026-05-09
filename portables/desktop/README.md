# Desktop App — Tauri v2

Wraps your deployed web app into a downloadable native desktop app.

## Prerequisites

- Rust toolchain: https://rustup.rs
- Node.js 18+
- OS-specific: WebView2 (Windows, built-in), WebKit (macOS, built-in), webkit2gtk (Linux)

## Setup

1. **Replace APP_URL** in `src/index.html` with your live web app URL:
   ```html
   <iframe src="https://your-app.vercel.app" ...>
   ```

2. **Update app name** in `src-tauri/tauri.conf.json`:
   - `productName`: "Your App Name"
   - `identifier`: "com.yourapp.desktop"

3. **Generate icons** (optional):
   ```bash
   npm run icon
   ```

## Build

```bash
npm install
npm run build
```

Output: `src-tauri/target/release/bundle/` — `.msi` (Windows), `.dmg` (macOS), `.AppImage` (Linux)

## Dev

```bash
npm run dev
# Opens a dev window pointed at the configured URL
```
