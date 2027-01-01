"""Restore five published tracks and their timings, or rebuild from the author package."""
from copy import deepcopy
from hashlib import sha256
import os
import json
from pathlib import Path
import shutil
import subprocess
import wave

ROOT = Path(__file__).resolve().parents[1]
SITE = Path(os.environ.get("INQUIRY_SITE_DIR", ROOT.parent / "work/lecture-upgrade/series/site"))
PREVIEW = SITE / "weblec"
EVIDENCE = Path(os.environ.get("INQUIRY_EVIDENCE_DIR", SITE.parent / "evidence"))
# These are complete, previously recorded local takes of exactly the same script.
# Lock both the source and the recording package. A new edition needs a fresh audit.
# Values are SHA-256 of public script, matching local script, local MP3.
EDITIONS = {
    'sp2': (
        '3bd869826f09ec19b94751532ed910bf04955551d76ea8ec476208c144580384',
        '13e27a595b032f674d212401a5103b282b062490977b94035dbb6b491fe14162',
        '166b95cf7e6b8679169813c3d65c3d4c3388980a5e0845a76d6dce938b40d57f',
    ),
    'sp3': (
        '250cf44a6f142d77d13a951939360f1820744677cf717d1d256fdd8288e47719',
        'f8541f6a1fda6c2777b926e9eab4c42fa81c3cb70f289e8806978e2dd5700885',
        '4f71ddb945d6c02b6a2d18f6f660116a9f2548986f5944ff7d01be1627c26de4',
    ),
    'sp4': (
        'dacd08d5a81dc6b4768156b1e5c6063f34605082af5a8a2bd8ffd23b0770e0a4',
        'fb22eb2d39740e45362f2f92f475b354a9f593634f8575af9a8d5c51f3809d29',
        'dda3731d6254efffabdfd38d8169e53eaab88696a3eefb27dd4c02436d7510ba',
    ),
    'sp5': (
        '47fb7819ee0fd824780819981d03a684d1cfb8a65e4f9f17c70695faaf654ad6',
        'ff0310497e2c39882959028b60dfec9ab4d83925f11eb205e1fab81ed6de7e12',
        'ff593071cfd9e1ff38e34f236f9894367166e1a5599fdad21780f2161a7012ff',
    ),
    'sp6': (
        '2f385b65976ef2c5991ae826f805062272ddafb0a7a700d619083463bac80081',
        '1b1e5ce54e70d1be640cf23a8eede188d151a802dc7b3f96bc3fceb99408e9e6',
        '27dc13263e0f69e47a4bdc7f7f9aac5a80cbb62abc7a4a81db659c28968ef4d1',
    ),
}
SAMPLE_RATE = 24000
MEDIA = ROOT / "series-media"


def decoder():
    try:
        from imageio_ffmpeg import get_ffmpeg_exe
        return get_ffmpeg_exe()
    except ImportError:
        if path := shutil.which("ffmpeg"):
            return path
        raise SystemExit("需要项目 .venv 中的 imageio-ffmpeg 或系统 FFmpeg。")


def verified(path, digest):
    if not path.exists():
        raise SystemExit(f"缺少文件 {path}，请检查下载是否完整。")
    if sha256(path.read_bytes()).hexdigest() != digest:
        raise SystemExit(f"{path} 的版本已变，需重新校对讲稿与时码。")
    return path


def bind(public, paired, duration):
    """Keep current content, including later corrections to boards and figures."""
    def captions(d):
        return [(s["slide"], s["text"]) for s in d["subtitles"]]

    def movies(slide):
        return [e for e in slide["elements"] if e["type"] in ("video", "html")]

    def require(value):
        if not value:
            raise ValueError(f"{public['title']} 的讲稿、媒体或时刻不一致，请复核。")

    require(captions(public) == captions(paired))
    require(len(public["slides"]) == len(paired["slides"]))
    require(abs(duration - paired["duration"]) < .1)
    public["subtitles"] = paired["subtitles"]
    public["duration"] = duration
    for page, recorded in zip(public["slides"], paired["slides"]):
        require(all(page[k] == recorded[k] for k in ("id", "heading", "narration")))
        require([l["bullet"] for l in page["laser"]] == [l["bullet"] for l in recorded["laser"]])
        for k in ("t_start", "t_end", "duration", "stepTimes", "laser"):
            page[k] = recorded[k]
        require(all(page["t_start"] <= t < page["t_end"] for t in page["stepTimes"].values()))
        cues = recorded.get("interactions", [])
        require(len(page.get("interactions", [])) == len(cues))
        for q, r in zip(page.get("interactions", []), cues):
            require(all(r.get(k) == v for k, v in q.items() if k != "t"))
            require(page["t_start"] < r["t"] < page["t_end"])
            q["t"] = r["t"]
        require(len(movies(page)) == len(movies(recorded)))
        for e, r in zip(movies(page), movies(recorded)):
            require(all(e[k] == r[k] for k in ("type", "src", "step")))
            e["timelineSync"] = bool(r.get("timelineSync"))
    return public


