import { useId } from 'react'
import { blue } from '../teaching/figures/kit'

// Interpolate the density at close radial stops. Stacked thin rings alias on
// small projectors, and a unique paint server lets both views coexist.
export function VelocityCloud(){
  const id=useId()
  return <>
    <defs><radialGradient id={id}>
      {Array.from({length:51},(_,i)=><stop key={i} offset={i/50}
        stopColor={blue} stopOpacity={Math.exp(-((i/20)**2))}/>)}
    </radialGradient></defs>
    <circle cx={253} cy={255} r={187.5} fill={'url(#'+id+')'}/>
  </>
}

// The standing-wave experiment just compared points at 0.25 and 0.75 m.
// Give the transfer question its own ruler without either old phase label.
export function PhaseRuler(){
  return <svg className="iq-phase" viewBox="0 0 680 490" role="img" aria-label="波长为 2 米。新测量点分别在 0.2 米和 0.4 米。">
    <text x="48" y="68" fontSize="32" fontWeight="600">把探头移到两个新位置</text>
    <text x="48" y="130" fontSize="28">λ = 2 m{'　　'}原点为波腹</text>
    <path d="M58 282H636l-13 -8m13 8-13 8" stroke="#254462" fill="none" strokeWidth="3"/>
    {Array.from({length:11},(_,i)=><g key={i} transform={`translate(${60+54*i} 282)`}>
      <path d={i%2?'M0 0v10':'M0 0v18'} stroke="#254462" strokeWidth="2.6"/>
      {!(i%2)&&<text y="55" textAnchor="middle" fontSize="24">{i===0?'0':(i/10).toFixed(1)}</text>}
    </g>)}
    <text x="576" y="381" fontSize="26">x / m</text>
    {[168,276].map((x,i)=><g key={i} transform={`translate(${x} 282)`} fill={i?'#067b74':'#6048ad'}>
      <path d="M0 0v-53" stroke="currentColor" strokeWidth="2" strokeDasharray="6 4"/>
      <circle r="11"/><text y="-70" fontSize="32" textAnchor="middle">{i?'x₂':'x₁'}</text>
    </g>)}
    <text x="48" y="442" fontSize="29">先找最近的波节，再比较两个空间因子。</text>
  </svg>
}
