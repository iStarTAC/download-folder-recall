# Download Folder Recall 0.3.0 — Brave fork

## Changes

- Ported the extension to Chromium Manifest V3 with a module service worker.
- Replaced Firefox-specific WebExtension APIs with `chrome.*` APIs and `contextMenus`.
- Preserved the download-then-move workflow for arbitrary absolute Windows folders.
- Persisted recent page intent, smart-download starts, and pending moves in `chrome.storage.session` for service-worker suspension safety.
- Added a fixed Chromium extension key and native-host allowlist origin.
- Updated the Windows native helper installer for Brave/Chromium native messaging.
- Retained collision-safe native moves and checked cross-volume copy-then-delete behavior.
- Ported the experimental Windows Save As assistant from the Firefox branch to dialogs owned by `brave.exe`.
- Enabled Save As dialog assistance by default; it navigates to the remembered folder but never clicks Save.
- Preserved JSON rule import/export compatibility with the Firefox version.

## Compatibility

- Windows 11
- Brave/Chromium 148 or newer
- Tested against the locally installed Brave build reporting Chromium 158
