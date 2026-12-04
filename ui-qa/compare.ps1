$ErrorActionPreference = "Stop"
$root = "artifacts/a2oj-design-redesign"
$before = Join-Path $root "baseline"
$after = Join-Path $root "final"
$outDir = Join-Path $root "comparisons"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$routes = @("home", "problems", "problem-detail", "contests", "contest-leaderboard", "user-profile", "market", "gacha")
$viewports = @(@{ w = 1440; h = 900; dir = "desktop" }, @{ w = 390; h = 844; dir = "mobile" })

foreach ($vp in $viewports) {
  foreach ($route in $routes) {
    $name = "$route-$($vp.w)x$($vp.h).png"
    $b = Join-Path $before $name
    $a = Join-Path $after "$($vp.dir)/$name"
    if ((Test-Path $b) -and (Test-Path $a)) {
      $out = Join-Path $outDir "before-after-$route-$($vp.w)x$($vp.h).png"
      & (Join-Path $PSScriptRoot "montage.ps1") -Before $b -After $a -Out $out -CropW $vp.w -CropH $vp.h
    } else {
      Write-Output "skip $name (missing before=$([bool](Test-Path $b)) after=$([bool](Test-Path $a)))"
    }
  }
}
