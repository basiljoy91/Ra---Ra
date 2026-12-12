param(
    [string]$OutputDirectory = "deliverables/Print Ready 50x60cm 300PPI"
)

$ErrorActionPreference = "Stop"

$workspaceRoot = Split-Path -Parent $PSScriptRoot
$outputPath = Join-Path $workspaceRoot $OutputDirectory
$renderWorkspace = Join-Path $workspaceRoot "tmp/print-ready-render"
$browserProfile = Join-Path $renderWorkspace "chrome-profile"
$chromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"

if (-not (Test-Path -LiteralPath $chromePath)) {
    throw "Google Chrome was not found at $chromePath"
}

New-Item -ItemType Directory -Force -Path $outputPath, $renderWorkspace, $browserProfile | Out-Null

$artworks = @(
    @{
        Source = "beyond-fear-golden-master.svg"
        Output = "beyond-fear-print-6000x7200.png"
    },
    @{
        Source = "deliverables/Beyond Time/Back-clean-print.svg"
        Output = "beyond-time-clean-print-6000x7200.png"
    },
    @{
        Source = "deliverables/Beyond Time/Back-effects-print.svg"
        Output = "beyond-time-effects-print-6000x7200.png"
    }
)

foreach ($artwork in $artworks) {
    $sourcePath = Join-Path $workspaceRoot $artwork.Source
    $sourceUri = ([System.Uri]$sourcePath).AbsoluteUri
    $htmlPath = Join-Path $renderWorkspace (([System.IO.Path]::GetFileNameWithoutExtension($artwork.Output)) + ".html")
    $pngPath = Join-Path $outputPath $artwork.Output

    $html = @"
<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
html, body { width: 6000px; height: 7200px; margin: 0; overflow: hidden; background: transparent; }
body { display: flex; align-items: center; justify-content: center; }
img { display: block; width: 6000px; height: 7200px; object-fit: contain; }
</style>
</head>
<body><img src="$sourceUri" alt=""></body>
</html>
"@

    Set-Content -LiteralPath $htmlPath -Value $html -Encoding UTF8

    $browserArguments = @(
        "--headless=new"
        "--disable-gpu"
        "--no-sandbox"
        "--hide-scrollbars"
        "--no-first-run"
        "--no-default-browser-check"
        "--allow-file-access-from-files"
        "--force-device-scale-factor=1"
        "--default-background-color=00000000"
        "--window-size=6000,7200"
        "--user-data-dir=`"$browserProfile`""
        "--screenshot=`"$pngPath`""
        ([System.Uri]$htmlPath).AbsoluteUri
    )

    $browserProcess = Start-Process `
        -FilePath $chromePath `
        -ArgumentList $browserArguments `
        -Wait `
        -PassThru `
        -WindowStyle Hidden

    if ($browserProcess.ExitCode -ne 0) {
        throw "Chrome exited with code $($browserProcess.ExitCode) while rendering $($artwork.Source)"
    }

    if (-not (Test-Path -LiteralPath $pngPath)) {
        throw "Chrome did not produce $pngPath"
    }
}

python (Join-Path $PSScriptRoot "tag-print-pngs.py") $outputPath

