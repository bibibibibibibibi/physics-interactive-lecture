# -*- coding: utf-8 -*-
"""Build contact sheets (grids of thumbnails) for visual triage of referenced images."""
import json, os
from PIL import Image, ImageDraw, ImageFont

with open('image_worklist.json', 'r', encoding='utf-8') as f:
    records = json.load(f)

os.makedirs('triage_sheets', exist_ok=True)

COLS, ROWS = 5, 5          # 25 per sheet
CELL_W, CELL_H = 320, 300  # thumbnail cell
LABEL_H = 24
PER = COLS * ROWS

try:
    font = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 16)
except Exception:
    font = ImageFont.load_default()

for sheet_idx in range(0, len(records), PER):
    batch = records[sheet_idx:sheet_idx + PER]
    sheet = Image.new('RGB', (COLS * CELL_W, ROWS * (CELL_H + LABEL_H)), 'white')
    draw = ImageDraw.Draw(sheet)
    for j, rec in enumerate(batch):
        idx = sheet_idx + j
        img_path = os.path.join('chapters', rec['image'])
        try:
            im = Image.open(img_path).convert('RGB')
            im.thumbnail((CELL_W - 8, CELL_H - 8))
        except Exception as e:
            print(f"cannot open {img_path}: {e}")
            continue
        c, r = j % COLS, j // COLS
        x = c * CELL_W + (CELL_W - im.width) // 2
        y = r * (CELL_H + LABEL_H) + (CELL_H - im.height) // 2
        sheet.paste(im, (x, y))
        # label: index + short hash
        short = os.path.basename(rec['image'])[11:19]
        draw.text((c * CELL_W + 6, r * (CELL_H + LABEL_H) + CELL_H + 2),
                  f"#{idx} {short}", fill='red', font=font)
    out = f'triage_sheets/sheet_{sheet_idx // PER:02d}.png'
    sheet.save(out)
    print(f"saved {out} ({len(batch)} images)")

print(f"total sheets: {(len(records) + PER - 1) // PER}")
