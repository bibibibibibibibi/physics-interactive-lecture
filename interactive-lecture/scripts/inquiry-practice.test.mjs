// Exercise the applications independently of the on-screen calculators.
// Each solution is compared with the text the student can actually select.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { practice } from './inquiry-test-kit.mjs'

const {abs, exp, log, round, sqrt, PI, cos, sin} = Math
const checked = new Set()
function answer(name, label) {
  const id=name.startsWith('sp') ? name : 'td-c0'+name[0]+'-s0'+name[1]
  const item=practice[id]
  assert.ok(!checked.has(id))
  checked.add(id)
  assert.equal(item.options[item.answer],label,id+' '+item.question)
}
const close=(a,b,tol=1e-8)=>assert.ok(abs(a-b)<tol, a+' vs '+b)
const fixed=(x,places=0)=>Number(x.toFixed(places))
function integrate(f,a,b,n=10000){
  const h=(b-a)/n
  let total=0
  for(let i=0;i<n;i++)total+=h*f(a+(i+.5)*h)
  return total
}
function paths(n,p){
  // Propagate all counts without using binomial coefficients.
  let weights=[1]
  for(let i=0;i<n;i++){
    const next=Array(i+2).fill(0)
    for(const [k,w] of weights.entries()){
      next[k]+=w*(1-p)
      next[k+1]+=w*p
    }
    weights=next
  }
  return weights
}

test('第 1 章，稳态能量、定标、状态方程、游走、碰壁与分子力',()=>{
  const left=5*1.6, change=0
  answer('11','流出 '+(left-change)+' J，内能不变')
  const display=t=>t+.1*t*(1-t/100)
  close(display(90),90.9)
  close(display(10),10.9)
  answer('12',fixed(display(90)-display(10),1)+' °C')
  const nR=100*3/300, lockedV=nR*330/100
  answer('13',round(nR*360/lockedV)+' kPa')
  const rms=steps=>sqrt(paths(steps,.5).reduce((s,p,k)=>s+p*((2*k-steps)*.25)**2,0))
  const n=[8,32,64].find(k=>abs(rms(k)-2)<1e-9)
  answer('14',n+' 步')
  const pressure=(v,a)=>{const speed=v*cos(a*PI/180);return 2*speed*speed}
  close(pressure(1000,60)/pressure(500,0),1)
  answer('15','保持原值')
  const force=r0=>{
    const U=r=>(r0/r)**12-2*(r0/r)**6
    const a=1.2*r0
    return (U(a-1e-6)-U(a+1e-6))/2e-6
  }
  assert.ok(force(1)<0)
  close(force(2)/force(1),.5)
  answer('16','1/2 倍')
})

test('第 2 章，独立粒子的计数分布、条件概率、速度空间与混合物',()=>{
  const variance=paths(64,.5).reduce((s,p,k)=>s+p*(k-(64-k))**2,0)
  answer('21',round(sqrt(variance))+'')
  const q=paths(4,.75)
  close(q[3]/q[4],4/3)
  answer('22','4∶3')
  const speed=u=>4/sqrt(PI)*u*u*exp(-u*u)
  const narrow=integrate(speed,.5,1), wide=integrate(speed,.5,2)
  close(narrow,.3465,.00005);close(wide,.8729,.00005)
  answer('23',fixed(narrow/wide*100,1)+'%')
  const shell=(r,d)=>integrate(speed,r-d/2,r+d/2,80)
  answer('24','约 '+fixed(shell(1,.0005)/shell(.5,.001),3)+' 倍')
  const flux=v=>integrate(a=>.5*v*cos(a)*sin(a),0,PI/2)
  close(flux(2)/(flux(1)+flux(2)),2/3)
  answer('25','2/3')
  let a=0,b=8
  for(let i=0;i<50;i++){
    const z=(a+b)/2
    if(2*exp(-z/4)>exp(-z/8))a=z
    else b=z
  }
  answer('26','约 '+fixed(a,2)+' km')
  const heat=Array.from({length:5},(_,n)=>1+(3+2+2*n)/2)
  answer('27',heat.indexOf(6.5)+' 个')
})

