"""organize_volumes.py - 将上下册文件分别归入 vol1/ vol2/ 子目录"""
import shutil, pathlib

ROOT = pathlib.Path(__file__).parent
V1 = ROOT / "vol1"
V2 = ROOT / "vol2"
V1.mkdir(exist_ok=True)
V2.mkdir(exist_ok=True)

# (src_name, dst_parent_dir)
moves = [
    # --- Vol 1 ---
    ("physics_vol1_merged.md",    V1),
    ("physics_vol1_cleaned.md",   V1),
    ("physics_vol1_cleaned_v2.md",V1),
    ("physics_vol1_final.md",     V1),
    ("physics_vol1_final.tex",    V1),
    ("output_vol1",               V1),
    ("images",                    V1),
    ("chapters",                  V1),
    # --- Vol 2 ---
    ("physics_vol2_merged.md",    V2),
    ("physics_vol2_cleaned.md",   V2),
    ("physics_vol2_cleaned_v2.md",V2),
    ("physics_vol2_final.md",     V2),
    ("output_vol2",               V2),
    ("images_vol2",               V2),
    ("chapters_vol2",             V2),
]

for src_name, parent in moves:
    src_path = ROOT / src_name
    if not src_path.exists():
        print(f"  SKIP: {src_name}")
        continue

    dst_path = parent / src_name
    if dst_path.exists():
        shutil.rmtree(dst_path) if dst_path.is_dir() else dst_path.unlink()

    shutil.move(str(src_path), str(dst_path))
    print(f"  OK: {src_name} -> {parent.name}/")

print(f"\n=== Done ===")
for d in [V1, V2]:
    print(f"\n{d.name}/")
    for item in sorted(d.iterdir()):
        sz = f" ({item.stat().st_size/1024:.0f} KB)" if item.is_file() else "/"
        print(f"  {item.name}{sz}")
