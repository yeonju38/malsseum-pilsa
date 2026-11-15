# 홈 화면 아이콘(염주 모양)을 만든다. 실행: powershell -ExecutionPolicy Bypass -File make-icons.ps1
Add-Type -AssemblyName System.Drawing

$dir = Join-Path $PSScriptRoot "site\icons"
New-Item -ItemType Directory -Force $dir | Out-Null

function Make-Icon([int]$size, [string]$name, [double]$ringRatio) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.Clear([System.Drawing.ColorTranslator]::FromHtml("#4C7768"))
  $bead = New-Object System.Drawing.SolidBrush ([System.Drawing.ColorTranslator]::FromHtml("#E7ECE8"))

  $c = $size / 2.0
  $R = $size * $ringRatio
  $r = $size * 0.026
  $n = 27
  for ($i = 0; $i -lt $n; $i++) {
    $a = 2 * [Math]::PI * $i / $n - [Math]::PI / 2
    $x = $c + $R * [Math]::Cos($a); $y = $c + $R * [Math]::Sin($a)
    $rr = if ($i -eq 0) { $r * 1.9 } else { $r }
    $g.FillEllipse($bead, [single]($x - $rr), [single]($y - $rr), [single]($rr * 2), [single]($rr * 2))
  }
  $bmp.Save((Join-Path $dir $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

Make-Icon 192 "icon-192.png" 0.30
Make-Icon 512 "icon-512.png" 0.30
Make-Icon 512 "icon-maskable-512.png" 0.26
Make-Icon 180 "apple-touch-icon.png" 0.30
"icons done"
