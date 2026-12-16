import { createLabel } from './lab-visuals.js';
import { ATMOSPHERIC_RADIUS } from './geomagnetic-mirror-physics.js';

const CAPACITY = 160;
const TAU = 2 * Math.PI;
const LOSS_FADE = 0.86;
const STAGES = {
  incoming: { color: '#a9d8ff', size: 0.17, tail: 0.53, alpha: 0.91 },
  joining: { color: '#65edcc', size: 0.17, tail: 0.39, alpha: 0.93 },
  trapped: { color: '#65edcc', size: 0.145, tail: 0.34, alpha: 0.86 },
  precipitating: { color: '#ffb47d', size: 0.176, tail: 0.36, alpha: 0.98 },
  lost: { color: '#ffb47d', size: 0.215, tail: 0, alpha: 0.97 },
};

const POINT_VERTEX = /* glsl */ `
attribute vec3 tint;
attribute float diameter;
attribute float opacity;
attribute float impact;
uniform vec2 viewport;
uniform float pixelRatio;
varying vec3 vTint;
varying float vOpacity;
varying float vImpact;
void main() {
  vec4 positionView = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * positionView;
  float projected = diameter * projectionMatrix[1][1] * viewport.y / (2.0 * max(0.1, -positionView.z));
  gl_PointSize = clamp(projected, (10.0 + 3.5 * impact) * pixelRatio, 27.0 * pixelRatio);
  vTint = tint;
  vOpacity = opacity;
  vImpact = impact;
}
`;

const POINT_FRAGMENT = /* glsl */ `
varying vec3 vTint;
varying float vOpacity;
varying float vImpact;
void main() {
  float radius = length(2.0 * gl_PointCoord - vec2(1.0));
  float core = 1.0 - smoothstep(0.22, 0.43, radius);
  float aura = pow(max(0.0, 1.0 - radius), 1.7);
  float ring = smoothstep(0.36, 0.47, radius) * (1.0 - smoothstep(0.60, 0.83, radius));
  float alpha = mix(0.73 * core + 0.40 * aura, 0.60 * core + 0.38 * ring + 0.26 * aura, vImpact);
  gl_FragColor = vec4(mix(vTint, vec3(1.0), 0.17 * core), vOpacity * min(1.0, alpha));
  #include <colorspace_fragment>
}
`;

const TRAIL_VERTEX = /* glsl */ `
attribute vec3 tip;
attribute vec3 tint;
attribute float along;
attribute float side;
attribute float opacity;
uniform vec2 viewport;
uniform float pixelRatio;
varying vec3 vTint;
varying float vAlpha;
varying float vSide;
void main() {
  vec4 tailClip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vec4 tipClip = projectionMatrix * modelViewMatrix * vec4(tip, 1.0);
  vec2 delta = viewport * (tipClip.xy / max(0.1, tipClip.w) - tailClip.xy / max(0.1, tailClip.w));
  vec2 orthogonal = vec2(-delta.y, delta.x) / max(0.0001, length(delta));
  gl_Position = mix(tailClip, tipClip, along);
  gl_Position.xy += gl_Position.w * 2.0 * pixelRatio * mix(0.1, 1.6, along) * side * orthogonal / viewport;
  vTint = tint;
  vAlpha = along * along * opacity;
  vSide = side;
}
`;

const TRAIL_FRAGMENT = /* glsl */ `
varying vec3 vTint;
varying float vAlpha;
varying float vSide;
void main() {
  gl_FragColor = vec4(vTint, vAlpha * (1.0 - smoothstep(0.38, 1.0, abs(vSide))));
  #include <colorspace_fragment>
}
`;

function createAttribute(THREE, geometry, name, count, components, dynamic = true) {
  const attribute = new THREE.BufferAttribute(new Float32Array(count * components), components);
  if (dynamic) attribute.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute(name, attribute);
  return attribute;
}

function stableFraction(id) {
  const text = String(id);
  let hash = 2166136261;
  for (const symbol of text) hash = Math.imul(hash ^ symbol.charCodeAt(0), 16777619);
  hash = Math.imul(hash ^ (hash >>> 16), 0x7feb352d);
  hash = Math.imul(hash ^ (hash >>> 15), 0x846ca68b);
  hash ^= hash >>> 16;
  return (hash >>> 0) / 4294967296;
}

