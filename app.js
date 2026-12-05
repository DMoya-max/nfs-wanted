import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// Background Soundtrack Playlist (assets/sonidos/)
const playlist = [
  "assets/sonidos/ZZDATA3_01293c00.mp3",
  "assets/sonidos/07. Hush - Fired Up.mp3"
];
const playlistTitles = ["Safehouse Theme", "Hush - Fired Up"];
let currentTrack = 0;

// Editable second in intro-nfs.mp4 when Mia finishes speaking & main playlist starts automatically
const SECOND_GIRL_FINISHES = 12;

// Showroom 3/4 hero angle (-0.62 rad ≈ -35.5°: nose slightly left, showing front & right side)
const SHOWROOM_YAW = -0.62;
const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 1.76, 8.95);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.5, 0);

const CARS = [
  {
    id: "bmw",
    brand: "BMW",
    name: "BMW M3 GTR",
    spec: "Most Wanted Hero Edition (E46)",
    tier: "BLACKLIST TIER // #1",
    drive: "RWD",
    specs: {
      engine: "4.0L V8 P60B40",
      power: "493 HP",
      torque: "500 Nm",
      drive: "RWD",
      zeroToHundred: "3.4 s"
    },
    logo: "assets/logos/bmw.png",
    modelPath: "assets/modelos/bmw/2005-bmw-m3-e46-gtr-nfs-most-wanted/source/FINAL_MODEL_MW/FINAL_MODEL_MW.fbx",
    resourcePath: "assets/modelos/bmw/2005-bmw-m3-e46-gtr-nfs-most-wanted/source/FINAL_MODEL_MW/",
    format: "fbx",
    stats: { speed: 80, accel: 80, handling: 100 },
    mostWanted: { heat: 5, bounty: "10,000,000", fines: "15,000", infractions: 5, strikes: 3 },
    lights: { frontX: 0.34, frontY: 0.44, frontZ: 0.46, rearX: 0.34, rearY: 0.52, rearZ: -0.465 },
    yawOffset: 0
  },
  {
    id: "evo",
    brand: "Mitsubishi",
    name: "Lancer Evolution X",
    spec: "StreetFighter LA Widebody",
    tier: "BLACKLIST TIER // S",
    drive: "AWD",
    specs: {
      engine: "2.0L Turbo I4",
      power: "295 HP",
      torque: "407 Nm",
      drive: "AWD",
      zeroToHundred: "4.8 s"
    },
    logo: "assets/logos/mitsubishi.png",
    modelPath: "assets/modelos/evo/source/FINAL_MODEL_EVO_3/FINAL_MODEL_EVO_3.fbx",
    resourcePath: "assets/modelos/evo/source/FINAL_MODEL_EVO_3/",
    format: "fbx",
    stats: { speed: 86, accel: 91, handling: 94 },
    mostWanted: { heat: 4, bounty: "1,845,200", fines: "1,450", infractions: 1, strikes: 1 },
    lights: { frontX: 0.34, frontY: 0.44, frontZ: 0.46, rearX: 0.35, rearY: 0.53, rearZ: -0.465 },
    yawOffset: 0
  },
  {
    id: "camaro",
    brand: "Chevrolet",
    name: "Camaro ZL1 Exorcist",
    spec: "Hennessey 1000 HP Edition",
    tier: "BLACKLIST TIER // S+",
    drive: "RWD",
    specs: {
      engine: "6.2L V8 Supercharged",
      power: "1,000 HP",
      torque: "1,197 Nm",
      drive: "RWD",
      zeroToHundred: "2.1 s"
    },
    logo: "assets/logos/chevrolet.png",
    modelPath: "assets/modelos/opt/camaro-opt.glb",
    format: "gltf",
    stats: { speed: 97, accel: 95, handling: 82 },
    mostWanted: { heat: 5, bounty: "3,410,800", fines: "4,120", infractions: 3, strikes: 2 },
    lights: { frontX: 0.35, frontY: 0.46, frontZ: 0.465, rearX: 0.34, rearY: 0.56, rearZ: -0.47 },
    yawOffset: 0
  },
  {
    id: "porsche",
    brand: "Porsche",
    name: "911 GT3 RS (991.2)",
    spec: "Track Weissach Package",
    tier: "BLACKLIST TIER // S+",
    drive: "RWD",
    specs: {
      engine: "4.0L Boxer-6",
      power: "520 HP",
      torque: "470 Nm",
      drive: "RWD",
      zeroToHundred: "3.2 s"
    },
    logo: "assets/logos/porsche.svg",
    modelPath: "assets/modelos/opt/porsche-opt.glb",
    format: "gltf",
    stats: { speed: 95, accel: 94, handling: 98 },
    mostWanted: { heat: 5, bounty: "2,980,450", fines: "3,180", infractions: 2, strikes: 1 },
    lights: { frontX: 0.34, frontY: 0.45, frontZ: 0.44, rearX: 0.35, rearY: 0.52, rearZ: -0.46 },
    yawOffset: 0
  },
  {
    id: "civic",
    brand: "Honda",
    name: "Civic BTCC (2023)",
    spec: "British Touring Car Spec",
    tier: "BLACKLIST TIER // A+",
    drive: "FWD",
    specs: {
      engine: "2.0L VTEC Turbo",
      power: "350 HP",
      torque: "420 Nm",
      drive: "FWD",
      zeroToHundred: "4.5 s"
    },
    logo: "assets/logos/honda.svg",
    modelPath: "assets/modelos/opt/civic-opt.glb",
    format: "gltf",
    stats: { speed: 84, accel: 87, handling: 96 },
    mostWanted: { heat: 3, bounty: "1,120,600", fines: "980", infractions: 1, strikes: 2 },
    lights: { frontX: 0.34, frontY: 0.39, frontZ: 0.455, rearX: 0.35, rearY: 0.51, rearZ: -0.46 },
    yawOffset: 0
  },
  {
    id: "hellcat",
    brand: "Dodge",
    name: "Challenger SRT Hellcat",
    spec: "Supercharged 6.2L HEMI V8",
    tier: "BLACKLIST TIER // S",
    drive: "RWD",
    specs: {
      engine: "6.2L HEMI V8",
      power: "717 HP",
      torque: "889 Nm",
      drive: "RWD",
      zeroToHundred: "3.6 s"
    },
    logo: "assets/logos/dodge.svg",
    hideLabel: true,
    modelPath: "assets/modelos/opt/hellcat-opt.glb",
    format: "gltf",
    stats: { speed: 96, accel: 93, handling: 78 },
    mostWanted: { heat: 5, bounty: "2,693,050", fines: "2,625", infractions: 2, strikes: 3 },
    lights: { frontX: 0.34, frontY: 0.47, frontZ: 0.47, rearX: 0.34, rearY: 0.54, rearZ: -0.475 },
    yawOffset: 0
  }
];

// DOM Elements (Classic NFS: Most Wanted 2005 HUD)
const container = document.getElementById("canvas-container");
const hudPanel = document.querySelector(".hud-panel");
const brandSelectorEl = document.getElementById("brand-selector");
const brandFrameEl = document.getElementById("brand-frame");
const brandLogoImgEl = document.getElementById("brand-logo-img");
const brandLogoNameEl = document.getElementById("brand-logo-name");
const prevCarBtn = document.getElementById("prev-car-btn");
const nextCarBtn = document.getElementById("next-car-btn");
const carIndexEl = document.getElementById("car-index");
const carNameEl = document.getElementById("car-name");
const carSpecsLineEl = document.getElementById("car-specs-line");
const barSpeed = document.getElementById("bar-speed");
const barAccel = document.getElementById("bar-accel");
const barHandling = document.getElementById("bar-handling");
const heatMultEl = document.getElementById("heat-mult");
const bountyValEl = document.getElementById("bounty-val");
const finesValEl = document.getElementById("fines-val");
const infractionsValEl = document.getElementById("infractions-val");
const impoundStrikesEl = document.getElementById("impound-strikes");
const btnShowcase = document.getElementById("btn-showcase");
const btnBack = document.getElementById("btn-back");
const btnCamCycle = document.getElementById("btn-cam-cycle");
const btnTestDrive = document.getElementById("btn-test-drive");
const camCycleLabelEl = document.getElementById("cam-cycle-label");
const tdControlsEl = document.getElementById("td-controls");
const tdBtnGas = document.getElementById("td-btn-gas");
const tdBtnBrake = document.getElementById("td-btn-brake");
const tdBtnNos = document.getElementById("td-btn-nos");
const mwTachometerEl = document.getElementById("mw-tachometer");
const tdRpmNeedleEl = document.getElementById("td-rpm-needle");
const tdNosArcEl = document.getElementById("td-nos-arc");
const tdGearEl = document.getElementById("td-gear");
const tdSpeedEl = document.getElementById("td-speed");
const tdNosTagEl = document.getElementById("td-nos-tag");
const dynoTelemetryEl = document.getElementById("dyno-telemetry");
const tdLiveHpEl = document.getElementById("td-live-hp");
const tdLiveTqEl = document.getElementById("td-live-tq");
const tdLiveTopEl = document.getElementById("td-live-top");
const paintToggleBtn = document.getElementById("paint-toggle");
const paintStripEl = document.getElementById("paint-strip");
const loaderOverlay = document.getElementById("loader");
const loaderText = document.getElementById("loader-text");
const audioBarEl = document.getElementById("audio-bar");
const audioToggleBtn = document.getElementById("nfs-audio-btn");
const nextTrackBtn = document.getElementById("nfs-next-track");
const eqBarsEl = document.getElementById("eq-bars");
const audioLabelEl = document.getElementById("audio-btn-text");
const paintSwatchesEl = document.getElementById("paint-swatches");
const lightsToggleBtn = document.getElementById("lights-toggle");
const hotspotsLayerEl = document.getElementById("hotspots-layer");
const inspectHudEl = document.getElementById("inspect-hud");
const inspectTitleEl = document.getElementById("inspect-title");
const inspectDescEl = document.getElementById("inspect-desc");
const inspectCloseBtn = document.getElementById("inspect-close-btn");
const orbitRingLabelEl = document.getElementById("orbit-ring-label");

// =========================================================
// Zero-Lag Audio Engine + Continuous Alternating Playlist (0.35)
// =========================================================
let audioEnabled = true;
let audioCtx = null;
let bgMusicUserPaused = false;

const bgMusic = new Audio(encodeURI(playlist[currentTrack]));
bgMusic.loop = false; // Must be false so 'ended' fires and advances to next track
bgMusic.volume = 0.35;
bgMusic.preload = "auto";

console.log("[AUDIO] bgMusic.src =", bgMusic.src);
bgMusic.addEventListener("error", (e) => {
  console.error("[AUDIO] Error cargando música de fondo:", bgMusic.error, bgMusic.src, e);
});

// Automatically advance circularly when a track finishes
bgMusic.addEventListener("ended", () => {
  if (!audioEnabled || bgMusicUserPaused) return;
  currentTrack = (currentTrack + 1) % playlist.length;
  bgMusic.src = encodeURI(playlist[currentTrack]);
  bgMusic.currentTime = 0;
  console.log("[AUDIO] Pista terminada -> siguiente:", playlistTitles[currentTrack], bgMusic.src);
  startBackgroundMusic();
});

function syncAudioUI(isPlaying) {
  const title = playlistTitles[currentTrack] || `Pista ${currentTrack + 1}`;
  if (audioToggleBtn) {
    audioToggleBtn.classList.toggle("active", isPlaying);
    audioToggleBtn.setAttribute("aria-pressed", String(isPlaying));
    audioToggleBtn.title = `Pista: ${title} — Clic para pausar/reanudar, doble clic / clic derecho o » para cambiar`;
  }
  if (nextTrackBtn) {
    const nextIdx = (currentTrack + 1) % playlist.length;
    nextTrackBtn.title = `Cambiar a: ${playlistTitles[nextIdx]}`;
  }
  if (eqBarsEl) eqBarsEl.classList.toggle("active", isPlaying);
  if (audioBarEl) audioBarEl.classList.toggle("active", isPlaying);
  if (audioLabelEl) {
    audioLabelEl.textContent = isPlaying ? "AUDIO ON" : "AUDIO OFF";
  }
}

function switchBackgroundTrack() {
  currentTrack = (currentTrack + 1) % playlist.length;
  bgMusic.pause();
  bgMusic.src = encodeURI(playlist[currentTrack]);
  bgMusic.currentTime = 0;
  bgMusic.volume = 0.35;
  bgMusic.loop = false;
  console.log("[AUDIO] Cambiando pista a:", playlistTitles[currentTrack], bgMusic.src);

  audioEnabled = true;
  bgMusicUserPaused = false;
  ensureAudioContextDecoded();
  startBackgroundMusic();
  playNavSound();
}

// Start visually reflecting real playback state (off until bgMusic.play() resolves)
syncAudioUI(false);

function startBackgroundMusic() {
  if (!audioEnabled || bgMusicUserPaused) return;
  if (!bgMusic.paused) {
    syncAudioUI(true);
    return;
  }
  const playPromise = bgMusic.play();
  if (playPromise && typeof playPromise.then === "function") {
    playPromise
      .then(() => {
        syncAudioUI(true);
      })
      .catch((err) => {
        console.warn("[AUDIO] Autoplay bloqueado hasta interacción directa:", err?.message || err);
        syncAudioUI(false);
      });
  }
}

// Unlock & start soundtrack on interaction ONLY once introMusicTriggered is true (never while Mia is speaking)
function unlockBackgroundMusicOnGesture(e) {
  if (!introMusicTriggered) return;
  if (e?.target?.closest && e.target.closest("#nfs-audio-btn")) return;
  ensureAudioContextDecoded();
  if (audioEnabled && !bgMusicUserPaused && bgMusic.paused) {
    startBackgroundMusic();
  }
  if (!bgMusic.paused) {
    document.removeEventListener("pointerdown", unlockBackgroundMusicOnGesture);
    document.removeEventListener("keydown", unlockBackgroundMusicOnGesture);
    document.removeEventListener("mousemove", unlockBackgroundMusicOnGesture);
  }
}

document.addEventListener("pointerdown", unlockBackgroundMusicOnGesture);
document.addEventListener("keydown", unlockBackgroundMusicOnGesture);
document.addEventListener("mousemove", unlockBackgroundMusicOnGesture);

const SOUND_URLS = {
  nav: "assets/sonidos/FE_MB_07.wav",
  paint: "assets/sonidos/WRITE_LOOP.WAV"
};

const rawAudioBytes = { nav: null, paint: null };
const decodedBuffers = { nav: null, paint: null };

// HTMLAudioElement fallbacks (in case AudioContext is not yet decoded)
const fallbackAudio = {
  nav: Object.assign(new Audio(SOUND_URLS.nav), { preload: "auto", volume: 0.75 }),
  paint: Object.assign(new Audio(SOUND_URLS.paint), { preload: "auto", volume: 0.75 })
};

// Pre-fetch raw audio bytes immediately at startup
async function preloadAudioFiles() {
  await Promise.all(
    Object.entries(SOUND_URLS).map(async ([key, url]) => {
      try {
        const res = await fetch(url);
        if (res.ok) {
          rawAudioBytes[key] = await res.arrayBuffer();
        }
      } catch {
        // Fallback <audio> handles environments where fetch is restricted
      }
    })
  );
}

let decodingPromise = null;
function ensureAudioContextDecoded() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }

  if (!decodingPromise) {
    decodingPromise = Promise.all(
      Object.keys(SOUND_URLS).map(async (key) => {
        if (!decodedBuffers[key] && rawAudioBytes[key]) {
          try {
            decodedBuffers[key] = await audioCtx.decodeAudioData(rawAudioBytes[key].slice(0));
          } catch {
            // Keep fallback <audio>
          }
        }
      })
    );
  }
  return audioCtx;
}

// Unlock & decode AudioBuffers on first user gesture
["pointerdown", "keydown", "wheel"].forEach((evt) => {
  window.addEventListener(
    evt,
    () => {
      if (audioEnabled) ensureAudioContextDecoded();
    },
    { once: true, passive: true }
  );
});

function playSoundKey(key) {
  if (!audioEnabled) return;

  const ctx = ensureAudioContextDecoded();
  const buffer = decodedBuffers[key];

  if (ctx && buffer && ctx.state === "running") {
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    gain.gain.value = 0.75;
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(0);
    return;
  }

  // Fallback <audio> with instant rewind
  const el = fallbackAudio[key];
  if (el) {
    el.currentTime = 0;
    el.play().catch(() => {});
  }
}

function playMenuClick() {
  playSoundKey("nav");
}

function playPaintSound() {
  playSoundKey("paint");
}

function playNavSound() {
  playSoundKey("nav");
}

// Synthesized throaty engine exhaust vibration (deeper & raspier as EXHAUST increases)
let lastExhaustPulseTime = 0;
function playExhaustRumble(level01) {
  if (!audioEnabled) return;
  const nowMs = performance.now();
  if (nowMs - lastExhaustPulseTime < 95) return;
  lastExhaustPulseTime = nowMs;

  const ctx = ensureAudioContextDecoded();
  if (!ctx || ctx.state !== "running") return;

  const now = ctx.currentTime;
  const clamped = Math.max(0, Math.min(1, level01));
  const baseFreq = 92 - clamped * 38; // Drops from 92Hz to deep throaty 54Hz

  const oscMain = ctx.createOscillator();
  const oscSub = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  oscMain.type = "sawtooth";
  oscMain.frequency.setValueAtTime(baseFreq, now);
  oscMain.frequency.exponentialRampToValueAtTime(baseFreq * 0.82, now + 0.16);

  oscSub.type = "triangle";
  oscSub.frequency.setValueAtTime(baseFreq * 0.5, now);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(220 + clamped * 240, now);
  filter.Q.setValueAtTime(3.2, now);

  const vol = 0.045 + clamped * 0.085;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

  oscMain.connect(filter);
  oscSub.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  oscMain.start(now);
  oscSub.start(now);
  oscMain.stop(now + 0.19);
  oscSub.stop(now + 0.19);
}

// Subtle mechanical hood-latch click + hydraulic strut hiss (Web Audio API)
function playHoodMechanismSound(opening = true) {
  if (!audioEnabled) return;
  const ctx = ensureAudioContextDecoded();
  if (!ctx || ctx.state !== "running") return;

  const now = ctx.currentTime;

  // 1. Metallic latch release / close clunk
  const latch = ctx.createOscillator();
  const latchGain = ctx.createGain();
  latch.type = "triangle";
  latch.frequency.setValueAtTime(opening ? 320 : 180, now);
  latch.frequency.exponentialRampToValueAtTime(opening ? 140 : 65, now + 0.08);
  latchGain.gain.setValueAtTime(0.0001, now);
  latchGain.gain.linearRampToValueAtTime(0.11, now + 0.006);
  latchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
  latch.connect(latchGain);
  latchGain.connect(ctx.destination);
  latch.start(now);
  latch.stop(now + 0.1);

  // 2. Soft hydraulic gas-strut lift hiss
  const dur = 0.42;
  const bufLen = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    ch[i] = (Math.random() * 2 - 1) * 0.5;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buf;

  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(opening ? 900 : 1400, now + 0.04);
  bp.frequency.exponentialRampToValueAtTime(opening ? 1850 : 650, now + dur);
  bp.Q.setValueAtTime(2.0, now);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.0001, now + 0.04);
  nGain.gain.linearRampToValueAtTime(0.04, now + 0.12);
  nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  noise.connect(bp);
  bp.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now + 0.04);
  noise.stop(now + dur + 0.02);
}

// =========================================================
// Real Recorded Engine Audio Player (assets/sonidos/*.mp3)
// =========================================================
const ENGINE_AUDIO_MAP = {
  bmw: "assets/sonidos/Need for Speed Most Wanted - NFSMW - BMW M3 GTR Engine Sound (mp3cut.net).mp3",
  camaro: "assets/sonidos/Escucha el rugir de Camaro _ Un Auto Deportivo 4.mp3",
  hellcat: "assets/sonidos/Escucha el rugir de Camaro _ Un Auto Deportivo 4.mp3",
  porsche: "assets/sonidos/Ultimate Porsche 911 GT3 RS Exhaust Sound _ Boxer Engine Roar & Revs!.mp3",
  evo: "assets/sonidos/sonido de turbo compresor.mp3",
  civic: "assets/sonidos/sonido de turbo compresor.mp3"
};

