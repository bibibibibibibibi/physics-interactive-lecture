// Distances are drawing coordinates. Wavefront markers run on an illustrative clock.
const HEIGHT = 0.82;
const SOURCE_DISTANCE = 2.43;
const FIXED_DISTANCE = 2.278;
const SCREEN_DISTANCE = 2.266;
const STOP_DISTANCE = 1.09;
const STOP_FACE = STOP_DISTANCE - 0.044;
const TRACE_SPEED = 1.55;
const INPUT_COLOR = 0xdfceff;
const MOVING_COLOR = 0x68e0ee;
const FIXED_COLOR = 0xffb66e;

// A beam is a camera-facing strip with a soft cross section. The same optical
// axis serves outward and returning light; their direction markers are evaluated
// at their own travelled distances rather than offsetting the two rays in space.
const beamVertex = `
  uniform vec3 startPoint;
  uniform vec3 endPoint;
  varying vec2 ray;
  void main() {
    vec4 start = modelViewMatrix * vec4(startPoint, 1.);
    vec4 end = modelViewMatrix * vec4(endPoint, 1.);
    vec2 along = end.xy - start.xy;
    vec2 side = length(along) > .0001 ? normalize(vec2(-along.y, along.x)) : vec2(1., 0.);
    vec4 p = mix(start, end, uv.x);
    float lateral = uv.y * 2. - 1.;
    p.xy += side * lateral * .14;
    ray = vec2(uv.x * distance(startPoint, endPoint), lateral);
    gl_Position = projectionMatrix * p;
  }`;
const beamFragment = `
  uniform vec3 tint;
  uniform vec2 heads;
  uniform vec2 directions;
  uniform float energy;
  varying vec2 ray;
  float wave(float head, float direction) {
    float behind = (head - ray.x) * direction;
    float bend = .075 * abs(ray.y);
    float width = max(.019, fwidth(ray.x) * .85);
    float stroke = exp(-pow((behind - bend) / width, 2.))
                 + .64 * exp(-pow((behind - bend - .12) / width, 2.))
                 + .28 * exp(-pow((behind - bend - .24) / width, 2.));
    return stroke * exp(-2.6 * pow(abs(ray.y), 3.));
  }
  void main() {
    float d = abs(ray.y);
    float centre = exp(-pow(d / max(.115, fwidth(ray.y) * .42), 2.));
    float halo = exp(-4.3 * d) * (1. - smoothstep(.76, 1., d));
    float wavefront = min(1., wave(heads.x, directions.x) + wave(heads.y, directions.y));
    float a = energy * (.83 * centre + .38 * halo) + .96 * wavefront;
    if (a < .006) discard;
    vec3 color = mix(tint, vec3(1.), .33 * centre + .52 * wavefront);
    gl_FragColor = vec4(color, min(1., a));
    #include <colorspace_fragment>
  }`;

