"""Correct a pronunciation or slip using words in the very same recording.
The bundled tracks have already been corrected. No speech generation,
splicing across takes, resampling in time, or changes to caption times."""
from hashlib import sha256
from pathlib import Path
import json
import re
import subprocess
import wave

import numpy as np

from prepare_inquiry_audio import PREVIEW, EDITIONS, decoder

RATE = 24000
LIST = Path(__file__).with_name('inquiry-pronunciation.json')


def require(ok, message):
    if not ok:
        raise ValueError(message)


def spoken(text):
    # These two unit symbols were read literally, or lost their prefix.
    return text.replace('μm', '微米').replace(' s ', ' 秒 ')


def contains_phrase(text, words):
    # Parts carry spoken words. A pause in one cue can be a comma or
    # a sentence boundary in the synchronized transcript. Spaces around a
    # single letter such as c are typesetting and have no spoken sound.
    return re.sub('[，。 ]', '', words) in re.sub('[，。 ]', '', spoken(text))


def corrected_line(row, text):
    if 'replace' not in row:
        return text
    old, new = row['replace']
    require(old and new and old != new and text.count(old) == 1, '勘误句已改，请重新听审')
    require(contains_phrase(new, row['term']), '校正后的文字与配音不符')
    return text.replace(old, new)


def apply_fix(pcm, result, row, cues, earliest):
    a, b = row['target']
    current = cues[row['cue']-1]
    require(current['slide'] == row['page'], '页次不符')
    term = row['term']
    require(term and contains_phrase(corrected_line(row, current['text']), term), '目标句缺少待核词')
    require(earliest <= a < b and current['start'] <= a and b <= current['end'], '校音位置越界')
    # When a prefix was omitted, use part of the silence inside this same
    # cue. Each piece comes from an identified occurrence in this recording.
    pieces = row.get('parts') or [[row['sourceCue'], row['from'], row['from']+b-a, row['gain']]]
    i, j, n = [round(t*RATE) for t in (a, b, row['fadeMs']/1000)]
    size = j-i
    require(0 < n*2 < size and j <= len(pcm), '请复核接缝')
    blend = np.ones(size)
    blend[:n] = np.sin(np.linspace(0, np.pi/2, n))**2
    blend[-n:] = blend[:n][::-1]
    take = np.zeros(size)
    cursor = 0
    words = row.get('words')
    if words:
        require('parts' in row and len(words) == len(pieces) and ''.join(words) == term,
                '逐字取样需拼成校正后的内容')
    # Exact Mandarin syllable AND tone, taken from this same lecture.
    # Keep the donor character in the log and the term in the transcript.
    donor = row.get('homophone', term)
    if 'homophone' in row:
        require(not words and (term, donor, row['reading']) in {
                    ('奇', '积', 'jī'), ('相', '像', 'xiàng'), ('相', '向', 'xiàng'),
                    ('相', '项', 'xiàng'), ('相', '象', 'xiàng')},
                '需复核取样用字和声调')
    for (number, src, end, gain), word in zip(pieces, words or [donor]*len(pieces)):
        if number == 0:
            # A shortened phrase keeps its own pause and exact page clock.
            require('replace' in row and word == '' and src == 0 and 0 < end <= 1.5 and gain == 0,
                    '无声片段仅可保留短停顿')
            piece = np.zeros(round(end*RATE))
        else:
            require(0 < number <= len(cues), '不存在的取样句')
            original = cues[number-1]
            require(word and word in spoken(original['text']), '请复核原录音中的取词位置')
            require(original['start'] <= src < end <= original['end'], '取样位置越界')
            require(0.5 <= gain <= 2, '请复核音量')
            piece = pcm[round(src*RATE):round(end*RATE)].astype(float)*gain
        limit = cursor + len(piece)
        require(len(piece) > n*2 and limit <= size, '取样长度或淡入时间有误')
        if cursor:
            take[cursor:cursor+n] *= 1-blend[:n]
            piece[:n] *= blend[:n]
        take[cursor:limit] += piece
        cursor = limit-n
    require(cursor+n == size, '校正后必须保持音频采样点数')
    fixed = np.rint(pcm[i:j]*(1-blend)+take*blend)
    require(np.max(np.abs(fixed)) < 32768, '局部音量过大')
    result[i:j] = fixed
    require(not np.array_equal(result[i:j], pcm[i:j]), '没有更改目标片段')
    return b


