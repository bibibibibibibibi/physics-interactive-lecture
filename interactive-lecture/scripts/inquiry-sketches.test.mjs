// node --test scripts/inquiry-sketches.test.mjs
// Add INQUIRY_VERIFY_PREVIEW=1 to compare the course book with the live models.
// These checks complement inquiry-special.test and inquiry-thermal.test, which
// cover the separate experiment on each lesson's opening screen.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { api } from './inquiry-data.mjs'
import { lessons, prepare, get, previewData, previewRoot, frameAt, sketches, nextMark, setting, snap } from './inquiry-test-kit.mjs'

const site=process.env.INQUIRY_VERIFY_PREVIEW==='1'
const pages=Object.keys(lessons).flatMap(id=>prepare(id,site?previewData(id):get(id)).pages.slice(1))
const models=pages.filter(p=>sketches[p.key])
const {abs,cos,sin,sqrt,hypot,PI}=Math
const tau=2*PI
function near(x,y,tol=1e-10) {
  assert.ok(Number.isFinite(x)&&abs(x-y)<=tol*Math.max(1,abs(y)),x+' ≠ '+y+' (tol '+tol+')')
}
function integrate(f,a,b,n=8192) {
  let s=0
  const h=(b-a)/n
  for(let i=0;i<n;i++)s+=f(a+(i+.5)*h)
  return h*s
}
function difference(f,x,h=1e-5) {
  return (f(x+h)-f(x-h))/(2*h)
}
function grid(d){
  const [a,b,h]=d.range
  assert.ok(Number.isFinite(a)&&a<b&&h>0)
  const n=Math.round((b-a)/h)
  near(a+n*h,b)
  return Array.from({length:n+1},(_,i)=>snap(d,a+h*i))
}
const markup=(d,v,step)=>renderToStaticMarkup(d.draw(v,step))
const invalid=/NaN|undefined|Infinity|null|\uFFFD/
const plain=svg=>svg.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')

test('每页只用一套演示，目录、作业和告别页保留原用途',()=>{
  const groups=[api.chapter1,api.chapter2,api.chapter3,
    ...['rotation','induction','response','waves','aperture','grating','phase','compton']
      .map(id=>api[id+'Model'][id+'Sketches'])]
  const all=groups.flatMap(g=>Object.keys(g))
  assert.deepEqual(all.sort(),Object.keys(sketches).sort(),'存在重名或遗漏的模型')
  assert.deepEqual(models.map(p=>p.key).sort(),all)
  assert.equal(models.length,216)
  assert.equal(models.filter(p=>p.key.startsWith('td-')).length,151)
  assert.equal(models.filter(p=>sketches[p.key].drag).length,136)
  assert.deepEqual(pages.filter(p=>!p.media.length&&!sketches[p.key]).map(p=>p.key).sort(),
    [...Array.from({length:8},(_,i)=>'sp'+(i+1)+'/2'),
      'sp2/21','sp3/25','sp4/23','sp5/22','sp5/23','sp6/22','sp8/22'].sort())
  for(const p of models)assert.equal(p.media.length,0,p.key)
})

test('全部板书步骤和滑块刻度的读数、停顿、拖动及复位',()=>{
  let states=0,stages=0
  for(const p of models){
    const d=sketches[p.key],values=grid(d),[a,b,h]=d.range
    const check=x=>{
      assert.ok(Number.isFinite(x)&&x>=a&&x<=b,p.key+' '+x)
      near(x,snap(d,x))
    }
    for(const i of Object.keys(d.at??{}))assert.ok(p.steps.some(s=>s.id===+i),p.key+' '+i)
    for(const x of [d.start,...d.marks??[],...Object.values(d.at??{})])check(x)
    near(snap(d,a-h),a)
    near(snap(d,b+h),b)
    const stops=d.marks?.length?d.marks:[a,d.start,b]
    let v=stops[0]
    const visited=new Set()
    for(let i=0;i<stops.length;i++){visited.add(v);v=nextMark(d,v)}
    assert.deepEqual(visited,new Set(stops),p.key)
    for(const x of values){
      const to=nextMark(d,x)
      check(to)
      assert.ok(abs(x-to)>h/100,p.key+' 原地停顿')
      assert.doesNotMatch(setting(d,x),invalid,p.key)
    }
    for(const {id:s} of p.steps){
      stages++
      const base=d.at?.[s]??d.start
      const reference=markup(d,base,s)
      assert.doesNotMatch(reference,invalid,p.key)
      assert.match(reference,/<(path|rect|line|circle|ellipse|polygon|polyline)\b/,p.key)
      for(const x of values){
        states++
        const text=d.read(x,s)
        assert.ok(text?.trim(),p.key)
        assert.doesNotMatch(text,invalid,p.key)
      }
      if(d.drag)for(const [x,y] of [[0,0],[720,502],[360,251],[720,0],[0,502],[-10,123],[760,350]]){
        const raw=d.drag(x,y,base,s)
        assert.ok(Number.isFinite(raw),p.key+' 拖动 '+[x,y])
        check(snap(d,raw))
      }
      assert.equal(markup(d,base,s),reference,p.key+' 回看时变化')
    }
  }
  assert.equal(stages,1032)
  assert.equal(states,79284)
})

