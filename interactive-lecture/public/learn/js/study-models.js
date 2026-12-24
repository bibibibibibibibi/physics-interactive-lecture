// Keep both comparisons available without WebGL. Full experiments are linked separately.
const gaussView = index => {
  const x = [0, 0.65, 3.5][index];
  const d = 128 + 46 * x;
  const outside = x > 2;
  const field = 8.98755 * 4 / (2 - x) ** 2;
  const phi = 4e-9 / 8.8541878128e-12;
  const out = outside ? phi * (1 - Math.sqrt(1 - (2 / x) ** 2)) / 2 : phi;
  const value = outside ? '0' : phi.toFixed(2);
  return {
    label: '球面截面，右端外法线向右，电场向' + (outside ? '左' : '右'),
    svg: `<path d="M20 115H362" stroke="#a4bab2" stroke-dasharray="4 5"/>
      <circle cx="128" cy="115" r="92" fill="#d4efeb" fill-opacity=".56" stroke="#248575" stroke-width="2"/>
      <ellipse cx="128" cy="115" rx="92" ry="29" stroke="#77bdb4" stroke-dasharray="4 4" fill="none"/>
      <circle cx="128" cy="115" r="3" fill="#164e47"/><text x="122" y="140">O</text>
      <path d="M220 115H268" stroke="#0b7264" stroke-width="2.4" marker-end="url(#arr)"/>
      <text x="232" y="100">n</text><circle r="4" cx="220" cy="115" fill="#0b7264"/>
      <path d="M220 123h${outside ? -43 : 43}" stroke="#3058d0" stroke-width="2.4" marker-end="url(#blue)"/>
      <text x="${outside ? 176 : 242}" y="145" fill="#3058d0">E</text>
      <g transform="translate(${d} 115)"><circle r="11" fill="#bb502c"/><path d="M-5 0H5M0 -5V5" stroke="white" stroke-width="2.5"/>
      <text y="-19" text-anchor="middle" fill="#843015">+4 nC</text></g><text x="128" y="178" text-anchor="middle">R = 2 m</text>`,
    metrics: [['净通量', value], ['穿出', '+' + out.toFixed(2)], ['穿入', outside ? '−' + out.toFixed(2) : '0']],
    note: '解析值，通量单位 N·m²/C。右端场强约 ' + field.toFixed(2) + ' N/C。' + [
      '沿整个球面，E 与外法线同向且大小恒定。',
      '右端更近，电场更强，包围电荷仍为 +4 nC。',
      '右端 E 与外法线反向。三维实验用网格求和，单向通量约为 40.31，与解析值相差约 0.5%。穿入、穿出仍互相抵消。',
    ][index],
  };
};

const heatView = index => {
  const high = index === 0;
  const nR = 0.25 * 8.314462618;
  const W = nR * (high ? 450 : 300) * Math.log(1.5);
  const deltaU = 1.5 * nR * 150;
  const x = V => 96 + (V - 8) * 54;
  const y = (V, T) => 198 - 1.39 * nR * T / V;
  const line = T => Array.from({length: 81}, (_, i) => {
    const v = 8 + i / 20;
    return (i ? 'L' : 'M') + x(v) + ' ' + y(v, T);
  }).join('');
  const path = T => line(T) + (T === 450 ? ' M96 ' + y(8, 300) + ' V' + y(8, 450) : ' V' + y(12, 450));
  return {
    label: high ? '等容升温后在 450 K 膨胀，阴影面积较大' : '先在 300 K 膨胀再等容升温，阴影面积较小',
    svg: `<path d="M47 15V198H367" stroke="#7183a1" fill="none" stroke-width="1.5"/>
      <text x="4" y="12">p / kPa</text><text x="338" y="221">V / L</text>
      <path d="${line(high ? 450 : 300)} V198 H96 Z" fill="#bee5df" opacity=".8"/>
      <path d="M96 198V34M312 198V89" stroke="#8396a3" stroke-dasharray="3 4"/>
      <path d="${path(high ? 300 : 450)}" stroke="#8091ae" fill="none" stroke-dasharray="5 4" stroke-width="2"/>
      <path d="${path(high ? 450 : 300)}" stroke="#086c65" fill="none" stroke-width="3"/>
      <path d="M182 ${y(9.59,high ? 450 : 300)}l17 4.4" stroke="#086c65" stroke-width="2.5" marker-end="url(#arr)"/>
      <text x="90" y="217">8</text><text x="304" y="217">12</text>
      <text x="180" y="47">450 K</text><text x="180" y="139">300 K</text>
      <text x="69" y="91">A</text><text x="323" y="89">B</text>
      <circle cx="96" cy="${y(8,300)}" r="4" fill="#bb502c"/><circle cx="312" cy="${y(12,450)}" r="4" fill="#bb502c"/>
      <text x="199" y="175" fill="#086c65">W</text>`,
    metrics: [['对外做功 W', W.toFixed(1)], ['吸热 Q', (W+deltaU).toFixed(1)], ['内能变化 ΔU', deltaU.toFixed(1)]],
    note: '单位 J。等容段 dV=0。阴影是等温段的功 W=nRT ln(12/8)。两条路径的 ΔU=3nR(450−300)/2 相同，多吸收的热量全部转化为额外的功。',
  };
};

export function comparison(id) {
  const gauss = id === 'kin5-3';
  if (!gauss && id !== 'kin13-2') return null;
  const host = document.createElement('div');
  host.className = 'comparison';
  const options = gauss ? ['球心', '偏心 0.65 m', '球外 3.50 m'] : ['先升温再膨胀', '先膨胀再升温'];
  host.innerHTML = `<h3>${gauss ? '电荷移动，哪些量跟着变？' : '起点与终点相同，做功也相同吗？'}</h3>
    <p>${gauss ? '真空中只有一个点电荷。先画球面右端的场强和外法线，再比较三种位置。' :
    '0.25 mol 单原子理想气体从 8 L、300 K 到 12 L、450 K。封闭系统只做准静态体积功，升温等容，膨胀等温。气体吸热、对外做功取正。'}</p>
    <div class="choices">${options.map(name => '<button type="button">'+name+'</button>').join('')}</div>
    <div class="plot" aria-live="polite"></div>`;
  const buttons = [...host.querySelectorAll('button')];
  function draw(index) {
    const model = (gauss ? gaussView : heatView)(index);
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    host.querySelector('.plot').innerHTML = `<svg viewBox="0 0 380 230" role="img" aria-label="${model.label}">
      <defs>${['arr','blue'].map((key,i) => `<marker id="${key}" markerWidth="5" markerHeight="5" refX="4.5" refY="2.5" orient="auto">
      <path d="M0 0L5 2.5L0 5Z" fill="${i ? '#3058d0' : '#086c65'}"/></marker>`).join('')}</defs>${model.svg}</svg>
      <dl>${model.metrics.map(([name,val]) => '<div><dt>'+name+'</dt><dd>'+val+'</dd></div>').join('')}</dl>
      <p>${model.note}</p>`;
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => draw(i)));
  draw(0);
  return host;
}
