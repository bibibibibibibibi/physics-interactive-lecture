# -*- coding: utf-8 -*-
"""Generate IMAGES_REDRAW_PLAN.md from worklist + manual classification."""
import json, os

with open('image_worklist.json', 'r', encoding='utf-8') as f:
    records = json.load(f)

# classification by index: 'V' = vectorizable line art, 'M' = maybe (3D shading / hand / complex apparatus), 'S' = skip
SKIP = {0,1,6,9,10,12,15,17,18,22,25,26,28,29,31,34,41,50,51,54,55,56,58,62,63,68,69,73,81,90,91,95,99,100,102,114,116,131,132,134,135,167,182,183,191,192,196,197,198,232,239,242,258,260,262,266,276,299,300,310,313,314,322}
MAYBE = {36,49,61,85,142,150,151,166,168,184,190,223,227,231,257,259,277,278,285,290,292,298,309,315,321}

SKIP_REASON = {
    0:'文字截图',1:'公式截图',6:'公式截图',9:'公式截图',10:'公式截图',12:'例题标签',15:'公式截图',17:'公式截图',
    18:'人物照片',22:'二维码',25:'公式截图',26:'公式截图',28:'公式截图',29:'公式截图',31:'公式截图',34:'例题标签',
    41:'例题标签',50:'人物照片',51:'二维码',54:'二维码',55:'公式截图',56:'公式截图',58:'例题标签',62:'例题标签',
    63:'二维码',68:'例题标签',69:'公式截图',73:'二维码',81:'二维码',90:'文字截图',91:'公式截图',95:'公式截图',
    99:'二维码',100:'二维码',102:'公式截图',114:'文字截图',116:'照片',131:'照片',132:'照片',134:'资料拼图',
    135:'公式截图',167:'文字截图',182:'人物照片',183:'二维码',191:'人物照片',192:'设备照片',196:'设备照片',
    197:'照片',198:'照片',232:'闪电照片',239:'照片',242:'照片',258:'例题标签',260:'电缆照片',262:'照片',
    266:'照片',276:'照片',299:'人物照片',300:'二维码',310:'照片',313:'二维码',314:'二维码',322:'人物照片',
}
MAYBE_REASON = {
    36:'实验小车装置(小)'.replace('(小)','(小图)'),49:'扫描太淡',61:'弹簧照片质感',85:'夹具机械图',142:'人物(滑冰者)',
    150:'旋转线圈复合图',151:'火箭喷管',166:'网格轨迹图',168:'电子云点彩图',184:'球体阴影',190:'示波器小图',
    223:'水分子球体阴影',227:'球体阴影',231:'示波管装置',257:'圆柱电容阴影',259:'验电器装置',277:'验电器装置',
    278:'静电感应装置',285:'圆柱电容阴影',290:'叠块装置',292:'电池圆柱阴影',298:'气缸仪表装置',
    309:'线圈球复合图',315:'右手定则(手)',321:'手持线圈(手)',
}

lines = []
lines.append('# 插图矢量化重画计划\n')
lines.append('从 8 个章节 md 中提取出 **325** 张被引用图片，经逐张目测分类：\n')
nv = sum(1 for i in range(325) if i not in SKIP and i not in MAYBE)
nm = len(MAYBE); ns = len(SKIP)
lines.append(f'- 可矢量化 (V): **{nv}** 张 — 线稿图，用 TikZ 重画')
lines.append(f'- 待定 (M): **{nm}** 张 — 3D 阴影/人物/复杂装置，之后再定')
lines.append(f'- 跳过 (S): **{ns}** 张 — 照片/二维码/公式截图/文字截图，不重画\n')
lines.append('## 输出规范\n')
lines.append('- 每张图用 TikZ 重画，编译为 **PDF 矢量图**')
lines.append('- 文件名与原图一致（仅扩展名 `.jpg` → `.pdf`），统一存于 `chapters/figures/`')
lines.append('- 完成后更新 md 引用 `images/xxx.jpg` → `figures/xxx.pdf`，并同步到 `tex_output/`')
lines.append('- 原 jpg 保留不动')
lines.append('- 状态： `[ ]` 待做 / `[x]` 已完成并验证\n')
lines.append('## 工作流程（每张图）\n')
lines.append('1. 查看原图 + md 上下文，理解物理内容')
lines.append('2. 编写 standalone TikZ 源文件 `figures_src/<name>.tex`')
lines.append('3. XeLaTeX 编译 → 目视检查 → 不满意则迭代')
lines.append('4. 满意后拷贝 PDF 到 `chapters/figures/`，更新 md 引用，在下方打勾\n')
lines.append('## 图片清单\n')
lines.append('| # | 状态 | 分类 | 图片 | 章节 | 说明 |')
lines.append('|---|------|------|------|------|------|')

for i, rec in enumerate(records):
    name = os.path.basename(rec['image'])
    short = name[11:27]
    ch = rec['chapter'][:2]
    # brief description from context
    ctx = ''
    for b in rec.get('before', []):
        if b and not b.startswith('![') and len(b) > 4:
            ctx = b
    ctx = ctx.replace('|', '/').replace('$', '')[:40]
    if i in SKIP:
        cat, note, st = 'S', SKIP_REASON.get(i, ''), '—'
    elif i in MAYBE:
        cat, note, st = 'M', MAYBE_REASON.get(i, ''), '待定'
    else:
        cat, note, st = 'V', ctx, '[ ]'
    lines.append(f'| {i} | {st} | {cat} | `{short}…` | ch{ch} | {note} |')

with open('IMAGES_REDRAW_PLAN.md', 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines) + '\n')
print(f"plan written: V={nv} M={nm} S={ns}")
