"""Generate a review copy with a local macOS voice and sample-aligned captions."""
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import runpy
import subprocess
import sys

import imageio_ffmpeg

HERE = Path(__file__).resolve().parent
# Same local voice, recording checks and content-addressed clips as Week 6.
voice = runpy.run_path(str(HERE / 'build-thermodynamics-audio.py'), run_name='td_voice')
HZ, record = voice['HZ'], voice['record']
WORK = voice['WORK'].parent / 'course'
WORK.mkdir(parents=True, exist_ok=True)
voice['WORK'].mkdir(parents=True, exist_ok=True)
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def spoken(text):
    """Give the local voice an unambiguous reading. Keep the typeset cue intact."""
    # The Yue voice skips Greek letters and interprets a minus sign in a list
    # as a range. It also reads the noun 数 in 数密度 with the verb's tone.
    for source, reading in (
        ('均值为 μ，方差为 σ²', '均值为谬，方差为西格玛的平方'),
        ('固定为 λ', '固定为拉姆达'),
        ('每秒 300、−400、0 米', '每秒三百米、负四百米每秒和零米每秒'),
        ('气体数密度为每立方米 2.7×10²⁵', '每立方米气体有二点七乘以十的二十五次方个分子'),
        ('取 300 K 氮气，保持区间宽度 200 m/s，中心从 400 移到 700 m/s',
         '取三百开尔文的氮气。速率窗口的宽度保持在每秒二百米，中心从每秒四百米移到每秒七百米'),
        ('28 g/mol', '二十八克每摩尔'),
        ('取横截面为 A、厚度为 dz 的薄层', '取一个横截面积为 A 的薄层。把它的微小厚度记为 d z'),
        ('相距 Δz', '相距德尔塔 z'),
        ('当前温度下的 kT ln 2', '玻尔兹曼常量乘以热力学温度，再乘以二的自然对数'),
        ('以下 M₀', '以下大写 M 下标零'),
        ('9.1 km，氧气约 7.9 km', '九点一千米，氧气约七点九千米'),
        ('数密度', '树密度'),  # shù, pronunciation only
    ):
        text = text.replace(source, reading)
    return text


def spoken_transport(text):
    for source, reading in (
        ('0.50 mm', '零点五毫米'),
        ('1.0 mPa·s', '一毫帕秒'), ('1 mPa·s', '一毫帕秒'),
        ('1200 kg/m³', '每立方米一千二百千克'), ('1000 kg/m³', '每立方米一千千克'),
        ('2.5×10²⁵ m⁻³', '每立方米二点五乘以十的二十五次方'),
        ('400 W/(m·K)', '四百瓦每米每开尔文'),
        ('0.10 m²', '零点一平方米'), ('0.35 nm', '零点三五纳米'), ('0.70 nm', '零点七纳米'),
        ('470 m/s', '每秒四百七十米'), ('4200 J/K', '四千二百焦耳每开尔文'),
        ('0.60、0.25 和 0.15 W', '零点六瓦、零点二五瓦和零点一五瓦'),
        ('37%', '百分之三十七'), ('300 K', '三百开尔文'), ('600 K', '六百开尔文'),
        ('0.40 K', '零点四开尔文'), ('800 Pa', '八百帕'),
        ('2 cm', '两厘米'), ('2 mm', '两毫米'), ('4 mm', '四毫米'), ('6 mm', '六毫米'),
        ('10 μm', '十微米'), ('20 μm', '二十微米'), ('70 μm', '七十微米'), ('7 μm', '七微米'),
        ('68 nm', '六十八纳米'), ('70 nm', '七十纳米'), ('管长 1 m', '管长一米'),
        ('100 kPa', '一百千帕'), ('10 kPa', '十千帕'), ('1 kPa', '一千帕'),
        ('80 ℃', '八十摄氏度'), ('60 ℃', '六十摄氏度'), ('40 ℃', '四十摄氏度'), ('20 ℃', '二十摄氏度'),
        ('6020 个', '六千零二十个'), ('2215 个', '两千二百一十五个'),
    ):
        text = text.replace(source, reading)
    return spoken(text)


def spoken_first_law(text):
    # The projected captions retain SI symbols. Speak the units in Mandarin.
    for source, reading in (
        ('W′ = −W', '气体对外做的功等于外界对气体做功的相反数'),
        (' γ ', '伽马'), (' cm²', '平方厘米'), (' kJ/kg', '千焦每千克'),
        (' m/s', '米每秒'), (' kPa', '千帕'), (' cm', '厘米'),
        (' J', '焦耳'), (' K', '开尔文'), (' L', '升'), (' n ', '恩'),
    ):
        text = text.replace(source, reading)
    return spoken(text)


