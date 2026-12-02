# Chromium Manifest V3 feasibility assessment

Research date: 28 November 2026.

## Conclusion

Brave's Chromium download API provides `downloads.onDeterminingFilename`, which Firefox lacks, but it does not solve this project's central requirement. A suggested filename must remain relative to Brave's configured Downloads directory. Absolute paths and `..` traversal are rejected. Consequently, Chromium can route into Downloads subfolders but cannot open Save As at or download directly to an arbitrary remembered folder such as `D:\Mods\Game`.

The default method is an opt-in-at-installation Windows dialog assistant, enabled in extension settings by default:

1. Before replaying a recognized download click, the extension opens a long-lived native-messaging port.
2. The helper records the existing visible Save As dialogs owned by `brave.exe` and reports that it is armed.
3. The extension replays the click so Brave opens Save As.
4. The helper accepts exactly one newly appeared Brave dialog, verifies the focused address control, inserts the mapped absolute folder, and presses Enter to navigate. It never clicks Save.

The explicit context-menu command retains the safer download-then-move fallback.

## Chromium capabilities and consequences

| Capability | Consequence |
|---|---|
| `downloads.onCreated` and `downloads.onChanged` | The extension can associate a download with page context and act after successful completion. |
| `DownloadItem.filename` is absolute | A user-selected normal download folder can be learned after completion. |
| `downloads.onDeterminingFilename` | It can suggest only a path relative to the default Downloads directory, so it is not used for arbitrary remembered folders. |
| `downloads.download({saveAs})` | It can open Save As, but `filename` remains Downloads-relative. It cannot seed an arbitrary absolute folder. |
| `storage.session` | Pending moves and recent click context survive Manifest V3 service-worker suspension. |
| `nativeMessaging` | It does not provide a dialog API, but it can coordinate a separate Windows UI-assistance helper. A connected native port also keeps the MV3 service worker alive while waiting. |
| Manifest V3 service worker | Global variables are disposable; correctness-critical state must be persisted. |
| Promise-returning `runtime.onMessage` listeners | Native from Chromium 148; the manifest declares that minimum version. |

Primary references:

- [Chrome downloads API](https://developer.chrome.com/docs/extensions/reference/api/downloads)
- [Extension service-worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle/)
- [Chrome native messaging](https://developer.chrome.com/docs/extensions/develop/concepts/native-messaging)

## Security and data-loss properties

- Dialog assistance checks the dialog class, owning `brave.exe` process, visibility, foreground state, and address-field location before changing text.
- It accepts exactly one newly appeared dialog and cancels on ambiguity.
- It navigates folders but never confirms the Save action.
- Normal completed downloads are still used for learning and are never moved.
- A smart move is tied to an explicit action or opt-in recognized direct link.
- Existing destination files are never overwritten.
- If a same-volume rename fails, cross-volume fallback copies to a newly created file, flushes it, verifies the byte count, and only then removes the source.
- A failed helper call leaves the staged browser download in place.
- The native host allows only the fixed Chromium extension origin.
- No code injection, dialog hooks, telemetry, or remote service is used; the assistant uses foreground-window checks and Windows input/messages.

## Remaining limitations

- Brave's download history continues to show the staging path after a successful move.
- Windows or Brave dialog changes can break the assistant because it is UI automation rather than a supported Chromium capability.
- Automatic dialog assistance is limited to recognized GitHub and Nexus Mods direct-download links.
- Opaque download URLs may not reveal the originating repository or game.
- Referrers can be empty or suppressed.
- Competing download-management extensions may intercept or replace the same downloads.
