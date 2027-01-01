// Drive each extra chapter 3 reading through its actual link. The control
// sequences and equations below are independent of the instrument modules.
import assert from 'node:assert/strict'
import { mkdirSync,writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { api } from './inquiry-data.mjs'
import { previewRoot } from './inquiry-test-kit.mjs'

const base='http://127.0.0.1:'+(process.env.INQUIRY_PORT||8793)
const out=resolve(previewRoot,'../evidence/book-stations')
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.LECTURE_BROWSER_EXECUTABLE||undefined,
  args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
const jobs=[],reports=[]
const ids=process.argv.slice(2)
for(const w of (process.env.WIDTHS||'1366,320').split(',').map(Number)){
  for(const numeric of [false,true]){
    for(const [key,plan] of Object.entries(api.bookStations)){
      const code=key.slice(9).replace('/','-')
      if(!ids.length||ids.includes(code))jobs.push({key,plan,code,w,numeric})
    }
  }
}
function near(x,y,tol){
  const a=Number.parseFloat(x)
  assert.ok(Number.isFinite(a)&&Math.abs(a-y)<=tol, x+' vs '+y+' (±'+tol+')')
}
async function test({key,plan,code,w,numeric}){
  const [id,n]=key.split('/')
  const touch=w<780
  const p=await browser.newPage({viewport:{width:w,height:touch?620:870},hasTouch:touch,reducedMotion:'reduce'})
  const testId=code+'-'+w+(numeric?'-numbers':'-3d')
  const r={key,w,numeric,steps:[],errors:[]}
  reports.push(r)
  p.setDefaultTimeout(14500)
  p.on('pageerror',e=>r.errors.push(e.message))
  p.on('response',q=>{if(q.status()>=400)r.errors.push(q.status()+' '+q.url())})
  await p.route('**/*',route=>{
    const req=route.request()
    if(new URL(req.url()).origin!==base||!['GET','HEAD'].includes(req.method()))return route.abort()
    return route.continue()
  })
  if(numeric)await p.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(kind,...rest){
      return kind==='webgl2'?null:get.call(this,kind,...rest)
    }
  })
  const tap=async el=>touch?el.tap():el.click()
  const screen=tag=>p.screenshot({path:resolve(out,testId+'-'+tag+'.jpg'),quality:93,timeout:5000})
  const panel=async name=>{
    if(numeric)return
    const button=p.locator('[data-lab-toggle="'+name+'"]')
    if(await button.getAttribute('aria-expanded')==='false')await tap(button)
  }
  const close=async()=>{
    if(!touch||numeric)return
    const active=p.locator('[data-lab-toggle][aria-expanded="true"]')
    if(await active.count())await tap(active.first())
  }
  const field=(name,label)=>numeric?
    p.locator('.numeric-panel label').filter({hasText:label}).locator('input,select'):p.locator('#setting-'+name)
  const set=async(name,label,value)=>{
    await panel('parameters')
    const input=field(name,label)
    await input.scrollIntoViewIfNeeded()
    assert.ok(await input.isVisible(),name)
    if(await input.evaluate(el=>el.tagName)==='SELECT')await input.selectOption(String(value))
    else await input.fill(String(value))
    assert.equal(await input.inputValue(),String(value))
  }
  const preset=async name=>{
    await close()
    await tap(p.locator(numeric?'.numeric-presets':'.thermo-instrument').getByRole('button',{name,exact:true}))
  }
  const read=async label=>{
    await panel('data')
    const values=await p.locator(numeric?'.numeric-panel dl dt':'#readings dt').evaluateAll(nodes=>
      Object.fromEntries(nodes.map(t=>[t.textContent,t.nextElementSibling.textContent])))
    assert.ok(Object.keys(values).length>=6)
    r.steps.push({label,values})
    return values
  }
  const meanSpeed=Math.sqrt(8*8.314462618*300/(Math.PI*.028))
  const flight=(n,d)=>1/(Math.SQRT2*n*1e25*Math.PI*(d*1e-9)**2)
  try{
    await p.goto(base+'/thermodynamics/index.html?mode=read&id='+id+'&page='+n+'#page-'+n,{waitUntil:'domcontentloaded'})
    const block=p.locator('#page-'+n)
    assert.ok((await block.textContent()).includes(plan.task),key+' 课本提示')
    await tap(block.locator('.lab-strip.apparatus .actions a,:scope > .actions a[href*="from=page"]').first())
    await p.locator(numeric?'.numeric-panel dl dt':'#readings dt').first().waitFor({state:'attached'})
    r.path=p.url()
    assert.equal(new URL(p.url()).searchParams.get('lab'),plan.lab)
    assert.equal(await p.locator('#lab-summary').textContent(),plan.summary)
    assert.equal(await p.locator(numeric?'#fallback-message':'#experiment-task').textContent(),plan.task)
    await p.evaluate(()=>document.fonts.ready)
    if(!numeric)assert.ok(await p.locator('[data-experiment-ready] canvas').first().isVisible())
    if(process.env.CAPTURE)await screen('start')
    const first=await read('起始读数')
    r.overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    assert.ok(r.overflow<=1,'横向溢出 '+r.overflow)
    switch(code){
      case '2-21': {
        assert.equal(await field('time','采样时刻').inputValue(),'1')
        const D=(8-2)/(2*(4-1))
        await set('diffusion','扩散系数',D)
        const a=await read('第 1 秒')
        await preset('4 秒')
        const b=await read('第 4 秒')
        await preset('换样本')
        const c=await read('新样本')
        for(const [t,v] of [[1,a],[4,b],[4,c]]){
          near(v['理论方均根位移'],Math.sqrt(2*D*t),.0051)
          near(v['由样本方差估计 D'],Number.parseFloat(v['扣漂移后均方偏差'])*256/(255*2*t),.008)
        }
        assert.notEqual(b['扣漂移后均方偏差'],c['扣漂移后均方偏差'])
        break
      }
      case '2-24': {
        near(first['质心标准误'],Math.sqrt(4/64),.00005)
        await preset('静水 2 s')
        const a=await read('增至 1024 颗')
        near(a['质心标准误'],Math.sqrt(4/1024),.00005)
        await preset('下一组')
        const b=await read('换组')
        assert.equal(a['质心标准误'],b['质心标准误'])
        assert.notEqual(a['质心 · 样本'],b['质心 · 样本'])
        break
      }
      case '3-3': {
        near(first['上棒温度'],60-40*.25,.01)
        await preset('右侧测温')
        const b=await read('右测点')
        near(b['上棒温度'],60-40*.75,.01)
        near(b['上棒热流率'],-400*1e-4*(30-50)/(.75-.25),.005)
        await set('left','左端温度',20)
        await set('right','右端温度',60)
        const c=await read('交换热源')
        near(c['上棒热流率'],-1.6,.005)
        near(c['下棒热流率'],0,.005)
        break
      }
      case '3-18': {
        const power=(80-20)/(.2+.1+.4)
        near(first['稳态热流率'],power,.0051)
        near(first['探头温度'],80-.2*power,.0051)
        await set('face','正好在接缝时','right')
        const b=await read('界面右侧')
        near(b['探头温度'],20+.4*power,.0051)
        near(b['接触温差'],.1*power,.0051)
        await preset('A 接 B')
        const c=await read('去掉接触热阻')
        near(c['稳态热流率'],100,.005)
        near(c['接触温差'],0,.005)
        break
      }
      case '4-25': {
        assert.equal(await field('offset','碰撞参数').inputValue(),'0.42')
        assert.equal(await field('gas','改变哪一方').inputValue(),'trace')
        assert.match(first['相对速度偏折'],/错过/)
        near(first['平均自由程'],1e9*flight(2.5,.35),.0051)
        for(const [action,density] of [['只改 A',2.5],['密度减半',1.25]]){
          await preset(action)
          const b=await read(action)
          near(b['靶球直径'],.35,.001)
          near(b['接触距离 R'],(.35+.7)/2,.0001)
          near(b['相对速度偏折'],2*Math.acos(.42/.525)*180/Math.PI,.051)
          near(b['平均自由程'],1e9*flight(density,.525),.0051)
          const power=density===2.5?10:9
          assert.ok(b['单粒子碰撞频率'].includes(power===10?'×10¹⁰':'×10⁹'))
          near(b['单粒子碰撞频率'],meanSpeed/flight(density,.525)/10**power,.00051)
        }
        break
      }
      case '5-3':
      case '5-16': {
        const pair=code==='5-16'
        const survivors=v=>Number.parseInt(v['幸存数 / 入射数'])
        near(first['理论透过率'],100*Math.exp(-1),.0051)
        assert.ok(first['幸存数 / 入射数'].endsWith('/ 4096'))
        await preset(pair?'x=4 · λ=4':'x=4 · λ=2')
        const b=await read('移远计数屏')
        near(b['理论透过率'],100*Math.exp(pair?-1:-2),.0051)
        near(b['无碰撞比例'],100*survivors(b)/4096,.0051)
        if(pair){
          assert.equal(survivors(b),survivors(first))
          await preset('换一束')
          const c=await read('换束')
          assert.notEqual(survivors(b),survivors(c))
          assert.equal(b['理论透过率'],c['理论透过率'])
        }else assert.ok(survivors(b)<survivors(first))
        break
      }
      case '6-23': {
        const D=flight(2.4,.35)*meanSpeed/3,rho=2.4e25*.028/6.02214076e23
        near(first['质量密度'],rho,.000051)
        near(first['扩散系数'],D*1e6,.00051)
        near(first['黏度 η'],D*rho*1e6,.00051)
        near(first['热导率 κ'],D*rho*1e3*(5*8.314462618)/(.028*2),.00051)
        await preset('密度减半')
        const b=await read('交叉复核')
        near(b['扩散系数'],2*D*1e6,.00051)
        assert.equal(b['黏度 η'],first['黏度 η'])
        break
      }
      case '6-25': {
        const lambda=1e6*flight(1.2,.35)
        near(first['平均自由程'],lambda,.000051)
        near(first['斜率 2D'],2*lambda*meanSpeed/3,.0051)
        for(const gap of [1,.1]){
          await set('gap','板间隙',gap)
          const b=await read('板间隙 '+gap)
          near(b['克努森数 Kn'],lambda/gap,.000051/gap)
          assert.equal(b['平均自由程'],first['平均自由程'])
          assert.equal(b['斜率 2D'],'—')
          assert.equal(b['扩散系数'],'需考虑壁面')
        }
        break
      }
      default: throw Error('缺少该实验的独立检查 '+code)
    }
    if(!numeric){
      await panel('parameters')
      await tap(p.locator('#reset-parameters'))
      assert.deepEqual(await read('重置参数'),first)
      await close()
    }else {
      await p.reload({waitUntil:'domcontentloaded'})
      await p.locator('.numeric-panel dt').first().waitFor()
      assert.deepEqual(await read('重开读图实验'),first)
    }
    const back=p.locator('.experiment-navigation a').filter({hasText:'返回推导'})
    const target=new URL(await back.getAttribute('href'),base)
    assert.equal(target.searchParams.get('id'),id)
    assert.equal(target.hash,'#page-'+n)
    await tap(back)
    await block.waitFor()
  }catch(e){
    r.errors.push(String(e.stack).slice(0,650))
    await screen('issue').catch(()=>{})
    console.log(testId,r.errors[0].slice(0,190))
  }finally{
    await p.close()
    writeFileSync(resolve(out,testId+'.json'),JSON.stringify(r,null,2)+'\n')
  }
}
try{
  await Promise.all(Array.from({length:Number(process.env.WALKERS||2)},async()=>{
    while(jobs.length)await test(jobs.shift())
  }))
}finally{await browser.close()}
const summary={visits:reports.length,measurements:reports.flatMap(r=>r.steps).length,
  errors:reports.flatMap(r=>r.errors).length}
console.log(summary)
if(summary.errors||!reports.length)process.exitCode=1
