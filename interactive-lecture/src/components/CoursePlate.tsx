import { memo, useId } from 'react'

const series = (count: number) => Array.from({length: count}, (_, i) => i)
const spectrum = ['#ff5278','#ff915e','#ffe565','#5adfa4','#2dcfde','#4d7bff','#9260ff']
const degrees = Math.PI / 180
const orbits = [
  { angle: -22, rx: 134, ry: 31, phase: 32, radius: 12 },
  { angle: 32, rx: 109, ry: 42, phase: 212, radius: 7 },
]

// Follow the field of two opposite point charges. Reflect each curve rather
// than drawing independent splines that can cross between the charges.
function dipoleLine(angle: number) {
  let x = -70 + 16*Math.cos(angle), y = 16*Math.sin(angle)
  const points: string[] = []
  for (let i=0; i<190 && y<160 && x>-210; i++) {
    points.push(x.toFixed(2)+','+y.toFixed(2))
    const near = Math.hypot(x+70,y)**-3
    const far = Math.hypot(x-70,y)**-3
    const ex = (x+70)*near-(x-70)*far, ey = y*(near-far)
    const step = 1.6/Math.hypot(ex,ey)
    x += ex*step
    y += ey*step
    if (x >= 0) {
      points.push('0,'+y.toFixed(2))
      break
    }
  }
  return points.join(' ')
}

const dipole = series(14).map(i => dipoleLine((6+i*12)*degrees))
const gas = series(36).map(i => {
  const a = (i*.618034)%1, b = (i*.414214)%1, c = (i*.732051)%1
  return { x:-90+a*120+b*60, y:-39-a*36+b*31+c*88, r:3+b*3 }
})