test('第 3 章，流量与雷诺数、二阶矩、界面、碰撞与衰减',()=>{
  const re=(r,dp)=>2*r*integrate(x=>dp*(r*r-x*x)*2*x,0,r,1000)/(r*r)
  const pressure=[75,150,300].find(p=>abs(re(1,1200)-re(2,p))<1e-6)
  answer('31',pressure+' Pa')
  const msd=40.5,drift=6
  answer('32',((msd-drift*drift)/6)+' μm²/s')
  const at=[50,60,65].find(t=>(80-t)/(2*.2)===(t-20)/.4)
  answer('33',((at-20)/.4)+' W，界面 '+at+' °C')
  const density=(n,d)=>.5*n*(n*PI*d*d*500)
  close(density(.5,2),density(1,1))
  answer('34','不变')
  const median=2*log(2)
  close(integrate(x=>.5*exp(-x/2),0,median),.5)
  answer('35','约 '+median.toFixed(2)+' mm')
  const diffusionTime=(p,l)=>l*l/(1/p)
  close(diffusionTime(.5,.5)/diffusionTime(1,1),1/8)
  answer('36','1/8')
  const travel=7/cos(PI/3)
  answer('37',fixed(100*exp(-travel/7),1)+'%')
})


test('第 4 章，按外界功为正复算各段积分、循环收支与热泵供热',()=>{
  const load=(v,sign)=>200/v+sign*6
  answer('41',round(integrate(v=>load(v,1),1,2)+integrate(v=>load(v,-1),2,1))+' J')
  function heat(p,start,end,degrees) {
    const delta=degrees/2*(p(end)*end-p(start)*start)
    const W=-integrate(p,start,end)
    return delta-W
  }
  const split=[1.4,1.5,1.6].filter(v=>{
    const q1=heat(()=>100,1,v,3)
    const q2=1.5*v*(200-100)
    const q3=heat(()=>200,v,2,3)
    return abs(q1+q2+q3-590)<1e-7
  })
  assert.deepEqual(split,[1.6])
  answer('42',split[0]+' L')
  const electricalInput=650-50, Q=580-electricalInput
  for(const expansionWork of [50,100,200]){
    const gasEnergy=580-expansionWork
    close(gasEnergy,Q+electricalInput-expansionWork)
  }
  assert.ok(Q<0)
  answer('43','放热 '+(-Q)+' J')
  const gas=(dT)=>20*dT+80, wall=(dT)=>20*dT
  const dT=[-4,-2,0,2].find(delta=>gas(delta)+wall(delta)===0)
  close(dT,-2)
  answer('44','增加 '+gas(dT)+' J')
  // pV = 200 J at v = 1. Expansion to v = 16/9 yields
  // pV = 150 J. Numerically integrate this specific n = 1.5 path.
  const p=v=>200/v**1.5
  close(integrate(p,1,16/9),100,1e-5)
  answer('45',fixed(heat(p,1,16/9,3),6)+' J')
  const line=v=>200-50*v
  close(heat(line,2,2.5,3),25)
  answer('46',fixed(heat(line,2,2.5,5),6)+' J')
  const output=p=>integrate(()=>p,1,2)+integrate(()=>100,2,1)
  const pressure=[140,240,170].find(p=>abs(output(p)-(810-670))<1e-7)
  answer('47',pressure+' kPa')
  // Include all electrical inputs, then deduct heat released outside.
  const electrical=40+10, delivered=150+electrical-10
  close(delivered,190)
  answer('48',String(delivered/electrical))
})

test('第 5 章，第二定律、传热和相容配置',()=>{
  const engine=[150,-150,0],cooler=[-120,360,-240]
  const [W,hot,cold]=engine.map((x,i)=>x+cooler[i])
  close(W+hot+cold,0)
  assert.ok(hot/600+cold/300<0)
  answer('51','净输出 '+W+' J，热源得到 '+hot+' J')
  const reversible=(T,Q)=>Q/T
  const rejected=reversible(500,800)*300
  close(reversible(300,rejected)-800/500,0)
  answer('52',rejected+' J')
  const pathHeat=integrate(()=>300,0,.5)+integrate(()=>0,300,500)+integrate(()=>500,.5,2)
  close(pathHeat,900)
  answer('53',round(pathHeat)+' J')
  const T=(2*400+300)/3
  close(2*(T-400)+T-300,0)
  assert.ok(2*log(T/400)+log(T/300)>0)
  answer('54','约 '+fixed(T,1)+' K，总熵增加')
  const reservoir=(-1200+300)/300
  answer('55',String(reservoir).replace('-','−')+' J/K')
  const counts=new Array(9).fill(0)
  for(let pattern=0;pattern<256;pattern++)counts[pattern.toString(2).replaceAll('0','').length]++
  assert.deepEqual([counts[3],counts[4]],[56,70])
  close(counts[4]/counts[3],5/4)
  answer('56','5/4 倍')
})

