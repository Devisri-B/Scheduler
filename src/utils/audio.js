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

let ambientFilter = null;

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
  if (ambientFilter) {
    try {
      ambientFilter.disconnect();
    } catch (e) {}
    ambientFilter = null;
  }
}

// Organic Ambient Soundscape Generator Engine (No Static / Harsh Noise)
export function startAmbientSound(type = 'rain') {
  try {
    stopAmbientSound();
    const ctx = getAudioContext();
    if (!ctx) return;

    const bufferSize = 3 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let lastOut = 0.0;
    let b0=0, b1=0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;

      if (type === 'rain' || type === 'heavy_rain') {
        // Deep organic rain acoustic with soft drop pitter-patter
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        
        // Add random soft rain pitter-patter drop impulses
        if (Math.random() < 0.003) {
          output[i] += (Math.random() * 0.15);
        }
      } else if (type === 'ocean' || type === 'waves') {
        // Rolling ocean wave spectrum
        output[i] = (lastOut + 0.015 * white) / 1.015;
        lastOut = output[i];
      } else if (type === 'campfire') {
        // Warm brown rumble + crackle pops
        output[i] = (lastOut + 0.03 * white) / 1.03;
        lastOut = output[i];
        if (Math.random() < 0.0015) {
          output[i] += (Math.random() > 0.5 ? 0.3 : -0.3);
        }
      } else if (type === 'cafe') {
        // Warm room hum
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        output[i] = (b0 + b1) * 0.05 + Math.sin(i * 0.005) * 0.005;
      } else {
        // Deep Brown Noise
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
      }
    }

    ambientSource = ctx.createBufferSource();
    ambientSource.buffer = noiseBuffer;
    ambientSource.loop = true;

    // Acoustic Lowpass Filter to strip away harsh high-frequency static noise
    ambientFilter = ctx.createBiquadFilter();
    ambientFilter.type = 'lowpass';

    if (type === 'rain') {
      ambientFilter.frequency.setValueAtTime(750, ctx.currentTime); // Soft cozy rain
    } else if (type === 'heavy_rain') {
      ambientFilter.frequency.setValueAtTime(450, ctx.currentTime); // Heavy storm downpour
    } else if (type === 'ocean' || type === 'waves') {
      ambientFilter.frequency.setValueAtTime(600, ctx.currentTime);
    } else if (type === 'campfire') {
      ambientFilter.frequency.setValueAtTime(550, ctx.currentTime);
    } else if (type === 'cafe') {
      ambientFilter.frequency.setValueAtTime(800, ctx.currentTime);
    } else {
      ambientFilter.frequency.setValueAtTime(500, ctx.currentTime);
    }

    ambientGain = ctx.createGain();
    const volume = (type === 'heavy_rain' ? 0.18 : 0.12);
    ambientGain.gain.setValueAtTime(volume, ctx.currentTime);

    // Dynamic LFO Filter modulation for Ocean Waves & Storm Sweeps
    if (type === 'ocean' || type === 'waves') {
      ambientLfo = ctx.createOscillator();
      ambientLfoGain = ctx.createGain();

      // 9-second wave swell and retreat cycle
      ambientLfo.frequency.setValueAtTime(0.11, ctx.currentTime);
      ambientLfoGain.gain.setValueAtTime(350, ctx.currentTime);

      ambientLfo.connect(ambientLfoGain);
      ambientLfoGain.connect(ambientFilter.frequency);
      ambientLfo.start();
    }

    ambientSource.connect(ambientFilter);
    ambientFilter.connect(ambientGain);
    ambientGain.connect(ctx.destination);

    ambientSource.start();
  } catch (e) {
    console.error('Ambient sound error:', e);
  }
}
