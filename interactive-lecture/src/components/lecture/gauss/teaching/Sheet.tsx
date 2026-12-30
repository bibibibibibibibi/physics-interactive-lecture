import type { PlotSelection } from './motion'
import type { ReactNode, RefObject } from 'react'
import katex from 'katex'
import { renderMath } from '@/lib/lecture'
import { ChargeReference } from './Figure'
import { MotionPlot, PlotMode } from './MotionPlot'
import { topics } from './lesson'
import './teaching.css'

interface Frame {
  whole?: boolean
  page: number
  build: number
  tall: boolean
  folio: number
  animate: boolean
  blocked: boolean
  plotTarget: HTMLElement | null
  selection: RefObject<PlotSelection | null>
}

function Line({ text, accent = false }: { text: string; accent?: boolean }) {
  return <p className={accent ? 'gt-line gt-emphasis' : 'gt-line'}
    dangerouslySetInnerHTML={{ __html: renderMath(text) }} />
}

export function Formula({ tex, answer, small }: { tex: string; answer?: boolean; small?: boolean }) {
  return <div className="gt-formula" data-answer={!!answer} data-small={!!small}
    dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, {
      displayMode: true, throwOnError: true, trust: false, strict: 'error',
    }) }} />
}

// Reserve the final line positions before revealing them. Advancing leaves
// previously exposed writing (including the lecturer's ink) in place.
function Reveal({ when, children }: { when: boolean; children: ReactNode }) {
  return <div className="gt-reveal" aria-hidden={!when}>{children}</div>
}

function Opening({ build }: { build: number }) {
  return <div className="gt-opening">
    <div className="gt-intro">
      <div className="gt-course">5-3&emsp;静电场</div>
      <h1>电场强度通量<br />与高斯定理</h1>
      <Line text="真空中只有一个正点电荷 $+q$。" />
      <Line text="球面半径为 $R$，电荷最初距球心 $2R$。" />
    </div>
    <figure className="gt-drawing">
      <MotionPlot page={1} build={build} label="球心 O，右端 P，正点电荷沿 OP 移动">
        {v => <figcaption>{v === 100 ? '点电荷位于 P，场强无定义' :
          build === 1 ? 'P 是球面最右端的点' :
            <Formula tex={'\\vec E(P)\\cdot\\hat{\\boldsymbol n}' + (v < 100 ? '>0' : '<0')} answer />}</figcaption>}
      </MotionPlot>
    </figure>
  </div>
}

function FieldLines({ build }: { build: number }) {
  return <div className="gt-spread gt-left">
    <figure className="gt-drawing">
      <MotionPlot page={2} build={build} label="P 点的电场方向沿电场线的有向切线" />
      <figcaption>等量异号点电荷的电场线</figcaption>
    </figure>
    <div className="gt-work">
      <div>
        <h2>方向</h2>
        <Line text="电场线上某点的有向切线，给出该点的电场方向。" />
        <Line text="图中电场线从正电荷出发，终止于负电荷。" />
      </div>
      <Reveal when={build >= 2}>
        <h2>场强大小</h2>
        <Line text="在同一幅图中，垂直于电场的单位面积上穿过的电场线越多，场强越大。" />
      </Reveal>
    </div>
  </div>
}

function Flux({ build }: { build: number }) {
  return <div className="gt-spread">
    <div className="gt-work">
      <div>
        <Line text="面元的方向由单位法线 $\hat{\boldsymbol n}$ 指定。" />
        <Formula tex="\mathrm d\vec S=\hat{\boldsymbol n}\,\mathrm dS" />
      </div>
      <Reveal when={build >= 2}>
        <Line text="只有法向分量 $E_n=E\cos\theta$ 贡献通量。" />
        <Formula tex="\mathrm d\Phi_E=\vec E\cdot\mathrm d\vec S=E\cos\theta\,\mathrm dS" answer />
      </Reveal>
      <Reveal when={build >= 3}>
        <Line text="沿有向曲面 $S$ 积分" />
        <Formula tex="\Phi_E=\int_S \vec E\cdot\mathrm d\vec S" />
      </Reveal>
    </div>
    <figure className="gt-drawing">
      <MotionPlot page={3} build={build} label="转动面元，观察电场在法线方向的分量" />
      <figcaption><Line text="$\theta$ 是电场与面元法线的夹角" /></figcaption>
    </figure>
  </div>
}