const CAR_MAX_RPM = {
  bmw: 8500,
  evo: 8000,
  camaro: 7000,
  porsche: 9000,
  civic: 8600,
  hellcat: 7200
};

const engineAudio = new Audio();
engineAudio.loop = true;
engineAudio.preload = "auto";
engineAudio.preservesPitch = false;
if ("webkitPreservesPitch" in engineAudio) engineAudio.webkitPreservesPitch = false;
if ("mozPreservesPitch" in engineAudio) engineAudio.mozPreservesPitch = false;

let engineAudioActive = false;

const DYNO_IDLE_RPM = 900;

function startEngineAudio(carId) {
  stopEngineAudio();
  const path = ENGINE_AUDIO_MAP[carId] || ENGINE_AUDIO_MAP.camaro;
  engineAudio.src = encodeURI(path);
  engineAudio.loop = true;
  engineAudio.currentTime = 0;
  engineAudio.volume = 0;
  engineAudio.playbackRate = 0.78;
  engineAudioActive = true;
  // Stay silent & paused while parked at 0 KM/H until the user presses GAS (W / ↑)
  engineAudio.pause();
}

function updateEngineAudio(rpm, maxRpm, speedKmh, throttle, nosActive, shiftSnapActive, dt) {
  if (!engineAudioActive) return;

  // Strictly silent & paused when car is stationary (speed <= 1 KM/H) and gas is not pressed
  if (speedKmh <= 1 && !throttle) {
    engineAudio.volume = 0;
    if (!engineAudio.paused) {
      engineAudio.pause();
    }
    return;
  }

  const rpmRatio = Math.max(0, Math.min(1, (rpm - DYNO_IDLE_RPM) / Math.max(1000, maxRpm - DYNO_IDLE_RPM)));

  if (throttle) {
    // Start engine playback immediately when the gas pedal is pressed
    if (engineAudio.paused) {
      engineAudio.volume = Math.max(engineAudio.volume, 0.25);
      engineAudio.play().catch((err) => {
        console.warn("[DYNO AUDIO] No se pudo reproducir el motor:", err?.message || err);
      });
    }

    // Smoothly ramp volume (0.25 -> 0.90) & playbackRate (0.78 -> 1.42) along active gear RPM curve
    const targetVol = Math.min(0.90, 0.25 + rpmRatio * 0.65 + (nosActive ? 0.05 : 0));
    const targetRate = Math.min(1.42, 0.78 + rpmRatio * 0.64 + (nosActive ? 0.04 : 0));
    const smooth = Math.min(1, dt * (shiftSnapActive ? 28 : 11));

    engineAudio.volume = Math.max(0, Math.min(0.92, THREE.MathUtils.lerp(engineAudio.volume, targetVol, smooth)));
    engineAudio.playbackRate = Math.max(
      0.72,
      Math.min(1.46, THREE.MathUtils.lerp(engineAudio.playbackRate, targetRate, smooth))
    );
  } else {
    // Coasting or braking: progressively drop volume & pitch to 0 as speed and RPM fall toward 0 KM/H
    const speedFade = Math.max(0, Math.min(1, speedKmh / 28));
    const targetVol = Math.max(0, (0.08 + rpmRatio * 0.62) * speedFade);
    const targetRate = 0.75 + rpmRatio * 0.56;
    const smooth = Math.min(1, dt * 10);

    engineAudio.volume = Math.max(0, Math.min(0.90, THREE.MathUtils.lerp(engineAudio.volume, targetVol, smooth)));
    engineAudio.playbackRate = Math.max(
      0.72,
      Math.min(1.42, THREE.MathUtils.lerp(engineAudio.playbackRate, targetRate, smooth))
    );
  }
}

function stopEngineAudio() {
  engineAudioActive = false;
  try {
    engineAudio.pause();
    engineAudio.currentTime = 0;
  } catch {}
}

// Synthesized metallic chain clink, heavy latch & loose chain clatter (Web Audio API)
function playChainRattle(speedFactor = 1) {
  const ctx = ensureAudioContextDecoded();
  if (!ctx || ctx.state !== "running") return;

  const clampedSpeed = Math.max(0.5, Math.min(2.2, speedFactor));
  const now = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc1.type = "triangle";
  osc1.frequency.setValueAtTime((1650 + Math.random() * 420) * (0.85 + clampedSpeed * 0.18), now);
  osc1.frequency.exponentialRampToValueAtTime(760, now + 0.05);

  osc2.type = "square";
  osc2.frequency.setValueAtTime((2800 + Math.random() * 480) * (0.85 + clampedSpeed * 0.15), now);
  osc2.frequency.exponentialRampToValueAtTime(1400, now + 0.038);

  filter.type = "bandpass";
  filter.frequency.setValueAtTime(2150, now);
  filter.Q.setValueAtTime(3.0, now);

  const vol = Math.min(0.14, 0.055 * clampedSpeed);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 0.07);
  osc2.stop(now + 0.07);
}

// Heavy, loud metallic latch click when chain is pulled past 90px & released
function playChainLatchClick() {
  const ctx = ensureAudioContextDecoded();
  if (!ctx || ctx.state !== "running") return;
  const now = ctx.currentTime;

  // 1. Sharp metallic steel strike
  const strike = ctx.createOscillator();
  const strikeGain = ctx.createGain();
  const strikeFilter = ctx.createBiquadFilter();
  strike.type = "sawtooth";
  strike.frequency.setValueAtTime(1480, now);
  strike.frequency.exponentialRampToValueAtTime(340, now + 0.09);
  strikeFilter.type = "bandpass";
  strikeFilter.frequency.setValueAtTime(1200, now);
  strikeFilter.Q.setValueAtTime(2.2, now);
  strikeGain.gain.setValueAtTime(0.0001, now);
  strikeGain.gain.linearRampToValueAtTime(0.32, now + 0.004);
  strikeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
  strike.connect(strikeFilter);
  strikeFilter.connect(strikeGain);
  strikeGain.connect(ctx.destination);
  strike.start(now);
  strike.stop(now + 0.13);

  // 2. Heavy iron bolt clunk
  const clunk = ctx.createOscillator();
  const clunkGain = ctx.createGain();
  clunk.type = "triangle";
  clunk.frequency.setValueAtTime(210, now);
  clunk.frequency.exponentialRampToValueAtTime(52, now + 0.14);
  clunkGain.gain.setValueAtTime(0.0001, now);
  clunkGain.gain.linearRampToValueAtTime(0.36, now + 0.005);
  clunkGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  clunk.connect(clunkGain);
  clunkGain.connect(ctx.destination);
  clunk.start(now);
  clunk.stop(now + 0.17);
}

// Brief loose-chain clatter when released before reaching 90px
function playChainReleaseClatter() {
  const ctx = ensureAudioContextDecoded();
  if (!ctx || ctx.state !== "running") return;
  const offsets = [0, 0.055, 0.12, 0.195];
  offsets.forEach((delay, idx) => {
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(2100 - idx * 240 + Math.random() * 260, t);
    osc.frequency.exponentialRampToValueAtTime(780, t + 0.045);
    f.type = "bandpass";
    f.frequency.setValueAtTime(1950, t);
    f.Q.setValueAtTime(3.2, t);
    const amp = 0.13 * Math.pow(0.72, idx);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    osc.connect(f);
    f.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.06);
  });
}

function playShutterRollOpen() {
  if (!audioEnabled) return;
  const ctx = ensureAudioContextDecoded();
  if (!ctx || ctx.state !== "running") return;

  const now = ctx.currentTime;
  const duration = 1.15;

  // 1. Filtered noise rumble for heavy steel slats rolling upward
  const sampleRate = ctx.sampleRate;
  const bufferLength = Math.floor(sampleRate * duration);
  const noiseBuffer = ctx.createBuffer(1, bufferLength, sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferLength; i++) {
    // Modulated metallic rattle texture
    const slatPulse = 0.65 + 0.35 * Math.sin((i / sampleRate) * 95);
    data[i] = (Math.random() * 2 - 1) * slatPulse;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.setValueAtTime(340, now);
  band.frequency.exponentialRampToValueAtTime(920, now + duration * 0.85);
  band.Q.setValueAtTime(1.6, now);

  const lowShelf = ctx.createBiquadFilter();
  lowShelf.type = "lowshelf";
  lowShelf.frequency.setValueAtTime(180, now);
  lowShelf.gain.setValueAtTime(7, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.001, now);
  noiseGain.gain.linearRampToValueAtTime(0.24, now + 0.08);
  noiseGain.gain.setValueAtTime(0.22, now + duration * 0.78);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  noise.connect(band);
  band.connect(lowShelf);
  lowShelf.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + duration);

  // 2. Rhythmic metallic chain-gear clicks while rolling up
  for (let i = 0; i < 9; i++) {
    const t = now + 0.05 + i * 0.105;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1350 + i * 75, t);
    osc.frequency.exponentialRampToValueAtTime(620, t + 0.045);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.055, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.055);
  }

  // 3. Soft mechanical stop thud at the top
  const thudTime = now + duration * 0.92;
  const thud = ctx.createOscillator();
  const thudGain = ctx.createGain();
  thud.type = "sine";
  thud.frequency.setValueAtTime(125, thudTime);
  thud.frequency.exponentialRampToValueAtTime(42, thudTime + 0.14);
  thudGain.gain.setValueAtTime(0.0001, thudTime);
  thudGain.gain.linearRampToValueAtTime(0.22, thudTime + 0.01);
  thudGain.gain.exponentialRampToValueAtTime(0.0001, thudTime + 0.16);
  thud.connect(thudGain);
  thudGain.connect(ctx.destination);
  thud.start(thudTime);
  thud.stop(thudTime + 0.18);
}

// Three.js Scene Setup (WebGLRenderer & OrbitControls deferred until garage door opens)
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  34,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.copy(DEFAULT_CAMERA_POS);

let renderer = null;
let controls = null;
let isThreeInitialized = false;
let isTestDriveMode = false;

function applyGarageCameraFraming() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.setViewOffset(w, h, -w * 0.025, -h * 0.145, w, h);
  camera.updateProjectionMatrix();
}
applyGarageCameraFraming();

// Camera Presets & Smooth Spherical Orbital Arc Transitions
const CAMERA_VIEWS = {
  profile: {
    pos: DEFAULT_CAMERA_POS.clone(),
    target: DEFAULT_TARGET.clone()
  },
  front: {
    pos: new THREE.Vector3(-4.75, 1.42, 7.55),
    target: new THREE.Vector3(0, 0.54, 0)
  },
  rear: {
    pos: new THREE.Vector3(4.9, 1.62, -7.65),
    target: new THREE.Vector3(0, 0.56, 0)
  }
};

let activeCameraAnim = null;
let isUserInteracting = false;
let lastInteractionTime = performance.now();
let idleBaseSpherical = new THREE.Spherical().setFromVector3(
  DEFAULT_CAMERA_POS.clone().sub(DEFAULT_TARGET)
);
let idlePhase = 0;

function syncIdleBaseFromCamera() {
  if (!controls) return;
  const offset = camera.position.clone().sub(controls.target);
  idleBaseSpherical.setFromVector3(offset);
  idlePhase = 0;
}

function initThreeScene() {
  if (isThreeInitialized) return;
  isThreeInitialized = true;

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance"
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); // Cap HiDPI load at 1.5x for 60 FPS
  renderer.shadowMap.enabled = false; // Disable heavy real-time shadow maps; use lightweight base contact shadow
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  // Warm Amber Skylight Environment Map for rich clearcoat garage reflections
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const skylightPanelMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });
  const skylightLeft = new THREE.Mesh(new THREE.PlaneGeometry(8, 12), skylightPanelMat);
  skylightLeft.position.set(-4.5, 9.2, 0);
  skylightLeft.rotation.x = Math.PI / 2;
  skylightLeft.rotation.y = 0.25;
  const skylightRight = new THREE.Mesh(new THREE.PlaneGeometry(8, 12), skylightPanelMat);
  skylightRight.position.set(4.5, 9.2, 0);
  skylightRight.rotation.x = Math.PI / 2;
  skylightRight.rotation.y = -0.25;
  envScene.add(skylightLeft, skylightRight);

  const envTexture = pmremGenerator.fromScene(envScene, 0.04).texture;
  scene.environment = envTexture;
  scene.environmentIntensity = 1.15;
  pmremGenerator.dispose();

  // OrbitControls
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.autoRotate = false;
  controls.target.copy(DEFAULT_TARGET);
  controls.minDistance = 4.0;
  controls.maxDistance = 12.5;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = Math.PI / 2 - 0.045;
  controls.update();

  controls.addEventListener("start", () => {
    isUserInteracting = true;
    controls.autoRotate = false;
    activeCameraAnim = null;
    lastInteractionTime = performance.now();
    if (orbitRingLabelEl) orbitRingLabelEl.classList.add("dragging");
  });

  controls.addEventListener("end", () => {
    isUserInteracting = false;
    lastInteractionTime = performance.now();
    syncIdleBaseFromCamera();
    if (orbitRingLabelEl) orbitRingLabelEl.classList.remove("dragging");
  });

  applyGarageCameraFraming();
  syncIdleBaseFromCamera();
}

function setActiveCamButton() {
  // Handled by [1] Perfil / Frontal / Trasera cycle button
}

function animateCameraToCoords(endPos, endTarget, durationMs = 850) {
  if (!controls) return;
  const startSph = new THREE.Spherical().setFromVector3(
    camera.position.clone().sub(controls.target)
  );
  const endSph = new THREE.Spherical().setFromVector3(
    endPos.clone().sub(endTarget)
  );
  const deltaTheta = Math.atan2(
    Math.sin(endSph.theta - startSph.theta),
    Math.cos(endSph.theta - startSph.theta)
  );

  activeCameraAnim = {
    startSph,
    endRadius: endSph.radius,
    endPhi: endSph.phi,
    deltaTheta,
    startTarget: controls.target.clone(),
    endTarget: endTarget.clone(),
    startTime: performance.now(),
    duration: durationMs
  };
  lastInteractionTime = performance.now();
}

function animateCameraTo(viewKey, durationMs = 950) {
  if (!controls) return;
  exitInspectionMode(false);
  const preset = CAMERA_VIEWS[viewKey] || CAMERA_VIEWS.profile;
  setActiveCamButton(viewKey);
  animateCameraToCoords(preset.pos, preset.target, durationMs);
}

function resetCameraView() {
  activeCameraAnim = null;
  camera.position.copy(DEFAULT_CAMERA_POS);
  if (controls) {
    controls.target.copy(DEFAULT_TARGET);
    controls.update();
  }
  setActiveCamButton("profile");
  syncIdleBaseFromCamera();
  lastInteractionTime = performance.now();
}

// Most Wanted Warm Garage Lighting (Skylights + Warm Concrete Bounce)
const hemiLight = new THREE.HemisphereLight(0xffdfa8, 0x241d15, 1.15);
scene.add(hemiLight);

// Overhead skylight SpotLight (castShadow = false for 60 FPS GPU efficiency)
const skylightSpot = new THREE.SpotLight(0xffe1a6, 65, 28, Math.PI * 0.34, 0.65, 1.25);
skylightSpot.position.set(1.8, 8.8, 2.2);
skylightSpot.target.position.set(0, 0, 0);
skylightSpot.castShadow = false;
scene.add(skylightSpot);
scene.add(skylightSpot.target);

// Secondary skylight warm fill from the opposite ceiling bay
const keyLight = new THREE.DirectionalLight(0xffd794, 1.35);
keyLight.position.set(-4.5, 7.5, 4.5);
scene.add(keyLight);

// Subtle cool-amber rim light to outline bodywork against the dark brick walls
const rimLight = new THREE.DirectionalLight(0xffc97a, 0.95);
rimLight.position.set(-5.5, 3.8, -5.5);
scene.add(rimLight);

// Dedicated Workshop Inspection Light (OFF in normal view, smoothly illuminates focused hotspot)
const inspectionLight = new THREE.PointLight(0xfff5e4, 0, 3.8, 1.4);
inspectionLight.castShadow = false;
scene.add(inspectionLight);
let inspectionLightTargetIntensity = 0;

// Realistic Fake Ambient Occlusion Contact Shadow (underbody + 4 wheel patches)
function createContactShadowTexture() {
  const w = 512;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  // 1. Wide soft ambient occlusion halo under the chassis
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(0.88, 1.0);
  const outerGrad = ctx.createRadialGradient(0, 0, 28, 0, 0, 240);
  outerGrad.addColorStop(0, "rgba(0, 0, 0, 0.88)");
  outerGrad.addColorStop(0.38, "rgba(0, 0, 0, 0.72)");
  outerGrad.addColorStop(0.68, "rgba(0, 0, 0, 0.28)");
  outerGrad.addColorStop(0.88, "rgba(0, 0, 0, 0.06)");
  outerGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = outerGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 240, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Deep dark underbody core shadow
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(0.66, 0.84);
  const coreGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 175);
  coreGrad.addColorStop(0, "rgba(0, 0, 0, 0.92)");
  coreGrad.addColorStop(0.6, "rgba(0, 0, 0, 0.65)");
  coreGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 175, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Four heavy tire contact patches planted on the concrete
  const wheels = [
    { x: w * 0.27, y: h * 0.26 },
    { x: w * 0.73, y: h * 0.26 },
    { x: w * 0.27, y: h * 0.74 },
    { x: w * 0.73, y: h * 0.74 }
  ];
  wheels.forEach(({ x, y }) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.75, 1.15);
    const wheelGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, 56);
    wheelGrad.addColorStop(0, "rgba(0, 0, 0, 0.95)");
    wheelGrad.addColorStop(0.55, "rgba(0, 0, 0, 0.55)");
    wheelGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = wheelGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const contactShadow = new THREE.Mesh(
  new THREE.PlaneGeometry(1, 1),
  new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.96
  })
);
contactShadow.rotation.x = -Math.PI / 2;
contactShadow.position.y = 0.003;
contactShadow.scale.set(3.0, 5.2, 1);
scene.add(contactShadow);

// Subtle 3D Circular Turntable Orbit Ring under the wheels
const orbitRing = new THREE.Mesh(
  new THREE.RingGeometry(2.68, 2.74, 72),
  new THREE.MeshBasicMaterial({
    color: 0xf4e8ce,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false
  })
);
orbitRing.rotation.x = -Math.PI / 2;
orbitRing.position.y = 0.005;
scene.add(orbitRing);

const orbitOuterRing = new THREE.Mesh(
  new THREE.RingGeometry(2.86, 2.885, 72),
  new THREE.MeshBasicMaterial({
    color: 0xf4b728,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false
  })
);
orbitOuterRing.rotation.x = -Math.PI / 2;
orbitOuterRing.position.y = 0.004;
scene.add(orbitOuterRing);

// Stage group for active car
const carStage = new THREE.Group();
scene.add(carStage);

// =========================================================
// 3D Flush Dynamometer Rollers (4 Compact Wheel Pairs + Amber Underbody Glow)
// =========================================================
const dynoRigGroup = new THREE.Group();
dynoRigGroup.visible = false;
scene.add(dynoRigGroup);

const dynoRollers = [];
const dynoWheelPairs = [];
let dynoUnderGlowMesh = null;
let dynoUnderGlowMat = null;
let dynoUnderLight = null;

function createKnurledRollerTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#181a1f";
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = "#2b2f38";
  for (let y = 0; y < 128; y += 8) {
    ctx.fillRect(0, y, 128, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createUnderbodyGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, "rgba(255, 148, 38, 0.75)");
  grad.addColorStop(0.45, "rgba(235, 108, 18, 0.35)");
  grad.addColorStop(0.78, "rgba(180, 72, 10, 0.08)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildDynoPlatform() {
  const rollerMat = new THREE.MeshStandardMaterial({
    map: createKnurledRollerTexture(),
    color: 0x14161a,
    metalness: 0.9,
    roughness: 0.3
  });

  // Ultra-compact cylindrical roller (radius = 0.055, length = 0.32) tucked strictly under each tire
  const rollerGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.32, 18);
  rollerGeo.rotateZ(Math.PI / 2); // Align cylinder along X-axis so rotation.x spins cleanly

  // 4 discreet pairs of dark steel rollers centered directly under each tire's bottom contact patch
  const defaultWheelCoords = [
    { x: -0.78, z: 1.32 },
    { x: 0.78, z: 1.32 },
    { x: -0.78, z: -1.32 },
    { x: 0.78, z: -1.32 }
  ];

  defaultWheelCoords.forEach((wc) => {
    const pairGroup = new THREE.Group();
    pairGroup.position.set(wc.x, 0, wc.z);

    // Twin small rollers hugging the bottom base of the tire without protruding outside the fenders
    [-0.082, 0.082].forEach((zOff) => {
      const roller = new THREE.Mesh(rollerGeo, rollerMat);
      roller.position.set(0, -0.042, zOff);
      pairGroup.add(roller);
      dynoRollers.push(roller);
    });

    dynoRigGroup.add(pairGroup);
    dynoWheelPairs.push(pairGroup);
  });

  // Subtle warm amber/orange underbody glow pulsing softly with RPM
  dynoUnderGlowMat = new THREE.MeshBasicMaterial({
    map: createUnderbodyGlowTexture(),
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  dynoUnderGlowMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), dynoUnderGlowMat);
  dynoUnderGlowMesh.rotation.x = -Math.PI / 2;
  dynoUnderGlowMesh.position.set(0, 0.004, 0);
  dynoUnderGlowMesh.scale.set(2.0, 4.2, 1);
  dynoRigGroup.add(dynoUnderGlowMesh);

  dynoUnderLight = new THREE.PointLight(0xff8c24, 0.7, 3.6, 1.6);
  dynoUnderLight.position.set(0, 0.22, 0);
  dynoRigGroup.add(dynoUnderLight);
}

function fitDynoRollersToCar(carGroup) {
  if (!carGroup || dynoWheelPairs.length < 4) return;
  const fp = carGroup.userData.footprint || { width: 2.0, depth: 4.5 };
  const detected = carGroup.userData.wheelPositions || [];

  // Fallback wheel centers tucked neatly inside fender width
  const fallback = [
    { x: -fp.width * 0.38, z: fp.depth * 0.30 },
    { x: fp.width * 0.38, z: fp.depth * 0.30 },
    { x: -fp.width * 0.38, z: -fp.depth * 0.30 },
    { x: fp.width * 0.38, z: -fp.depth * 0.30 }
  ];

  const targets = detected.length === 4 ? detected : fallback;
  for (let i = 0; i < 4; i++) {
    const t = targets[i];
    const pair = dynoWheelPairs[i];
    pair.position.set(t.x, 0, t.z);
  }

  dynoRigGroup.rotation.y = carGroup.rotation.y;

  if (dynoUnderGlowMesh) {
    dynoUnderGlowMesh.scale.set(fp.width * 1.1, fp.depth * 0.9, 1);
  }
}

buildDynoPlatform();

// =========================================================
// Subtle Atmospheric Dust Motes illuminated by Skylights
// =========================================================
function createDustSpriteTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(255, 232, 178, 0.95)");
  grad.addColorStop(0.4, "rgba(255, 214, 138, 0.45)");
  grad.addColorStop(1, "rgba(255, 200, 110, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

const DUST_COUNT = 36;
const dustPositions = new Float32Array(DUST_COUNT * 3);
const dustSeeds = new Float32Array(DUST_COUNT * 3);
for (let i = 0; i < DUST_COUNT; i++) {
  dustPositions[i * 3] = (Math.random() - 0.5) * 11;
  dustPositions[i * 3 + 1] = 0.25 + Math.random() * 4.4;
  dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 9.5;
  dustSeeds[i * 3] = Math.random() * Math.PI * 2;
  dustSeeds[i * 3 + 1] = 0.0014 + Math.random() * 0.0022;
  dustSeeds[i * 3 + 2] = 0.25 + Math.random() * 0.55;
}
const dustGeometry = new THREE.BufferGeometry();
dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
const dustMaterial = new THREE.PointsMaterial({
  map: createDustSpriteTexture(),
  size: 0.075,
  transparent: true,
  opacity: 0.36,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  sizeAttenuation: true
});
const dustParticles = new THREE.Points(dustGeometry, dustMaterial);
scene.add(dustParticles);

function updateDustParticles(elapsedSec) {
  const posAttr = dustGeometry.attributes.position;
  for (let i = 0; i < DUST_COUNT; i++) {
    const phase = dustSeeds[i * 3];
    const riseSpeed = dustSeeds[i * 3 + 1];
    const drift = dustSeeds[i * 3 + 2];

    let x = posAttr.getX(i) + Math.sin(elapsedSec * 0.35 + phase) * 0.0012 * drift;
    let y = posAttr.getY(i) + riseSpeed;
    let z = posAttr.getZ(i) + Math.cos(elapsedSec * 0.28 + phase) * 0.001 * drift;

    if (y > 4.65) {
      y = 0.2;
      x = (Math.random() - 0.5) * 11;
      z = (Math.random() - 0.5) * 9.5;
    }
    posAttr.setXYZ(i, x, y, z);
  }
  posAttr.needsUpdate = true;
}

// =========================================================
// Per-Car Real Three.js Lights Group + Direct Emissive Optics
// =========================================================
let headlightsOn = false;
let activePaint = "factory";

const HEADLIGHT_NAME_RE = /headlight|head_light|front_light|frontlight|faro|lens|glass_light|bulb|lamp|angel|drl|projector|luz_delantera|daylight|light_front|xenon/i;
const TAILLIGHT_NAME_RE = /taillight|tail_light|rear_light|rearlight|brake_light|brakelight|stop_light|stoplight|luz_trasera|red_glass|tail_lamp|rear_lamp|light_rear|\bstop\b/i;
const TAILLIGHT_EXCLUDE_RE = /taillight|tail_light|rear_light|rearlight|brake_light|stop_light|reverse|red_glass|luz_trasera/i;
const LIGHT_NEVER_RE = /tire|tyre|wheel|rim|caliper|disk|rotor|details_ext|details_int|details_chassis|details_mat|details_grid|car_paint|body|chassis|hood|door|bumper|spoiler/i;

let cachedXenonHaloTex = null;
function getXenonHaloTexture() {
  if (cachedXenonHaloTex) return cachedXenonHaloTex;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
  grad.addColorStop(0.25, "rgba(219, 238, 255, 0.82)");
  grad.addColorStop(0.55, "rgba(140, 200, 255, 0.28)");
  grad.addColorStop(1, "rgba(100, 175, 255, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  cachedXenonHaloTex = new THREE.CanvasTexture(canvas);
  cachedXenonHaloTex.colorSpace = THREE.SRGBColorSpace;
  return cachedXenonHaloTex;
}

function createCarLightsGroup(boxMin, boxMax, boxSize, carConfig = null) {
  const lightsGroup = new THREE.Group();
  lightsGroup.name = "car_lights_group";
  lightsGroup.visible = false;

  const fx = boxSize.x * (carConfig?.lights?.frontX ?? 0.34);
  const fy = boxMin.y + boxSize.y * (carConfig?.lights?.frontY ?? 0.38);
  const fz = boxMax.z + 0.05;

  const rx = boxSize.x * (carConfig?.lights?.rearX ?? 0.36);
  const ry = boxMin.y + boxSize.y * (carConfig?.lights?.rearY ?? 0.45);
  const rz = boxMin.z - 0.08;

  // 2 front xenon PointLights right in front of both headlights
  const frontLeftPoint = new THREE.PointLight(0xdbeeff, 3.5, 2.2, 1.5);
  frontLeftPoint.position.set(-fx, fy, boxMax.z + 0.08);
  frontLeftPoint.castShadow = false;

  const frontRightPoint = new THREE.PointLight(0xdbeeff, 3.5, 2.2, 1.5);
  frontRightPoint.position.set(fx, fy, boxMax.z + 0.08);
  frontRightPoint.castShadow = false;

  // 2 tight rear red PointLights at outer lateral brake lenses (intensity 1.4, distance 0.9 — never tints trunk)
  const rearLeftPoint = new THREE.PointLight(0xff1111, 1.4, 0.9, 1.5);
  rearLeftPoint.position.set(-rx, ry, rz);
  rearLeftPoint.castShadow = false;

  const rearRightPoint = new THREE.PointLight(0xff1111, 1.4, 0.9, 1.5);
  rearRightPoint.position.set(rx, ry, rz);
  rearRightPoint.castShadow = false;

  // 2 powerful front SpotLights projecting real xenon beams forward onto the garage floor
  const leftSpot = new THREE.SpotLight(0xdbeeff, 12.0, 9.0, Math.PI / 5, 0.55, 1.2);
  leftSpot.position.set(-fx, fy, fz);
  leftSpot.castShadow = false;
  const leftTarget = new THREE.Object3D();
  leftTarget.position.set(-boxSize.x * 0.45, boxMin.y, boxMax.z + 4.5);
  leftSpot.target = leftTarget;

  const rightSpot = new THREE.SpotLight(0xdbeeff, 12.0, 9.0, Math.PI / 5, 0.55, 1.2);
  rightSpot.position.set(fx, fy, fz);
  rightSpot.castShadow = false;
  const rightTarget = new THREE.Object3D();
  rightTarget.position.set(boxSize.x * 0.45, boxMin.y, boxMax.z + 4.5);
  rightSpot.target = rightTarget;

  lightsGroup.add(
    frontLeftPoint,
    frontRightPoint,
    rearLeftPoint,
    rearRightPoint,
    leftSpot,
    rightSpot,
    leftTarget,
    rightTarget
  );

  // Dedicated crisp xenon blue-white headlight glow sprites positioned right on the BMW M3 GTR front optics
  if (carConfig?.id === "bmw") {
    const haloMat = new THREE.SpriteMaterial({
      map: getXenonHaloTexture(),
      color: 0xdbeeff,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const leftHalo = new THREE.Sprite(haloMat);
    leftHalo.position.set(-fx, fy, boxMax.z - 0.08);
    leftHalo.scale.set(0.55, 0.36, 1);

    const rightHalo = new THREE.Sprite(haloMat);
    rightHalo.position.set(fx, fy, boxMax.z - 0.08);
    rightHalo.scale.set(0.55, 0.36, 1);

    lightsGroup.add(leftHalo, rightHalo);
  }

  return lightsGroup;
}

function applyHeadlightsState(enabled, carGroup = currentCarGroup) {
  headlightsOn = enabled;

  if (lightsToggleBtn) {
    lightsToggleBtn.classList.toggle("active", enabled);
    lightsToggleBtn.setAttribute("aria-pressed", String(enabled));
  }

  // Keep inactive cars' light groups hidden
  for (let i = 0; i < loadedModels.length; i++) {
    const m = loadedModels[i];
    if (m && m.userData.lightsGroup && m !== carGroup) {
      m.userData.lightsGroup.visible = false;
    }
  }

  if (!carGroup) return;

  if (carGroup.userData.lightsGroup) {
    carGroup.userData.lightsGroup.visible = enabled;
  }

  // Direct high-intensity xenon white emissive glow ONLY on front optical meshes (toneMapped = false)
  const headlightMats = carGroup.userData.headlightMaterials || [];
  for (let i = 0; i < headlightMats.length; i++) {
    const mat = headlightMats[i];
    if (enabled) {
      mat.emissive.setHex(0xdbeeff);
      mat.emissiveIntensity = 7.5;
      mat.toneMapped = false;
    } else {
      mat.emissive.setHex(0x000000);
      mat.emissiveIntensity = 0;
      mat.toneMapped = true;
    }
    mat.needsUpdate = true;
  }

  // Direct high-intensity red emissive glow ONLY on lateral rear brake lenses
  const taillightMats = carGroup.userData.taillightMaterials || [];
  for (let i = 0; i < taillightMats.length; i++) {
    const mat = taillightMats[i];
    if (enabled) {
      mat.emissive.setHex(0xff1111);
      mat.emissiveIntensity = 6.5;
      mat.toneMapped = false;
    } else {
      mat.emissive.setHex(0x000000);
      mat.emissiveIntensity = 0;
      mat.toneMapped = true;
    }
    mat.needsUpdate = true;
  }
}

// =========================================================
// Real-Time Body + Rim Combos, Window Tint & Interior Protection
// =========================================================
const PAINT_COMBOS = {
  "pearl-black": { body: "#f4f6f9", rim: "#141619" },
  "obsidian-bronze": { body: "#0d0f13", rim: "#b8893a" },
  "nardo-black": { body: "#3b4047", rim: "#111317" },
  "cherry-graphite": { body: "#7a0c18", rim: "#252930" },
  "sapphire-silver": { body: "#0c2d6b", rim: "#d0d7e0" }
};

const GLASS_RE = /glass|window|windshield|windscreen|cristal|vidrio/i;
const GLASS_EXCLUDE_RE = /headlight|taillight|tail_light|head_light|brake|stop|lamp|light|faro|shadow|floor|ground|ao|stripe|decal|badge|logo|trim|emblem|red/i;
const INTERIOR_RE = /interior|int_|cockpit|seat|dash|steering|steer|cabin|rollcage|cage|carpet|fabric|leather|cloth|console|belt|pedal|mirror_in/i;
const WHEEL_ALL_RE = /tire|tyre|rubber|caucho|llanta|neumatico|tread|wheel|rim|spoke|hub|alloy|rin|brake|caliper|disc|rotor/i;
const GRILLE_RADIATOR_RE = /radiator|grille|grill|mesh|vent|intake|diffuser|intercooler/i;
const TRIM_BADGE_RE = /badge|emblem|logo|trim|plastic|decal|plate|honda_logo|red_badge|type_r/i;
const LIGHT_OTHER_EXCLUDE_RE = /light|lamp|lens|headlight|taillight|shadow|floor|ground|engine/i;
const GROUND_PLANE_RE = /ground_ao|internal_ground|shadow_plane|floor_ao|ao_ground/i;

// Shared limousine black mirror-tint glass material (applied strictly to window glass meshes)
const limoTintMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x05070a,
  transparent: true,
  opacity: 0.96,
  metalness: 0.9,
  roughness: 0.06,
  clearcoat: 1.0,
  clearcoatRoughness: 0.04,
  envMapIntensity: 1.6,
  side: THREE.DoubleSide,
  depthWrite: true
});
limoTintMaterial.userData.isLimoTint = true;

const UNIVERSAL_HOOD_RE = /hood|bonnet|capo|capot|front_hood|engine_cover|decklid|boot|trunk|lid|cover|hatch|panel_front|carroceria_capo/i;
const HOOD_EXCLUDE_RE = /grille|grill|vent|badge|logo|emblem|latch|hinge|strut|wiper|glass|window|windshield|light|lamp|tire|tyre|wheel|rim|brake|caliper|interior|seat|dash|mirror|exhaust|bumper|spoiler|wing/i;
const ENGINE_PART_RE = /engine|motor|bay|radiator|block|intake|turbo|cylinder|intercooler|chassis/i;

function setupHoodPivotIfPresent(wrapper, rawModel, carConfig, carWidth, carHeight, carLength) {
  wrapper.updateMatrixWorld(true);

  const allMeshNames = [];
  const nameCandidates = [];
  const geomCandidates = [];

  const b = new THREE.Box3();
  const c = new THREE.Vector3();
  const s = new THREE.Vector3();
  const isPorsche = carConfig.id === "porsche";

  rawModel.traverse((obj) => {
    if (!obj.isMesh || !obj.visible) return;
    const meshName = obj.name || "(sin_nombre)";
    const parentName = obj.parent?.name || "";
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const matNames = mats.map((m) => m?.name || "").join(",");
    allMeshNames.push(`${meshName}${parentName ? ` [${parentName}]` : ""}${matNames ? ` (${matNames})` : ""}`);

    const isGlassOrLightOrWheel = mats.some(
      (m) =>
        m?.userData?.isLimoTint ||
        isGlassWindowMaterial(obj.name, m) ||
        isWheelRelatedName(obj.name, m) ||
        HEADLIGHT_NAME_RE.test(`${obj.name || ""} ${m?.name || ""}`) ||
        TAILLIGHT_NAME_RE.test(`${obj.name || ""} ${m?.name || ""}`)
    );
    if (isGlassOrLightOrWheel) return;

    b.setFromObject(obj);
    b.getCenter(c);
    b.getSize(s);

    const combinedName = `${obj.name || ""} ${parentName}`;
    if (UNIVERSAL_HOOD_RE.test(combinedName) && !HOOD_EXCLUDE_RE.test(obj.name || "")) {
      nameCandidates.push({ mesh: obj, box: b.clone(), center: c.clone(), size: s.clone() });
    }

    // Method 2: Automatic geometric Box3 detection for generic names (e.g. Object_12 / Mesh_04)
    const inEngineZoneZ = isPorsche
      ? c.z < -carLength * 0.14 && c.z > -carLength * 0.47
      : c.z > carLength * 0.13 && c.z < carLength * 0.46;

    const isFlatHorizontalPanel = s.y < s.z * 0.45 && s.z > carLength * 0.11 && s.z <= carLength * 0.52;
    const isCenteredX = Math.abs(c.x) < carWidth * 0.15 && s.x > carWidth * 0.26 && s.x < carWidth * 0.94;
    const isUpperHalf = c.y > carHeight * 0.48;

    if (inEngineZoneZ && isFlatHorizontalPanel && isCenteredX && isUpperHalf) {
      geomCandidates.push({
        mesh: obj,
        box: b.clone(),
        center: c.clone(),
        size: s.clone(),
        area: s.x * s.z
      });
    }
  });

  console.groupCollapsed(`[MESHES] ${carConfig.brand} ${carConfig.name} (${allMeshNames.length} meshes)`);
  console.log(allMeshNames);
  console.groupEnd();

  wrapper.userData.hoodMesh = null;
  wrapper.userData.hoodPivot = null;
  wrapper.userData.hoodIsRear = false;
  wrapper.userData.hoodOpenAngle = (-38 * Math.PI) / 180;
  wrapper.userData.hoodFadeMats = [];
  wrapper.userData.hoodAnim = null;

  // Prefer separate name-matched meshes on the car's engine side
  let selectedList = nameCandidates.filter((item) => {
    const validSize = item.size.z <= carLength * 0.6;
    if (!validSize) return false;
    return isPorsche ? item.center.z < 0.15 : item.center.z > -0.15;
  });

  // Fallback to automatic geometric Box3 hood candidate if no separate name matched
  if (selectedList.length === 0 && geomCandidates.length > 0) {
    geomCandidates.sort((a, bItem) => bItem.area - a.area);
    selectedList = [geomCandidates[0]];
  }

  if (selectedList.length > 0) {
    const hoodBox = new THREE.Box3();
    selectedList.forEach((item) => hoodBox.union(item.box));
    const hoodCenter = new THREE.Vector3();
    hoodBox.getCenter(hoodCenter);

    const isRearLid = isPorsche && hoodCenter.z < 0;
    // Hinge placed on the edge closest to the windshield
    const hingePos = new THREE.Vector3(
      hoodCenter.x,
      hoodBox.max.y,
      isRearLid ? hoodBox.max.z : hoodBox.min.z
    );

    const hoodPivot = new THREE.Group();
    hoodPivot.name = "hood_hinge_pivot";
    hoodPivot.position.copy(hingePos);
    wrapper.add(hoodPivot);
    hoodPivot.updateMatrixWorld(true);

    const hoodMeshes = selectedList.map((item) => item.mesh);
    hoodMeshes.forEach((mesh) => {
      hoodPivot.attach(mesh);
    });

    wrapper.userData.hoodMesh = hoodMeshes;
    wrapper.userData.hoodPivot = hoodPivot;
    wrapper.userData.hoodIsRear = isRearLid;
    wrapper.userData.hoodOpenAngle = isRearLid ? (38 * Math.PI) / 180 : (-38 * Math.PI) / 180;

    console.log(
      `[CAPÓ] ${carConfig.brand} ${carConfig.name}: articulado en bisagra (${hoodMeshes.map((m) => m.name || "mesh").join(", ")})`
    );
    return;
  }

  // Fallback for models where the hood is completely fused into a single body mesh:
  // smoothly fade the hood/body mesh to opacity 0.12 during Engine inspection so the 3D engine is visible
  const fadeMats = new Set();
  const mergedCandidates = nameCandidates.length > 0
    ? nameCandidates.map((item) => item.mesh)
    : [];

  if (mergedCandidates.length > 0) {
    mergedCandidates.forEach((m) => {
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      mats.forEach((mat) => {
        if (mat && !mat.userData?.isLimoTint) {
          mat.userData.origTransparent = Boolean(mat.transparent);
          mat.userData.origOpacity = typeof mat.opacity === "number" ? mat.opacity : 1;
          fadeMats.add(mat);
        }
      });
    });
  } else {
    // Use paintable body materials as last-resort X-ray fade
    (wrapper.userData.paintableMaterials || []).forEach((mat) => {
      if (mat && !mat.userData?.isLimoTint) {
        mat.userData.origTransparent = Boolean(mat.transparent);
        mat.userData.origOpacity = typeof mat.opacity === "number" ? mat.opacity : 1;
        fadeMats.add(mat);
      }
    });
  }

  wrapper.userData.hoodFadeMats = Array.from(fadeMats);
  console.log(
    `[CAPÓ] ${carConfig.brand} ${carConfig.name}: capó fusionado -> desvanecimiento suave (opacity 0.12) en ${wrapper.userData.hoodFadeMats.length} materiales`
  );
}

function isGlassWindowMaterial(meshName, mat) {
  if (!mat) return false;
  const combined = `${meshName || ""} ${mat.name || ""}`;
  if (GLASS_EXCLUDE_RE.test(combined)) return false;
  // Strictly require window/glass naming so stripes, decals & trim on Dodge are never tinted
  return GLASS_RE.test(combined);
}

function isInteriorMaterial(meshName, mat) {
  const combined = `${meshName || ""} ${mat?.name || ""}`;
  return INTERIOR_RE.test(combined);
}

function isWheelRelatedName(meshName, mat) {
  const combined = `${meshName || ""} ${mat?.name || ""}`;
  return WHEEL_ALL_RE.test(combined);
}

function isGrilleOrRadiatorMaterial(meshName, mat) {
  const combined = `${meshName || ""} ${mat?.name || ""}`;
  return GRILLE_RADIATOR_RE.test(combined);
}

function isTrimOrBadgeMaterial(meshName, mat) {
  const combined = `${meshName || ""} ${mat?.name || ""}`;
  return TRIM_BADGE_RE.test(combined);
}

const LIVERY_PROTECT_RE = /decal|livery|vinyl|stripe|carbon|details_int|details_mat|details_grid|light_d|tire|brake|disk/i;

function isPaintableBodyMaterial(meshName, mat, carId = "") {
  if (!mat || !mat.color) return false;
  if (mat.userData?.isLimoTint) return false;
  if (mat.transparent === true || (typeof mat.opacity === "number" && mat.opacity < 0.95)) return false;
  if (typeof mat.transmission === "number" && mat.transmission > 0.1) return false;
  const mapName = mat.map?.name || mat.map?.image?.src || "";
  const combined = `${meshName || ""} ${mat.name || ""} ${mapName}`;

  if (carId === "bmw") {
    // BMW M3 GTR: include all exterior bodywork (Body, Car_Paint, Object_, Mesh_, Chassis, Exterior, Spoiler, Bumper, Hood, Door)
    // excluding strictly windows, wheels/rims/brakes, interior, grilles & lights
    if (GLASS_RE.test(combined)) return false;
    if (INTERIOR_RE.test(combined)) return false;
    if (WHEEL_ALL_RE.test(combined)) return false;
    if (/details_int|details_grid|details_mat|carbon|grille|radiator/i.test(combined)) return false;
    if (/headlight|taillight|frontlight|rearlight|light_d|light_on|light_arm|light_mask|lamp|lens|bulb|angel/i.test(combined)) return false;
    return true;
  }

  if (GLASS_RE.test(combined)) return false;
  if (INTERIOR_RE.test(combined)) return false;
  if (WHEEL_ALL_RE.test(combined)) return false;
  if (GRILLE_RADIATOR_RE.test(combined)) return false;
  if (TRIM_BADGE_RE.test(combined)) return false;
  if (LIGHT_OTHER_EXCLUDE_RE.test(combined)) return false;
  if (LIVERY_PROTECT_RE.test(combined)) return false;
  return true;
}

function cacheOriginalMaterialProps(mat) {
  if (mat.userData.originalSaved) return;
  mat.userData.originalSaved = true;
  mat.userData.originalMap = mat.map || null;
  mat.userData.originalEmissiveMap = mat.emissiveMap || null;
  mat.userData.originalVertexColors = Boolean(mat.vertexColors);
  mat.userData.originalColor = mat.color ? mat.color.clone() : new THREE.Color(0xffffff);
  mat.userData.originalMetalness = mat.metalness;
  mat.userData.originalRoughness = mat.roughness;
  mat.userData.originalClearcoat = mat.clearcoat;
  mat.userData.originalClearcoatRoughness = mat.clearcoatRoughness;
  mat.userData.originalEnvMapIntensity = mat.envMapIntensity;
}

function restoreMaterialToFactory(mat) {
  const origMap = mat.userData.originalMap ?? null;
  mat.map = origMap;
  if ("emissiveMap" in mat) {
    mat.emissiveMap = mat.userData.originalEmissiveMap ?? null;
  }
  mat.vertexColors = Boolean(mat.userData.originalVertexColors);
  if (origMap) {
    mat.color.setHex(0xffffff);
  } else if (mat.userData.originalColor) {
    mat.color.copy(mat.userData.originalColor);
  }
  if (typeof mat.userData.originalMetalness === "number") {
    mat.metalness = mat.userData.originalMetalness;
  }
  if (typeof mat.userData.originalRoughness === "number") {
    mat.roughness = mat.userData.originalRoughness;
  }
  if (typeof mat.userData.originalClearcoat === "number") {
    mat.clearcoat = mat.userData.originalClearcoat;
  }
  if (typeof mat.userData.originalClearcoatRoughness === "number") {
    mat.clearcoatRoughness = mat.userData.originalClearcoatRoughness;
  }
  if (typeof mat.userData.originalEnvMapIntensity === "number") {
    mat.envMapIntensity = mat.userData.originalEnvMapIntensity;
  }
  mat.needsUpdate = true;
}

// Generate a cached CanvasTexture from an atlas texture (e.g. Civic BTCC) preserving
// dark radiator/grilles (R,G,B < 55) and vivid red Honda emblem (R > 150, G < 50, B < 50)
// while painting all body/sticker pixels smoothly in the chosen automotive color.
function getOrCreateAtlasPaintedTexture(mat, hexColor, carId = "civic") {
  const origMap = mat.userData.originalMap;
  if (!origMap || !origMap.image) return null;

  if (!mat.userData.atlasPaintCache) {
    mat.userData.atlasPaintCache = new Map();
  }
  const cacheKey = `${carId}:${hexColor}`;
  if (mat.userData.atlasPaintCache.has(cacheKey)) {
    return mat.userData.atlasPaintCache.get(cacheKey);
  }

  const img = origMap.image;
  const w = img.naturalWidth || img.width || 0;
  const h = img.naturalHeight || img.height || 0;
  if (w === 0 || h === 0) return null;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0, w, h);
  let imgData;
  try {
    imgData = ctx.getImageData(0, 0, w, h);
  } catch {
    return null;
  }

  const data = imgData.data;
  const targetColor = new THREE.Color(hexColor);
  const tr = targetColor.r;
  const tg = targetColor.g;
  const tb = targetColor.b;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // 1. Preserve dark radiator, front grilles, panel gaps & vents intact
    if (r < 55 && g < 55 && b < 55) {
      continue;
    }

    // 2. Preserve pure vivid red Honda emblem / badge intact (Civic BTCC)
    if (carId === "civic" && r > 150 && g < 50 && b < 50) {
      continue;
    }

    // 3. Preserve iconic BMW M3 GTR Most Wanted blue racing stripes & vinyls intact
    if (carId === "bmw" && ((b > r + 20 && b > g + 6) || (b > 75 && b > r * 1.28))) {
      continue;
    }

    // 4. Bodywork: normalize luminance into 210..235 and tint with target automotive color
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const normGray = (210 + (lum / 255) * 25) / 255;
    data[i] = Math.min(255, Math.round(tr * normGray * 255));
    data[i + 1] = Math.min(255, Math.round(tg * normGray * 255));
    data[i + 2] = Math.min(255, Math.round(tb * normGray * 255));
  }

  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = origMap.flipY;
  tex.wrapS = origMap.wrapS;
  tex.wrapT = origMap.wrapT;
  tex.repeat.copy(origMap.repeat);
  tex.offset.copy(origMap.offset);
  tex.colorSpace = origMap.colorSpace || THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  mat.userData.atlasPaintCache.set(cacheKey, tex);
  return tex;
}

