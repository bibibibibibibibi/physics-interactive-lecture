"""clean_formulas_v3.py - Final targeted cleanup.

Usage:
    python clean_formulas_v3.py
    python clean_formulas_v3.py -i vol2_cleaned_v2.md -o vol2_final.md
"""
import re, pathlib, argparse

parser = argparse.ArgumentParser()
parser.add_argument("-i", "--input", default="physics_vol1_cleaned_v2.md")
parser.add_argument("-o", "--output", default="physics_vol1_final.md")
args = parser.parse_args()

md = pathlib.Path(args.input)
text = md.read_text(encoding="utf-8")

fixes = []

# 1. Fix remaining smash patterns (nested braces)
# $\smash { { F _ { \mathrm { t } } } }$ type
n = 0
for pattern, repl in [
    (r"\$\\smash\s*\{\s*\{\s*F\s*_\s*\{", "$F_{"),
    (r"\$\\smash\s*\{\s*\{\s*", "$"),  # generic
]:
    count = len(re.findall(pattern, text))
    text = re.sub(pattern, repl, text)
    n += count

# Clean up extra closing braces left from smash removal
text = re.sub(r"\}\s*\}\s*\}\s*\$", "}$", text)
text = re.sub(r"\}\s*\}\s*\$", "}$", text)
fixes.append(f"fixed {n} remaining \\smash patterns")

# 2. Fix \mathbb{F}, \mathbb{Q}
for var in ["F", "Q"]:
    n = len(re.findall(rf"\\mathbb\s*\{{\s*{var}\s*\}}", text))
    text = re.sub(rf"\\mathbb\s*\{{\s*{var}\s*\}}", var, text)
    if n:
        fixes.append(f"  \\mathbb{{{var}}} -> {var}: {n}")

# 3. Handle \widehat{\mathbb{F}} garbled pattern
n = len(re.findall(r"\\widehat\s*\{\s*\\mathbb\s*\{\s*F\s*\}", text))
text = re.sub(r"\\widehat\s*\{\s*\\mathbb\s*\{\s*F\s*\}\s*\}", "F", text)
if n:
    fixes.append(f"  \\widehat -> removed: {n}")

# 4. Fix \mathsf remnants
for match, repl in [
    (r"\\mathsf\s*\{\s*s\s*\}", "s"),
    (r"\\mathsf\s*\{[^}]*\}", ""),
]:
    n = len(re.findall(match, text))
    text = re.sub(match, repl, text)
    if n:
        fixes.append(f"  \\mathsf removed: {n}")

# 5. Fix \mathrm{~t~} -> t, \mathrm{~n~} -> n
n = 0
for var in ["t", "n", "v", "a", "r"]:
    count = len(re.findall(rf"\\mathrm\s*\{{\s*~\s*{var}\s*~\s*\}}", text))
    text = re.sub(rf"\\mathrm\s*\{{\s*~\s*{var}\s*~\s*\}}", var, text)
    n += count
if n:
    fixes.append(f"  \\mathrm tidle cleanup: {n}")

# 6. Flag F。for manual review
f_period = []
for i, line in enumerate(text.split("\n"), 1):
    if re.search(r"F\。", line):
        f_period.append(i)
if f_period:
    fixes.append(f"\nMANUAL REVIEW: 'F。' (should be F_n etc) on lines: {f_period}")

# Save
output = pathlib.Path(args.output)
output.write_text(text, encoding="utf-8")

print("=== V3 Final Cleanup ===")
for f in fixes:
    print(f"  {f}")
print(f"\nOutput: {output} ({output.stat().st_size/1024:.0f} KB)")
