# Checks the Windows part without starting it: the scripts are free of errors, the C# compiles exactly as midway.ps1 compiles it, and the
# small local server gives out only what it should. Needs nothing but Windows. Dota, your settings and a running copy are not touched.
$ErrorActionPreference = 'Stop'
if ($PSVersionTable.PSEdition -eq 'Core') { & "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File $PSCommandPath; exit $LASTEXITCODE }
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path; $app = Join-Path $root 'app'; $script:bad = 0
function Check([string]$what, [bool]$ok, [string]$got = '') { if (-not $ok) { $script:bad++ }; Write-Host ('{0} {1}{2}' -f $(if ($ok) { '  ok  ' } else { ' FAIL ' }), $what, $(if ($ok -or -not $got) { '' } else { "  <- $got" })) }

Write-Host 'Files'
foreach ($f in @(Get-ChildItem -LiteralPath $root -Filter *.bat) + @(Get-ChildItem -LiteralPath $app | Where-Object { $_.Extension -in '.ps1', '.cs' })) {
    # Windows PowerShell 5.1 reads a file without a mark in the old Windows alphabet, and cmd needs Windows line ends
    $t = [Text.Encoding]::GetEncoding(28591).GetString([IO.File]::ReadAllBytes($f.FullName))
    Check "$($f.Name): plain letters only, Windows line ends" ($t -notmatch '[^\x00-\x7f]' -and $t -notmatch '(?<!\r)\n')
    if ($f.Extension -eq '.ps1') { $e = $null; [void][Management.Automation.Language.Parser]::ParseFile($f.FullName, [ref]$null, [ref]$e); Check "$($f.Name): no errors" ($e.Count -eq 0) "$($e | Select-Object -First 1)" }
}

Write-Host 'Promises'
# SECURITY.md: it only watches the game, and it talks to nobody but this computer
$code = @(Get-ChildItem -LiteralPath $app | Where-Object { $_.Extension -in '.ps1', '.cs' } | ForEach-Object { [IO.File]::ReadAllText($_.FullName) }) -join "`n"
function Finds([string]$rx) { return (@([regex]::Matches($code, "(?i)$rx") | ForEach-Object { $_.Value } | Select-Object -Unique) -join ', ') }
$x = Finds '(Read|Write)ProcessMemory|\bOpenProcess|CreateRemoteThread|SendInput|SendKeys|mouse_event|keybd_event|(Post|Send)Message[AW]?\(|SetCursorPos|SetWindowsHookEx'; Check 'no memory of the game, no keys, no clicks' (-not $x) $x
$x = Finds 'WebClient|HttpClient|WebRequest|Invoke-RestMethod|Download(File|String)|Start-BitsTransfer|https?://(?!localhost\b)[^\s"'']+'; Check 'no internet' (-not $x) $x

Write-Host 'C#'
# the very lines of midway.ps1, so that a new file or reference is tested too
$lines = @([IO.File]::ReadAllLines((Join-Path $app 'midway.ps1')) | Where-Object { $_ -match '^\s*Add-Type -(AssemblyName PresentationFramework|Path)' })
try { foreach ($l in $lines) { Invoke-Expression $l }; Check "compiles ($($lines.Count) steps)" ($lines.Count -ge 3 -and [bool]('Midway.Overlay' -as [type]) -and [bool]('Midway.Gate' -as [type])) } catch { Check 'compiles' $false $_.Exception.Message; exit 1 }

Write-Host 'Local server'
$dir = Join-Path ([IO.Path]::GetTempPath()) ('midway-scout-test-' + [guid]::NewGuid().ToString('N')); foreach ($d in 'img', 'window') { [void](New-Item -ItemType Directory -Path (Join-Path $dir $d)) }
$key = [guid]::NewGuid().ToString('N')
try {
    foreach ($f in 'index.html', 'guide.html', 'data.json', 'midway.ps1', 'Server.cs', 'img\i_blink.png') { Copy-Item -LiteralPath (Join-Path $app $f) -Destination (Join-Path $dir $f) }
    [IO.File]::WriteAllText((Join-Path $dir 'feed-key.txt'), $key); [IO.File]::WriteAllText((Join-Path $dir 'window\private.txt'), 'x'); [IO.File]::WriteAllText((Join-Path $dir 'log.txt'), "10:00:00 Problem: C:\Users\Some Body\Games\app is missing")
    $l = New-Object Net.Sockets.TcpListener([Net.IPAddress]::Loopback, 0); $l.Start(); $port = $l.LocalEndpoint.Port; $l.Stop()
    [Midway.Server]::Start($dir, $port, $key); $me = "http://localhost:$port"
    function Ask([string]$path, [string]$body, [string]$from, [string]$as) {
        $q = [Net.HttpWebRequest][Net.WebRequest]::Create($me + $path); $q.Proxy = $null; $q.Timeout = 8000; if ($as) { $q.Host = $as }; if ($from) { $q.Headers['Origin'] = $from }
        try {
            if ($body) { $q.Method = 'POST'; $b = [Text.Encoding]::UTF8.GetBytes($body); $q.ContentLength = $b.Length; $s = $q.GetRequestStream(); $s.Write($b, 0, $b.Length); $s.Close() }
            $r = $q.GetResponse()
        } catch { $r = $_.Exception.GetBaseException().Response; if (-not $r) { return @{ Code = 0; Type = ''; Text = $_.Exception.Message } } }
        $t = (New-Object IO.StreamReader($r.GetResponseStream(), [Text.Encoding]::UTF8)).ReadToEnd(); $o = @{ Code = [int]$r.StatusCode; Type = $r.ContentType; Text = $t }; $r.Close(); return $o
    }
    $r = Ask '/'; Check 'gives the page' ($r.Code -eq 200 -and $r.Text -match '<title>Midway Scout</title>') $r.Code
    $r = Ask '/data.json'; Check 'gives the data' ($r.Code -eq 200 -and $r.Text[0] -eq '[') $r.Code
    $r = Ask '/guide.html'; Check 'gives the reference page' ($r.Code -eq 200) $r.Code
    $r = Ask '/img/i_blink.png'; Check 'gives a picture' ($r.Code -eq 200 -and $r.Type -eq 'image/png') $r.Code
    foreach ($p in '/feed-key.txt', '/log.txt', '/midway.ps1', '/Server.cs', '/window/private.txt', '/img/none.png', '/img/..%2ffeed-key.txt', '/img/..%5cfeed-key.txt', '/anything') { $r = Ask $p; Check "does not give $p" ($r.Code -ne 200 -and $r.Text -notmatch $key) $r.Code }
    $r = Ask '/log'; Check 'the log for a problem report hides the Windows user name' ($r.Code -eq 200 -and $r.Text -match '\\Users\\\(name\)' -and $r.Text -notmatch 'Some Body') $r.Text
    foreach ($p in '/', '/state', '/log') { $r = Ask $p '' 'https://example.com'; Check "refuses another website: $p" ($r.Code -eq 403) $r.Code }
    $r = Ask '/state' '' '' 'example.com'; Check 'refuses another name for this computer' ($r.Code -in 400, 403, 404) $r.Code
    $feed = '{"map":{"matchid":"1"},"player":{"gold":321},"auth":{"token":"KEY"}}'
    $r = Ask '/gsi' $feed; Check 'refuses a game feed without the key' ($r.Code -eq 403) $r.Code
    $r = Ask '/gsi' $feed.Replace('KEY', $key); $s = Ask '/state'; Check 'takes the game feed with the key, and never repeats the key' ($r.Code -eq 200 -and $s.Text -match '"gold":321' -and $s.Text -notmatch $key) "$($r.Code)"
    $other = '{"auth":{"token":"wrong"},"comment":"KEY"}'
    foreach ($path in '/gsi', '/map') {
        $r = Ask $path $other.Replace('KEY', $key); Check "requires the auth token in its own field: $path" ($r.Code -eq 403) $r.Code
    }
    $r = Ask '/gsi' ($feed.Replace('KEY', $key) + 'broken')
    $s = Ask '/state'; Check 'bad input leaves the last good feed readable' ($r.Code -eq 403 -and $s.Text -match '"gold":321') $r.Code
    $map = '{"map":{"matchid":"7"},"minimap":{"o1":{"image":"minimap_herocircle_self","name":"PlayerName","unitname":"npc_dota_hero_axe","visionrange":1800,"xpos":-123,"ypos":456}},"auth":{"token":"KEY"}}'
    $r = Ask '/map' $map; Check 'refuses a map feed without the key' ($r.Code -eq 403) $r.Code
    $r = Ask '/map' $map.Replace('KEY', $key); $s = Ask '/state'; Check 'keeps heroes from the map feed, no player names and no positions' ($r.Code -eq 200 -and $s.Text -match '\["axe",1,1\]' -and $s.Text -notmatch 'PlayerName|xpos|-123') $s.Text
    $r = Ask '/advice' "O`t1`t0" 'https://example.com'; Check 'refuses advice from another website' ($r.Code -eq 403 -and [Midway.Server]::Advice -eq '') $r.Code
    $r = Ask '/advice' "O`t1`t0" $me; Check 'takes advice from its own page' ($r.Code -eq 200 -and [Midway.Server]::Advice -eq "O`t1`t0") $r.Code
}
finally { try { [Midway.Server]::Stop() } catch { }; Remove-Item -LiteralPath $dir -Recurse -Force -ErrorAction SilentlyContinue }
if ($script:bad) { Write-Host "FAILED: $script:bad"; exit 1 }
Write-Host 'windows: all good'; exit 0
