// js/music.js

import { SiteConfig } from "./config/SiteConfig.js";

//--------------------------------------------------
// CONFIGURACIÓN DESDE SITECONFIG
//--------------------------------------------------

const MUSIC_FOLDER = SiteConfig.audio.folder;
const FADE_TIME = SiteConfig.audio.fadeTimeMs;
const BASE_VOLUME = SiteConfig.audio.baseVolume;

//--------------------------------------------------
// AUDIO BASE
//--------------------------------------------------

const chihiro = new Audio(MUSIC_FOLDER + SiteConfig.audio.chihiroFile);
chihiro.loop = true;
chihiro.preload = "auto";
chihiro.playsInline = true;

//--------------------------------------------------
// GUILLOTINE
//--------------------------------------------------

const guillotine = new Audio(MUSIC_FOLDER + SiteConfig.audio.guillotineFile);
guillotine.loop = false;
guillotine.preload = "auto";
guillotine.playsInline = true;

//--------------------------------------------------
// AUDIO CONTEXT & ANALYSER
//--------------------------------------------------

let audioContext = null;
let analyser = null;

//--------------------------------------------------
// SOURCES & GAIN NODES (NECESARIO PARA FADE EN IPHONE / IOS)
//--------------------------------------------------

let chihiroSource = null;
let chihiroGain = null;

let guillotineSource = null;
let guillotineGain = null;

let currentSongSource = null;
let currentSongGain = null;

//--------------------------------------------------
// ESTADO DEL ANALIZADOR
//--------------------------------------------------

const audioData = {
  bass: 0,
  mid: 0,
  treble: 0,
  overall: 0
};

//--------------------------------------------------
// ESTADO MUSICAL
//--------------------------------------------------

let currentSong = null;
let guillotinePlaying = false;
let guillotineStarting = false;
let isSeekingGuillotine = false;

const activeFades = new WeakMap();

//--------------------------------------------------
// INICIALIZAR AUDIO CONTEXT
//--------------------------------------------------