function ClosedBox({ build }: { build: number }) {
  return <div className="gt-spread gt-left">
    <figure className="gt-drawing">
      <MotionPlot page={4} build={build} label="匀强电场穿过正方体，左右面的外法线相反" />
      <figcaption>闭合面取外法线方向，A₀ 为初始面积</figcaption>
    </figure>
    <div className="gt-work">
      <div>
        <Line text="正方体每个面的面积为 $A$。" />
        <Line text="匀强电场垂直于左右两面。" />
      </div>
      <Reveal when={build >= 2}>
        <Formula tex="\Phi_{\text{左}}=-EA,\qquad \Phi_{\text{右}}=+EA" />
        <Line text="其余四面上的电场与法线垂直。" />
      </Reveal>
      <Reveal when={build >= 3}>
        <Formula tex="\oint_S\vec E\cdot\mathrm d\vec S=-EA+EA=0" answer />
      </Reveal>
    </div>
  </div>
}

function SolidAngle({ build }: { build: number }) {
  return <div className="gt-spread gt-geometry">
    <div className="gt-work">
      <div>
        <Line text="从 $O$ 向面元作射线，在单位球面上截出一小块面积。" />
        <Line text="$\theta$ 是径向与面元法线的夹角。" />
      </div>
      <Reveal when={build >= 2}>
        <Line text="垂直于径向的有向投影面积" />
        <Formula tex="\mathrm dS_\perp=\mathrm dS\cos\theta" />
      </Reveal>
      <Reveal when={build >= 3}>
        <Line text="有向立体角的单位为球面度（sr）。" />
        <Formula tex="\mathrm d\Omega=\frac{\mathrm dS_\perp}{r^2}=\frac{\mathrm dS\cos\theta}{r^2}" answer />
      </Reveal>
    </div>
    <figure className="gt-drawing">
      <MotionPlot page={5} build={build} label="转动面元，比较截得的球面面积与面元的投影" />
      <Reveal when={build >= 3}><figcaption><Line text="$\mathrm d\Omega_0=\mathrm dS/r_0^2$" /></figcaption></Reveal>
      <Reveal when={build >= 4}>
        <Formula tex="\oint_S \mathrm d\Omega=\begin{cases}4\pi & O\ \text{在面内}\\0 & O\ \text{在面外}\end{cases}" small />
      </Reveal>
    </figure>
  </div>
}

function GaussLaw({ build }: { build: number }) {
  return <div className="gt-comparison gt-law">
    <Line text="正点电荷 $+q$ 距球心 $d$，球面半径为 $R$。箭头只表示电场方向。" />
    <div className="gt-cases">
      {[0, 0.5].map((value, i) =>
        <figure key={value}><ChargeReference position={value} label={i ? '电荷偏离球心但仍在球内' : '电荷在球心'} />
          <figcaption><Line text={i ? '球内　$d=R/2$' : '球心　$d=0$'} /></figcaption>
          <Reveal when={build >= 2}><Formula small answer tex="\Phi_E=q/\varepsilon_0" /></Reveal>
        </figure>)}
      <figure>
        <MotionPlot page={6} build={build} label="沿半径方向移动右图的正点电荷">
          {v => <>
            <figcaption>{v === 100 ? '面上' : v > 100 ? '球外' : v ? '球内' : '球心'}&emsp;d/R = {(v / 100).toFixed(2)}</figcaption>
            <Reveal when={build >= 3}>{v === 100 ? <Line text="点电荷处场有奇点" accent /> :
              <Formula small answer tex={v > 100 ? '\\Phi_E=0' : '\\Phi_E=q/\\varepsilon_0'} />}</Reveal>
          </>}
        </MotionPlot>
      </figure>
    </div>
    <Reveal when={build >= 2}>
      <div className="gt-law-line">
        <Formula tex="\oint_S\vec E\cdot\mathrm d\vec S=\frac{Q_{\mathrm{in}}}{\varepsilon_0}" answer />
        <Line text="$\vec E$ 是总电场。$Q_{\mathrm{in}}$ 是面内电荷的代数和。" />
      </div>
    </Reveal>
  </div>
}

