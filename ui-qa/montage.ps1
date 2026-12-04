param(
  [Parameter(Mandatory = $true)][string]$Before,
  [Parameter(Mandatory = $true)][string]$After,
  [Parameter(Mandatory = $true)][string]$Out,
  [int]$CropW = 1440,
  [int]$CropH = 900,
  [string]$BeforeLabel = "BEFORE - The Record (baseline)",
  [string]$AfterLabel = "AFTER - A2OJ Ledger"
)

Add-Type -AssemblyName System.Drawing

function Crop-Top([string]$path, [int]$w, [int]$h) {
  $img = [System.Drawing.Image]::FromFile((Resolve-Path $path))
  $w = [Math]::Min($w, $img.Width)
  $h = [Math]::Min($h, $img.Height)
  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.DrawImage($img, (New-Object System.Drawing.Rectangle(0, 0, $w, $h)), (New-Object System.Drawing.Rectangle(0, 0, $w, $h)), [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose()
  $img.Dispose()
  return $bmp
}

$b = Crop-Top $Before $CropW $CropH
$a = Crop-Top $After $CropW $CropH
$gap = 24
$bar = 44
$pad = 16
$outW = $b.Width + $a.Width + $gap + ($pad * 2)
$outH = [Math]::Max($b.Height, $a.Height) + $bar + ($pad * 2)
$canvas = New-Object System.Drawing.Bitmap($outW, $outH)
$g = [System.Drawing.Graphics]::FromImage($canvas)
$g.Clear([System.Drawing.Color]::FromArgb(12, 13, 16))
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit
$font = New-Object System.Drawing.Font("Consolas", 14, [System.Drawing.FontStyle]::Bold)
$brushB = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(200, 196, 186))
$brushA = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(214, 162, 75))
$g.DrawString($BeforeLabel, $font, $brushB, $pad, 14)
$g.DrawString($AfterLabel, $font, $brushA, ($b.Width + $gap + $pad), 14)
$g.FillRectangle((New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(214, 162, 75))), 0, 0, 4, $outH)
$g.DrawImage($b, $pad, $bar)
$g.DrawImage($a, $b.Width + $gap + $pad, $bar)
$g.Dispose()
$dir = Split-Path -Parent $Out
if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
$canvas.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
$canvas.Dispose(); $b.Dispose(); $a.Dispose()
Write-Output "wrote $Out ($outW x $outH)"
