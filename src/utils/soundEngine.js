// Web Audio API & HTML5 Audio Fallback Sound Engine
// Provides loud, crisp, zero-dependency bell chimes for Pomodoro & Break timer events.

let audioCtx = null;

/**
 * Get or initialize shared Web AudioContext and ensure it is resumed
 */
export const getSharedAudioContext = () => {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

/**
 * Unlock Web Audio Context on user interaction (Click / Tap / Keydown)
 */
export const unlockAudioContext = () => {
  const ctx = getSharedAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
};

// Global click & key listeners to ensure browser audio policies allow playback
if (typeof window !== 'undefined') {
  window.addEventListener('click', unlockAudioContext, { passive: true });
  window.addEventListener('touchstart', unlockAudioContext, { passive: true });
  window.addEventListener('keydown', unlockAudioContext, { passive: true });
}

/**
 * Generate a rich PCM WAV chime Data URI as HTML5 Audio fallback
 */
const createChimeDataUri = (frequencies = [523.25, 659.25, 783.99, 1046.50], durationMs = 1200) => {
  try {
    const sampleRate = 44100;
    const numSamples = Math.floor((sampleRate * durationMs) / 1000);
    const buffer = new Uint8Array(44 + numSamples * 2); // 16-bit PCM mono
    
    // RIFF header
    buffer[0] = 82; buffer[1] = 73; buffer[2] = 70; buffer[3] = 70; // "RIFF"
    const fileLen = 36 + numSamples * 2;
    buffer[4] = fileLen & 0xff; buffer[5] = (fileLen >> 8) & 0xff; buffer[6] = (fileLen >> 16) & 0xff; buffer[7] = (fileLen >> 24) & 0xff;
    buffer[8] = 87; buffer[9] = 65; buffer[10] = 86; buffer[11] = 69; // "WAVE"
    
    // fmt subchunk
    buffer[12] = 102; buffer[13] = 109; buffer[14] = 116; buffer[15] = 32; // "fmt "
    buffer[16] = 16; buffer[17] = 0; buffer[18] = 0; buffer[19] = 0; // Subchunk1Size
    buffer[20] = 1; buffer[21] = 0; // PCM
    buffer[22] = 1; buffer[23] = 0; // 1 channel
    buffer[24] = sampleRate & 0xff; buffer[25] = (sampleRate >> 8) & 0xff; buffer[26] = (sampleRate >> 16) & 0xff; buffer[27] = (sampleRate >> 24) & 0xff;
    const byteRate = sampleRate * 2;
    buffer[28] = byteRate & 0xff; buffer[29] = (byteRate >> 8) & 0xff; buffer[30] = (byteRate >> 16) & 0xff; buffer[31] = (byteRate >> 24) & 0xff;
    buffer[32] = 2; buffer[33] = 0; // BlockAlign (16 bit mono = 2)
    buffer[34] = 16; buffer[35] = 0; // BitsPerSample
    
    // data subchunk
    buffer[36] = 100; buffer[37] = 97; buffer[38] = 116; buffer[39] = 97; // "data"
    const dataSize = numSamples * 2;
    buffer[40] = dataSize & 0xff; buffer[41] = (dataSize >> 8) & 0xff; buffer[42] = (dataSize >> 16) & 0xff; buffer[43] = (dataSize >> 24) & 0xff;
    
    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      const decay = Math.pow(1 - (i / numSamples), 1.5);
      
      let sum = 0;
      frequencies.forEach((freq) => {
        sum += Math.sin(2 * Math.PI * freq * t) * 0.25;
      });
      
      const sampleVal = Math.floor(sum * decay * 32700);
      const clamped = Math.max(-32768, Math.min(32767, sampleVal));
      
      const offset = 44 + i * 2;
      buffer[offset] = clamped & 0xff;
      buffer[offset + 1] = (clamped >> 8) & 0xff;
    }

    let binary = '';
    const chunkSize = 8192;
    for (let i = 0; i < buffer.length; i += chunkSize) {
      const sub = buffer.subarray(i, i + chunkSize);
      binary += String.fromCharCode.apply(null, sub);
    }
    return 'data:audio/wav;base64,' + btoa(binary);
  } catch (e) {
    return null;
  }
};

const playHtml5FallbackChime = (frequencies, durationMs = 1200) => {
  try {
    const dataUri = createChimeDataUri(frequencies, durationMs);
    if (dataUri) {
      const audio = new Audio(dataUri);
      audio.volume = 1.0;
      audio.play().catch((e) => console.warn('HTML5 Audio playback note:', e));
    }
  } catch (e) {}
};