function PointCharge({ build }: { build: number }) {
  return <div className="gt-spread">
    <div className="gt-work">
      <div>
        <Line text="以点电荷 $q$ 为球心，取半径为 $r$ 的球面。" />
        <Formula tex="E_r=\vec E\cdot\hat{\boldsymbol n}=\frac{q}{4\pi\varepsilon_0 r^2}" />
      </div>
      <Reveal when={build >= 2}>
        <Line text="球面上的径向分量处处相同。" />
        <Formula tex="\Phi_E=\oint_S E_r\,\mathrm dS=E_r\cdot 4\pi r^2" />
      </Reveal>
      <Reveal when={build >= 3}>
        <Formula tex="\Phi_E=\frac{q}{4\pi\varepsilon_0 r^2}\cdot 4\pi r^2=\frac{q}{\varepsilon_0}" answer />
      </Reveal>
    </div>
    <figure className="gt-drawing">
      <MotionPlot page={7} build={build} label="球心点电荷的电场，箭头随电荷符号和高斯球半径变化" />
      <figcaption><Line text="$E_0=|q|/(4\pi\varepsilon_0 r_0^2)$，径向向外为正" /></figcaption>
    </figure>
  </div>
}

function GeneralSurface({ build }: { build: number }) {
  return <div className="gt-spread">
    <div className="gt-work">
      <div>
        <Line text="从点电荷 $q$ 向面元作射线，取曲面的外法线。" />
        <Formula tex="\mathrm d\Phi_E=\frac{q}{4\pi\varepsilon_0}\frac{\cos\theta\,\mathrm dS}{r^2}=\frac{q}{4\pi\varepsilon_0}\,\mathrm d\Omega" small />
      </div>
      <Reveal when={build >= 2}>
        <Formula tex="\Phi_E=\frac{q}{4\pi\varepsilon_0}\oint_S\mathrm d\Omega" />
        <Line text="若 $q$ 在面内，有向立体角之和为 $4\pi$。" />
      </Reveal>
      <Reveal when={build >= 4}>
        <Line text="多个点电荷的通量逐项相加。" />
        <Formula tex="\Phi_E=\frac{1}{\varepsilon_0}\sum_{i\,\text{在面内}}q_i" answer />
      </Reveal>
    </div>
    <figure className="gt-drawing gt-general">
      <MotionPlot page={8} build={build} label={build < 3 ? '面内点电荷的径向和外法线' : '面外点电荷的同一束射线穿入又穿出'} />
      <figcaption>{['面内点电荷与面元', '电荷在面内', '电荷在面外', '电荷在面外'][build - 1]}</figcaption>
      <Reveal when={build === 2 || build === 4}>
        <Formula small tex={build < 3 ? '\\Phi_E=q/\\varepsilon_0' : '\\Phi_E=0'} />
      </Reveal>
    </figure>
  </div>
}

function ZeroFlux({ build }: { build: number }) {
  return <div className="gt-spread gt-left">
    <figure className="gt-drawing">
      <MotionPlot page={9} build={build} label="闭合面内等量异号点电荷，电荷间距可调" />
      <figcaption>{build === 3 ? 'E₀ 为 a = a₀ 时的中点场强大小' : '虚线是高斯面，标记点是连线中点'}</figcaption>
    </figure>
    <div className="gt-work">
      <div>
        <Line text="真空中只有两个点电荷 $+q$ 和 $-q$。" />
        <Line text="两者相距 $2a$，均在闭合面内，$q>0$。" />
      </div>
      <Reveal when={build >= 2}>
        <Line text="整个闭合面" />
        <Formula tex="\Phi_E=\frac{q+(-q)}{\varepsilon_0}=0" />
      </Reveal>
      <Reveal when={build >= 3}>
        <Line text="连线中点的两个电场都指向负电荷。" />
        <Formula tex="E_{\text{中点}}=2\cdot\frac{q}{4\pi\varepsilon_0 a^2}>0" answer />
      </Reveal>
    </div>
  </div>
}

