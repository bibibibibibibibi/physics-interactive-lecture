"""cleanup.py - 清理项目: 删重复/临时文件, 归类散落文件, 不动修复成果"""
import shutil, pathlib, os

ROOT = pathlib.Path(__file__).parent
DRY_RUN = False  # True = 只预览不执行

def do_delete(p):
    """Delete file or directory."""
    if DRY_RUN:
        print(f"  [DRY RUN] DEL: {p.relative_to(ROOT)}")
        return
    if p.is_dir():
        shutil.rmtree(p)
    else:
        p.unlink()
    print(f"  DEL: {p.relative_to(ROOT)}")

def do_move(src, dst):
    """Move file or directory, removing dst if it exists."""
    if DRY_RUN:
        print(f"  [DRY RUN] MOVE: {src.relative_to(ROOT)} -> {dst.relative_to(ROOT)}")
        return
    if dst.exists():
        shutil.rmtree(dst) if dst.is_dir() else dst.unlink()
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(str(src), str(dst))
    print(f"  MOVE: {src.relative_to(ROOT)} -> {dst.relative_to(ROOT)}")

# ============================================================
# 1. 删除 vol2/chapters_vol2 中旧编号章节（split_chapters bug 产物）
# ============================================================
old_chapters = [
    "02_第十一章_光学.md",
    "03_第十二章_氣體動理论.md",
    "04_第十三章_热力学基础.md",
    "05_第十四章_相对论.md",
    "06_第十五章_量子物理.md",
]
ch2 = ROOT / "vol2" / "chapters_vol2"
for f in old_chapters:
    p = ch2 / f
    if p.exists():
        do_delete(p)
print("---")

# ============================================================
# 2. 删除根目录 output/ — vol1 旧副本, vol1/output_vol1 已是完整版
# ============================================================
old_out = ROOT / "output"
if old_out.exists():
    do_delete(old_out)

# ============================================================
# 3. tex_output/ 移入 vol1/ —— 这是 VSCode Claude 做的 md→tex 转换成果
# ============================================================
tex_out = ROOT / "tex_output"
vol1_tex = ROOT / "vol1" / "tex_output"
if tex_out.exists() and tex_out != vol1_tex:
    do_move(tex_out, vol1_tex)

# ============================================================
# 4. figures_src/ 移入 vol1/ —— TikZ 插图源文件(942个), VSCode Claude 矢量化成果
# ============================================================
fig_src = ROOT / "figures_src"
vol1_fig = ROOT / "vol1" / "figures_src"
if fig_src.exists() and fig_src != vol1_fig:
    do_move(fig_src, vol1_fig)

# ============================================================
# 5. qwen_pages/ 移入 vol1/ —— Qwen3-VL 测试产物
# ============================================================
qwen = ROOT / "qwen_pages"
if qwen.exists():
    do_move(qwen, ROOT / "vol1" / "qwen_pages")

# ============================================================
# 6. 散落 py 脚本移入 scripts/
# ============================================================
scripts_dir = ROOT / "scripts"
py_to_move = [
    "fix_pages.py",
    "batch_qwen.py",
    "qwen_fix_page.py",
    "organize.py",
    "vol2/chapters_vol2/apply_clean.py",
]
for f in py_to_move:
    src = ROOT / f
    if src.exists():
        name = f.replace("vol2/chapters_vol2/", "")
        do_move(src, scripts_dir / name)

# ============================================================
# 7. 清理所有 LaTeX 编译产物 (.aux .log .out .toc)
#    不动 .tex .pdf 源文件及 _fixed.md 修复成果
# ============================================================
latex_temp_exts = ["*.aux", "*.log", "*.out", "*.toc"]
clean_dirs = [
    ROOT / "vol1" / "chapters",
    ROOT / "vol1" / "figures_src",
    ROOT / "vol1" / "tex_output",
]

for d in clean_dirs:
    if not d.exists():
        continue
    for ext in latex_temp_exts:
        for f in d.glob(ext):
            do_delete(f)

# ============================================================
# 8. 汇总
# ============================================================
print(f"\n{'='*50}")
print("清理完成。保留的修复成果：")
print(f"  vol1/chapters/    _fixed.md × 8章 + 前言/附录")
print(f"  vol2/chapters_vol2/  _fixed.md × 9章 (含第9章振动) + 前言")
print(f"  vol1/tex_output/   .tex × 8章 + 全书主文档")
print(f"  vol1/figures_src/  TikZ .tex × 942个 + .pdf 矢量图")
print(f"  vol2/physics_vol2_merged_fixed.md, cleaned_v1.md")
print(f"  根目录: pdf/ scripts/ vol1/ vol2/ run_vol2.py split_chapters.py organize_volumes.py")
