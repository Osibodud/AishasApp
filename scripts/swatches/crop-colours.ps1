# Cuts the five-circle colour rows out of the reference strip, one PNG per undertone, background made transparent.
# Usage: powershell -File scripts/swatches/crop-colours.ps1 <path-to-strip.png>
param([Parameter(Mandatory)][string]$Source)
Add-Type -AssemblyName System.Drawing
$out = Join-Path $PSScriptRoot '..\..\public\swatches\colours'
New-Item -ItemType Directory -Force $out | Out-Null
$img = [System.Drawing.Bitmap]::FromFile((Resolve-Path $Source))
$bg = $img.GetPixel(2, 60)
$groups = @(@('warm',4,235),@('cool',282,514),@('neutral',562,801),@('olive',844,1075))
foreach ($g in $groups) {
  $w = $g[2]-$g[1]+1; $h = 50
  $bmp = New-Object System.Drawing.Bitmap $w, $h, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  for ($x=0; $x -lt $w; $x++) { for ($y=0; $y -lt $h; $y++) {
    $c = $img.GetPixel($g[1]+$x, 64+$y)
    $d = [Math]::Max([Math]::Abs($c.R-$bg.R), [Math]::Max([Math]::Abs($c.G-$bg.G), [Math]::Abs($c.B-$bg.B)))
    $a = [Math]::Min(1.0, $d / 70.0)
    if ($a -lt 0.04) { $bmp.SetPixel($x,$y,[System.Drawing.Color]::FromArgb(0,0,0,0)); continue }
    $r = [int][Math]::Max(0,[Math]::Min(255, $bg.R + ($c.R-$bg.R)/$a))
    $gg = [int][Math]::Max(0,[Math]::Min(255, $bg.G + ($c.G-$bg.G)/$a))
    $b = [int][Math]::Max(0,[Math]::Min(255, $bg.B + ($c.B-$bg.B)/$a))
    $bmp.SetPixel($x,$y,[System.Drawing.Color]::FromArgb([int](255*$a),$r,$gg,$b))
  }}
  $bmp.Save((Join-Path $out "$($g[0]).png"), [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
}
$img.Dispose()
