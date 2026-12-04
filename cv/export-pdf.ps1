$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$candidates = @(
    "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
    "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
    "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
    "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
)

$browser = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) {
    throw "Chrome ou Edge est introuvable. Installe l'un des deux ou exporte les CV via Ctrl+P."
}

$base = "file:///" + ($root -replace '\\', '/')

& $browser --headless=new --disable-gpu --no-pdf-header-footer `
    --run-all-compositor-stages-before-draw --virtual-time-budget=3000 `
    --print-to-pdf="$root\CV-Hugo-Java-Angular.pdf" `
    "$base/cv-java-angular.html"

& $browser --headless=new --disable-gpu --no-pdf-header-footer `
    --run-all-compositor-stages-before-draw --virtual-time-budget=3000 `
    --print-to-pdf="$root\CV-Hugo-React-Node.pdf" `
    "$base/cv-react-node.html"

Write-Host "PDF générés dans $root"
