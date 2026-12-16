#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Backfill 17 missing Chapter-3 figures into _fixed.md.

For each missing figure, anchor on the FIRST in-text reference line
("如图3-X所示" / "(图3-X)" / "图3-X"), then insert the block:
    (blank)
    ![](figures/<hash>.png)
    图3-X <caption>
    (blank)
matching the existing figure convention (CRLF preserved).
"""
import os
import re

CHAPTER = "/Users/xm/Desktop/大学物理课本ocr工程/vol1/chapters/03_第三章_动量守恒定律和能量守恒定律_fixed.md"

# fig_no -> (hash, caption)
FIGS = {
    3:  ("pages_50_100_08b815985ee91b59e94a511539eb6c03bcdec95ab2710ec3e840eebadfe570e1", "图3-3"),
    4:  ("pages_50_100_ee21e9474a05eeedd23e389790e5ea1a8d4c9a5d829ba4a8ddff4e78216e7b4b", "图3-4"),
    8:  ("pages_50_100_e920de6ede5e46a2552b23db2a644b2984cc2a9c77c55f202d9620de4e3f6900", "图3-8"),
    12: ("pages_50_100_a2e7657736a9cc929ed767c4915220f06e839c58e8355c1c07f1934d37aaa9e9", "图3-12"),
    20: ("pages_50_100_d063d7bee0c5d44e4df5cbbc7ce4c4098afe47f1d355ce8372b3ce5afaa5a427", "图3-20"),
    21: ("pages_50_100_0f38e41ed37404684fab07aa34066d42eb6725f689afd61e98b3a624ce5cf623", "图3-21"),
    22: ("pages_100_150_3cbfbd726b5ca45141d8032b8983554abdb89fc1c7a3ac5ea0590b1f5776e091", "图3-22"),
    23: ("pages_100_150_dc4068b337bb9f792c44be31f3386cd5af2aab52566689caf34660b48c70f2d4", "图3-23"),
    24: ("pages_100_150_5b47d97cbb768cd2c37020146ab994a018141a268a6bc591468eba6a4a5f09f3", "图3-24 质心"),
    25: ("pages_100_150_fb3024b5e5ad0fcfee79182ed05bfb64adc056fbfa3813841cec20b21bba46d3", "图3-25 质心位置的确定"),
    26: ("pages_100_150_93c411c0f5a494b51e04e4f307e7b19c83da025c21073edb121be62e9a0a2374", "图3-26"),
    27: ("pages_100_150_1a3c3a0d6de05890786fae2584f903817528183cbefe44881cfff357a9a6b29d", "图3-27"),
    28: ("pages_100_150_72a83e61fb08e7bb3a66a7fd418bfb45b17263b7e5e01ced9962e1dd80841a84", "图3-28"),
    29: ("pages_100_150_73300fadc54804dc0610d9c57c3236492845e6ba3864922ff68b8c37ec28fd8c", "图3-29"),
    30: ("pages_100_150_2f6c667ca2d0eef1c0ad3acf825c630284a8c2a417ee31ac5266267a922fbc77", "图3-30 几种对称性的物体"),
    31: ("pages_100_150_f2a91a7be93325a598bde7e761c275104b70aea628e893924c89d1320f29e2ca", "图3-31 时间不变性"),
    32: ("pages_100_150_b077ec01aa5934b0fbd8696d1db0e0c3a96d3716ef653b52022bb71363eb71cf", "图3-32 空间平移不变性"),
}

ANCHOR = {f: re.compile(r'图\s*3-%d(?![0-9])' % f) for f in FIGS}


def main():
    with open(CHAPTER, "r", encoding="utf-8", newline="") as fh:
        data = fh.read()
    # normalize to list of lines without terminators
    lines = data.split("\r\n") if "\r\n" in data else data.split("\n")
    out = []
    inserted = set()
    for line in lines:
        out.append(line)
        for f in FIGS:
            if f in inserted:
                continue
            if ANCHOR[f].search(line):
                h, cap = FIGS[f]
                out.append("")                       # blank line
                out.append("![](figures/%s.png)" % h)
                out.append(cap)
                out.append("")                       # trailing blank
                inserted.add(f)
                break
    # rejoin preserving CRLF
    with open(CHAPTER, "w", encoding="utf-8", newline="") as fh:
        fh.write("\r\n".join(out))
        if data.endswith("\r\n") or data.endswith("\n"):
            fh.write("\r\n")
    print("Inserted figures:", sorted(inserted))
    print("Total inserted count:", len(inserted))
    missing = set(FIGS) - inserted
    if missing:
        print("WARNING not inserted (no anchor found):", sorted(missing))


if __name__ == "__main__":
    main()
