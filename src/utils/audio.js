// Web Audio API helper for sound synthesis & expanded ambient white noise generators

let audioCtx = null;
let ambientSource = null;
let ambientGain = null;
let ambientLfo = null;
let ambientLfoGain = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playTimerCompleteSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const frequencies = [523.25, 659.25, 783.99]; // C5, E5, G5
    
    frequencies.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.15);
      
      gain.gain.setValueAtTime(0.2, now + index * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.15 + 0.4);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now + index * 0.15);
      osc.stop(now + index * 0.15 + 0.45);
    });
  } catch (e) {
    console.error('Audio error:', e);
  }
}

export function playDriftSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(329.63, now); // E4
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.3); // A3

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.3);
  } catch (e) {
    console.error('Audio error:', e);
  }
}

export function playClickSound() {
  // Disabled per user request
}

export function stopAmbientSound() {
  if (ambientSource) {
    try {
      ambientSource.stop();
      ambientSource.disconnect();
    } catch (e) {}
    ambientSource = null;
  }
  if (ambientLfo) {
    try {
      ambientLfo.stop();
      ambientLfo.disconnect();
    } catch (e) {}
    ambientLfo = null;
  }
}

// Advanced Ambient White Noise Generators Engine
export function startAmbientSound(type = 'rain') {
  try {
    stopAmbientSound();
    const ctx = getAudioContext();
    if (!ctx) return;

    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    let lastOut = 0.0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;

      if (type === 'white') {
        output[i] = white * 0.1;
      } else if (type === 'pink') {
        // Paul Kellet's filter method for Pink Noise
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.03;
        b6 = white * 0.115926;
      } else if (type === 'brown' || type === 'rain' || type === 'waves') {
        // Brown Noise filter
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 2.5;
      } else if (type === 'cafe') {
        // Warm Hum
        output[i] = (lastOut + 0.04 * white) / 1.04 + Math.sin(i * 0.01) * 0.01;
        lastOut = output[i];
      }
    }

    ambientSource = ctx.createBufferSource();
    ambientSource.buffer = noiseBuffer;
    ambientSource.loop = true;

    ambientGain = ctx.createGain();
    const baseVolume = type === 'white' ? 0.04 : 0.08;
    ambientGain.gain.setValueAtTime(baseVolume, ctx.currentTime);

    // Dynamic LFO modulation for Ocean Waves
    if (type === 'waves') {
      ambientLfo = ctx.createOscillator();
      ambientLfoGain = ctx.createGain();

      ambientLfo.frequency.setValueAtTime(0.12, ctx.currentTime); // Slow wave 8s cycle
      ambientLfoGain.gain.setValueAtTime(0.05, ctx.currentTime);

      ambientLfo.connect(ambientLfoGain);
      ambientLfoGain.connect(ambientGain.gain);
      ambientLfo.start();
    }

    ambientSource.connect(ambientGain);
    ambientGain.connect(ctx.destination);

    ambientSource.start();
  } catch (e) {
    console.error('Ambient sound error:', e);
  }
}
