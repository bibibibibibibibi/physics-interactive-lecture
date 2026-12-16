"""clean_formulas_v2.py - Advanced cleanup for remaining formula errors.

Usage:
    python clean_formulas_v2.py
    python clean_formulas_v2.py -i vol2_cleaned.md -o vol2_cleaned_v2.md
"""
import re, pathlib, argparse

parser = argparse.ArgumentParser()
parser.add_argument("-i", "--input", default="physics_vol1_cleaned.md")
parser.add_argument("-o", "--output", default="physics_vol1_cleaned_v2.md")
args = parser.parse_args()

md_path = pathlib.Path(args.input)
text = md_path.read_text(encoding="utf-8")

fixes = []

# 1. Remove \smash{...} wrapper, keep content inside
n = len(re.findall(r"\\smash\s*\{", text))
text = re.sub(r"\\smash\s*\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}", r"\1", text)
fixes.append(f"removed {n} \\smash wrappers")

# 2. Remove \scriptstyle - it's just a font size directive
n = len(re.findall(r"\\scriptstyle\s+", text))
text = re.sub(r"\\scriptstyle\s+", "", text)
fixes.append(f"removed {n} \\scriptstyle")

# 3. Fix \mathfrak{t} -> t, \mathfrak{n} -> n (common physics variables)
for var in ["t", "n", "a", "v", "r", "i", "j", "k"]:
    n = len(re.findall(rf"\\mathfrak\s*\{{\s*{var}\s*\}}", text))
    text = re.sub(rf"\\mathfrak\s*\{{\s*{var}\s*\}}", var, text)
    if n:
        fixes.append(f"  \\mathfrak{{{var}}} -> {var}: {n}")

# 4. Fix \varnothing -> 0 or appropriate (usually 0 in physics context)
n = len(re.findall(r"\\varnothing", text))
text = re.sub(r"\\varnothing", r"0", text)
if n:
    fixes.append(f"replaced {n} \\varnothing -> 0")

# 5. Fix over-escaped math: $\mathrm { _ t }$ -> $_t$
text = re.sub(r"\\mathrm\s*\{\s*_\s*(\w)\s*\}", r"_{\1}", text)
n_sub = len(re.findall(r"_\{\s*\\mathrm\s*\{\s*_\s*\w\s*\}", text))

# 6. Fix $\mathsf { s }$ -> s
n = len(re.findall(r"\\mathsf\s*\{\s*s\s*\}", text))
text = re.sub(r"\\mathsf\s*\{\s*s\s*\}", "s", text)
if n:
    fixes.append(f"fixed {n} \\mathsf{{s}}")

# 7. Remove empty/weird braces
text = re.sub(r"\{\s*\}", "", text)

output = pathlib.Path(args.output)
output.write_text(text, encoding="utf-8")
size_kb = output.stat().st_size / 1024

print("=== V2 Cleanup Results ===")
for f in fixes:
    print(f"  {f}")
print(f"\nOutput: {output} ({size_kb:.0f} KB)")
print(f"Original: {md_path} ({md_path.stat().st_size/1024:.0f} KB)")