def repair(key, entry, track):
    require(re.fullmatch(r'(?:td-c0[1-6]-s0[1-8]|sp[1-8])', key), '请核对课节号')
    folder = PREVIEW/key/('inquiry' if key in EDITIONS else '')
    path = folder/('audio.wav' if key in EDITIONS else 'audio.mp3')
    source = folder/'weblec.json'
    data = json.loads(source.read_bytes())
    if "flac" in track:
        # Reuse the published result exactly once, including on --code rebuilds.
        require(sha256(json.dumps(entry, sort_keys=True).encode()).hexdigest() == track["plan"],
                key + " 校音清单已变，请重新导出成品")
        out = folder / "pronunciation.wav"
        with wave.open(str(out), "rb") as stream:
            require(sha256(stream.readframes(stream.getnframes())).hexdigest() == track["pcm"],
                    key + " 成品与时码不匹配")
        lines = {}
        for row in entry["fixes"]:
            if "replace" in row:
                number = row["cue"]
                lines[number] = corrected_line(row, lines.get(number, data["subtitles"][number-1]["text"]))
        data["inquiryTake"] = track["pcm"]
        data["inquiryLines"] = lines
        source.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding="utf-8")
        return dict(entry, **track, file=out.relative_to(PREVIEW).as_posix())
    require(sha256(path.read_bytes()).hexdigest() == entry['recording'], key+' 录音已变，请重新听审')
    command = [decoder(), '-nostdin', '-v', 'error', '-xerror', '-threads', '1', '-i', str(path),
               '-vn', '-ac', '1', '-ar', str(RATE), '-f', 's16le', 'pipe:1']
    pcm = np.frombuffer(subprocess.run(command, stdout=subprocess.PIPE, check=True).stdout, dtype='<i2')
    require(abs(len(pcm)/RATE-data['duration']) < .1, key+' 录音时长不符')
    result = pcm.copy()
    lines = {}
    previous = 0
    unchanged = 0
    for row in entry['fixes']:
        previous = apply_fix(pcm, result, row, data['subtitles'], previous)
        if 'replace' in row:
            number = row['cue']
            text = lines.get(number, data['subtitles'][number-1]['text'])
            lines[number] = corrected_line(row, text)
        lo, hi = (round(x*RATE) for x in row['target'])
        require(np.array_equal(pcm[unchanged:lo], result[unchanged:lo]), '校音窗外发生改动')
        unchanged = hi
    require(np.array_equal(pcm[unchanged:], result[unchanged:]), '尾部录音发生改动')
    token = sha256(result).hexdigest()
    out = folder/'pronunciation.wav'
    with wave.open(str(out), 'wb') as stream:
        stream.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
        stream.writeframes(result.tobytes())
    with wave.open(str(out), 'rb') as stream:
        require(stream.readframes(stream.getnframes()) == result.tobytes(), key+' 波形校验失败')
    data['inquiryTake'] = token
    data['inquiryLines'] = lines
    source.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    return dict(entry, samples=len(pcm), original_pcm=sha256(pcm).hexdigest(), pcm=token,
                file=out.relative_to(PREVIEW).as_posix(), changed_samples=int(np.sum(result != pcm)))


def main():
    entries = json.loads(LIST.read_bytes())
    log = PREVIEW.parents[1]/'evidence'/'pronunciation.json'
    tracks = json.loads(log.with_name("recordings.json").read_bytes())
    require(all(key in entries for key, t in tracks.items() if "flac" in t), "成品录音缺少校音清单")
    runs = {key: repair(key, item, tracks.get(key, {})) for key, item in entries.items()}
    # A code-only rebuild may also withdraw a correction.
    for name in set(json.loads(log.read_bytes()) if log.exists() else {}) - set(runs):
        require(re.fullmatch(r'(?:td-c0[1-6]-s0[1-8]|sp[1-8])', name), '原记录课节号不符')
        source = PREVIEW/name/('inquiry' if name in EDITIONS else '')/'weblec.json'
        data = json.loads(source.read_bytes())
        if data.pop('inquiryTake', None):
            data.pop('inquiryLines', None)
            source.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    log.write_text(json.dumps(runs, ensure_ascii=False, indent=2)+'\n')
    print('同一录音中的术语校音', sum(len(d['fixes']) for d in runs.values()), '处。')


if __name__ == '__main__':
    main()
