[CmdletBinding()]
param([switch]$Install)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$build = Join-Path $root 'dist\pc'
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$node = Join-Path $env:ProgramFiles 'nodejs\node.exe'
$service = Join-Path $build 'companion.mjs'
$tray = Join-Path $build 'WillOsCodex.exe'
$source = Join-Path $PSScriptRoot 'CodexTray.cs'
if (!(Test-Path -LiteralPath $node) -or !(Test-Path -LiteralPath $compiler)) {
    throw 'Install Node.js 24 in Program Files and enable .NET Framework 4.8 before building.'
}
Push-Location -LiteralPath $root
try {
    & $node scripts/pc-bundle.mjs
    if ($LASTEXITCODE -ne 0) {throw 'Unable to package desktop companion.'}
    & $node --check $service
    if ($LASTEXITCODE -ne 0) {throw 'Invalid service bundle.'}
    & $compiler /nologo /target:winexe /platform:x64 /optimize+ /reference:System.Drawing.dll /reference:System.Windows.Forms.dll "/out:$tray" $source
    if ($LASTEXITCODE -ne 0) {throw 'Unable to build tray app.'}
} finally { Pop-Location }
Write-Output 'Built WILL OS Codex for Windows.'
if (!$Install) {return}

$base = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'WILL OS\Codex'
$startup = Join-Path ([Environment]::GetFolderPath('Startup')) 'WILL OS Codex.lnk'
$programs = Join-Path ([Environment]::GetFolderPath('Programs')) 'WILL OS Codex.lnk'
$description = 'WILL OS Codex - private local companion'
$shell = New-Object -ComObject WScript.Shell
foreach ($file in @($startup,$programs)) {
    if (Test-Path -LiteralPath $file) {
        $existing = $shell.CreateShortcut($file)
        if ($existing.Description -ne $description -or !(($existing.TargetPath).StartsWith(($base+'\'),[StringComparison]::OrdinalIgnoreCase))) {
            throw 'An unrelated shortcut already exists. No changes made.'
        }
    }
}
if (Get-Process -Name WillOsCodex -ErrorAction SilentlyContinue) {throw 'Quit WILL OS Codex from the tray before updating.'}
if (Get-NetTCPConnection -LocalPort 4179 -State Listen -ErrorAction SilentlyContinue) {throw 'Port 4179 is already in use.'}
$folder = Join-Path $base ([guid]::NewGuid().ToString('N'))
New-Item -Path $folder -ItemType Directory | Out-Null
foreach ($file in @($tray,$service)) {
    $dest = Join-Path $folder (Split-Path -Leaf $file)
    Copy-Item -LiteralPath $file -Destination $dest
    if ((Get-FileHash -LiteralPath $dest).Hash -ne (Get-FileHash -LiteralPath $file).Hash) {throw 'Copy verification failed.'}
}
$executable = Join-Path $folder 'WillOsCodex.exe'
foreach ($path in @($programs,$startup)) {
    $shortcut = $shell.CreateShortcut($path)
    $shortcut.TargetPath = $executable
    $shortcut.WorkingDirectory = $folder
    $shortcut.Description = $description
    $shortcut.Arguments = ''
    $shortcut.Save()
    if ($shell.CreateShortcut($path).TargetPath -ne $executable) { throw 'Shortcut verification failed.' }
}
# Run the actual sign-in shortcut now to exercise the same entry point.
Start-Process -FilePath $startup -WorkingDirectory $folder -WindowStyle Hidden
for ($i=0; $i -lt 15; $i++) {
    Start-Sleep -Seconds 1
    $listener = Get-NetTCPConnection -LocalPort 4179 -State Listen -ErrorAction SilentlyContinue
    if ($listener) {break}
}
if (!$listener -or $listener.LocalAddress -ne '127.0.0.1') {throw 'Check the WILL OS Codex tray status.'}
$child = Get-CimInstance Win32_Process -Filter ("ProcessId=" + $listener.OwningProcess)
if ((Get-Process -Id $child.ParentProcessId).Path -ne $executable) {throw 'Listener does not belong to this app.'}
Write-Output 'Startup and Start menu shortcuts verified. Companion is ready on loopback.'