test('按实际出题时刻检查图内文字和读数，不预先报出判断',()=>{
  const guards={
    'sp2/19':/电动势为?零|电动势 0 V|没有感应/,
    'sp3/16':/有限峰值|稳态振幅为|瞬时达到/,
    'sp3/17':/退到零频率|没有峰|无峰|不再出现峰/,
    'sp3/23':/还需测量|荷载.*未知|信息不足/,
    'sp4/10':/25\s*Hz|25 赫兹/,
    'sp5/11':/半径为原来的|角半径不变|半径.*加倍/,
    'sp5/16':/增大口径|减小波长|不能改善/,
    'sp5/19':/直径.*加倍|口径.*加倍|D.*须.*2/,
    'sp6/10':/归一化因子复原|无法判断|不能比较/,
    'sp6/16':/夹角.*变大|角度.*增大|更远离法线/,
    'sp7/6':/吸引作用.*更显著|两种修正/,
    'sp7/14':/25%|气相占 0\.25 mol/,
    'sp7/21':/难以辨认|可辨认性.*降低|低于露点|高于露点|未饱和/,
    'sp8/16':/超[出过]阈值|低于阈值|无法分辨/,
    'sp8/17':/位移不变|转移能量减小|100 pm 时/,
  }
  let count=0
  for(const p of models)for(const q of p.source.interactions??[]){
    count++
    const s=p.steps[frameAt(p,q.t)].id,d=sketches[p.key]
    assert.ok(guards[p.key],p.key+' 需要核验的课堂问题')
    for(const x of grid(d)){
      const visible=[setting(d,x),d.read(x,s),plain(markup(d,x,s))].join(' ')
      assert.doesNotMatch(visible,guards[p.key],p.key+' '+q.q+' '+x+' '+visible)
    }
  }
  assert.equal(count,16)
})

test('课本的五个阶段与课堂使用同一绘图、条件和读数',{skip:!site},()=>{
  const data=JSON.parse(readFileSync(resolve(previewRoot,'thermodynamics/course.json')))
  let figures=0,sections=0
  for(const {id,pages:sectionsInBook,figures:assets,pictureNotes} of data.lessons){
    if(id==='td-c04-s06')continue // independent reading with its own balance sheet
    for(const i of sectionsInBook.keys()){
      const file=assets[i]
      const n=i+2,d=sketches[id+'/'+n]
      sections++
      assert.ok(file,id+' '+n)
      if(!d)continue
      assert.equal(file,'inquiry/p'+n+'-4-figure-model.svg')
      for(let s=0;s<=4;s++){
        const x=d.at?.[s]??d.start
        const svg=readFileSync(resolve(previewRoot,'weblec',id,file.replace('-4-figure-','-'+s+'-figure-')),'utf8')
        assert.equal(pictureNotes[n][s],d.input[0]+' '+setting(d,x)+'　'+d.read(x,s))
        assert.ok(svg.includes(markup(d,x,s)),id+' 第 '+n+' 页，第 '+s+' 步')
        assert.doesNotMatch(svg,/<script|foreignObject|\shref=|NaN|Infinity/)
        figures++
      }
    }
  }
  assert.equal(sections,972)
  assert.equal(figures,750)
})