function SphericalCharge({ build, solid }: { build: number; solid: boolean }) {
  const outside = build >= (solid ? 5 : 3)
  const check = build === (solid ? 6 : 4)
  const selected = !solid || build > 1
  return <div className="gt-application">
    <Line text={solid
      ? '球的半径为 $R$，体电荷密度为常量 $\\rho>0$。求离球心 $r$ 处的场强。'
      : '半径为 $R$ 的薄球壳均匀带电，总电荷为 $Q>0$。求壳内、壳外的场强。'} />
    <div className="gt-spread">
      <div className="gt-work">
        <Reveal when={selected}>
          <div className="gt-chain gt-gauss-row">
            <Line text="由球对称性" />
            <Formula small tex="E(r)\cdot 4\pi r^2=\frac{Q_{\mathrm{in}}(r)}{\varepsilon_0}" />
          </div>
        </Reveal>
        <Reveal when={build >= (solid ? 3 : 2)}>
          <div className="gt-region">
            <h2>{solid ? '球内' : '壳内'}</h2><Line text="$0< r<R$" />
          </div>
          {solid ? <div className="gt-chain">
            <Formula tex="Q_{\mathrm{in}}=\rho\,\frac{4\pi r^3}{3}" small />
            <Reveal when={build >= 4}><Formula tex="E(r)=\frac{\rho r}{3\varepsilon_0}" small answer /></Reveal>
          </div> : <div className="gt-chain">
            <Formula tex="Q_{\mathrm{in}}=0" /><Formula tex="E(r)=0" answer />
          </div>}
        </Reveal>
        <Reveal when={outside}>
          <div className="gt-region">
            <h2>{solid ? '球外' : '壳外'}</h2><Line text="$r>R$" />
          </div>
          {solid ? <div className="gt-chain">
            <Formula tex="Q_{\mathrm{in}}=\rho\,\frac{4\pi R^3}{3}" small />
            <Formula tex="E(r)=\frac{\rho R^3}{3\varepsilon_0 r^2}" small answer />
          </div> : <div className="gt-chain">
            <Formula tex="Q_{\mathrm{in}}=Q" /><Formula tex="E(r)=\frac{Q}{4\pi\varepsilon_0 r^2}" answer />
          </div>}
        </Reveal>
      </div>
      <figure className="gt-drawing">
        <MotionPlot page={solid ? 11 : 10} build={build}
          label={(solid ? '均匀带电球体' : '均匀带电薄球壳') + (check ? '的场强曲线与同心高斯面' : '过心截面与同心高斯面')} />
        {check ? solid
          ? <Formula small tex="E(0)=0,\quad E(R)=E_0=\frac{\rho R}{3\varepsilon_0}" />
          : <Formula small tex="E(R^-)=0,\quad E(R^+)=E_0=\frac{Q}{4\pi\varepsilon_0 R^2}" />
          : <figcaption>{selected ? '虚线表示同心高斯球面' : '均匀带电球体的过心截面'}</figcaption>}
      </figure>
    </div>
  </div>
}

