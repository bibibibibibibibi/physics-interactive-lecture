"""Build the local Mandarin track for the week 6 classroom.

Run on macOS with .venv/bin/python interactive-lecture/scripts/build-thermodynamics-audio.py
from the repository root. Each cue is recorded once, with an audible start
slightly after its reveal to allow for the player's +0.01 s seek offset.
"""
from array import array
import hashlib
import json
from pathlib import Path
import subprocess
import wave

import imageio_ffmpeg


APP = Path(__file__).resolve().parents[1]
WORK = APP.parent / 'work/thermodynamics-preview/audio'
LESSON = 'td-c04-s06'
OUT = APP / 'public/weblec' / LESSON
VOICE = 'Yue (Premium)'
RATE = 175
HZ = 24000

# Ordered by slide kind. The first cue frames the question, then one cue
# per derivation row, then the takeaway. Activities use four guided steps.
SCRIPT = [
    ('cover', [
        '气体推着活塞向外运动，温度开始下降。这时候，它还能从外界吸热吗？先想一想，等会儿我们用第一定律来检验。',
    ]),
    ('joule', [
        '看这两个浸在水里的容器。左边装着气体，右边抽成真空。打开阀门，气体会对外做功吗？',
        '跟着气体的边界看。前面是真空，没有阻力。刚性外壁又没有移动，所以体积增大，做功却是零。',
        '焦耳没有测出水浴的温度变化。如果把装置理想化为绝热，热量和功都为零，内能就保持不变。',
        '再用理想气体的性质。内能只取决于温度，所以达到平衡后，体积变大了，温度却和原来相同。',
        '这里比较的是初态和末态。气体刚冲过阀门时，各处压强不同，没法用一个压强描述全部气体。',
    ]),
    ('work', [
        '换成带活塞的气缸。只有体积功时，怎样从图上算出气体吸收的热量？',
        '这节课约定，气体吸热为正，外界对气体做功为正。两项相加，得到内能的变化。',
        '想象活塞向右移动。外界施加的压力向左，所以外界做负功。大小等于外压乘以体积增量。',
        '如果活塞无摩擦，过程又足够缓慢，就可以用气体压强代替外压。于是，吸热量等于内能增量加上对外功。',
        '接下来常要消去温度变化。对理想气体的物态方程求微分，压强和体积都可能变，乘积要展开成两项。',
        '请先看清图中阴影的符号。膨胀时，面积给出气体对外做的正功。写成外界对气体的功，要加一个负号。',
    ]),
    ('state', [
        '活塞明明在移动，为什么计算内能时，还可以用定容热容？',
        '先把活塞锁住。体积不变，气体就没有对外做功，吸收的热量全部用来增加内能。',
        '看图中直线的斜率。固定体积时，内能随温度的变化率，除以物质的量，就是定容摩尔热容。',
        '现在把活塞松开。对一定量理想气体，内能仍然只随温度变化。刚才量出的斜率依然适用。',
        '如果热容也随温度变化，就从初温积分到末温。只有热容近似不变时，才可以直接乘以温差。',
        '所以，定容说的是测量热容的条件。求理想气体的内能变化，只要知道初温和末温就够了。',
    ]),
    ('mayer', [
        '让两份一样的理想气体升高相同的温度，一份定容，一份定压。为什么定压时需要多吸收一些热量？',
        '把内能和压强乘体积这一项加起来，就得到一个新的状态函数，叫做焓。',
        '对焓求微分。压强不变时，最后一项消失。只做准静态体积功时，焓的增量恰好等于定压吸热量。',
        '用理想气体的物态方程替换压强和体积的乘积。右边两项，分别对应内能增加和推动活塞所需的能量。',
        '约去物质的量和温度增量，就得到迈耶关系。定压摩尔热容减去定容摩尔热容，等于摩尔气体常量。',
        '看图中多出来的那一段。一摩尔理想气体定压升温一开尔文，要多吸收约八点三一焦耳，用来对外做功。',
    ]),
    ('const', [
        '现在取一摩尔单原子理想气体，升温二十开尔文。沿图中两条路径，分别需要多少热量？',
        '先看竖直线。体积不变，面积为零。把定容摩尔热容代入，内能增加约二百四十九点四焦耳。',
        '再看水平线。压强不变，气体对外做的功等于矩形面积。外界做功取负，约为负一百六十六点三焦耳。',
        '相同的温升带来相同的内能增量。定压加热还要供给膨胀功，所以总共要吸收约四百一十五点七焦耳。',
        '不妨把两个吸热量相减，看看差值是否正好等于图中的矩形面积。',
    ]),
    ('iso', [
        '如果让气体和恒温热源接触，缓慢膨胀，温度始终不变。你会判断它没有吸热吗？',
        '对理想气体，等温意味着内能不变。随着体积增大，压强不断减小，曲线下的面积就不能按矩形来算。',
        '把压强写成常量除以体积，再积分，得到末体积与初体积之比的自然对数。注意，比值没有单位。',
        '内能没有变化，气体又在对外做功。消耗的这部分能量，必须由热源等量补充。',
        '一摩尔气体在三百开尔文下等温膨胀到原体积的两倍，吸热约一点七三千焦。换成绝热自由膨胀，吸热就是零。',
    ]),
    ('ad', [
        '现在移开热源，给气缸隔热。怎样推导可逆绝热膨胀的压强和体积关系？这里假设热容不变。',
        '绝热意味着热交换为零。气体推动活塞所需的能量全部来自内能，所以膨胀时温度下降。',
        '利用物态方程的全微分，把温度的变化换成压强和体积的变化，再乘以摩尔气体常量。',
        '把含有体积微分的两项合并。用刚才的迈耶关系，括号里的和就变成了定压摩尔热容。',
        '两边同时除以定容摩尔热容，再除以压强和体积的乘积。这样，两项都写成了相对变化量。',
        '在初末态之间积分，得到两个对数。两边再取指数，就得到可逆绝热方程，其中体积的指数是热容比。',
        '回忆一下焦耳实验。自由膨胀时，外压和气体压强不同。即使完全隔热，也不能套用刚推导的方程。',
    ]),
    ('ad', [
        '从同一个点出发，分别沿等温线和可逆绝热线膨胀。哪一条曲线的压强降得更快？',
        '消去绝热方程里的压强，得到温度和体积的关系。热容比大于一，所以体积越大，温度越低。',
        '在共同点比较斜率。两条曲线都向下，可逆绝热线的斜率绝对值，还要多乘一个大于一的热容比。',
        '绝热时，外界对气体做的功等于内能增量。用物态方程换掉温度，就能直接代入两个端点的数据。',
        '膨胀到相同的末体积，绝热线在等温线下方，曲线下的面积更小。所以，气体对外做的功也更少。',
    ]),
    ('poly', [
        '图中的橙线夹在等温线和绝热线之间。沿这条曲线膨胀，温度和吸热量会怎样变化？',
        '把路径写成幂函数。这里的指数决定曲线的形状，和表示物质的量的希腊字母要区分开。',
        '指数不等于一时，用幂函数积分。把常量换回初末态的压强和体积，就能用温差来表示外界做功。',
        '由内能增量减去外界做功，得到吸热量。再除以物质的量和非零温差，就得到这条路径的摩尔热容。',
        '当指数在一和热容比之间，分子为正，分母为负。路径热容是负的，气体吸热的同时，温度反而下降。',
        '指数取零，回到等压过程。取热容比，回到可逆绝热过程。取一时要特别小心，必须重新做对数积分。',
    ]),
    ('compare', [
        '现在自己选一条路径看看。我们始终从同一个状态出发，体积一升，压强一百五十千帕。',
        '请先比较等容和等压。拖动进度，看看哪一条路径上，外界做的功一直为零。',
        '再分别选择等温和可逆绝热，都膨胀到两升。比较两条曲线下的面积，哪一次对外做功更多？',
        '最后选择多方过程，把指数调到一点三。留意内能变化和吸热量的符号，它们正好相反。',
        '用第一定律验算一下。把显示的吸热量和外界做功相加，应该恰好得到内能的变化。',
    ]),
    ('up', [
        '看第一道例题。一摩尔刚性双原子理想气体沿直线膨胀，直线的延长线经过原点。求这段过程的吸热量。',
        '经过原点这个条件很重要。它告诉我们，压强与体积成正比。膨胀过程中，压强也在上升。',
        '把直线下的梯形，拆成大三角形减小三角形。两个三角形的面积，各等于相应端点压强与体积乘积的一半。',
        '用物态方程把两个乘积换成温度。再考虑三个平动和两个转动自由度，就可以分别算出内能增量和外界做功。',
        '内能增量减去外界做功，得到三倍摩尔气体常量乘以温差。把多方指数取成负一，也得到同样的结果。',
        '想一想，如果直线平移了，斜率没变，截距却不再是零，那两个三角形还能照原样相减吗？',
    ]),
    ('exp', [
        '第二道例题，氧气按理想气体处理。压强随体积按指数规律下降，体积加倍。求对外做功和路径热容。',
        '题目求的是气体对外做功，所以直接算曲线下的面积。积分以后，先代入末体积，再代入初体积，注意负号。',
        '接着对路径方程求微分，把压强的变化代入物态方程。括号里这一项决定温度是升高还是降低。',
        '把微小的吸热量除以物质的量和温度变化量，就得到路径摩尔热容。这里的分母会随体积改变。',
        '当路径常量和体积的乘积等于一时，温度达到极大值。温度的一阶变化为零，气体却还在做功。热量从哪里来？',
    ]),
    ('temp', [
        '第三道例题，取一摩尔单原子理想气体，沿直线从一升膨胀到三升。先猜一猜，温度最高的点在哪里？',
        '把体积除以一升，把压强除以十千帕，得到两个无量纲坐标。这样，一个单位的面积就代表十焦耳。',
        '由两个端点写出直线方程。压强和体积相乘后，得到开口向下的抛物线。它的顶点就对应最高温度。',
        '对横坐标求导，令导数为零。体积等于两升时，压强是一百千帕。越过这个点，温度就开始下降。',
        '到这里，先别急着把最高温度点当成吸热的终点。气体还在对外做功，我们还得算一项。',
    ]),
    ('heat', [
        '沿着刚才的直线，向右走一小步。要判断这一步是吸热还是放热，得把两份能量放在一起比较。',
        '先看内能。单原子理想气体有三个平动自由度，所以内能的变化量，是压强与体积乘积变化量的一点五倍。',
        '再看膨胀功。图上这一小条面积就是气体对外做的功。只要还在膨胀，压强又为正，这一项就为正。',
        '把两项相加，再令结果为零。算出体积为二点五升，压强为七十五千帕。越过这里，气体才开始放热。',
        '请看两升到二点五升之间。对外做功需要的能量，比吸收的热量还多。差额由内能补足，所以温度下降。',
        '现在可以回答开头的问题了。气体降温时仍然可能吸热。这道题里，两个转折点足足相隔半升。',
    ]),
    ('lab', [
        '我们用活塞实验来核对这个结论。请选单原子气体，准备记录两个状态。',
        '先把活塞移到两升，也就是温度最高的点。此时压强是一百千帕。点击记录起点，让三个能量读数都归零。',
        '再移到二点五升，读出新的压强和温度。压强降到七十五千帕，温度也比刚才低。',
        '现在，下面的三个数只计入刚才这半升的变化。请比较内能变化和外界做功，看哪一个的绝对值更大。',
        '你应该看到内能减少，吸热量却是正的。稍后我们用梯形面积来验算。这里的分子大小和运动速度只是示意。',
    ]),
    ('touch', [
        '能不能不算热量，直接从图上找到吸热和放热的分界点？试着画一条和直线相切的可逆绝热线。',
        '在切点，两条路径的斜率相等。单原子理想气体的热容比是三分之五。换成图中的约化坐标，斜率公式仍然适用。',
        '在这组无量纲坐标里，直线的斜率是负五。令绝热线的斜率也等于负五，就得到切点体积为二点五升。',
        '再看路径热容。二点五升处，路径热容为零。而在两升处，温度的一阶变化为零，路径热容没有有限值。',
        '相切只说明在这一点，热量的一阶变化为零。直线和绝热线离开切点就分开了，整段膨胀仍然可以吸热。',
    ]),
    ('summary', [
        '最后，把整条路径分成三段。用刚才记录的两个状态，算清楚中间这一段的能量收支。',
        '一千帕乘一升就是一焦耳。把两组压强和体积代入，算出内能减少了十八点七五焦耳。',
        '梯形的面积等于平均压强乘以体积增量。气体对外做功四十三点七五焦耳，外界对气体做功取负。',
        '内能增量减去外界做功，得到正的二十五焦耳。也就是说，气体靠吸热和减少内能，一起供给了膨胀功。',
        '把三段相加，全程内能变化为零，净吸热二百焦耳。请换成刚性双原子气体再试一次。两个转折点，哪一个会移动？',
    ]),
]


