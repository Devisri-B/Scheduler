// Custom MP3 Ambient Sound Player for user-renamed audio tracks in assets/sounds
import heavyRain from '../assets/sounds/Heavy rain.mp3';
import rainAndThunder from '../assets/sounds/Rain and Thunder.mp3';
import rain from '../assets/sounds/Rain.mp3';
import rainSlow from '../assets/sounds/Rain_slow.mp3';
import riverFlow from '../assets/sounds/River flow.mp3';
import riverSlowFlow from '../assets/sounds/River slow flow.mp3';
import continuousRain from '../assets/sounds/continuos rain.mp3';
import wavesAndAir from '../assets/sounds/waves and air.mp3';

import { playPomodoroCompleteSound, unlockAudioContext } from './soundEngine';

const soundMap = {
  rain: rain,
  rain_slow: rainSlow,
  continuous_rain: continuousRain,
  heavy_rain: heavyRain,
  rain_thunder: rainAndThunder,
  river_flow: riverFlow,
  river_slow_flow: riverSlowFlow,
  waves_air: wavesAndAir,

  // Fallback mappings for legacy state
  sound_1: rain,
  sound_2: rainSlow,
  sound_3: continuousRain,
  sound_4: heavyRain,
  sound_5: rainAndThunder,
  sound_6: riverFlow,
  sound_7: riverSlowFlow,
  sound_8: wavesAndAir,
  ocean: wavesAndAir,
  waves: wavesAndAir,
  campfire: heavyRain,
  cafe: riverFlow,
  brown: rainSlow
};

let currentAudio = null;

export function stopAmbientSound() {
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch (e) {}
    currentAudio = null;
  }
}

export function startAmbientSound(type = 'rain') {
  stopAmbientSound();
  unlockAudioContext();

  const audioSrc = soundMap[type] || rain;
  try {
    currentAudio = new Audio(audioSrc);
    currentAudio.loop = true;
    currentAudio.volume = 0.85;
    currentAudio.play().catch((err) => {
      console.warn('Audio play deferred until user interaction:', err);
    });
  } catch (e) {
    console.error('Failed to start ambient sound:', e);
  }
}

export function testAudioBeep() {
  unlockAudioContext();
  playPomodoroCompleteSound();
}

export function playTimerCompleteSound() {
  playPomodoroCompleteSound();
}
export function playDriftSound() {}
export function playClickSound() {}