function CylindricalCharge({ build, solid }: { build: number; solid: boolean }) {
  return <div className="gt-application">
    <Line text={solid
      ? '半径为 $R$，体电荷密度为 $\\rho>0$。求距轴线 $r$ 处的场强。'
      : '柱壳半径为 $R$，单位长度所带电荷为 $\\lambda>0$。求柱壳内外的场强。'} />
    <div className="gt-spread">
      <div className="gt-work">
        <div>
          <Line text="取半径为 $r$、长度为 $\ell$ 的同轴高斯柱面。" />
          {solid && <Line text="电场沿径向，两底面的通量均为零。" />}
        </div>
        {solid ? <>
          <Reveal when={build >= 2}>
            <div className="gt-region"><h2>柱内</h2><Line text="$0< r<R$" /></div>
            <div className="gt-chain">
              <Formula tex="E\cdot 2\pi r\ell=\frac{\rho\pi r^2\ell}{\varepsilon_0}" small />
              <Formula tex="E=\frac{\rho r}{2\varepsilon_0}" small answer />
            </div>
          </Reveal>
          <Reveal when={build >= 3}>
            <div className="gt-region"><h2>柱外</h2><Line text="$r>R$" /></div>
            <div className="gt-chain">
              <Formula tex="E\cdot 2\pi r\ell=\frac{\rho\pi R^2\ell}{\varepsilon_0}" small />
              <Formula tex="E=\frac{\rho R^2}{2\varepsilon_0 r}" small answer />
            </div>
          </Reveal>
        </> : <>
          <Reveal when={build >= 2}>
            <Line text="电场沿径向。柱壳外，只有侧面贡献通量。" />
            <Formula tex="E\cdot 2\pi r\ell=\frac{\lambda\ell}{\varepsilon_0}" />
          </Reveal>
          <Reveal when={build >= 3}>
            <Formula tex="E(r)=\begin{cases}0 & r<R \\[4pt]\dfrac{\lambda}{2\pi\varepsilon_0 r} & r>R \end{cases}" answer />
          </Reveal>
        </>}
      </div>
      <figure className="gt-drawing">
        <MotionPlot page={solid ? 16 : 12} build={build}
          label={build === (solid ? 4 : 3) ? '场强随半径变化的曲线与同轴高斯面' : '均匀带电' + (solid ? '圆柱体' : '柱壳') + '与同轴高斯面'} />
        {solid && build === 4
          ? <Formula small tex="E(0)=0,\quad E(R)=E_0=\frac{\rho R}{2\varepsilon_0}" />
          : !solid && build === 3
            ? <Formula small tex="E(R^+)=E_0=\frac{\lambda}{2\pi\varepsilon_0 R}" />
            : <figcaption>{build > 1 ? '绿色柱面与带电体共轴' : '图中仅画出带电体的一段'}</figcaption>}
      </figure>
    </div>
  </div>
}

function Plane({ build }: { build: number }) {
  return <div className="gt-spread gt-left">
    <figure className="gt-drawing">
      <MotionPlot page={13} build={build} label="跨越带电平面的高斯柱，两底面始终关于带电平面对称" />
      <figcaption><Line text="两底面面积均为 $S$，到带电平面等距" /></figcaption>
    </figure>
    <div className="gt-work">
      <div>
        <Line text="面电荷密度 $\sigma>0$。电场垂直于平面，两侧等距处场强大小相等。" />
        <Line text="选一个跨过平面的闭合圆柱面。" />
      </div>
      <Reveal when={build >= 2}>
        <Line text="侧面通量为零。两底面各穿出 $ES$。" />
        <Formula tex="\Phi_E=ES+ES=2ES" />
      </Reveal>
      <Reveal when={build >= 3}>
        <div className="gt-chain">
          <Formula tex="2ES=\frac{\sigma S}{\varepsilon_0}" />
          <Formula tex="E=\frac{\sigma}{2\varepsilon_0}" answer />
        </div>
      </Reveal>
    </div>
  </div>
}

function Plates({ build }: { build: number }) {
  return <div className="gt-spread">
    <div className="gt-work">
      <div>
        <Line text="两个无限大平面均匀带电。面电荷密度为 $+\sigma$ 和 $-\sigma$，其中 $\sigma>0$。" />
        <Formula tex="E_+=E_-=E_0=\frac{\sigma}{2\varepsilon_0}" />
      </div>
      <Reveal when={build >= 2}>
        <h2>两面之间</h2>
        <Line text="两个电场都从正电荷指向负电荷。" />
        <Formula tex="E_{\text{内}}=2E_0=\frac{\sigma}{\varepsilon_0}" answer />
      </Reveal>
      <Reveal when={build >= 3}>
        <h2>两面外侧</h2>
        <Formula tex="E_{\text{外}}=E_0-E_0=0" answer />
      </Reveal>
    </div>
    <figure className="gt-drawing">
      <MotionPlot page={14} build={build} label="平行带电面间距与两面产生的电场" />
      <figcaption>{build === 1 ? '分别画出两个面产生的电场' : <><span className="gt-positive">正电荷的场</span>&emsp;<span className="gt-negative">负电荷的场</span></>}</figcaption>
    </figure>
  </div>
}