def spoken_phase(text):
    # Repeat units aloud where the board groups two measurements together.
    for source, reading in (
        ('0.1 s 和 2 s', '零点一秒和两秒'), ('36.8%', '百分之三十六点八'),
        ('5 cm', '五厘米'), (' 3 mN。', '三毫牛。'), ('1 mm', '一毫米'),
        ('0.030 N/m', '每米三十毫牛'), ('0.072 N/m', '每米七十二毫牛'),
        ('0.060 N/m', '每米六十毫牛'), ('73 mN/m', '每米七十三毫牛'),
        ('0.50 和 1.00 mm', '零点五毫米和一毫米'),
        ('0.50 mm', '零点五毫米'), ('1.00 mm', '一毫米'), ('14.9 mm', '十四点九毫米'),
        ('7.45 mm', '七点四五毫米'), ('0.10 mm', '零点一毫米'), ('10 cm', '十厘米'),
        (' °', '度'), ('°', '度'), (' ℃', '摄氏度'), ('1.0 L', '一升'),
        ('18 cm³/mol', '每摩尔十八立方厘米'), ('p₀', '小写 p 零'),
        ('0.10 和 1.30 L/mol', '每摩尔零点一升和一点三升'), ('0.40 L', '零点四升'),
        ('t = 0.900', '温度比为零点九'), ('P₀ = 0.700', '压强比为零点七'),
        ('P₀', '大写 P 零'), ('1 MPa', '一兆帕'), ('2 MPa', '两兆帕'), (' kPa', '千帕'),
    ):
        text = text.replace(source, reading)
    return spoken_transport(text)


def build(lesson, pool):
    name, pages = lesson['id'], lesson['lines']
    out = HERE.parent / 'public' / 'weblec' / name
    timing = WORK / (name + '.json')
    mp3 = out / 'audio.mp3'
    lines = [text for page in pages for text in page]
    speech = [spoken(t) for t in lines] if name.startswith('td-c02-') else lines
    if name.startswith('td-c03-'):
        speech = [spoken_transport(t) for t in lines]
    if name.startswith('td-c04-'):
        speech = [spoken_first_law(t) for t in lines]
    if name.startswith('td-c05-'):
        # Convert compound units before processing joules and kelvin separately.
        speech = [spoken_first_law(t.replace(' J/K', '焦耳每开尔文')
                                   .replace('37.5%', '百分之三十七点五')
                                   .replace('6.25%', '百分之六点二五')
                                   .replace('100%', '百分之一百')) for t in lines]
    if name.startswith('td-c06-'):
        speech = [spoken_phase(t) for t in lines]
    inputs = [pages, voice['VOICE'], voice['RATE'], HZ, 2]
    if speech != lines:
        inputs.append(speech)
    stamp = hashlib.sha256(json.dumps(inputs).encode()).hexdigest()
    if (timing.exists() and mp3.exists() and json.loads(timing.read_text())['stamp'] == stamp
            and mp3.stat().st_size > 10000):
        print(name, 'cached', flush=True)
        return
    clips = iter(pool.map(record, speech))
    pcm = bytearray()
    cues = []

    def clock():
        return round(len(pcm) / (HZ * 2), 3)

    for page, lines in enumerate(pages):
        segments = []
        start = clock()
        for step, text in enumerate(lines):
            t = clock()
            pcm.extend(bytes(2 * HZ * 80 // 1000))
            pcm.extend(next(clips))
            segments.append(dict(start=t, end=clock(), text=text, step=step))
            # Give learners a moment to predict the graph before its conclusion.
            gap = 900 if step == len(lines) - 1 else 420
            if page == 0 and step == 1:
                gap = 1600
            elif page == len(pages) - 1 and step == 0:
                gap = 4800
            pcm.extend(bytes(2 * HZ * gap // 1000))
        cues.append(dict(start=start, end=clock(), segments=segments))
    target = WORK / (name + '.mp3')
    subprocess.run([FFMPEG, '-v', 'error', '-f', 's16le', '-ar', str(HZ), '-ac', '1',
                    '-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', '80k', '-y', str(target)],
                   input=pcm, check=True)
    decoded = subprocess.check_output([FFMPEG, '-v', 'error', '-i', str(target), '-f', 's16le', 'pipe:1'])
    # At 24 kHz an MPEG-2 Layer III frame has 576 samples. The final silent
    # gap can round to a frame boundary; use the actual decoded end point.
    delta = (len(decoded) - len(pcm)) / (2 * HZ)
    if delta:
        print(name, 'end padding (s)', delta, flush=True)
        cues[-1]['end'] = round(len(decoded) / (2 * HZ), 3)
    if abs(delta) > 576 / HZ:
        raise ValueError(name + ': audio duration changed during encoding')
    out.mkdir(exist_ok=True, parents=True)
    mp3.write_bytes(target.read_bytes())
    timing.write_text(json.dumps(dict(stamp=stamp, pages=cues), ensure_ascii=False, indent=1)+'\n')
    print(name, len(pages), 'pages', len(pcm)/(2*HZ), 'seconds', flush=True)


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=3) as pool:
        for chapter in sys.argv[1:] or range(1, 7):
            raw = subprocess.check_output(['node', str(HERE / 'thermodynamics-source.mjs'), str(chapter)])
            for entry in json.loads(raw):
                build(entry, pool)
