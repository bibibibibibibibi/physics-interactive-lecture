import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { courseId, root } from './thermodynamics-source.mjs'
import { courseExperiments } from '../public/labs/lab-experiments.js'
import { worksheet, proofSheet } from '../public/thermodynamics/worksheets.js'
import { reading } from '../public/thermodynamics/study-tools.js'
import { couplingState } from '../public/labs/td-coupling.js'
import { comparisonState, cascadeState, pumpState } from '../public/labs/td-limit.js'
import { entropyPaths, entropyCycle } from '../public/labs/td-entropy.js'
import { compareEndpoints } from '../public/thermodynamics/entropy.js'
import { expansionState } from '../public/labs/td-expansion.js'
import { contact, contactState, electricState } from '../public/labs/td-contact.js'
import { brakeState, inequalityState } from '../public/labs/td-availability.js'
import { combinations, countingState, boardState } from '../public/labs/td-lattice.js'

const read=f=>readFileSync(resolve(root,'public',f),'utf8')
const {calendar,lessons}=JSON.parse(read('thermodynamics/course.json'))
const units=lessons.filter(l=>l.c===5)
const cards=JSON.parse(read('thermodynamics/cards.json'))
const stations=courseExperiments.filter(l=>l.menu==='thermodynamics' && l.section.startsWith('5.'))
const periods=calendar.flatMap((week,i)=>week.periods.filter(p=>p.id.startsWith('td-c05-')).map(p=>({...p,week:i+1})))
const close=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),a+' vs '+b)
const R=8.31446261815324

