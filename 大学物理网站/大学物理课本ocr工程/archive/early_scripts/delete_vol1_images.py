"""delete_vol1_images.py - 删除 triage_vol1_images.py 标记的公式/空白图片

处理 vol1 下三个图片目录:
- vol1/images/
- vol1/chapters/images/
- vol1/tex_output/images/
"""

import pathlib, shutil

ROOT = pathlib.Path(__file__).parent
DELETE_LIST = ROOT / "vol1" / "images_to_delete.txt"
IMAGES_DIRS = [
    ROOT / "vol1" / "images",
    ROOT / "vol1" / "chapters" / "images",
    ROOT / "vol1" / "tex_output" / "images",
]
BACKUP_DIR = ROOT / "vol1" / "images_deleted_backup"
DRY_RUN = False

if not DELETE_LIST.exists():
    print(f"错误: 找不到 {DELETE_LIST}")
    print("请先运行 triage_vol1_images.py")
    exit(1)

delete_fns = set(line.strip() for line in DELETE_LIST.read_text(encoding="utf-8").split("\n") if line.strip())
print(f"待删除: {len(delete_fns)} 个唯一文件名")

# 统计
total_existing = 0
for img_dir in IMAGES_DIRS:
    if img_dir.exists():
        count = sum(1 for fn in delete_fns if (img_dir / fn).exists())
        total_existing += count
        print(f"  {img_dir.relative_to(ROOT)}: {count} 个")

print(f"  总计: {total_existing} 个文件")

if DRY_RUN:
    print("\n[DRY RUN 模式] 不执行实际操作")
    exit(0)

# 创建备份目录
BACKUP_DIR.mkdir(parents=True, exist_ok=True)

# 移动文件到备份
moved = 0
failed = 0
for img_dir in IMAGES_DIRS:
    if not img_dir.exists():
        continue
    dir_name = img_dir.parent.name + "_" + img_dir.name if img_dir.parent.name != "vol1" else img_dir.name

    for fn in delete_fns:
        src = img_dir / fn
        if not src.exists():
            continue
        dst = BACKUP_DIR / dir_name / fn
        dst.parent.mkdir(parents=True, exist_ok=True)
        try:
            shutil.move(str(src), str(dst))
            moved += 1
        except Exception as e:
            print(f"  失败: {img_dir.relative_to(ROOT)}/{fn}: {e}")
            failed += 1

print(f"\n完成: 移动 {moved} 个文件到 {BACKUP_DIR.name}/, 失败 {failed}")
if moved > 0:
    print(f"如需恢复, 从 {BACKUP_DIR} 移回各目录")
    print(f"确认无误后, 可删除 {BACKUP_DIR}")
