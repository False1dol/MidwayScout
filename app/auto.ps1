# Starts Midway Scout by itself when Dota opens. Windows starts this script when you sign in, through a small shortcut in
# your Startup folder. It only looks whether Dota is running. AUTOSTART.bat switches it on and off.
param([switch]$Switch)
$ErrorActionPreference = 'Stop'
$app = Split-Path -Parent $MyInvocation.MyCommand.Path
$ps = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$startup = [Environment]::GetFolderPath('Startup')
$link = Join-Path $startup 'Midway Scout.lnk'
$oldLink = Join-Path $startup 'Madsight.lnk'
$before = Join-Path $startup 'Midway live guide.lnk' # its name before version 1.0
$run = '-NoLogo -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "{0}"' -f (Join-Path $app 'auto.ps1')

if ($Switch) {
    $shell = New-Object -ComObject WScript.Shell
    $found = @($link, $oldLink, $before | Where-Object { Test-Path -LiteralPath $_ })
    # only a shortcut to this very folder means that it is on. Any other one is from an older copy, or from before this folder was moved
    $on = @($found | Where-Object { $shell.CreateShortcut($_).Arguments -eq $run }).Count -gt 0
    foreach ($f in $found) { Remove-Item -LiteralPath $f }
    try { $e = [System.Threading.EventWaitHandle]::OpenExisting('MidwayLiveAutoStop'); [void]$e.Set(); $e.Dispose() } catch { }
    if ($on) { Write-Host 'Off. Midway Scout no longer starts by itself. Use START.bat.'; exit 0 }
    # the one that watched until now needs a moment to end. While it is there, a new one would stop at once
    for ($i = 0; $i -lt 40; $i++) { $m = $null; if (-not [System.Threading.Mutex]::TryOpenExisting('MidwayLiveAuto', [ref]$m)) { break }; $m.Dispose(); Start-Sleep -Milliseconds 250 }
    $s = $shell.CreateShortcut($link)
    $s.TargetPath = $ps; $s.Arguments = $run; $s.WorkingDirectory = $app; $s.WindowStyle = 7; $s.Description = 'Starts Midway Scout when Dota 2 opens'
    $icon = Join-Path $app 'madsight.ico'; if (Test-Path -LiteralPath $icon) { $s.IconLocation = "$icon,0" }
    $s.Save()
    Start-Process -FilePath $ps -ArgumentList $run -WindowStyle Hidden
    if ($found.Count) { Write-Host 'An older copy was set to start by itself. This one takes its place.' }
    Write-Host 'On. Midway Scout starts by itself when Dota opens. Start AUTOSTART.bat again to switch it off.'
    exit 0
}

$first = $false; $mutex = New-Object System.Threading.Mutex($true, 'MidwayLiveAuto', [ref]$first)
if (-not $first) { exit 0 }
$stop = New-Object System.Threading.EventWaitHandle($false, [System.Threading.EventResetMode]::AutoReset, 'MidwayLiveAutoStop')
function Test-Guide { $m = $null; if ([System.Threading.Mutex]::TryOpenExisting('MidwayLiveGuide', [ref]$m)) { $m.Dispose(); return $true }; return $false }
# what this script starts must never open Dota itself, only START.bat does that
$env:MIDWAY_NO_DOTA = '1'
$was = $false
do {
    $now = $false; foreach ($p in [System.Diagnostics.Process]::GetProcessesByName('dota2')) { $now = $true; $p.Dispose() }
    # once each time Dota opens: when you close the side window during a game it stays closed
    if ($now -and -not $was -and -not (Test-Guide)) {
        try { Start-Process -FilePath $ps -ArgumentList ('-NoLogo -NoProfile -STA -ExecutionPolicy Bypass -File "{0}"' -f (Join-Path $app 'midway.ps1')) -WindowStyle Minimized } catch { }
    }
    $was = $now
} while (-not $stop.WaitOne(3000))