function initAudioAnalyzer() {
  if (audioContext) {
    return;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  audioContext = new AudioContextClass();

  analyser = audioContext.createAnalyser();
  analyser.fftSize = 512;
  analyser.smoothingTimeConstant = 0.68;

  analyser.connect(audioContext.destination);
}

//--------------------------------------------------
// CONECTAR CHIHIRO
//--------------------------------------------------

function connectChihiroToAnalyzer() {
  initAudioAnalyzer();

  if (chihiroSource && chihiroGain) {
    return;
  }

  chihiroSource = audioContext.createMediaElementSource(chihiro);
  chihiroGain = audioContext.createGain();
  chihiroGain.gain.setValueAtTime(0.0001, audioContext.currentTime);

  chihiroSource.connect(chihiroGain);
  chihiroGain.connect(analyser);
}

//--------------------------------------------------
// CONECTAR GUILLOTINE
//--------------------------------------------------

function connectGuillotineToAnalyzer() {
  initAudioAnalyzer();

  if (guillotineSource && guillotineGain) {
    return;
  }

  guillotineSource = audioContext.createMediaElementSource(guillotine);
  guillotineGain = audioContext.createGain();
  guillotineGain.gain.setValueAtTime(0.0001, audioContext.currentTime);

  guillotineSource.connect(guillotineGain);
  guillotineGain.connect(analyser);
}

//--------------------------------------------------
// CONECTAR CANCIÓN
//--------------------------------------------------

function connectSongToAnalyzer(song) {
  initAudioAnalyzer();

  const source = audioContext.createMediaElementSource(song);
  const gainNode = audioContext.createGain();
  gainNode.gain.setValueAtTime(0.0001, audioContext.currentTime);

  source.connect(gainNode);
  gainNode.connect(analyser);

  currentSongSource = source;
  currentSongGain = gainNode;

  return gainNode;
}

//--------------------------------------------------
// RESET AUDIO DATA
//--------------------------------------------------

function resetAudioData() {
  audioData.bass = 0;
  audioData.mid = 0;
  audioData.treble = 0;
  audioData.overall = 0;
}

//--------------------------------------------------
// ACTUALIZAR ANALIZADOR
//--------------------------------------------------

function updateAudioData() {
  if (!analyser) {
    audioData.bass *= 0.82;
    audioData.mid *= 0.86;
    audioData.treble *= 0.86;
    audioData.overall *= 0.86;
    return;
  }

  const hasAudio =
    (currentSong && !currentSong.paused) ||
    !guillotine.paused ||
    !chihiro.paused;

  if (!hasAudio) {
    audioData.bass *= 0.82;
    audioData.mid *= 0.86;
    audioData.treble *= 0.86;
    audioData.overall *= 0.86;
    return;
  }

  const bufferLength = analyser.frequencyBinCount;
  const frequencies = new Uint8Array(bufferLength);
  analyser.getByteFrequencyData(frequencies);

  let bass = 0;
  let mid = 0;
  let treble = 0;

  let bassCount = 0;
  let midCount = 0;
  let trebleCount = 0;

  let total = 0;

  for (let i = 0; i < bufferLength; i++) {
    const value = frequencies[i] / 255;
    total += value;

    if (i < bufferLength * 0.08) {
      bass += value;
      bassCount++;
    } else if (i < bufferLength * 0.35) {
      mid += value;
      midCount++;
    } else {
      treble += value;
      trebleCount++;
    }
  }

  bass = bassCount > 0 ? bass / bassCount : 0;
  mid = midCount > 0 ? mid / midCount : 0;
  treble = trebleCount > 0 ? treble / trebleCount : 0;

  const overall = total / bufferLength;

  audioData.bass += (bass - audioData.bass) * 0.55;
  audioData.mid += (mid - audioData.mid) * 0.28;
  audioData.treble += (treble - audioData.treble) * 0.32;
  audioData.overall += (overall - audioData.overall) * 0.30;
}

//--------------------------------------------------
// OBTENER DATOS
//--------------------------------------------------

export function getAudioData() {
  updateAudioData();
  return audioData;
}

//--------------------------------------------------
// ¿HAY CANCIÓN?
//--------------------------------------------------

export function isSongPlaying() {
  return currentSong !== null && !currentSong.paused;
}

export function isGuillotineActive() {
  return guillotinePlaying || guillotineStarting;
}

//--------------------------------------------------
// TIEMPO Y DESPLAZAMIENTO DE GUILLOTINE CON FADE SUAVE
//--------------------------------------------------

export function getGuillotineTime() {
  return guillotine.currentTime || 0;
}

export function getGuillotineDuration() {
  return Number.isFinite(guillotine.duration) && guillotine.duration > 0
    ? guillotine.duration
    : 0;
}

export function seekGuillotineBy(deltaSeconds) {
  if (!Number.isFinite(deltaSeconds) || deltaSeconds === 0) {
    return Promise.resolve(getGuillotineTime());
  }

  const current = guillotine.currentTime || 0;
  const duration = getGuillotineDuration();
  const maxTime = duration > 0 ? Math.max(0, duration - 0.5) : current + Math.max(0, deltaSeconds);
  const nextTime = Math.max(0, Math.min(maxTime, current + deltaSeconds));

  if (isSeekingGuillotine) {
    try {
      guillotine.currentTime = nextTime;
    } catch (_) {}
    return Promise.resolve(guillotine.currentTime || nextTime);
  }

  isSeekingGuillotine = true;

  return (async () => {
    try {
      await fadeAudio(guillotine, guillotineGain, 0.02, 85);

      try {
        guillotine.currentTime = nextTime;
      } catch (err) {
        console.warn("[Music] No se pudo ajustar el tiempo de Guillotine:", err);
      }

      await fadeAudio(guillotine, guillotineGain, BASE_VOLUME, 190);
    } finally {
      isSeekingGuillotine = false;
    }

    return guillotine.currentTime || nextTime;
  })();
}

//--------------------------------------------------
// FADE PROGRESIVO UNIVERSAL (PC, ANDROID E IPHONE)
//--------------------------------------------------

function fadeAudio(
  audio,
  gainNode,
  targetVolume,
  duration = FADE_TIME
) {
  return new Promise(resolve => {
    if (!audio) {
      resolve();
      return;
    }

    const clampedTarget = Math.max(0, Math.min(1, targetVolume));
    const previousFrame = activeFades.get(audio);

    if (previousFrame) {
      cancelAnimationFrame(previousFrame);
      activeFades.delete(audio);
    }

    if (gainNode && audioContext) {
      audio.volume = 1;
    }

    const startVolume = gainNode
      ? gainNode.gain.value
      : Math.max(0, Math.min(1, audio.volume));

    const difference = clampedTarget - startVolume;

    if (Math.abs(difference) < 0.001) {
      if (gainNode && audioContext) {
        gainNode.gain.setValueAtTime(clampedTarget, audioContext.currentTime);
      } else {
        audio.volume = clampedTarget;
      }

      resolve();
      return;
    }

    const startTime = performance.now();
    const isFadeIn = difference > 0;

    function animateFade(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const eased = isFadeIn
        ? progress * progress * progress
        : 1 - Math.pow(1 - progress, 2.4);

      const volume = Math.max(
        0,
        Math.min(1, startVolume + difference * eased)
      );

      if (gainNode && audioContext) {
        gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
      } else {
        audio.volume = volume;
      }

      if (progress >= 1) {
        if (gainNode && audioContext) {
          gainNode.gain.setValueAtTime(clampedTarget, audioContext.currentTime);
        } else {
          audio.volume = clampedTarget;
        }

        activeFades.delete(audio);
        resolve();
        return;
      }

      const frameId = requestAnimationFrame(animateFade);
      activeFades.set(audio, frameId);
    }

    const frameId = requestAnimationFrame(animateFade);
    activeFades.set(audio, frameId);
  });
}

//--------------------------------------------------
// PAUSAR CHIHIRO LIMPIAMENTE
//--------------------------------------------------

async function pauseChihiro() {
  if (!chihiro) {
    return;
  }

  await fadeAudio(chihiro, chihiroGain, 0, 1600);

  if (!chihiro.paused) {
    chihiro.pause();
  }
}

//--------------------------------------------------
// INICIAR / REANUDAR CHIHIRO
//--------------------------------------------------

export async function startChihiro() {
  if (currentSong && !currentSong.paused) {
    return;
  }

  if (guillotinePlaying || guillotineStarting) {
    return;
  }

  try {
    initAudioAnalyzer();
    connectChihiroToAnalyzer();

    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }

    if (chihiro.paused) {
      if (chihiroGain && audioContext) {
        chihiroGain.gain.setValueAtTime(0.0001, audioContext.currentTime);
        chihiro.volume = 1;
      } else {
        chihiro.volume = 0;
      }

      await chihiro.play();
    }

    await fadeAudio(chihiro, chihiroGain, BASE_VOLUME, 4800);
  } catch (error) {
    console.warn("[Music] No se pudo iniciar/reanudar Chihiro:", error);
  }
}

