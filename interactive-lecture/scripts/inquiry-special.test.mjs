// Independent checks of the special-series instruments and their classroom cases.
// Run from interactive-lecture/ with node --test scripts/inquiry-special.test.mjs.
import test from 'node:test'
import assert from 'node:assert/strict'
import { get, lessons, prepare, readings, setting, snap } from './inquiry-test-kit.mjs'

const { abs, cos, hypot, PI, sin, sqrt } = Math
const close=(actual,expected,limit=1e-10)=>{
  assert.ok(Number.isFinite(actual) && abs(actual-expected)<=limit*Math.max(1,abs(expected)),
    'expected '+expected+', got '+actual+' (tolerance '+limit+')')
}
const compare=(observed,values,tol)=>{
  assert.equal(observed.length,values.length)
  values.forEach((expected,i)=>close(observed[i],expected,tol))
}
function settings(lab) {
  const [lo,hi,step]=lab.range, n=Math.round((hi-lo)/step)
  return Array.from({length:n+1},(_,i)=>snap(lab,lo+i*step))
}
function midpoint(f,a,b,n=512) {
  let sum=0
  const h=(b-a)/n
  for(let j=0;j<n;j++)sum+=f(a+(j+.5)*h)
  return h*sum
}
function check(id,answer,transfer,verify) {
  const lesson=lessons[id]
  test(id+' '+lesson.topic,()=>{
    const src=get(id),candidate=prepare(id,src),{lab}=lesson
    assert.equal(lesson.predict.answer,answer)
    assert.equal(lesson.transfer.answer,transfer)
    const exit=candidate.recording.slides.at(-1).interactions.at(-1)
    assert.equal(exit.answer,transfer)
    assert.deepEqual(exit.options,lesson.transfer.options)
    assert.deepEqual(exit.feedbackPerOption,lesson.transfer.reasons)
    assert.ok(exit.t>=src.subtitles.at(-1).end, 'question interrupts the spoken ending')
    assert.ok(exit.t<Math.min(src.duration,src.slides.at(-1).t_end))
    for(const x of lab.stops)close(snap(lab,x),x)
    for(const x of settings(lab)){
      assert.ok(setting(lab,x)?.length>0)
      assert.ok(lab.measure(x).every(Number.isFinite))
      assert.equal(readings(lab,x).length,lab.outputs.length)
    }
    verify(lab)
  })
}

check('sp1',1,2,lab=>{
  // Compute the work of the two inward forces in a slow contraction,
  // independently of the instrument's endpoint kinetic energy formula.
  const L=(1+2*1.5*.8**2)*4
  const force=r=>2*1.5*r*(L/(1+2*1.5*r*r))**2
  for(const x of settings(lab)){
    const [I,w,K]=lab.measure(x)
    close(I,1+2*1.5*(.8-x)**2)
    close(I*w,L)
    close(K,.5*I*w*w)
    close(K-23.36,midpoint(force,.8-x,.8,4096),1e-8)
  }
  compare(lab.measure(.55),[1.1875,9.83578947368421,57.4410105263158])
  const [I,w,K]=lab.measure(.8-sqrt((2.92/2-1)/3))
  compare([I,w,K],[1.46,8,46.72])
})

check('sp2',2,0,lab=>{
  const expected=[[.2,.04,-.2],[.3,0,0],[.1,-.04,.4]]
  let t=0,magneticFlux=0,integral=0
  for(const i of [1,2,3]){
    const values=lab.measure(i)
    compare(values,expected[i-1])
    const [dt,change,emf]=values
    t+=dt
    magneticFlux+=change
    integral+=emf*dt
    close(magneticFlux,[.04,.04,0][i-1])
    close(integral,-magneticFlux)
  }
  close(t,.6)
  close(3*lab.measure(3)[2],1.2)
})

check('sp3',1,0,lab=>{
  // Numerically sweep the drive. The response is the reciprocal of the
  // complex dynamic stiffness, independent of any closed-form peak rule.
  for(const z of settings(lab)){
    const [free,peak,amplitude]=lab.measure(z)
    close(hypot(free,z),1)
    let maximum=-1,where=0
    for(let i=0;i<=4000;i++){
      const u=i/2000
      const value=1/sqrt((1-u*u)**2+(2*z*u)**2)
      if(value>maximum){maximum=value;where=u}
    }
    assert.ok(abs(peak-where)<.00051)
    assert.ok(amplitude>=maximum-1e-12 && amplitude-maximum<1e-5)
  }
  close(lab.measure(.5)[1],Math.SQRT1_2)
  compare(lab.measure(.8),[.6,0,1])
  assert.ok(lab.measure(.70)[1]>0)
  assert.equal(lab.measure(.71)[1],0)
  compare(lab.measure(1/Math.SQRT2),[Math.SQRT1_2,0,1])
  assert.match(lab.check(.71),/u_\{\\max\}=0/)
})