function applyCarPaint(carGroup, paintValue) {
  activePaint = paintValue;
  if (paintSwatchesEl) {
    paintSwatchesEl.querySelectorAll(".swatch").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.paint === paintValue);
    });
  }
  if (!carGroup) return;

  if (carGroup.userData.currentPaint === paintValue) return;
  carGroup.userData.currentPaint = paintValue;

  const paintableMats = carGroup.userData.paintableMaterials || [];

  if (paintValue === "factory" || !PAINT_COMBOS[paintValue]) {
    for (let i = 0; i < paintableMats.length; i++) {
      restoreMaterialToFactory(paintableMats[i]);
    }
    return;
  }

  const combo = PAINT_COMBOS[paintValue];
  const carId = carGroup.userData.carId;
  const useAtlasPreservation = carId === "civic";

  // Paint ONLY main exterior bodywork with calibrated automotive lacquer
  for (let i = 0; i < paintableMats.length; i++) {
    const mat = paintableMats[i];

    if (useAtlasPreservation && mat.userData.originalMap) {
      const paintedAtlas = getOrCreateAtlasPaintedTexture(mat, combo.body, carId);
      if (paintedAtlas) {
        mat.map = paintedAtlas;
        mat.color.setHex(0xffffff);
      } else {
        mat.map = null;
        mat.color.set(combo.body);
      }
    } else {
      mat.map = null;
      mat.color.set(combo.body);
    }

    if ("emissiveMap" in mat) mat.emissiveMap = null;
    if (mat.emissive) {
      mat.emissive.setHex(0x000000);
      mat.emissiveIntensity = 0;
    }
    mat.vertexColors = false;
    if ("metalness" in mat) mat.metalness = carId === "bmw" ? 0.75 : 0.42;
    if ("roughness" in mat) mat.roughness = carId === "bmw" ? 0.22 : 0.28;
    if ("clearcoat" in mat) mat.clearcoat = 1.0;
    if ("clearcoatRoughness" in mat) mat.clearcoatRoughness = 0.08;
    if ("envMapIntensity" in mat) mat.envMapIntensity = carId === "bmw" ? 1.15 : 0.9;
    mat.needsUpdate = true;
  }
}

// =========================================================
// GPU Texture Downscaler (Max 512px offscreen <canvas>)
// =========================================================
const MAX_TEX_SIZE = 512;
const resizedTextures = new WeakSet();
const TEXTURE_SLOTS = ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap"];

