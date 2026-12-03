# Tao anh chia se (public/og/*.jpg, 1200x630) va icon PNG (public/*.png).
# Can Microsoft Edge (co san tren Windows) va mang Internet (de tai font).
# Chay:  powershell -ExecutionPolicy Bypass -File scripts\make-images.ps1
# Them bai moi: them mot dong vao scripts\og-pages.json roi chay lai.

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$root = Split-Path $PSScriptRoot -Parent
$edge = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
          "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw 'Khong tim thay Microsoft Edge' }

$tmp = Join-Path $env:TEMP 'hosogon-images'
New-Item -ItemType Directory -Force $tmp | Out-Null
$outDir = Join-Path $root 'public\og'
New-Item -ItemType Directory -Force $outDir | Out-Null

function To-FileUrl($p) { 'file:///' + ($p -replace '\\', '/') }

# Ten mien lay tu .env
$envLine = Get-Content (Join-Path $root '.env') -Encoding UTF8 | Where-Object { $_ -match '^VITE_SITE_URL=' } | Select-Object -First 1
$domain = ($envLine -replace '^VITE_SITE_URL=', '') -replace '^https?://', '' -replace '/+$', ''

$banner = To-FileUrl (Join-Path $PSScriptRoot 'brand\banner.jpg')
$logoSvg = (Get-Content (Join-Path $root 'public\favicon.svg') -Raw -Encoding UTF8).Trim() -replace '<svg ', '<svg width="48" height="48" '
$template = Get-Content (Join-Path $PSScriptRoot 'og-template.html') -Raw -Encoding UTF8
$pages = Get-Content (Join-Path $PSScriptRoot 'og-pages.json') -Raw -Encoding UTF8 | ConvertFrom-Json

$jpegCodec = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$jpegParams = New-Object Drawing.Imaging.EncoderParameters 1
$jpegParams.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), 86L

function Take-Shot([string]$html, [int]$w, [int]$h, [string]$png) {
  $page = Join-Path $tmp 'page.html'
  [IO.File]::WriteAllText($page, $html, (New-Object Text.UTF8Encoding $false))
  if (Test-Path $png) { Remove-Item $png }
  # Edge ghi canh bao vo hai ra stderr; khong de PowerShell coi do la loi
  $prev = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
  & $edge --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 `
    --virtual-time-budget=6000 --window-size="$w,$h" --user-data-dir="$tmp\profile" `
    --screenshot="$png" (To-FileUrl $page) 2>&1 | Out-Null
  $ErrorActionPreference = $prev
  if (-not (Test-Path $png)) { throw "Khong chup duoc anh: $png" }
}

function Save-Crop([string]$png, [int]$w, [int]$h, [string]$out, [bool]$asJpeg) {
  $src = [Drawing.Image]::FromFile($png)
  $bmp = New-Object Drawing.Bitmap $w, $h
  $g = [Drawing.Graphics]::FromImage($bmp)
  $g.DrawImage($src, (New-Object Drawing.Rectangle 0, 0, $w, $h), (New-Object Drawing.Rectangle 0, 0, $w, $h), [Drawing.GraphicsUnit]::Pixel)
  $g.Dispose(); $src.Dispose()
  if ($asJpeg) { $bmp.Save($out, $jpegCodec, $jpegParams) } else { $bmp.Save($out, [Drawing.Imaging.ImageFormat]::Png) }
  $bmp.Dispose()
}

foreach ($p in $pages) {
  $html = $template.Replace('{{MODE}}', $p.mode).Replace('{{BANNER}}', $banner).Replace('{{LOGO}}', $logoSvg).
    Replace('{{KICKER}}', $p.kicker).Replace('{{TITLE}}', $p.title).Replace('{{DOMAIN}}', $domain)
  $png = Join-Path $tmp 'shot.png'
  Take-Shot $html 1200 630 $png
  Save-Crop $png 1200 630 (Join-Path $outDir $p.file) $true
  Write-Host "og/$($p.file)"
}

# Icon PNG tu logo SVG
# Bo bo goc: iOS/Android tu bo goc icon, nen icon PNG dung nen vuong day du
$svg = (Get-Content (Join-Path $root 'public\favicon.svg') -Raw -Encoding UTF8).Trim() -replace ' rx="15"', ''
foreach ($icon in @(@{ size = 180; file = 'apple-touch-icon.png'; pad = 0 }, @{ size = 512; file = 'icon-512.png'; pad = 0 })) {
  $s = $icon.size
  $html = "<!DOCTYPE html><html><body style='margin:0;background:#fff'><div style='position:absolute;left:0;top:0;width:${s}px;height:${s}px'>" +
          ($svg -replace '<svg ', "<svg width='$s' height='$s' ") + "</div></body></html>"
  $png = Join-Path $tmp 'icon.png'
  Take-Shot $html ([Math]::Max($s, 600)) ([Math]::Max($s, 600)) $png
  Save-Crop $png $s $s (Join-Path $root "public\$($icon.file)") $false
  Write-Host $icon.file
}