test('the second law follows the source deck and Weeks 8, 9 and 11, leaving the holiday free',()=>{
  assert.deepEqual(units.map(l=>l.range),['1–10','11–14','15–22','23–31','32–41','42–50'])
  assert.deepEqual(units.map(l=>l.count),[28,31,30,30,30,30])
  assert.deepEqual(periods.map(p=>[p.week,p.number,Number(p.id.slice(-2)),p.first,p.last]),[
    [8,7,1,1,28],[8,8,2,1,22],[8,9,2,23,29],
    [9,7,3,1,30],[9,8,4,1,30],[9,9,5,1,30],[11,9,6,1,30],
  ])
  assert.equal(periods[2].pace.talk,12)
  assert.equal(periods[2].setup,'pump')
  assert.match(units[1].pages[28][0],/选读.*辐射/)
  assert.match(units[4].pages[27][0],/留给.*棋子/)
  assert.equal(calendar[9].periods.length,0)
  assert.deepEqual(calendar[10].ids,[201,202,506].map(courseId))
  for(const p of periods){
    const unit=units.find(l=>l.id===p.id)
    assert.equal(Object.values(p.pace).reduce((s,n)=>s+n,0),45)
    assert.equal(p.pace.explain,Math.ceil(p.seconds/60))
    assert.ok(p.pace.activity>=7 && p.pace.check>=6)
    assert.ok(p.board.page>=p.first && p.board.page<=p.last)
    const page=worksheet(p.week,p,unit,x=>x)
    assert.ok(page.includes(p.focus) && page.includes(p.board.problem))
    assert.ok(page.includes('/weblec/'+unit.id+'/figure-') && !page.includes(p.answer))
  }
})
test('179 narrated slides keep both generations of saved positions and a single automatic prompt per lecture',()=>{
  const seen=new Set()
  const helpers={inline:s=>s,link:(url,text)=>'<a href="'+url+'">'+text+'</a>',reading,
    slides:(l,p)=>'/slides.html?course='+l.id+'&page='+p}
  const proofs=units.flatMap(l=>l.derivations)
  assert.equal(proofs.length,36)
  let drawings=0
  for(const l of units){
    const path='weblec/'+l.id+'/'
    const deck=JSON.parse(read(path+'weblec.json'))
    assert.deepEqual(deck.slides.filter(p=>p.interactions?.length).map(p=>p.id),[1])
    assert.equal(l.expanded.length,14)
    for(const list of [l.previous,l.expanded]){
      assert.equal(list[0],1)
      assert.equal(list.at(-1),l.count)
      assert.ok(list.every((n,i)=>i===0||list[i-1]<n))
    }
    assert.equal(l.figures.length,l.count-1)
    assert.equal(l.figures.at(-1),null) // The last page is a quantitative activity.
    for (const [i,src] of l.figures.slice(0,-1).entries()){
      const svg=read(path+src)
      assert.match(svg,/^<svg /)
      assert.doesNotMatch(svg,/NaN|Infinity|undefined|<script|<image/)
      const page=deck.slides[i+1]
      assert.equal(page.heading,l.pages[i][0])
      assert.equal(page.elements.filter(e=>e.type==='tex').length,3)
      assert.ok(deck.subtitles.some(t=>t.start>=page.t_start && t.start<page.t_end && t.text.trim()))
      drawings++
    }
    const card=cards[l.id]
    assert.deepEqual(card.derivations,l.derivations)
    assert.equal(card.tutorial.length,9)
    for(const {page,q,a} of card.tutorial){
      assert.ok(l.pages[page-2] && a.length>8 && !seen.has(q),q)
      seen.add(q)
    }
    assert.equal(new Set(l.derivations.map(d=>d.page)).size,l.derivations.length)
    for(const d of l.derivations){
      const sheet=proofSheet(l,d,proofs.indexOf(d),proofs.length,helpers)
      assert.equal(d.steps.length,4)
      assert.ok(sheet.includes('第五章') && sheet.includes(reading(l.id,d.page)+'#proof-'+d.page))
      assert.ok(sheet.includes(helpers.slides(l,d.page)) && sheet.includes(l.figures[d.page-2]))
      let previous=-1
      for(const part of [d.problem,d.setup,...d.steps,d.conclusion,d.check]){
        const at=sheet.indexOf(part,previous+1)
        assert.ok(part && at>previous,l.id+' p'+d.page)
        previous=at
      }
    }
  }
  assert.equal(drawings,167)
})
test('each of the 14 lab activities opens on its own board and belongs to one teaching period',async()=>{
  assert.equal(stations.length,6)
  assert.deepEqual(stations.map(r=>r.stations.map(([p])=>p)),[[17,20],[7,19,29],[20,25],[3,14,24],[8,25],[5,15]])
  for(const r of stations){
    const unit=units.find(l=>l.lab===r.id)
    const local=periods.filter(p=>p.id===r.lesson)
    const mod=await r.load()
    assert.equal(unit.id,r.lesson)
    assert.ok(unit.directLab)
    for(const p of local)assert.ok(r.stations.some(([page,k])=>page>=p.first&&page<=p.last&&k===(p.setup??'')))
    const previews=new Set()
    for(const [page,key,title,prompt] of r.stations){
      assert.ok(title && prompt && prompt.length>16)
      const image=readFileSync(resolve(root,'public/labs/previews/'+r.id+(key?'-'+key:'')+'.webp'))
      assert.equal(image.toString('ascii',8,12),'WEBP')
      assert.ok(image.length>4000)
      previews.add(image.toString('base64'))
      assert.equal(local.filter(p=>page>=p.first && page<=p.last).length,1)
      assert.match(unit.pages[page-2][0],/^实验\u3000/)
      const lab=mod.arrange(key)
      assert.equal(lab===mod.default,!key)
      assert.equal(lab.id,r.id)
      assert.equal(typeof lab.mount,'function')
      assert.ok(lab.presets.length>=2)
      if(r.id==='td-expansion'&&!key)continue // Non-equilibrium animation tested below.
      const defaults=Object.fromEntries(lab.controls.map(c=>[c.key,c.value]))
      const changes=lab.presets.map(([,values])=>values)
      for(const c of lab.controls)for(const value of c.options?.map(a=>a.value)??[c.min,c.max])changes.push({[c.key]:value})
      for(const change of changes){
        const v={...defaults,...change},s=lab.calculate(v),rows=lab.read(v,s)
        const {indicators,detail,curves,x,offset}=lab.dial(v,s)
        assert.equal(indicators.length,3)
        assert.equal(curves.length,2)
        assert.equal(new Set(rows.map(row=>row.label)).size,rows.length)
        assert.doesNotMatch(JSON.stringify([rows,indicators,detail]),/NaN|Infinity|undefined/)
        const axis=lab.chart.views?.(v)??lab.chart
        assert.ok(x>=axis.xTicks[0]-1e-8 && x<=axis.xTicks.at(-1)+1e-8)
        assert.ok(offset>=0 && offset<=lab.slider.max+1e-8)
        assert.ok(Number.isFinite(curves[0](x)),r.id)
      }
    }
    assert.equal(previews.size,r.stations.length)
  }
})