function Symmetry({ build }: { build: number }) {
  return <div className="gt-comparison gt-symmetry">
    <Line text="两个等半径球面各包围一个正点电荷 $+q$。箭头只表示电场方向。" />
    <div className="gt-cases">
      <figure>
        <ChargeReference position={0} label="点电荷在球心，球面上场强处处相等" />
        <figcaption>点电荷在球心</figcaption>
        <Reveal when={build >= 2}><Line text="法向分量处处相等" accent /></Reveal>
      </figure>
      <figure>
        <MotionPlot page={15} build={build} label="右图中正点电荷的偏心距可调">
          {v => <>
            <figcaption>
              d/R = {(v / 100).toFixed(2)}
              {build >= 2 && <span className="gt-strength">E<sub>近</sub>/E<sub>远</sub> = {(((100 + v) / (100 - v)) ** 2).toFixed(2)}</span>}
            </figcaption>
            <Reveal when={build >= 2}><Line text={v ? '法向分量随位置变化' : '法向分量处处相等'} accent /></Reveal>
          </>}
        </MotionPlot>
      </figure>
    </div>
    <Reveal when={build >= 3}>
      <div className="gt-law-line">
        <Formula tex="\overline{E_n}=\frac{1}{S}\oint_S \vec E\cdot\mathrm d\vec S=\frac{\Phi_E}{S}" answer />
        <Line text="当 $E_n$ 在整个面上相同时，才能把它提出积分号。" />
      </div>
    </Reveal>
  </div>
}

function Exit({ build }: { build: number }) {
  return <div className="gt-spread">
    <div className="gt-work">
      <div>
        <Line text="正点电荷 $+q$ 起初在球外，距球心 $2R$。" />
        <Line text="取半径为 $R$ 的球面，外法线为正方向。" />
        <Line text="判断 $P$ 点的通量元和整个球面净通量的符号。" />
      </div>
      <Reveal when={build >= 2}>
        <h2>电荷在球外</h2>
        <Formula tex="\mathrm d\Phi_E(P)<0,\qquad\oint_S \vec E\cdot\mathrm d\vec S=0" answer small />
      </Reveal>
      <Reveal when={build >= 3}>
        <h2>电荷移至球内</h2>
        <Formula small tex="\mathrm d\Phi_E(P)>0,\qquad\Phi_E=\frac{q}{\varepsilon_0}" answer />
        <Line text="在球内移动电荷，净通量保持不变。" />
      </Reveal>
    </div>
    <figure className="gt-drawing">
      <MotionPlot page={17} build={build} label="沿 OP 移动正点电荷，比较局部场强与净通量">
        {v => <figcaption>{v === 100 ? '点电荷位于 P，场强无定义' :
          v > 100 ? '电荷在球外' : v > 0 ? '电荷在球内' : '电荷在球心'}</figcaption>}
      </MotionPlot>
    </figure>
  </div>
}

const content = [
  Opening, FieldLines, Flux, ClosedBox, SolidAngle, GaussLaw, PointCharge, GeneralSurface, ZeroFlux,
  ({ build }: Frame) => <SphericalCharge build={build} solid={false} />,
  ({ build }: Frame) => <SphericalCharge build={build} solid />,
  ({ build }: Frame) => <CylindricalCharge build={build} solid={false} />,
  Plane, Plates, Symmetry,
  ({ build }: Frame) => <CylindricalCharge build={build} solid />,
  Exit,
]

export function Sheet(frame: Frame) {
  const { page, build, tall } = frame
  const topic = topics[page - 1]
  const Body = content[page - 1]
  return <article className="gt-slide" data-page={page} data-build={build} data-tall={tall}
    aria-label={topic.title} inert={frame.blocked}>
    {page > 1 && <header className="gt-heading">
      <h1>{topic.title}</h1>
      <span>5-3&emsp;高斯定理&emsp; <b>{String(frame.folio).padStart(2, '0')}</b></span>
    </header>}
    <div className="gt-content">
      <PlotMode enabled={frame.animate && !frame.blocked} target={frame.plotTarget} selection={frame.selection}><Body {...frame} /></PlotMode>
    </div>
  </article>
}