def record(text):
    """Reuse identical local speech, independent of slide numbering."""
    signature = f'{VOICE}|{RATE}|{HZ}|{text}'.encode('utf8')
    path = WORK / (hashlib.sha256(signature).hexdigest() + '.wav')
    if not path.is_file() or path.stat().st_size < HZ:
        subprocess.run(['say', '-v', VOICE, '-r', str(RATE), '-o', str(path),
                        f'--data-format=LEI16@{HZ}', text], check=True)
    with wave.open(str(path), 'rb') as clip:
        if (clip.getframerate(), clip.getnchannels(), clip.getsampwidth()) != (HZ, 1, 2):
            raise ValueError(f'Unexpected voice format in {path}')
        data = array('h', clip.readframes(clip.getnframes()))
    if len(data) < HZ or max(data) < 1024:
        raise ValueError(f'No speech produced for {text}')
    trailing = next(i for i, v in enumerate(reversed(data)) if abs(v) > 30)
    end = len(data) - max(0, trailing - HZ // 20)
    return data[:end].tobytes()


def extended_script():
    # Each new proof speaks its lead, justifications in reveal order and conclusion.
    query = """
        import {applications} from './public/thermodynamics/td-c04-s06/slides.js'
        console.log(JSON.stringify(applications.map(p =>
          [p.kind, [p.lead, ...p.rows.map(row => row[1]), p.conclusion]])))
    """
    raw = subprocess.check_output(['node', '--input-type=module', '-e', query], cwd=APP)
    return [*SCRIPT, *json.loads(raw)]


def check_pages(script):
    query = """
        import {pages} from './public/thermodynamics/td-c04-s06/slides.js'
        console.log(JSON.stringify(pages.map(p => [p.kind,
          p.kind === 'cover' ? 1 : ['lab', 'compare'].includes(p.kind) ? 5 : p.rows.length + 2])))
    """
    raw = subprocess.check_output(['node', '--input-type=module', '-e', query], cwd=APP)
    if [[kind, len(lines)] for kind, lines in script] != json.loads(raw):
        raise ValueError('Check narration against the revised slides before building.')


def build():
    script = extended_script()
    check_pages(script)
    WORK.mkdir(parents=True, exist_ok=True)
    timings = []
    pcm = bytearray()

    def clock():
        return round(len(pcm) / (2 * HZ), 3)

    for i, (kind, cues) in enumerate(script, 1):
        segments = []
        start = clock()
        for step, text in enumerate(cues):
            cue_start = clock()
            pcm.extend(bytes(2 * HZ * 80 // 1000))
            pcm.extend(record(text))
            segments.append(dict(start=cue_start, end=clock(), text=text, step=step))
            gap_ms = 920 if step == len(cues) - 1 else 470 if text.endswith('？') else 340
            pcm.extend(bytes(2 * HZ * gap_ms // 1000))
        timings.append(dict(start=start, end=clock(), segments=segments))
        print(f'{i:2d} {kind:9s} {start:7.3f} .. {clock():7.3f}', flush=True)

    # A single encode preserves sample alignment across the entire track.
    # Supply the file to ffmpeg so it can write the gapless playback index.
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    encoded = WORK / 'narration.mp3'
    subprocess.run([ffmpeg, '-v', 'error', '-f', 's16le', '-ar', str(HZ), '-ac', '1',
                    '-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', '96k', '-y', str(encoded)],
                   input=pcm, check=True)
    decoded = subprocess.check_output([ffmpeg, '-v', 'error', '-i', str(encoded),
                                       '-f', 's16le', 'pipe:1'])
    if len(decoded) != len(pcm):
        raise ValueError('Unexpected audio duration after encoding')
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'audio.mp3').write_bytes(encoded.read_bytes())
    (WORK / 'timing.json').write_text(json.dumps(timings, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    build()
