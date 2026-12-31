# Midway Scout. Starts everything: Dota's game feed, the screen reader, the side window and the overlay.
# It only reads: the official game feed and pictures of the screen. It never sends input to the game.
# Before version 1.0 this was called Midway live guide. The names that other copies must agree on have stayed: the two files
# in Dota's folder, the locks that keep two copies from running at once, and what the side window saves.
param([switch]$Remove)
$ErrorActionPreference = 'Stop'
$app = Split-Path -Parent $MyInvocation.MyCommand.Path
$log = Join-Path $app 'log.txt'
function Say([string]$t) { Write-Host $t; if ($Remove) { return }; try { Add-Content -LiteralPath $log -Value ("{0:HH:mm:ss} {1}" -f (Get-Date), $t) -Encoding UTF8 } catch { } }

$first = $false
$mutex = New-Object System.Threading.Mutex($true, 'MidwayLiveGuide', [ref]$first)
if (-not $first) { if ($Remove) { Say 'Midway Scout is still running. Close its side window first, then start REMOVE.bat again.' } else { Say 'Midway Scout is already running.' }; Start-Sleep -Seconds 3; exit 0 }

if (-not $Remove) { try { Set-Content -LiteralPath $log -Value ("Started {0:yyyy-MM-dd HH:mm}, Windows {1}, PowerShell {2}" -f (Get-Date), [Environment]::OSVersion.Version, $PSVersionTable.PSVersion) -Encoding UTF8 } catch { } }
$sys = @{ cfg = 'no'; option = 'unknown'; ocr = 'starting'; black = $false; dota = $false; note = ''; game = '' }
function Send-Sys { [Midway.Server]::SetSys(($sys | ConvertTo-Json -Compress)) }

