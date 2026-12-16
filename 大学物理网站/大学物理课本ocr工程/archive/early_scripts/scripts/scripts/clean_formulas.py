"""clean_formulas.py - clean common LaTeX errors in MinerU output

Usage:
    python clean_formulas.py
    python clean_formulas.py -i vol2_merged.md -o vol2_cleaned.md
"""
import re, pathlib, argparse

parser = argparse.ArgumentParser()
parser.add_argument("-i", "--input", default="physics_vol1_merged.md")
parser.add_argument("-o", "--output", default="physics_vol1_cleaned.md")
args = parser.parse_args()

input_md = pathlib.Path(args.input)
output_md = pathlib.Path(args.output)

text = input_md.read_text(encoding="utf-8")
total = 0

def fix(pattern, replacement, label):
    global total
    n = len(re.findall(pattern, text))
    text_updated = re.sub(pattern, replacement, text)
    globals()["text"] = text_updated  # no effect, need different approach
    if n:
        print(f"  {label}: {n}")
    return text_updated, n

# Apply fixes sequentially
fixes = []

# 1. Stray vector fragments
for frag, desc in [
    (r"\$\s*\{\s*\.\s*O\s*x\s*\}\s*\$", "{.Ox}"),
    (r"\$\s*\{\s*\.\s*O\s*y\s*\}\s*\$", "{.Oy}"),
    (r"\$\s*\{\s*\.\s*O\s*z\s*\}\s*\$", "{.Oz}"),
]:
    n = len(re.findall(frag, text))
    text = re.sub(frag, "", text)
    if n: fixes.append(f"removed {n} '{desc}' fragments")

# 2. \\setminus as comma separator
n = len(re.findall(r"_\{\s*\\setminus\s*\}", text))
text = re.sub(r"_\{\s*\\setminus\s*\}", "_{,}", text)
if n: fixes.append(f"fixed {n} \\setminus errors")

# 3. Number spacing: $1 0^{4}$ -> $10^{4}$
n = len(re.findall(r"\$(\d+)\s+(\d+)\s*\^", text))
text = re.sub(r"\$(\d+)\s+(\d+)\s*\^", r"$\1\2^", text)
if n: fixes.append(f"fixed {n} number spacing issues")

# 4. \\pmb -> \\mathbf
n = len(re.findall(r"\\pmb\s*\{", text))
text = re.sub(r"\\pmb\s*\{", r"\\mathbf{", text)
if n: fixes.append(f"replaced {n} \\pmb -> \\mathbf")

# 5. \\upsilon -> v (velocity)
n = len(re.findall(r"\\upsilon", text))
text = re.sub(r"\\upsilon", r"v", text)
if n: fixes.append(f"replaced {n} \\upsilon -> v")

# 6. Clean empty math blocks
text = re.sub(r"\$\s*\$\n?", "", text)

# 7. Normalize spacing
text = re.sub(r"\n{4,}", "\n\n\n", text)

output_md.write_text(text, encoding="utf-8")
new_size = output_md.stat().st_size / 1024

print(f"Applied {len(fixes)} fix types:")
for f in fixes:
    print(f"  {f}")
print(f"\nOutput: {output_md} ({new_size:.0f} KB)")
