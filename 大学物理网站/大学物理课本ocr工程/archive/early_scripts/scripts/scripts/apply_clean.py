"""Apply clean_vol2 fixes to each chapter file individually."""
import re, os, sys

os.chdir(os.path.dirname(os.path.abspath(__file__)))

files = sorted([f for f in os.listdir('.') if f.endswith('.md') and not f.endswith('_fixed.md')])

for fname in files:
    with open(fname, 'r', encoding='utf-8') as f:
        text = f.read()

    orig_len = len(text)

    # Fixes
    text = text.replace('\yen', '')
    text = text.replace('\\approxeq', '\\approx')
    text = text.replace('\\Xi', '')
    text = text.replace('\\^{}', '')
    text = text.replace('\\mathring', '')

    # Wide-spaced exponents
    text = re.sub(r'(\d)\s+(\d)\s*\^', r'\1\2^', text)

    # Wide-spaced numbers in math mode
    text = re.sub(r'\$(\d)\s+(\d)\s+(\d)\s+(\d)\s*\$', r'$\1\2\3\4$', text)
    text = re.sub(r'\$(\d)\s+(\d)\s+(\d)\s*\$', r'$\1\2\3$', text)
    text = re.sub(r'\$(\d)\s+(\d)\s*\$', r'$\1\2$', text)

    # \bf without braces
    text = re.sub(r'\\bf\s+([a-zA-Z])', r'\\mathbf{\1}', text)

    # Garbled \overrightarrow{5}
    text = re.sub(r'\$\\overrightarrow\s*\{\s*5\s*\}\s*\\overrightarrow\s*\{\s*5\s*\}\s*\\overrightarrow\s*\{\s*5\s*\}\s*/\s*\(\s*\\overrightarrow', '', text)
    text = re.sub(r'\$\\overrightarrow\s*\{\s*5\s*\}', '', text)

    # \mathbb patterns
    for var in ['F', 'Q', 'E', 'R', 'C']:
        text = re.sub(rf'\\mathbb\s*\{{\s*{var}\s*\}}', var, text)

    # Fix garbled Xi-air pattern
    text = re.sub(
        r'\$\\Xi\s*_\s*\{\s*\\overline\s*\{\s*\{\s*\\mathrm\s*\{\s*\\Lambda\s*\}\s*\}\s*\}\s*\(([^)]*)\)\s*\$',
        r'空气 (\1)',
        text
    )

    out = fname.replace('.md', '_fixed.md')
    with open(out, 'w', encoding='utf-8') as f:
        f.write(text)

    tables = len(re.findall(r'<table>', text))
    pmb = text.count('\\pmb')
    wide_nums = len(re.findall(r'\$(\d)\s+(\d)\s+(\d)', text))
    print(f'{fname}: removed {orig_len-len(text)} chars, {tables} tables, {pmb} pmb, {wide_nums} wide-nums remain')
