param(
  [string]$SourcePath = "public/brand/ra-ra-monogram-embroidered.png"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;

public static class NativeIconHandle
{
    [DllImport("user32.dll", SetLastError = true)]
    public static extern bool DestroyIcon(IntPtr handle);
}
"@

$workspaceRoot = Split-Path -Parent $PSScriptRoot
$sourceFile = Join-Path $workspaceRoot $SourcePath
$brandDirectory = Join-Path $workspaceRoot "public/brand"
$faviconFile = Join-Path $workspaceRoot "src/app/favicon.ico"

function New-RoundedRectanglePath {
  param(
    [System.Drawing.RectangleF]$Rectangle,
    [float]$Radius
  )

  $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
  $diameter = $Radius * 2
  $arc = [System.Drawing.RectangleF]::new(
    $Rectangle.X,
    $Rectangle.Y,
    $diameter,
    $diameter
  )

  $path.AddArc($arc, 180, 90)
  $arc.X = $Rectangle.Right - $diameter
  $path.AddArc($arc, 270, 90)
  $arc.Y = $Rectangle.Bottom - $diameter
  $path.AddArc($arc, 0, 90)
  $arc.X = $Rectangle.Left
  $path.AddArc($arc, 90, 90)
  $path.CloseFigure()

  return $path
}

function New-BrandTile {
  param(
    [System.Drawing.Image]$Logo,
    [int]$Size
  )

  $bitmap = [System.Drawing.Bitmap]::new(
    $Size,
    $Size,
    [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
  )
  $bitmap.SetResolution(144, 144)

  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  try {
    $graphics.Clear([System.Drawing.Color]::Transparent)
    $graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceOver
    $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias

    $inset = [float]($Size * 0.035)
    $tileRectangle = [System.Drawing.RectangleF]::new(
      $inset,
      $inset,
      $Size - ($inset * 2),
      $Size - ($inset * 2)
    )
    $tilePath = New-RoundedRectanglePath -Rectangle $tileRectangle -Radius ($Size * 0.205)
    try {
      $tileBrush = [System.Drawing.SolidBrush]::new(
        [System.Drawing.Color]::FromArgb(255, 247, 240, 230)
      )
      $tilePen = [System.Drawing.Pen]::new(
        [System.Drawing.Color]::FromArgb(64, 22, 22, 20),
        [Math]::Max(1, $Size * 0.012)
      )
      try {
        $graphics.FillPath($tileBrush, $tilePath)
        $graphics.DrawPath($tilePen, $tilePath)
      }
      finally {
        $tileBrush.Dispose()
        $tilePen.Dispose()
      }
    }
    finally {
      $tilePath.Dispose()
    }

    $logoSize = [float]($Size * 0.72)
    $logoOffset = ($Size - $logoSize) / 2
    $logoRectangle = [System.Drawing.RectangleF]::new(
      $logoOffset,
      $logoOffset,
      $logoSize,
      $logoSize
    )
    $graphics.DrawImage($Logo, $logoRectangle)
  }
  finally {
    $graphics.Dispose()
  }

  return $bitmap
}

$logo = [System.Drawing.Image]::FromFile($sourceFile)
try {
  $tabTile = New-BrandTile -Logo $logo -Size 512
  $touchTile = New-BrandTile -Logo $logo -Size 180
  $faviconTile = New-BrandTile -Logo $logo -Size 64

  try {
    $tabTile.Save(
      (Join-Path $brandDirectory "ra-ra-tab-icon.png"),
      [System.Drawing.Imaging.ImageFormat]::Png
    )
    $touchTile.Save(
      (Join-Path $brandDirectory "ra-ra-touch-icon.png"),
      [System.Drawing.Imaging.ImageFormat]::Png
    )

    $iconHandle = $faviconTile.GetHicon()
    try {
      $icon = [System.Drawing.Icon]::FromHandle($iconHandle)
      try {
        $stream = [System.IO.File]::Open(
          $faviconFile,
          [System.IO.FileMode]::Create,
          [System.IO.FileAccess]::Write,
          [System.IO.FileShare]::None
        )
        try {
          $icon.Save($stream)
        }
        finally {
          $stream.Dispose()
        }
      }
      finally {
        $icon.Dispose()
      }
    }
    finally {
      [NativeIconHandle]::DestroyIcon($iconHandle) | Out-Null
    }
  }
  finally {
    $tabTile.Dispose()
    $touchTile.Dispose()
    $faviconTile.Dispose()
  }
}
finally {
  $logo.Dispose()
}
