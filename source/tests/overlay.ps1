# Draws what the overlay would show into a see-through picture, with the overlay's own code and without a game. For pictures.cjs: the real
# overlay keeps itself out of every screenshot, so there is no other way to show it.
# -Advice: a file with the text the page sends. -Out: the picture, 1920x1080. -Card: number of the H row whose card is drawn as well, into -CardOut
param([Parameter(Mandatory)][string]$Advice, [Parameter(Mandatory)][string]$Out, [int]$Card = -1, [string]$CardOut)
$ErrorActionPreference = 'Stop'
$app = (Resolve-Path (Join-Path $PSScriptRoot '..\..\app')).Path
[IO.File]::ReadAllLines((Join-Path $app 'midway.ps1')) | Where-Object { $_ -match '^\s*Add-Type -(AssemblyName PresentationFramework|Path)' } | ForEach-Object { Invoke-Expression $_ }
function Save($what, [double]$w, [double]$h, [string]$file) {
    $r = New-Object Windows.Media.Imaging.RenderTargetBitmap ([int]$w), ([int]$h), 96, 96, ([Windows.Media.PixelFormats]::Pbgra32); $r.Render($what)
    $e = New-Object Windows.Media.Imaging.PngBitmapEncoder; $e.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($r)); $s = [IO.File]::Create($file); try { $e.Save($s) } finally { $s.Close() }
}
[Midway.Overlay]::Img = Join-Path $app 'img'; $text = [IO.File]::ReadAllText($Advice, [Text.Encoding]::UTF8)
$o = New-Object Midway.Overlay; $flags = [Reflection.BindingFlags]'Instance, NonPublic'
$win = [Midway.Overlay].GetField('win', $flags).GetValue($o); $canvas = [Midway.Overlay].GetField('canvas', $flags).GetValue($o)
# it only draws into a window that is open, so this one opens far outside every screen
$size = New-Object Windows.Size 1920, 1080; $all = New-Object Windows.Rect $size; $win.WindowStartupLocation = 'Manual'; $win.Left = -20000; $win.Top = -20000; $win.Width = 1920; $win.Height = 1080; $win.Show(); $o.Draw($text)
$canvas.Measure($size); $canvas.Arrange($all); $canvas.UpdateLayout(); if ($canvas.Children.Count -eq 0) { throw 'The overlay drew nothing.' }
Save $canvas 1920 1080 $Out
if ($Card -ge 0) {
    $rows = @($text -split "`n" | Where-Object { $_.StartsWith("H`t") }); $c = [Midway.Hover]::Card([string[]]($rows[$Card].TrimEnd("`r") -split "`t"), 1, 280, $false)
    $b = New-Object Windows.Controls.Border; $b.Padding = New-Object Windows.Thickness 16; $b.Child = $c; $b.Measure((New-Object Windows.Size 2000, 2000)); $b.Arrange((New-Object Windows.Rect $b.DesiredSize)); $b.UpdateLayout()
    Save $b ([Math]::Ceiling($b.ActualWidth)) ([Math]::Ceiling($b.ActualHeight)) $CardOut
}
$win.Close()
