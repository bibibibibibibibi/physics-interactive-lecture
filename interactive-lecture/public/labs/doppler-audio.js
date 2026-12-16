// The scene supplies retarded-time frequencies. Two voices cover the two arrivals
// inside a supersonic cone. The onboard monitor uses the same timbre at the source pitch.
const sourcePitch = 150;
const rampSeconds = 0.018;

function createEngineVoice(context, bus, wave) {
  const oscillator = context.createOscillator();
  oscillator.setPeriodicWave(wave);
  oscillator.frequency.value = sourcePitch;
  const level = context.createGain();
  level.gain.value = 0;
  oscillator.connect(level).connect(bus);
  oscillator.start();
  return { oscillator, level };
}

// An N-shaped pressure pulse with rounded shock fronts, zero net offset, and a bounded peak.
function sonicBoomBuffer(context) {
  const seconds = 0.14;
  const buffer = context.createBuffer(1, Math.round(context.sampleRate * seconds), context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i += 1) {
    const t = i / (samples.length - 1);
    const edge = Math.min(t, 1 - t);
    const window = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, edge / 0.034));
    samples[i] = 0.12 * (1 - 2 * t) * window;
  }
  return buffer;
}

function smooth(parameter, value, time, seconds = rampSeconds) {
  // Avoid queueing the same target repeatedly while the scene is stationary.
  parameter.setTargetAtTime(value, time, seconds);
}