function downscaleTextureIfNeeded(tex) {
  if (!tex || !tex.image || resizedTextures.has(tex)) return;
  resizedTextures.add(tex);

  const img = tex.image;
  const w = img.naturalWidth || img.width || 0;
  const h = img.naturalHeight || img.height || 0;
  if (w <= MAX_TEX_SIZE && h <= MAX_TEX_SIZE) return;
  if (w === 0 || h === 0) return;

  // Ensure the image source can be drawn onto a 2D canvas
  const isDrawable =
    img instanceof HTMLImageElement ||
    img instanceof HTMLCanvasElement ||
    (typeof ImageBitmap !== "undefined" && img instanceof ImageBitmap);
  if (!isDrawable) return;

  const scale = MAX_TEX_SIZE / Math.max(w, h);
  const targetW = Math.max(1, Math.round(w * scale));
  const targetH = Math.max(1, Math.round(h * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.drawImage(img, 0, 0, targetW, targetH);
  tex.image = canvas;
  tex.needsUpdate = true;
}

function optimizeMaterialTextures(mat) {
  for (let i = 0; i < TEXTURE_SLOTS.length; i++) {
    const slot = TEXTURE_SLOTS[i];
    if (mat[slot]) {
      downscaleTextureIfNeeded(mat[slot]);
    }
  }
}

// Loaders & On-Demand Cache (with DRACOLoader 1.5.7 for optimized .glb models)
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

const loadedModels = new Array(CARS.length).fill(null);
const cachedModels = {};
const inFlightLoads = new Map();
let isEntryDollyActive = false;

let currentIndex = 0;
let activeLoadToken = 0;
let currentCarGroup = null;

function setLoading(visible, label = "CARGANDO VEHÍCULO...") {
  if (loaderOverlay) {
    loaderOverlay.classList.toggle("visible", visible);
    loaderOverlay.setAttribute("aria-hidden", String(!visible));
  }
  if (loaderText && label) {
    loaderText.textContent = label;
  }
}

function normalizeAndCenterModel(rawModel, carConfig) {
  const wrapper = new THREE.Group();
  wrapper.add(rawModel);

  // Pass 1: Clone materials, hide ground-AO planes, tint windows, lock grilles/radiators, & prepare front/rear lights
  const headlightMats = new Set();
  const taillightMats = new Set();
  let tintedGlassCount = 0;

  rawModel.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = false;
    child.receiveShadow = false;

    // Clone materials so painting one mesh/car never affects another
    if (Array.isArray(child.material)) {
      child.material = child.material.map((m) => (m ? m.clone() : m));
    } else if (child.material) {
      child.material = child.material.clone();
    }

    const mats = Array.isArray(child.material) ? child.material : [child.material];

    // Hide any embedded flat ground/shadow AO plane so it never lifts the car above y = 0
    const isEmbeddedGround = mats.some((m) =>
      GROUND_PLANE_RE.test(`${child.name || ""} ${m?.name || ""} ${m?.map?.name || ""}`)
    );
    if (isEmbeddedGround) {
      child.visible = false;
      return;
    }

    mats.forEach((mat) => {
      if (!mat) return;

      optimizeMaterialTextures(mat);
      if ("envMapIntensity" in mat) {
        mat.envMapIntensity = 1.25;
      }

      // Force DoubleSide on internal engine bay parts so faces never disappear when hood opens
      if (ENGINE_PART_RE.test(`${child.name || ""} ${mat.name || ""}`)) {
        mat.side = THREE.DoubleSide;
        mat.needsUpdate = true;
      }

      // Permanently lock radiator & grilles in dark matte black (never painted)
      if (isGrilleOrRadiatorMaterial(child.name, mat)) {
        if (mat.color) mat.color.setHex(0x111215);
        if ("roughness" in mat) mat.roughness = 0.85;
        if ("metalness" in mat) mat.metalness = 0.1;
        mat.needsUpdate = true;
      }

      // Pre-initialize front headlight & rear red brake taillight emissives with intensity = 0
      // Strictly exclude body, details, chassis, wheels, tires & brakes so they NEVER glow red/white
      const combinedName = `${child.name || ""} ${mat.name || ""} ${mat.map?.name || ""}`;
      if (mat.emissive && !LIGHT_NEVER_RE.test(combinedName)) {
        if (TAILLIGHT_NAME_RE.test(combinedName)) {
          mat.emissive.setHex(0xff1111);
          mat.emissiveIntensity = 0;
          mat.userData.baseEmissiveIntensity = 0;
          taillightMats.add(mat);
        } else if (
          HEADLIGHT_NAME_RE.test(combinedName) &&
          !TAILLIGHT_EXCLUDE_RE.test(combinedName)
        ) {
          mat.emissive.setHex(0xdbeeff);
          mat.emissiveIntensity = 0;
          mat.userData.baseEmissiveIntensity = 0;
          headlightMats.add(mat);
        }
      }
    });
  });

  // Helper to compute Box3 strictly over visible meshes (ignoring hidden ground AO planes)
  function computeVisibleBox(root) {
    const b = new THREE.Box3();
    root.updateMatrixWorld(true);
    root.traverse((obj) => {
      if (obj.isMesh && obj.visible) {
        b.expandByObject(obj);
      }
    });
    return b.isEmpty() ? new THREE.Box3().setFromObject(root) : b;
  }

  // Compute initial bounding box
  let box = computeVisibleBox(rawModel);
  const size = new THREE.Vector3();
  box.getSize(size);

  // If the model's length was exported along X instead of Z, align it along Z first
  if (size.x > size.z * 1.15) {
    rawModel.rotation.y += Math.PI / 2;
    box = computeVisibleBox(rawModel);
    box.getSize(size);
  }

  // Auto-scale so largest horizontal dimension is consistent (~4.65 units)
  const maxHorizontal = Math.max(size.x, size.z, 0.001);
  const targetLength = 4.65;
  const scaleFactor = targetLength / maxHorizontal;
  rawModel.scale.multiplyScalar(scaleFactor);

  // Recompute bounds after scaling and sit flat & level on y = 0 centered at x=0, z=0
  rawModel.rotation.x = 0;
  rawModel.rotation.z = 0;
  wrapper.rotation.set(0, 0, 0);
  const scaledBox = computeVisibleBox(rawModel);
  const center = new THREE.Vector3();
  const scaledSize = new THREE.Vector3();
  scaledBox.getCenter(center);
  scaledBox.getSize(scaledSize);

  rawModel.position.x -= center.x;
  rawModel.position.z -= center.z;
  rawModel.position.y -= scaledBox.min.y + (carConfig.id === "hellcat" ? 0.02 : 0.005);
  wrapper.updateMatrixWorld(true);

  // Pass 2 (after scaling & centering): Strictly exclude all 4 wheel corners & interior; keep ONLY main bodywork
  const paintableMaterials = [];
  const includedDebug = [];
  const wheelDiscardedDebug = [];
  const wheelQuadrants = { fl: [], fr: [], rl: [], rr: [] };
  const meshBox = new THREE.Box3();
  const meshCenter = new THREE.Vector3();
  const meshSize = new THREE.Vector3();

  const centeredBox = computeVisibleBox(rawModel);
  const carMin = centeredBox.min;
  const carMax = centeredBox.max;
  const carWidth = scaledSize.x;
  const carHeight = scaledSize.y;
  const carLength = scaledSize.z;
  const wheelHeight = carHeight * 0.52;

  // Create dedicated real Three.js lightsGroup (2 front PointLights, 2 rear red PointLights, 2 floor SpotLights + BMW xenon halos)
  const lightsGroup = createCarLightsGroup(carMin, carMax, scaledSize, carConfig);
  wrapper.add(lightsGroup);
  wrapper.userData.lightsGroup = lightsGroup;

  rawModel.traverse((child) => {
    if (!child.isMesh || !child.visible) return;
    const mats = Array.isArray(child.material) ? child.material : [child.material];

    meshBox.setFromObject(child);
    meshBox.getCenter(meshCenter);
    meshBox.getSize(meshSize);

    // Strict spatial Box3 check for the 4 lower corner wheel zones (tires + rims stay untouched)
    const isInWheelCorner =
      meshBox.min.y < carHeight * 0.22 &&
      meshBox.max.y < carHeight * 0.7 &&
      Math.abs(meshCenter.x) > carWidth * 0.32 &&
      meshSize.z < carLength * 0.38 &&
      meshSize.x < carWidth * 0.44;

    // Spatial cabin check for internal cockpit parts
    const isInsideCabinVolume =
      Math.abs(meshCenter.x) < carWidth * 0.34 &&
      meshCenter.y > carHeight * 0.24 &&
      meshCenter.y < carHeight * 0.78 &&
      Math.abs(meshCenter.z) < carLength * 0.27 &&
      meshSize.x < carWidth * 0.72 &&
      meshSize.z < carLength * 0.56;

    // Spatial check for small front/rear center emblem (protects red Honda badge even if unnamed)
    const isCenterBadge =
      Math.abs(meshCenter.x) < carWidth * 0.14 &&
      meshSize.x < carWidth * 0.2 &&
      meshSize.y < carHeight * 0.18 &&
      Math.abs(meshCenter.z) > carLength * 0.41;

    // Main body check: above lower wheel axis OR spans central chassis width/length
    const isMainBodyPart =
      meshCenter.y > wheelHeight * 0.45 ||
      meshSize.x > carWidth * 0.55 ||
      meshSize.z > carLength * 0.42;

    const hsl = { h: 0, s: 0, l: 0 };

    // Only discard truly gigantic full-car outer collision/lighting domes covering ALL 3 axes;
    // never exclude real windows or windshields (including Mitsubishi Lancer Evo X merged cabin glass)
    const isOuterShellBubble =
      meshSize.y > carHeight * 0.96 &&
      meshSize.x > carWidth * 0.98 &&
      meshSize.z > carLength * 0.98;

    mats.forEach((mat, slotIndex) => {
      if (!mat) return;
      const entry = `${child.name || "(sin_mesh)"} :: ${mat.name || "(sin_mat)"}`;

      // Apply limousine mirror-tint to all real window/windshield meshes (skipping outer bubbles)
      if (isGlassWindowMaterial(child.name, mat)) {
        if (isOuterShellBubble) {
          return;
        }
        if (Array.isArray(child.material)) {
          child.material[slotIndex] = limoTintMaterial;
        } else {
          child.material = limoTintMaterial;
        }
        tintedGlassCount++;
        return;
      }

      if (isInWheelCorner || isWheelRelatedName(child.name, mat)) {
        wheelDiscardedDebug.push(entry);
        if (isInWheelCorner && !child.userData.wheelRegistered) {
          child.userData.wheelRegistered = true;
          const qKey = `${meshCenter.z >= 0 ? "f" : "r"}${meshCenter.x >= 0 ? "r" : "l"}`;
          wheelQuadrants[qKey].push({ mesh: child, box: meshBox.clone() });
        }
        return;
      }

      const isBmw = carConfig.id === "bmw";
      const isPaintableCandidate = isBmw
        ? !isInteriorMaterial(child.name, mat) &&
          !isInsideCabinVolume &&
          isPaintableBodyMaterial(child.name, mat, "bmw")
        : !isInteriorMaterial(child.name, mat) &&
          !isInsideCabinVolume &&
          !isGrilleOrRadiatorMaterial(child.name, mat) &&
          !isTrimOrBadgeMaterial(child.name, mat) &&
          !isCenterBadge &&
          isMainBodyPart &&
          isPaintableBodyMaterial(child.name, mat, carConfig.id);

      let isAddedAsPaintable = false;
      if (isPaintableCandidate) {
        let skipCivicDarkOrRed = false;
        if (carConfig.id === "civic" && mat.color) {
          mat.color.getHSL(hsl);
          const isDarkOrCarbon = hsl.l < 0.18;
          const isPureRedAccent =
            (hsl.h < 0.06 || hsl.h > 0.94) && hsl.s > 0.48 && hsl.l > 0.1 && hsl.l < 0.65;
          if (isDarkOrCarbon || isPureRedAccent) skipCivicDarkOrRed = true;
        }
        if (!skipCivicDarkOrRed) {
          cacheOriginalMaterialProps(mat);
          paintableMaterials.push(mat);
          includedDebug.push(entry);
          isAddedAsPaintable = true;
        }
      }

      // Strictly never assign headlight/taillight glow to paintable body panels (prevents body/trunk/hood glowing!)
      if (isAddedAsPaintable) {
        headlightMats.delete(mat);
        taillightMats.delete(mat);
        return;
      }

      // On BMW M3 GTR, never apply spatial fallback emissive onto fused body/detail meshes
      // (its xenon optics are illuminated cleanly by dedicated front PointLights, SpotLights & halo sprites)
      if (isBmw || LIGHT_NEVER_RE.test(entry)) {
        return;
      }

      // Front lateral headlights ONLY (outer front corners, small optical piece, never paintable body)
      const isFrontOpticZone =
        meshCenter.z > carMax.z - carLength * 0.14 &&
        meshCenter.y > carMin.y + carHeight * 0.22 &&
        meshCenter.y < carMin.y + carHeight * 0.62 &&
        Math.abs(meshCenter.x) > carWidth * 0.22 &&
        meshSize.x < carWidth * 0.35 &&
        meshSize.z < carLength * 0.28;

      if (
        mat.emissive &&
        isFrontOpticZone &&
        !isCenterBadge &&
        !mat.userData?.isLimoTint &&
        !headlightMats.has(mat) &&
        !taillightMats.has(mat)
      ) {
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
        headlightMats.add(mat);
      }

      // Rear lateral brake lenses ONLY (strictly exclude centered trunk/badge/plate: |center.x| > width * 0.24)
      const isRearOpticZone =
        meshCenter.z < carMin.z + carLength * 0.14 &&
        meshCenter.y > carMin.y + carHeight * 0.25 &&
        meshCenter.y < carMin.y + carHeight * 0.68 &&
        Math.abs(meshCenter.x) > carWidth * 0.24 &&
        meshSize.x < carWidth * 0.35 &&
        meshSize.z < carLength * 0.28;

      if (
        mat.emissive &&
        isRearOpticZone &&
        !isCenterBadge &&
        !mat.userData?.isLimoTint &&
        !taillightMats.has(mat)
      ) {
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
        taillightMats.add(mat);
      }
    });
  });

  // Final safety pass: ensure no paintable body material ever exists in headlight/taillight sets
  const paintableSet = new Set(paintableMaterials);
  paintableSet.forEach((m) => {
    headlightMats.delete(m);
    taillightMats.delete(m);
  });

  wrapper.userData.carId = carConfig.id;
  wrapper.userData.currentPaint = "factory";
  wrapper.userData.paintableMaterials = paintableMaterials;
  wrapper.userData.headlightMaterials = Array.from(headlightMats);
  wrapper.userData.taillightMaterials = Array.from(taillightMats);
  wrapper.userData.lightsConfig = carConfig.lights || null;

  console.groupCollapsed(
    `[PINTURA] ${carConfig.brand} ${carConfig.name} — ${paintableMaterials.length} carrocería | ${headlightMats.size} faros | ${taillightMats.size} stops | ${tintedGlassCount} vidrios`
  );
  console.log("Carrocería pintable (mesh :: material):", includedDebug);
  console.log("Ruedas descartadas (intactas):", wheelDiscardedDebug);
  console.groupEnd();

  // Rig centered wheel pivots for each of the 4 wheels so they spin cleanly around X in Test Drive
  const wheelPivots = [];
  const wheelPositions = [];
  Object.entries(wheelQuadrants).forEach(([qKey, items]) => {
    if (items.length === 0) return;
    const wBox = new THREE.Box3();
    items.forEach((it) => wBox.union(it.box));
    const wCenter = new THREE.Vector3();
    const wSize = new THREE.Vector3();
    wBox.getCenter(wCenter);
    wBox.getSize(wSize);

    wheelPositions.push({
      x: wCenter.x,
      z: wCenter.z,
      width: wSize.x
    });

    const pivot = new THREE.Group();
    pivot.name = `wheel_pivot_${qKey}`;
    pivot.position.copy(wCenter);
    wrapper.add(pivot);
    pivot.updateMatrixWorld(true);

    items.forEach((it) => pivot.attach(it.mesh));
    wheelPivots.push(pivot);
  });
  wrapper.userData.wheelPivots = wheelPivots;
  wrapper.userData.wheelPositions = wheelPositions;

  // Detect & rig separate hood mesh(es) on windshield hinge (no synthetic boxes added)
  setupHoodPivotIfPresent(wrapper, rawModel, carConfig, scaledSize.x, scaledSize.y, scaledSize.z);

  wrapper.rotation.set(0, SHOWROOM_YAW + (carConfig.yawOffset ?? 0), 0);
  wrapper.userData.targetYaw = wrapper.rotation.y;
  wrapper.userData.footprint = {
    width: Math.max(scaledSize.x, 1.8),
    height: Math.max(scaledSize.y, 1.15),
    depth: Math.max(scaledSize.z, 3.6)
  };

  return wrapper;
}

function loadCarModel(index, token) {
  if (loadedModels[index]) {
    return Promise.resolve(loadedModels[index]);
  }
  if (inFlightLoads.has(index)) {
    return inFlightLoads.get(index);
  }

  const carConfig = CARS[index];
  const promise = new Promise((resolve, reject) => {
    const onProgress = () => {};

    const onLoaded = (raw) => {
      const normalized = normalizeAndCenterModel(raw, carConfig);
      normalized.visible = false;
      carStage.add(normalized);
      loadedModels[index] = normalized;
      cachedModels[carConfig.id] = normalized;
      inFlightLoads.delete(index);
      resolve(normalized);
    };

    const onError = (err) => {
      inFlightLoads.delete(index);
      reject(err);
    };

    if (carConfig.format === "fbx") {
      const fbxLoader = new FBXLoader();
      if (carConfig.resourcePath) {
        fbxLoader.setResourcePath(carConfig.resourcePath);
      }
      fbxLoader.load(encodeURI(carConfig.modelPath), onLoaded, onProgress, onError);
    } else {
      gltfLoader.load(
        encodeURI(carConfig.modelPath),
        (gltf) => onLoaded(gltf.scene),
        onProgress,
        onError
      );
    }
  });

  inFlightLoads.set(index, promise);
  return promise;
}

// =========================================================
// Read-Only Factory Specs + Dyno Visualization State
// =========================================================
const tuningStateByCar = {};

function getCarTuning(carId) {
  if (!tuningStateByCar[carId]) {
    tuningStateByCar[carId] = {
      turbo: 0,
      clutch: 0,
      brakes: 0,
      exhaust: 35,
      suspension: 25
    };
  }
  return tuningStateByCar[carId];
}

function parseNumeric(str) {
  return parseFloat(String(str).replace(/,/g, "").replace(/[^\d.]/g, "")) || 0;
}

function computeTunedMetrics(car) {
  const t = getCarTuning(car.id);

  // Factory specs in FICHA TÉCNICA // SPEC remain 100% locked to real factory data
  const hp = parseNumeric(car.specs.power);
  const torque = parseNumeric(car.specs.torque);
  const zeroToHundred = parseNumeric(car.specs.zeroToHundred);

  // Dyno sliders & dials affect visual dyno/boost & subtle HUD bar response without altering factory specs
  const suspHandlingBonus = Math.round((t.suspension - 25) * 0.08);
  const speed = Math.max(10, Math.min(100, Math.round(car.stats.speed + t.turbo * 1.1 - t.clutch * 0.5)));
  const accel = Math.max(10, Math.min(100, Math.round(car.stats.accel + t.turbo * 0.8 + t.clutch * 1.1)));
  const handling = Math.max(10, Math.min(100, Math.round(car.stats.handling + t.brakes * 1.2 + suspHandlingBonus)));
  const peakPsi = Math.max(8, Math.min(30, 18 + t.turbo * 1.6));

  return { hp, torque, zeroToHundred, speed, accel, handling, peakPsi };
}

function renderDialVisual(arcEl, ptrEl, valEl, dialEl, pct) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  const ratio = clamped / 100;
  const deg = -135 + ratio * 270;
  const arcLen = 113;
  if (arcEl) arcEl.style.strokeDashoffset = (arcLen * (1 - ratio)).toFixed(1);
  if (ptrEl) ptrEl.setAttribute("transform", `rotate(${deg.toFixed(1)} 32 32)`);
  if (valEl) valEl.textContent = `${clamped}%`;
  if (dialEl) dialEl.setAttribute("aria-valuenow", String(clamped));
}

function applySuspensionHeight(carGroup, suspensionPct) {
  if (!carGroup) return;
  const drop = (Math.max(0, Math.min(100, suspensionPct)) / 100) * 0.12;
  carGroup.position.y = -drop;
}

function updateDynogradCurve(metrics) {
  if (!dynogradCurveEl || !dynogradAreaEl) return;
  const avg = (metrics.speed + metrics.accel + metrics.handling) / 300;
  const yMid = Math.round(32 - avg * 14);
  const yPeak = Math.round(24 - avg * 17);
  const d = `M6 44 Q32 ${yMid + 8} 54 ${yMid} T84 ${yPeak}`;
  dynogradCurveEl.setAttribute("d", d);
  dynogradAreaEl.setAttribute("d", `${d} L84 46 L6 46 Z`);
}

function syncTuningControlsUI(car) {
  const t = getCarTuning(car.id);
  if (sliderTurboEl) sliderTurboEl.value = String(t.turbo);
  if (sliderClutchEl) sliderClutchEl.value = String(t.clutch);
  if (sliderBrakesEl) sliderBrakesEl.value = String(t.brakes);
  if (valTurboEl) valTurboEl.textContent = t.turbo > 0 ? `+${t.turbo}` : String(t.turbo);
  if (valClutchEl) valClutchEl.textContent = t.clutch > 0 ? `+${t.clutch}` : String(t.clutch);
  if (valBrakesEl) valBrakesEl.textContent = t.brakes > 0 ? `+${t.brakes}` : String(t.brakes);

  renderDialVisual(arcExhaustEl, ptrExhaustEl, valExhaustEl, dialExhaustEl, t.exhaust);
  renderDialVisual(arcSuspensionEl, ptrSuspensionEl, valSuspensionEl, dialSuspensionEl, t.suspension);
}

// Animated SVG Gauges (RPM 0-9000, PSI 0-30)
const GAUGE_ARC_LEN = 138;
let dynoRevFrame = null;

function renderDynoGauges(rpm, psi) {
  const clampedRpm = Math.max(0, Math.min(9000, rpm));
  const clampedPsi = Math.max(0, Math.min(30, psi));

  const rpmRatio = clampedRpm / 9000;
  const psiRatio = clampedPsi / 30;

  const rpmDeg = -90 + rpmRatio * 180;
  const psiDeg = -90 + psiRatio * 180;

  if (rpmNeedleEl) rpmNeedleEl.setAttribute("transform", `rotate(${rpmDeg.toFixed(1)} 60 66)`);
  if (psiNeedleEl) psiNeedleEl.setAttribute("transform", `rotate(${psiDeg.toFixed(1)} 60 66)`);
  if (rpmArcEl) rpmArcEl.style.strokeDashoffset = (GAUGE_ARC_LEN * (1 - rpmRatio)).toFixed(1);
  if (psiArcEl) psiArcEl.style.strokeDashoffset = (GAUGE_ARC_LEN * (1 - psiRatio)).toFixed(1);
  if (rpmValEl) rpmValEl.textContent = Math.round(clampedRpm).toLocaleString("en-US");
  if (psiValEl) psiValEl.textContent = clampedPsi.toFixed(1);
}

function runDynoAccelTest() {
  if (dynoRevFrame) cancelAnimationFrame(dynoRevFrame);
  playNavSound();

  const car = CARS[currentIndex];
  const metrics = computeTunedMetrics(car);
  const idleRpm = 900;
  const peakRpm = 8400;
  const peakPsi = metrics.peakPsi;

  if (dynoTestBtn) dynoTestBtn.classList.add("revving");

  const startTime = performance.now();
  const climbDuration = 1150;
  const holdDuration = 380;
  const dropDuration = 680;
  const totalDuration = climbDuration + holdDuration + dropDuration;

  function step(now) {
    const elapsed = now - startTime;
    let rpm = idleRpm;
    let psi = 0;

    if (elapsed < climbDuration) {
      const p = elapsed / climbDuration;
      // Crisp exponential climb up to 8,400 RPM
      const ease = 1 - Math.pow(1 - p, 2.4);
      rpm = idleRpm + (peakRpm - idleRpm) * ease;
      psi = peakPsi * Math.pow(p, 1.35);
    } else if (elapsed < climbDuration + holdDuration) {
      // Subtle rev-limiter bounce near 8,400 RPM
      const holdP = (elapsed - climbDuration) / holdDuration;
      rpm = peakRpm - Math.abs(Math.sin(holdP * Math.PI * 5)) * 180;
      psi = peakPsi * (0.94 + Math.sin(holdP * Math.PI * 4) * 0.06);
    } else if (elapsed < totalDuration) {
      const dropP = (elapsed - climbDuration - holdDuration) / dropDuration;
      const easeOut = 1 - Math.pow(1 - dropP, 2.2);
      rpm = peakRpm - (peakRpm - idleRpm) * easeOut;
      psi = peakPsi * (1 - Math.min(1, dropP * 1.45));
    } else {
      renderDynoGauges(idleRpm, 0);
      if (dynoTestBtn) dynoTestBtn.classList.remove("revving");
      dynoRevFrame = null;
      return;
    }

    renderDynoGauges(rpm, psi);
    dynoRevFrame = requestAnimationFrame(step);
  }

  dynoRevFrame = requestAnimationFrame(step);
}

// Smooth Animated Spec Counters (HP, Torque, 0-100 km/h)
let displayedStats = { hp: 295, torque: 407, zeroToHundred: 4.8 };
let specAnimFrame = null;

function animateSpecNumbers(metrics) {
  if (specAnimFrame) cancelAnimationFrame(specAnimFrame);

  const startHp = displayedStats.hp;
  const startTorque = displayedStats.torque;
  const startZero = displayedStats.zeroToHundred;

  const endHp = metrics.hp;
  const endTorque = metrics.torque;
  const endZero = metrics.zeroToHundred;

  const startTime = performance.now();
  const duration = 340;

  function step(now) {
    const rawT = Math.min(1, (now - startTime) / duration);
    const t = 1 - Math.pow(1 - rawT, 3); // ease-out cubic

    const curHp = Math.round(startHp + (endHp - startHp) * t);
    const curTorque = Math.round(startTorque + (endTorque - startTorque) * t);
    const curZero = startZero + (endZero - startZero) * t;

    displayedStats = { hp: curHp, torque: curTorque, zeroToHundred: curZero };

    if (specPowerEl) specPowerEl.textContent = `${curHp.toLocaleString("en-US")} HP`;
    if (specTorqueEl) specTorqueEl.textContent = `${curTorque.toLocaleString("en-US")} Nm`;
    if (specZeroHundredEl) specZeroHundredEl.textContent = `${curZero.toFixed(1)} s`;

    if (rawT < 1) {
      specAnimFrame = requestAnimationFrame(step);
    } else {
      specAnimFrame = null;
    }
  }

  specAnimFrame = requestAnimationFrame(step);
}

function applyTunedStatsToHUD(index, pulse = false) {
  const car = CARS[index];
  const metrics = computeTunedMetrics(car);

  if (pulse) {
    hudPanel.classList.add("switching");
    if (specPanel) specPanel.classList.add("switching");
    setTimeout(() => {
      hudPanel.classList.remove("switching");
      if (specPanel) specPanel.classList.remove("switching");
    }, 180);
  }

  animateSpecNumbers(metrics);
  barSpeed.style.width = `${metrics.speed}%`;
  barAccel.style.width = `${metrics.accel}%`;
  barHandling.style.width = `${metrics.handling}%`;

  if (pctSpeedEl) pctSpeedEl.textContent = `${metrics.speed}%`;
  if (pctAccelEl) pctAccelEl.textContent = `${metrics.accel}%`;
  if (pctHandlingEl) pctHandlingEl.textContent = `${metrics.handling}%`;

  updateDynogradCurve(metrics);
}