/**
 * Play Pomodoro Finish Bell Sound (Loud, Resonant Metallic Chime)
 */
export const playPomodoroCompleteSound = () => {
  unlockAudioContext();
  const freqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 Major Chord
  
  try {
    const ctx = getSharedAudioContext();
    if (ctx) {
      const now = ctx.currentTime;
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        
        // Loud attack, smooth exponential decay bell curve
        gain.gain.setValueAtTime(0.75, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 1.4);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 1.45);
      });
    }
  } catch (err) {}

  playHtml5FallbackChime(freqs, 1400);
};

/**
 * Play Break Finish Sound (Energetic Ascending Chime: "Time to focus!")
 */
export const playBreakCompleteSound = () => {
  unlockAudioContext();
  const freqs = [659.25, 880.00, 1046.50, 1318.51]; // E5, A5, C6, E6
  
  try {
    const ctx = getSharedAudioContext();
    if (ctx) {
      const now = ctx.currentTime;
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.15);
        
        gain.gain.setValueAtTime(0.7, now + idx * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.15 + 1.1);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + idx * 0.15);
        osc.stop(now + idx * 0.15 + 1.15);
      });
    }
  } catch (err) {}

  playHtml5FallbackChime(freqs, 1200);
};

/**
 * Play Break Start Sound (Soft relaxing chime: "Take a breath")
 */
export const playBreakStartSound = () => {
  unlockAudioContext();
  const freqs = [392.00, 523.25, 659.25]; // G4, C5, E5
  
  try {
    const ctx = getSharedAudioContext();
    if (ctx) {
      const now = ctx.currentTime;
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.2);
        
        gain.gain.setValueAtTime(0.6, now + idx * 0.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.2 + 1.2);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + idx * 0.2);
        osc.stop(now + idx * 0.2 + 1.25);
      });
    }
  } catch (err) {}

  playHtml5FallbackChime(freqs, 1200);
};

/**
 * Play Task Completion Sound (Quick uplifting chime)
 */
export const playTaskCompleteSound = () => {
  unlockAudioContext();
  try {
    const ctx = getSharedAudioContext();
    if (ctx) {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1760, now + 0.18);
      
      gain.gain.setValueAtTime(0.6, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now);
      osc.stop(now + 0.4);
    }
  } catch (err) {}

  playHtml5FallbackChime([880, 1760], 400);
};

/**
 * Play Level Up / Milestone Sound
 */
export const playLevelUpSound = () => {
  unlockAudioContext();
  const freqs = [523.25, 659.25, 783.99, 1046.50];
  try {
    const ctx = getSharedAudioContext();
    if (ctx) {
      const now = ctx.currentTime;
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.6, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.55);
      });
    }
  } catch (err) {}

  playHtml5FallbackChime(freqs, 800);
};

/**
 * Play Task Overtime Alert Sound
 */
export const playTaskOvertimeSound = () => {
  unlockAudioContext();
  const freqs = [659.25, 440.00, 659.25, 440.00];
  try {
    const ctx = getSharedAudioContext();
    if (ctx) {
      const now = ctx.currentTime;
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + idx * 0.18);
        gain.gain.setValueAtTime(0.5, now + idx * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.18 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.18);
        osc.stop(now + idx * 0.18 + 0.28);
      });
    }
  } catch (err) {}

  playHtml5FallbackChime(freqs, 800);
};

/**
 * Play Water Bubble Log Sound
 */
export const playWaterBubbleSound = () => {
  unlockAudioContext();
  const freqs = [600, 900, 1200];
  try {
    const ctx = getSharedAudioContext();
    if (ctx) {
      const now = ctx.currentTime;
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + idx * 0.08 + 0.06);
        gain.gain.setValueAtTime(0.5, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.12);
      });
    }
  } catch (err) {}

  playHtml5FallbackChime(freqs, 300);
};

/**
 * Play Drift Distraction Log Sound
 */
export const playDriftSound = () => {
  unlockAudioContext();
  const freqs = [320, 240];
  try {
    const ctx = getSharedAudioContext();
    if (ctx) {
      const now = ctx.currentTime;
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.4, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.22);
      });
    }
  } catch (err) {}

  playHtml5FallbackChime(freqs, 350);
};