export function createFlybyAudio() {
  let context;
  let master;
  let voices = [];
  let pulse;
  let pulseBuffer;
  let widget;
  let toggle;
  let mode;
  let status;
  let enabled = false;
  let ready = false;
  let disposed = false;
  let previous;
  let lastFrame;
  let lastHeard = false;
  let activation = 0;
  let suspendTimer;
  const targets = [];
  const Audio = window.AudioContext || window.webkitAudioContext;

  function initAudio() {
    context = new Audio();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    // An engine-like harmonic tone with a clearly identifiable fundamental.
    const sine = new Float32Array([0, 1, 0.33, 0.20, 0.08, 0.05, 0.025]);
    const wave = context.createPeriodicWave(new Float32Array(sine.length), sine);
    voices = [createEngineVoice(context, master, wave), createEngineVoice(context, master, wave)];
    pulseBuffer = sonicBoomBuffer(context);
  }

  function updateToggle() {
    if (!toggle) return;
    toggle.textContent = enabled ? '关闭声音' : '开启声音';
    toggle.setAttribute('aria-pressed', String(enabled));
  }

  function stopPulse() {
    if (!pulse) return;
    // Fade independently, so a quick seek or mode change cannot restore an old boom.
    const old = pulse;
    pulse = null;
    const now = context.currentTime;
    smooth(old.level.gain, 0, now, 0.005);
    old.source.stop(now + 0.035);
  }

  function playPulse() {
    stopPulse();
    const source = context.createBufferSource();
    const level = context.createGain();
    source.buffer = pulseBuffer;
    source.connect(level).connect(master);
    pulse = { source, level };
    source.onended = () => {
      if (pulse?.source === source) pulse = null;
      source.disconnect();
      level.disconnect();
    };
    source.start();
  }

  function silence() {
    previous = undefined;
    if (!context) return;
    stopPulse();
    if (lastHeard) smooth(master.gain, 0, context.currentTime, 0.008);
    lastHeard = false;
    targets.length = 0;
  }

  function disable() {
    enabled = false;
    ready = false;
    activation++;
    silence();
    updateToggle();
    clearTimeout(suspendTimer);
    if (context?.state === 'running') suspendTimer = setTimeout(() => {
      if (!enabled && !disposed && context.state === 'running') context.suspend().catch(() => {});
    }, 75);
  }

  function mix(frame) {
    if (!ready || !enabled || !context) return;
    if (!frame || !frame.playing || frame.reset || document.hidden || !Number.isFinite(frame.time)) {
      silence();
      return;
    }
    const onboard = mode?.value === 'source';
    const arrivals = Array.isArray(frame.branches) ? frame.branches.filter(branch =>
      Number.isFinite(branch.frequency) && branch.frequency !== 0 && Number.isFinite(branch.distance)) : [];
    const sources = onboard
      ? (frame.sourceActive === false ? [] : [{ frequency: sourcePitch, distance: 0 }])
      : arrivals.slice(0, voices.length);
    const now = context.currentTime;
    const backwards = previous !== undefined && frame.time < previous;
    if (backwards) silence();
    for (let i = 0; i < voices.length; i++) {
      const branch = sources[i];
      const gain = branch ? (onboard ? 0.29 : 0.41 / Math.hypot(1, Math.max(0, branch.distance))) / Math.sqrt(sources.length) : 0;
      const pitch = branch ? Math.max(35, Math.min(2400, Math.abs(branch.frequency))) : sourcePitch;
      const old = targets[i];
      const { oscillator, level } = voices[i];
      if (!old || old.pitch !== pitch) {
        if (!old || old.gain === 0) oscillator.frequency.setValueAtTime(pitch, now);
        else smooth(oscillator.frequency, pitch, now, 0.013);
      }
      if (!old || old.gain !== gain) smooth(level.gain, gain, now);
      targets[i] = { pitch, gain };
    }
    if (!lastHeard) smooth(master.gain, 0.43, now);
    lastHeard = true;
    if (!onboard && previous !== undefined && Number.isFinite(frame.boomTime)
      && previous < frame.boomTime && frame.time >= frame.boomTime) playPulse();
    previous = frame.time;
  }

  async function changeEnabled() {
    if (enabled) { disable(); return; }
    if (!Audio || disposed || document.hidden) return;
    const ticket = ++activation;
    enabled = true;
    clearTimeout(suspendTimer);
    updateToggle();
    status.hidden = true;
    try {
      // Both construction and the first resume are reached from the user's click.
      if (!context) initAudio();
      await context.resume();
      if (ticket !== activation || disposed || !enabled) return;
      ready = true;
      mix(lastFrame);
    } catch {
      if (ticket !== activation) return;
      disable();
      status.textContent = '当前浏览器无法开启声音。';
      status.hidden = false;
    }
  }

  function onVisibility() { if (document.hidden) disable(); }

  function attach(container) {
    if (disposed) return;
    if (widget) { container.append(widget); return; }
    widget = document.createElement('div');
    widget.className = 'flyby-audio';
    toggle = document.createElement('button');
    toggle.setAttribute('type', 'button');
    toggle.dataset.flybyAudioToggle = '';
    toggle.disabled = !Audio;
    updateToggle();
    toggle.addEventListener('click', changeEnabled);
    mode = document.createElement('select');
    mode.setAttribute('aria-label', '听音位置');
    mode.className = 'experiment-select';
    mode.dataset.flybyAudioPosition = '';
    mode.add(new Option('地面听感', 'ground'));
    mode.add(new Option('机上原声', 'source'));
    mode.addEventListener('change', () => { previous = undefined; stopPulse(); mix(lastFrame); });
    status = document.createElement('small');
    status.setAttribute('role', 'status');
    status.hidden = Boolean(Audio);
    if (!Audio) status.textContent = '当前浏览器不支持声音播放。';
    widget.append(toggle, mode, status);
    container.append(widget);
    window.addEventListener('blur', disable);
    window.addEventListener('pagehide', disable);
    document.addEventListener('visibilitychange', onVisibility);
  }

  function sync(frame) {
    if (disposed) return;
    lastFrame = frame;
    mix(frame);
  }

  function dispose() {
    if (disposed) return;
    disable();
    disposed = true;
    clearTimeout(suspendTimer);
    window.removeEventListener('blur', disable);
    window.removeEventListener('pagehide', disable);
    document.removeEventListener('visibilitychange', onVisibility);
    widget?.remove();
    if (context) {
      // Give the envelope a few milliseconds to reach silence before closing the graph.
      for (const { oscillator } of voices) oscillator.stop(context.currentTime + 0.055);
      setTimeout(() => { if (context.state !== 'closed') context.close().catch(() => {}); }, 80);
    }
  }

  return { attach, sync, dispose };
}
