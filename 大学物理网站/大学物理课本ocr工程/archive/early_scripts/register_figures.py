import re, sys, os, subprocess

md_file = sys.argv[1]
plan_file = sys.argv[2]
page_prefix = sys.argv[3]  # e.g. pages_100_150
hashes = sys.argv[4:]  # list of full hashes

src = r'C:\Users\Administrator\Desktop\大学物理课本ocr工程\figures_src'
dst = r'C:\Users\Administrator\Desktop\大学物理课本ocr工程\chapters\figures'

# Copy PDFs
for h in hashes:
    pdf = f'{page_prefix}_{h}.pdf'
    subprocess.run(['cp', os.path.join(src, pdf), os.path.join(dst, pdf)], shell=True)

# Update md
with open(md_file, 'r', encoding='utf-8') as f:
    md = f.read()
for h in hashes:
    md = md.replace(f'images/{page_prefix}_{h}.jpg', f'figures/{page_prefix}_{h}.pdf')
with open(md_file, 'w', encoding='utf-8') as f:
    f.write(md)

# Update plan
with open(plan_file, 'r', encoding='utf-8') as f:
    plan = f.read()
for h in hashes:
    trunc = h[:12]
    pattern = rf'(\| \d+ \| )\[ \]( \| V \| `\d{{2}}_{trunc})'
    plan = re.sub(pattern, r'\1[x]\2', plan)
with open(plan_file, 'w', encoding='utf-8') as f:
    f.write(plan)

print(f"Registered {len(hashes)} figures")
