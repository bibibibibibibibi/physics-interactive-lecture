"""Measure the candidate's decoded signal against its own caption and quiz times.

Run after preview-series.mjs --build with the project Python environment.
Signal levels locate listening targets. They cannot validate spoken words.
"""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import subprocess

import numpy as np

from prepare_inquiry_audio import decoder, PREVIEW, EDITIONS

RATE = 24000
FRAME = RATE // 100
FLOOR = -48
FFMPEG = decoder()
IDS = [f"td-c0{c}-s0{s}" for c, n in enumerate([6, 7, 7, 8, 6, 5], 1)
       for s in range(1, n + 1)] + [f"sp{i}" for i in range(1, 9)]


def analyze(key):
    root = PREVIEW / key
    if key in EDITIONS:
        root = root / "inquiry"
    timing = json.loads((root / "weblec.json").read_bytes())
    audio = root / ("audio.wav" if key in EDITIONS else "audio.mp3")
    if timing.get("inquiryTake"):
        audio = root / "pronunciation.wav"
        if sha256(audio.read_bytes()[44:]).hexdigest() != timing["inquiryTake"]:
            raise ValueError(key + " 的校音版本与课堂引用不一致")
    signal = subprocess.run([
        FFMPEG, "-nostdin", "-v", "error", "-threads", "1", "-i", str(audio),
        "-vn", "-ac", "1", "-ar", str(RATE), "-f", "f32le", "pipe:1",
    ], stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    pcm = np.frombuffer(signal.stdout, dtype="<f4")
    samples = len(pcm)
    if not samples or not np.all(np.isfinite(pcm)):
        raise ValueError(key + " 的音频解码异常")
    frames = pcm[:samples//FRAME*FRAME].reshape(-1, FRAME)
    power = np.mean(np.square(frames), axis=1)
    active = np.flatnonzero(power > 10 ** (FLOOR/10))
    peak_index = int(np.argmax(np.abs(pcm)))

    def level(values):
        return round(10*np.log10(max(1e-10, float(np.mean(values, dtype=float)))), 2) if len(values) else None

    def boundary(t):
        tick = round(t * 100)
        n = np.searchsorted(active, tick)
        return dict(time=t, db=level(power[max(0,tick-3):tick+3]),
                    before_ms=int(tick - active[n-1] - 1)*10 if n else None,
                    after_ms=int(active[n] - tick)*10 if n<len(active) else None)

    cues = []
    for i, sub in enumerate(timing["subtitles"], 1):
        lo, hi = round(sub["start"]*100), round(sub["end"]*100)
        energy = power[lo:hi]
        hits = np.flatnonzero(energy > 10**(FLOOR/10))
        cues.append(dict(index=i, page=sub["slide"], start=sub["start"], end=sub["end"],
                         db=level(energy), active_ms=len(hits)*10,
                         onset_ms=int(hits[0])*10 if len(hits) else None,
                         tail_ms=int(len(energy)-1-hits[-1])*10 if len(hits) else None))
    questions = [dict(page=s["id"], **boundary(q["t"])) for s in timing["slides"]
                 for q in s.get("interactions", [])]
    end = min(timing["duration"], timing["slides"][-1]["t_end"])-.34
    return dict(id=key, file=str(audio.relative_to(PREVIEW)), sha256=sha256(audio.read_bytes()).hexdigest(),
                duration=timing["duration"], decoded=samples/RATE, last_caption=cues[-1]["end"],
                above_full_scale=int(np.count_nonzero(np.abs(pcm)>1)), peak_position=peak_index/RATE,
                peak=round(float(abs(pcm[peak_index])), 5), db=level(power), original=questions,
                transfer=boundary(round(end, 6)), cues=cues, decoder_messages=signal.stderr.decode()[:360])


def main():
    with ThreadPoolExecutor(max_workers=2) as pool:
        records = list(pool.map(analyze, IDS))
    output = PREVIEW.parents[1]/"evidence"/"candidate-audio.json"
    output.parent.mkdir(parents=True,exist_ok=True)
    output.write_text(json.dumps(dict(rate=RATE, frame_ms=10, threshold_db=FLOOR,
                                      spoken_review=False, records=records),indent=1)+"\n")
    quiet = [(d["id"],s["index"]) for d in records for s in d["cues"]
             if s["active_ms"]<150 or s["db"] is None or s["db"]<-45]
    levels = [q for d in records for q in [*d["original"],d["transfer"]]]
    print(len(records), "recordings;", sum(len(d["cues"]) for d in records), "captions;",
          len(levels),"pauses;",round(sum(d["duration"] for d in records),3),"s")
    print("short/quiet captions:",len(quiet),quiet[:12])
    print("pause windows above threshold:",[(q["time"],q["db"]) for q in levels if q["db"]>FLOOR][:20])
    print("minimum gap before/after, ms:", min(q["before_ms"] for q in levels),
          min(q["after_ms"] for q in levels if q["after_ms"] is not None))
    print("peaks above full scale:",[(d["id"],d["above_full_scale"],d["peak"]) for d in records if d["above_full_scale"]])
    print("decoder notes:",[d["id"] for d in records if d["decoder_messages"]])
    print("max media/script duration difference:",round(max(abs(d["decoded"]-d["duration"]) for d in records),3))
    if len(records)!=47 or len(levels)!=121 or any(q["db"]>FLOOR for q in levels) or quiet:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
