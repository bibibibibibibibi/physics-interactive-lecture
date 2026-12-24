import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync, readFileSync} from 'node:fs'
import katex from '../public/vendor/katex/katex.mjs'
import {studyGroup, figureIndex} from '../public/learn/js/textbook-self-study.js'
import {inquiryFor} from '../public/learn/js/textbook-exploration.js'

const load=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url),'utf8'))
const learn=name=>load('../public/learn/'+name)
const chapters=learn('reading/index')
const plan=learn('study-plan').lessons
const sections=Object.entries(chapters).flatMap(([ch,c])=>c.sections.map(({sec})=>[ch,sec]))
const groups=['mechanics','fields','waves','modern']
const study=Object.fromEntries(groups.map(g=>[g,learn('data/self-study/'+g)]))
const data=Object.assign({},...Object.values(study))
const reading=(ch,sec)=>learn('reading/'+ch+'/'+sec.replace('.','-'))
const concepts=['00-08','09-16'].flatMap(g=>learn('data/knowledge/concepts-'+g).concepts)

test('each independent path starts with an earlier concept and points to its own figure or inquiry',async()=>{
  const earlier=new Set()
  for (const [ch,sec] of sections) {
    const x=study[studyGroup(sec)][sec], b=reading(ch,sec)
    assert.ok(x,sec)
    if(sec!=='0.1'){
      const {id,label,sec:source}=x.review
      assert.ok(earlier.has(source),sec+' prerequisite must be earlier')
      const c=concepts.find(v=>v.id===id)
      assert.equal(c.sec,source,sec)
      assert.equal(c.label,label,sec)
      const blocks=reading(c.ch,source).blocks
      const fields=['html','latex','title','body','problem','label','answer','solution_steps']
      assert.equal(blocks.filter(v=>fields.some(f=>[v[f]].flat().some(
        s=>typeof s==='string'&&s.includes(c.match)))).length,1,id)
    }
    const i=figureIndex(b.blocks,x.read)
    if(i<0) {
      assert.doesNotMatch(x.read,/图\s*\d+-/,sec)
      assert.ok(await inquiryFor(sec),sec)
    } else {
      for(const [ref] of x.read.matchAll(/图\s*\d+-[A-Z]?\d+(?:\([a-z]\))?/g)){
        const fig=b.blocks[figureIndex(b.blocks,ref)]
        assert.ok(fig && existsSync(new URL('../public'+fig.src,import.meta.url)),sec+' '+ref)
      }
    }
    earlier.add(sec)
  }
  assert.equal(earlier.size,135)
  assert.equal(Object.values(study).reduce((n,g)=>n+Object.keys(g).length,0),earlier.size)
})

test('all lesson entrances retain the right exercises, with separate ungraded questions',()=>{
  const bank=load('../server/exercise-bank')
  const mapping=load('../server/exercise-sections')
  const sheets=Object.assign({},...['mechanics','em-waves','thermal-optics'].map(g=>load('../server/lesson-homework/'+g)))
  const authored=new Set(), assigned=new Set(), lessons=new Set()
  const prompts=new Set([...bank,...Object.values(sheets).flatMap(x=>x.items)].map(i=>i.prompt.trim()))
  for(const [ch,sec] of sections) {
    const b=reading(ch,sec),x=data[sec]
    for(const id of b.courseIds || [b.courseId || b.homeworkLessonId || 'book-'+sec]) {
      assert.equal(plan[id].sec,sec,id)
      assert.ok(id.startsWith('book-')||sheets[id]||mapping[id],id)
      lessons.add(id)
      for(const n of mapping[id]||[]){
        const key=ch+'-'+n
        assert.ok(!assigned.has(key),key)
        assigned.add(key)
      }
    }
    assert.ok(!prompts.has(x.task.trim()) && !authored.has(x.task),sec)
    authored.add(x.task)
    assert.equal(x.choices.length,3,sec)
    assert.equal(new Set(x.choices).size,3,sec)
    assert.equal(x.feedback.length,3,sec)
    assert.equal(new Set(x.feedback).size,3,sec)
    assert.ok(Number.isInteger(x.correct) && x.correct>=0 && x.correct<3,sec)
    assert.ok(x.steps.length>=2 && x.steps.length<=4,sec)
    for(const s of [x.recall,x.ready,x.read,x.bridge,x.task,...x.choices,...x.feedback,...x.steps]){
      assert.ok(typeof s==='string' && s.trim(),sec)
      const residue=s.replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g,(_,block,inline)=>{
        katex.renderToString(block??inline,{throwOnError:true,strict:'error',trust:false})
        return ''
      })
      assert.doesNotMatch(residue,/\$|<\/?[a-z]+[ >]|(?:题库|教材原题|课后作业)/i,sec)
    }
  }
  assert.deepEqual(lessons,new Set(Object.keys(plan)))
  assert.deepEqual(assigned,new Set(bank.map(q=>q.id)))
})

