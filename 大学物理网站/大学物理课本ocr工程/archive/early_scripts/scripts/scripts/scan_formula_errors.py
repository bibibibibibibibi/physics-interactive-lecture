"""scan_formula_errors.py - Find pages with garbled formulas in MinerU output."""
import re, pathlib

md = pathlib.Path("physics_vol1_merged.md").read_text(encoding="utf-8")

# Patterns that indicate garbled formula output
garbled = [
    r"\\smash", r"\\widehat\{\\mathbb", r"\\varnothing", r"\\mathfrak",
    r"\\mathcal\{[QFPR]\}", r"\\pmb", r"\\scriptstyle",
    r"\\displaystyle.*\\mathrm\{_",  # over-nested formatting
]

print("=== Formula Error Scan ===\n")
total_lines = len(md.split("\n"))

for pattern in garbled:
    matches = [(m.start(), m.group()) for m in re.finditer(pattern, md)]
    if matches:
        # Find which line each match is on
        lines = []
        for pos, match in matches[:5]:  # first 5 samples
            line_num = md[:pos].count("\n") + 1
            context = md[pos:pos+80].replace("\n", " ")
            lines.append(f"  L{line_num}: ...{context}...")
        print(f"'{pattern}': {len(matches)} occurrences")
        for l in lines:
            print(l)
        if len(matches) > 5:
            print(f"  ... and {len(matches)-5} more")
        print()

# Count formula blocks
display_math = len(re.findall(r"\$\$", md)) // 2
inline_math = len(re.findall(r"(?<!\$)\$(?!\$)[^$]+\$(?!\$)", md))
print(f"Display formulas ($$): ~{display_math}")
print(f"Inline formulas ($): ~{inline_math}")

# Estimate "good" vs "bad" formula pages
# Pages with \smash or \mathcal are likely garbled
bad_lines = set()
for pattern in garbled:
    for m in re.finditer(pattern, md):
        line_num = md[:m.start()].count("\n") + 1
        bad_lines.add(line_num)

print(f"\nLines with formula errors: {len(bad_lines)} out of {total_lines}")
print(f"Estimated affected: ~{len(bad_lines) / max(total_lines, 1) * 100:.1f}% of lines")