export function createMichelsonPaths(THREE, scene) {
  const pathGroup = new THREE.Group();
  pathGroup.name = 'Michelson optical paths';
  scene.add(pathGroup);
  const strip = new THREE.PlaneGeometry(1, 1);
  const point = (x, z) => new THREE.Vector3(x, HEIGHT, z);
  const splitter = point(0, 0);

  function beam(name, color, start, end) {
    const uniforms = {
      startPoint: { value: start }, endPoint: { value: end },
      heads: { value: new THREE.Vector2(-100, -100) },
      directions: { value: new THREE.Vector2(1, 1) },
      tint: { value: new THREE.Color(color) }, energy: { value: 1 },
    };
    const material = new THREE.ShaderMaterial({
      uniforms, vertexShader: beamVertex, fragmentShader: beamFragment,
      transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    });
    const mesh = new THREE.Mesh(strip, material);
    // The billboard vertices are placed by the shader in instrument coordinates.
    mesh.frustumCulled = false;
    mesh.name = name;
    mesh.renderOrder = 5;
    pathGroup.add(mesh);
    return uniforms;
  }

  const input = beam('source to splitter', INPUT_COLOR, point(-SOURCE_DISTANCE, 0), splitter);
  const moving = beam('moving mirror arm', MOVING_COLOR, splitter, point(FIXED_DISTANCE, 0));
  const fixed = beam('fixed mirror arm', FIXED_COLOR, splitter, point(0, FIXED_DISTANCE));
  const screen = beam('screen port', INPUT_COLOR, splitter, point(0, -SCREEN_DISTANCE));
  moving.directions.value.y = fixed.directions.value.y = -1;

  const graphite = new THREE.MeshStandardMaterial({ color: 0x25313a, roughness: .62, metalness: .58 });
  const absorber = new THREE.MeshStandardMaterial({ color: 0x131a21, roughness: .92, metalness: .12 });
  const handleMaterial = new THREE.MeshStandardMaterial({ color: 0xd69a5b, metalness: .53, roughness: .35 });
  function shutter(alongX) {
    const group = new THREE.Group();
    const housing = new THREE.Mesh(new THREE.BoxGeometry(.29, .10, .24), graphite);
    housing.position.y = .058;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.030, .040, .50, 20), graphite);
    post.position.y = .34;
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-.22,-.22);
    bladeShape.lineTo(.15,-.22);
    bladeShape.quadraticCurveTo(.22,-.22,.22,-.15);
    bladeShape.lineTo(.22,.17);
    bladeShape.quadraticCurveTo(.22,.24,.15,.24);
    bladeShape.lineTo(-.15,.24);
    bladeShape.quadraticCurveTo(-.22,.24,-.22,.17);
    bladeShape.closePath();
    const bladeGeometry = new THREE.ExtrudeGeometry(bladeShape, {depth:.068, bevelEnabled:true, bevelSize:.009, bevelThickness:.009, bevelSegments:3});
    const blade = new THREE.Mesh(bladeGeometry, absorber);
    blade.position.set(0, HEIGHT, -.034);
    const tab = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .13, 18), handleMaterial);
    tab.position.set(.12, HEIGHT+.28, 0);
    group.add(housing, post, blade, tab);
    if (alongX) { group.rotation.y = Math.PI/2; group.position.x = STOP_DISTANCE; }
    else group.position.z = STOP_DISTANCE;
    group.name = alongX ? 'moving arm shutter' : 'fixed arm shutter';
    group.visible = false;
    pathGroup.add(group);
    return group;
  }
  const movingStop = shutter(true);
  const fixedStop = shutter(false);

  // A small illuminated footprint on a blocked arm shows where its ray terminates.
  const spotGeometry = new THREE.PlaneGeometry(.27, .27);
  function stopSpot(group, color) {
    const spot = new THREE.Mesh(spotGeometry, new THREE.ShaderMaterial({
      uniforms: {tint: {value: new THREE.Color(color)}},
      vertexShader: `varying vec2 p; void main(){ p=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 tint; varying vec2 p; void main(){
        float a=exp(-dot(p,p)*10.0); if(a<.004) discard;
        gl_FragColor=vec4(mix(tint,vec3(1.),a*.55),a*.9);
        #include <colorspace_fragment>
      }`,
      depthWrite: false, transparent: true, side: THREE.DoubleSide, toneMapped: false,
    }));
    spot.position.set(0,HEIGHT,-.045);
    spot.renderOrder=6;
    group.add(spot);
  }
  stopSpot(movingStop, MOVING_COLOR);
  stopSpot(fixedStop, FIXED_COLOR);

  let head = .38, movingDistance = FIXED_DISTANCE;
  let activeMoving = true, activeFixed = true, tracing = true;
  const activeLength = () => activeMoving && activeFixed ? Math.max(movingDistance, FIXED_DISTANCE)
    : activeMoving ? movingDistance : FIXED_DISTANCE;

  function placeMarkers() {
    const hidden = -100;
    const armDistance = head - SOURCE_DISTANCE;
    input.heads.value.set(tracing ? head : hidden, hidden);
    function armMarkers(arm, length, open) {
      arm.heads.value.set(tracing ? armDistance : hidden,
        tracing && open ? 2 * length - armDistance : hidden);
    }
    armMarkers(moving, movingDistance, activeMoving);
    armMarkers(fixed, FIXED_DISTANCE, activeFixed);
    screen.heads.value.set(tracing && activeMoving ? armDistance - 2 * movingDistance : hidden,
      tracing && activeFixed ? armDistance - 2 * FIXED_DISTANCE : hidden);
  }

  function update(values) {
    activeMoving = values.arm !== 'fixed';
    activeFixed = values.arm !== 'moving';
    tracing = values.trace !== 'off';
    movingDistance = FIXED_DISTANCE + .18 * values.displacement;
    moving.endPoint.value.x = activeMoving ? movingDistance : STOP_FACE;
    fixed.endPoint.value.z = activeFixed ? FIXED_DISTANCE : STOP_FACE;
    movingStop.visible = !activeMoving;
    fixedStop.visible = !activeFixed;
    screen.energy.value = activeMoving && activeFixed ? .91 : .60;
    placeMarkers();
  }

  function getStage() {
    const arm = activeLength();
    if (head < SOURCE_DISTANCE) return 'incident';
    if (head < SOURCE_DISTANCE + arm) return 'outward';
    if (head < SOURCE_DISTANCE + 2 * arm) return 'return';
    return 'output';
  }
  function seek(stage, values) {
    if (values) update(values);
    const arm = activeLength();
    const positions = {
      incident: SOURCE_DISTANCE * .55, split: SOURCE_DISTANCE,
      outward: SOURCE_DISTANCE + arm * .50, reflect: SOURCE_DISTANCE + arm,
      return: SOURCE_DISTANCE + arm * 1.50, recombine: SOURCE_DISTANCE + 2*arm,
      output: SOURCE_DISTANCE + 2*arm + SCREEN_DISTANCE*.50,
      screen: SOURCE_DISTANCE + 2*arm + SCREEN_DISTANCE,
    };
    if (Object.hasOwn(positions, stage)) head = positions[stage];
    placeMarkers();
  }
  return {
    update, getStage, seek,
    restart() { head = .38; placeMarkers(); },
    frame(dt) {
      if (tracing && dt > 0) {
        head = (head + dt * TRACE_SPEED) % (SOURCE_DISTANCE + 2*activeLength() + SCREEN_DISTANCE + .28);
        placeMarkers();
      }
    },
  };
}