// Check the values the class actually reads, including the precision and
// sign of each rounded quantity, not just the model's unrounded helper.
function numbers(key,x,step){
  const text=sketches[key].read(x,step).replaceAll('−','-')
  return [...text.matchAll(/[-+]?\d+(?:\.\d+)?/g)].map(i=>Number(i[0]))
}
test('热学 1　理想气体、两相体积与布朗运动均方位移',()=>{
  for(let n=1;n<=4;n++)near(numbers('td-c01-s03/4',n,4)[0],n*8.314,1e-4)
  for(let t=0;t<=100;t++){
    near(numbers('td-c01-s03/6',t,4)[0],(100-t+8*t)/100)
    // Exact distribution after t fair independent steps of ±2 micrometres.
    let p=2**(-t),msd=0
    for(let k=0;k<=t;k++){
      msd+=p*(2*(2*k-t))**2
      p*=(t-k)/(k+1)
    }
    near(numbers('td-c01-s04/11',t,2)[0],msd)
    near(numbers('td-c01-s04/11',t,4)[0],+sqrt(msd).toPrecision(3))
  }
  for(const m of grid(sketches['td-c01-s05/22']))
    near(numbers('td-c01-s05/22',m,2)[0],sqrt(1/m),.00051)
})

test('热学 2　速率分布、穿孔通量加权及谐振子的能量涨落',()=>{
  const {gauss,maxwell,fluxSpeed,meanEnergy,heatCapacity,thermalRatio}=api.gasModel
  near(integrate(gauss,-9,9),1)
  near(integrate(x=>x*x*gauss(x),-9,9),.5)
  near(integrate(maxwell,0,9),1)
  near(integrate(u=>u*u*maxwell(u),0,9),1.5)
  const mean=integrate(u=>u*maxwell(u),0,9)
  near(integrate(fluxSpeed,0,9),1)
  near(integrate(u=>u*u*fluxSpeed(u),0,9),2)
  for(let i=0;i<=100;i++){
    const u=i/20
    near(fluxSpeed(u),u*maxwell(u)/mean)
    near(maxwell(u),4*PI*u*u*gauss(u)*gauss(0)**2)
  }
  for(const t of [.08,.125,.25,.5,.75,1,2,4,8,12]){
    let Z=0,U=0,U2=0
    for(let j=0;j<700;j++){
      const x=j/t,b=Math.exp(-x)
      Z+=b;U+=x*b;U2+=x*x*b
    }
    near(thermalRatio(1/Z,.05,20),t)
    near(meanEnergy(t),U/Z)
    near(heatCapacity(t),U2/Z-(U/Z)**2)
  }
  near(thermalRatio(0,.1,10),10)
  near(thermalRatio(1,.1,10),.1)
})

test('热学 3　自由程、有限区间边界项与稳态热流方向',()=>{
  // Convert the 0.35 nm collision diameter to SI, then back to nm.
  const {freePath,speed}=api.pathsModel
  for(const n of grid(sketches['td-c03-s04/18'])){
    const length=1/(sqrt(2)*n*1e25*PI*(.35e-9)**2)
    near(freePath(n),length*1e9)
    near(numbers('td-c03-s04/18',n,3)[0],+(length*1e9).toPrecision(3))
  }
  const m=.028/6.02214076e23,k=1.380649e-23
  for(const T of grid(sketches['td-c03-s04/21'])){
    const f=v=>4*PI*v*v*(m/(2*PI*k*T))**1.5*Math.exp(-m*v*v/(2*k*T))
    near(speed(T),integrate(v=>v*f(v),0,6000),1e-9)
  }
  const phi=x=>Math.exp(-x*x/2)/sqrt(tau)
  for(const b of grid(sketches['td-c03-s02/19'])){
    const window=integrate(x=>2*phi(x),-b,b)
    const once=integrate(x=>2*x*x*phi(x),-b,b)
    const twice=integrate(x=>x*x*(x*x-1)*phi(x),-b,b)
    near(numbers('td-c03-s02/19',b,1)[0],twice-once,.0049)
    near(numbers('td-c03-s02/19',b,2)[0],once-window,.0049)
    near(numbers('td-c03-s02/19',b,3)[0],window,6e-7)
  }
  for(let i=0;i<4;i++){
    const gradient=i===2?40:-40
    near(numbers('td-c03-s03/3',i,1)[0],gradient)
    near(numbers('td-c03-s03/3',i,2)[0],-400*1e-4*gradient)
  }
  for(const d of grid(sketches['td-c03-s03/8'])){
    const [R,P]=numbers('td-c03-s03/8',d,4)
    near(R*P,80-20,.0049)
  }
  for(const t of grid(sketches['td-c03-s03/24'])){
    const P=.02*(10*(t-20)+.9*5.670374419e-8*((273.15+t)**4-293.15**4))
    near(numbers('td-c03-s03/24',t,3)[0],+P.toPrecision(3))
  }
})