function buildParticles(THREE, group, shader) {
  const geometry = new THREE.BufferGeometry();
  const positions = createAttribute(THREE, geometry, 'position', CAPACITY, 3);
  const tints = createAttribute(THREE, geometry, 'tint', CAPACITY, 3);
  const sizes = createAttribute(THREE, geometry, 'diameter', CAPACITY, 1);
  const opacities = createAttribute(THREE, geometry, 'opacity', CAPACITY, 1);
  const impacts = createAttribute(THREE, geometry, 'impact', CAPACITY, 1);
  const points = new THREE.Points(geometry, shader(POINT_VERTEX, POINT_FRAGMENT));
  points.frustumCulled = false;
  points.name = '场内粒子亮点';
  points.renderOrder = 8;
  geometry.setDrawRange(0, 0);
  group.add(points);

  return {
    place(index, position, color, diameter, opacity, impact) {
      positions.setXYZ(index, position.x, position.y, position.z);
      tints.setXYZ(index, color.r, color.g, color.b);
      sizes.setX(index, diameter);
      opacities.setX(index, opacity);
      impacts.setX(index, impact ? 1 : 0);
    },
    flush(count) {
      geometry.setDrawRange(0, count);
      for (const data of [positions, tints, sizes, opacities, impacts]) data.needsUpdate = true;
    },
  };
}

function buildTrails(THREE, group, shader) {
  const vertexCount = CAPACITY * 4;
  const geometry = new THREE.BufferGeometry();
  const tails = createAttribute(THREE, geometry, 'position', vertexCount, 3);
  const tips = createAttribute(THREE, geometry, 'tip', vertexCount, 3);
  const tints = createAttribute(THREE, geometry, 'tint', vertexCount, 3);
  const opacities = createAttribute(THREE, geometry, 'opacity', vertexCount, 1);
  const along = createAttribute(THREE, geometry, 'along', vertexCount, 1, false);
  const side = createAttribute(THREE, geometry, 'side', vertexCount, 1, false);
  const indices = [];
  for (let i = 0; i < CAPACITY; i++) {
    const offset = i * 4;
    for (let corner = 0; corner < 4; corner++) {
      along.setX(offset + corner, corner < 2 ? 0 : 1);
      side.setX(offset + corner, corner % 2 ? 1 : -1);
    }
    indices.push(offset, offset + 1, offset + 2, offset + 1, offset + 3, offset + 2);
  }
  geometry.setIndex(indices);
  geometry.setDrawRange(0, 0);
  const mesh = new THREE.Mesh(geometry, shader(TRAIL_VERTEX, TRAIL_FRAGMENT));
  mesh.frustumCulled = false;
  mesh.name = '粒子短尾迹';
  mesh.renderOrder = 7;
  group.add(mesh);

  return {
    place(index, tail, tip, color, opacity) {
      for (let corner = 0; corner < 4; corner++) {
        const vertex = 4 * index + corner;
        tails.setXYZ(vertex, tail.x, tail.y, tail.z);
        tips.setXYZ(vertex, tip.x, tip.y, tip.z);
        tints.setXYZ(vertex, color.r, color.g, color.b);
        opacities.setX(vertex, opacity);
      }
    },
    flush(count, visible) {
      mesh.visible = visible;
      geometry.setDrawRange(0, 6 * count);
      if (visible) for (const data of [tails, tips, tints, opacities]) data.needsUpdate = true;
    },
  };
}