test('5.1 the two reductios independently eliminate shaft work and cold-reservoir heat',()=>{
  for(let q=80;q<=160;q+=5){
    const s=couplingState({q})
    close(s.deltaH+s.deltaC+s.work,0)
    assert.equal(s.deltaC,-240)
    assert.equal(s.work,q-120)
    assert.equal(s.balance===0,q===120)
  }
  for(let m=0;m<=500;m+=10){
    const s=couplingState({m})
    close(s.deltaH+s.deltaC+s.work,0)
    assert.equal(s.work,200)
    assert.equal(s.deltaC,400-m)
    assert.equal(s.balance===0,m===400)
  }
})
test('5.2 the claimed engine and heat pump satisfy the first law even on the forbidden side',()=>{
  for(const output of [450,500,550]){
    const s=comparisonState({caseId:'class',cold:300,output})
    close(s.deltaH,0);close(s.deltaC,500-output);close(s.work,-s.deltaC)
    close(s.work,s.q*(s.eta-s.limit))
  }
  const design=comparisonState({caseId:'design',cold:300,output:260})
  close(design.coldLimit,850/3);close(design.work,20)
  for(const power of [.25,.3,.6,1.2]){
    const a=pumpState({room:'cold',power}),b=pumpState({room:'hot',power})
    close(b.cop-a.cop,1); close(b.h-a.c,power);close(a.min,.3)
    close(a.rate,1000*(power-.3)/270)
    if(power===.6){close(a.cop,4);close(b.cop,5)}
    if(power===.3)close(b.cop,b.limit)
    if(power<.3)assert.ok(a.cop>a.limit && a.rate<0)
  }
})
test('5.2 a movable intermediate reservoir redistributes work and leaves the sum invariant',()=>{
  for(const caseId of ['class','equal'])for(const fraction of [10,25,36.6,50,75,90]){
    const {hot,mid,cold,fromHot,fromCold,q,m,c,a,b,eta,eta1,eta2}=cascadeState({caseId,fraction})
    close(fromHot,mid);close(fromCold,mid);close(q/hot,m/mid);close(q/hot,c/cold)
    close(a+b,q*(1-cold/hot));close(eta,1-(1-eta1)*(1-eta2))
    if(fraction===50){close(a,b);close(mid,(hot+cold)/2)}
    if(fraction===36.6 && hot===900)close(eta1,eta2,1e-4)
    if(fraction===50 && hot===600){close(m,900);close(c,600)}
  }
})
test('5.3 entropy is independent of the reference path and each chart represents the same state',()=>{
  for(const view of ['ts','pv']){
    const a=entropyPaths({path:'heat',progress:200,view})
    const b=entropyPaths({path:'expand',progress:200,view})
    close(a.ds,b.ds);close(a.ds,2.5*R*Math.log(2))
    close(a.q-a.out,b.q-b.out);close(a.out,2*b.out);close(a.q-b.q,300*R*Math.log(2))
    for(const width of [1,2,5.5])for(let progress=0;progress<=400;progress+=5){
      const s=entropyCycle({view,progress,width})
      close(s.t*s.v**(2/3),600*10**(2/3)*Math.exp(s.ds/(1.5*R)))
      close(s.q-s.out,s.u)
      close(s.here[0],view==='pv'?s.v:s.ds);close(s.here[1],view==='pv'?s.p:s.t)
      close(s.total.out,width*300);close(s.total.absorbed,width*600);close(s.total.rejected,width*300)
      if(progress>100 && progress<=200){close(s.ds,width);close(s.dq,0)}
      if(progress>300){close(s.ds,0);close(s.dq,0)}
      if(progress===200)close(s.dw,1.5*R*300)
      if(progress===400){close(s.v,10);close(s.t,600);close(s.out,s.q)}
    }
  }
})
test('5.4 free expansion omits unsettled readings, contact balances heat, cooling accounts for extra entropy',()=>{
  for(const ratio of [2,3]){
    const v={path:'free',ratio,temperature:300}
    const mid=expansionState(v,.65),a=expansionState(v,1),b=expansionState({...v,path:'reversible'},1)
    assert.equal(mid.pressure,null);assert.equal(mid.gas,null)
    close(a.total,R*Math.log(ratio));close(a.gas,b.gas);close(b.total,0)
    close(b.heat,300*a.total)
  }
  for(const plates of ['heavy','same']){
    let last=0
    for(let progress=0;progress<=100;progress++){
      const pair=contactState({plates,boundary:'pair',progress})
      const hot=contactState({plates,boundary:'hot',progress})
      const v={plates,boundary:'cold',progress}
      const cold=contactState(v)
      const curves=contact.dial(v,cold).curves
      close(curves[0](progress),pair.system);close(curves[1](progress),cold.system)
      close(pair.q,cold.q);close(cold.system,pair.dc)
      close(pair.q,hot.q);close(pair.system-hot.system,cold.system)
      assert.ok(cold.system>=0&&cold.system<=contact.chart.views(v).yTicks.at(-1))
      close(pair.th*pair.a+pair.tc*pair.b,(plates==='heavy'?120000:70000))
      assert.ok(hot.system<=0 && pair.system>=last)
      if(progress===100){close(pair.th,pair.tc);close(pair.tc,plates==='heavy'?400:350)}
      if(progress===50 && plates==='same'){close(pair.th,375);close(pair.tc,325)}
      last=pair.system
    }
  }
  for(const current of [1,2])for(const time of [0,2.5,5]){
    const runs=['bath','isolated','cool'].map(jacket=>electricState({jacket,current,time}))
    for(const s of runs){
      close(s.work,s.release+10*(s.final-300))
      close(s.resistor+s.bath,s.total);close(s.first+s.extra,s.total)
      assert.ok(s.extra>=0)
    }
    const [a,b,c]=runs
    close(a.total,c.total);close(c.extra,a.total-b.total)
    if(current===2 && time===5){close(a.total,1);close(b.total,10*Math.log(1.1))}
  }
})