test('热学 4-6　沿直线对每一段单独积分，并按外界做功为正结账',()=>{
  const d=sketches['td-c04-s06/18'],points=[1,2,2.5,3]
  let work=0,heat=0,energy=0
  for(const i of [0,1,2]){
    const a=points[i],b=points[i+1]
    const w=integrate(v=>50*v-200,a,b)
    const q=integrate(v=>500-200*v,a,b)
    const u=1.5*integrate(v=>200-100*v,a,b)
    near(u,q+w)
    const text=plain(markup(d,i,3)).replaceAll('−','-')
    for(const [name,x] of [['ΔU',u],['Q',q],['W',w]]){
      const shown=text.split(name+' = ')[1]?.split(' J')[0]
      near(Number(shown),x)
    }
    assert.equal(d.drag(99+166*(a+b)/2,200,i,3),i)
    assert.ok(!plain(markup(d,i,0)).includes('Q ='))
    assert.equal(d.read(i,3).includes('吸热'),q>0)
    work+=w;heat+=q;energy+=u
  }
  near(work,-200);near(heat,200);near(energy,0)
})

test('专题 1　由两力的矢量和与力矩复核方向盘和陀螺',()=>{
  const {wheelMoment,gimbalTransfer}=api.rotationModel
  for(const a of grid(sketches['sp1/8'])){
    const t=a*PI/180
    const forces=[[.2,10*cos(t),10*sin(t)],[-.2,-10*cos(t),-10*sin(t)]]
    const [arm,torque]=wheelMoment(a)
    near(forces[0][1]+forces[1][1],0)
    near(forces[0][2]+forces[1][2],0)
    near(torque,forces.reduce((m,[x,,fy])=>m+x*fy,0))
    near(arm,abs(torque)/20)
  }
  for(const a of grid(sketches['sp1/16'])){
    const t=a*PI/180
    near(gimbalTransfer(a),hypot(10*sin(t),10*cos(t)-10))
  }
})

test('专题 2　磁通链的割线、切线与接通直流后的稳态',()=>{
  const {fluxRates,dcTest}=api.inductionModel
  for(const T of grid(sketches['sp2/9']))for(const turns of [1,10]){
    const flux=t=>turns*.04*(t/T)**2
    const [mean,instant]=fluxRates(T,turns)
    near(mean,-(flux(T)-flux(0))/T)
    near(instant,-difference(flux,.75*T))
  }
  for(const t of grid(sketches['sp2/19'])){
    const [current,linkage,emf]=dcTest(t)
    near(linkage,.02*current)
    if(t===0||t>=.4){
      near(current,t===0?0:2)
      near(emf,0)
    }else near(emf,-difference(u=>dcTest(u)[1],t),1e-9)
  }
  near(integrate(t=>dcTest(t)[2],0,.4),-.04,5e-10)
})

