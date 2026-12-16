// Natural Earth 1:110m Land (v4.1.0), public domain.
// https://www.naturalearthdata.com/downloads/110m-physical-vectors/
// The 2:1 texture runs west to east, north to south. Three.js puts u=0.5
// on +x, increasing u toward -z. With +y north this is eastward.
const earthImage = typeof Image === 'undefined' ? null : new Image();
if (earthImage) {
  earthImage.src = new URL('./geomagnetic-earth.webp', import.meta.url).href;
  // Load before the scene first renders, including in a paused lesson.
  await earthImage.decode().catch(() => {});
}

export function globeTexture(THREE) {
  if (!earthImage?.naturalWidth) return null;
  const texture = new THREE.Texture(earthImage);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
