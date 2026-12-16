// A single liquid surface can start as several sessile drops. Normalize the
// integrated height of its triangular facets to the lever-rule liquid volume.
export function createCondensate(THREE, cell, {bore, floorY}) {
  const rings = 26, sectors = 88;
  const vertices = [0, 0, 0], triangles = [];
  const index = (ring, sector) => ring === 0 ? 0 : 1 + (ring - 1) * sectors + (sector % sectors);
  for (let ring = 1; ring <= rings; ring++) {
    for (let s = 0; s < sectors; s++) {
      const angle = s * 2 * Math.PI / sectors;
      vertices.push(bore * ring / rings * Math.cos(angle), 0, bore * ring / rings * Math.sin(angle));
      const a = index(ring - 1, s), b = index(ring, s), c = index(ring, s + 1);
      triangles.push(a, c, b);
      if (ring > 1) triangles.push(a, index(ring - 1, s + 1), c);
    }
  }
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.Float32BufferAttribute(vertices, 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', position);
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  geometry.attributes.normal.setUsage(THREE.DynamicDrawUsage);

  // Each facet's contribution to volume is its projected area multiplied
  // by the mean of its three vertex heights.
  const weights = new Float64Array(position.count);
  let area = 0;
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = [triangles[i], triangles[i + 1], triangles[i + 2]];
    const abx = position.getX(b)-position.getX(a), abz = position.getZ(b)-position.getZ(a);
    const acx = position.getX(c)-position.getX(a), acz = position.getZ(c)-position.getZ(a);
    const patch = .5 * Math.abs(abx*acz - acx*abz);
    weights[a] += patch/3; weights[b] += patch/3; weights[c] += patch/3;
    area += patch;
  }

  // Pinning sites on the optical floor, in units of bore radius.
  const sites = [[-.34,.34,.38],[.28,.40,.29],[-.01,-.18,.32],[.51,-.23,.22],[-.52,-.33,.19]];
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: {
      averageHeight: {value: 0}, contrast: {value: 0}, relief: {value: 0}, boreRadius: {value:bore},
      floorWet: {value:0}, footprint: {value:1},
      sites: {value:sites.map(([x,z,size]) => new THREE.Vector3(x,z,1/(size*size)))},
    },
    vertexShader: `uniform float averageHeight;
      uniform float boreRadius;
      varying float wetDepth; varying vec3 nView; varying vec3 toEye; varying vec2 floorPoint;
      void main() {
        wetDepth = averageHeight + position.y;
        floorPoint = position.xz / boreRadius;
        nView = mat3(modelMatrix) * normal;
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        toEye = cameraPosition - (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `uniform float boreRadius; uniform float contrast; uniform float relief; uniform float floorWet;
      uniform float footprint; uniform vec3 sites[5];
      varying float wetDepth; varying vec3 nView; varying vec3 toEye; varying vec2 floorPoint;
      void main() {
        if (wetDepth < 0.000015) discard;
        vec3 n = normalize(nView), eye = normalize(toEye);
        // Fresnel reflection of the same long window and strip as the vessel.
        // Normal incidence transmits the dark cell floor through each bead.
        float edge = pow(1.0-clamp(dot(n,eye),0.0,1.0), 4.0);
        vec3 reflected = reflect(-eye,n);
        float sky = smoothstep(-.20,.65,reflected.y);
        vec2 az = reflected.xz / max(.001,length(reflected.xz));
        float box = smoothstep(.89,.98,dot(az,vec2(-.83,.557))) * (1.-smoothstep(.53,.83,abs(reflected.y-.25)));
        float strip = smoothstep(.965,.995,dot(az,vec2(.52,-.854))) * (1.-smoothstep(.48,.94,abs(reflected.y-.22)));
        float reflection = .055 + .85*edge;
        vec3 room = mix(vec3(.034,.044,.047),vec3(.68,.75,.77),sky) + vec3(2.4,2.22,1.88)*box + vec3(2.10,2.30,2.5)*strip;
        vec3 bed = mix(vec3(.045,.074,.078), vec3(.16,.22,.23), smoothstep(-.72,.63,floorPoint.y));
        vec3 water = mix(bed,room,reflection);
        float coverage = 1.0;
        if (relief > 0.0) {
          float distance2 = 1000.0;
          for (int k = 0; k < 5; k++) {
            vec2 d = floorPoint - sites[k].xy;
            distance2 = min(distance2, dot(d,d) * sites[k].z);
          }
          float aa = max(fwidth(distance2), .00001);
          float bead = 1.0 - smoothstep(footprint-aa*.5, footprint+aa*.5, distance2);
          coverage = mix(bead, 1.0, floorWet);
          // Refraction distorts the optical floor below the curved portions.
          vec3 transmitted = refract(-eye,n,1.0/1.24);
          vec2 floorHit = floorPoint + transmitted.xz * wetDepth / max(.08,-transmitted.y) / boreRadius;
          float lifted = smoothstep(-.5,.65,floorHit.y) + .45*smoothstep(.70,.97,length(floorHit));
          vec3 glass = mix(vec3(.033,.065,.072),vec3(.17,.24,.25),lifted);
          water = mix(water, mix(glass,room,.10+.87*edge) + (.49*box+.40*strip)*room, relief*bead);
        }
        float opacity = coverage * (.55 + .35*edge + .09*relief) * contrast * smoothstep(0., .0015, wetDepth);
        gl_FragColor = vec4(water, opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const surface = new THREE.Mesh(geometry, material);
  surface.name = 'CO₂ · liquid surface';
  surface.renderOrder = 4;
  surface.frustumCulled = false;
  surface.visible = false;
  cell.add(surface);

  const radiiSquared = sites.map(([cx, cz, size]) =>
    Float32Array.from(weights, (_, i) => ((position.getX(i)/bore - cx)**2 +
      (position.getZ(i)/bore - cz)**2) / (size * size)));
  const edgeMask = Float32Array.from(weights, (_, i) => 1 - THREE.MathUtils.smoothstep(
    Math.hypot(position.getX(i), position.getZ(i))/bore, .88, .998));
  const profile = new Float32Array(position.count);
  // A wetting rim climbs the glass. Subtract its area-weighted mean so that
  // the curved surface encloses exactly the same liquid volume as a flat one.
  const wetting = Float32Array.from(weights, (_, i) =>
    Math.exp(12*(Math.hypot(position.getX(i),position.getZ(i))/bore-1)));
  const meanWetting = weights.reduce((sum,w,i)=>sum+w*wetting[i],0)/area;
  let lastRim = NaN;

  function update(meanHeight, moleFraction, densityGap, vaporHeight) {
    // Drops spread and meet as condensation proceeds. Their excess above
    // the wetting film vanishes continuously, leaving a level bulk interface.
    const relief = (1 - THREE.MathUtils.smoothstep(moleFraction, .035, .235)) *
      THREE.MathUtils.smoothstep(densityGap, 0, .34);
    const filmHeight = meanHeight * (1 - relief);
    const rise = .024*(1-relief)*THREE.MathUtils.smoothstep(densityGap,0,.8)*
      THREE.MathUtils.smoothstep(filmHeight,0,.060)*THREE.MathUtils.smoothstep(vaporHeight,0,.075);
    const wallHeight = filmHeight + rise*(1-meanWetting);
    let topHeight = wallHeight;
    const reshape = relief > 0 || rise !== lastRim;
    if (relief > 0) {
      const footprint = Math.max(.024, (moleFraction / .02) ** (2/3));
      material.uniforms.footprint.value = footprint;
      let integral = 0, peak = 0;
      for (let i = 0; i < position.count; i++) {
        let shape = 0;
        for (let k = 0; k < sites.length; k++) {
          const rho2 = radiiSquared[k][i] / footprint;
          if (rho2 >= 1) continue;
          // The cap is a section of a sphere with a finite contact angle.
          const cap = (Math.sqrt(1.36 - rho2) - .6) * sites[k][2];
          shape = Math.max(shape, cap);
        }
        profile[i] = shape * edgeMask[i];
        integral += weights[i] * profile[i];
        peak = Math.max(peak, profile[i]);
      }
      const scale = meanHeight * relief * area / integral;
      for (let i = 0; i < position.count; i++)
        position.setY(i, filmHeight + scale*profile[i] - meanHeight + rise*(wetting[i]-meanWetting));
      topHeight = Math.max(wallHeight, filmHeight + scale*peak + rise*(1-meanWetting));
    } else if (reshape) {
      for (let i = 0; i < position.count; i++) position.setY(i, rise*(wetting[i]-meanWetting));
    }
    if (reshape) {
      position.needsUpdate = true;
      geometry.computeVertexNormals();
    }
    lastRim = relief > 0 ? NaN : rise;
    surface.visible = true;
    surface.position.y = floorY + meanHeight;
    material.uniforms.averageHeight.value = meanHeight;
    material.uniforms.floorWet.value = THREE.MathUtils.smoothstep(filmHeight, 0, .0015);
    material.uniforms.contrast.value = THREE.MathUtils.clamp(densityGap/1.12, 0, 1) *
      THREE.MathUtils.smoothstep(vaporHeight, 0, .035);
    material.uniforms.relief.value = relief;
    return {wallHeight, topHeight};
  }
  return {surface, update};
}
