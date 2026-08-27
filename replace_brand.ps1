$files = @()
$files += (Get-ChildItem -Path "d:\iCoded\SunttekAgro\src" -Recurse -Include "*.jsx","*.js","*.css","*.html").FullName
$files += "d:\iCoded\SunttekAgro\index.html"
$files += (Get-ChildItem -Path "d:\iCoded\SunttekAgro\server" -Recurse -Include "*.js").FullName

$replacements = @(
  @{ From = "GreenLeaf NURSERY"; To = "Sunttekagro" },
  @{ From = "GreenLeaf Nursery"; To = "Sunttekagro" },
  @{ From = "GREENLEAF NURSERY"; To = "SUNTTEKAGRO" },
  @{ From = "GreenLeaf Studio"; To = "Sunttekagro HQ" },
  @{ From = "GreenLeaf Community"; To = "Sunttekagro Community" },
  @{ From = "GreenLeaf Team"; To = "Sunttekagro Team" },
  @{ From = "GreenLeaf"; To = "Sunttekagro" },
  @{ From = "GREENLEAF"; To = "SUNTTEKAGRO" },
  @{ From = "greenleaf"; To = "sunttekagro" },
  @{ From = "plant store"; To = "fertilizer store" },
  @{ From = "Plant Store"; To = "Fertilizer Store" },
  @{ From = "online plant"; To = "online fertilizer" },
  @{ From = "NURSERY"; To = "AGRO" },
  @{ From = "Nursery"; To = "Agro" }
)

foreach ($file in $files) {
  if (-not (Test-Path $file)) { continue }
  $content = Get-Content $file -Raw -Encoding UTF8
  $changed = $false
  foreach ($r in $replacements) {
    if ($content -match [regex]::Escape($r.From)) {
      $content = $content -replace [regex]::Escape($r.From), $r.To
      $changed = $true
    }
  }
  if ($changed) {
    Set-Content $file $content -Encoding UTF8 -NoNewline
    Write-Host "Updated: $file"
  }
}

Write-Host "All done!"
