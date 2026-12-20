// Run against the classroom site. Exercise actual pointer input and confirm that
// the simulation and its parameter pane stay in sync, including with panels closed.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { labExperiments } from '../public/labs/lab-experiments.js';

const origin = process.env.LAB_ORIGIN || 'http://127.0.0.1:8787';
const out = new URL('../../work/classroom/verification/instruments/',import.meta.url).pathname;
const entries = {
  'michelson-interferometer': [['微分头','displacement',56,0],['M₁ 镜架','tiltX',34,-24]],
  'polarization-waveplates': [['起偏器','inputAngle',37,0],['波片快轴','plateAxis',40,3],['检偏器','analyzerAngle',40,5]],
  'birefringence': [['起偏器','inputAngle',34,0],['晶片方位','azimuth',42,5]],
  'hydrogen-orbitals': [['密度截面','sliceY',-35,16],['密度截面','view',0,0],['取点探针','probeX',41,14]],
  'circular-aperture-diffraction-3d.html': [['光阑','#rD',40,0],['观察屏','#rF',56,0]],
  'angular-momentum-conservation-3d.html': [['右手配重','#s-r',-56,0]],
  'angular-momentum-conservation': [['配重 A','#angular-radius',45,0]],
  'gauss-law': [['点电荷 q','offset',48,0]],
  'magnetic-helix': [['磁场 B','field',0,-34]],
  'geomagnetic-mirror': [['赤道俯仰角','pitch',31,0]],
  'gyroscope-precession': [['轴端','tilt',0,-48]],
  'displacement-current': [['右极板','distance',38,0]],
  'equipotential-surfaces': [['电势探针','x',35,0]],
  'electrostatic-induction': [['接地开关','ground',0,0]],
  'doppler-mach-cone': [['观察者','observer',-32,8]],
  'foucault-pendulum': [['选址','latitude',0,22]],
  'thermodynamic-zeroth-law': [['试样 A','@接触方式',0,0]],
  'gas-kinetic-theory': [['端壁 B','volume',-32,0]],
  'molecular-speed-distribution': [['选速电机','rpm',0,-34]],
  'thermodynamic-first-law': [['活塞','@体积尺读数（0.01 L）',0,36]],
  'carnot-heat-engine': [['高温热源','hotTemperature',0,-32]],
  'andrews-isotherms': [['活塞','@模型摩尔体积',0,32]],
};
for (const {id} of labExperiments) assert.ok(entries[id], 'Missing direct control test: ' + id);
const requested = process.argv.slice(2).filter(x=>!x.startsWith('--'));
const mobile = process.argv.includes('--touch');
const raw = process.argv.includes('--raw');
const mode = (mobile?'touch':'mouse') + (raw?'-direct':'-guided');
await mkdir(out,{recursive:true});
const browser = await chromium.launch({
  ...(process.env.CHROMIUM_PATH ? { executablePath:process.env.CHROMIUM_PATH } : {}),
  args:['--enable-unsafe-swiftshader'],
});
let failures=0, count=0;
for (const [id, actions] of Object.entries(entries)) {
  if (requested.length && !requested.includes(id)) continue;
  const standalone = id.endsWith('.html');
  const page = await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:920},
    deviceScaleFactor:1, isMobile:mobile, hasTouch:mobile});
  page.setDefaultTimeout(8000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',r=>{ if(r.status()>=400) errors.push(r.url()+' '+r.status()); });
  const cdp = mobile && await page.context().newCDPSession(page);
  const shot = out + id + '-' + mode;
  async function read(key) {
    if (key.startsWith('@')) return page.locator('#readings dt').evaluateAll((rows,k)=>rows.find(r=>r.textContent===k)?.nextElementSibling.textContent,key.slice(1));
    return page.locator(key.startsWith('#') ? key : '#setting-'+key).inputValue();
  }
  async function gesture(x,y,dx,dy) {
    const touch=(type,t)=>cdp.send('Input.dispatchTouchEvent',{type, touchPoints:type==='touchEnd'?[]:[{x:x+dx*t,y:y+dy*t}]});
    if (mobile) await touch('touchStart',0);
    else { await page.mouse.move(x,y); await page.mouse.down(); }
    if(dx || dy) {
      if (mobile) for(const t of [.35,.7,1]) await touch('touchMove',t);
      else await page.mouse.move(x+dx,y+dy,{steps:4});
    }
    if (mobile) await touch('touchEnd');
    else await page.mouse.up();
  }
  try {
    const route=standalone?id+(id.startsWith('angular-')?'?r=0.8':''):'experiment-3d.html?lab='+id+(id==='angular-momentum-conservation'?'&scene=rig&view=apparatus':'');
    await page.goto(origin+'/labs/'+route,{waitUntil:'domcontentloaded'});
    const toggle = page.locator('.instrument-toggle');
    await toggle.waitFor({timeout:15000});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal page overflow');
    if (id==='angular-momentum-conservation-3d.html') await page.locator('#btn-pause').click();
    await toggle.click();
    await page.screenshot({path:shot+'.png'});
    for (const [name,key,dx,dy] of actions) {
      const button=page.getByRole('button',{name:new RegExp('^'+name+'，')});
      await button.waitFor();
      const rect = await button.boundingBox();
      let x=rect.x+rect.width/2, y=rect.y+rect.height/2;
      if (raw) {
        const grip = await button.evaluate(el => {
          const origin=new DOMMatrix(getComputedStyle(el.previousElementSibling).transform);
          const stage=el.parentElement.getBoundingClientRect();
          return { x:stage.left + origin.e, y:stage.top + origin.f };
        });
        x=grip.x; y=grip.y;
        await toggle.click();
        if (!mobile) {
          let found=false;
          for (const [u,v] of [[0,0],[0,10],[0,-12],[14,0],[-14,0],[0,22],[0,-24],[28,0],[-27,0],[14,15],[-14,15]]) {
            await page.mouse.move(x+u,y+v);
            if (await page.evaluate(() => document.querySelector('.instrument-tip:not([hidden]) strong')?.textContent)===name) {
              x+=u; y+=v; found=true; break;
            }
          }
          assert.ok(found, 'No direct target for '+name);
        }
      }
      const before = await read(key);
      assert.notEqual(before,undefined,'Missing reading '+key);
      await gesture(x,y,dx,dy);
      await page.waitForTimeout(100);
      const after = await read(key);
      assert.notEqual(after,before,name+' failed to change '+key+' ('+before+')');
      if (name === '活塞' && dy > 0) {
        assert.ok(parseFloat(after) < parseFloat(before),'pushing piston down should reduce volume');
      }
      assert.equal(await page.locator('.instrument-held').count(),0,'capture stuck');
      if (raw) await toggle.click();
      console.log(mode,id,name,before,'→',after);
      count++;
    }
    if (id === 'circular-aperture-diffraction-3d.html') {
      await page.locator('#probe-toggle').click();
      assert.ok(await toggle.isHidden(),'grips visible in measurement view');
      await page.locator('#probe-toggle').click();
      await toggle.waitFor();
    }
    if (id === 'michelson-interferometer') {
      const value = await read('displacement');
      const stage = await page.locator('#scene3d').boundingBox();
      const leader = page.getByRole('button',{name:/^微分头，/});
      const anchor = () => leader.evaluate(el=>el.previousElementSibling.style.transform);
      const before = await anchor();
      await gesture(stage.x+30,stage.y+stage.height*.34,48,12);
      await page.waitForFunction(old=>document.querySelector('[aria-label^="微分头，"]').previousElementSibling.style.transform!==old,before);
      if (!mobile) await page.mouse.wheel(0,-60);
      await page.locator('[aria-label="还原视角"]').click();
      assert.equal(await read('displacement'),value,'camera movement changed the micrometer');
      const reset = page.locator('#reset-parameters');
      if (!await reset.isVisible()) await page.locator('[data-lab-toggle="parameters"]').click();
      await reset.click();
      assert.equal(Number(await read('displacement')),0);
      assert.equal(Number(await read('tiltX')),0.14);
      assert.equal(Number(await read('tiltY')),0.04);
      console.log(mode,id,'camera and reset passed');
    }
    assert.deepEqual(errors,[]);
  } catch (e) {
    failures++;
    console.error('FAIL',mode,id,String(e).slice(0,300),errors);
    await page.screenshot({path:shot+'-failed.png'}).catch(()=>{});
  } finally { await page.close(); }
}
await browser.close();
console.log(mode,count,'gestures passed,',failures,'failed cases');
if (failures) process.exitCode=1;
