let context;
let master;
let ambientNodes = [];
let muted = false;

function ensureContext() {
  if (!context) {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = muted ? 0 : 0.82;
    master.connect(context.destination);
  }

  if (context.state === "suspended") context.resume();
  return context;
}

function tone({
  frequency = 220,
  endFrequency,
  duration = 0.8,
  gain = 0.04,
  pan = 0,
  type = "sine",
  delay = 0,
}) {
  const ctx = ensureContext();
  const now = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const amplitude = ctx.createGain();
  const panner = ctx.createStereoPanner();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  if (endFrequency) {
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
  }

  panner.pan.value = pan;
  amplitude.gain.setValueAtTime(0.0001, now);
  amplitude.gain.exponentialRampToValueAtTime(gain, now + Math.min(0.12, duration / 3));
  amplitude.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(amplitude).connect(panner).connect(master);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.05);
}

function noiseSweep(duration = 1.4) {
  const ctx = ensureContext();
  const frames = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const channel = buffer.getChannelData(0);

  for (let i = 0; i < frames; i += 1) {
    const envelope = Math.sin((Math.PI * i) / frames);
    channel[i] = (Math.random() * 2 - 1) * envelope;
  }

  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const amplitude = ctx.createGain();
  const now = ctx.currentTime;

  source.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1800, now);
  filter.frequency.exponentialRampToValueAtTime(180, now + duration);
  amplitude.gain.setValueAtTime(0.0001, now);
  amplitude.gain.exponentialRampToValueAtTime(0.025, now + 0.22);
  amplitude.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  source.connect(filter).connect(amplitude).connect(master);
  source.start(now);
  source.stop(now + duration);
}

export function playDive() {
  ensureContext();
  noiseSweep(1.45);
  tone({ frequency: 126, endFrequency: 47, duration: 1.55, gain: 0.055 });
  tone({ frequency: 192, endFrequency: 71, duration: 1.35, gain: 0.018, delay: 0.08 });
  startAmbience();
}

export function playEmissions() {
  [-0.68, 0.66, 0.58, -0.56].forEach((pan, index) => {
    tone({
      frequency: 286 + index * 37,
      endFrequency: 174 + index * 18,
      duration: 0.88,
      gain: 0.025,
      pan,
      delay: index * 0.14,
    });
  });
}

export function playHover(pan = 0) {
  tone({ frequency: 392, endFrequency: 330, duration: 0.36, gain: 0.013, pan });
}

export function playReturn(pan = 0) {
  tone({ frequency: 184, endFrequency: 318, duration: 1.05, gain: 0.045, pan });
  tone({ frequency: 276, endFrequency: 438, duration: 1.18, gain: 0.022, pan: pan * 0.5, delay: 0.08 });
  tone({ frequency: 438, duration: 1.6, gain: 0.013, pan: 0, delay: 0.92 });
}

export function playResolution() {
  [196, 246.94, 329.63].forEach((frequency, index) => {
    tone({ frequency, duration: 2.2, gain: 0.017, delay: index * 0.05 });
  });
}

function startAmbience() {
  if (ambientNodes.length) return;
  const ctx = ensureContext();
  const oscillator = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const amplitude = ctx.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = 42;
  filter.type = "lowpass";
  filter.frequency.value = 90;
  amplitude.gain.value = 0.012;
  oscillator.connect(filter).connect(amplitude).connect(master);
  oscillator.start();
  ambientNodes = [oscillator, amplitude];
}

export function stopAmbience() {
  const ctx = ensureContext();
  const [, amplitude] = ambientNodes;
  if (amplitude) {
    amplitude.gain.cancelScheduledValues(ctx.currentTime);
    amplitude.gain.setValueAtTime(amplitude.gain.value, ctx.currentTime);
    amplitude.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
  }
  window.setTimeout(() => {
    ambientNodes.forEach((node) => {
      try {
        node.stop?.();
      } catch {
        // Already stopped.
      }
      node.disconnect?.();
    });
    ambientNodes = [];
  }, 600);
}

export function toggleMute() {
  muted = !muted;
  if (master && context) {
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.linearRampToValueAtTime(muted ? 0 : 0.82, context.currentTime + 0.15);
  }
  return muted;
}