// Integrate x'' + 2βx' + x = F cos(ωt) without using any of the formulas
// used by the animation. Compare the transient as well as the steady term.
function evolve(z,F,w,x,v,last,point) {
  const a=(t,x,v)=>F*cos(w*t)-2*z*v-x
  const h=.005
  for(let i=0;i<=last/h;i++){
    const t=i*h
    if(i%20===0)point(t,x,v)
    const k=a(t,x,v),u=v+h*k/2
    const l=a(t+h/2,x+h*v/2,u),r=v+h*l/2
    const m=a(t+h/2,x+h*u/2,r),s=v+h*m
    const n=a(t+h,x+h*r,s)
    x+=h*(v+2*u+2*r+s)/6
    v+=h*(k+2*l+2*m+n)/6
  }
}
test('专题 3　直接积分运动方程，检验初态、稳态、共振和做功',()=>{
  const d=api.responseModel
  for(const x0 of [-2,0,1,3]){
    evolve(.225,.72,.8,x0,0,16,(t,x)=>{
      const [value,transient,steady]=d.driven(t,x0)
      near(value,x,4e-10)
      near(transient+steady,value)
    })
  }
  for(const z of [0,.08]){
    evolve(z,1,1,0,0,36,(t,x)=>near(d.startUp(t,z),x,5e-9))
    evolve(z,0,0,1,-.4,16,(t,x)=>{
      const [free,bound]=d.homogeneous(t,z,1,-.4)
      near(free,x,3e-10)
      assert.ok(abs(x)<=bound+1e-10)
    })
  }
  for(let i=0;i<=200;i++){
    const w=i/100
    const [a,b,A,lag]=d.forcedComponents(w)
    near(a*(1-w*w)+.45*w*b,.72)
    near(b*(1-w*w)-.45*w*a,0)
    near(A*cos(lag),a);near(A*sin(lag),b)
    near(d.denominator(w,2*.225**2),(.72/A)**2)
  }
  const balance=d.trialBalance(1)
  near(balance[0],.72);near(balance[1],0)
  for(let a=-180;a<=180;a+=5)
    near(d.windPower(a),integrate(t=>cos(t)*cos(t-a*PI/180),0,tau,512)/tau)
  for(const r of [0,.125,.25,.5,.75,1]){
    near(d.modalProjection(r),d.modalProjection(1-r))
    near(d.modalProjection(r),sin(PI*r))
  }
})

test('专题 4　相位差、波节、反射边界与弦上的局域能量连续性',()=>{
  const d=api.wavesModel
  for(const f of grid(sketches['sp4/4']))for(const t of [0,.125,.7,2.3]){
    const [a,b,c,env,phase]=d.atPoint(t,f)
    near(a,cos(tau*t));near(b,.6*cos(tau*f*t-PI));near(c,a+b)
    near(env,hypot(c,sin(tau*t)+.6*sin(tau*f*t-PI)))
    near(phase,tau*t-(tau*f*t-PI))
  }
  for(const a of grid(sketches['sp4/7'])){
    near(d.waveEnvelope(.25,a),1-a)
    near(d.waveEnvelope(.5,a),1+a)
    for(const x of [.04,.11,.37,.63]){
      const y=t=>{const [l,r]=d.travel(x,t);return l+a*r}
      near(d.waveEnvelope(x,a),hypot(y(0),y(.25)))
    }
  }
  for(let i=0;i<=32;i++){
    const x=i/32
    near(integrate(t=>d.stringEnergy(x,t)[2],0,1,256),0)
    for(const t of [.01,.25,.31,.54,.67,.75,.87]){
      const [r,l,y]=d.travel(x,t)
      near(y,r+l)
      near(y,d.signedCoefficient(x)*cos(tau*t))
      near(d.endWaves(0,t,true)[2],0)
      near(difference(u=>d.endWaves(u,t,false)[2],0),0)
      const density=t=>{const [kin,pot]=d.stringEnergy(x,t);return kin+pot}
      const flux=x=>d.stringEnergy(x,t)[2]
      // The energy scale is twice the power scale divided by wave speed.
      near(2*difference(density,t)+difference(flux,x),0,3e-9)
    }
  }
  for(let n=1;n<=6;n++)for(const fixed of [true,false]){
    const [q,f]=d.modes(n,fixed),phase=tau*f*.6/60
    near(q,4*.6*f/60)
    near(fixed?sin(phase):cos(phase),0)
    near(f,fixed?n*50:(2*n-1)*25)
  }
  near(d.spotSpeed(6.1),2.989e8)
})

