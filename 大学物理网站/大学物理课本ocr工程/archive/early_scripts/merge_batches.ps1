# merge_batches.ps1 - 合并分段 MinerU 的输出
param(
    [string]$BatchDir = "output_vol1",
    [string]$OutputMd = "物理学上册_merged.md",
    [string]$OutputImg = "images"
)

$ErrorActionPreference = "Stop"

# 创建统一的 images 目录
$imgDir = Join-Path (Get-Location) $OutputImg
New-Item -ItemType Directory -Force -Path $imgDir | Out-Null

# 收集所有批次的 md 文件,按页排序
$batches = Get-ChildItem $BatchDir -Directory |
    Where-Object { $_.Name -match "^pages_(\d+)_(\d+)$" } |
    Sort-Object { [int]($_.Name -split "_")[1] }

Write-Host "找到 $($batches.Count) 个批次" -ForegroundColor Cyan

$finalMd = Join-Path (Get-Location) $OutputMd
$writer = [System.IO.StreamWriter]::new($finalMd, $false, [System.Text.UTF8Encoding]::new($false))
$imgCount = 0
$allText = ""

foreach ($batch in $batches) {
    Write-Host "  合并: $($batch.Name)" -ForegroundColor Yellow

    # 找到 md 文件
    $mdFile = Get-ChildItem $batch.FullName -Recurse -Filter "*.md" | Select-Object -First 1
    if (-not $mdFile) { continue }

    $text = Get-Content $mdFile.FullName -Raw -Encoding UTF8

    # 复制图片到统一目录并更新引用
    $imgSrcDir = Join-Path $mdFile.Directory.FullName "images"
    if (Test-Path $imgSrcDir) {
        $images = Get-ChildItem $imgSrcDir -File
        foreach ($img in $images) {
            $newName = "$($batch.Name)_$($img.Name)"
            Copy-Item $img.FullName (Join-Path $imgDir $newName) -Force
            $text = $text -replace [regex]::Escape("images/$($img.Name)"), "images/$newName"
            $imgCount++
        }
    }

    $allText += $text + "`n`n"
}

$writer.Write($allText)
$writer.Close()

Write-Host ""
Write-Host "===== 合并完成 =====" -ForegroundColor Green
Write-Host "输出文件: $OutputMd"
Write-Host "图片数量: $imgCount"
Write-Host "文件大小: $([math]::Round((Get-Item $finalMd).Length / 1KB, 1)) KB"
