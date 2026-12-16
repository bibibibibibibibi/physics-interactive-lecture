"""delete_vol2_images.py - 删除 triage_vol2_images.py 标记的公式/空白图片

运行前请确认:
1. 已运行 triage_vol2_images.py 生成 images_to_delete.txt
2. 已检查 physics_vol2_cleaned.md 确认清理正确
3. 建议先备份 images_vol2/ 目录
"""

import pathlib, shutil, os

ROOT = pathlib.Path(__file__).parent
IMAGES_DIR = ROOT / "vol2" / "images_vol2"
DELETE_LIST = ROOT / "vol2" / "images_to_delete.txt"
BACKUP_DIR = ROOT / "vol2" / "images_deleted_backup"
DRY_RUN = False  # True = 只预览不执行

if not DELETE_LIST.exists():
    print(f"错误: 找不到 {DELETE_LIST}")
    print("请先运行 triage_vol2_images.py")
    exit(1)

delete_fns = [line.strip() for line in DELETE_LIST.read_text(encoding="utf-8").split("\n") if line.strip()]
print(f"待删除: {len(delete_fns)} 个文件")

# 检查文件是否存在
missing = [fn for fn in delete_fns if not (IMAGES_DIR / fn).exists()]
existing = [fn for fn in delete_fns if (IMAGES_DIR / fn).exists()]
print(f"  存在: {len(existing)}")
print(f"  已缺失: {len(missing)}")

if DRY_RUN:
    print("\n[DRY RUN 模式] 以下文件将被删除:")
    for fn in existing[:20]:
        print(f"  {fn}")
    if len(existing) > 20:
        print(f"  ... 还有 {len(existing)-20} 个")
    print(f"\n总计: {len(existing)} 个文件将被删除")
    exit(0)

# 创建备份目录
BACKUP_DIR.mkdir(parents=True, exist_ok=True)

# 执行删除(移动到备份)
moved = 0
failed = 0
for fn in existing:
    src = IMAGES_DIR / fn
    dst = BACKUP_DIR / fn
    try:
        shutil.move(str(src), str(dst))
        moved += 1
    except Exception as e:
        print(f"  失败: {fn}: {e}")
        failed += 1

print(f"\n完成: 移动 {moved} 个文件到 {BACKUP_DIR.name}/, 失败 {failed}")

if moved > 0:
    print(f"如需恢复, 从 {BACKUP_DIR} 移回 {IMAGES_DIR.name}/")
    print(f"确认无误后, 可删除 {BACKUP_DIR}")