// Scalable illustrations for both the small course covers and chapter headers.
const CoursePlate = memo(function CoursePlate({ subject }: { subject: string }) {
  const id = useId()
  const teal = 'url(#' + id + 'teal)'
  const blue = 'url(#' + id + 'blue)'
  const glass = 'url(#' + id + 'glass)'
  function drawing() {
    switch (subject) {
      case '分析力学':
        return <g transform="translate(157 13)">
          <path d="M-107.25 90 A140 140 0 0 0 107.25 90 L0 0Z" fill={'url(#'+id+'sweep)'}/>
          <path d="M-107.25 90 A140 140 0 0 0 107.25 90" stroke="currentColor" strokeWidth="1.6" opacity=".5"/>
          <path d="M0 0 V162" stroke="currentColor" strokeDasharray="4 5" opacity=".6"/>
          {[50,30,10,-10,-30,-50].map((angle,i) => {
            const x = -140*Math.sin(angle*degrees), y = 140*Math.cos(angle*degrees)
            return <g key={angle} opacity={[.1,.16,.23,.34,.53,1][i]}>
              <line x2={x} y2={y} stroke="currentColor" strokeWidth={i===5 ? 3.5:2} opacity={i===5 ? 1:.46}/>
              <circle cx={x} cy={y} r="22" fill={teal}/>
            </g>
          })}
          <circle r="9" fill={teal}/>
          <path d="M0 46 A46 46 0 0 0 35.24 29.57" stroke="currentColor" strokeWidth="1.5"/>
          <text x="9" y="36" fill="currentColor" fontFamily="sans-serif" fontSize="16" fontStyle="italic">θ</text>
        </g>
      case '光学':
        return <g>
          <path d="M80 153 L155 23 L186 10 L261 140 L230 153Z" fill={glass} stroke="currentColor" strokeWidth="1.2"/>
          <path d="M80 153 L111 140 H261 L230 153Z" fill="currentColor" opacity=".29"/>
          <path d="M111 140 L186 10 L155 23 L80 153Z" fill="white" opacity=".24"/>
          <path d="M155 23 L230 153 L261 140 L186 10Z" fill="currentColor" opacity=".32"/>
          <path d="M80 153 L155 23 L230 153Z M155 23 L186 10 M230 153 L261 140" stroke="white" strokeWidth="2" opacity=".82"/>
          <path d="M54 114 L114 94" stroke="currentColor" strokeWidth="8" opacity=".24"/>
          <path d="M54 114 L114 94" stroke="white" strokeWidth="4"/>
          <path d="M114 92 L194 90 L199 99 L114 96Z" fill="white" opacity=".95"/>
          {spectrum.map((color,i) => <path key={color} d={'M114 94 L'+(194+i*.75)+' '+(90+i*1.3)+' L320 '+(119+i*8.3)+' v8.6 L'+(194.75+i*.75)+' '+(91.3+i*1.3)+'Z'} fill={color} opacity=".94"/>)}
          <circle cx="114" cy="94" r="3.5" fill="white"/>
        </g>
      case '电磁学':
        return <g transform="translate(160 97) rotate(-13)" stroke="currentColor">
          {['1 1','1 -1','-1 1','-1 -1'].map(scale => <g key={scale} transform={'scale('+scale+')'}>
            {dipole.map((line,i) => <polyline key={i} points={line} opacity={.96-i*.042}/>)}
          </g>)}
          <path d="M-70 0 H70" opacity=".75"/>
          <circle cx="-70" r="18" fill="#e34c79"/><circle cx="70" r="18" fill={blue}/>
          <path d="M-78 0 h16 M-70 -8 v16 M62 0 h16" stroke="#fff" strokeWidth="2.5"/>
        </g>
      case '振动与波':
        return <g transform="translate(0 91) rotate(-7 160 0)">
          {series(39).map(j => <polyline key={j} points={series(161).map(i => {
            const x = i*2
            const a = Math.sin(Math.PI*x/320)
            return x+','+(Math.sin(i*.071+j*.093)*63*a + (j-19)*.63)
          }).join(' ')} opacity={.35+.64*Math.sin(j*Math.PI/39)} stroke={j<20?'currentColor':'#8acbff'} strokeWidth=".8"/>)}
        </g>
      case '热力学':
      case '热学':
        return <g transform="translate(160 94)">
          <path d="M-106 -45 l138 -40 74 33 v100 l-138 38 -74 -34Z M-106 -45 l74 33 138 -40 M-32 -12 V86" fill={glass} stroke="currentColor"/>
          {gas.map(({ x,y,r },i) => <circle key={i} cx={x} cy={y} r={r} fill={i%3 ? (subject === '热力学' ? 'url(#'+id+'warm)' : teal) : blue}/>)}
        </g>
      case '相对论':
        return <g transform="translate(160 68) rotate(-9)">
          {series(44).map(i => {
            const r = 8+i*3.25
            return <ellipse key={i} rx={r} ry={r*.36} cy={96/(1+(r/46)**2)} stroke="currentColor" strokeWidth=".8" opacity={1-i*.018}/>
          })}
          <circle cy="-17" r="30" fill={blue}/>
        </g>
      case '量子与粒子物理':
        return <g transform="translate(160 90) rotate(22)">
          {[-1,1].map(s => <g key={s} transform={'scale(1 '+s+')'}>{series(800).map(i => {
            const phi = i*2.39996
            const r = Math.sqrt(i/800)
            return <circle key={i} cx={37*r*Math.cos(phi)} cy={44+42*r*Math.sin(phi)} r="1.55" fill={s>0?'#57e1e9':'currentColor'} opacity={.88-r*.76}/>
          })}</g>)}
        </g>
      case '数学基础（预备）':
        return <g transform="translate(148 113)" stroke="currentColor">
          <path d="M-115 47 L124 -51 M0 -98 V60 M-85 -31 L115 42" opacity=".55"/>
          <path d="M0 0 L93 -39 V-84 H0 Z" fill={glass} strokeDasharray="4 4"/>
          <path d="M0 0 L93 -84 L75 -79 M93 -84 L85 -66" strokeWidth="2.2" />
          <circle r="7" fill={teal}/>
        </g>
      default:
        return <g transform="translate(160 90)">
          {orbits.map(({angle,rx,ry}) => <path key={angle} transform={'rotate('+angle+')'}
            d={`M${-rx} 0 A${rx} ${ry} 0 0 1 ${rx} 0`} stroke="currentColor" strokeWidth="1.7" opacity=".48"/>)}
          <circle r="66" fill={blue}/>
          {orbits.map(({angle,rx,ry,phase,radius}) => <g key={angle} transform={'rotate('+angle+')'}>
            <path d={`M${-rx} 0 A${rx} ${ry} 0 0 0 ${rx} 0`} stroke={'url(#'+id+'orbit)'} strokeWidth="2"/>
            <circle cx={rx*Math.cos(phase*degrees)} cy={ry*Math.sin(phase*degrees)} r={radius} fill={blue}/>
          </g>)}
        </g>
    }
  }
  return <svg className="course-plate" data-subject={subject} viewBox="0 0 320 180" fill="none" aria-hidden="true">
    <defs>
      {subject === '热力学' && <radialGradient id={id+'warm'} fx=".23" fy=".19">
        <stop stopColor="#fff8d4"/><stop offset=".48" stopColor="#ff9933"/><stop offset="1" stopColor="#bf4012"/>
      </radialGradient>}
      <linearGradient id={id+'orbit'}>
        <stop stopColor="currentColor"/><stop offset=".32" stopColor="#bbf1ff"/>
        <stop offset=".6" stopColor="white"/><stop offset="1" stopColor="currentColor"/>
      </linearGradient>
      <linearGradient id={id+'sweep'}>
        <stop stopColor="#43e5d0" stopOpacity=".01"/><stop offset="1" stopColor="#23c7af" stopOpacity=".29"/>
      </linearGradient>
      <radialGradient id={id+'teal'} cx=".5" cy=".5" r=".5" fx=".23" fy=".19">
        <stop stopColor="#e2fffc"/><stop offset=".35" stopColor="#49e1d1"/>
        <stop offset=".72" stopColor="#00a49e"/><stop offset=".95" stopColor="#016382"/>
        <stop offset="1" stopColor="#5cdad1"/>
      </radialGradient>
      <radialGradient id={id+'blue'} cx=".5" cy=".5" r=".5" fx=".22" fy=".16">
        <stop stopColor="#f0feff"/><stop offset=".25" stopColor="#8edaff"/>
        <stop offset=".56" stopColor="#5789fe"/><stop offset=".78" stopColor="#4848ed"/>
        <stop offset=".94" stopColor="#302392"/><stop offset="1" stopColor="#9894ff"/>
      </radialGradient>
      <linearGradient id={id+'glass'} x2="1" y2=".48">
        <stop stopColor="#edfbff" stopOpacity=".86"/><stop offset=".5" stopColor="#9b8afb" stopOpacity=".44"/>
        <stop offset=".85" stopColor="#5d62cc" stopOpacity=".68"/><stop offset="1" stopColor="#b7efff"/>
      </linearGradient>
    </defs>
    {drawing()}
  </svg>
})

export default CoursePlate
