import { createMichelsonBench } from './michelson-bench.js';
import { createMichelsonDetector, detectorControls } from './michelson-detector.js';
import { createMichelsonPaths } from './michelson-paths.js';
import { connectMichelsonViews } from './michelson-views.js';

export default {
  id: 'michelson-interferometer',
  task: '拖动 M₁ 镜架调节直条纹方向，左右拖动微分头观察条纹移动。再从俯视图追踪两束光怎样回到分束镜。挡住其中一臂，观察屏上的条纹怎样变化。再打开双臂，在测光屏选一点，将可动镜连续推进两次 λ/4。',
  model: '50:50 分束镜、等强光，取零光程差为亮的观察端口。双臂条纹采用有限相干长度模型：V = exp(−|光程差|/Lc)，Lc 是条纹可见度降至 1/e 的光程差；单臂无干涉。路径颜色标识两臂，示踪标记以教学时标传播。微动行程与倾角放大显示；圆环由观察透镜将同一倾角的光聚在焦面同一半径处。',
  legend: [
    { color: '#68e0ee', label: 'M₁ 可动镜臂' },
    { color: '#ffb66e', label: 'M₂ 固定镜臂' },
    { color: '#dfceff', label: '入射与屏幕端口' },
  ],
  camera: { position: [-4.95, 6.95, 8.65], target: [0.02, 0.24, 0.02], framingAspect: 1.23, zoom: 1.07, minDistance: 5.2, maxDistance: 20 },
  controls: [
    ...detectorControls,
    { key: 'arm', label: '开放光臂', value: 'both', options: [
      { value: 'both', label: '双臂开放' }, { value: 'moving', label: '只开 M₁ 可动镜臂' }, { value: 'fixed', label: '只开 M₂ 固定镜臂' },
    ] },
    { key: 'trace', label: '光路示踪', value: 'on', options: [{ value: 'on', label: '显示' }, { value: 'off', label: '隐藏' }] },
  ],
  mount({ THREE, scene }) {
    const bench = createMichelsonBench(THREE, scene);
    const detector = createMichelsonDetector(THREE);
    const paths = createMichelsonPaths(THREE, scene);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(bench.screenXSpan, bench.screenXSpan),
      new THREE.MeshBasicMaterial({ map: detector.texture, toneMapped: false }));
    screen.position.set(0, 0.82, bench.screenZ + 0.002);
    const cursor = new THREE.Group();
    for (const [radius, thickness, color] of [[0.045, 0.011, 0x182027], [0.045, 0.005, 0xffffff]]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, thickness, 8, 40), new THREE.MeshBasicMaterial({ color, toneMapped: false }));
      ring.position.z = thickness > 0.01 ? 0 : 0.013;
      cursor.add(ring);
    }
    scene.add(screen, cursor);
    let views;
    return {
      connect(workspace) {
        const css = document.createElement('link');
        css.rel = 'stylesheet';
        css.href = new URL('./michelson.css', import.meta.url).href;
        document.head.append(css);
        detector.connect(workspace);
        views = connectMichelsonViews(THREE, workspace, bench, screen, paths);
      },
      update(values) {
        const rings = values.pattern === 'rings';
        bench.setMirror(values.displacement, rings ? 0 : values.tiltX, rings ? 0 : values.tiltY);
        bench.setPattern?.(values.pattern);
        paths.update(values);
        cursor.position.set(values.probeX * bench.screenXSpan / 6, 0.82 + values.probeY * bench.screenXSpan / 6, screen.position.z + 0.018);
        const readings = detector.update(values);
        views?.update(values);
        return readings;
      },
      reset() {
        paths.restart();
        views?.setView('apparatus');
      },
      frame(dt, elapsed, values) {
        if (!views?.showingApparatus() || values.trace === 'off') return false;
        paths.frame(dt, elapsed, values);
        views?.showPhase(paths.getStage());
      },
    };
  },
};
