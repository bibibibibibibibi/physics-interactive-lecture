// Orthographic diagram. All radii and separations are apparent angles in solar radii.
// The Moon's apparent radius exceeds the Sun's by 4% in this central transit.
const lunarRadius = 1.04
const innerContact = lunarRadius - 1
const outerContact = lunarRadius + 1
const tau = Math.PI * 2
const axis = -.66
const vx = -Math.cos(axis), vy = -Math.sin(axis)

// Allocate more of the scrubber to totality. This is not a clock.
export function eclipsePhase(value: number) {
  const t = (value - 500) / 500
  const a = Math.abs(t)
  const d = a < .16 ? innerContact * a / .16 : innerContact + (outerContact - innerContact) * ((a - .16) / .84) ** 1.45
  const label = value === 0 ? '初亏' : value === 1000 ? '复圆'
    : value === 420 ? '食既' : value === 580 ? '生光'
    : value === 500 ? '食甚' : a < .16 ? '全食' : '偏食'
  const direction = t < 0 ? -1 : 1
  return { d, label, dx: direction*vx, dy: direction*vy }
}

// Invert the diagram's nonlinear time scale so the Moon follows the pointer.
export function dragPhase(value: number, deltaX: number, deltaY: number) {
  const start = eclipsePhase(value).d * Math.sign(value - 500)
  const projected = start + deltaX*vx + deltaY*vy
  const d = Math.min(outerContact, Math.abs(projected))
  const a = d < innerContact ? .16*d/innerContact : .16+.84*((d-innerContact)/(outerContact-innerContact))**(1/1.45)
  return Math.round(500 + Math.sign(projected)*500*a)
}

function randomSequence(seed: number) {
  return () => {
    seed = Math.imul(1664525, seed) + 1013904223 | 0
    return (seed >>> 0) / 4294967296
  }
}

function layer(width: number, height = width) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width)
  canvas.height = Math.round(height)
  return canvas.getContext('2d')!
}

function halo(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const fill = c.createRadialGradient(x, y, 0, x, y, r)
  fill.addColorStop(0, color)
  fill.addColorStop(1, 'transparent')
  c.fillStyle = fill
  c.fillRect(x-r, y-r, r*2, r*2)
}

// Cache the granular photosphere and the coronal streamers on one plate.
// The latter use curved paths in polar coordinates, with noise on multiple scales.
function makeSun(size: number) {
  const c = layer(size)
  const image = c.createImageData(size, size)
  const pixels = image.data
  const random = randomSequence(164)
  const table = Float32Array.from({length: 8192}, () => random() - .5)
  function noise(x: number) {
    const i = Math.floor(x)
    const f = x - i
    const n = table[i & 8191]
    return n + (table[(i+1) & 8191] - n) * f*f*(3 - 2*f)
  }
  const radius = size/7
  for (let j = 0; j < size; j++) {
    const y = (j - size/2)/radius
    for (let i = 0; i < size; i++) {
      const x = (i - size/2)/radius
      const r = Math.sqrt(x*x + y*y)
      if (r > 3.48) continue
      const k = (j*size + i)*4
      const theta = Math.atan2(y, x)
      const grain = random() - .5
      if (r < 1) {
        const detail = grain*31 + 12*noise(x*42 + 9*noise(y*69)) + 21*noise(y*62 + 11*noise(x*80))
        const mu = Math.sqrt(1-r*r)
        // White light, with a slightly warmer, dimmer limb.
        pixels[k] = 178 + mu*70 + detail
        pixels[k+1] = 170 + mu*75 + detail
        pixels[k+2] = 165 + mu*78 + detail
        pixels[k+3] = 255
        continue
      }
      const u = r - 1
      const a = theta + Math.sin(theta*2 + .57)*u*.31
        + Math.sin(theta*5 + 1.18)*(.065 - .065*Math.exp(-u*4))
      // Sample periodic angular coordinates so there is no join at ±π.
      const p = Math.sin(a)*33 + 85
      const q = Math.cos(a)*33 + 181
      const plume = .44 + .35*Math.cos(a*2+.5) + .22*Math.cos(5*a-1.6)
      const strands = .85*noise(p*.42) + .61*noise(q*.63) + .65*noise(p*2.8 + q)
        + .42*noise(q*6.8 + p*2.3) + .3*noise(p*15-q*7) + .31*noise(q*26 + p*18)
      const flame = Math.exp(strands*.95 + .33*plume)
      const distance = Math.max(0,u-.025)
      const rays = flame*(.58*Math.exp(-distance*4.9) + .18*Math.exp(-distance*(2.6 - 1.4*plume)))
      const light = rays + .8*Math.exp(-u*29) + 1.55*Math.exp(-u*89)
      const rim = Math.exp(-u*17)*(.5+noise(p*13 + q*9))
      const dust = grain * (Math.min(1,light)*15 + 4)
      pixels[k] = 168*light + 67*rim + dust
      pixels[k+1] = 202*light + 20*rim + dust
      pixels[k+2] = 246*light + dust
      pixels[k+3] = 255*Math.min(1, (3.48-r)*1.6)
    }
  }
  c.putImageData(image,0,0)
  return c.canvas
}

