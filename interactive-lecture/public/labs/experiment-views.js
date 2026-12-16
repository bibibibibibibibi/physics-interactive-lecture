// Camera directions and targets use the coordinates of each apparatus.
const front = [0, 0, 1], top = [0, 1, 0.0001], end = [1, 0, 0];
const views = {
  'angular-momentum-conservation': [
    ['俯视量半径', [0,1,.001], [.04,.59,0], .58],
    ['近看转台与光电门', [3.43,4.32,7.57], [.12,-.60,.08], .68],
  ],
  'gauss-law': [['侧看电荷位置', front], ['沿移动轴观察', end]],
  'magnetic-helix': [['沿磁场看回转', top], ['侧看螺旋', front]],
  'geomagnetic-mirror': [['磁子午面', front], ['从磁北极俯视', top]],
  'gyroscope-precession': [['从上方看进动', top], ['侧看转轴倾角', front]],
  'polarization-waveplates': [['侧看传播过程', front], ['看偏振椭圆', [1, 0.03, 0.08], [1.1, 1, 0], 0.40]],
  'hydrogen-orbitals': [['正对密度截面', front], ['沿 z 轴看点云', top]],
  'displacement-current': [['侧看两个曲面', front], ['沿电容器轴观察', end]],
  'equipotential-surfaces': [['正对所选截面', ({ section }) => section === 'yz' ? end : section === 'xy' ? front : top], ['沿电荷连线观察', end]],
  'electrostatic-induction': [['正看导体两端', front], ['俯视接地装置', top]],
  'birefringence': [['俯视分光路径', top], ['侧看晶体', front]],
  'doppler-mach-cone': [['俯视波前与接收点', top], ['侧看马赫锥', front]],
  'foucault-pendulum': [['俯视地面刻度盘', top, [1.99, -1.28, 0], 0.57], ['正看纬度圈', front]],
  'gas-kinetic-theory': [['侧看两端壁', front], ['俯视分子运动', top]],
  'molecular-speed-distribution': [
    ['侧看原子束', [0, 0.1, 1]],
    ['沿轴观察双盘', [-1, 0.31, 0.66], [0, 0.15, -0.22], 0.78],
    ['近看铊炉与准直缝', [0.65, 0.28, 1], [-2.63, 0.47, 0.46], 0.36],
    ['近看接收片', [-1, 0.32, 0.88], [2.82, 0.49, 0.47], 0.32],
  ],
  'thermodynamic-zeroth-law': [
    ['正看温度计与样品', front],
    ['俯看导热桥', [0.12, 0.95, 0.54], [0, -0.48, 0], 0.97],
    ['看完整实验台', [0.38, 0.20, 1], [0, -1.12, 0], 1.55],
  ],
  'thermodynamic-first-law': [
    ['正看活塞与仪表', front],
    ['近看气缸剖面', [0.19, 0.14, 1], [-0.42, 0.49, 0.09], 0.74],
    ['看完整实验台', [0.43, 0.19, 1], [0.04, -1.09, 0.01], 1.51],
  ],
  'carnot-heat-engine': [
    ['正看活塞与飞轮', front],
    ['俯看冷热源', [0.20, 0.89, 0.56], [0, -0.52, 0.30], 0.90],
    ['看完整实验台', [0.24, 0.23, 1], [0, -1.12, 0], 1.52],
  ],
  'andrews-isotherms': [
    ['正看观察管和压强表', front],
    ['近看气液界面', [0.12, 0.16, 1], [-0.55, -0.7, 0.12], 0.49],
    ['近看管底液滴', [0.20, 0.53, 1], [-0.55, -1.12, 0.12], 0.36],
    ['看完整实验台', [0.34, 0.20, 1], [0.02, -1.12, 0.01], 1.51],
  ],
};

export function connectExperimentViews({ id, camera, controls, viewport, getValues }) {
  if (!views[id]) return;
  const original = controls.target.clone();
  const distance = camera.position.distanceTo(original);
  const select = document.createElement('select');
  select.className = 'experiment-camera-select';
  select.setAttribute('aria-label', '选择观察视角');
  select.title = '选择观察视角';
  const prompt = new Option('观察视角', '');
  prompt.disabled = true;
  select.add(prompt);
  for (const [idx, [label]] of views[id].entries()) select.add(new Option(label, idx));
  select.value = '';
  function applyView(view) {
    if (!view) return;
    const [, vector, target, scale = 1] = view;
    const direction = typeof vector === 'function' ? vector(getValues()) : vector;
    const damping = controls.enableDamping;
    controls.enableDamping = false;
    controls.update();
    controls.target.copy(original);
    if (target) controls.target.fromArray(target);
    camera.position.fromArray(direction).setLength(distance * scale).add(controls.target);
    controls.update();
    controls.enableDamping = damping;
    select.value = '';
  }
  select.addEventListener('change', () => applyView(views[id][Number(select.value)]));
  // Keep the native menu's arrow keys separate from camera keyboard rotation.
  select.addEventListener('keydown', event => event.stopPropagation());
  viewport.append(select);
  return label => applyView(views[id].find(([name]) => name === label));
}
