# batch_mineru.ps1 - 分段跑 MinerU,避免单页卡死导致全量重来
param(
    [string]$Pdf = "物理学上册_decrypted.pdf",
    [string]$Output = "output_vol1",
    [int]$BatchSize = 50,
    [int]$StartPage = 0,
    [int]$EndPage = 0
)

$totalPages = 915  # 上册总页数
if ($EndPage -eq 0) { $EndPage = $totalPages }

Write-Host "===== 分段 MinerU: 第 ${StartPage}-${EndPage} 页,每批 ${BatchSize} 页 =====" -ForegroundColor Cyan

for ($s = $StartPage; $s -lt $EndPage; $s += $BatchSize) {
    $e = [Math]::Min($s + $BatchSize, $EndPage)
    $name = "pages_${s}_${e}"

    Write-Host "[$([DateTime]::Now.ToString('HH:mm:ss'))] 处理 $s-$e ..." -ForegroundColor Yellow
    $result = mineru -p $Pdf -o "$Output/$name" -b pipeline -m ocr -l ch -s $s -e $e 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  批次 $s-$e 失败!" -ForegroundColor Red
        Write-Host "  $result" -ForegroundColor Red
        break
    }
    Write-Host "  完成" -ForegroundColor Green
}

Write-Host "===== 全部完成 =====" -ForegroundColor Cyan
