@echo off
setlocal
cd /d "%~dp0"
title WILL OS - First sign-in
echo Sign in to The Sanctuary at https://will-os.limziwei2004.workers.dev/app
echo The one-time setup code is private. Use it only on that address.
echo Keep it out of chat and screenshots. Copy the entire line below.
powershell.exe -NoProfile -NonInteractive -Command "$env:PSModulePath=$PSHOME+'/Modules'; $ErrorActionPreference='Stop'; try { $data=Get-Content -Raw -LiteralPath '.will-local\activation.dpapi'; $key=ConvertTo-SecureString -String ($data.Trim()); $proof=[System.Net.NetworkCredential]::new('',$key).Password; if ($proof -cnotmatch '^[0-9]{13}[.][a-zA-Z0-9_-]{86}$') {throw 'Invalid'}; Write-Host ''; Write-Host $proof; Write-Host '' } catch {Write-Host 'Use the original installation and Windows account to open this code.'; exit 1}"
echo Close this window after setup. The code stops working after the first sign-in.
pause
cls
endlocal
