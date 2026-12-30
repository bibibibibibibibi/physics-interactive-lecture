import {setup,range,mode,row,fallback} from './td-instruments.js'
import {randomSequence,scientific} from './td-gas-bench.js'
import {marks,dialKnob,pct} from './td-kinetics.js'
import {batches,newBatch,lit} from './td-transport-bench.js'
import {camera,keys,base,move,tap,clean} from './td-first-law-bench.js'

export function combinations(n,m){
  if(m<0||m>n)return 0n
  let count=1n
  for(let i=1;i<=Math.min(m,n-m);i++)count=count*BigInt(n+1-i)/BigInt(i)
  return count
}
const binom=[1,4,6,4,1]
const all=Array.from({length:16},(_,i)=>i)
const pattern=n=>n.toString(2).padStart(4,'0')
const left=n=>pattern(n).split('1').length-1

// Keep the seed in the saved controls. Changing j or paging through photos
// never redraws the sample. The short batch is the prefix of the long one.
export function countingState({sample,batch,bias,photo,bin}){
  const p=Number(bias),enumerate=sample==='all'
  const random=randomSequence([50676,50789,50902,50116][Number(batch)])
  const photos=enumerate?all:Array.from({length:+sample},()=>{
    let mask=0
    for(let k=0;k<4;k++)mask=2*mask+Number(random()<p)
    return mask
  })
  const bits=pattern(photos[photo]),shown=left(photos[photo]),j=bin==='auto'?shown:Number(bin)
  const counts=[0,0,0,0,0]
  for(const n of photos)counts[left(n)]++
  const weight=k=>p**k*(1-p)**(4-k)
  const theory=binom.map((ways,k)=>ways*weight(k))
  const frequency=counts.map((n,k)=>enumerate?n*weight(k):n/photos.length)
  return {bits,shown,j,weight:weight(shown),counts,ways:binom[j],theory,frequency,n:photos.length,enumerate,
    list:all.filter(x=>left(x)===j).map(pattern)}
}
const total=combinations(361,16)
const boardCounts=Array.from({length:17},(_,m)=>{
  const inside=combinations(16,m),outside=combinations(345,m)
  const ways=inside*outside
  return {inside,outside,ways,logI:Math.log(Number(inside)),logO:Math.log(Number(outside)),
    entropy:Math.log(Number(ways)),probability:Number(ways)/Number(total)}
})
function shuffle(cells,random){
  for(let i=cells.length-1;i>0;i--){
    const k=Math.floor(random()*(i+1)),a=cells[k]
    cells[k]=cells[i];cells[i]=a
  }
  return cells
}
export function boardState({m,batch}){
  const random=randomSequence(581+dice(batch)),inner=[],outer=[]
  for(let x=0;x<19;x++)for(let y=0;y<19;y++){
    const target=x>=7&&x<=10&&y>=7&&y<=10?inner:outer
    target.push([x,y])
  }
  const stones=shuffle(inner,random).slice(m).concat(shuffle(outer,random).slice(0,m))
  return {...boardCounts[m],stones,mean:16*345/361}
}
const dice=batch=>Number(batch)*1709
const next=v=>v.sample==='all'?{photo:(v.photo+1)%16,bin:'auto'}:newBatch(v)
function consolePanel(b,caption){
  const x=1.544
  b.box(1.189,2.529,.849,x,.038,-.037,b.enamel)
  b.support(x,-1.197,0)
  for(const d of [-1,1])for(const t of [-1,1])b.bolt(x+d*.511,.056+t*1.137,.397)
  const top=b.screen(.956,.584,x,.759,.457)
  const lower=b.screen(.956,.536,x,-.002,.457)
  const knob=dialKnob(b,x,-.735,.419)
  marks(b,caption,x,-1.068,.401,.827,.161)
  return {top,lower,knob}
}
function photoRig(b){
  const {box,cylinder,chrome,brass,steel,enamel}=b
  base(b,0,-1.316,0,4.391,1.243)
  const panel=consolePanel(b,'照片序号')
  const board=b.group('按编号记录左右')
  box(2.857,2.555,.328,-.688,.029,-.081,enamel,board)
  box(2.721,2.43,.048,-.688,.029,.094,b.paint(0x364649),board)
  box(.04,1.729,.085,-.688,.374,.163,brass)
  marks(b,'左  1',-1.371,1.074,.142,.827,.197)
  marks(b,'右  0',-.008,1.074,.142,.827,.197)
  const tokens=[],bins=[]
  for(let n=0;n<4;n++){
    const y=.764-.342*n
    cylinder(.025,2.392,-.687,y,.193,chrome,'x')
    for(const d of [-1,1])cylinder(.13,.028,-.687+d*.684,y,.154,steel,'z')
    const token=b.group('编号 '+(n+1))
    cylinder(.157,.119,0,0,0,brass,'z',token)
    const dot=lit(b,0x37c8e6)
    cylinder(.14,.14,0,0,0,dot,'z',token)
    b.label(.24,.243,0,0,.076,token).draw((ctx,w,h)=>{
      ctx.fillStyle='#132237';ctx.font='bold '+h*.868+'px system-ui'
      ctx.fillText(n+1,w/2,h/2)
    })
    token.position.set(0,y,.272)
    tokens.push({token,dot})
  }
  for(let i=0;i<=4;i++){
    const x=-1.757+i*.534
    const key=b.group('选择左侧 '+i+' 枚')
    box(.451,.581,.118,x,-.839,.15,b.dark,key)
    const fill=box(.363,1,.065,x,-1.0,.237,b.paint(0xe6ad5a),key)
    marks(b,'j = '+i,x,-1.068,.284,.435,.16,key)
    bins.push({key,fill})
  }
  return {
    connect(api){
      move(api,panel.knob,'photo','照片序号','横拖逐张查看前十六张照片')
      bins.forEach(({key},i)=>tap(api,key,'查看 '+i+' 枚','再次点击跟随照片',v=>({bin:v.bin===String(i)?'auto':String(i)})))
      tokens.forEach(({token},i)=>tap(api,token,'编号 '+(i+1),'翻转该枚并在枚举中定位',v=>({
        sample:'all',photo:parseInt(countingState(v).bits,2)^(8>>i),bin:'auto'})))
    },
    set(v,s){
      tokens.forEach(({token,dot},i)=>{
        const isLeft=s.bits[i]==='1'
        token.position.x=-.687+(isLeft?-1:1)*.684
        dot.color.set(isLeft?0x50e2f3:0xff956a)
      })
      bins.forEach(({fill},i)=>{
        const h=Math.max(.012,s.frequency[i]*.397)
        fill.scale.y=h;fill.position.y=-.971+h/2
        fill.material.color.set(i===s.j?0xfaba5c:0x48c4de)
        fill.material.emissive.set(i===s.j?0xaa570e:0x016478)
      })
      panel.knob.rotation.z=-v.photo/15*4.75
      panel.top('照片 '+v.photo,s.bits)
      panel.lower((s.enumerate?'加权':'频率')+'  j = '+s.j,pct(s.frequency[s.j],2))
    },
  }
}
function gridRig(b){
  base(b,0,-1.419,0,4.45,1.443)
  const panel=consolePanel(b,'移出枚数')
  const board=b.group('19 × 19 个落点')
  board.position.set(-.695,.052,.076)
  board.rotation.x=-.16
  b.box(2.925,2.925,.184,0,0,-.109,b.enamel,board)
  b.support(-1.703,-1.166,-.089);b.support(.345,-1.166,-.089)
  const pitch=.143
  b.label(2.86,2.86,0,0,0,board).draw((c,w,h)=>{
    const d=w/20
    c.fillStyle='#e7b56a';c.fillRect(0,0,w,h)
    c.fillStyle='#99d5c7';c.fillRect(7.5*d,8.5*d,4*d,4*d)
    c.strokeStyle='#724525';c.lineWidth=w*.0024
    for(let i=1;i<=19;i++){
      c.beginPath();c.moveTo(i*d,d);c.lineTo(i*d,h-d)
      c.moveTo(d,i*d);c.lineTo(w-d,i*d);c.stroke()
    }
    c.strokeStyle='#087869';c.lineWidth=w*.006;c.strokeRect(7.5*d,8.5*d,4*d,4*d)
    for(const x of [4,10,16])for(const y of [4,10,16]){
      c.beginPath();c.arc(x*d,y*d,4.3,0,Math.PI*2);c.fillStyle='#704220';c.fill()
    }
  })
  const material=b.paint(0x162535)
  const stones=all.map(()=>{
    const pebble=b.mesh(new b.T.SphereGeometry(.0625,24,16),material,0,0,0,board)
    pebble.scale.z=.514
    return pebble
  })
  return {
    connect(api){
      move(api,panel.knob,'m','移出枚数','改变中央空位数')
      tap(api,board,'落点图','保留移出数，换一种占位',newBatch)
    },
    set(v,s){
      stones.forEach((pebble,i)=>{
        const [x,y]=s.stones[i]
        pebble.position.set((x-9)*pitch,(y-9)*pitch,.032)
      })
      panel.knob.rotation.z=-4.712*v.m/16
      panel.top('内区 / 外区',(16-v.m)+' / '+v.m)
      panel.lower('S / k',clean(s.entropy,3))
    },
  }
}

