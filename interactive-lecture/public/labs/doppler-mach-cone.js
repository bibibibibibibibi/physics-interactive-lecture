import { railDrag } from './mechanics-drag.js';
import { createLabel, createTube } from './lab-visuals.js';

import { acousticScale, engineFrequency, emissionPeriod, receptionAt, wavePassage } from './doppler-physics.js';
import { createAirfield, createAirplane, createGroundObserver } from './doppler-airfield.js';
import { createFlybyAudio } from './doppler-audio.js';
export { waveArrival, wavePassage } from './doppler-physics.js';

const BLUE = 0x78bbfc;
const MINT = 0x63dec9;
const groundY = -1.35;
const earY = groundY + 0.43;

function detectorChart(data) {
  const namespace = 'http://www.w3.org/2000/svg';
  const figure = document.createElement('figure');
  figure.className = 'experiment-histogram';
  const caption = document.createElement('figcaption');
  caption.textContent = '波前计时记录';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('viewBox', '0 0 244 80');
  svg.setAttribute('width', '100%');
  svg.setAttribute('role', 'img');
  figure.append(caption, svg);
  data.querySelector('#readings').after(figure);
  function element(tag, attributes, content) {
    const node = document.createElementNS(namespace, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    if (content) node.textContent = content;
    svg.append(node);
    return node;
  }
  for (const [y, label] of [[18, '发射'], [48, '接收']]) {
    element('text', { x: 1, y: y + 4, fill: '#385a7d', 'font-size': 12 }, label);
    element('path', { d: 'M36 '+y+'H237', stroke: '#c6d6e6' });
  }
  const activePair = element('path', { stroke: '#4d7897', 'stroke-dasharray': '3 2', fill: 'none' });
  const sent = element('path', { stroke: '#22659b', 'stroke-width': 2.3 });
  const detected = element('path', { stroke: '#167069', 'stroke-width': 2.3 });
  const cursor = element('path', { stroke: '#778799', 'stroke-width': 0.8 });
  element('text', { x: 35, y: 74, fill: '#526b82', 'font-size': 10 }, '0');
  const end = element('text', { x: 237, y: 74, fill: '#526b82', 'font-size': 10, 'text-anchor': 'end' });
  return (pass, time, tracked) => {
    const x = t => (36 + 201 * t / pass.cycle).toFixed(2);
    const ticks = (key, y) => pass.pulses.filter(p => p[key] <= time).map(p => 'M'+x(p[key])+' '+(y-6)+'v12').join(' ');
    sent.setAttribute('d', ticks('emission', 18));
    detected.setAttribute('d', ticks('arrival', 48));
    const joined = tracked && tracked.arrival <= time;
    activePair.setAttribute('d', joined ? 'M'+x(tracked.emission)+' 18L'+x(tracked.arrival)+' 48' : '');
    cursor.setAttribute('d', 'M'+x(time)+' 4v56');
    end.textContent = pass.cycle.toFixed(1) + ' 模型时间';
    const count = pass.received.filter(p => p.arrival <= time).length;
    svg.setAttribute('aria-label', '已接收 '+count+' 个波前'+(joined ? '，虚线连接第 '+(tracked.id+1)+' 个波前的发射和接收' : ''));
  };
}

export default {
  id: 'doppler-mach-cone',
  title: '多普勒效应与马赫锥',
  summary: '听一架飞机飞过地面观察者，对照波前的发射与接收。',
  task: '拖动观察者选址，上下拖动飞机设定高度。开启声音，在地面听一次亚声速飞越，再切换到发动机原声作比较。改为超声速后，留意飞机通过与音爆抵达观察者的先后。',
  model: '飞机和人物放大显示。静止干空气采用理想气体声速 c = √(γRT)，温度可调；一个模型长度对应 100 m，模型时间由实际声速换算。球壳是等间隔标记的传播波前，不代表 150 Hz 声波的每个周期。只追踪直达声，播放音高限制在 35 至 2400 Hz，音爆响度经过缩放。',
  camera: { position: [4.0, 3.3, 8.7], target: [-0.15, -0.08, 0], framingAspect: 1.03, zoom: 1.24 },
  legend: [
    { color: '#ffba77', label: '飞机' },
    { color: '#63dec9', label: '地面观察者' },
    { color: '#78bbfc', label: '传播中的波前' },
    { color: '#bca7fa', label: '马赫锥' },
    { color: '#fff0bd', label: '发射点到人耳的路径' },
  ],
  controls: [
    { key: 'mach', label: '飞机马赫数', min: 0, max: 1.8, step: 0.05, value: 0.65 },
    { key: 'temperature', label: '空气温度', min: -20, max: 40, step: 1, value: 15, unit: '°C' },
    { key: 'observer', label: '观察者沿航线位置', min: -2.5, max: 2.5, step: 0.1, value: 0.6, unit: '模型长度' },
    { key: 'offset', label: '观察者横向位置', min: -2, max: 2, step: 0.1, value: 0.5, unit: '模型长度' },
    { key: 'altitude', label: '飞行高度（相对人耳）', min: 0.65, max: 2.45, step: 0.05, value: 1.25, unit: '模型长度' },
    { key: 'tracked', label: '高亮追踪的波前', value: 'latest', options: [
      { value: 'latest', label: '最近到达' }, { value: '0', label: '第 1 个' },
      { value: '2', label: '第 3 个' }, { value: '4', label: '第 5 个' },
    ] },
  ],
  mount({ THREE, scene, renderer }) {
    // Show the part of each direct wave that propagates above the ground.
    renderer.localClippingEnabled = true;
    const air = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -groundY)];
    const airfield = createAirfield(THREE);
    airfield.position.y = groundY;
    const source = createAirplane(THREE);
    const observer = createGroundObserver(THREE);
    observer.add(createLabel(THREE, '地面观察者', { color: '#b3f6e9', height: 0.21, position: [0, 0.29, 0] }));
    const sensorRim = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.19, 52),
      new THREE.MeshBasicMaterial({ color: MINT, side: THREE.DoubleSide, transparent: true, depthWrite: false }));
    sensorRim.rotation.x = -Math.PI / 2;
    sensorRim.position.y = -0.418;
    observer.add(sensorRim);
    const audio = createFlybyAudio();
    let playing = true, moving = false;
    let branches = [];
    let audioReset = true;
    const flightGuide = new THREE.Group();
    const flightPath = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-4.2, 0, 0), new THREE.Vector3(4.2, 0, 0),
    ]), new THREE.LineDashedMaterial({ color: 0xb4c9e9, transparent:true, opacity:0.39, dashSize:0.12, gapSize:0.10 }));
    flightPath.computeLineDistances();
    flightGuide.add(flightPath);
    scene.add(airfield, source, observer, flightGuide);

    const sphere = new THREE.SphereGeometry(1, 48, 28);
    const ringPoints = Array.from({ length: 96 }, (_, i) => {
      const angle = i * Math.PI / 48;
      return new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0);
    });
    const ringShape = createTube(THREE, ringPoints, { color: BLUE, radius: 0.0036, closed: true, segments: 96 });
    const wavefronts = Array.from({ length: Math.floor(12 / emissionPeriod) + 1 }, () => {
      const group = new THREE.Group();
      const shell = new THREE.Mesh(sphere, new THREE.MeshBasicMaterial({
        color: BLUE, transparent: true, opacity: 0.055, depthWrite: false, toneMapped: false, clippingPlanes: air,
      }));
      const lineMaterial = new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0.68, depthWrite: false, toneMapped: false, clippingPlanes: air });
      group.add(shell);
      for (const axis of ['x', 'z']) {
        const line = new THREE.Mesh(ringShape.geometry, lineMaterial);
        if (axis !== 'z') line.rotation[axis] = Math.PI / 2;
        group.add(line);
      }
      scene.add(group);
      return { group, shell, lineMaterial };
    });
    const cone = new THREE.Group();
    cone.add(new THREE.Mesh(
      new THREE.ConeGeometry(1, 1, 64, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xbca7fa, side: THREE.DoubleSide, transparent: true, opacity: 0.12, depthWrite: false, toneMapped: false }),
    ));
    for (const fraction of [0.36, 0.72, 1]) {
      cone.add(createTube(THREE, ringPoints.map(p => [fraction * p.x, 0.5 - fraction, fraction * p.y]), {
        color: 0xbca7fa, radius: 0.008, closed: true, opacity: 0.68, segments: 96,
      }));
    }
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      cone.add(createTube(THREE, [[0, 0.5, 0], [Math.cos(angle), -0.5, Math.sin(angle)]], { color: 0xbca7fa, radius: 0.008, opacity: 0.72 }));
    }
    cone.rotation.z = -Math.PI / 2;
    for (const mesh of cone.children) mesh.material.clippingPlanes = air;
    scene.add(cone);
    const routePositions = new THREE.BufferAttribute(new Float32Array(6), 3);
    const routeGeometry = new THREE.BufferGeometry();
    routeGeometry.setAttribute('position', routePositions);
    const route = new THREE.Line(routeGeometry, new THREE.LineDashedMaterial({
      color: 0xffe6a7, dashSize: .115, gapSize: .075, transparent: true, opacity: .8, toneMapped: false,
    }));
    // The changing path has two endpoints; its dashed coordinates are set in place.
    const distances = new THREE.BufferAttribute(new Float32Array(2), 1);
    routeGeometry.setAttribute('lineDistance', distances);
    route.frustumCulled = false;
    const waveTip = new THREE.Mesh(new THREE.SphereGeometry(.067, 20, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff1ce, toneMapped: false }));
    scene.add(route, waveTip);
    let pass;
    let passKey;
    let latest, previous, tracked;
    let instant = 0;
    let drawChart, nextEvent, receptionStatus, listeningPosition;
    function frame(dt, _elapsed, values) {
      if (moving && dt > 0) return false;
      const time = (instant + dt) % pass.cycle;
      const sourceX = pass.start + values.mach * time;
      const flightY = earY + values.altitude;
      source.position.set(sourceX, flightY, 0);
      flightGuide.position.y = flightY;
      source.visible = Math.abs(sourceX) < 4.35;
      observer.position.set(values.observer, earY, values.offset);
      audioReset ||= time < instant;
      instant = time;
      branches = receptionAt(pass, time);
      updateSound();
      latest = previous = undefined;
      for (const pulse of pass.received) {
        if (pulse.arrival > time) break;
        previous = latest;
        latest = pulse;
      }
      tracked = values.tracked === 'latest' ? latest : pass.pulses[Number(values.tracked)];
      route.visible = waveTip.visible = Boolean(tracked && time >= tracked.emission);
      if (route.visible) {
        const distance = (tracked.arrival - tracked.emission);
        routePositions.setXYZ(0, tracked.x, flightY, 0);
        routePositions.setXYZ(1, values.observer, earY, values.offset);
        routePositions.needsUpdate = true;
        distances.setX(1, distance);
        distances.needsUpdate = true;
        const progress = Math.min(1, (time - tracked.emission) / distance);
        waveTip.position.set(tracked.x + progress * (values.observer - tracked.x), flightY - progress * values.altitude, progress * values.offset);
      }
      for (let i = 0; i < wavefronts.length; i++) {
        const { group, shell, lineMaterial } = wavefronts[i];
        const emitted = pass.pulses[i];
        const age = emitted ? time - emitted.emission : -1;
        group.visible = age >= 0.03 && age <= 7.6;
        if (group.visible) {
          group.position.set(emitted.x, flightY, 0);
          group.scale.setScalar(age);
          const opacity = Math.max(0.06, 1 - age / 7.6);
          const highlighted = tracked === emitted;
          lineMaterial.color.setHex(highlighted ? MINT : BLUE);
          lineMaterial.opacity = highlighted ? 0.90 : 0.48 * opacity;
          shell.material.color.setHex(highlighted ? MINT : BLUE);
          shell.material.opacity = (highlighted ? 0.08 : 0.026) * opacity;
        }
      }
      const recentHit = latest?.arrival ?? -1;
      const pulse = Math.max(0, 1 - (time - recentHit) / 0.20);
      const boomAge = pass.boomTime === null ? -1 : time - pass.boomTime;
      const shock = boomAge >= 0 && boomAge < 0.4 ? 1 - boomAge / 0.4 : 0;
      sensorRim.scale.setScalar(1 + pulse * 0.45 + shock * 0.75);
      sensorRim.material.color.setHex(shock ? 0xffcd92 : MINT);
      sensorRim.material.opacity = 0.59 + Math.max(pulse, shock) * 0.35;

      cone.visible = values.mach > 1 && time > 0.04 && time <= pass.duration;
      if (cone.visible) {
        const slope = 1 / Math.sqrt(values.mach * values.mach - 1);
        const length = Math.min(3.65, 2.4 / slope, (values.mach - 1 / values.mach) * time);
        const radius = slope * length;
        cone.position.set(sourceX - length / 2, flightY, 0);
        cone.scale.set(radius, length, radius);
      }
    }

    function updateSound() {
      if (!pass) return;
      audio.sync({ playing: playing && !moving, time: instant, boomTime: pass.boomTime, sourceActive: instant <= pass.duration,
        branches, reset: audioReset });
      audioReset = false;
    }

    function updateListeningStatus() {
      if (!pass || !receptionStatus) return;
      let message;
      if (listeningPosition.value === 'source') message = instant <= pass.duration ? '机上原声 · ' + engineFrequency + ' Hz' : '机上原声 · 本次发声已结束';
      else if (!branches.length) message = instant < (pass.boomTime ?? Math.min(pass.arrival(0), pass.arrival(pass.duration)))
        ? '地面听感 · 声音尚未抵达' : '地面听感 · 本次声音已过';
      else if (branches.length > 1) message = '地面听感 · 两路声音同时抵达';
      else message = '地面听感 · ' + (branches[0].frequency > 20000 ? '锥面抵达' : Math.round(branches[0].frequency) + ' Hz');
      if (receptionStatus.textContent !== message) receptionStatus.textContent = message;
    }

    function read(values) {
      const angle = values.mach > 1 ? (Math.asin(1 / values.mach) * 180 / Math.PI).toFixed(1) + '°' : '—';
      const interval = latest && previous ? latest.arrival - previous.arrival : null;
      const acoustic = acousticScale(values.temperature);
      if (nextEvent) nextEvent.disabled = !pass.received.some(pulse => pulse.arrival > instant + 1e-8);
      if (pass) drawChart?.(pass, instant, tracked);
      updateListeningStatus();
      return [
        { label: '地面接收频率', primary: true, value: branches.length
          ? branches.map(({ frequency }) => frequency > 20000 ? '锥面附近' : Math.round(frequency) + ' Hz').join(' / ')
          : '未收到声音' },
        { label: '发动机原声基频', value: engineFrequency + ' Hz' },
        { label: '飞机马赫数', value: values.mach.toFixed(2) },
        { label: '空气声速', value: acoustic.soundSpeed.toFixed(1) + ' m/s' },
        { label: '飞机真实速度', value: (values.mach * acoustic.soundSpeed).toFixed(1) + ' m/s' },
        { label: '真实飞行高度', value: (values.altitude * acoustic.metresPerUnit).toFixed(0) + ' m' },
        { label: '时间尺度', value: '1 模型时间 = ' + acoustic.secondsPerUnit.toFixed(3) + ' s' },
        { label: '音爆抵达观察者', value: pass.boomTime === null ? '本次航段无锥面经过'
          : (instant < pass.boomTime ? '尚未抵达 · ' : '已抵达 · ') + pass.boomTime.toFixed(2) + ' 模型时间' },
        { label: '波前发射间隔', value: emissionPeriod.toFixed(2) + ' 模型时间' },
        { label: '最近两次到达间隔', value: interval === null ? '等待波前到达' : interval.toFixed(3) + ' 模型时间' },
        { label: '马赫锥半角 μ', value: angle },
        { label: '最近到达的波前', value: latest ? '第 ' + (latest.id + 1) + ' 个' : '等待接收' },
        { label: '追踪波前', value: !tracked ? '等待接收' : instant < tracked.emission ? '尚未发射' : instant < tracked.arrival ? '传播中' : '已抵达' },
        { label: '追踪波前的发射时刻', value: tracked && instant >= tracked.emission ? tracked.emission.toFixed(3) : '—' },
        { label: '追踪波前的抵达时刻', value: tracked && instant >= tracked.arrival ? tracked.arrival.toFixed(3) : '—' },
        { label: '发射点至接收点的距离', value: tracked ? (tracked.arrival - tracked.emission).toFixed(3) + ' 模型长度' : '—' },
        { label: '当前模型时间', value: instant.toFixed(3) },
      ];
    }
    return {
      reset() { passKey = undefined; audioReset = true; },
      setPlaying(value) { playing = value; updateSound(); },
      dispose() { audio.dispose(); },
      update(values) {
        const key = [values.mach, values.observer, values.offset, values.altitude].join('/');
        if (key !== passKey) {
          passKey = key;
          pass = wavePassage(values);
          instant = moving ? Math.min(instant, pass.cycle - 1e-6) : 0;
          audioReset = true;
        }
      },
      connect(api) {
        const { settings, data, viewport, canvas, camera, controls, applyValues, instrument, getValues } = api;
        const soundbar = document.createElement('div');
        soundbar.className = 'flyby-soundbar';
        viewport.parentElement.querySelector('.lab-stage-controls').before(soundbar);
        audio.attach(soundbar);
        receptionStatus = document.createElement('span');
        receptionStatus.className = 'flyby-reception';
        soundbar.append(receptionStatus);
        listeningPosition = soundbar.querySelector('[data-flyby-audio-position]');
        listeningPosition.addEventListener('change', updateListeningStatus);
        const demos = document.createElement('div');
        demos.className = 'doppler-events flyby-presets';
        for (const [label, mach] of [['亚声速飞越', 0.65], ['超声速飞越', 1.4], ['重新飞越', null]]) {
          const button = document.createElement('button');
          button.className = 'lab-control';
          button.type = 'button';
          button.textContent = label;
          button.addEventListener('click', () => {
            passKey = undefined;
            applyValues(mach === null ? {} : { mach });
            const play = document.getElementById('toggle-motion');
            if (play.getAttribute('aria-pressed') === 'true') play.click();
          });
          demos.append(button);
        }
        settings.prepend(demos);
        const place = document.createElement('button');
        place.className = 'lab-control';
        place.type = 'button';
        const instruction = document.createElement('small');
        instruction.className = 'flyby-placement-hint';
        instruction.setAttribute('role', 'status');
        const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -groundY);
        const ray = new THREE.Raycaster();
        let placing = false;
        function hold(active) {
          moving = active;
          audioReset = true;
          updateSound();
        }
        // A change of observing point compares two stationary detectors at
        // the same instant of flight. The listener stays on the ground.
        function groundPoint(event, plane) {
          const rect = canvas.getBoundingClientRect();
          ray.setFromCamera(new THREE.Vector2(
            2 * (event.clientX - rect.left) / rect.width - 1,
            1 - 2 * (event.clientY - rect.top) / rect.height,
          ), camera);
          if (Math.abs(ray.ray.direction.y) < .04) return null;
          return ray.ray.intersectPlane(plane, new THREE.Vector3());
        }
        instrument({
          name: '观察者', object: observer, key: 'observer', enabled: () => !placing,
          anchor: () => observer.position.clone().add(new THREE.Vector3(0, -.18, 0)),
          hint: '沿地面拖动，比较同一时刻不同位置的接收频率',
          value: () => '沿线 ' + Math.round(getValues().observer * 100) + ' m · 横向 ' + Math.round(getValues().offset * 100) + ' m',
          onStart({event, hit}) {
            hold(true);
            const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(hit?.point.y ?? earY));
            return {plane, origin: groundPoint(event, plane), start: observer.position.clone(),
              inline: railDrag(api, observer.position, new THREE.Vector3(1, 0, 0), observer.position.x)};
          },
          onDrag({event, dx, dy, start}) {
            const point = groundPoint(event, start.plane);
            if (start.origin && point) {
              point.sub(start.origin).add(start.start);
              applyValues({observer: Math.round(point.x * 10) / 10, offset: Math.round(point.z * 10) / 10});
            } else if (!start.origin) {
              applyValues({observer: Math.round(start.inline(dx, dy) * 10) / 10});
            }
          },
          onEnd: () => hold(false),
        });
        instrument({
          name: '飞行高度', object: source, key: 'altitude', enabled: () => !placing && source.visible,
          anchor: () => source.position,
          hint: '上下拖动飞机，调整相对人耳的高度',
          value: () => Math.round(getValues().altitude * 100) + ' m',
          onStart({hit}) {
            hold(true);
            return railDrag(api, hit?.point ?? source.position, new THREE.Vector3(0, 1, 0), getValues().altitude, [0, -1]);
          },
          onDrag: ({start, dx, dy}) => applyValues({altitude: Math.round(start(dx, dy) * 20) / 20}),
          onEnd: () => hold(false),
        });
        function positionMode(active) {
          placing = active;
          controls.enabled = !active;
          canvas.classList.toggle('flyby-placing', active);
          place.setAttribute('aria-pressed', String(active));
          place.textContent = active ? '取消放置' : '在地面放置观察者';
          instruction.textContent = active ? '点选航线下方的地面放置观察者' : '';
        }
        place.addEventListener('click', () => {
          positionMode(!placing);
          if (placing && matchMedia('(max-width: 900px)').matches) viewport.scrollIntoView({ block: 'center' });
        });
        canvas.addEventListener('pointerup', event => {
          if (!placing || event.button !== 0) return;
          const hit = groundPoint(event, floor);
          if (!hit || Math.abs(hit.x) > 2.55 || Math.abs(hit.z) > 2.05) {
            instruction.textContent = '请选择航线中段附近的地面，或使用位置滑杆。';
            return;
          }
          positionMode(false);
          applyValues({ observer: Math.round(hit.x * 10) / 10, offset: Math.round(hit.z * 10) / 10 });
        });
        viewport.closest('main').addEventListener('keydown', event => {
          if (placing && event.key === 'Escape') { positionMode(false); place.focus(); }
        });
        positionMode(false);
        demos.append(place);
        viewport.append(instruction);
        drawChart = detectorChart(data);
        const actions = document.createElement('div');
        actions.className = 'doppler-events';
        for (const [label, first] of [['首个到达', true], ['下一次到达', false]]) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'lab-control';
          button.textContent = label;
          if (!first) nextEvent = button;
          button.addEventListener('click', () => {
            const pulse = first ? pass.received[0] : pass.received.find(p => p.arrival > instant + 1e-8);
            if (!pulse) return;
            const play = document.getElementById('toggle-motion');
            if (play.getAttribute('aria-pressed') !== 'true') play.click();
            instant = pulse.arrival;
            audioReset = true;
            applyValues({ tracked: 'latest' });
          });
          actions.append(button);
        }
        data.querySelector('svg[role="img"]').after(actions);
      },
      frame, read,
    };
  },
};