// Independent checks of the stated model or the critical intermediate value.
// Match the expected result to an option, never to a fixed position (A/B/C).
test('reference calculations and physical limits support all 135 answer keys',()=>{
  const {sqrt,PI,cos,sin,log,exp,abs,log10,hypot,atan2,tan,round}=Math
  const deg=x=>x*PI/180
  const remaining=new Set(Object.keys(data))
  function close(value,expected) {
    assert.ok(abs(value-expected)<1e-9,String(value)+' vs '+expected)
  }
  function check(sec,value,expected,label){
    close(value,expected)
    const x=data[sec]
    const hits=x.choices.flatMap((v,i)=>v.includes(label)?[i]:[])
    assert.deepEqual(hits,[x.correct],sec+' '+label)
    assert.ok(remaining.delete(sec),sec)
  }

  const projection=(2*3-4*4)/(3**2+4**2)
  check('0.1',projection*3,-6/5,'-6/5,-8/5')
  close(projection*4,-8/5)
  const position=t=>1+4*t-t*t
  check('1.1',(2*position(2)-position(0)-position(3))/3,5/3,'1,\\ 5/3')
  close((position(3)-position(0))/3,1)
  check('1.2',atan2(2*(4-3)**2,2),PI/4,'从速度反向朝圆心偏')
  check('1.3',120/sqrt(25-9),30,'$30\\,')
  check('2.1',4*(10+2),48,'$48\\,')
  // k/m has time exponent -2.
  check('2.2',1+(-2)/2,0,'$t\\sqrt{k/m}$')
  check('2.3',.5*2**2/(.4*10),.5,'$1/2$')
  check('2.4',3*(10/(3+1)),7.5,'7.5')
  check('2.5',-5*3,-15,'向左 $15')
  check('3.1',.5*4/.2+.5*10,15,'$15\\,')
  check('3.2',(50*2+48*5)/50,6.8,'6.8')
  check('3.3',(10*4-8*5)/10,0,'瞬时静止')
  check('3.4',2**2+2*((6-2)*4/2)/2,12,'\\sqrt{12}')
  check('3.5',3*((1-2)**2-(3-2)**2),0,'$0$，向左')
  check('3.6',1-.25*.8/.6,2/3,'2/3')
  check('3.7',6*(1-2)/(1+2),-2,'$-2\\,')
  check('3.8',840/4200,.2,'0.20')
  check('3.9',(4*20-29)/3,17,'$17\\,')
  check('3.10',1+(2-4)/2,0,'$0$')
  check('4.1',.2*(60+180)/2*2/60*3,2.4,'2.4\\pi')
  check('4.2',.5/(.5+1),1/3,'1/3')
  check('4.3',(2+2)/(2+2*.5**2),8/5,'8/5')
  check('4.4',6**2-2*4*4/2,20,'\\sqrt{20}')
  check('4.5',2*10/(1+1),10,'\\sqrt{10}')
  check('4.6',(2*sin(PI/3)/sin(PI/3))/(sin(PI/6)/sin(PI/6)),2,'$2$')
  check('4.7',(2**2-4**2)/20,-.6,'低 $0.60')
  check('4.8',(1+2)/(1+.5),2,'$2$')
  check('4.9',100*(1-.5*.6**2/(1.25-1)),28,'28\\%')

  check('5.1',1+1,2,'$2F$，指向右上')
  check('5.2',sqrt(2)**(-3),1/(2*sqrt(2)),'1/(2\\sqrt2)')
  check('5.3',(.5**2/.5)/(1/2),1,'$1$')
  check('5.4',1.5-1,.5,'向上，速率 $0.5v$')
  check('5.5',2*(-1/2+1),1,'$K$')
  check('5.6',1-3/3,0,'$0$')
  check('5.7',6/(.04*cos(PI/3)),300,'300')
  check('5.8',cos(PI/3)-cos(2*PI/3),1,'$pE$')
  check('6.1',-5-(-2),-3,'-2,\\ -3')
  check('6.2',3*1,3,'$1$ 和 $3$')
  check('6.3',8*(1/4-1),-6,'-6\\,')
  check('6.4',9*(1/2)/(1+1/2),3,'$3\\,')
  check('6.5',.5*2**2,2,'$2$')
  check('6.6',9*exp(2*log(6/9)),4,'$4\\,')
  check('6.7',.2*30-(-.1)*30,9,'$9\\,')
  check('7.1',(2*PI)/(6*PI),1/3,'1/3')
  check('7.2',5.5+1*(5.5-4.5)/(3-1),6,'6.0')
  check('7.3',(-1)*(0*0-(-1)*1),-1,'纸内')
  check('7.4',1/2/2,1/4,'1/4')
  check('7.5',-cos(PI*2/3),.5,'$BS/2$')
  check('7.6',((1/3)**2),1/9,'1/9')
  check('7.7',((18/2)/(12/2))**2,2.25,'2.25')
  check('7.8',sin(PI/2-PI/3)/sin(PI/2),1/2,'1/2')
  check('7.9',1/5,.2,'1/5')
  check('8.1',-20*(-.003-.003)/.1,1.2,'+1.2')
  check('8.2',(1**2-.5**2)/(.5**2),3,'$3$')
  check('8.3',-.006*(-1-1)/.004,3,'+3')
  check('8.4',-log(1-3/4),log(4),'\\ln4$ 和 $9/16')
  close((1-exp(-log(4)))**2,9/16)
  check('8.5',(.5**4/4)/(1/4),.0625,'1/16')
  check('8.6',8*(Math.min(1,1.5)**2-.5**2),6,'$6\\,')

  check('9.1',(atan2(-8/sqrt(16),-2)+2*PI)/PI,1.25,'5\\pi/4')
  check('9.2',1.2*(0.25+1-0.5),.90,'0.90')
  check('9.3',1+1,2,'$2R$')
  check('9.4',Math.acos(sqrt(1/(3+1)))/(2*PI),1/6,'T/6')
  const firstMinimum=1/(2*(254-250))
  check('9.5',hypot(3+cos(2*PI*4*firstMinimum),sin(2*PI*4*firstMinimum)),2,'0.125\\,\\mathrm s$，$2')
  check('9.6',sqrt(25+9-2*9),4,'$4\\,')
  check('9.7',-sin(Math.acos(.5)),-sqrt(3)/2,'-\\sqrt3')
  check('9.8',(1-cos(PI/2))+sqrt(2)**2/2,2,'逐渐趋近')
  check('10.1',600/(10*200)-600/(15*200),.1,'纵波先到，相隔 $0.10')
  check('10.2',6*(4-5)/12,-.5,'t-\\pi/2')
  check('10.3',(3*.5)**2,9/4,'9/4')
  check('10.4',sqrt(3**2+3**2+2*3*3*cos(-PI/2-3*PI/2)),6,'$6')
  check('10.5',3*340/(4*.50),510,'510')
  check('10.6',740*340/(340+30),680,'680')
  check('10.7',38**2/(380*2),1.9,'-z$，$1.9')
  check('10.8',round(10*log10((4*.5)**2)),6,'$6')
  check('11.1',(1+1)**2*.75+(1-1)**2*.25,3,'3I')
  check('11.2',-.20*1.8/.60,-.6,'下移 $0.60')
  check('11.3',600/(4*1.5*.80),125,'125')
  check('11.4',40*500e-9/(2*.05),.0002,'2.0\\times')
  check('11.5',2**2/.5,8,'$8')
  check('11.6',[1,2,3,4,5].find(m=>m*450%600===0)*450/90000,.02,'0.020')
  check('11.7',Number(20/2<=12)+2*Number(20*650/(500*2)<=12),1,'短波可分辨，长波不可分辨')
  check('11.8',Array.from({length:17},(_,i)=>i-8).filter(k=>abs(k)<5.5&&(k===0||abs(k)%2===1)).length,7,'$7')
  check('11.9',.5*cos(deg(60))**2*cos(deg(-30))**2,3/32,'3/32')
  check('11.10',tan(deg(90-30)),sqrt(3),'$\\sqrt3$，水平')
  check('11.11',.6*3/(4*.020),22.5,'22.5')
  check('11.12',cos(deg(90-2*15))**2,.25,'$I_1/4$')
  check('11.13',[.5,1,2].reduce((a,x)=>10*a+sin(PI*x/2)**2,0),60,'1/2\\to1\\to0')
  check('11.14',1/(1/8-1/16)-1/(1/8-1/24),4,'远离镜头 $4')

  check('12.1',(60+100)*2-100,220,'220')
  check('12.2',sqrt(100/900),1/3,'1/3')
  check('12.3',2*2,4,'4 倍')
  check('12.4',sqrt(500**2-300**2),400,'400')
  check('12.5',2/(3+5),.25,'1/4')
  check('12.6',30*.5/10,1.5,'3/2')
  check('12.7',90*(60/90)**2,40,'$40\\,')
  check('12.8',1/2**2,.25,'四分之一')
  check('12.9',-.2*12/.04*.5,-30,'-30')
  check('12.10',100/(1-.2)-15,110,'110')
  check('13.1',(150-50)*(5-2),300,'300')
  check('13.2',-(90-50)-25,-65,'放热 $65')
  check('13.3',500/(1+1.5),200,'200')
  check('13.4',8**(1-5/3),.25,'1/4')
  check('13.5',100*320/(320-280),800,'800')
  close(500-260,240)
  check('13.6',240/500-(1-360/600),.08,'超过卡诺上限')
  check('13.7',(9-3)/(9-1),.75,'3/4')
  check('13.8',1/2**2,.25,'1/4$ 和 $1/2')
  check('13.9',1.5*log(2)+log(.5),.5*log(2),'\\tfrac12R')
  check('13.10',log((6*5*4/6)/6),log(10/3),'10/3')
  check('13.11',-4*.25*Math.log2(.25),2,'$2$')
  check('14.1',2+2*1-4,0,'$0$，$2\\,')
  check('14.2',.08*2**2,.32,'0.32')
  check('14.3',(-.5-.5)/(1+.25),-.8,'-0.8c')
  check('14.4',-.6/sqrt(1-.6**2)*300/300,-.75,'东灯早 $0.75')
  check('14.5',480/sqrt(1-.6**2),600,'600')
  check('14.6',sqrt((5+8)**2-25),12,'$12\\,')
  check('14.7',1/sin(PI/6)**2,4,'不能，需达到四倍')
  check('14.8',2**(-3),.125,'1/8')
  check('15.1',(800/400)**2,4,'4 倍')
  check('15.2',1.4-.6,.8,'乙大 $0.8')
  check('15.3',(1-cos(deg(120)))/(1-cos(deg(60))),3,'3 倍')
  check('15.4',(.25-1/16)/(1-1/16),.2,'1/5')
  check('15.5',(27.7-12.1)/(5-2),5.2,'5.2')
  check('15.6',40*2**2,160,'160')
  check('15.7',.5/3,1/6,'至少为 $\\hbar/(6s)')
  const probability=x=>x-sin(6*PI*x)/(6*PI)
  check('15.8',probability(2/3)-probability(0),2/3,'2/3')
  check('15.9',2**2*exp(-4)/exp(-2),4*exp(-2),'4e^{-2}')
  check('15.10',3-(4-3),2,'2 个')
  check('15.11',sqrt(1/.64),1.25,'1.25')
  check('15.12',8-3,5,'5')
  check('15.13',sqrt(1-.64),.60,'0.60')
  check('15.14',round(1000*log(.5)/20),-35,'靠近约 $0.035')
  check('15.15',2+(2.2-2)*2**2,2.8,'2.8')
  check('16.1',round(exp(-12/12)*100),37,'37%')
  check('16.2',exp(-2)/exp(-2/2),exp(-1),'$e^{-1}$')
  check('16.3',4**2/(3**2+4**2),16/25,'16/25')
  assert.deepEqual([...remaining],[])
})
