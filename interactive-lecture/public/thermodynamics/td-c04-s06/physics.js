// 一摩尔理想气体。以 L、kPa 作坐标，1 kPa·L = 1 J。W 为外界对气体做的功。
export const R = 8.314462618
export function pathState(x,f=3) {
  const p=200-50*x, T=p*x/R, u=f/2*(p*x-150), w=-(p+150)*(x-1)/2
  const dq=(200-100*x)*f/2+p
  return {p,T,u,w,q:u-w,dq,turn:2*(f+2)/(f+1)}
}
export function between(a,b,f) {
  const s=pathState(a,f), e=pathState(b,f)
  return {u:e.u-s.u,w:e.w-s.w,q:e.q-s.q}
}
// 过程比较从 (1 L, 150 kPa) 出发，单原子、热容恒定。定容时改变压强。
export function processState(n,t) {
  const v=n===Infinity ? 1 : 1+t, p=n===Infinity ? 150*(1+t) : 150*v**(-n)
  const u=1.5*(p*v-150)
  const w=n===Infinity ? 0 : n===1 ? -150*Math.log(v) : (p*v-150)/(n-1)
  return {v,p,u,w,q:u-w}
}
