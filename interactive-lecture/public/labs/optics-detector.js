const FONT = '12px system-ui, sans-serif';
const WIDTH = 280;

// The canvas uses fixed instrument coordinates, independent of its displayed CSS size.
export function createDetector(data, { title, description, height, draw, pick, key }) {
  if (!document.querySelector('link[data-optics-detector]')) {
    const sheet = document.createElement('link');
    sheet.rel = 'stylesheet';
    sheet.href = new URL('./optics-detector.css', import.meta.url).href;
    sheet.dataset.opticsDetector = '';
    document.head.append(sheet);
  }
  const figure = document.createElement('figure');
  figure.className = 'optics-detector';
  const caption = document.createElement('figcaption');
  caption.textContent = title;
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * 2;
  canvas.height = height * 2;
  canvas.setAttribute('aria-label', title + '。' + description);
  const hint = document.createElement('p');
  hint.textContent = description;
  const readout = document.createElement('output');
  readout.hidden = true;
  const buttons = document.createElement('div');
  buttons.className = 'optics-detector-tools';
  figure.append(caption, canvas, readout, hint, buttons);
  data.querySelector('.lab-pane-heading').after(figure);

  if (pick) {
    canvas.tabIndex = 0;
    canvas.addEventListener('click', event => {
      const bounds = canvas.getBoundingClientRect();
      pick((event.clientX - bounds.left) / bounds.width * WIDTH,
        (event.clientY - bounds.top) / bounds.height * height);
    });
    canvas.addEventListener('keydown', event => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (key(event.key, event.shiftKey)) event.preventDefault();
    });
  }
  const ctx = canvas.getContext('2d');
  return {
    setReading(value) {
      readout.hidden = !value;
      if (value !== readout.textContent) readout.textContent = value;
    },
    refresh() {
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.fillStyle = '#10253b';
      ctx.fillRect(0, 0, WIDTH, height);
      ctx.font = FONT;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      draw(ctx);
    },
    button(label, action) {
      const button = document.createElement('button');
      button.className = 'lab-control';
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', action);
      buttons.append(button);
      return button;
    },
  };
}

export function line(ctx, x1, y1, x2, y2, color, width = 1) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
