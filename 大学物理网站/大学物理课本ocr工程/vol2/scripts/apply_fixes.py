#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""定点修复 vol2 _fixed.md（CRLF 安全）。逐项精确替换。"""
import sys, io

VOL2 = "/Users/xm/Desktop/大学物理课本ocr工程/vol2"
CH = lambda n: f"{VOL2}/chapters_vol2/{n}_fixed.md"

# (path, old, new) 列表；old/new 用 \r\n 表达 CRLF
FIXES = [
    # ---- ch00: 删除 OCR 重复的标题块 (行27-33) ----
    (CH('00_前言'),
     "# 物理学\r\n\r\n# （第七版）下册\r\n\r\n东南大学等七所工科院校 编\r\n\r\n马文蔚 解希顺 周雨青 改编\r\n",
     ""),

    # ---- ch10 L269: 重建被 OCR 破坏的 D 点波动公式 ----
    (CH('10_第十章_波动'),
     r"\cos { \left[ { 4 \pi \left( { { t - { \frac { A D } { u } } }  } } \righ\right)t] }",
     r"\cos \left[ { 4 \pi \left( { { t - \frac { A D } { u } } } \right) } \right] "),

    # ---- ch10 L764: \widecheck 需 mathabx，替换为标准 \check ----
    (CH('10_第十章_波动'),
     r"y _ { \widecheck { \Sigma } }",
     r"y _ { \check { \Sigma } }"),

    # ---- ch14 L213: 空 \mathbf{} 应为 $l' = l_0$ ----
    (CH('14_第十四章_相对论'),
     r"${ \mathbf  } l ^ { \prime } = { \mathbf  } l _ { 0 }$",
     r"$l ^ { \prime } = l _ { 0 }$"),

    # ---- ch14 L233: 空 \mathbf{} 与 \mathbf{\prime} 应为 $l < l'$ ----
    (CH('14_第十四章_相对论'),
     r"${ \mathbf  } l { < } l { \mathbf { \prime }}$",
     r"$l < l ^ { \prime }$"),

    # ---- ch14 L337: 未闭合 \overline + 乱码箭头，重建为衰变方程 ----
    (CH('14_第十四章_相对论'),
     r"\mu ^ { \pm } \overrightarrow { \mathrm { - } \mu ^ { \pm } } + \nu + \overline { { \nu }$\mu$ 子的衰变规律与放射性元素的衰变规律相同.",
     r"$\mu ^ { \pm } \rightarrow \mu ^ { \pm } + \nu + \overline { \nu }$ 子的衰变规律与放射性元素的衰变规律相同."),

    # ---- ch14 L339: \mathrm{e} 缺闭括号 + 多余 $，重包为公式 ----
    (CH('14_第十四章_相对论'),
     r"N = N _ { 0 } \mathrm { e } ^ { - \iota / \tau _ { 0 }$\tau _ { 0 }$ 叫做平均寿命.",
     r"$N = N _ { 0 } \mathrm { e } ^ { - \iota / \tau _ { 0 } }$ ， $\tau _ { 0 }$ 叫做平均寿命."),

    # ---- ch14 L1100: $v=0.6c(~c$ 多余 $ ----
    (CH('14_第十四章_相对论'),
     r"$v = 0.6 c ( ~ c$ 为真空中光速)",
     r"$v = 0.6 c$ ( ~ c 为真空中光速)"),

    # ---- ch14 L1100: 破坏的 \sqrt{\frac{\Pi}{}} 删除 ----
    (CH('14_第十四章_相对论'),
     r"\Delta t ^ { \prime } = 10 \mathrm { ~ s ~ } \sqrt { \frac  { \Pi }}$ (火箭上的钟)",
     r"\Delta t ^ { \prime } = 10 \mathrm { ~ s ~ }$ (火箭上的钟)"),

    # ---- ch14 L774: 核聚变式缺 \binom 基与 \xrightarrow 参数 ----
    (CH('14_第十四章_相对论'),
     r"$$  _ { 1 } ^ { 2 } \mathbf { H } +  _ { 1 } ^ { 3 } \mathbf { H } \xrightarrow [ ]   _ { 2 } ^ { 4 } \mathbf { H } \mathbf { e } +  _ { 0 } ^ { 1 } \mathbf { n } $$",
     r"$$ \binom { 2 } { 1 } \mathbf { H } + \binom { 3 } { 1 } \mathbf { H } \xrightarrow [ ] { } \binom { 4 } { 2 } \mathbf { H } \mathbf { e } + \binom { 1 } { 0 } \mathbf { n } $$"),

    # ---- ch09 L555: 拍频公式 OCR 严重错位（|\nu2-\nu1| \ll (\nu2+\nu1)）----
    (CH('09_第九章_振动'),
     r"这里只讨论两个简谐振动的频率 $\nu _ { 1 } \nu _ { 2 }$ 都比较大，而两频率之差却很小，即 $\mid \nu _ { 2 } ^  { - } \nu _ { 1 } ^  \mid \ll \left( \nu _ { 2 } ^  { + } \nu _ { 1 } ^  \right)$ 的情况.",
     r"这里只讨论两个简谐振动的频率 $\nu _ { 1 } , \nu _ { 2 }$ 都比较大，而两频率之差却很小，即 $\left| \nu _ { 2 } - \nu _ { 1 } \right| \ll \left( \nu _ { 2 } + \nu _ { 1 } \right)$ 的情况."),

    # ---- ch09 L599: 拍频句尾重复片段 + 错位的 图9-$，重建 ----
    (CH('09_第九章_振动'),
     r"因此，拍频 ,T为相邻两次振动最强之间的时间(图9-$\nu = \frac { 1 } { T } = \nu _ { \scriptscriptstyle 2 } - \nu _ { \scriptscriptstyle 1 }$",
     r"因此，拍频 $\nu = \frac { 1 } { T } = \nu _ { \scriptscriptstyle 2 } - \nu _ { \scriptscriptstyle 1 }$"),
]


def main():
    for path, old, new in FIXES:
        with open(path, 'r', encoding='utf-8', newline='') as f:
            data = f.read()
        if old not in data:
            print(f"[SKIP] 未命中: {path}\n   old={old[:60]!r}")
            continue
        cnt = data.count(old)
        data = data.replace(old, new)
        with open(path, 'w', encoding='utf-8', newline='') as f:
            f.write(data)
        print(f"[OK] {path}  替换 {cnt} 处")


if __name__ == '__main__':
    main()