//--------------------------------------------------
// REPRODUCIR CANCIÓN
//--------------------------------------------------

export async function playSong(
  filename,
  onEnded = null
) {
  if (!filename) {
    return;
  }

  initAudioAnalyzer();

  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }

  if (guillotinePlaying) {
    await stopGuillotine(false);
  }

  if (currentSong) {
    await fadeAudio(currentSong, currentSongGain, 0, 1300);
    currentSong.pause();
    currentSong.currentTime = 0;
    currentSong = null;
    currentSongSource = null;
    currentSongGain = null;
  }

  await pauseChihiro();

  const song = new Audio(MUSIC_FOLDER + filename);
  song.preload = "auto";
  song.playsInline = true;
  song.volume = 1;

  currentSong = song;
  const songGain = connectSongToAnalyzer(song);

  song.addEventListener(
    "ended",
    async () => {
      await fadeAudio(song, songGain, 0, 1000);
      song.pause();

      if (currentSong === song) {
        currentSong = null;
        currentSongSource = null;
        currentSongGain = null;
      }

      resetAudioData();

      if (!guillotinePlaying && !guillotineStarting) {
        await startChihiro();
      }

      if (onEnded) {
        onEnded();
      }
    },
    { once: true }
  );

  try {
    await song.play();
    await fadeAudio(song, songGain, BASE_VOLUME, 4400);
  } catch (error) {
    console.error("[Music] No se pudo reproducir:", error);
    currentSong = null;
    currentSongSource = null;
    currentSongGain = null;
    resetAudioData();

    if (!guillotinePlaying && !guillotineStarting) {
      await startChihiro();
    }
  }
}

//==================================================
// GUILLOTINE
//==================================================

export async function playGuillotine(
  onEnded = null
) {
  if (guillotinePlaying || guillotineStarting) {
    return;
  }

  guillotineStarting = true;

  initAudioAnalyzer();

  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }

  connectGuillotineToAnalyzer();

  if (currentSong) {
    await fadeAudio(currentSong, currentSongGain, 0, 1200);
    currentSong.pause();
    currentSong.currentTime = 0;
    currentSong = null;
    currentSongSource = null;
    currentSongGain = null;
  }

  await pauseChihiro();

  guillotinePlaying = true;
  guillotine.pause();
  guillotine.currentTime = 0;

  if (guillotineGain && audioContext) {
    guillotineGain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    guillotine.volume = 1;
  } else {
    guillotine.volume = 0;
  }

  guillotine.onended = async () => {
    guillotinePlaying = false;
    await fadeAudio(guillotine, guillotineGain, 0, 1000);
    guillotine.pause();
    resetAudioData();

    if (onEnded) {
      onEnded();
    }
  };

  try {
    await guillotine.play();
    guillotineStarting = false;
    await fadeAudio(guillotine, guillotineGain, BASE_VOLUME, 4600);
  } catch (error) {
    console.error("[Music] No se pudo reproducir Guillotine:", error);
    guillotineStarting = false;
    guillotinePlaying = false;
    resetAudioData();
    await startChihiro();
  }
}

//--------------------------------------------------
// DETENER GUILLOTINE
//--------------------------------------------------

export async function stopGuillotine(
  resumeChihiroAfter = true
) {
  guillotinePlaying = false;
  guillotineStarting = false;
  guillotine.onended = null;

  await fadeAudio(guillotine, guillotineGain, 0, 1400);

  guillotine.pause();
  guillotine.currentTime = 0;

  resetAudioData();

  if (resumeChihiroAfter) {
    await startChihiro();
  }
}

//--------------------------------------------------
// DETENER TODO
//--------------------------------------------------

export async function stopMusic() {
  guillotinePlaying = false;
  guillotineStarting = false;
  guillotine.onended = null;

  await fadeAudio(guillotine, guillotineGain, 0, 900);
  guillotine.pause();
  guillotine.currentTime = 0;

  if (currentSong) {
    await fadeAudio(currentSong, currentSongGain, 0, 900);
    currentSong.pause();
    currentSong.currentTime = 0;
    currentSong = null;
    currentSongSource = null;
    currentSongGain = null;
  }

  await pauseChihiro();
  chihiro.currentTime = 0;
  resetAudioData();
}
