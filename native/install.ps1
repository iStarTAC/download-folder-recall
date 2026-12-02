[CmdletBinding()]
param(
    [switch]$SkipBuild,
    [ValidatePattern('^[a-p]{32}$')]
    [string]$ExtensionId = 'fmalpgladfepkgpfnbhkdhhphdgbcbnp'
)
$ErrorActionPreference = 'Stop'
$HostName = 'com.example.smart_download_folder_memory'
$InstallDirectory = Join-Path $env:LOCALAPPDATA 'DownloadFolderRecall'

if (-not $SkipBuild) {
    cargo build --release --manifest-path (Join-Path $PSScriptRoot 'Cargo.toml')
    if ($LASTEXITCODE -ne 0) { throw 'Rust helper build failed.' }
}

New-Item -ItemType Directory -Force -Path $InstallDirectory | Out-Null
$BundledExecutable = Join-Path $PSScriptRoot 'smart-download-native.exe'
$BuiltExecutable = Join-Path $PSScriptRoot 'target\release\smart-download-native.exe'
$Executable = if ($SkipBuild -and (Test-Path -LiteralPath $BundledExecutable)) { $BundledExecutable } else { $BuiltExecutable }
if (-not (Test-Path -LiteralPath $Executable)) { throw "Native helper not found at $Executable" }
Copy-Item -LiteralPath $Executable -Destination (Join-Path $InstallDirectory 'smart-download-native.exe') -Force

$ManifestPath = Join-Path $InstallDirectory "$HostName.json"
$Manifest = @{
    name = $HostName
    description = 'Native helper for Download Folder Recall'
    path = (Join-Path $InstallDirectory 'smart-download-native.exe')
    type = 'stdio'
    allowed_origins = @("chrome-extension://$ExtensionId/")
} | ConvertTo-Json -Depth 4
[System.IO.File]::WriteAllText($ManifestPath, $Manifest, [System.Text.UTF8Encoding]::new($false))

$RegistryPaths = @(
    "HKCU:\Software\BraveSoftware\Brave-Browser\NativeMessagingHosts\$HostName",
    "HKCU:\Software\Google\Chrome\NativeMessagingHosts\$HostName"
)
foreach ($RegistryPath in $RegistryPaths) {
    New-Item -Path $RegistryPath -Force | Out-Null
    Set-Item -Path $RegistryPath -Value $ManifestPath
}
Write-Host "Installed native helper at $InstallDirectory"
Write-Host "Allowed Brave extension ID: $ExtensionId"
Write-Host 'Download Folder Recall helper installed. Restart Brave if it is currently open.'