function updateHUD(index) {
  const car = CARS[index];

  if (hudPanel) {
    hudPanel.classList.add("switching");
    setTimeout(() => hudPanel.classList.remove("switching"), 180);
  }

  // 1. Top-left brand frame & counter
  if (brandLogoImgEl) {
    brandLogoImgEl.src = car.logo;
    brandLogoImgEl.alt = car.brand;
  }
  if (brandLogoNameEl) {
    brandLogoNameEl.textContent = car.brand.toUpperCase();
    brandLogoNameEl.style.display = car.hideLabel ? "none" : "block";
  }
  if (brandFrameEl) {
    brandFrameEl.classList.toggle("logo-only", Boolean(car.hideLabel));
  }
  if (carIndexEl) {
    carIndexEl.textContent = `${String(index + 1).padStart(2, "0")} / ${String(CARS.length).padStart(2, "0")}`;
  }

  // 2. Top-center car model title & fixed factory specs line
  if (carNameEl) {
    carNameEl.textContent = car.name;
  }
  if (carSpecsLineEl && car.specs) {
    carSpecsLineEl.textContent = `${car.specs.engine} • ${car.specs.power} • ${car.specs.torque} • ${car.specs.drive} • ${car.specs.zeroToHundred}`;
  }

  // 3. Top-right performance bars & Heat Level multiplier
  if (barSpeed) barSpeed.style.width = `${car.stats.speed}%`;
  if (barAccel) barAccel.style.width = `${car.stats.accel}%`;
  if (barHandling) barHandling.style.width = `${car.stats.handling}%`;

  const mw = car.mostWanted || { heat: 5, bounty: "2,693,050", fines: "2,625", infractions: 2, strikes: 1 };
  if (heatMultEl) heatMultEl.textContent = `x${mw.heat}`;

  // 4. Bottom-left Bounty, Fines Due & Infractions
  if (bountyValEl) bountyValEl.textContent = mw.bounty;
  if (finesValEl) finesValEl.textContent = mw.fines;
  if (infractionsValEl) infractionsValEl.textContent = `x ${mw.infractions}`;

  // 5. Bottom-right Impound Strikes (stencil strike-x SVG)
  if (impoundStrikesEl) {
    const strikes = impoundStrikesEl.querySelectorAll(".strike-x");
    strikes.forEach((el, idx) => {
      el.classList.toggle("active", idx < mw.strikes);
    });
  }
}

function showCachedCarInstant(index) {
  const targetModel = loadedModels[index];
  if (!targetModel) return false;

  // Close any active hotspot inspection & close previous car's hood cleanly
  exitInspectionMode(false);

  // Toggle visibility only (0ms instant switch for cached cars)
  for (let i = 0; i < loadedModels.length; i++) {
    const m = loadedModels[i];
    if (m) {
      m.visible = i === index;
      m.userData.hoodAnim = null;
      m.userData.isHoodOpen = false;
      if (m.userData.hoodPivot) {
        m.userData.hoodPivot.rotation.x = 0;
      }
      if (m.userData.hoodFadeMats && m.userData.hoodFadeMats.length > 0) {
        m.userData.hoodFadeMats.forEach((mat) => {
          mat.opacity = mat.userData.origOpacity ?? 1;
          mat.transparent = Boolean(mat.userData.origTransparent);
          mat.needsUpdate = true;
        });
      }
    }
  }

  currentCarGroup = targetModel;
  currentCarGroup.rotation.y = targetModel.userData.targetYaw ?? SHOWROOM_YAW;

  // Sync paint UI, suspension ride height & headlights without redundant material updates
  applyCarPaint(currentCarGroup, "factory");
  applyHeadlightsState(isTestDriveMode ? true : headlightsOn, currentCarGroup);
  applySuspensionHeight(currentCarGroup, getCarTuning(CARS[index].id).suspension);

  if (isTestDriveMode) {
    // Fit flush dyno rollers to this car's exact 4 tires, reset telemetry & start real engine .mp3
    fitDynoRollersToCar(currentCarGroup);
    resetTestDriveTelemetry();
    startEngineAudio(CARS[index].id);
  } else if (!isEntryDollyActive) {
    // Reset camera & OrbitControls to the 3/4 showroom angle on car switch (keep smooth entry dolly-in intact)
    resetCameraView();
  }

  // Match contact shadow tightly under all 4 wheels & rotation
  const { width, depth } = targetModel.userData.footprint;
  contactShadow.visible = !isTestDriveMode;
  contactShadow.position.y = 0.002;
  contactShadow.scale.set(width * 1.28, depth * 1.18, 1);
  contactShadow.rotation.z = -currentCarGroup.rotation.y;

  return true;
}

async function selectCar(index, playSound = true) {
  const normalizedIndex = ((index % CARS.length) + CARS.length) % CARS.length;
  currentIndex = normalizedIndex;
  const car = CARS[normalizedIndex];
  const token = ++activeLoadToken;

  if (playSound) {
    isEntryDollyActive = false;
    playMenuClick();
  }
  updateHUD(normalizedIndex);

  // 1. Instant 0ms switch when model is already in cachedModels (NO #loading-screen!)
  if (cachedModels[car.id] && showCachedCarInstant(normalizedIndex)) {
    hideLoadingScreen();
    return;
  }

  // 2. Model NOT in cache yet -> show police siren #loading-screen while downloading
  showLoadingScreen();

  if (currentCarGroup) {
    currentCarGroup.visible = false;
  }
  contactShadow.visible = false;

  try {
    await loadCarModel(normalizedIndex, token);
    // If the user switched to another car while this one was downloading, ignore display!
    if (token !== activeLoadToken) return;
    showCachedCarInstant(normalizedIndex);

    // Pre-compile shaders & materials while #loading-screen is still covering the canvas
    // to eliminate any first-frame stutter when revealing the newly loaded 3D vehicle
    if (renderer) {
      renderer.compile(scene, camera);
    }

    requestAnimationFrame(() => {
      if (token === activeLoadToken) {
        hideLoadingScreen();
      }
    });
  } catch (err) {
    if (token !== activeLoadToken) return;
    console.error(`Error cargando ${car.name}:`, err);
    hideLoadingScreen();
  }
}

// Brand Selector Arrows (« / »), Scroll on Selector, and Arrow Keys
function initBrandDock() {
  if (prevCarBtn) {
    prevCarBtn.addEventListener("click", () => selectCar(currentIndex - 1));
  }
  if (nextCarBtn) {
    nextCarBtn.addEventListener("click", () => selectCar(currentIndex + 1));
  }

  // Scroll on top-left brand selector switches vehicles
  let lastWheelTime = 0;
  if (brandSelectorEl) {
    brandSelectorEl.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        const now = performance.now();
        if (now - lastWheelTime < 220) return;
        lastWheelTime = now;
        const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        if (delta > 0) selectCar(currentIndex + 1);
        else if (delta < 0) selectCar(currentIndex - 1);
      },
      { passive: false }
    );
  }

  // Keyboard shortcuts (Esc/Space/Enter skip intro video; Enter opens garage; Esc closes Blacklist modal; ← → switch car, 1/2/3/Esc)
  window.addEventListener("keydown", (e) => {
    if (isIntroVideoActive) {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        e.preventDefault();
        finishIntroVideo();
      }
      return;
    }
    if (isBlacklistModalOpen) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeBlacklistModal();
      }
      return;
    }
    if (isGarageDoorClosed) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openGarageDoor();
      }
      return;
    }
    if (isTestDriveMode) {
      if (e.key === "w" || e.key === "W" || e.key === "ArrowUp") tdInput.gas = true;
      if (e.key === "s" || e.key === "S" || e.key === "ArrowDown") tdInput.brake = true;
      if (e.key === "Shift" || e.key === "n" || e.key === "N") tdInput.nos = true;
      if (e.key === "Escape" || e.key === "2") {
        exitTestDrive();
        return;
      }
    }
    if (e.key === "ArrowRight") selectCar(currentIndex + 1);
    if (e.key === "ArrowLeft") selectCar(currentIndex - 1);
    if (e.key === "Escape") {
      if (btnBack) btnBack.click();
    }
    if (e.key === "1" && !isTestDriveMode) {
      if (btnCamCycle) btnCamCycle.click();
    }
    if (e.key === "2" && !isTestDriveMode) {
      enterTestDrive();
    }
    if (e.key === "3" && !isTestDriveMode) {
      if (btnShowcase) btnShowcase.click();
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.key === "w" || e.key === "W" || e.key === "ArrowUp") tdInput.gas = false;
    if (e.key === "s" || e.key === "S" || e.key === "ArrowDown") tdInput.brake = false;
    if (e.key === "Shift" || e.key === "n" || e.key === "N") tdInput.nos = false;
  });
}

// Interactive Showroom Controls (Paint Strip, Direct Headlights, Camera Cycle, Showcase, Audio)
const CAM_ORDER = ["profile", "front", "rear"];
const CAM_LABELS = { profile: "Perfil", front: "Frontal", rear: "Trasera" };
let activeCamIndex = 0;
let showcaseHotspotsVisible = true;

function setPaintStripOpen(open) {
  if (!paintStripEl) return;
  paintStripEl.hidden = !open;
  if (paintToggleBtn) {
    paintToggleBtn.classList.toggle("active", open);
    paintToggleBtn.setAttribute("aria-expanded", String(open));
  }
}

function initInteractiveControls() {
  if (audioToggleBtn) {
    audioToggleBtn.addEventListener("click", () => {
      if (bgMusic.paused || !audioEnabled) {
        audioEnabled = true;
        bgMusicUserPaused = false;
        ensureAudioContextDecoded();
        startBackgroundMusic();
        playNavSound();
      } else {
        audioEnabled = false;
        bgMusicUserPaused = true;
        bgMusic.pause();
        syncAudioUI(false);
      }
    });

    // Right-click or double-click on AUDIO button cycles playlist track
    audioToggleBtn.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      switchBackgroundTrack();
    });

    audioToggleBtn.addEventListener("dblclick", (e) => {
      e.preventDefault();
      switchBackgroundTrack();
    });
  }

  if (nextTrackBtn) {
    nextTrackBtn.addEventListener("click", () => {
      switchBackgroundTrack();
    });
  }

  if (paintSwatchesEl) {
    paintSwatchesEl.querySelectorAll(".swatch").forEach((btn) => {
      btn.addEventListener("click", () => {
        playPaintSound();
        applyCarPaint(currentCarGroup, btn.dataset.paint);
      });
    });
  }

  // Direct LED Headlights & Brake Lights Toggle (no panel)
  if (lightsToggleBtn) {
    lightsToggleBtn.addEventListener("click", () => {
      const next = !headlightsOn;
      playNavSound();
      applyHeadlightsState(next, currentCarGroup);
    });
  }

  // Dedicated Paint Swatches Strip Toggle
  if (paintToggleBtn) {
    paintToggleBtn.addEventListener("click", () => {
      playNavSound();
      const nextOpen = paintStripEl ? paintStripEl.hidden : false;
      setPaintStripOpen(nextOpen);
    });
  }

  // [3] SHOWCASE toggles hotspots visibility ON/OFF
  if (btnShowcase) {
    btnShowcase.addEventListener("click", () => {
      showcaseHotspotsVisible = !showcaseHotspotsVisible;
      btnShowcase.classList.toggle("active", showcaseHotspotsVisible);
      btnShowcase.setAttribute("aria-pressed", String(showcaseHotspotsVisible));
      if (hotspotsLayerEl) {
        hotspotsLayerEl.classList.toggle("hidden-by-showcase", !showcaseHotspotsVisible);
      }
      if (!showcaseHotspotsVisible) {
        exitInspectionMode(true);
      }
      playNavSound();
    });
  }

  // [Esc] Back: exits Test Drive, closes paint strip/hotspot zoom, or lowers the garage door from main view
  if (btnBack) {
    btnBack.addEventListener("click", () => {
      if (isGarageDoorClosed) return;
      playNavSound();
      if (isTestDriveMode) {
        exitTestDrive();
        return;
      }
      const hadPaintOpen = Boolean(paintStripEl && !paintStripEl.hidden);
      const hadInspection = activeInspectionId !== null;
      if (hadPaintOpen || hadInspection) {
        setPaintStripOpen(false);
        exitInspectionMode(true);
        return;
      }
      // From main garage view, close the garage door cover screen again
      closeGarageDoor();
    });
  }

  // [1] Perfil / Frontal / Trasera: cycles camera presets
  if (btnCamCycle) {
    btnCamCycle.addEventListener("click", () => {
      if (isTestDriveMode) return;
      playNavSound();
      activeCamIndex = (activeCamIndex + 1) % CAM_ORDER.length;
      const nextView = CAM_ORDER[activeCamIndex];
      if (camCycleLabelEl) camCycleLabelEl.textContent = CAM_LABELS[nextView] || "Perfil";
      animateCameraTo(nextView);
    });
  }

  // [2] Test Drive toggle
  if (btnTestDrive) {
    btnTestDrive.addEventListener("click", () => {
      playNavSound();
      if (isTestDriveMode) {
        exitTestDrive();
      } else {
        enterTestDrive();
      }
    });
  }

  // Touch / Mouse hold pedals for Test Drive (GAS, BRAKE, NOS)
  function bindPedal(btn, inputKey) {
    if (!btn) return;
    const press = (e) => {
      e.preventDefault();
      tdInput[inputKey] = true;
      btn.classList.add("pressed");
    };
    const release = () => {
      tdInput[inputKey] = false;
      btn.classList.remove("pressed");
    };
    btn.addEventListener("mousedown", press);
    btn.addEventListener("touchstart", press, { passive: false });
    window.addEventListener("mouseup", release);
    window.addEventListener("touchend", release);
    window.addEventListener("touchcancel", release);
  }
  bindPedal(tdBtnGas, "gas");
  bindPedal(tdBtnBrake, "brake");
  bindPedal(tdBtnNos, "nos");
}

// =========================================================
// TEST DRIVE MODE: 6-Gear Physics, Chase Cam & Tachometer
// =========================================================
const CAR_TOP_SPEED_KMH = {
  bmw: 295,
  evo: 278,
  camaro: 349,
  porsche: 318,
  civic: 268,
  hellcat: 328
};
const GEAR_RATIOS = [0, 0.22, 0.38, 0.54, 0.70, 0.85, 1.0];

let savedHeadlightsBeforeTD = false;
let wasMusicPlayingBeforeTD = false;
const tdInput = { gas: false, brake: false, nos: false };
const tdState = {
  speedKmh: 0,
  peakSpeedKmh: 0,
  rpm: DYNO_IDLE_RPM,
  gear: 1,
  nosCharge: 100,
  shiftSnapTimer: 0
};

function resetTestDriveTelemetry() {
  tdState.speedKmh = 0;
  tdState.peakSpeedKmh = 0;
  tdState.rpm = DYNO_IDLE_RPM;
  tdState.gear = 1;
  tdState.nosCharge = 100;
  tdState.shiftSnapTimer = 0;
  tdInput.gas = false;
  tdInput.brake = false;
  tdInput.nos = false;
  renderTestDriveTachometer();
}

function renderTestDriveTachometer() {
  const car = CARS[currentIndex];
  const maxRpm = CAR_MAX_RPM[car.id] || 8000;
  const rpmClamped = Math.max(0, Math.min(9000, tdState.rpm));
  const rpmRatio = Math.max(0, Math.min(1, (tdState.rpm - 900) / Math.max(1000, maxRpm - 900)));

  // Needle sweeps 240° from -135° (0 RPM) to +105° (9,000 RPM)
  const deg = -135 + (rpmClamped / 9000) * 240;
  if (tdRpmNeedleEl) {
    tdRpmNeedleEl.setAttribute("transform", `rotate(${deg.toFixed(1)} 110 110)`);
  }
  if (tdGearEl) tdGearEl.textContent = String(tdState.gear);
  if (tdSpeedEl) tdSpeedEl.textContent = String(Math.round(tdState.speedKmh));
  if (tdNosArcEl) {
    const arcLen = 122;
    tdNosArcEl.style.strokeDashoffset = (arcLen * (1 - tdState.nosCharge / 100)).toFixed(1);
  }
  const nosFiring = tdInput.nos && tdState.nosCharge > 2 && tdInput.gas;
  if (tdNosTagEl) {
    tdNosTagEl.classList.toggle("firing", nosFiring);
  }

  // Real-time Dyno Telemetry (Live HP, Live Torque, Peak Speed on Rollers)
  const maxHp = parseNumeric(car.specs.power);
  const maxTq = parseNumeric(car.specs.torque);
  const loadFactor = tdInput.gas ? (nosFiring ? 1.12 : 1.0) : 0.22;
  const liveHp = Math.round(maxHp * (0.1 + 0.9 * Math.pow(rpmRatio, 1.15)) * loadFactor);
  // Torque curve peaks slightly earlier in the mid-range (~65% RPM)
  const tqCurve = Math.sin(Math.min(1, rpmRatio * 1.25) * Math.PI * 0.65);
  const liveTq = Math.round(maxTq * (0.18 + 0.82 * Math.max(0, tqCurve)) * loadFactor);

  if (tdState.speedKmh > tdState.peakSpeedKmh) {
    tdState.peakSpeedKmh = tdState.speedKmh;
  }
  if (tdLiveHpEl) tdLiveHpEl.textContent = `${liveHp.toLocaleString("en-US")} HP`;
  if (tdLiveTqEl) tdLiveTqEl.textContent = `${liveTq.toLocaleString("en-US")} Nm`;
  if (tdLiveTopEl) tdLiveTopEl.textContent = `${Math.round(tdState.peakSpeedKmh)} KM/H`;
}

function enterTestDrive() {
  if (isTestDriveMode || !isThreeInitialized) return;
  isTestDriveMode = true;

  exitInspectionMode(false);
  setPaintStripOpen(false);
  activeCameraAnim = null;

  document.body.classList.add("test-drive-mode");
  if (btnTestDrive) {
    btnTestDrive.classList.add("active");
    btnTestDrive.setAttribute("aria-pressed", "true");
  }
  if (tdControlsEl) tdControlsEl.hidden = false;
  if (mwTachometerEl) mwTachometerEl.hidden = false;
  if (dynoTelemetryEl) dynoTelemetryEl.hidden = false;

  // Keep real 2D garage background & luminous floor circle intact; show flush compact Dyno Rollers under tires
  scene.background = null;
  scene.fog = null;
  dynoRigGroup.visible = true;
  orbitRing.visible = true;
  orbitOuterRing.visible = true;
  contactShadow.visible = false;

  if (controls) {
    controls.enabled = false;
    controls.autoRotate = false;
  }
  camera.fov = 34;
  applyGarageCameraFraming();
  resetCameraView();

  // Keep car in its exact garage 3/4 stance on the flush rollers & turn on headlights
  savedHeadlightsBeforeTD = headlightsOn;
  if (currentCarGroup) {
    currentCarGroup.rotation.set(0, currentCarGroup.userData.targetYaw ?? SHOWROOM_YAW, 0);
    fitDynoRollersToCar(currentCarGroup);
    applyHeadlightsState(true, currentCarGroup);
  }

  // Pause garage music completely so the real recorded engine .mp3 is the sole protagonist
  wasMusicPlayingBeforeTD = !bgMusic.paused;
  if (!bgMusic.paused) {
    bgMusic.pause();
  }
  bgMusic.volume = 0;
  syncAudioUI(false);

  resetTestDriveTelemetry();
  startEngineAudio(CARS[currentIndex].id);
}