test('专题 5　直接在圆环和整个圆面上积分，非相干双点像相加强度',()=>{
  const {ringField,pairProfile}=api.apertureModel
  // Integrate chords of the aperture, x=sin(t), without the series for J₁.
  const field=u=>2/PI*integrate(t=>cos(u*sin(t))*cos(t)**2,-PI/2,PI/2,384)
  for(let i=0;i<=80;i++){
    const v=i/10
    near(ringField(v),integrate(t=>cos(v*cos(t)),0,tau,256)/tau)
  }
  for(let i=-80;i<=80;i++)near(api.circularField(i/4),field(i/4),2e-8)
  near(field(api.airyZero),0)
  for(const c of [.6,1,1.6])for(const M of [1,2])for(const D of [.75,1,1.2]){
    for(const x of [-1.2,-.2,0,.3,1.2]){
      const [l,r]=pairProfile(x,c,M,D)
      near(l,field(api.airyZero*D*(x/M+c/2))**2)
      near(r,field(api.airyZero*D*(x/M-c/2))**2)
      const reverse=pairProfile(-x,c,M,D)
      near(l,reverse[1]);near(r,reverse[0])
    }
  }
  const [left,right]=pairProfile(.5,1)
  near(left,0);near(right,1)
  const saddle=pairProfile(0,1)
  near(saddle[0]+saddle[1],.73503166,1e-6)
})

test('专题 6　直接叠加各缝的相量，核对主峰、暗纹和归一化',()=>{
  const {fringe,phasors}=api.gratingModel
  for(const n of [...grid(sketches['sp6/9']),20,80]){
    for(const u of [...grid(sketches['sp6/10']),-2,-1,-1e-14,0,1,2]){
      let a=0,b=0
      for(let j=0;j<n;j++){a+=cos(tau*j*u);b+=sin(tau*j*u)}
      near(fringe(n,u),(a*a+b*b)/n**2)
    }
    for(let i=1;i<n;i++)near(fringe(n,i/n),0)
    near(integrate(x=>fringe(n,x),0,1,512),1/n)
  }
  for(let phase=0;phase<=360;phase++){
    const p=phasors(phase)
    for(let i=1;i<p.length;i++)near(hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]),1)
    near(hypot(...p[4])**2/16,fringe(4,phase/360))
  }
})

test('专题 7　逐一核对三根及两侧面积，压强改变时化学势差的斜率为体积差',()=>{
  const {binodal,isotherm,trialPressure,slope}=api.phaseModel
  const {p:ps}=binodal
  near(ps,.646998351872251,1e-11)
  near(binodal.mu,0)
  for(let i=-70;i<=55;i++){
    const p=ps+i/1000,{l,m,h,a1,a2,mu}=trialPressure(p)
    assert.ok(1/3<l&&l<m&&m<h)
    assert.ok(slope(l)<0&&slope(m)>0&&slope(h)<0)
    for(const v of [l,m,h]){
      near(isotherm(v),p)
      near((p+3/v**2)*(3*v-1),8*.9)
    }
    near(a1,integrate(v=>p-isotherm(v),l,m),1e-8)
    near(a2,integrate(v=>isotherm(v)-p,m,h),1e-8)
    near(mu,a1-a2)
    near(difference(z=>trialPressure(z).mu,p,1e-6),h-l,5e-9)
    if(i)assert.equal(Math.sign(mu),Math.sign(i))
  }
})

test('专题 8　电子在壳关系、四动量守恒与反推角度的物理范围',()=>{
  const {photonEvent,inferredAngle}=api.comptonModel
  const hc=1239.841984,rest=hc/2.42631
  near(rest,510.999,2e-6)
  for(const wave of [hc/200,hc/100,35,50,90,100,500000])for(let a=0;a<=180;a++){
    const {e,f,k,px,py,pe2,delta,out}=photonEvent(a,wave)
    const t=a*PI/180
    near(e*wave,hc);near(f*out,hc)
    near(k+f,e)
    near(px+f*cos(t),e)
    near(py+f*sin(t),0)
    near(pe2,k*(2*rest+k))
    near(delta,2*2.42631*sin(t/2)**2)
    assert.ok(k>=0&&f<=e)
  }
  const min=100/(1+200/rest)
  for(const f of grid(sketches['sp8/18'])){
    const {theta}=inferredAngle(f)
    if(f<min||f>100)assert.equal(theta,null)
    else{
      assert.ok(theta!==null&&theta>=0&&theta<=180)
      near(photonEvent(theta,hc/100).f,f)
    }
  }
})
