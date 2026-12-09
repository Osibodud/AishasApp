# Cuts the 12 skin photos out of the reference grid (4 undertones x light/medium/deep).
# Usage: powershell -File scripts/swatches/crop-skin.ps1 <path-to-grid.png>
param([Parameter(Mandatory)][string]$Source)
Add-Type -AssemblyName System.Drawing
$out = Join-Path $PSScriptRoot '..\..\public\swatches\skin'
New-Item -ItemType Directory -Force $out | Out-Null
$img = [System.Drawing.Bitmap]::FromFile((Resolve-Path $Source))
$cols = @(@('warm',20,364),@('cool',375,719),@('neutral',730,1074),@('olive',1085,1430))
$rows = @(@('light',105,393),@('medium',406,693),@('deep',707,994))
$inset = 18 # keeps the crop inside the rounded corners, so the photo is a clean rectangle
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$p = New-Object System.Drawing.Imaging.EncoderParameters 1
$p.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 92L
foreach ($c in $cols) { foreach ($r in $rows) {
  $rect = New-Object System.Drawing.Rectangle ($c[1]+$inset), ($r[1]+$inset), ($c[2]-$c[1]+1-2*$inset), ($r[2]-$r[1]+1-2*$inset)
  $tile = $img.Clone($rect, $img.PixelFormat)
  $tile.Save((Join-Path $out "$($c[0])-$($r[0]).jpg"), $codec, $p)
  $tile.Dispose()
}}
$img.Dispose()
