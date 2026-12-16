// Common finishes for hardware. Experiment-specific visual encodings live in the scene.
const finishes = {
  brushedSteel: { color:0xa8adaa, metalness:.88, roughness:.45 },
  polishedSteel: { color:0xe6e7e4, metalness:.96, roughness:.17 },
  darkMetal: { color:0x394347, metalness:.74, roughness:.42 },
  enamel: { color:0x35545a, metalness:.32, roughness:.56 },
  housing: { color:0xd5d4c9, metalness:.30, roughness:.54 },
  rubber: { color:0x262a2a, metalness:.01, roughness:.81 },
  brass: { color:0xb99b63, metalness:.86, roughness:.36 },
  frame: { color:0x526061, metalness:.15, roughness:.63 },
  worktop: { color:0x626d6b, metalness:.04, roughness:.88 },
};

export function equipmentMaterial(THREE, role, roughnessMap = null) {
  if (!Object.hasOwn(finishes, role)) throw new Error('Unknown equipment finish: ' + role);
  return new THREE.MeshStandardMaterial({
    ...finishes[role], name: 'Equipment ' + role, roughnessMap,
  });
}

export function surfaceGrain(THREE, brushed) {
  const side = 256;
  const pixels = new Uint8Array(side * side * 4);
  let seed = 47;
  const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  for (let y = 0; y < side; y++) {
    const line = brushed ? (random() - .5) * 52 : 0;
    for (let x = 0; x < side; x++) {
      const value = Math.round(187 + line + (random() - .5) * (brushed ? 19 : 68));
      const i = (y * side + x) * 4;
      pixels[i] = pixels[i + 1] = pixels[i + 2] = value;
      pixels[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(pixels, side, side);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(brushed ? 2 : 5, brushed ? 3 : 5);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