def published(key, source):
    # Keep the deck in public/ as the single source of content. The sidecar
    # carries only clock values, synchronization flags and version hashes.
    clock = json.loads((MEDIA / f"{key}.json").read_bytes())
    paired = deepcopy(source)
    paired["duration"] = clock["duration"]

    def pairs(items, values):
        if len(items) != len(values):
            raise ValueError(key + " 时码数量与讲稿不符")
        return zip(items, values)

    for sub, (start, end) in pairs(paired["subtitles"], clock["subtitles"]):
        sub.update(start=start, end=end)
    for page, times in pairs(paired["slides"], clock["slides"]):
        for q, t in pairs(page.get("interactions", []), times.pop("questions")):
            q["t"] = t
        movies = [e for e in page["elements"] if e["type"] in ("video", "html")]
        for movie, sync in pairs(movies, times.pop("sync")):
            movie["timelineSync"] = sync
        page.update(times)
    return paired, verified(MEDIA / f"{key}.flac", clock["flac"]), clock


def render():
    report = {}
    for key, (current, script, digest) in EDITIONS.items():
        parent = PREVIEW / key
        root = ROOT.parent / "work/special-series" / key / "public/weblec" / key
        source = json.loads(verified(parent / "weblec.json", current).read_bytes())
        if os.environ.get("INQUIRY_AUTHOR") == "1":
            paired = json.loads(verified(root / "weblec.json", script).read_bytes())
            track = verified(root / "audio.mp3", digest)
            meta = dict(recording=digest, paired_script=script)
            name = "audio.wav"
        else:
            paired, track, clock = published(key, source)
            meta = dict(flac=clock["flac"], plan=clock["plan"])
            name = "pronunciation.wav"
        # Seekable input lets the decoder use the file's gapless trim information.
        # No voice generation, tempo changes, silence insertion, or audio mixing.
        command = [decoder(), "-nostdin", "-v", "error", "-xerror", "-threads", "1",
                   "-i", str(track), "-vn", "-f", "s16le", "-ac", "1", "-ar", str(SAMPLE_RATE), "pipe:1"]
        pcm = subprocess.run(command, stdout=subprocess.PIPE, check=True).stdout
        token = sha256(pcm).hexdigest()
        if "flac" in meta and token != clock["pcm"]:
            raise ValueError(key + " 成品录音解码校验失败")
        timing = bind(source, paired, len(pcm) / 2 / SAMPLE_RATE)
        target = parent / "inquiry"
        target.mkdir(exist_ok=True)
        if key == "sp3":
            shutil.copyfile(parent / "oscillator-model.mjs", target / "oscillator-model.mjs")
        # These self-contained frames also read ./weblec.json internally.
        # Give them the same anchors as the outer player, even on the first seek.
        for page in timing["slides"]:
            for item in page["elements"]:
                if item["type"] != "html":
                    continue
                frame = item["src"].split("?")[0]
                if frame in ("sim_induction.html", "sim-resonance.html", "sim-mri.html"):
                    shutil.copyfile(parent / frame, target / frame)
                    item["src"] = "inquiry/" + item["src"]
        with wave.open(str(target / name), "wb") as out:
            out.setparams((1, 2, SAMPLE_RATE, 0, "NONE", "not compressed"))
            out.writeframes(pcm)
        with wave.open(str(target / name), "rb") as check:
            if check.readframes(check.getnframes()) != pcm:
                raise ValueError(f"{key} 波形校验失败")
        (target / "weblec.json").write_text(json.dumps(timing, ensure_ascii=False, separators=(',', ':')))
        report[key] = dict(source=current, samples=len(pcm)//2, pcm=token, **meta)
        print(key, len(timing["subtitles"]), "sentences", len(pcm)//2, "samples", timing["duration"], "s")
    evidence = EVIDENCE
    evidence.mkdir(exist_ok=True, parents=True)
    (evidence / 'recordings.json').write_text(json.dumps(report, indent=2) + '\n')


if __name__ == "__main__":
    render()