function exitTestDrive() {
  if (!isTestDriveMode) return;
  isTestDriveMode = false;

  stopEngineAudio();
  tdInput.gas = false;
  tdInput.brake = false;
  tdInput.nos = false;

  document.body.classList.remove("test-drive-mode");
  if (btnTestDrive) {
    btnTestDrive.classList.remove("active");
    btnTestDrive.setAttribute("aria-pressed", "false");
  }
  if (tdControlsEl) tdControlsEl.hidden = true;
  if (mwTachometerEl) mwTachometerEl.hidden = true;
  if (dynoTelemetryEl) dynoTelemetryEl.hidden = true;

  // Hide dyno rollers & restore garage stage
  dynoRigGroup.visible = false;
  orbitRing.visible = true;
  orbitOuterRing.visible = true;
  contactShadow.visible = true;

  if (controls) controls.enabled = true;
  camera.fov = 34;
  applyGarageCameraFraming();

  // Restore car showroom rotation & headlights state
  if (currentCarGroup) {
    currentCarGroup.position.x = 0;
    currentCarGroup.rotation.set(0, currentCarGroup.userData.targetYaw ?? SHOWROOM_YAW, 0);
    applyHeadlightsState(savedHeadlightsBeforeTD, currentCarGroup);
  }

  // Resume garage music ONLY if it was playing before Dyno Test
  bgMusic.volume = 0.35;
  if (wasMusicPlayingBeforeTD && !bgMusicUserPaused) {
    bgMusic
      .play()
      .then(() => syncAudioUI(true))
      .catch(() => syncAudioUI(false));
  } else {
    syncAudioUI(false);
  }

  resetCameraView();
}

function updateTestDriveFrame(dt, elapsed) {
  const car = CARS[currentIndex];
  const maxRpm = CAR_MAX_RPM[car.id] || 8000;
  const baseTopSpeed = CAR_TOP_SPEED_KMH[car.id] || 300;
  const zeroToHundred = parseNumeric(car.specs.zeroToHundred) || 4.0;
  const baseAccelRate = 100 / Math.max(1.8, zeroToHundred);

  // Sync visual pedal highlight with keyboard
  if (tdBtnGas) tdBtnGas.classList.toggle("pressed", tdInput.gas);
  if (tdBtnBrake) tdBtnBrake.classList.toggle("pressed", tdInput.brake);
  if (tdBtnNos) tdBtnNos.classList.toggle("pressed", tdInput.nos);

  const nosFiring = tdInput.nos && tdInput.gas && tdState.nosCharge > 1;
  const effectiveTopSpeed = baseTopSpeed * (nosFiring ? 1.14 : 1.0);

  if (nosFiring) {
    tdState.nosCharge = Math.max(0, tdState.nosCharge - dt * 26);
  } else {
    tdState.nosCharge = Math.min(100, tdState.nosCharge + dt * 7.5);
  }

  if (tdState.shiftSnapTimer > 0) {
    tdState.shiftSnapTimer = Math.max(0, tdState.shiftSnapTimer - dt);
  }

  const rpmRange = Math.max(1000, maxRpm - DYNO_IDLE_RPM);
  const shiftUpRpm = DYNO_IDLE_RPM + rpmRange * 0.96; // ~8,675 RPM on 9,000 RPM car
  const postShiftRpm = DYNO_IDLE_RPM + rpmRange * 0.54; // ~5,275 RPM drop on upshift

  // Stateful 6-gear Dyno RPM & roller speed simulation
  if (tdInput.gas && !tdInput.brake) {
    const speedRatio = tdState.speedKmh / effectiveTopSpeed;
    const pullFactor = Math.max(0.16, 1 - speedRatio * 0.80);
    const nosMult = nosFiring ? 1.45 : 1.0;

    // Climb RPM within current gear (snappier in low gears, longer pull in high gears)
    const gearWeight = Math.max(0.24, 0.72 - (tdState.gear - 1) * 0.095);
    const rpmClimbPerSec = rpmRange * gearWeight * (nosFiring ? 1.38 : 1.0);
    tdState.rpm += rpmClimbPerSec * dt;

    // Crisp upshift (1 -> 2 -> 3 -> 4 -> 5 -> 6): RPM drops sharply like a real gearbox
    if (tdState.rpm >= shiftUpRpm && tdState.gear < 6) {
      tdState.gear += 1;
      tdState.rpm = postShiftRpm;
      tdState.shiftSnapTimer = 0.14;
    } else if (tdState.gear === 6 && tdState.rpm >= maxRpm * 0.98) {
      // Subtle rev-limiter bounce at top of 6th gear
      tdState.rpm = maxRpm * 0.97 + Math.sin(elapsed * 42) * 95;
    }

    tdState.speedKmh = Math.min(
      effectiveTopSpeed,
      tdState.speedKmh + baseAccelRate * pullFactor * nosMult * dt
    );
  } else {
    // Decelerate smoothly when releasing W (coasting) or pressing S (braking)
    const decelKmh = tdInput.brake ? 135 : 22 + tdState.speedKmh * 0.14;
    tdState.speedKmh = Math.max(0, tdState.speedKmh - decelKmh * dt);

    // Gradually step gears down (6 -> 5 -> 4 -> 3 -> 2 -> 1) as speed drops
    const normSpeed = tdState.speedKmh / baseTopSpeed;
    while (tdState.gear > 1 && normSpeed < GEAR_RATIOS[tdState.gear - 1] * 0.88) {
      tdState.gear -= 1;
    }

    // Smoothly drop RPM progressively down to idle purr
    const rpmDropRate = tdInput.brake ? rpmRange * 1.15 : rpmRange * 0.38;
    const idleTarget = DYNO_IDLE_RPM + Math.sin(elapsed * 8.5) * 28;
    const speedFloorRpm = tdState.speedKmh > 1.5
      ? DYNO_IDLE_RPM + Math.min(0.82, normSpeed * 0.85) * rpmRange
      : idleTarget;
    const nextRpm = Math.max(speedFloorRpm, tdState.rpm - rpmDropRate * dt);
    tdState.rpm = THREE.MathUtils.lerp(tdState.rpm, nextRpm, Math.min(1, dt * 10));
    if (tdState.speedKmh < 1.5 && tdState.rpm < DYNO_IDLE_RPM + 120) {
      tdState.gear = 1;
      tdState.rpm = THREE.MathUtils.lerp(tdState.rpm, idleTarget, Math.min(1, dt * 8));
    }
  }

  tdState.rpm = Math.max(DYNO_IDLE_RPM * 0.95, Math.min(maxRpm, tdState.rpm));

  // Modulate real recorded .mp3 engine audio directly from active gear RPM & pedal state
  updateEngineAudio(
    tdState.rpm,
    maxRpm,
    tdState.speedKmh,
    tdInput.gas && !tdInput.brake,
    nosFiring,
    tdState.shiftSnapTimer > 0,
    dt
  );

  // Spin all 4 wheels AND the 8 compact flush metallic dyno rollers (radius = 0.055) in sync
  const metersPerSec = tdState.speedKmh / 3.6;
  const travelDist = metersPerSec * dt;
  const rollerDelta = -(travelDist / 0.055); // Rollers spin opposite to tires!
  for (let i = 0; i < dynoRollers.length; i++) {
    dynoRollers[i].rotation.x += rollerDelta;
  }

  // Subtle warm amber/orange underbody glow pulsing gently with RPM
  const rpmRatio = Math.max(0, Math.min(1, (tdState.rpm - DYNO_IDLE_RPM) / rpmRange));
  const glowPulse = Math.sin(elapsed * (7 + rpmRatio * 18)) * 0.045;
  if (dynoUnderGlowMat) {
    dynoUnderGlowMat.opacity = 0.22 + rpmRatio * 0.22 + (nosFiring ? 0.08 : 0) + glowPulse;
  }
  if (dynoUnderLight) {
    dynoUnderLight.intensity = 0.6 + rpmRatio * 0.95 + (nosFiring ? 0.35 : 0) + glowPulse * 2.5;
  }

  if (currentCarGroup) {
    const wheelDelta = travelDist / 0.34;
    const pivots = currentCarGroup.userData.wheelPivots || [];
    for (let i = 0; i < pivots.length; i++) {
      pivots[i].rotation.x += wheelDelta;
    }

    // Subtle chassis vibration proportional to RPM on the dyno rollers
    const vibAmp = (0.002 + rpmRatio * 0.0065 + (nosFiring ? 0.005 : 0)) * (tdInput.gas ? 1.2 : 0.45);
    currentCarGroup.position.x = Math.sin(elapsed * 54) * vibAmp;

    // Brighten rear red brake lights intensely when braking (S / ↓)
    const brakeMats = currentCarGroup.userData.taillightMaterials || [];
    for (let i = 0; i < brakeMats.length; i++) {
      brakeMats[i].emissiveIntensity = tdInput.brake ? 11.5 : 6.5;
    }
  }

  // Keep the exact initial garage camera position, distance & FOV (34) so the car stays
  // properly scaled inside the illuminated floor circle with the full garage backdrop visible
  const rpmNorm = Math.max(0, Math.min(1, (tdState.rpm - DYNO_IDLE_RPM) / rpmRange));
  const shakeAmp = tdInput.gas ? 0.005 * rpmNorm : 0;
  camera.position.set(
    DEFAULT_CAMERA_POS.x + Math.sin(elapsed * 44) * shakeAmp,
    DEFAULT_CAMERA_POS.y + Math.cos(elapsed * 48) * shakeAmp * 0.7,
    DEFAULT_CAMERA_POS.z
  );
  camera.lookAt(DEFAULT_TARGET);

  renderTestDriveTachometer();
}

// =========================================================
// Interactive 3D Hotspots with Cinematic Zoom & Hood Opening
// =========================================================
const HOOD_OPEN_ANGLE = (-38 * Math.PI) / 180; // ~38° upward tilt on rear hinge

const HOTSPOT_DEFS = [
  {
    id: "engine",
    title: "MOTOR / CAPÓ",
    desc: "Inducción forzada y arquitectura deportiva de fábrica.",
    relPos: { x: 0.0, y: 0.56, z: 0.38 },
    camLocalOffset: { x: 0.95, y: 1.52, z: 3.1 }
  },
  {
    id: "brakes",
    title: "FRENOS BREMBO 6 PISTONES",
    desc: "Discos ventilados perforados, pinzas deportivas y rines de aleación.",
    relPos: { x: 0.44, y: 0.34, z: 0.31 },
    camLocalOffset: { x: 2.35, y: 0.72, z: 1.65 }
  },
  {
    id: "aero",
    title: "ALERÓN CARBONO GT",
    desc: "Carga aerodinámica trasera para máxima estabilidad a alta velocidad.",
    relPos: { x: 0.0, y: 0.86, z: -0.44 },
    camLocalOffset: { x: 1.95, y: 1.65, z: -3.2 }
  },
  {
    id: "exhaust",
    title: "ESCAPE TITANIO SPORT",
    desc: "Línea directa de alto flujo con resonancia acústica regulable.",
    relPos: { x: 0.28, y: 0.28, z: -0.47 },
    camLocalOffset: { x: 1.6, y: 0.78, z: -3.1 }
  }
];

const hotspotElements = [];
const hotspotWorldVec = new THREE.Vector3();
let activeInspectionId = null;

function setHoodOpen(open) {
  if (!currentCarGroup) return;
  const wasOpen = Boolean(currentCarGroup.userData.isHoodOpen);
  if (wasOpen === open) return;
  currentCarGroup.userData.isHoodOpen = open;

  const pivot = currentCarGroup.userData.hoodPivot;
  const fadeMats = currentCarGroup.userData.hoodFadeMats || [];

  if (pivot) {
    const targetAngle = open ? (currentCarGroup.userData.hoodOpenAngle ?? -0.62) : 0;
    currentCarGroup.userData.hoodAnim = {
      mode: "rotate",
      startAngle: pivot.rotation.x,
      endAngle: targetAngle,
      startTime: performance.now(),
      duration: 1200
    };
    playHoodMechanismSound(open);
    playNavSound();
  } else if (fadeMats.length > 0) {
    const curOpacity = fadeMats[0].opacity ?? 1;
    if (open) {
      fadeMats.forEach((mat) => {
        mat.transparent = true;
        mat.needsUpdate = true;
      });
    }
    currentCarGroup.userData.hoodAnim = {
      mode: "fade",
      startOpacity: curOpacity,
      endOpacity: open ? 0.12 : 1.0,
      restoreOpaqueOnEnd: !open,
      startTime: performance.now(),
      duration: 1200
    };
    playHoodMechanismSound(open);
  }
}

function exitInspectionMode(returnToProfile = true) {
  if (activeInspectionId !== null) {
    activeInspectionId = null;
    setHoodOpen(false);
  }
  inspectionLightTargetIntensity = 0;
  if (hotspotsLayerEl) hotspotsLayerEl.classList.remove("inspecting");
  hotspotElements.forEach((item) => item.el.classList.remove("open"));
  if (inspectHudEl) inspectHudEl.hidden = true;
  if (returnToProfile && controls) {
    controls.minDistance = 4.0;
    setActiveCamButton("profile");
    animateCameraToCoords(DEFAULT_CAMERA_POS, DEFAULT_TARGET, 850);
  }
}

function inspectHotspot(def) {
  if (!currentCarGroup || !controls) return;
  const car = CARS[currentIndex];
  const { width, height, depth } = currentCarGroup.userData.footprint || {
    width: 2.0,
    height: 1.35,
    depth: 4.6
  };

  activeInspectionId = def.id;
  if (hotspotsLayerEl) hotspotsLayerEl.classList.add("inspecting");
  hotspotElements.forEach((item) => {
    item.el.classList.toggle("open", item.def.id === def.id);
  });

  // Compute exact world target & close-up camera position in car's rotated frame
  const isRearEngineInspect = def.id === "engine" && currentCarGroup.userData.hoodIsRear;
  const targetLocal = isRearEngineInspect
    ? new THREE.Vector3(0, 0.62 * height, -0.34 * depth)
    : new THREE.Vector3(def.relPos.x * width, def.relPos.y * height, def.relPos.z * depth);
  const camLocal = isRearEngineInspect
    ? new THREE.Vector3(1.15, 1.55, -3.15)
    : new THREE.Vector3(def.camLocalOffset.x, def.camLocalOffset.y, def.camLocalOffset.z);

  const targetWorld = targetLocal.applyMatrix4(currentCarGroup.matrixWorld);
  const camWorld = camLocal.applyMatrix4(currentCarGroup.matrixWorld);

  // Position workshop inspection light slightly toward the camera in front of the focused part
  const lightPos = targetWorld.clone().lerp(camWorld, 0.38);
  lightPos.y += 0.24;
  inspectionLight.position.copy(lightPos);
  inspectionLightTargetIntensity = 2.8;

  // Temporarily allow closer orbit zoom during inspection
  controls.minDistance = 2.1;
  animateCameraToCoords(camWorld, targetWorld, 820);

  // Open hood smoothly when inspecting the Engine; close hood for other parts
  setHoodOpen(def.id === "engine");

  // Populate single bottom-centered Most Wanted inspection HUD card
  if (inspectTitleEl && inspectDescEl && inspectHudEl) {
    if (def.id === "engine" && car?.specs) {
      inspectTitleEl.textContent = `MOTOR ${car.specs.engine}`;
      inspectDescEl.textContent = `${car.specs.power} · ${car.specs.torque} · ${car.specs.drive} · 0-100 en ${car.specs.zeroToHundred}`;
    } else {
      inspectTitleEl.textContent = def.title;
      inspectDescEl.textContent = def.desc;
    }
    inspectHudEl.hidden = false;
  }

  playNavSound();
}

function initHotspots() {
  if (!hotspotsLayerEl) return;
  hotspotsLayerEl.innerHTML = "";
  HOTSPOT_DEFS.forEach((def) => {
    const wrap = document.createElement("div");
    wrap.className = "hotspot";
    wrap.innerHTML = `
      <button type="button" class="hotspot-dot" aria-label="${def.title}"></button>
      <div class="hotspot-tip">
        <span class="hotspot-title">${def.title}</span>
        <span class="hotspot-desc">${def.desc}</span>
      </div>
    `;
    const dot = wrap.querySelector(".hotspot-dot");
    dot.addEventListener("click", (e) => {
      e.stopPropagation();
      inspectHotspot(def);
    });
    hotspotsLayerEl.appendChild(wrap);
    hotspotElements.push({ def, el: wrap });
  });

  if (inspectCloseBtn) {
    inspectCloseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      playNavSound();
      if (controls) controls.minDistance = 4.0;
      exitInspectionMode(true);
    });
  }
}

function updateHotspotsProjection() {
  if (!hotspotsLayerEl || !currentCarGroup || !currentCarGroup.visible || !isThreeInitialized) {
    hotspotElements.forEach((item) => {
      item.el.style.display = "none";
    });
    return;
  }

  const { width, depth } = currentCarGroup.userData.footprint || { width: 2.0, depth: 4.6 };
  const w = window.innerWidth;
  const h = window.innerHeight;

  for (let i = 0; i < hotspotElements.length; i++) {
    const { def, el } = hotspotElements[i];
    hotspotWorldVec.set(
      def.relPos.x * width,
      def.relPos.y * 1.35,
      def.relPos.z * depth
    );
    // Transform local car coordinates into world space (respecting car rotation & suspension drop)
    hotspotWorldVec.applyMatrix4(currentCarGroup.matrixWorld);
    hotspotWorldVec.project(camera);

    if (hotspotWorldVec.z > 1) {
      el.style.display = "none";
      continue;
    }

    const sx = (hotspotWorldVec.x * 0.5 + 0.5) * w;
    const sy = (-hotspotWorldVec.y * 0.5 + 0.5) * h;
    el.style.display = "block";
    el.style.left = `${sx.toFixed(1)}px`;
    el.style.top = `${sy.toFixed(1)}px`;
  }
}

// Responsive Resize
window.addEventListener("resize", () => {
  applyGarageCameraFraming();
  if (renderer) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
});

// Animation Loop (Paused while cover screen is active for Zero-Idle Overhead)
const clock = new THREE.Clock();
let isThreeRunning = false;
let threeRafId = null;

function startThreeLoop() {
  if (isThreeRunning) return;
  isThreeRunning = true;
  clock.start();
  animate();
}

function stopThreeLoop() {
  isThreeRunning = false;
  if (threeRafId !== null) {
    cancelAnimationFrame(threeRafId);
    threeRafId = null;
  }
}