test('5.3–5.6 the same endpoints obey both balances for all three boundaries',()=>{
  for(const temp of [250,300,350])for(const ratio of [1.2,2,3])for(const brake of [0,20,30,60]){
    for(const path of ['free','reversible','loaded']){
      const [gas,bath,total]=['gas','bath','total'].map(boundary=>compareEndpoints({path,ratio,temp,brake,boundary}))
      const entropy=R*Math.log(ratio),lost=entropy*(path==='free'?1:path==='loaded'?brake/60:0)
      for(const s of [gas,bath,total]){
        close(s.heat-s.work,s.energy);close(s.transfer+s.generated,s.change)
        close(s.total,lost);close(s.lost,temp*lost);close(s.load,temp*(entropy-lost))
        close(s.volume,12*ratio)
        assert.ok(s.generated>=-1e-12)
      }
      close(gas.heat,path==='free'?0:temp*entropy)
      close(gas.change,entropy);close(gas.energy,0)
      close(bath.energy,-total.load);close(total.heat,0)
      for(const k of ['heat','work','energy','transfer','generated','change'])close(gas[k]+bath[k],total[k])
    }
  }
  assert.throws(()=>compareEndpoints({ratio:.9,temp:300,brake:0,path:'free',boundary:'gas'}),RangeError)
})

