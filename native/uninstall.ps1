[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$HostName = 'com.example.smart_download_folder_memory'
$RegistryPaths = @(
    "HKCU:\Software\BraveSoftware\Brave-Browser\NativeMessagingHosts\$HostName",
    "HKCU:\Software\Google\Chrome\NativeMessagingHosts\$HostName"
)
$InstallDirectory = Join-Path $env:LOCALAPPDATA 'DownloadFolderRecall'
foreach ($RegistryPath in $RegistryPaths) {
    if (Test-Path -LiteralPath $RegistryPath) { Remove-Item -LiteralPath $RegistryPath -Recurse -Force }
}
if (Test-Path -LiteralPath $InstallDirectory) { Remove-Item -LiteralPath $InstallDirectory -Recurse -Force }
Write-Host 'Download Folder Recall native helper uninstalled.'
