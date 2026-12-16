# 扫描中文书 OCR 转 Markdown — 本地流水线完全指南

> 适用环境：Windows + RTX 4090 24G + Conda + Ollama  
> 已实测通过：《物理学（第七版）》上册，419 页，112 万字

---

## 一、环境速建

```powershell
# 1. Conda 环境
conda create -n mineru python=3.11 -y
conda activate mineru

# 2. PyTorch (CUDA 12.x)
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121 --break-system-packages

# 3. MinerU (核心 OCR 引擎)
pip install -U "mineru[core]" --break-system-packages

# 4. 辅助工具
pip install pikepdf ollama pillow --break-system-packages

# 5. Poppler (PDF 转图片，Qwen3-VL 修复时需要)
# 下载: https://github.com/oschwartz10612/poppler-windows/releases/latest
# 解压到 C:\poppler，将 C:\poppler\bin 加入 PATH

# 6. Ollama + Qwen3-VL
# 下载安装: https://ollama.com/download
ollama pull qwen3-vl:8b
```

## 二、核心流程

```
扫描 PDF → 解密 → MinerU 分段 OCR → 合并 md → 公式清理 → 最终 md
                                              ↓
                                    (可选) Qwen3-VL 定点修复
```

### 第 1 步：解密 PDF（libgen 来源通常有密码）

```powershell
python scripts/decrypt_pdf.py input.pdf output_decrypted.pdf
```

### 第 2 步：MinerU 分段 OCR

**关键发现：必须用 `-b pipeline` 后端，默认的 `hybrid-engine` 在 Windows 上会卡死。**

```powershell
# 分段跑，50 页一批，避免单页卡死导致全量重来
python scripts/batch_mineru.ps1 -Pdf pdf/上册_decrypted.pdf -BatchSize 50 -EndPage 419
```

速度：4090 上约 1~2 分钟/批（50 页），全书约 15~20 分钟。

### 第 3 步：合并批次输出

```powershell
python scripts/merge_batches.py
```

输出：`physics_vol1_merged.md` + `images/` 目录

### 第 4 步：公式质量修复

MinerU `pipeline` 后端的中文识别近乎完美，但公式会有格式瑕疵。三轮机械修复即可达到 99.7% 正确率：

```powershell
python scripts/clean_formulas.py      # v1: \pmb, 数字空格, \upsilon
python scripts/clean_formulas_v2.py   # v2: \smash, \scriptstyle, \mathfrak
python scripts/clean_formulas_v3.py   # v3: \mathbb, \mathsf, 嵌套smash
```

修复统计（419 页实测）：

| 修复项 | 数量 |
|---|---|
| `\pmb` → `\mathbf` | 461 |
| `\upsilon` → `v` | 85 |
| `\scriptstyle` 移除 | 115 |
| `\mathfrak` 修复 | 75 |
| `\smash` 移除 | 16 |
| `\mathbb` 简化 | 25 |
| `\mathsf` 移除 | 21 |
| 数字空格修复 | 44 |
| **合计** | **~863** |

### 第 5 步（可选）：Qwen3-VL 定点修复

MinerU 的行内公式偶有乱码（如 `F_n` 误识别为 `F。`）。Qwen3-VL 8B 修复效果完美，但速度慢（3~7 分钟/页），建议仅用于重点公式页：

```powershell
# 抽单页转图
pdftoppm -f 50 -l 50 -r 200 -png 上册_decrypted.pdf page50

# 调用 Qwen3-VL（自动缩图 + 调 Ollama API）
python scripts/qwen_fix_page.py page50-050.png
```

**对比效果：**

| | MinerU pipeline | Qwen3-VL 8B |
|---|---|---|
| $F_t$ 切向力 | `$\widehat{\mathbb{F}}_t$` ✗ | `$F_t$` ✓ |
| $F_n$ 法向力 | `F。` ✗ | `$F_n$` ✓ |
| 公式排版 | `\begin{array}{ll}\displaystyle` 臃肿 | `\begin{cases}` 简洁 ✓ |

## 三、已知问题与对策

| 问题 | 原因 | 对策 |
|---|---|---|
| `hybrid-engine` 卡死 | Windows 兼容性 | 用 `-b pipeline` |
| PDF 密码保护 | libgen 来源 | `decrypt_pdf.py` 自动尝试空密码/libgen |
| HuggingFace 下载失败 | 国内网络 | 设 `$env:HF_ENDPOINT="https://hf-mirror.com"` |
| Qwen3-VL 32B 超时/OOM | 需大量 CPU 缓冲区 | 换 8B，效果已足够 |
| 公式 `F_n` → `F。` | OCR 误读 | 搜索 `F。` 手动改 |
| 双页扫描乱序 | 版面分析错误 | 先用 ImageMagick 对半裁切 |
| PowerShell 编码乱码 | PS 对 UTF-8 处理差 | 优先用 Python 脚本，避免 PS 管道传中文 |

## 四、最终交付物

```
大学物理课本ocr工程/
├── physics_vol1_final.md     ← Markdown 终版
├── physics_vol1_final.tex    ← LaTeX 版（需 xelatex 编译）
├── images/                   ← 1920 张插图
├── chapters/                 ← 按章分拆的 md
├── pdf/                      ← 原始 PDF + 解密版
├── scripts/                  ← 所有脚本（可复用）
└── output/                   ← 中间产物
```

## 五、下册复刻命令

```powershell
conda activate mineru
cd "大学物理课本ocr工程"

# 1. 解密
python scripts/decrypt_pdf.py "pdf/下册_原版.pdf" pdf/下册_decrypted.pdf

# 2. 分段 OCR
python scripts/batch_mineru.ps1 -Pdf pdf/下册_decrypted.pdf -BatchSize 50 -EndPage 500

# 3. 合并
python scripts/merge_batches.py

# 4. 三轮清理
python scripts/clean_formulas.py
python scripts/clean_formulas_v2.py
python scripts/clean_formulas_v3.py

# 5. 手动搜修 F。 → $F_n$ / $F_t$
# 完成
```

## 六、成本

| 环节 | 时间 |
|---|---|
| 环境搭建（一次性） | 30~60 分钟 |
| MinerU 全量 OCR（419 页） | 15~20 分钟 |
| 公式清理（自动） | < 1 分钟 |
| 手动抽查 + 修 `F。` | 10 分钟 |
| **合计（首本）** | **约 1 小时** |
| 后续每本 | **约 30 分钟** |

费用：0 元（全部开源本地运行）。