test('5.5 useful work losses and the signed Clausius sum are checked separately',()=>{
  for(const temp of [250,300,350])for(const ratio of [1.2,2,3])for(const brake of [0,20,60]){
    const a=brakeState({path:'loaded',temp,ratio,brake})
    const f=brakeState({path:'free',temp,ratio,brake})
    close(a.gross,a.back+a.work);close(a.total,a.back/temp)
    close(a.limit-a.work,temp*a.total);close(a.lost,a.back)
    close(f.gas,a.gas);close(f.work,0);close(f.gross,0);close(f.lost,a.limit)
    if(brake===60)close(a.total,f.total)
  }
  for(const branch of ['two','three'])for(let reject=350;reject<=850;reject+=5){
    const s=inequalityState({branch,reject})
    close(s.min,branch==='three'?650:450)
    close(s.sum,900/600+s.q/450-reject/300);close(s.work,reject*-1+900+s.q)
    close(300*s.gen,s.max-s.work);close(s.lost,s.max-s.work)
    if(reject<s.min)assert.equal(s.result,'不可能')
  }
})
test('5.6 labeled microstates, uneven weights, repeatable draws and exact counts on 361 sites',()=>{
  for(const bias of [.5,.75]){
    const setup={batch:'0',photo:0,sample:'all',bin:'auto',bias}
    const sets=Array.from({length:16},(_,photo)=>countingState({...setup,photo}))
    assert.equal(new Set(sets.map(s=>s.bits)).size,16)
    close(sets.reduce((a,b)=>a+b.weight,0),1)
    const s=sets[0]
    assert.deepEqual(s.counts,[1,4,6,4,1])
    assert.deepEqual(s.frequency,s.theory)
    close(s.theory[3]/s.theory[2],bias===.5?2/3:2)
    for(const sample of ['16','1024']){
      const run=countingState({...setup,sample,bin:'2'})
      assert.equal(run.counts.reduce((a,b)=>a+b),Number(sample))
      close(run.frequency[2],run.counts[2]/Number(sample))
      assert.deepEqual(countingState({...setup,sample,photo:7}).counts,run.counts)
      assert.notDeepEqual(countingState({...setup,sample,batch:'1'}).counts,run.counts)
    }
  }
  const shortRuns=[0,1,2,3].map(batch=>countingState({batch,photo:0,sample:'16',bin:'2',bias:.5}).counts[2])
  assert.ok(Math.min(...shortRuns)<6 && Math.max(...shortRuns)>6)
  let sum=0n,mean=0
  for(let m=0;m<=16;m++){
    const s=boardState({m,batch:'0'})
    const outside=s.stones.filter(([x,y])=>x<7||x>10||y<7||y>10)
    assert.equal(outside.length,m)
    assert.equal(new Set(s.stones.map(p=>p.join())).size,16)
    assert.equal(s.ways,s.inside*s.outside);close(s.entropy,s.logI+s.logO)
    assert.equal(boardState({m,batch:'1'}).ways,s.ways)
    if(m===2){assert.equal(s.inside,120n);assert.equal(s.outside,59340n)}
    if(m)close(s.probability/boardState({m:m-1,batch:'0'}).probability,(17-m)*(346-m)/m**2)
    sum+=s.ways
    mean+=s.probability*m
  }
  assert.equal(sum,combinations(361,16))
  close(mean,16*345/361)
})
