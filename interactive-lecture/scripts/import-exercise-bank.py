#!/usr/bin/env python3
"""Stage stems and illustrations from Word for comparison with the edited bank.

The Word sources interleave exercises and worked solutions. Only paragraphs
before the solution marker are eligible for automatic import. The audited
exceptions below identify stems or illustrations laid out irregularly in Word.
"""

import argparse
from collections import Counter
from dataclasses import dataclass
from io import BytesIO
import json
from pathlib import Path
import posixpath
import re
import shutil
import xml.etree.ElementTree as ET
from zipfile import ZipFile

LECTURE = Path(__file__).resolve().parents[1]
IMPORT_DIR = LECTURE.parent / "work" / "classroom" / "exercise-import"
NS = {
    "w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
    "m": "http://schemas.openxmlformats.org/officeDocument/2006/math",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "v": "urn:schemas-microsoft-com:vml",
    "mc": "http://schemas.openxmlformats.org/markup-compatibility/2006",
}
FIGURES = {"drawing", "pict", "AlternateContent"}
CAPTION = re.compile(r"^\s*(?:题?\s*\d+\s*[-–—−－]\s*\d+\s*(?:习题)?图\s*[。.．]?|图\s*[（(]?[a-d][)）]?)\s*$")
SOLUTION_START = re.compile(
    r"^\s*[【\[（(]?\s*(?:分[析折]"
    r"|解答|[解证答](?=\s|[：:．.（(1-9]|由|设|根|依|$)|答案|依题意)"
)
SOLUTION_INLINE = re.compile(
    r"分[析折]\s*[与和及]\s*解|分[析折](?=\s+(?:\S)|[：:])"
    r"|(?<=[。.?？!！)）])\s*解(?=[\s：:（(]|由|设|根)"
)
OPTION = re.compile(r"(?<![_^])[（(]\s*([A-EＡ-Ｅ])\s*[)）](?!\s*[/=])")
OPTION_LINE = re.compile(r"^([A-E])\s+(?=\S)")
LEAK = re.compile(r"分[析折]\s*[与和及]\s*解|正确答案|故选\s*[（(]?\s*[A-EＡ-Ｅ]|由题意知")
SUPERSCRIPTS = str.maketrans("0123456789+-=()ni", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱ")
SUBSCRIPTS = str.maketrans("0123456789+-=()aeiouhrstvx", "₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑᵢₒᵤₕᵣₛₜᵥₓ")

# Stop on a specific first solution paragraph when the Word file lost its
# marker. The quoted prefixes also guard against importing from revised files.
FORCED_BOUNDARIES = {
    (5, 35): "(1) 有关相对论动能",
    (8, 7): "术中又称为互感现象",
}

# Confirmed omissions in the supplied files, rather than invented questions.
MISSING_NUMBERS = {2: {26}}
LAST_NUMBER = {1: 32, 2: 27, 5: 38, 6: 40, 7: 41, 8: 31, 9: 37, 10: 37, 11: 48, 12: 33, 13: 39}

# Word sometimes anchors a composite figure to the worked solution. Reuse
# only the audited question panel. Crop bounds are percentages of the
# figure as displayed in Word, after its own crop has been applied.
QUESTION_FIGURES = {
    (1, 7): [("rId8", (0, 0, 100, 34))],
    (1, 10): [("rId11", (0, 0, 53, 100))],
    (1, 15): [],
    (1, 19): [("rId16", (0, 0, 54, 100))],
    (1, 21): [("rId18", (0, 0, 100, 48))],
    (1, 30): [("rId22", (0, 0, 100, 57))],
    (2, 4): [],
    (2, 6): [],
    (2, 14): [("rId32", None)],
    (5, 8): [],
    (5, 9): [],
    (5, 10): [],
    (5, 19): [("rId26", None)],
    (5, 21): [("rId31", None)],
    (5, 22): [("rId32", None)],
    (5, 24): [("rId40", (0, 0, 47, 100))],
    (5, 29): [("rId43", None)],
    (5, 36): [("rId50", None)],
    (5, 37): [("rId51", None)],
    (6, 8): [],
    (6, 10): [],
    (6, 13): [("rId12", (0, 0, 49, 91))],
    (6, 14): [("rId13", (0, 0, 31, 91))],
    (6, 16): [],
    (6, 21): [("rId17", (0, 0, 100, 32))],
    (6, 25): [("rId20", (0, 0, 100, 49))],
    (6, 28): [("rId21", None)],
    (7, 6): [("rId6", None)],
    (7, 9): [],
    (7, 10): [("rId8", None)],
    (7, 11): [("rId9", None), ("rId10", None), ("rId11", None)],
    (7, 13): [("rId13", (0, 0, 52, 89))],
    (7, 14): [("rId14", (0, 0, 51, 88))],
    (7, 15): [("rId15", (0, 0, 49, 90))],
    (7, 16): [],
    (7, 17): [("rId17", (0, 0, 48, 85))],
    (7, 22): [],
    (7, 29): [],
    (7, 35): [("rId27", None)],
    (7, 37): [("rId30", None)],
    (7, 39): [("rId31", (0, 0, 36, 84))],
    (8, 9): [("rId6", None)],
    (8, 13): [("rId8", (0, 0, 53, 88))],
    (8, 14): [("rId9", (0, 0, 31, 85))],
    (8, 18): [("rId12", (0, 0, 45, 88))],
    (8, 19): [("rId13", (0, 0, 51, 84))],
    (9, 2): [("rId9", (0, 0, 57, 100))],
    (9, 3): [("rId10", (0, 0, 53, 87))],
    (9, 5): [("rId11", (0, 0, 55, 90))],
    (9, 10): [("rId19", (0, 0, 51, 100))],
    (9, 11): [("rId20", (0, 0, 50, 49))],
    (9, 14): [("rId23", (0, 0, 36, 82))],
    (9, 16): [("rId27", (0, 0, 58, 84))],
    (9, 18): [("rId29", (0, 0, 55, 85))],
    (9, 19): [("rId30", None)],
    (9, 21): [("rId31", None)],
    (9, 22): [("rId32", (0, 0, 59, 86))],
    (9, 23): [("rId33", (0, 0, 34, 90))],
    (9, 24): [("rId34", None)],
    (9, 29): [("rId36", None)],
    (9, 30): [("rId37", (0, 0, 59, 90))],
    (9, 33): [("rId38", None)],
    (10, 1): [("rId7", None), ("rId8", None)],
    (10, 3): [("rId9", (0, 0, 58, 86))],
    (10, 14): [("rId14", None)],
    (10, 15): [("rId15", (0, 0, 43, 100))],
    (10, 16): [("rId15", (44, 0, 100, 100))],
    (10, 17): [("rId16", (0, 0, 55, 88))],
    (10, 22): [("rId18", (0, 0, 42, 100))],
    (10, 23): [("rId18", (50, 0, 100, 100))],
    (10, 24): [("rId19", None)],
    (10, 25): [("rId21", None)],
    (10, 30): [("rId24", None)],
    (10, 35): [("rId27", (0, 0, 34, 85))],
    (11, 2): [("rId4", (55, 0, 100, 100))],
    (11, 3): [("rId5", (0, 0, 42, 89))],
    (11, 10): [],
    (11, 12): [("rId8", (0, 0, 50, 90))],
    (11, 13): [("rId9", (0, 0, 52, 100))],
    (11, 17): [("rId10", (0, 0, 47, 100))],
    (11, 18): [("rId10", (48, 0, 100, 100))],
    (11, 19): [("rId11", (0, 0, 22, 91))],
    (11, 21): [("rId12", (0, 0, 50, 90))],
    (12, 16): [("rId4", None)],
    (12, 24): [("rId5", None)],
    (13, 1): [("rId6", (0, 0, 51, 100))],
    (13, 2): [("rId6", (58, 0, 100, 100))],
    (13, 7): [("rId8", None)],
    (13, 26): [("rId18", (0, 0, 54, 88))],
    (13, 30): [("rId20", None)],
    (13, 31): [],
    (13, 34): [],
}

# The original numbering remains the stable reference for these course-authored exercises.
COURSE_ALTERNATIVES = {
    (1, 19): r"相机记录小球沿斜面从静止滚下。在 $t=0,\ 0.10,\ 0.20\,\mathrm{s}$ 时，沿斜面的路程分别为 $0,\ 1.0,\ 4.0\,\mathrm{cm}$。求两段的平均速率，并按匀加速模型求加速度。",
    (1, 23): r"水平传送带上的小球离开带边后，由相机记录运动。设小球离开时水平速度为 $u$，仅受重力，求经过 $t$ 后加速度的切向和法向分量。",
    (13, 21): r"封闭绝热气缸中有 $1.00\,\mathrm{mol}$ 单原子理想气体，准静态膨胀时温度从 $300\,\mathrm K$ 降到 $240\,\mathrm K$。求气体内能的变化和气体对外做的功。",
}

# These source defects leave out a condition or a required independent figure.
INCOMPLETE = {
    (5, 1): "原文件的选项图右侧被裁掉，B、D 两幅曲线不完整。请对照纸质教材。",
    (7, 34): "速度的指数疑似扫描识别有误。请对照纸质教材。",
}

# When the only scan includes the construction or final answer, display the
# givens as a clean TikZ diagram. The compiled SVGs travel with the bank.
DRAWN_FIGURES = {
    (2, 6): "斜面底边 AB、倾角 α 与起始位置",
    (5, 8): "氯化铯立方晶格，边长 0.40 nm，箭头指向后侧左上角的铯离子",
    (5, 9): "带电圆环及圆心上的点电荷",
    (6, 10): "金属球 A 与同心球壳 B 的三个半径",
    (6, 16): "接地球与外部点电荷的位置",
    (6, 31): "球形电极的赤道平面与油面重合",
    (7, 9): "地理北极的磁场指向地球内部，等效电流沿赤道",
    (8, 10): "上端为 P、下端为 O 的半圆导线向右运动，磁场垂直纸面向里",
    (8, 12): "导体棒 OP 的端点 O 在转轴上，角速度与磁场同向",
    (11, 1): "单色光源由光轴上的 S 下移至 S′，O 为原中心",
    (11, 25): "已知曲率半径的平凸透镜与待测凹面相接触",
    (11, 27): "单缝、会聚透镜和焦平面上的中心 O 与观察点 P",
    (11, 44): "短金属丝位于会聚透镜左侧，物距为 50 cm",
}

# The first three exercises distinguish scalars and vectors explicitly. Some
# runs lost bold styling or used it inconsistently in the Word transcription.
# The definitions and the source's explanation establish the notation below.
VECTOR_STEMS = {
    1: (
        "质点作曲线运动。在时刻 t，质点的位矢为 r⃗、速度为 v⃗、速率为 v。"
        "从 t 到 t＋Δt 的时间内，位移为 Δr⃗，路程为 Δs，位矢大小的变化量为 Δr（即 Δ|r⃗|），"
        "平均速度为 v̄⃗，平均速率为 v̄。\n"
        "（1）根据上述情况，必有（　）。\n"
        "(A) |Δr⃗| = Δs = Δr\n"
        "(B) |Δr⃗| ≠ Δs ≠ Δr，当 Δt→0 时有 |dr⃗| = ds ≠ dr\n"
        "(C) |Δr⃗| ≠ Δr ≠ Δs，当 Δt→0 时有 |dr⃗| = dr ≠ ds\n"
        "(D) |Δr⃗| ≠ Δs ≠ Δr，当 Δt→0 时有 |dr⃗| = dr = ds\n"
        "（2）根据上述情况，必有（　）。\n"
        "(A) |v⃗| = v，|v̄⃗| = v̄\n"
        "(B) |v⃗| ≠ v，|v̄⃗| ≠ v̄\n"
        "(C) |v⃗| = v，|v̄⃗| ≠ v̄\n"
        "(D) |v⃗| ≠ v，|v̄⃗| = v̄"
    ),
    3: (
        "质点作曲线运动。r⃗ 表示位置矢量，v⃗ 表示速度，r = |r⃗|，v = |v⃗|，"
        "a 表示加速度，s 表示路程，aₜ 表示切向加速度。\n"
        "（1）dv/dt = a\n"
        "（2）dr/dt = v\n"
        "（3）ds/dt = v\n"
        "（4）|dv⃗/dt| = aₜ\n"
        "下述判断正确的是（　）。\n"
        "(A) 只有（1）、（4）是对的\n"
        "(B) 只有（2）、（4）是对的\n"
        "(C) 只有（2）是对的\n"
        "(D) 只有（3）是对的"
    ),
}
PROMPT_REPAIRS = {
    (1, 2): (("位矢r(x,y)", "位矢 r⃗(x,y)"), ("(dr)/(dt)", "(dr⃗)/(dt)"), ("(d|r|)/(dt)", "(d|r⃗|)/(dt)")),
    (1, 8): (("r=2ti+(2-t²)j", "r⃗=2ti⃗+(2-t²)j⃗"), ("位移Δr", "位移 Δr⃗")),
    (1, 10): (("质点位于O 点", "质点位于 O 点，随后向 x 轴正向一侧运动"),),
    (1, 13): (("动车匀加速地从站台处驶出,一观察者站在第一节车厢的最前端他", "动车从静止开始匀加速驶离站台。一观察者站在站台上，起初与第一节车厢最前端对齐。他"),),
    (1, 15): (("a ＝6i ＋4j", "a⃗＝6i⃗＋4j⃗"), ("r₀ ＝10 i", "r⃗₀＝10i⃗")),
    (1, 22): (("r＝2.0ti+(19.0-2.0t²)j", "r⃗＝2.0ti⃗+(19.0-2.0t²)j⃗"),),
    (1, 23): (("物品投出ｓ后", "物品投出 2 s 后"),),
    (1, 30): (("速率为v₂′", "相对地面的速率为 v₂"),),
    (2, 7): (("送至高空.", "送至高空，乙板叠放在甲板上。"),),
    (5, 7): (("32ε₀²E_(k)²", "32ε₀²E_(k)³"),),
    (5, 8): (("氦 化铯", "氯化铯"), ("立 方晶格结构", "立方晶格结构（边长 0.40 nm）")),
    (5, 35): (("一次典型的电中", "一次典型的闪电中"),),
    (5, 36): (("x≫> 时", "x≫R、x≫l 时"),),
    (6, 8): (("外罟一", "外罩一"),),
    (6, 28): (("试比较两点", "试比较图中 A、B 两点"),),
    (7, 36): (("一长为I", "一长为 l"), ("磁感强度大小为8", "磁感强度大小为 B")),
    (7, 41): (("0.50• 10⁻⁴", "0.50×10⁻⁴ m²，"), ("6.0• l0⁻⁵", "6.0×10⁻⁵")),
    (8, 3): (("C₂₁", "E₂₁"), ("则论断正确的是", "比较两感应电动势的大小，正确的是")),
    (8, 10): (("感应电动势 8 的大 小", "感应电动势 ε 的大小"), ("如图 (a) 所示", "如图所示")),
    (8, 4): (("(A) 位移电流的实质是变化的电场\n(A) 位移电流的实质是变化的电场", "(A) 位移电流的实质是变化的电场"),),
    (8, 18): (("圆桂形空间中存在着均匀硯 平行", "圆柱形空间中存在着均匀磁场，磁场方向与轴线平行"), ("B 还时问的变化亳", "B 随时间的变化率")),
    (8, 19): (("共有 N 市", "共有 N 匝"),),
    (8, 25): (("100 臣线恩", "100 匝线圈"),),
    (8, 26): (("电动势 l=2.0 V", "电动势 ε=2.0 V"),),
    (9, 24): (("质量为 m, 的物体", "质量为 m₁ 的物体"), ("简谐运幼", "简谐运动")),
    (11, 1): (("图中的S，位置", "图中的 S′ 位置"),),
    (11, 18): (("氧化钮薄膜", "氧化钽薄膜"),),
    (11, 25): (("凹面镜的半径K待定", "凹面的曲率半径 R₂ 待定"),),
    # In the supplied solution the visible-band limit at k_min=2.27 is
    # 760 nm (the OCR repeats 400 nm). Use its half-wave-zone approximation.
    (11, 27): (("单色平行光", "波长在 400～760 nm 范围内的单色平行光"),
               ("试求：", "按半波带法近似确定次极大的位置，求出可能的结果：")),
    (12, 1): (("一瓶気气", "一瓶氦气"), ("氮气压强大于氮气", "氮气压强大于氦气"), ("氮气压强小于氮气", "氮气压强小于氦气")),
    (12, 24): (("由N和求a值", "由 N 和 v₀ 求 a 值"),),
    # The Word solution writes T(x)=T1+(T2-T1)x/L.
    (13, 39): (("温度由低到高分布", "温度由低到高线性分布"),),
}
CHAPTER_EIGHT_OCR = {
    "线图": "线圈",
    "线恩": "线圈",
    "线因": "线圈",
    "两线䁆": "两线圈",
    "硑感强度": "磁感强度",
    "䞎存": "储存",
    "㚷存": "储存",
    "㽚存": "储存",
    "矤存": "储存",
    "能旦": "能量",
    "末来": "未来",
}
FIGURE_REFERENCES = re.compile(r"如图|图[（(]|图示|图中|图所示|参见.{0,12}图|见图")



def q(prefix, name):
    return f"{{{NS[prefix]}}}{name}"


def local_name(element):
    return element.tag.rsplit("}", 1)[-1]


def children(element):
    return (child for child in element if not local_name(child).endswith("Pr"))


def script(value, table, mark):
    value = value.strip().replace("−", "-")
    if mark == "^" and value in {"'", "′", "°", "∘"}:
        return "′" if value in {"'", "′"} else "°"
    if not value:
        return ""
    if all(ord(character) in table for character in value):
        return value.translate(table)
    return f"{mark}({value})"


def flatten(element, formatted=True):
    """Read authored text in order and keep modern Office equation grouping."""
    kind = local_name(element)

    def component(name):
        node = element.find(f"m:{name}", NS)
        return flatten(node, formatted) if node is not None else ""

    if kind in FIGURES or kind in {"txbxContent", "object", "del", "instrText"}:
        return ""
    if kind == "t":
        return element.text or ""
    if kind == "tab":
        return " "
    if kind in {"br", "cr"}:
        return "\n"
    if kind == "noBreakHyphen":
        return "-"
    if formatted and element.tag.startswith(f"{{{NS['m']}}}"):
        if kind == "f":
            return f"({component('num')})/({component('den')})"
        if kind in {"sSub", "sSup", "sSubSup", "sPre"}:
            base = component("e")
            sub = script(component("sub"), SUBSCRIPTS, "_")
            sup = script(component("sup"), SUPERSCRIPTS, "^")
            return sub + sup + base if kind == "sPre" else base + sub + sup
        if kind == "rad":
            degree = component("deg")
            sign = "√" if not degree else f"({degree})√"
            return f"{sign}({component('e')})"
        if kind == "d":
            left = element.find("m:dPr/m:begChr", NS)
            right = element.find("m:dPr/m:endChr", NS)
            opening = left.get(q("m", "val"), "") if left is not None else "("
            closing = right.get(q("m", "val"), "") if right is not None else ")"
            return opening + ", ".join(flatten(node) for node in element.findall("m:e", NS)) + closing
        if kind in {"acc", "bar"}:
            accent = element.find("m:accPr/m:chr", NS)
            mark = accent.get(q("m", "val"), "\u0302") if accent is not None else "\u0305"
            return component("e") + mark
        if kind == "func":
            return component("fName").strip() + " " + component("e").strip()
        if kind == "nary":
            char = element.find("m:naryPr/m:chr", NS)
            symbol = char.get(q("m", "val")) if char is not None else "∫"
            limits = script(component("sub"), SUBSCRIPTS, "_") + script(component("sup"), SUPERSCRIPTS, "^")
            return f"{symbol}{limits} {component('e')}"
        if kind in {"limLow", "limUpp"}:
            mark = "_" if kind == "limLow" else "^"
            return f"{component('e')}{mark}({component('lim')})"
        if kind in {"m", "eqArr"}:
            return "\n".join(flatten(child) for child in children(element))
        if kind == "mr":
            return ", ".join(flatten(child) for child in children(element))

    value = "".join(flatten(child, formatted) for child in children(element))
    if formatted and element.tag == q("w", "r"):
        vertical = element.find("w:rPr/w:vertAlign", NS)
        if vertical is not None and vertical.get(q("w", "val")) == "superscript":
            return script(value, SUPERSCRIPTS, "^")
        if vertical is not None and vertical.get(q("w", "val")) == "subscript":
            return script(value, SUBSCRIPTS, "_")
    return value


def paragraphs(element):
    if element.tag in {q("w", "p"), q("w", "tbl")}:
        yield element
        return
    for child in element:
        yield from paragraphs(child)


@dataclass(frozen=True)
class Figure:
    relationship: str
    crop: tuple[int, int, int, int] = (0, 0, 0, 0)


def paragraph_figures(element):
    """Prefer modern Office figures over their fallback duplicate."""
    kind = local_name(element)
    if kind == "AlternateContent":
        for branch in element:
            figures = list(paragraph_figures(branch))
            if figures:
                yield from figures
                break
        return
    if kind == "blipFill":
        blip = element.find("a:blip", NS)
        if blip is not None and (relationship := blip.get(q("r", "embed"))):
            rect = element.find("a:srcRect", NS)
            crop = tuple(int(rect.get(side, "0")) for side in ("l", "t", "r", "b")) if rect is not None else (0, 0, 0, 0)
            yield Figure(relationship, crop)
            return
    if kind == "imagedata":
        if relationship := element.get(q("r", "id")):
            yield Figure(relationship)
        return
    for child in element:
        yield from paragraph_figures(child)


def letter_numbering(document):
    if "word/numbering.xml" not in document.namelist():
        return {}
    root = ET.fromstring(document.read("word/numbering.xml"))
    abstracts = {
        abstract.get(q("w", "abstractNumId")): abstract
        for abstract in root.findall("w:abstractNum", NS)
    }
    letter_lists = {}
    for number in root.findall("w:num", NS):
        abstract_id = number.find("w:abstractNumId", NS).get(q("w", "val"))
        if abstract_id not in abstracts:
            continue
        key = number.get(q("w", "numId"))
        for level in abstracts[abstract_id].findall("w:lvl", NS):
            fmt = level.find("w:numFmt", NS)
            if fmt is not None and fmt.get(q("w", "val")) in {"upperLetter", "lowerLetter"}:
                letter_lists[key, level.get(q("w", "ilvl"))] = True
    return letter_lists


def list_option(paragraph, indexing, counts):
    props = paragraph.find("w:pPr/w:numPr", NS)
    if props is None:
        return ""
    num = props.find("w:numId", NS)
    level = props.find("w:ilvl", NS)
    key = (num.get(q("w", "val")) if num is not None else "", level.get(q("w", "val")) if level is not None else "0")
    if key not in indexing:
        return ""
    counts[key] += 1
    number = counts[key]
    return f"({chr(64 + number)}) " if number <= 26 else ""


@dataclass
class Row:
    number: int
    raw: str
    text: str
    figures: list[Figure]
    option: str


def read_rows(document):
    body = ET.fromstring(document.read("word/document.xml")).find("w:body", NS)
    indexing = letter_numbering(document)
    counts = Counter()
    for number, paragraph in enumerate(paragraphs(body)):
        if paragraph.tag == q("w", "tbl"):
            table = []
            for row in paragraph.findall("w:tr", NS):
                cells = [normalize(flatten(cell)) or "____" for cell in row.findall("w:tc", NS)]
                table.append(" ｜ ".join(cells))
            text = "\n".join(table)
            yield Row(number, text, text, [], "")
            continue
        yield Row(number, flatten(paragraph, False), flatten(paragraph), list(paragraph_figures(paragraph)), list_option(paragraph, indexing, counts))


def heading_pattern(chapter):
    prefix = r"[*＊★•电-]?" if chapter != 8 else r"[*＊★•题电-]?"
    return re.compile(rf"^\s*(?:\^\([*•]\)|{prefix})\s*{chapter}\s*[-–—−－]\s*([0-9]+)(?![0-9-])\s*[。.]?")


def blocks(rows, chapter):
    heading = heading_pattern(chapter)
    problem = None
    current = []
    for row in rows:
        match = heading.match(row.raw)
        if (
            match
            and not CAPTION.fullmatch(row.raw)
            and not row.raw[match.end():].lstrip().startswith(("节", "所示", "中,"))
            and not (row.raw.lstrip().startswith("题") and row.raw[match.end():].lstrip().startswith("图"))
        ):
            if current:
                yield problem, current
            problem = int(match[1])
            current = []
        if problem is not None:
            current.append(row)
    if current:
        yield problem, current


def normalize(value):
    value = value.replace("\u2061", " ").replace("\u200b", "").replace("\u00ad", "")
    return "\n".join(re.sub(r"[^\S\n]+", " ", part).strip() for part in value.splitlines()).strip()


def format_options(value):
    value = OPTION.sub(lambda match: f"\n({match[1].translate(str.maketrans('ＡＢＣＤＥ', 'ABCDE'))}) ", value)
    lines = []
    for line in value.splitlines():
        if not line.strip():
            continue
        lines.append(OPTION_LINE.sub(r"(\1) ", normalize(line)))
    return "\n".join(lines)


def repair_prompt(prompt, chapter, problem):
    if chapter == 1 and problem in VECTOR_STEMS:
        return VECTOR_STEMS[problem]
    for original, replacement in PROMPT_REPAIRS.get((chapter, problem), ()):
        prompt = prompt.replace(original, replacement)
    if chapter == 8:
        for original, replacement in CHAPTER_EIGHT_OCR.items():
            prompt = prompt.replace(original, replacement)
    prompt = prompt.translate(str.maketrans("ｓｔ", "st"))
    prompt = re.sub(r"(?<=[\u4e00-\u9fff]) +(?=[\u4e00-\u9fff])", "", prompt)
    return re.sub(r"(?<=\d)\.\s+(?=\d)", ".", prompt)



def split_stem(rows, chapter, problem):
    heading = heading_pattern(chapter)
    force = FORCED_BOUNDARIES.get((chapter, problem))
    prompt = []
    figures = []
    for index, row in enumerate(rows):
        body = heading.sub("", row.text, count=1) if index == 0 else row.text
        raw = heading.sub("", row.raw, count=1) if index == 0 else row.raw
        if force and normalize(raw).startswith(force):
            return prompt, figures
        if SOLUTION_START.match(body) and index > 0:
            return prompt, figures
        inline = SOLUTION_INLINE.search(body)
        if inline:
            body = body[:inline.start()]
            if (chapter, problem) == (8, 3):
                body = re.split(r"\s+M₁₂,\s*电磁感应定律", body, maxsplit=1)[0]
        else:
            figures.extend(row.figures)
        if body.strip() and not CAPTION.fullmatch(body):
            prompt.append(row.option + normalize(body))
        if inline:
            return prompt, figures
    raise ValueError(f"Could not locate the solution boundary for {chapter}-{problem}")


def write_figure(media_dir, media_id, figure, bounds, source, relations):
    member = posixpath.normpath(posixpath.join("word", relations[figure.relationship]))
    content = source.read(member)
    extension = Path(member).suffix.lower()
    if extension in {".png", ".jpg", ".jpeg"} and not any(figure.crop) and bounds is None:
        name = media_id + (".jpg" if extension == ".jpeg" else extension)
        (media_dir / name).write_bytes(content)
        return name

    from PIL import Image

    with Image.open(BytesIO(content)) as image:
        left, top, right, bottom = figure.crop
        width, height = image.size
        if any(figure.crop):
            image = image.crop((
                round(width * left / 100000),
                round(height * top / 100000),
                round(width * (1 - right / 100000)),
                round(height * (1 - bottom / 100000)),
            ))
        if bounds is not None:
            width, height = image.size
            x0, y0, x1, y1 = bounds
            image = image.crop((
                round(width * x0 / 100),
                round(height * y0 / 100),
                round(width * x1 / 100),
                round(height * y1 / 100),
            ))
        name = media_id + ".png"
        image.save(media_dir / name)
        return name


def import_document(metadata, source_dir, media_dir):
    chapter = int(metadata["chapter"][2:])
    results = []
    with ZipFile(source_dir / metadata["file"]) as source:
        relations = {
            relationship.get("Id"): relationship.get("Target")
            for relationship in ET.fromstring(source.read("word/_rels/document.xml.rels"))
            if relationship.get("Type", "").endswith("/image") and relationship.get("TargetMode") != "External"
        }
        rows_by_problem = list(blocks(read_rows(source), chapter))
        figure_index = {}
        for _, rows in rows_by_problem:
            for row in rows:
                for figure in row.figures:
                    figure_index.setdefault(figure.relationship, figure)
        observed = set()
        for problem, rows in rows_by_problem:
            if problem in observed:
                raise ValueError(f"Duplicate exercise {chapter}-{problem} at paragraph {rows[0].number}")
            observed.add(problem)
            alternative = COURSE_ALTERNATIVES.get((chapter, problem))
            if alternative:
                prompt, figures = alternative, []
            else:
                stem, figures = split_stem(rows, chapter, problem)
                prompt = repair_prompt(format_options("\n".join(stem)), chapter, problem)
            if not prompt or LEAK.search(prompt):
                raise ValueError(f"Review question {chapter}-{problem} for a missing stem or solution text")
            key = f"{metadata['chapter']}-{problem}"
            media = []
            selections = [(figure, None) for figure in dict.fromkeys(figures)]
            if not alternative and (chapter, problem) in QUESTION_FIGURES:
                selections = [
                    (figure_index[relationship], bounds)
                    for relationship, bounds in QUESTION_FIGURES[(chapter, problem)]
                ]
            diagram = DRAWN_FIGURES.get((chapter, problem))
            if diagram:
                name = f"{key}-1.svg"
                asset = LECTURE / "server" / "exercise-media" / name
                if (media_dir / name).resolve() != asset.resolve():
                    shutil.copyfile(asset, media_dir / name)
                elif not asset.is_file():
                    raise ValueError(f"Missing compiled exercise diagram: {name}")
                media.append({"id": name, "alt": diagram})
                selections = []
            for number, (figure, bounds) in enumerate(selections, start=1):
                name = write_figure(media_dir, f"{key}-{number}", figure, bounds, source, relations)
                alt = f"习题 {chapter}-{problem} 配图"
                if len(selections) > 1:
                    alt += f"（{chr(96 + number)}）"
                media.append({"id": name, "alt": alt})
            result = {
                "id": key,
                "chapter": metadata["chapter"],
                "title": f"教材习题 {chapter}-{problem}",
                "problemRef": f"{chapter}-{problem}",
                "documentId": metadata["id"],
                "prompt": prompt,
                "source": f"马文蔚版大学物理配套习题 · {metadata['title']} · 题 {chapter}-{problem}",
                "points": 10,
                "media": media,
            }
            if alternative:
                result["title"] = f"同知识点替代例题 {chapter}-{problem}"
                result["source"] = f"课程编写 · 对应教材题号 {chapter}-{problem} · 同知识点替代例题"
            if reason := INCOMPLETE.get((chapter, problem)):
                result["incomplete"] = True
                result["reviewNotes"] = [reason]
            elif not media and FIGURE_REFERENCES.search(prompt):
                result["reviewNotes"] = ["此题提及配图，题库目前仅收录文字题干。请选择前核对是否需要配图。"]
            results.append(result)
        expected = set(range(1, LAST_NUMBER[chapter] + 1)) - MISSING_NUMBERS.get(chapter, set())
        if observed != expected:
            raise ValueError(
                f"Unexpected exercise numbering for chapter {chapter}: "
                f"missing {sorted(expected - observed)}, unexpected {sorted(observed - expected)}"
            )
    return results


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", type=Path, default=LECTURE.parent / "习题")
    parser.add_argument("--out-dir", type=Path, default=IMPORT_DIR)
    args = parser.parse_args()
    if args.out_dir.resolve() == (LECTURE / "server").resolve():
        parser.error("导入结果需与校订题库核对，请使用默认暂存目录或另选 --out-dir。")
    metadata = json.loads((LECTURE / "server" / "exercises.json").read_text(encoding="utf-8"))
    media_dir = args.out_dir / "exercise-media"
    media_dir.mkdir(parents=True, exist_ok=True)
    results = []
    for document in metadata["documents"]:
        exercises = import_document(document, args.source_dir, media_dir)
        results.extend(exercises)
        print(f"{document['chapter']}: {len(exercises)} 题，{sum(len(item['media']) for item in exercises)} 张图")
    (args.out_dir / "exercise-bank.json").write_text(
        json.dumps(results, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"共 {len(results)} 题，已暂存至 {args.out_dir}，请与校订题库核对。")


if __name__ == "__main__":
    main()