export function createMirrorSwarm({ THREE, scene }) {
  const group = new THREE.Group();
  group.name = '地磁镜粒子群';
  group.visible = false;
  scene.add(group);
  const uniforms = {
    viewport: { value: new THREE.Vector2(1, 1) },
    pixelRatio: { value: 1 },
  };
  // Both batches use the same viewport sizes, including the render-scale cap in the lab shell.
  const shader = (vertexShader, fragmentShader) => new THREE.ShaderMaterial({
    vertexShader, fragmentShader, uniforms, transparent: true, depthTest: true, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: true, toneMapped: false,
  });
  const particles = buildParticles(THREE, group, shader);
  const trails = buildTrails(THREE, group, shader);
  for (const drawing of group.children) {
    drawing.onBeforeRender = (renderer) => {
      renderer.getDrawingBufferSize(uniforms.viewport.value);
      uniforms.pixelRatio.value = renderer.getPixelRatio();
    };
  }

  let inflowLabel;
  if (typeof document !== 'undefined') {
    inflowLabel = createLabel(THREE, '远区来流', { height: 0.29, color: '#c2e1ff' });
    inflowLabel.name = '远区来流标注';
    inflowLabel.renderOrder = 9;
    inflowLabel.visible = false;
    group.add(inflowLabel);
  }
  const styles = Object.fromEntries(Object.entries(STAGES).map(([key, style]) => [
    key, { ...style, color: new THREE.Color(style.color) },
  ]));
  const phaseSeeds = new Map();
  const head = new THREE.Vector3();
  const tail = new THREE.Vector3();
  const offset = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const azimuth = new THREE.Vector3();
  const radial = new THREE.Vector3();

  function seedFor(id) {
    if (!phaseSeeds.has(id)) phaseSeeds.set(id, stableFraction(id));
    return phaseSeeds.get(id);
  }

  function visualOffset(particle, seed, time, enabled) {
    offset.set(0, 0, 0);
    if (!enabled || particle.stage === 'incoming' || particle.stage === 'lost') return;
    const room = Math.max(0, head.length() - ATMOSPHERIC_RADIUS - 0.004);
    const separation = Math.min(0.80 * room, 0.31 * particle.perpendicular / Math.max(1, particle.fieldRatio));
    if (!(separation > 0)) return;

    const { latitude, longitude, stage, stageAge } = particle;
    const sine = Math.sin(latitude);
    const cosine = Math.cos(latitude);
    const lonCos = Math.cos(longitude);
    const lonSin = Math.sin(longitude);
    const phase = TAU * seed + time * (4.0 + 2.9 * seed);
    tangent.set(-3 * cosine * sine * lonCos, cosine * cosine - 2 * sine * sine, -3 * cosine * sine * lonSin).normalize();
    azimuth.set(-lonSin, 0, lonCos);
    radial.crossVectors(tangent, azimuth).normalize();
    // Phase is illustrative. The field model supplies the guiding centre.
    const ramp = stage === 'joining' ? Math.min(1, Math.max(0, stageAge) / 0.35) : 1;
    offset.copy(radial).multiplyScalar(Math.cos(phase) * separation * ramp)
      .addScaledVector(azimuth, Math.sin(phase) * separation * ramp);
  }

  return {
    update({ visible, particles: samples, showTrails, showGyro, outerRadius, shell, time }) {
      group.visible = visible;
      if (!visible) return;
      let count = 0, streakCount = 0, incoming = 0;
      for (const sample of samples) {
        const style = styles[sample.stage];
        if (!style || count === CAPACITY) continue;
        const impact = sample.stage === 'lost';
        const lossProgress = impact ? Math.max(0, sample.stageAge / LOSS_FADE) : 0;
        if (lossProgress >= 1) continue;
        const seed = seedFor(sample.id);
        head.fromArray(sample.position);
        visualOffset(sample, seed, time, showGyro);
        head.add(offset);
        const pulse = 0.93 + 0.13 * Math.sin(time * (2.2 + seed) + TAU * seed);
        const fade = (1 - lossProgress) ** 1.45;
        const diameter = style.size * (1 + 0.9 * lossProgress) * (0.91 + 0.18 * seed);
        particles.place(count++, head, style.color, diameter, style.alpha * pulse * fade, impact);

        if (sample.stage === 'incoming') incoming++;
        if (!showTrails || !style.tail) continue;
        tail.fromArray(sample.tail).addScaledVector(offset, 0.30);
        const span = tail.distanceTo(head);
        if (span < 0.027) continue;
        tail.lerp(head, Math.max(0, 1 - style.tail / span));
        trails.place(streakCount++, tail, head, style.color, sample.stage === 'incoming' ? 0.62 : 0.49);
      }
      particles.flush(count);
      trails.flush(streakCount, showTrails && streakCount > 0);
      if (inflowLabel) {
        inflowLabel.visible = incoming > 0;
        inflowLabel.position.set(outerRadius - 1.18, Math.max(0.98, shell * 0.33), 0.24);
      }
    },
  };
}
