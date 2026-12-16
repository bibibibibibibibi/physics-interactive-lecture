export function createLabel(THREE, caption, {
  color = '#eaf4ff',
  height = 0.29,
  position = [0, 0, 0],
} = {}) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const font = '600 38px -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.font = font;
  canvas.width = Math.ceil(ctx.measureText(caption).width) + 48;
  canvas.height = 72;
  ctx.font = font;
  ctx.beginPath();
  ctx.roundRect(2, 2, canvas.width - 4, 68, 15);
  ctx.fillStyle = 'rgba(9, 21, 38, 0.90)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(158, 204, 255, 0.40)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(caption, 24, 37);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const label = new THREE.Sprite(material);
  label.position.fromArray(position);
  label.scale.set(height * canvas.width / canvas.height, height, 1);
  return label;
}

export function createTube(THREE, points, {
  color = 0x78bbfc,
  radius = 0.016,
  opacity = 1,
  closed = false,
  smooth = false,
  segments,
} = {}) {
  const vectors = points.map(point => point.isVector3 ? point : new THREE.Vector3(...point));
  const path = smooth ? new THREE.CatmullRomCurve3(vectors, closed) : new THREE.CurvePath();
  if (!smooth) {
    for (let i = 1; i < vectors.length; i++) path.add(new THREE.LineCurve3(vectors[i - 1], vectors[i]));
    if (closed) path.add(new THREE.LineCurve3(vectors.at(-1), vectors[0]));
  }
  const geometry = new THREE.TubeGeometry(path, segments ?? Math.max(12, Math.min(192, vectors.length * 2)), radius, 8, closed);
  const material = new THREE.MeshBasicMaterial({
    color,
    opacity,
    transparent: opacity < 1,
    depthWrite: opacity === 1,
    toneMapped: false,
  });
  return new THREE.Mesh(geometry, material);
}
