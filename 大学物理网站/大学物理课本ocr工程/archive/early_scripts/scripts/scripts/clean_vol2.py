"""clean_vol2.py - Clean OCR errors specific to vol2 chapters."""
import re, pathlib, argparse

parser = argparse.ArgumentParser()
parser.add_argument("-i", "--input", default="physics_vol2_merged_fixed.md")
parser.add_argument("-o", "--output", default="physics_vol2_cleaned.md")
args = parser.parse_args()

text = pathlib.Path(args.input).read_text(encoding="utf-8")
orig_len = len(text)
fixes = []

# 1. Remove \yen
n = text.count("\yen")
text = text.replace("\yen", "")
if n: fixes.append(f"removed {n} \\yen")

# 2. Fix \approxeq
n = text.count("\\approxeq")
text = text.replace("\\approxeq", "\\approx")
if n: fixes.append(f"fixed {n} \\approxeq -> \\approx")

# 3. Fix \Xi _ { \\overline ... } garbled "空气" pattern
pat = r"\$\\Xi\s*_\s*\{\s*\\overline\s*\{\s*\{\s*\\mathrm\s*\{\s*\\Lambda\s*\}\s*\}\s*\}\s*\(([^)]*)\)\s*\$"
n = len(re.findall(pat, text))
text = re.sub(pat, r"空气 (\1)", text)
if n: fixes.append(f"fixed {n} garbled '空气' patterns")

# 4. Remove remaining \Xi
n = text.count("\\Xi")
text = text.replace("\\Xi", "")
if n: fixes.append(f"removed {n} remaining \\Xi")

# 5. Fix wide-spaced exponent numbers: 1 0^{5} -> 10^{5}
n = len(re.findall(r"\$(\d)\s+(\d)\s*\^", text))
text = re.sub(r"\$(\d)\s+(\d)\s*\^", r"$\1\2^", text)
# Also in non-math context
text = re.sub(r"(\d)\s+(\d)\s*\^", r"\1\2^", text)
if n: fixes.append(f"fixed {n} wide-spaced exponent numbers")

# 6. Fix wide-spaced numbers: $1 2 7 0$ -> $1270$
text = re.sub(r"\$(\d)\s+(\d)\s+(\d)\s+(\d)\s*\$", r"$\1\2\3\4$", text)
text = re.sub(r"\$(\d)\s+(\d)\s+(\d)\s*\$", r"$\1\2\3$", text)
text = re.sub(r"\$(\d)\s+(\d)\s*\$", r"$\1\2$", text)
n2 = len(re.findall(r"\$(\d)\s+(\d)\s*\$", text))
fixes.append(f"wide-spaced numbers remaining: {n2}")

# 7. Fix \bf without braces -> \mathbf
n = len(re.findall(r"\\bf\s+(?!\{)", text))
text = re.sub(r"\\bf\s+([a-zA-Z])", r"\\mathbf{\1}", text)
if n: fixes.append(f"fixed {n} \\bf -> \\mathbf")

# 8. Remove garbled \overrightarrow{5} patterns
n = len(re.findall(r"\$\\overrightarrow\s*\{\s*5\s*\}", text))
text = re.sub(r"\$\\overrightarrow\s*\{\s*5\s*\}\s*\\overrightarrow\s*\{\s*5\s*\}\s*\\overrightarrow\s*\{\s*5\s*\}\s*/\s*\(\s*\\overrightarrow", "", text)
text = re.sub(r"\$\\overrightarrow\s*\{\s*5\s*\}", "", text)
if n: fixes.append(f"removed {n} garbled \\overrightarrow{{5}} patterns")

# 9. Fix garbled table formula (common OCR pattern in table 10-1)
pat2 = r"\$\s*\\bf\s*\{\s*\\frac\s*\{\s*\\partial E\s*\}\s*\{\s*\\partial E\s*\}\s*\\bf\s*\{\s*j\s*\}\s*\\bf\s*\\frac\s*\{\s*\\partial m\s*\\cdot\s*\\partial s\s*\^\s*\{\s*-\s*1\s*\}\s*\}\s*\{\s*\\partial\s*\}\s*\)\s*\$"
n = len(re.findall(pat2, text))
text = re.sub(pat2, lambda m: "$v/(\\mathrm{m}\\cdot\\mathrm{s}^{-1})$", text)
if n: fixes.append(f"fixed {n} garbled velocity formula")

# 10. Fix \mathbb{F}, \mathbb{Q} etc -> just the letter
for var in ["F", "Q", "E", "R", "C"]:
    pat3 = rf"\\mathbb\s*\{{\s*{var}\s*\}}"
    n = len(re.findall(pat3, text))
    text = re.sub(pat3, var, text)
    if n: fixes.append(f"  \\mathbb{{{var}}} -> {var}: {n}")

# 11. Remove \\^{} pattern
n = text.count("\\^{}")
text = text.replace("\\^{}", "")
if n: fixes.append(f"removed {n} \\^{{}}")

# 12. Fix \\mathring
n = text.count("\\mathring")
text = text.replace("\\mathring", "")
if n: fixes.append(f"removed {n} \\mathring")

pathlib.Path(args.output).write_text(text, encoding="utf-8")
new_len = len(text)

print(f"Applied {len(fixes)} fix types:")
for f in fixes:
    print(f"  {f}")
print(f"\nChars: {orig_len} -> {new_len} (removed {orig_len - new_len})")
print(f"Output: {args.output} ({pathlib.Path(args.output).stat().st_size / 1024:.0f} KB)")