function Find-Steam {
    foreach ($k in 'HKCU:\Software\Valve\Steam', 'HKLM:\SOFTWARE\WOW6432Node\Valve\Steam') {
        try { $v = Get-ItemProperty -Path $k; foreach ($p in $v.SteamPath, $v.InstallPath) { if ($p -and (Test-Path -LiteralPath $p)) { return $p.Replace('/', '\') } } } catch { }
    }
    return $null
}
function Find-Dota([string]$steam) {
    $libs = @($steam); $vdf = Join-Path $steam 'steamapps\libraryfolders.vdf'
    if (Test-Path -LiteralPath $vdf) { foreach ($m in [regex]::Matches([IO.File]::ReadAllText($vdf), '"path"\s+"([^"]+)"')) { $libs += $m.Groups[1].Value.Replace('\\', '\') } }
    foreach ($l in $libs) { $d = Join-Path $l 'steamapps\common\dota 2 beta\game\dota'; if (Test-Path -LiteralPath $d) { return $d } }
    return $null
}

if ($Remove) {
    # REMOVE.bat: takes away the files in Dota's folder, the shortcut that starts it, and everything it wrote next to itself
    $list = @(); $steam = Find-Steam; $dota = $null
    if ($steam) { $dota = Find-Dota $steam }
    if ($dota) { foreach ($n in 'guide', 'map') { $list += Join-Path $dota "cfg\gamestate_integration\gamestate_integration_midway_live_$n.cfg" } }
    foreach ($n in 'Midway Scout', 'Madsight', 'Midway live guide') { $list += Join-Path ([Environment]::GetFolderPath('Startup')) "$n.lnk" }
    foreach ($n in 'window', 'feed-key.txt', 'shop-look.txt', 'log.txt') { $list += Join-Path $app $n }
    $list = @($list | Where-Object { Test-Path -LiteralPath $_ })
    if (-not $dota) { Write-Host 'Dota was not found through Steam, so its folder was not checked.' }
    if ($list.Count -eq 0) { Write-Host 'Nothing to remove. You can delete this folder.'; exit 0 }
    Write-Host 'This will be deleted:'; $list | ForEach-Object { Write-Host "  $_" }
    if ((Read-Host 'Type yes to delete') -ne 'yes') { Write-Host 'Nothing was deleted.'; exit 0 }
    $left = 0
    try { $e = [System.Threading.EventWaitHandle]::OpenExisting('MidwayLiveAutoStop'); [void]$e.Set(); $e.Dispose() } catch { }
    foreach ($f in $list) { try { Remove-Item -LiteralPath $f -Recurse -Force } catch { $left++; Write-Host "Could not delete $f" } }
    if ($left -eq 0) { Write-Host 'Done. You can delete this folder now.' }
    exit 0
}

try {
    Add-Type -AssemblyName PresentationFramework, PresentationCore, WindowsBase, System.Drawing, System.Xaml, System.Runtime.WindowsRuntime
    Add-Type -Path (Join-Path $app 'Server.cs') -ReferencedAssemblies System, System.Core, System.Web.Extensions
    Add-Type -Path (Join-Path $app 'Win.cs'), (Join-Path $app 'Gate.cs') -ReferencedAssemblies System, System.Core, PresentationFramework, PresentationCore, WindowsBase, System.Drawing, System.Xaml
    [void][Midway.Native]::SetProcessDPIAware()

    # --- the page and the receiver for the game feed ---
    $port = 41873
    $keyFile = Join-Path $app 'feed-key.txt'
    $key = if (Test-Path -LiteralPath $keyFile) { ([IO.File]::ReadAllText($keyFile)).Trim() }
    if ($key -notmatch '^[0-9a-f]{32}$') { $key = [guid]::NewGuid().ToString('N'); [IO.File]::WriteAllText($keyFile, $key) }
    [Midway.Server]::Start($app, $port, $key)
    Send-Sys

    # --- tell Dota to send its feed, and start Dota with the option the feed needs ---
    $new = $false; $steam = Find-Steam; $dota = $null
    if ($steam) { $dota = Find-Dota $steam }
    if ($dota) {
        $dir = Join-Path $dota 'cfg\gamestate_integration'
        [void][IO.Directory]::CreateDirectory($dir)
        $file = Join-Path $dir 'gamestate_integration_midway_live_guide.cfg'
        $cfg = @"
"Midway live guide"
{
    "uri"       "http://localhost:$port/gsi"
    "timeout"   "5.0"
    "buffer"    "0.1"
    "throttle"  "0.3"
    "heartbeat" "5.0"
    "auth" { "token" "$key" }
    "data"
    {
        "provider"  "1"
        "map"       "1"
        "player"    "1"
        "hero"      "1"
        "abilities" "1"
        "items"     "1"
    }
}
"@
        if (-not (Test-Path -LiteralPath $file) -or [IO.File]::ReadAllText($file) -ne $cfg) { [IO.File]::WriteAllText($file, $cfg); $new = $true }
        # a second, slower feed: who is on the map (that also tells who is being watched) and what is bought. Dota reads it at its next start
        $file2 = Join-Path $dir 'gamestate_integration_midway_live_map.cfg'
        $cfg2 = $cfg.Replace('"Midway live guide"', '"Midway live map"').Replace('/gsi"', '/map"').Replace('"throttle"  "0.3"', '"throttle"  "1.0"') -replace '(?s)"provider"  "1".*?"items"     "1"', ('"map"       "1"' + [Environment]::NewLine + '        "minimap"   "1"' + [Environment]::NewLine + '        "events"    "1"')
        if (-not (Test-Path -LiteralPath $file2) -or [IO.File]::ReadAllText($file2) -ne $cfg2) { [IO.File]::WriteAllText($file2, $cfg2) }
        $sys.cfg = 'ok'
        # when Dota was last updated, to show next to the age of the ratings
        try {
            $m = [regex]::Match([IO.File]::ReadAllText((Join-Path $dota '..\..\..\..\appmanifest_570.acf')), '"LastUpdated"\s+"(\d+)"')
            if ($m.Success) { $sys.game = [DateTimeOffset]::FromUnixTimeSeconds([long]$m.Groups[1].Value).LocalDateTime.ToString('yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture) }
        } catch { }
        $running = @(Get-CimInstance Win32_Process -Filter "Name='dota2.exe'" -ErrorAction SilentlyContinue)
        if ($running.Count -eq 0 -and $env:MIDWAY_NO_DOTA) { $sys.option = 'ok'; Say 'Dota is closed. Not starting it.' }
        elseif ($running.Count -eq 0) {
            Say 'Starting Dota 2 with its game feed switched on.'
            Start-Process -FilePath (Join-Path $steam 'steam.exe') -ArgumentList '-applaunch', '570', '-gamestateintegration'
            $sys.option = 'ok'
        }
        elseif ($new -or ($running[0].CommandLine -and $running[0].CommandLine -notmatch 'gamestateintegration')) { $sys.option = 'restart'; Say 'Dota is already open without its game feed. Close Dota, then start START.bat again.' }
        else { $sys.option = 'ok' }
    }
    else { Say 'Dota 2 was not found through Steam. The game feed is off, only the screen is read.' }

    # --- Windows' own text recognition ---
    [void][Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime]
    [void][Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics, ContentType = WindowsRuntime]
    [void][Windows.Graphics.Imaging.SoftwareBitmap, Windows.Graphics, ContentType = WindowsRuntime]
    [void][Windows.Globalization.Language, Windows.Globalization, ContentType = WindowsRuntime]
    [void][Windows.Storage.Streams.IRandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime]
    $asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
    function Await($op, [Type]$type) { $t = $asTask.MakeGenericMethod($type).Invoke($null, @($op)); [void][Midway.Wait]::For($t, 8000); return $t.Result }
    $engine = $null
    foreach ($l in 'en-US', 'en-GB') { if (-not $engine) { try { $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage((New-Object Windows.Globalization.Language $l)) } catch { } } }
    if (-not $engine) { $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages() }
    # one reader for each picture, so that several can work side by side
    $engines = @(); if ($engine) { $engines = @($engine) + @(1..3 | ForEach-Object { [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($engine.RecognizerLanguage) }) }
    if ($engine) { $sys.ocr = 'ok'; Say ("Screen reader: {0}" -f $engine.RecognizerLanguage.LanguageTag) } else { $sys.ocr = 'missing'; Say 'Windows has no text recognition language installed.' }

    function Read-Picture([byte[]]$bmp) {
        $ms = New-Object System.IO.MemoryStream(, $bmp)
        try {
            $ras = [System.IO.WindowsRuntimeStreamExtensions]::AsRandomAccessStream($ms)
            $dec = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($ras)) ([Windows.Graphics.Imaging.BitmapDecoder])
            $soft = Await ($dec.GetSoftwareBitmapAsync([Windows.Graphics.Imaging.BitmapPixelFormat]::Bgra8, [Windows.Graphics.Imaging.BitmapAlphaMode]::Premultiplied)) ([Windows.Graphics.Imaging.SoftwareBitmap])
            try { return Await ($engine.RecognizeAsync($soft)) ([Windows.Media.Ocr.OcrResult]) } finally { $soft.Dispose() }
        }
        finally { $ms.Dispose() }
    }
    # Reads several parts of one moment side by side. Rows of left, top, right, bottom, width; gives Result, W and H for each
    function Read-Parts($area, $parts) {
        $ws = $null; $hs = $null; $rows = New-Object 'double[][]' $parts.Count; for ($i = 0; $i -lt $parts.Count; $i++) { $rows[$i] = [double[]]$parts[$i] }
        $pics = [Midway.Screen]::Many($area, $rows, [ref]$ws, [ref]$hs); $jobs = @(); $kind = $asTask.MakeGenericMethod([Windows.Media.Ocr.OcrResult])
        try {
            for ($i = 0; $i -lt $pics.Count; $i++) {
                $ms = New-Object System.IO.MemoryStream(, $pics[$i]); $job = @{ Ms = $ms; Soft = $null; Task = $null }; $jobs += $job
                $dec = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync([System.IO.WindowsRuntimeStreamExtensions]::AsRandomAccessStream($ms))) ([Windows.Graphics.Imaging.BitmapDecoder])
                $job.Soft = Await ($dec.GetSoftwareBitmapAsync([Windows.Graphics.Imaging.BitmapPixelFormat]::Bgra8, [Windows.Graphics.Imaging.BitmapAlphaMode]::Premultiplied)) ([Windows.Graphics.Imaging.SoftwareBitmap])
                $job.Task = $kind.Invoke($null, @($engines[$i % $engines.Count].RecognizeAsync($job.Soft)))
            }
            for ($i = 0; $i -lt $jobs.Count; $i++) { [void][Midway.Wait]::For($jobs[$i].Task, 8000); @{ Result = $jobs[$i].Task.Result; W = $ws[$i]; H = $hs[$i]; Bmp = $(if ($i -eq 0) { , $pics[0] }) } }
        }
        finally { foreach ($j in $jobs) { if ($j.Soft) { $j.Soft.Dispose() }; $j.Ms.Dispose() } }
    }
    # Is this the same shop as before? Glowing cards change the picture all the time, a purchase or a new page changes the numbers and names
    function Same-Text([string]$a, [string]$b) {
        foreach ($kind in @('\d[\d.,]+', 1), @('[A-Za-z]{4,}', 6)) {
            $n = @{}
            foreach ($m in [regex]::Matches($a, $kind[0])) { $n[$m.Value] = 1 + $n[$m.Value] }
            foreach ($m in [regex]::Matches($b, $kind[0])) { $n[$m.Value] = $n[$m.Value] - 1 }
            $off = 0; foreach ($v in $n.Values) { $off += [Math]::Abs($v) }
            if ($off -gt $kind[1]) { return $false }
        }
        return $true
    }
    # Windows sometimes takes a picture for slightly turned and then gives the places in the turned one. This turns a word's middle back
    function Set-Turn($p, [int]$tw = [Midway.Screen]::W, [int]$th = [Midway.Screen]::H) {
        $a = $p.Result.TextAngle; if ($null -eq $a -or [Math]::Abs($a) -lt 0.05 -or [Math]::Abs($a) -gt 20) { $a = 0 }
        $p.Turn = ($a -ne 0); $p.Cos = [Math]::Cos($a * [Math]::PI / 180); $p.Sin = [Math]::Sin($a * [Math]::PI / 180); $p.MX = $tw / 2; $p.MY = $th / 2; return $p
    }
    # Passes: result, line number to start from, left, top and scale of the part it was read from
    function Words-Json([int]$w, [int]$h, $passes, $hearts, $edge) {
        $c = [Globalization.CultureInfo]::InvariantCulture; $sb = New-Object System.Text.StringBuilder
        [void]$sb.Append('{"w":').Append($w).Append(',"h":').Append($h)
        if ($hearts -ge 0) { [void]$sb.Append(',"hearts":').Append([int]$hearts) }
        if ($edge) { [void]$sb.Append(',"edge":[').Append($edge).Append(']') }
        if ($script:extra) { [void]$sb.Append($script:extra) }
        if ($script:mouse.Count) { [void]$sb.Append(',"mp":[').Append($script:mouse -join ',').Append(']') }
        [void]$sb.Append(',"ws":['); $sep = ''
        foreach ($p in $passes) {
            $i = $p.From
            foreach ($line in $p.Result.Lines) {
                foreach ($word in $line.Words) {
                    $r = $word.BoundingRect; $t = [regex]::Replace($word.Text.Replace('\', '\\').Replace('"', '\"'), '[\x00-\x1f]', ' ')
                    $x = $r.X; $y = $r.Y
                    if ($p.Turn) { $dx = $x + $r.Width / 2 - $p.MX; $dy = $y + $r.Height / 2 - $p.MY; $x = $p.MX + $dx * $p.Cos - $dy * $p.Sin - $r.Width / 2; $y = $p.MY + $dx * $p.Sin + $dy * $p.Cos - $r.Height / 2 }
                    [void]$sb.Append($sep).Append([string]::Format($c, '[{0},"', $i)).Append($t).Append([string]::Format($c, '",{0:0},{1:0},{2:0},{3:0}]', $p.Left + $x * $p.Scale, $p.Top + $y * $p.Scale, $r.Width * $p.Scale, $r.Height * $p.Scale)); $sep = ','
                }
                $i++
            }
        }
        return $sb.Append(']}').ToString()
    }

    # --- side window: on a second screen when there is one ---
    $url = "http://localhost:$port/"; $edge = $null
    foreach ($b in "${env:ProgramFiles(x86)}", "$env:ProgramFiles") { $p = "$b\Microsoft\Edge\Application\msedge.exe"; if (-not $edge -and (Test-Path -LiteralPath $p)) { $edge = $p } }
    $side = $null
    if ($edge) {
        Add-Type -AssemblyName System.Windows.Forms
        $second = [System.Windows.Forms.Screen]::AllScreens | Where-Object { -not $_.Primary } | Select-Object -First 1
        $flags = @("--app=$url", "--user-data-dir=`"$(Join-Path $app 'window')`"", '--no-first-run', '--no-default-browser-check', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-features=msEdgeSidebarV2')
        if ($second) { $a = $second.WorkingArea; $flags += "--window-position=$($a.X + 20),$($a.Y + 20)"; $flags += "--window-size=$([Math]::Min(1100, $a.Width - 40)),$($a.Height - 40)" } else { $flags += '--window-size=560,900' }
        $side = Start-Process -FilePath $edge -ArgumentList $flags -PassThru
    }
    else { Start-Process $url }
    Say 'Running. Close the side window to stop. This black window can be minimized.'

    # --- the loop: look at the game, read it, draw the advice ---
    [Midway.Overlay]::Img = Join-Path $app 'img'; $overlay = New-Object Midway.Overlay; [Midway.Hover]::Start()
    $script:lastFull = [DateTime]::MinValue; $script:lastGate = [DateTime]::MinValue; $script:errors = 0; $script:began = Get-Date; $script:mouse = @(); $script:large = @(); $script:largeText = ''; $script:largeAt = [DateTime]::MinValue; $script:reads = 0; $script:short = 0; $script:extra = ''; $script:allyAt = [DateTime]::MinValue; $script:souvAt = [DateTime]::MinValue
    # Windows' own voice, English when there is one
    $script:said = ''; $script:voice = $null
    try {
        Add-Type -AssemblyName System.Speech
        $script:voice = New-Object System.Speech.Synthesis.SpeechSynthesizer; $script:voice.Rate = 1
        $en = $script:voice.GetInstalledVoices() | Where-Object { $_.Enabled -and $_.VoiceInfo.Culture.TwoLetterISOLanguageName -eq 'en' } | Select-Object -First 1
        if ($en) { $script:voice.SelectVoice($en.VoiceInfo.Name) }
    } catch { $script:voice = $null; Say 'No Windows voice was found. Spoken advice is off.' }
    $timer = New-Object System.Windows.Threading.DispatcherTimer
    $timer.Interval = [TimeSpan]::FromMilliseconds(250)
    # quick eyes: they hide the overlay the moment the shop is gone, and wake this loop when a shop opens or new advice came
    [Midway.Gate]::Over = $overlay; [Midway.Gate]::Timer = $timer; [Midway.Gate]::Bell = [Midway.Server]::Bell; [Midway.Gate]::Start($app); $script:hurry = 0
    $timer.Add_Tick({
        $timer.Stop(); $timer.Interval = [TimeSpan]::FromMilliseconds(250)
        try {
            # after the PC slept, the side window needs a moment before it asks again: start the count anew
            $t0 = Get-Date; if ($script:tick -and ($t0 - $script:tick).TotalSeconds -gt 20) { $script:began = $t0 }; $script:tick = $t0
            $age = [Midway.Server]::PollAge
            $gone = (-not $side) -or $side.HasExited
            if (((Get-Date) - $script:began).TotalSeconds -gt 40 -and (($gone -and $age -gt 20) -or $age -gt 180)) { Say $(if ($gone) { 'The side window was closed. Stopping.' } else { 'The side window did not answer for three minutes. Stopping.' }); [System.Windows.Threading.Dispatcher]::CurrentDispatcher.InvokeShutdown(); return }
            $h = [Midway.Native]::Dota(); $area = New-Object Midway.Box
            $seen = $h -ne [IntPtr]::Zero -and [Midway.Native]::Area($h, [ref]$area)
            $sys.dota = [bool]$seen; Send-Sys
            if (-not $seen) { $overlay.Hide(); [Midway.Hover]::Clear(); [Midway.Gate]::Clear(); return }
            $advice = [Midway.Server]::Advice
            if ($advice -match '(?m)^S\t(\d+)\t([\d.]+)\t([^\r\n]+)' -and $Matches[1] -ne $script:said) {
                $script:said = $Matches[1]
                if ($script:voice) { try { $script:voice.SpeakAsyncCancelAll(); $script:voice.Volume = [int](100 * [double]::Parse($Matches[2], [Globalization.CultureInfo]::InvariantCulture)); [void]$script:voice.SpeakAsync($Matches[3]) } catch { } }
            }
            $kind = ''; if ($advice -match '(?m)^K\t(\w+)') { $kind = $Matches[1] }
            [Midway.Gate]::Feed($area, $kind); $hint = [Midway.Gate]::Take()
            if ([Midway.Gate]::Gone) { $overlay.Hide(); [Midway.Hover]::Clear() } else { $overlay.Show($area); $overlay.Draw($advice); [Midway.Hover]::Feed($advice, $h, $area) }
            if (-not $engine) { return }
            $now = Get-Date; $full = $false
            # while cards are offered, remember which card the mouse is on: that tells which one was taken
            if ($advice -match '(?m)^K\tchoice') { $script:mouse = @($script:mouse + [Midway.Native]::Mouse($area) | Where-Object { $_ } | Select-Object -Last 8) }
            if ($hint -eq 'open' -or $hint -eq 'turn') { $script:hurry = 2 }
            if ($hint) { $full = $true }
            elseif ($kind -eq 'shop' -or $kind -eq 'choice') { $full = ($now - $script:lastFull).TotalMilliseconds -gt $(if ($script:hurry -gt 0) { 250 } else { 1500 }) }
            elseif (($now - $script:lastFull).TotalSeconds -gt 4) { $full = $true }
            elseif (-not [Midway.Gate]::Ready -and ($now - $script:lastGate).TotalMilliseconds -gt 900) {
                # until the quick eyes have seen a first shop, reading the reroll button tells whether it is open
                $script:lastGate = $now
                $r = Read-Picture ([Midway.Screen]::Grab($area, 0.3, 0.765, 0.72, 0.85, 1000))
                if ($r.Text -match '(?i)roll|shop') { $full = $true }
            }
            if ($script:reads -and $advice -notmatch '(?m)^K\tshop') { if ($script:reads -gt 2) { Say ("Shop closed: {0} readings, {1} of them short" -f $script:reads, $script:short) }; $script:reads = 0; $script:short = 0 }
            if ($full) {
                $script:lastFull = Get-Date
                # Dota sizes its panels by the height of the window: a wide screen needs a wider picture, and the part to enlarge changes with the shape
                $shape = ($area.Right - $area.Left) / ($area.Bottom - $area.Top) * 9 / 16
                # small letters at the top are often missed, so the stage name gets a larger picture. A shop that just opened or changed is read in all sizes at once
                $half = [Math]::Min(0.5, 0.4 / $shape); $quick = $hint -eq 'open' -or $hint -eq 'turn'; $sizes = 3072, 4608
                $parts = @(, @(0, 0, 1, 1, [int](2560 * [Math]::Max(1, $shape)))); $parts += , @((0.5 - 0.08 / $shape), 0, (0.5 + 0.08 / $shape), 0.085, -1200)
                if ($quick) { foreach ($size in $sizes) { $parts += , @((0.5 - $half), 0.1, (0.5 + $half), 0.84, -$size) } }
                $got = @(Read-Parts $area $parts)
                $sys.black = [Midway.Screen]::Black
                $w = $got[0].W; $hh = $got[0].H; $bmp = $got[0].Bmp; $main = $got[0].Result
                $whole = Set-Turn @{ Result = $main; From = 0; Left = 0; Top = 0; Scale = 1 } $w $hh; $passes = @($whole); $hearts = -1; $edge = ''
                $passes += Set-Turn @{ Result = $got[1].Result; From = 1000; Left = $w * (0.5 - 0.08 / $shape); Top = 0; Scale = $w * 0.16 / $shape / $got[1].W } $got[1].W $got[1].H
                [Midway.Gate]::Learn($bmp, $w, $hh, ($main.Text -match '(?i)re-?roll' -and $main.Text -match '(?i)limited|total'))
                if ($main.Text -match '(?i)limited|re-?roll|total') {
                    # the shop is read twice more, enlarged: each size finds small words that the others miss
                    $from = 2000
                    # that is most of the work, so while the shop stands still the last enlarged reading is used again, for at most 12 seconds
                    $script:reads++; $moved = [Midway.Screen]::Moved($bmp, $w, $hh, $half)
                    # only the words of the shop itself count: the frame rate, the hero bar and messages change all the time
                    $words = @(foreach ($line in $main.Lines) { foreach ($word in $line.Words) { $r = $word.BoundingRect; $x = ($r.X + $r.Width / 2) / $w; $y = ($r.Y + $r.Height / 2) / $hh; if ([Math]::Abs($x - 0.5) -lt $half -and $y -gt 0.1 -and $y -lt 0.84) { $word.Text } } }) -join ' '
                    if (-not $quick -and $script:large.Count -and ((Get-Date) - $script:largeAt).TotalSeconds -lt 12 -and ($moved -lt 4 -or (Same-Text $words $script:largeText))) { $script:short++ }
                    else {
                        $script:large = @()
                        $more = $(if ($quick) { $got[2..3] } else { Read-Parts $area @(foreach ($size in $sizes) { , @((0.5 - $half), 0.1, (0.5 + $half), 0.84, -$size) }) })
                        foreach ($m in $more) { $script:large += Set-Turn @{ Result = $m.Result; From = $from; Left = $w * (0.5 - $half); Top = $hh * 0.1; Scale = $w * 2 * $half / $m.W } $m.W $m.H; $from += 1000 }
                        [Midway.Screen]::Settle(); $script:largeAt = Get-Date; $script:largeText = $words
                    }
                    $passes += $script:large
                    foreach ($line in $main.Lines) { foreach ($word in $line.Words) { $r = $word.BoundingRect; if ($word.Text -match '^LIVES$' -and $r.Y -gt $hh * 0.5) { $dx = $r.X + $r.Width / 2 - $whole.MX; $dy = $r.Y + $r.Height / 2 - $whole.MY; $x = $whole.MX + $dx * $whole.Cos - $dy * $whole.Sin; $y = $whole.MY + $dx * $whole.Sin + $dy * $whole.Cos; $hearts = [Midway.Screen]::Hearts($area, $x / $w, $y / $hh); $edge = [Midway.Screen]::Edge($area, $x / $w) } } }
                }
                # the page asks for what the game feed does not tell: allies, and items and gold of a watched hero
                $script:extra = $(if ($quick) { ',"fresh":1' } elseif ($hint -eq 'gone') { ',"gone":1' } else { '' }); if ($script:hurry -gt 0 -and -not $quick) { $script:hurry-- }
                if ($advice -match '(?m)^N\t(\d)\t(\d)\t(\d)') {
                    $ally = $Matches[1]; $watch = $Matches[2]; $souv = $Matches[3]
                    if ($ally -eq '1' -and ((Get-Date) - $script:allyAt).TotalSeconds -gt 6) { $script:allyAt = Get-Date; $t = [Midway.Look]::Allies($area); if ($t) { $script:extra += ',"al":[' + $t + ']' }; if ([Midway.Look]::Lives) { $script:extra += ',"lv":[' + [Midway.Look]::Lives + ']' } }
                    if ($souv -eq '1' -and ((Get-Date) - $script:souvAt).TotalSeconds -gt 4) { $script:souvAt = Get-Date; $t = [Midway.Look]::Souvenirs($area); if ($t) { $script:extra += ',"sv":[' + $t + ']' } }
                    if ($watch -eq '1') {
                        $script:extra += ',"it":[' + [Midway.Look]::Items($area) + ']'
                        foreach ($way in $true, $false) { $t = (Read-Picture ([Midway.Look]::Gold($area, $way))).Text -replace '\D', ''; if ($t.Length -gt 0 -and $t.Length -lt 6) { $script:extra += ',"gold":' + [int]$t; break } }
                    }
                }
                [Midway.Server]::SetOcr((Words-Json $w $hh $passes $hearts $edge)); $script:mouse = @()
            }
            $script:errors = 0
        }
        catch {
            $script:errors++
            if ($script:errors -le 3) { Say ("Problem: {0} ({1})" -f $_.Exception.Message, $_.InvocationInfo.ScriptLineNumber) }
            if ($script:errors -eq 5) { $sys.note = 'The screen reader keeps failing. Details are in app\log.txt.'; Send-Sys }
        }
        finally { if (-not [System.Windows.Threading.Dispatcher]::CurrentDispatcher.HasShutdownStarted) { $timer.Start() } }
    })
    $timer.Start()
    [System.Windows.Threading.Dispatcher]::Run()
}
catch { Say ("Could not start: {0} (line {1})" -f $_.Exception.Message, $_.InvocationInfo.ScriptLineNumber); exit 1 }
finally { try { [Midway.Server]::Stop() } catch { } }
exit 0
