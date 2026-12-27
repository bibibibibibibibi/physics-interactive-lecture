// The same scalar models drive the narrated trajectories, measurement
// cursors, printed last states and live teaching demonstrations. SI units.
export const g=10
export function atwood(m1:number,A=0,m2=2) {
  const relative=(g+A)*(m1-m2)/(m1+m2)
  // Positive downward on side 1, upward on side 2. A is positive up.
  return {relative,one:relative-A,two:relative+A,T:m2*(g+A+relative)}
}
export function circle(angle:number,initialSquared=5*g,length=1,m=1) {
  const cos=Math.cos(angle)
  const v2=initialSquared+2*g*length*(cos-1)
  const T=m*(v2/length+g*cos)
  return {v2,T,possible:v2>=-1e-10&&T>=-1e-10}
}
export function cone(omega:number,length=1) {
  const ratio=omega*omega*length/g
  const theta=ratio>1?Math.acos(1/ratio):0
  return {theta,ok:ratio>1,r:length*Math.sin(theta)}
}
// x and y share the exponential time integral. Use a series for the
// vertical displacement near λt=0 to avoid subtracting large terms.
export function projectile(t:number,lambda=1) {
  const z=lambda*t,e=Math.exp(-z)
  const D=lambda===0 ? t : -Math.expm1(-z)/lambda
  const L=Math.abs(z)<1e-4 ? t*t*(.5-z/6+z*z/24-z*z*z/120) : (t-D)/lambda
  return {x:10*D,y:10*D-g*L,vx:10*e,vy:10*e-g*D}
}
export function landing(lambda=1) {
  // Bracket the positive root after the apex rather than the launch root.
  const top=lambda===0?1:Math.log1p(lambda)/lambda
  let lo=top,hi=2
  for(let i=0;i<44;i++){
    const t=(lo+hi)/2
    if(projectile(t,lambda).y>0) lo=t
    else hi=t
  }
  return {t:hi,range:projectile(hi,lambda).x,top}
}
export function flightAt(x:number) {
  return -Math.log1p(-x/10)
}
// z=t/τ. During settling use F₀/b as the speed scale. During neutral
// coasting the scale is the downward launch speed. y is positive downward.
export function settling(z:number,neutral=false) {
  const e=Math.exp(-z),rise=-Math.expm1(-z)
  return neutral ? {speed:e,a:-e,y:rise} : {speed:rise,a:e,y:z-rise}
}
