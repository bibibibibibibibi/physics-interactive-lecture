# run_pipeline.ps1 - 物理书 OCR 全流程一键脚本
# 用法: .\run_pipeline.ps1 -Pdf "上册_decrypted.pdf" -Output "output_vol1"

param(
    [Parameter(Mandatory=$true)] [string]$Pdf,
    [Parameter(Mandatory=$true)] [string]$Output,
    [switch]$Preprocess,     # 是否先做 ocrmypdf 预处理
    [switch]$SkipMineru      # 跳过 MinerU(仅做后处理时用)
)

$ErrorActionPreference = "Stop"
Write-Host "===== 物理书 OCR 流水线 =====" -ForegroundColor Cyan
Write-Host "输入: $Pdf"
Write-Host "输出: $Output"
Write-Host ""

# 第 0 步:预处理(可选)
if ($Preprocess) {
    Write-Host "[0/4] ocrmypdf 预处理..." -ForegroundColor Yellow
    $cleanPdf = [System.IO.Path]::ChangeExtension($Pdf, $null) + "_clean.pdf"
    ocrmypdf --skip-text --deskew --clean --optimize 1 $Pdf $cleanPdf
    $Pdf = $cleanPdf
    Write-Host "  完成: $Pdf" -ForegroundColor Green
}
else {
    Write-Host "[0/4] 跳过预处理" -ForegroundColor DarkGray
}

# 第 1 步:MinerU 解析
if (-not $SkipMineru) {
    Write-Host "[1/4] MinerU 解析中(约 10~30 分钟,请耐心)..." -ForegroundColor Yellow
    mineru -p $Pdf -o $Output -m auto
    Write-Host "  完成" -ForegroundColor Green
}
else {
    Write-Host "[1/4] 跳过 MinerU (--SkipMineru)" -ForegroundColor DarkGray
}

# 第 2 步:质量抽查提示
Write-Host "[2/4] 质量抽查提示:" -ForegroundColor Yellow
Write-Host "  1. 搜索公式: 在 $Output 下搜索 `$`、`\frac`、`\sum`"
Write-Host "  2. 搜索表格: 搜索 `|`"
Write-Host "  3. 检查标题: 搜索 `#`"
Write-Host "  4. 把有问题的页码记到 fix_list.txt"

# 第 3 步:Qwen3-VL 修复(手动)
Write-Host "[3/4] Qwen3-VL 定点修复:" -ForegroundColor Yellow
Write-Host "  pdftoppm -f <页码> -l <页码> -r 300 -png $Pdf page<页码>"
Write-Host "  python fix_pages.py page<页码>-<页码>.png"

# 第 4 步:合并
Write-Host "[4/4] 合并输出..." -ForegroundColor Yellow
$mdDir = (Get-ChildItem -Path $Output -Recurse -Directory -Filter "*.md" |
          Where-Object { $_.Name -notlike "images" }).FullName
if (-not $mdDir) {
    # MinerU 多页输出结构: output/<pdf_name>/<pdf_name>_*.md
    $baseName = [System.IO.Path]::GetFileNameWithoutExtension($Pdf)
    $mdDir = Join-Path $Output $baseName
}
$finalMd = [System.IO.Path]::ChangeExtension($Pdf, $null) + "_final.md"
python merge_chapters.py $mdDir $finalMd

Write-Host ""
Write-Host "===== 完成! =====" -ForegroundColor Green
Write-Host "最终文件: $finalMd"
Write-Host "图片目录: $Output/images/"
