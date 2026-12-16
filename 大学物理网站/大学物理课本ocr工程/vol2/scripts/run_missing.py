#!/usr/bin/env python3
"""Compile only the figures whose PDF/PNG output is missing.
Reuses build_figures.compile_one (with sandbox-safe cleanup)."""
import os, sys, glob

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_figures as bf

FIG_SRC = bf.FIG_SRC
FIG_OUT = bf.FIG_OUT


def main():
    src = set(os.path.basename(f)[:-4] for f in glob.glob(os.path.join(FIG_SRC, "*.tex")))
    pdf = set(os.path.basename(f)[:-4] for f in glob.glob(os.path.join(FIG_OUT, "*.pdf")))
    missing = sorted(s for s in (src - pdf) if not s.startswith("_test"))
    print(f"Missing outputs: {len(missing)}")
    if not missing:
        return
    ok = fail = 0
    for stem in missing:
        full = os.path.join(FIG_SRC, stem + ".tex")
        if bf.compile_one(full):
            ok += 1
        else:
            fail += 1
    print(f"Done: {ok} built, {fail} failed out of {ok + fail}")


if __name__ == "__main__":
    main()