test('第 6 章，指数弛豫、曲面压差、成核势垒与相平衡',()=>{
  const tau=-4/log(.5)
  close(exp(-12/tau),1/8)
  answer('61','1/8')
  const pressure=(r,interfaces)=>interfaces*.03*2*PI*r/(PI*r*r)
  assert.match(practice['td-c06-s02'].setup,/液滴.*肥皂泡.*3∶2/)
  // Check all choices by balancing tension around a hemispherical cut.
  for(const drop of [.00025,.001,.005]){
    const ratios=[1.5,4/3,3].filter(k=>abs(pressure(drop,1)/pressure(k*drop,2)-3/2)<1e-10)
    assert.deepEqual(ratios,[3])
  }
  answer('62','3 倍')
  const sigma=.036, b=12000
  const G=r=>4*PI*r*r*(sigma-b*r/3)
  const zero=3*sigma/b
  close(G(zero),0,1e-20)
  assert.ok(G(.999*zero)>0&&G(1.001*zero)<0)
  close(G(1.01*zero)/(4*PI*sigma*zero**2),1.01**2-1.01**3)
  answer('63','降低')
  // For three moles, 1 mol of vapour and 2 mol liquid give V = 3.6.
  const v=x=>x*2.4+(1-x)*.6
  close(v(1/3),1.2)
  close((1/3)*2.4/v(1/3),2/3)
  assert.ok([1/2,2/3].every(x=>abs(v(x)-1.2)>.01))
  answer('64','1/3')
  const slope=(6000/300)/1e-6
  answer('65','升高约 '+1e6/slope+' K')
})

test('专题，角冲量、磁通、稳态响应、驻波、衍射、共存与反冲',()=>{
  const impulse=integrate(()=>-4,0,.5)
  answer('sp1',round((2*3+impulse)/1)+' rad/s')
  // A ramp lasting 0.2 s going up, a 0.1 s ramp going down.
  const rates=[.04/.2,-.04/.1], dt=[.2,.1]
  close(rates.reduce((v,a,i)=>v-a*dt[i],0),0)
  assert.ok(rates.reduce((v,a,i)=>v+a*a*dt[i],0)>0)
  answer('sp2','平均电动势为零，焦耳热为正')
  const response=(beta,w,w0)=>1/Math.hypot(w0*w0-w*w,2*beta*w)
  for(const w0 of [1,10,25])for(const beta of [.03,.5,2,10]){
    const low=response(beta,w0/2,w0),high=response(beta,2*w0,w0)
    close(high/low,1/4)
    close(2*w0*high,w0/2*low)
  }
  assert.match(practice.sp3.setup,/ω₀\/2 调到 2ω₀/)
  answer('sp3','1/4 倍')
  const speed=x=>cos(2*PI*x-.45)-cos(2*PI*x+.45)
  assert.ok(speed(1/8)>0)
  close(speed(1/8),-speed(-1/8))
  answer('sp4','大小相同，方向向下')
  const center=(f,theta)=>f*Math.tan(theta)
  const radius=(f,d)=>1.21967*f*500e-9/d
  close(center(2,.0001)/center(1,.0001),2)
  close(radius(2,.012),radius(1,.006))
  answer('sp5','中心间距加倍，暗环半径不变')
  // Integrate the phase over one slit, in units of the wavelength.
  const amplitude=a=>integrate(y=>cos(2*PI*y*3/6),-a/2,a/2)
  close(amplitude(2),0)
  assert.ok(abs(amplitude(1))>.1&&abs(amplitude(3))>.1)
  answer('sp6','2λ')
  const gas=volume=>(volume-1.5)/(9-1)
  assert.ok(gas(4)>0&&gas(8)<1.5)
  close((gas(8)-gas(4))/1.5,1/3)
  answer('sp7',(gas(8)-gas(4)).toFixed(2)+' mol')
  // Photon momenta h/λ and h/λ′, electron on its relativistic mass shell.
  // In units h = c = 1 and lengths in pm choose any incident wavelength.
  const m=1/2.426,k=1/50,k1=1/(50+1.213)
  const angle=[60,90,120].find(degrees=>{
    const th=degrees*PI/180
    const recoil=Math.hypot(k-k1*cos(th),k1*sin(th))
    return abs(k+m-k1-Math.hypot(m,recoil))<1e-12
  })
  answer('sp8',angle+'°')
})

test('全部课节都独立计算并比对选中的答案文本',()=>{
  assert.equal(checked.size,47)
  assert.deepEqual([...checked].sort(),Object.keys(practice).sort())
})