function animate() {
  if (!isThreeRunning) return;
  threeRafId = requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;
  const now = performance.now();

  if (isTestDriveMode) {
    updateTestDriveFrame(dt, elapsed);
    renderer.render(scene, camera);
    return;
  }

  // 1. Update subtle skylight dust motes
  updateDustParticles(elapsed);

  // 2. Smooth cinematic spherical arc camera transition (orbits around car, never clips through it)
  if (activeCameraAnim) {
    const rawT = Math.min(1, (now - activeCameraAnim.startTime) / activeCameraAnim.duration);
    // Cubic ease-in-out for silky showroom camera sweep
    const t = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

    controls.target.lerpVectors(activeCameraAnim.startTarget, activeCameraAnim.endTarget, t);

    const curSph = new THREE.Spherical(
      THREE.MathUtils.lerp(activeCameraAnim.startSph.radius, activeCameraAnim.endRadius, t),
      THREE.MathUtils.lerp(activeCameraAnim.startSph.phi, activeCameraAnim.endPhi, t),
      activeCameraAnim.startSph.theta + activeCameraAnim.deltaTheta * t
    );
    const curOffset = new THREE.Vector3().setFromSpherical(curSph);
    camera.position.copy(controls.target).add(curOffset);

    if (rawT >= 1) {
      activeCameraAnim = null;
      syncIdleBaseFromCamera();
      lastInteractionTime = now;
    }
  } else if (!isUserInteracting && now - lastInteractionTime > 3200) {
    // 3. Cinematic slow idle camera breathing / subtle pan around current resting view
    idlePhase += dt * 0.34;
    const breathSpherical = idleBaseSpherical.clone();
    breathSpherical.theta += Math.sin(idlePhase) * 0.075;
    breathSpherical.phi = THREE.MathUtils.clamp(
      breathSpherical.phi + Math.sin(idlePhase * 0.65) * 0.016,
      controls.minPolarAngle,
      controls.maxPolarAngle
    );
    const nextOffset = new THREE.Vector3().setFromSpherical(breathSpherical);
    camera.position.copy(controls.target).add(nextOffset);
  }

  // 4. Smooth 1.2s timed hood opening/closing (hinge rotation OR smooth opacity fade) & workshop inspection light
  if (currentCarGroup && currentCarGroup.userData.hoodAnim) {
    const anim = currentCarGroup.userData.hoodAnim;
    const rawT = Math.min(1, (now - anim.startTime) / anim.duration);
    const t = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

    if (anim.mode === "rotate" && currentCarGroup.userData.hoodPivot) {
      currentCarGroup.userData.hoodPivot.rotation.x = THREE.MathUtils.lerp(
        anim.startAngle,
        anim.endAngle,
        t
      );
    } else if (anim.mode === "fade") {
      const fadeMats = currentCarGroup.userData.hoodFadeMats || [];
      const curOp = THREE.MathUtils.lerp(anim.startOpacity, anim.endOpacity, t);
      for (let i = 0; i < fadeMats.length; i++) {
        fadeMats[i].opacity = curOp;
      }
      if (rawT >= 1 && anim.restoreOpaqueOnEnd) {
        for (let i = 0; i < fadeMats.length; i++) {
          const mat = fadeMats[i];
          mat.opacity = mat.userData.origOpacity ?? 1;
          mat.transparent = Boolean(mat.userData.origTransparent);
          mat.needsUpdate = true;
        }
      }
    }

    if (rawT >= 1) {
      currentCarGroup.userData.hoodAnim = null;
    }
  }
  if (Math.abs(inspectionLight.intensity - inspectionLightTargetIntensity) > 0.01) {
    inspectionLight.intensity = THREE.MathUtils.lerp(
      inspectionLight.intensity,
      inspectionLightTargetIntensity,
      0.12
    );
  } else {
    inspectionLight.intensity = inspectionLightTargetIntensity;
  }

  controls.update();
  renderer.render(scene, camera);
  updateHotspotsProjection();
}

// =========================================================
// NFS: Most Wanted (2005) Police Siren Loading Screen (#loading-screen)
// Shown ONLY when switching between vehicles in the garage
// =========================================================
const loadingScreenEl = document.getElementById("loading-screen");
let isLoadingScreenVisible = false;

function showLoadingScreen() {
  if (!loadingScreenEl) return;
  isLoadingScreenVisible = true;
  loadingScreenEl.classList.remove("is-hidden");
  loadingScreenEl.setAttribute("aria-hidden", "false");
}

function hideLoadingScreen() {
  if (!loadingScreenEl) return;
  isLoadingScreenVisible = false;
  loadingScreenEl.classList.add("is-hidden");
  loadingScreenEl.setAttribute("aria-hidden", "true");
}

// =========================================================
// Animated GIF Start Cover Screen (#start-screen)
// =========================================================
let isGarageDoorClosed = true;
let garageDoorEl = null;

// Dedicated punchy BMW M3 GTR engine rev burst for entering the garage (rAF fade, zero setInterval)
const introRoarAudio = new Audio();
introRoarAudio.preload = "auto";
introRoarAudio.src = encodeURI(ENGINE_AUDIO_MAP.bmw);
let introRoarFadeRaf = null;
let startScreenHideTimer = null;

function playIntroEngineRoar() {
  if (introRoarFadeRaf !== null) {
    cancelAnimationFrame(introRoarFadeRaf);
    introRoarFadeRaf = null;
  }
  try {
    introRoarAudio.pause();
    introRoarAudio.currentTime = 0.15;
    introRoarAudio.volume = 0.82;
    introRoarAudio.playbackRate = 1.08;
    introRoarAudio.play().catch(() => {});

    // Smoothly fade out the rev roar over ~1.45s via requestAnimationFrame
    const startTime = performance.now();
    const fadeStartMs = 750;
    const totalMs = 1450;
    const stepFade = () => {
      const elapsed = performance.now() - startTime;
      if (elapsed >= totalMs) {
        introRoarFadeRaf = null;
        introRoarAudio.pause();
        introRoarAudio.volume = 0;
        return;
      }
      if (elapsed > fadeStartMs) {
        const t = (elapsed - fadeStartMs) / (totalMs - fadeStartMs);
        introRoarAudio.volume = Math.max(0, 0.82 * (1 - t));
      }
      introRoarFadeRaf = requestAnimationFrame(stepFade);
    };
    introRoarFadeRaf = requestAnimationFrame(stepFade);
  } catch {}
}

// =========================================================
// Stage 1 -> Stage 2 -> Stage 3:
// intro-nfs.mp4 -> timeupdate (SECOND_GIRL_FINISHES) -> portada.gif -> 3D Garage
// =========================================================
let isIntroVideoActive = false;
let introMusicTriggered = false;
let introVideoScreenEl = null;
let introVideoEl = null;

function triggerMainPlaylistOnce() {
  if (introMusicTriggered) return;
  introMusicTriggered = true;

  currentTrack = 0;
  audioEnabled = true;
  bgMusicUserPaused = false;
  bgMusic.volume = 0.35;
  ensureAudioContextDecoded();
  startBackgroundMusic(); // Never restarts if already playing
}

function finishIntroVideo() {
  if (!isIntroVideoActive) return;
  isIntroVideoActive = false;

  // If user skipped before SECOND_GIRL_FINISHES (or video ended), ensure main playlist starts now
  triggerMainPlaylistOnce();

  // Pause & release video from memory immediately so 60 FPS is preserved in the garage
  if (introVideoEl) {
    try {
      introVideoEl.pause();
      introVideoEl.removeAttribute("src");
      introVideoEl.load();
    } catch {}
  }

  // Smooth 0.5s fade out revealing portada.gif (#start-screen), then display: none
  if (introVideoScreenEl) {
    introVideoScreenEl.classList.add("is-fading");
    introVideoScreenEl.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      if (introVideoScreenEl) {
        introVideoScreenEl.style.display = "none";
      }
      if (garageDoorEl && isGarageDoorClosed) {
        garageDoorEl.focus?.();
      }
    }, 520);
  }
}

function initIntroVideoScreen() {
  introVideoScreenEl = document.getElementById("intro-video-screen");
  introVideoEl = document.getElementById("intro-video");
  const skipBtn = document.getElementById("btn-skip-video-intro");
  const soundBtn = document.getElementById("btn-intro-sound");

  if (!introVideoScreenEl || !introVideoEl) {
    isIntroVideoActive = false;
    triggerMainPlaylistOnce();
    return;
  }

  isIntroVideoActive = true;
  introMusicTriggered = false;

  // Keep main playlist paused while Mia speaks at the start of intro-nfs.mp4
  if (!bgMusic.paused) {
    bgMusic.pause();
    syncAudioUI(false);
  }

  // Trigger first main playlist track at the exact second Mia finishes speaking
  introVideoEl.addEventListener("timeupdate", () => {
    if (!introMusicTriggered && introVideoEl.currentTime >= SECOND_GIRL_FINISHES) {
      triggerMainPlaylistOnce();
    }
  });

  if (skipBtn) {
    skipBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      ensureAudioContextDecoded();
      playSoundKey("nav");
      finishIntroVideo();
    });
  }

  if (soundBtn) {
    soundBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      introVideoEl.muted = false;
      introVideoEl.volume = 1;
      introVideoEl.play().catch(() => {});
      soundBtn.hidden = true;
    });
  }

  introVideoEl.addEventListener("ended", () => {
    finishIntroVideo();
  });

  introVideoEl.addEventListener("error", () => {
    finishIntroVideo();
  });

  // Try unmuted autoplay first; if blocked by browser policy, play muted and show ACTIVAR SONIDO
  introVideoEl.muted = false;
  const playPromise = introVideoEl.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {
      if (!isIntroVideoActive) return;
      introVideoEl.muted = true;
      if (soundBtn) soundBtn.hidden = false;
      introVideoEl.play().catch(() => {
        finishIntroVideo();
      });
    });
  }
}

function openGarageDoor() {
  if (!isGarageDoorClosed || isIntroVideoActive) return;
  isGarageDoorClosed = false;

  if (startScreenHideTimer) {
    clearTimeout(startScreenHideTimer);
    startScreenHideTimer = null;
  }

  // 1. Keep main playlist flowing seamlessly without cutting or restarting it
  triggerMainPlaylistOnce();
  startBackgroundMusic();

  // 2. Layer the BMW M3 GTR engine rev roar on top as we zoom into the 3D garage
  playIntroEngineRoar();
  playSoundKey("nav");

  // 3. Initialize or resume 3D garage & start slightly pulled back for a smooth cinematic dolly-in
  isEntryDollyActive = true;
  if (!isThreeInitialized) {
    initThreeScene();
    startThreeLoop();
    selectCar(0, false);
  } else {
    startThreeLoop();
  }

  // Pull camera slightly further back, then smoothly dolly-in into the normal showroom framing
  camera.position.set(
    DEFAULT_CAMERA_POS.x,
    DEFAULT_CAMERA_POS.y + 0.36,
    DEFAULT_CAMERA_POS.z + 2.55
  );
  if (controls) {
    controls.autoRotate = false;
    controls.target.copy(DEFAULT_TARGET);
    controls.update();
  }
  animateCameraToCoords(DEFAULT_CAMERA_POS, DEFAULT_TARGET, 1250);

  // 4. Smooth 1.1s Zoom (scale 1.18) + Blur (6px) + Fade Out transition into the 3D garage
  document.body.classList.remove("garage-door-closed");
  if (garageDoorEl) {
    garageDoorEl.classList.add("is-launching", "is-open");
    garageDoorEl.setAttribute("aria-hidden", "true");
  }
  lastInteractionTime = performance.now();

  // Zero-Idle Overhead: hide cover with display: none once the 1.1s transition ends so 60 FPS stays locked
  startScreenHideTimer = setTimeout(() => {
    startScreenHideTimer = null;
    isEntryDollyActive = false;
    if (!isGarageDoorClosed && garageDoorEl) {
      garageDoorEl.style.display = "none";
    }
  }, 1150);
}

function closeGarageDoor() {
  if (isGarageDoorClosed) return;
  isGarageDoorClosed = true;

  if (startScreenHideTimer) {
    clearTimeout(startScreenHideTimer);
    startScreenHideTimer = null;
  }
  isEntryDollyActive = false;

  if (isTestDriveMode) {
    exitTestDrive();
  }
  setPaintStripOpen(false);
  exitInspectionMode(false);

  // Return smoothly to the animated GIF cover screen & restore display: block
  playSoundKey("nav");
  document.body.classList.add("garage-door-closed");
  if (garageDoorEl) {
    garageDoorEl.style.display = "block";
    void garageDoorEl.offsetWidth;
    garageDoorEl.classList.remove("is-launching", "is-open");
    garageDoorEl.setAttribute("aria-hidden", "false");
    garageDoorEl.focus?.();
  }

  // Pause 3D WebGL loop once cover has faded back in for Zero-Idle GPU overhead
  setTimeout(() => {
    if (isGarageDoorClosed) {
      stopThreeLoop();
    }
  }, 1150);
}

function initGarageDoorScreen() {
  garageDoorEl = document.getElementById("start-screen");

  if (!garageDoorEl) {
    isGarageDoorClosed = false;
    document.body.classList.remove("garage-door-closed");
    initThreeScene();
    startThreeLoop();
    selectCar(0, false);
    return;
  }

  // Click / Tap anywhere on #start-screen enters the 3D garage
  garageDoorEl.addEventListener("click", () => {
    openGarageDoor();
  });

  // Scroll down also enters smoothly
  garageDoorEl.addEventListener(
    "wheel",
    (e) => {
      if (!isGarageDoorClosed) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.deltaY > 0) {
        openGarageDoor();
      }
    },
    { passive: false }
  );
}

// =========================================================
// BLACKLIST 05 — 5 Rivales de Medellín & Pink Slips Board
// =========================================================
// Nota: Si necesitas intercambiar qué foto corresponde a Andrés (crespos) o a otro rival,
// solo cambia `photoBase` (y `photoAlt`) entre rival1..rival5 en las líneas de abajo.
const BLACKLIST_RIVALS = [
  {
    rank: "#02",
    name: "Edward",
    carId: "porsche",
    carName: "Porsche 911 GT3 RS",
    // Foto asignada a Edward: rival2 (assets/blacklist/rival2.jpeg | fallback: assets/Black List/rival dos)
    photoBase: "assets/blacklist/rival2",
    photoAlt: "assets/Black List/rival dos",
    zone: "El Poblado / Vía Las Palmas",
    story: "Derrotado en duelo nocturno de subida a Las Palmas (2 vueltas)."
  },
  {
    rank: "#03",
    name: "Felipe",
    carId: "hellcat",
    carName: "Dodge Challenger Hellcat",
    // Foto asignada a Felipe: rival3 (assets/blacklist/rival3.jpeg | fallback: assets/Black List/rival tres)
    photoBase: "assets/blacklist/rival3",
    photoAlt: "assets/Black List/rival tres",
    zone: "Laureles / Av. Regional",
    story: "Derrotado en pique clandestino de 1/4 de milla en la Regional."
  },
  {
    rank: "#04",
    name: "Johan",
    carId: "camaro",
    carName: "Chevrolet Camaro ZL1",
    // Foto asignada a Johan: rival4 (assets/blacklist/rival4.jpeg | fallback: assets/Black List/rival cuatro)
    photoBase: "assets/blacklist/rival4",
    photoAlt: "assets/Black List/rival cuatro",
    zone: "Envigado / Loma del Escobero",
    story: "Derrotado en sprint técnico de madrugada."
  },
  {
    rank: "#05",
    name: "Andrés",
    carId: "evo",
    carName: "Mitsubishi Lancer Evo X",
    // Foto asignada a Andrés (crespos): rival1 (assets/blacklist/rival1.jpeg | fallback: assets/Black List/rival uno)
    photoBase: "assets/blacklist/rival1",
    photoAlt: "assets/Black List/rival uno",
    zone: "Buenos Aires / Centro de Medellín",
    story: "Derrotado en carrera callejera de 3 vueltas por Buenos Aires."
  },
  {
    rank: "#06",
    name: "Yorman",
    carId: "civic",
    carName: "Honda Civic BTCC",
    // Foto asignada a Yorman: rival5 (assets/blacklist/rival5.jpeg | fallback: assets/Black List/rival cinco)
    photoBase: "assets/blacklist/rival5",
    photoAlt: "assets/Black List/rival cinco",
    zone: "Belén / Aeroparque Juan Pablo II",
    story: "Derrotado en circuito cerrado nocturno de 3 vueltas."
  }
];

let isBlacklistModalOpen = false;
let blacklistModalEl = null;

// Helper that automatically tests .jpeg, .jpg and .png across both folder naming variants
function attachRivalPhotoWithFallback(imgEl, primaryBase, altBase) {
  const exts = [".jpeg", ".jpg", ".png"];
  const candidates = [];
  if (primaryBase) exts.forEach((ext) => candidates.push(encodeURI(`${primaryBase}${ext}`)));
  if (altBase) exts.forEach((ext) => candidates.push(encodeURI(`${altBase}${ext}`)));

  let idx = 0;
  imgEl.onerror = () => {
    idx += 1;
    if (idx < candidates.length) {
      imgEl.src = candidates[idx];
    } else {
      imgEl.onerror = null;
    }
  };
  if (candidates.length > 0) {
    imgEl.src = candidates[0];
  }
}

let blacklistZoomTimer = null;

function openBlacklistModal() {
  if (!blacklistModalEl || isBlacklistModalOpen || isGarageDoorClosed || isIntroVideoActive) return;
  isBlacklistModalOpen = true;

  if (blacklistZoomTimer) {
    clearTimeout(blacklistZoomTimer);
    blacklistZoomTimer = null;
  }

  if (isTestDriveMode) exitTestDrive();
  setPaintStripOpen(false);
  exitInspectionMode(false);
  playNavSound();

  // Smooth camera zoom toward the back-wall corkboard + backdrop zoom-in
  const stageFrameEl = document.getElementById("garage-stage-frame");
  if (stageFrameEl) {
    stageFrameEl.classList.add("zooming-to-board");
  }
  if (controls) {
    animateCameraToCoords(
      new THREE.Vector3(1.15, 1.56, 2.35),
      new THREE.Vector3(1.45, 1.42, -4.5),
      560
    );
  }

  // Reveal the zoomed-in HD aged corkboard right as the camera arrives at the wall
  blacklistZoomTimer = setTimeout(() => {
    blacklistZoomTimer = null;
    if (isBlacklistModalOpen && blacklistModalEl) {
      blacklistModalEl.hidden = false;
    }
  }, 340);
}

function closeBlacklistModal(playSfx = true, restoreCamera = true) {
  if (!blacklistModalEl || !isBlacklistModalOpen) return;
  isBlacklistModalOpen = false;

  if (blacklistZoomTimer) {
    clearTimeout(blacklistZoomTimer);
    blacklistZoomTimer = null;
  }

  if (playSfx) playNavSound();
  blacklistModalEl.hidden = true;

  const stageFrameEl = document.getElementById("garage-stage-frame");
  if (stageFrameEl) {
    stageFrameEl.classList.remove("zooming-to-board");
  }
  if (restoreCamera && controls) {
    animateCameraToCoords(DEFAULT_CAMERA_POS, DEFAULT_TARGET, 620);
  }
}

function jumpToCarFromBlacklist(carId) {
  const targetIdx = CARS.findIndex((c) => c.id === carId);
  closeBlacklistModal(false, false);
  if (targetIdx !== -1) {
    selectCar(targetIdx, true);
  } else {
    resetCameraView();
  }
}

function initBlacklistBoard() {
  const wallBoardEl = document.getElementById("blacklist-board-wall");
  const wallTagEl = document.getElementById("wall-blacklist-tag");
  const wallHitboxBtn = document.getElementById("wall-blacklist-hitbox");
  blacklistModalEl = document.getElementById("blacklist-fullscreen-modal");
  const closeBtn = document.getElementById("blacklist-close-btn");

  if (!blacklistModalEl) return;

  // Wire the 6 invisible interactive card zones (#01 BMW M3 GTR -> #06 Yorman) over the HD image
  blacklistModalEl.querySelectorAll(".bl-card-zone").forEach((zoneBtn) => {
    zoneBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const carId = zoneBtn.dataset.carId;
      if (carId) {
        jumpToCarFromBlacklist(carId);
      }
    });
  });

  // Wire synced amber hover glow + "VER BLACKLIST 05 [CLIC]" HUD tag + zoom click on the back-wall board
  if (wallHitboxBtn) {
    const setHovered = (hovered) => {
      if (wallBoardEl) wallBoardEl.classList.toggle("is-hovered", hovered);
      if (wallTagEl) wallTagEl.classList.toggle("visible", hovered);
    };
    wallHitboxBtn.addEventListener("mouseenter", () => setHovered(true));
    wallHitboxBtn.addEventListener("mouseleave", () => setHovered(false));
    wallHitboxBtn.addEventListener("focus", () => setHovered(true));
    wallHitboxBtn.addEventListener("blur", () => setHovered(false));
    wallHitboxBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setHovered(false);
      openBlacklistModal();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      closeBlacklistModal(true, true);
    });
  }

  // Clicking outside the HD board closes the modal cleanly
  blacklistModalEl.addEventListener("click", (e) => {
    if (e.target === blacklistModalEl) {
      closeBlacklistModal(true, true);
    }
  });
}

// Boot: Stage 1 (intro-nfs.mp4) -> Stage 2 (portada.gif) -> Stage 3 (3D Garage with BMW M3 GTR 01 / 06)
initGarageDoorScreen();
initIntroVideoScreen();
initBrandDock();
initInteractiveControls();
initHotspots();
initBlacklistBoard();
preloadAudioFiles();
updateHUD(0);