const fair={batch:'0',photo:0,bias:'0.5',bin:'2'}
const photos=setup({
  id:'td-lattice',title:'编号棋子与宏观计数',camera,legend:keys('落在左侧','所选枚数栏','落在右侧'),
  task:'从 0000 逐张翻到 1111。点选 j = 2 的槽，比较枚举权重与抽样频率。保持同一批次，先看 16 次，再看 1024 次。更换批次，检查偏差方向是否相同。',
  model:'四枚编号棋子独立投放，左记 1。枚举按每张照片的实际概率加权，抽样按出现次数计频率。随机批次可复现，照片窗只回看每批前 16 张。点棋子切回枚举并翻转那一位。',
  controls:[mode('sample','观察方式',[['all','逐张枚举'],['16','随机 16 次'],['1024','随机 1024 次']]),
    mode('bias','每枚落左概率',[['0.5','1/2'],['0.75','3/4']]),mode('bin','统计哪一栏',[['auto','跟随照片'],...binom.map((_,i)=>[String(i),i+' 枚在左'])]),
    range('photo','照片编号（从 0 起）',0,15,1,0,'',0),mode('batch','样本批次',batches)],
  calculate:countingState,chart:{title:'按左侧枚数分组',xTicks:[0,1,2,3,4],yTicks:[0,.2,.4,.6,.8,1],discrete:true,
    xLabel:'左侧枚数 j',yLabel:'概率或频率',legend:['理论','枚举权重或频率'],note:'左、右两根细柱对应同一个整数。移动照片时保留原来的整批结果。'},
  equation:'P(j) = C(4,j) pʲ (1−p)⁴⁻ʲ',hint:'点棋子换位置，点槽选栏，旋钮翻照片',
  labels:['照片','所选栏理论','枚举或频率'],
  presets:[['枚举',{...fair,sample:'all',bin:'auto'}],['两左',{...fair,sample:'all',photo:3}],
    ['16 次',{...fair,sample:'16'}],['1024 次',{...fair,sample:'1024'}],['偏置',{...fair,sample:'all',bias:'0.75',bin:'3',photo:7}]],
  slider:{max:15,step:1,title:'照片序号',move:photo=>({photo})},action:['翻页或重抽',next],
  read:(v,s)=>[row('所选栏理论概率',pct(s.theory[s.j],3),true),row('观测栏 j',s.j+' 枚'),row('照片位串',s.bits),row('照片落左数',s.shown+' 枚'),row('这一张的概率',pct(s.weight,4)),
    row('本栏不同照片数',s.ways+' 张'),row('本栏计数 / 总数',s.counts[s.j]+' / '+s.n),row('枚举权重或频率',pct(s.frequency[s.j],3)),
    row('与理论之差',clean(s.frequency[s.j]-s.theory[s.j],5)),row('五栏计数',s.counts.join(' · '))],
  dial:(v,s)=>({indicators:[s.bits,pct(s.theory[s.j],2),pct(s.frequency[s.j],2)],detail:'左 '+s.shown+' 枚 · 统计 j = '+s.j,offset:v.photo,
    position:'照片 '+v.photo+' / 15',x:s.j,cursor:'j = '+s.j,curves:[x=>s.theory[x],x=>s.frequency[x]]}),create:photoRig,
})
const countText=n=>n<1000000000n?String(n):scientific(Number(n),5)
const board=setup({
  id:'td-lattice',title:'十六枚棋子的占位计数',camera,legend:keys('中央 16 点','外区 345 点','棋盘刻线'),
  task:'从中央方框移出一枚，再移出两枚，分别记录内外区的组合数。比较移出 15 枚与 16 枚的总计数，点棋盘更换同一宏观态的占位图。',
  model:'19 × 19 个交点，框内 4 × 4。16 枚相同棋子每点至多一枚。内区选空位、外区选落点。所有占位图等概率，总数 C(361,16)。图中每个示例只是一种具体占位。',
  controls:[range('m','移出中央的枚数',0,16,1,2,'枚',0),mode('batch','占位示例',batches)],
  calculate:boardState,chart:{title:'内外区的计数',xTicks:[0,4,8,12,16],yTicks:[0,16,32,48,64],discrete:true,
    xLabel:'移出枚数 m',yLabel:'对数计数',legend:['两区合计','仅计外区'],note:'两柱的高度差等于中央空位组合数的自然对数。中央全满与全空时差值才为零。'},
  equation:'Ω = C(16,m) C(345,m)',hint:'横拖旋钮移出棋子，点棋盘换一种占位',
  labels:['内区 ln Ω','外区 ln Ω','总 S / k'],
  presets:[0,1,2,15,16].map(m=>[m+' 枚',{m}]),
  slider:{max:16,step:1,title:'移出枚数',move:m=>({m})},action:['换落点',newBatch],
  read:(v,s)=>[row('总 S / k',clean(s.entropy,4),true),row('内区空位选法',countText(s.inside)),row('外区落点选法',countText(s.outside)),
    row('总占位图数',countText(s.ways)),row('内区对数',clean(s.logI,4)),row('外区对数',clean(s.logO,4)),
    row('该宏观态概率',s.probability<1e-5?scientific(s.probability,4):pct(s.probability,4)),row('平均移出',clean(s.mean,3)+' 枚')],
  dial:(v,s)=>({indicators:[s.logI,s.logO,s.entropy].map(n=>clean(n,3)),detail:'中央 '+(16-v.m)+' 枚 · 外区 '+v.m+' 枚',offset:v.m,position:'移出 '+v.m+' 枚',
    x:v.m,cursor:'m = '+v.m,curves:[x=>boardCounts[x].entropy,x=>boardCounts[x].logO]}),create:gridRig,
})
export const arrange=key=>key==='board'?board:photos
export default photos
export const showFallback=(element,key)=>fallback(element,arrange(key))
