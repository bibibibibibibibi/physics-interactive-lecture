"""删除 vol2 全部章节的垃圾图引用（文字/公式扫描）。
基于 classify_v2 分类结果，阈值 score>=0.50 或 hard rule。
保留白名单：已确认的真图被误判的情况。"""
import os, re, glob

# ---- 配置 ----
MD_DIR = 'chapters_vol2'
JUNK_FILE = '/tmp/vol2_junk_set.txt'   # 由 classify_all.py 输出
# 白名单：误判为 JUNK 但实际是真图的文件名
WHITELIST = {
    'pages_100_150_029acb83ca2886de03cd974c01a50b8997bcdf635dc086abb7389323d67e1260.jpg',  # 波传播真图
}

def load_junk_set():
    with open(JUNK_FILE) as fh:
        return set(l.strip() for l in fh if l.strip())

def process_md(md_path, junk_set):
    raw = open(md_path, encoding='utf-8', newline='').read()
    lines = raw.split('\n')
    out = []
    dropped = 0
    for line in lines:
        # 匹配 ![](../images_vol2/xxx.jpg)
        m = re.match(r'^(!\[\]\(\.\./images_vol2/)([^)]+)(\.jpg\))\s*$', line.strip())
        if m:
            fname = m.group(2) + '.jpg'
            if fname in junk_set and fname not in WHITELIST:
                dropped += 1
                continue  # 删除此行
        out.append(line)
    new_raw = '\n'.join(out)
    # CRLF 保持（split('\n') 已保留 \r）
    if raw.endswith('\r\n') and not new_raw.endswith('\r\n'):
        new_raw = new_raw.replace('\n', '\r\n')
        if not new_raw.endswith('\r\n'):
            new_raw += '\r\n'
    elif raw.endswith('\n') and not new_raw.endswith('\n'):
        new_raw += '\n'
    return new_raw, dropped

def main(mode='dry-run'):
    junk_set = load_junk_set()
    print(f"JUNK 集合: {len(junk_set)} 张 (白名单 {len(WHITELIST)} 张)")
    
    md_files = sorted(glob.glob(os.path.join(MD_DIR, '*_fixed.md')))
    total = 0
    
    for md_path in md_files:
        ch = os.path.basename(md_path).split('_')[0]
        new_raw, dropped = process_md(md_path, junk_set)
        total += dropped
        
        if mode == 'apply':
            open(md_path, 'w', encoding='utf-8', newline='').write(new_raw)
            print(f"  {ch}: 删除 {dropped} 行 [APPLIED]")
        else:
            print(f"  {ch}: 将删除 {dropped} 行")
    
    print(f"\n总计: {'将删除' if mode=='dry-run' else '已删除'} {total} 行")

if __name__ == '__main__':
    import sys
    mode = sys.argv[1] if len(sys.argv) > 1 else 'dry-run'
    main(mode)
