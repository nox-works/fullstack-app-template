import { Capacitor } from "@capacitor/core";

// Capacitor loads the URL from capacitor.config.json > server.url
// No additional setup needed — the web app runs inside the native WebView.
// Splash screen, back button, and status bar are handled by Capacitor plugins.

console.log(`Running on: ${Capacitor.getPlatform()}`);
