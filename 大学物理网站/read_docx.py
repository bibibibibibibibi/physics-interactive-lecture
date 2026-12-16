#!/usr/bin/env python3
# -*- coding: utf-8 -*-
from docx import Document

doc = Document('大学物理网站建设规划书.docx')

print(f"段落数: {len(doc.paragraphs)}")
print(f"表格数: {len(doc.tables)}")

print("\n=== 文档内容 ===\n")
for i, para in enumerate(doc.paragraphs):
    text = para.text.strip()
    if text:
        print(f"[{i}] {text}")
