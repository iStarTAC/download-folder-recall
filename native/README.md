# Download Folder Recall Windows helper for Brave

The helper is a Chromium native-messaging application used for Save As folder assistance, the Windows folder picker, directory checks, and authorized post-download file moves. It is not a service. Ordinary requests are short-lived; dialog assistance keeps one native port open for up to 10 seconds while waiting for Brave's Save As dialog.

## Install a release build

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\install.ps1 -SkipBuild
```

The installer copies the helper to `%LOCALAPPDATA%\DownloadFolderRecall`, writes a Chromium native-host manifest with the allowed Brave extension origin, and registers it for the current user. Administrator access is not required.

The default extension ID is fixed by `extension/manifest.json`. A different unpacked ID can be supplied explicitly:

```powershell
.\install.ps1 -SkipBuild -ExtensionId '<32-character-extension-id>'
```

## Build from source

```powershell
cargo test --manifest-path .\Cargo.toml
cargo build --release --manifest-path .\Cargo.toml
.\install.ps1
```

## Uninstall

```powershell
.\uninstall.ps1
```