export function eclipseScene(width: number, height: number, dpr: number, previousSun?: HTMLCanvasElement) {
  const sky = layer(width*dpr,height*dpr)
  sky.scale(dpr,dpr)
  const mobile = width <= 700
  const cx = width/2 + (mobile ? 0 : Math.min(width*.215,323))
  const cy = height * (mobile ? .478 : .463)
  const radius = Math.min(height*(mobile ? .265 : .289),width*(mobile ? .226 : .167))
  const random = randomSequence(811)
  // Preserve the texture across resizes and when expanding the explanation.
  const size = Math.min(1440,Math.ceil(radius*dpr*7/128)*128)
  const sun = previousSun && previousSun.width >= size ? previousSun : makeSun(size)
  sky.fillStyle = '#060a15'
  sky.fillRect(0,0,width,height)
  sky.globalCompositeOperation = 'lighter'
  halo(sky,cx,cy,4.5*radius,'#122559')
  halo(sky,cx-radius*2,cy+radius,3.8*radius,'#072456')
  halo(sky,cx+radius*2,cy-radius,3.4*radius,'#251b55')
  for (let n=0;n<width*height/610;n++) {
    const x = random()*width, y = random()*height
    const power = random()**5
    const intensity = mobile ? 1 : Math.min(1, .2 + .8*x/cx)
    sky.fillStyle = 'rgba(224,236,255,' + intensity*(.11+power*.66) + ')'
    const size = random()*.39+.22 + power*.45
    sky.beginPath()
    sky.arc(x,y,size,0,tau)
    sky.fill()
    if (power>.96) halo(sky,x,y,4,'#7093db66')
  }
  return { sky: sky.canvas, sun, width, height, cx, cy, radius }
}

export function paintEclipse(ctx: CanvasRenderingContext2D, scene: ReturnType<typeof eclipseScene>, value: number, drift: number) {
  const { sky, sun, width, height, cx, cy, radius } = scene
  const { d, dx, dy } = eclipsePhase(value)
  ctx.drawImage(sky,0,0,width,height)
  ctx.save()
  ctx.translate(cx,cy)
  ctx.scale(radius,radius)
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = .28 + .72*Math.exp(-Math.max(0,d-innerContact)*5)
  ctx.drawImage(sun,-3.5,-3.5,7,7)
  // Keep the scattered light behind the solar disk to preserve its surface texture.
  const exposed = Math.min(1,Math.max(0,d-innerContact)*5)
  if (exposed) {
    ctx.globalAlpha = .7*exposed
    halo(ctx,-dx*.65,-dy*.65,2.1,'#9abfff75')
  }
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
  ctx.save()
  ctx.beginPath()
  ctx.arc(0,0,1,0,tau)
  ctx.clip()
  ctx.drawImage(sun,-3.5,-3.5,7,7)
  ctx.restore()
  // Translate the lunar disk along the transit axis.
  ctx.save()
  ctx.translate(dx*d,dy*d)
  const surface = ctx.createRadialGradient(0,.1,.05,0,0,lunarRadius)
  surface.addColorStop(0,'#030611')
  surface.addColorStop(.84,'#040717')
  surface.addColorStop(.995,'#10172d')
  surface.addColorStop(1,'#394877')
  ctx.fillStyle = surface
  ctx.beginPath()
  ctx.arc(0,0,lunarRadius,0,tau)
  ctx.fill()
  ctx.restore()
  ctx.globalCompositeOperation = 'lighter'
  // Bloom from the last sliver of photosphere beside an internal contact.
  const glint = Math.exp(-Math.abs(d-innerContact)*54)
  if (glint>.01) {
    ctx.translate(-dx,-dy)
    ctx.globalAlpha = glint*(.95+.05*Math.sin(drift))
    halo(ctx,0,0,1.5,'#425fff69')
    halo(ctx,0,0,.61,'#639cffbc')
    halo(ctx,0,0,.28,'#c5eaff')
    halo(ctx,0,0,.16,'white')
    ctx.save()
    ctx.scale(1,.018)
    halo(ctx,0,0,1.02,'#a9dbff7d')
    ctx.restore()
    ctx.rotate(.31)
    ctx.scale(.022,1)
    halo(ctx,0,0,.47,'#d2efff77')
  }
  ctx.restore()
}
