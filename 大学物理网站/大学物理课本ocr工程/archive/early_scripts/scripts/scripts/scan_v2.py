"""scan_v2.py - Quick scan of remaining issues in v2 output."""
import re, pathlib

md = pathlib.Path("physics_vol1_cleaned_v2.md").read_text(encoding="utf-8")

# Remaining problem patterns
patterns = {
    r"\\widehat\{\\mathbb": "widehat+mathbb (garbled vectors)",
    r"\\mathbb\{[FQ]\}": "mathbb{F} or mathbb{Q}",
    r"\\mathcal\{[FQP]\}": "mathcal substitutions",
    r"\\smash": "remaining smash",
    r"\\mathsf": "remaining mathsf",
    r"F\。": "F period (should be F_n etc)",
    r"\\mathrm\{\s*~\w+~\s*\}": "mathrm with tildes",
}

total = 0
for pattern, desc in patterns.items():
    n = len(re.findall(pattern, md))
    if n:
        print(f"  {desc}: {n}")
        total += n

print(f"\nTotal remaining issues: {total}")
if total < 50:
    print("Verdict: Minor - manual spot fixes or accept as-is")
elif total < 200:
    print("Verdict: Moderate - worth a targeted Qwen3-VL pass on affected pages")
else:
    print("Verdict: Significant - need broader Qwen3-VL coverage")
