// node --test scripts/inquiry-plot.test.mjs
// The end-of-lesson plot is a different experiment from the new inquiry
// activity. Check it from the physical inputs, not the exported JS samples.
import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { api } from './inquiry-data.mjs'
import { lessons,prepare,get,previewRoot } from './inquiry-test-kit.mjs'

const R=6.02214076e23*1.380649e-23
const { PI,exp,sqrt,sin,cos,pow }=Math
function integral(f,a,b,n=256){
  let s=f(a)+f(b)
  for(let j=1;j<n;j++)s+=(j%2?4:2)*f(a+j*(b-a)/n)
  return s*(b-a)/(3*n)
}
function close(a,b,where,tol=1e-8) {
  const scale=Math.max(1,Math.abs(b))
  assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=tol*scale,where+'   '+a+' vs '+b)
}
function speed(v,T){
  const variance=R*T/.028
  const f=exp(-v*v/(2*variance))/pow(2*PI*variance,1.5)
  return 1000*4*PI*v*v*f
}
function free(d,b){
  const radiusSum=(d+b)*1e-9/2
  const sigma=PI*radiusSum**2
  return 1e9/(2.5e25*sqrt(2)*sigma)
}
function coexistence(P){
  // Roots of the cubic after multiplying through by V²(3V−1).
  // Use the trigonometric roots, then integrate p(V)−P numerically.
  const a=-(P+7.2)/(3*P),b=3/P,c=-1/P
  const p=b-a*a/3,q=c-a*b/3+2*a**3/27
  const phase=Math.acos(1.5*q/p*sqrt(-3/p))/3
  const roots=[0,1,2].map(k=>2*sqrt(-p/3)*cos(phase-2*PI*k/3)-a/3).sort((a,b)=>a-b)
  const diff=u=>8*.9/(3*u-1)-3/(u*u)-P
  for(const u of roots)close(diff(u),0,'三处等压交点 '+P,1e-12)
  const [l,m,g]=roots
  return {l,g,area:integral(diff,l,m,768)+integral(diff,m,g,768)}
}
const W=300*R*integral(v=>1/v,1,2)
// Thermal units in the course include kg/mol, litres, kilopascals and
// nanometres. Convert to SI before comparing the instrument's display.
const physical={
  '1-1':x=>[(1-x)*60+x*20,40],
  '1-2':x=>[x,100*(x/100)**2],
  '1-3':x=>[100*((R*x/1e5)/(R*300/1e5)-1),0],
  '1-4':t=>[sqrt(2*2*t),0],
  '1-5':a=>[sin(PI*(90-a)/180)],
  '1-6':x=>[(x**-6-1)**2-1],
  '2-1':n=>[100*sqrt(n*.5*(1-.5))/(n*.5)],
  '2-2':x=>[100*integral(t=>2*t,0,x,4),100*x],
  '2-3':v=>[speed(v,300),speed(v,600)],
  '2-4':u=>{
    const f=exp(-u*u)/pow(PI,1.5)
    return [PI*f,4*PI*u*u*f]
  },
  '2-5':u=>{
    const p=4*PI*u*u*exp(-u*u)/pow(PI,1.5)
    return [p,u*p/(2/sqrt(PI))]
  },
  '2-6':z=>[.028,.032].map(m=>exp(-1000*z/(R*300/(m*9.81)))),
  '2-7':t=>[3,5].map(f=>f*R*t/2),
  '3-1':l=>[1e-3,2e-3].map(eta=>eta*.2/(l*1e-3)),
  '3-2':t=>[2*t+(2*t)**2,2*t],
  '3-3':x=>{
    const flux=60/(.02/1+.02/.5)
    const y=.01*x
    return [80-flux*(Math.min(.02,y)+Math.max(0,y-.02)/.5),80-60*y/.04]
  },
  '3-4':d=>[free(d,d),free(d,.35)],
  '3-5':x=>[2,4].map(length=>100*pow(exp(-1/length),x)),
  '3-6':p=>{const path=1/p;return [path,p*path]},
  '3-7':p=>[7e-6,70e-6].map(L=>70e-9*100/p/L),
  '4-1':V=>[-1,1].map(sign=>(200/(V/1000)+sign*5000)/1000),
  '4-2':V=>[2e5,1e5].map(P=>P*(.001*V-.001)),
  '4-3':w=>[580-w,w],
  '4-4':T=>[5/2,3/2].map(c=>2*c*8.31*T),
  '4-5':v=>[1,5/3].map(gamma=>150e3*pow(.001/(v*.001),gamma)/1000),
  '4-7':T=>[300,350].map(C=>100*(T-C)/T),
  '4-8':T=>{const w=300-T;return [T/w,1+T/w]},
  '5-1':heat=>{const net=600-heat;return [net,net-200]},
  '5-2':T=>[900-300*900/T,500],
  '5-3':s=>{const w=(600-300)*s;return [w+300*s,300*s]},
  '5-4':v=>[R*integral(x=>1/x,1,v,512),0],
  '5-5':f=>[W-f*W,f*W],
  '5-6':k=>{
    const count=Array.from({length:16},(_,j)=>j.toString(2).replaceAll('0','').length).filter(n=>n===k)
    return [100*count.length/16,100/16]
  },
  '6-1':t=>[.1,2].map(tau=>100*pow(exp(-1/tau),t)),
  '6-2':theta=>[.0005,.001].map(r=>{
    const vertical=2*PI*r*.073*sin(PI*(90-theta)/180)
    const weightPerMetre=1000*9.8*PI*r*r
    return 1000*vertical/weightPerMetre
  }),
  '6-3':T=>[2.064*exp(integral(t=>44000/(8.314*t*t),291.15,273.15+T,32)),2.064],
  '6-4':p=>[coexistence(p).area,0],
  '6-5':P=>[-1.6e-6,1.6e-6].map(dv=>P*1e6*dv/(6000/273)),
}
const idOf=k=>'td-c0'+k[0]+'-s0'+k[2]
let samples=0,values=0
test('38 套课末曲线逐个刻度复算，核对横轴、图例、标度、有限值和控制范围',()=>{
  assert.deepEqual(Object.keys(physical).map(idOf).sort(),Object.keys(lessons).filter(id=>api.plotTask(id)).sort())
  assert.equal(Object.keys(physical).length,38)
  for(const [unit,fn] of Object.entries(physical)){
    const id=idOf(unit),d=api.plotTask(id)
    const page=prepare(id,get(id)).pages.at(-1)
    assert.equal(page.prompt,d.question)
    assert.equal(page.plot.instruction,d.instruction)
    assert.equal(page.plot.model,d.model)
    assert.ok(page.media[0].src.endsWith('?thermal-plot='+id))
    assert.ok(d.question.endsWith('？')&&d.instruction&&d.explain&&!d.explain.includes('undefined'))
    assert.ok(d.x&&d.y&&d.min<=d.start&&d.start<=d.max&&d.step>0)
    assert.equal(!!d.compare,!!d.legend)
    const n=Math.round((d.max-d.min)/d.step)
    close(d.min+n*d.step,d.max,id+' 控件末值')
    for(let i=0;i<=n;i++){
      const x=+(d.min+d.step*i).toPrecision(12),ys=fn(x)
      const measured=d.compare?[d.fn(x),d.compare(x)]:[d.fn(x)]
      assert.equal(measured.length,ys.length)
      measured.forEach((v,k)=>{
        close(v,ys[k],unit+' '+d.x+'='+x+' '+(d.legend?.[k]||d.y))
        assert.ok(v===0 || d.measurement(v)!=='0')
      })
      samples++
      values+=measured.length
    }
  }
  console.log({samples,values})
})
test('零点、近零量、极小存活率和等面积读数分开显示',()=>{
  for(const unit of ['1-5','6-2']){
    const d=api.plotTask(idOf(unit))
    assert.equal(d.fn(90),0)
    if(d.compare)assert.equal(d.compare(90),0)
  }
  const survival=api.plotTask('td-c06-s01')
  assert.equal(survival.measurement(survival.fn(5)),'1.929×10⁻²⁰')
  const d=api.plotTask('td-c06-s04')
  assert.ok(d.fn(.646)>0&&d.fn(.647)<0)
  assert.ok(d.measurement(d.fn(.647)).startsWith('−2.877×10⁻⁶'))
  const dew=api.plotTask('td-c06-s03')
  assert.ok(![dew.model,dew.question,dew.instruction].join('').includes('18 ℃'))
  assert.ok(dew.fn(16)<dew.compare(16)&&dew.fn(20)>dew.compare(20))
  close(dew.fn(18),dew.compare(18),'露点')
})
test('等面积只给出两相端点，气相摩尔分数还随平均摩尔体积改变',()=>{
  let low=.60,high=.70
  for(let n=0;n<45;n++){
    const mid=(low+high)/2
    if(coexistence(mid).area>0)low=mid
    else high=mid
  }
  const {l,g}=coexistence((low+high)/2)
  // Solve the two balances n_l+n_g=1, n_l v_l+n_g v_g=mean.
  const vapour=mean=>1-(g-mean)/(g-l)
  close(vapour(l),0,'液端')
  close(vapour(g),1,'气端')
  close(vapour((l+g)/2),.5,'半液半气')
  const {explain}=api.plotTask('td-c06-s04')
  for(const value of [low,l,g,vapour(1)])assert.ok(explain.includes(value.toFixed(3)),String(value))
  assert.ok(explain.includes('平均摩尔体积')&&explain.includes('气相摩尔分数'))
})
test('课本与课末实验使用相同的条件和解释',{skip:process.env.INQUIRY_VERIFY_PREVIEW!=='1'},()=>{
  const content=JSON.parse(readFileSync(resolve(previewRoot,'thermodynamics/course.json')))
  for(const l of content.lessons) {
    const d=api.plotTask(l.id)
    if(!d)continue
    for(const field of ['model','question','instruction','explain'])assert.equal(l.explore[field],d[field],l.id+'/'+field)
  }
})