check('sp4',2,0,lab=>{
  // Sum the two traveling waves. Positions and times are in units of λ and T.
  const value=(x,t)=>(cos(2*PI*(t-x))+cos(2*PI*(t+x)))/2
  for(const t of settings(lab)){
    compare(lab.measure(t),[0,.25,.5].map(x=>value(x,t)))
    close(value(.75,t),0)
    close(value(.125,t),-value(.375,t))
  }
  compare(lab.measure(.25),[0,0,0])
  compare(lab.measure(.375),[-Math.SQRT1_2,0,Math.SQRT1_2])
  compare(lab.measure(.5),[-1,0,1])
  // The full lesson moves the probes on page 12. With λ = 2 m, both
  // probes fall before the first positive node and move in phase.
  const question=get('sp4').slides[11].interactions[0]
  assert.match(question.q,/λ=2 m.*0\.2 m.*0\.4 m/)
  const spatial=x=>value(x/2,0)
  close(spatial(.5),0)
  assert.ok(spatial(.2)>spatial(.4)&&spatial(.4)>0)
  assert.match(question.options[question.answer],/同相.*0\.2 m处振幅更大/)
  // Starting at a node at λ/4, the nearest antinode is λ/4 further right.
  close(abs(value(.25+.25,0)),1)
})

check('sp5',1,2,lab=>{
  // Integrate the projected chord lengths of a uniformly illuminated disk
  // and locate the first field zero, without using the plotted Bessel series.
  const field=u=>4/PI*midpoint(t=>cos(t)**2*cos(u*sin(t)),0,PI/2,160)
  let lo=3,hi=4
  for(let i=0;i<48;i++){
    const u=(lo+hi)/2
    if(field(u)>0)lo=u
    else hi=u
  }
  const zero=(lo+hi)/2
  close(zero,3.8317059702075125)
  const gap=zero*500e-9/(PI*.010)
  for(const d of settings(lab)){
    const first=zero*500e-9/(PI*d*1e-3)
    const halfway=PI*d*1e-3*(gap/2)/500e-9
    compare(lab.measure(d),[first*1e3,gap/first,2*field(halfway)**2])
  }
  close(lab.measure(10)[1],1)
  close(lab.measure(10)[2],.73503166,2e-6)
  close(1.22*600e-9/(.061e-3)*1000,12)
})

check('sp6',1,1,lab=>{
  // At integer orders the N equal slits add in phase. Integrate complex
  // contributions across one slit and normalize by the central intensity.
  const intensity=(m,k)=>midpoint(x=>cos(2*PI*m*x/k),-.5,.5,4096)**2
  for(const k of settings(lab)){
    compare(lab.measure(k),[2,3,5].map(m=>intensity(m,k)),3e-8)
  }
  const firstMissing=k=>Array.from({length:7},(_,i)=>i+1).find(m=>intensity(m,k)<1e-16)
  assert.equal(firstMissing(2),2)
  assert.equal(firstMissing(2.5),5)
  assert.equal(firstMissing(3),3)
  const changed=snap(lab,7/3)
  assert.equal(firstMissing(changed),7)
  assert.equal(setting(lab,changed),'7/3')
  assert.ok(firstMissing(changed)*500e-9<4e-6)
  // Differentiate a true geometric limit from a mathematically valid order
  // outside the seven directions shown. Eighth order would be grazing.
  assert.match(lab.check(changed),/=7$/)
  assert.match(lab.check(snap(lab,8/3)),/=8.*90\^\\circ/)
  for(const [ratio,m] of [[13/6,13],[17/6,17]]){
    const k=snap(lab,ratio)
    assert.equal(firstMissing(k),undefined)
    assert.match(lab.check(k),new RegExp('='+m+'>8'))
    assert.ok(m*500e-9>4e-6)
  }
})

check('sp7',2,0,lab=>{
  for(const v of settings(lab)){
    const [gasMoles,gasVolume,liquidMoles]=lab.measure(v).map(x=>x/100)
    close(gasMoles+liquidMoles,1)
    close(gasMoles*9+liquidMoles,v)
    close(gasVolume*v,gasMoles*9)
    close((1-gasVolume)*v,liquidMoles)
  }
  compare(lab.measure(1),[0,0,100])
  compare(lab.measure(3),[25,75,75])
  compare(lab.measure(5),[50,90,50])
  compare(lab.measure(9),[100,100,0])
  compare(lab.measure(1.8),[10,50,90])
})

check('sp8',1,0,lab=>{
  // Reconstruct p_e from the laboratory momentum triangle and independently
  // evaluate the recoil kinetic energy using the electron rest energy.
  const hc=1239.841984,mc2=510.99895
  let previous=-1
  for(const degrees of settings(lab)){
    const [shift,scattered,kinetic]=lab.measure(degrees)
    assert.ok(shift>previous)
    previous=shift
    close(scattered,50+shift)
    const angle=degrees*PI/180
    const peC=hypot(hc/50-hc/scattered*cos(angle),hc/scattered*sin(angle))
    // The instrument rounds the electron Compton wavelength to 2.42631 pm.
    close(hypot(mc2,peC)-mc2,kinetic,2e-7)
    close(hc/50,hc/scattered+kinetic)
  }
  compare(lab.measure(0),[0,50,0])
  close(lab.measure(120)[0]/lab.measure(90)[0],1.5)
  close(lab.measure(120)[2],1.6825,4e-5)
  close(lab.measure(180)[2]/lab.measure(90)[2],1.91153349,1e-8)
})
