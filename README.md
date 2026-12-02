# Download Folder Recall for Brave

A Windows-focused Chromium Manifest V3 extension that remembers download directories by page identity and opens Brave's Save As dialog in the remembered absolute folder.

![Download Folder Recall icon](extension/icons/icon-128.png)

Brave's extension API cannot seed Save As with an arbitrary absolute path. The native helper supplies that missing behavior through narrowly scoped Windows dialog assistance. Download-then-move remains available as the context-menu fallback. See [the Chromium feasibility assessment](docs/feasibility.md).

## Behavior

- Save As dialog assistance is enabled by default for recognized GitHub and Nexus Mods download links.
- The helper waits for one new Save As dialog owned by `brave.exe`, navigates it to the mapped folder, and leaves the final Save action to the user.
- Brave must have **Ask where to save each file before downloading** enabled.
- After a normal download completes, the extension learns the chosen directory from Brave's download record.
- GitHub URLs normalize to an `owner/repository` identity when that information is available.
- Nexus Mods pages normalize to the game slug.
- The toolbar popup can create or update a mapping with the native Windows folder picker.
- **Download link to remembered folder** downloads once through Brave and moves the completed file to the mapped absolute directory.
- Download-then-move remains available from the context menu and as an optional left-click fallback when dialog assistance is disabled.
- Modifier-key clicks keep normal Brave behavior.
- Exact URL, GitHub repository, Nexus game, prefix, wildcard, and hostname rules are supported.
- Destination collisions are uniquified; existing files are never overwritten.
- Manifest V3 in-progress state is stored in `chrome.storage.session`, so service-worker suspension does not lose pending moves.

## Requirements

- Windows 11
- Brave based on Chromium 148 or newer (the installed build is Chromium 158)
- Rust toolchain, only when building the helper from source

## Install for development

1. Build and register the native helper:

   ```powershell
   Set-ExecutionPolicy -Scope Process Bypass
   .\native\install.ps1
   ```

2. Open `brave://extensions`.
3. Enable **Developer mode**.
4. Choose **Load unpacked** and select this repository's `extension` directory.
5. Confirm the loaded extension ID is `fmalpgladfepkgpfnbhkdhhphdgbcbnp`.
6. Restart Brave after installing the native helper.

The manifest contains a fixed public key so an unpacked installation keeps the extension ID expected by the native-host allowlist. If Brave reports a different ID, reinstall the helper with that ID:

```powershell
.\native\install.ps1 -ExtensionId '<32-character-extension-id>'
```

## Use

1. Download normally and choose a destination. When the download completes, the extension learns that folder for the detected page identity.
2. Open the toolbar popup to review or change the current mapping.
3. In `brave://settings/downloads`, enable **Ask where to save each file before downloading**.
4. On a future recognized download link, click normally. The Save As dialog should open in the remembered folder.
5. The context-menu command **Download link to remembered folder** remains available as a download-then-move fallback.

Dialog assistance is the default. The helper changes the folder but never clicks **Save**. Disable it under **Manage rules** to use optional left-click download-then-move interception instead.

## Import rules from Firefox

The Firefox and Brave forks use the same JSON rule format:

1. In Firefox, open **Download Folder Recall → Manage rules → Export JSON**.
2. In Brave, open **Download Folder Recall → Manage rules**.
3. Under **Backup**, choose **Import JSON** and select the exported file.

Mappings, disabled sites, and compatible settings are imported. Brave enables Save As dialog assistance after import, even when the Firefox export came from a version where that setting was absent or disabled.

## Tests

```powershell
npm test
npm run check
cargo test --manifest-path .\native\Cargo.toml
```

For extension debugging, select **Service worker** under the unpacked extension in `brave://extensions`.

The helper is registered for Brave under:

`HKCU\Software\BraveSoftware\Brave-Browser\NativeMessagingHosts\com.example.smart_download_folder_memory`

It is also registered in Chrome's compatible Windows native-messaging location because Brave builds may consult that location:

`HKCU\Software\Google\Chrome\NativeMessagingHosts\com.example.smart_download_folder_memory`

Uninstall it with:

```powershell
.\native\uninstall.ps1
```

## Safety properties

- Dialog assistance targets only one newly appeared, visible `#32770` dialog owned by `brave.exe`.
- It verifies that the focused control is an address-area edit field before inserting the path.
- It navigates to the folder but never clicks **Save**.
- Smart moves require the explicit context-menu action or the opt-in recognized-link interception.
- The destination must already exist and be a directory.
- Failed moves leave the Brave-downloaded source file in place.
- Cross-volume moves use checked copy-then-delete behavior.
- Private downloads are not automatically learned.
- Mappings remain local; there is no telemetry or external service.

## Known limitations

- Dialog assistance is Windows UI automation, not a supported Chromium API, and may require updates if Brave or Windows changes the native dialog.
- Only recognized direct GitHub and Nexus Mods links are assisted automatically.
- If more than one new Brave dialog appears, assistance cancels rather than guessing.
- The download history retains the staging path after a native move; extensions cannot rewrite the record to the final path.
- Opaque CDN URLs require recognizable page/referrer context or a custom rule.
- Referrers may be missing, and redirect chains are not fully exposed.
- Browser updates can change download metadata behavior, so GitHub/Nexus authenticated flows require manual browser testing.
