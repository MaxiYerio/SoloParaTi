// js/core/SceneManager.js

import * as THREE from
  "https://unpkg.com/three@0.179.1/build/three.module.js";

import {
  createStarField
} from "../objects/StarField.js";

import {
  createCoreSphere
} from "../objects/CoreSphere.js";

import {
  createWordSphere
} from "../objects/WordSphere.js";

import {
  createFocusWord
} from "../objects/FocusWord.js";

import {
  setupInteraction
} from "../systems/InteractionManager.js";

import {
  setupCameraController,
  setBaseCameraZ
} from "../systems/CameraController.js";

import {
  setupCameraFocus,
  updateCameraFocus
} from "../systems/CameraFocus.js";

import {
  setupHover
} from "../systems/HoverManager.js";

import {
  setupClick
} from "../systems/ClickManager.js";

import {
  initMessageSystem
} from "../systems/MessageSystem.js";

import {
  setupUniverseFocus,
  updateUniverseFocus
} from "../systems/UniverseFocus.js";

import {
  setupWordInteractionCore
} from "../systems/WordInteraction.js";

import {
  createGuillotineLyrics,
  setGuillotineEnergyListener
} from "../systems/GuillotineLyrics.js";

import {
  setupGuillotineLyrics,
  updateGuillotineLyrics
} from "../systems/GuillotineLyricsManager.js";

let scene;
let camera;
let renderer;

let stars;
let core;
let wordSphere;
let focusWord;
let guillotineLyrics;

let ambientLight;
let pointLight;
let hemisphereLight;

let lastWidth = 0;
let lastHeight = 0;
let resizeRafId = null;

function getViewportSize() {
  const sceneEl = document.getElementById("scene");
  const rect = sceneEl ? sceneEl.getBoundingClientRect() : null;

  const width = Math.max(
    Math.round((rect && rect.width) || window.innerWidth || document.documentElement.clientWidth || 1),
    1
  );

  const height = Math.max(
    Math.round((rect && rect.height) || window.innerHeight || document.documentElement.clientHeight || 1),
    1
  );

  return { width, height };
}

function computeResponsiveCameraZ(width, height) {
  const safeWidth = Math.max(width || 1, 1);
  const safeHeight = Math.max(height || 1, 1);
  const aspect = safeWidth / safeHeight;

  // FOV vertical de 60 grados -> tan(30°)
  const vFovRad = THREE.MathUtils.degToRad(60);
  const tanHalfVFov = Math.tan(vFovRad * 0.5);

  // Radio efectivo de la esfera de palabras + margen visual
  const sphereRadius = safeWidth <= 600 ? 3.85 : 4.35;

  // Distancia mínima para que quepa verticalmente y horizontalmente sin cortarse ni aplastarse
  const fitHeightZ = (sphereRadius * 1.38) / tanHalfVFov;
  const fitWidthZ = (sphereRadius * 1.24) / (tanHalfVFov * aspect);

  const computedZ = Math.max(11.2, fitHeightZ, fitWidthZ);

  return THREE.MathUtils.clamp(computedZ, 11.2, 18.0);
}

function applyResponsiveViewport(updateCameraDistance = true, force = false) {
  if (!camera || !renderer) return;

  const { width, height } = getViewportSize();

  if (
    !force &&
    width === lastWidth &&
    height === lastHeight
  ) {
    return;
  }

  lastWidth = width;
  lastHeight = height;

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(pixelRatio);

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height, true);
  renderer.domElement.style.position = "fixed";
  renderer.domElement.style.inset = "0";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";

  const responsiveZ = computeResponsiveCameraZ(width, height);
  if (typeof setBaseCameraZ === "function") {
    setBaseCameraZ(responsiveZ, updateCameraDistance);
  }
  if (updateCameraDistance) {
    camera.position.z = responsiveZ;
  }
}

function scheduleRealtimeResize(force = false) {
  if (resizeRafId !== null) {
    cancelAnimationFrame(resizeRafId);
  }
  resizeRafId = requestAnimationFrame(() => {
    resizeRafId = null;
    applyResponsiveViewport(true, force);
  });
}

//--------------------------------------------------
// INICIALIZAR ESCENA
//--------------------------------------------------

export function initScene() {

  scene =
    new THREE.Scene();

  scene.background =
    new THREE.Color(
      0x0B0515
    );

  ambientLight =
    new THREE.AmbientLight(
      0xffffff,
      0.18
    );

  scene.add(
    ambientLight
  );

  hemisphereLight =
    new THREE.HemisphereLight(
      0xd6b8ff,
      0x08070d,
      0.35
    );

  scene.add(
    hemisphereLight
  );

  pointLight =
    new THREE.PointLight(
      0xb987ff,
      7,
      18,
      2
    );

  pointLight.position.set(
    0,
    0,
    0
  );

  scene.add(
    pointLight
  );

  stars =
    createStarField(
      scene
    );

  scene.add(
    stars.object
  );

  wordSphere =
    createWordSphere();

  scene.add(
    wordSphere.object
  );

  core =
    createCoreSphere();

  scene.add(
    core.object
  );

  focusWord =
    createFocusWord();

  core.object.add(
    focusWord.object
  );

  guillotineLyrics =
    createGuillotineLyrics(
      scene
    );

  setupGuillotineLyrics(
    guillotineLyrics
  );

  setupWordInteractionCore(
    core,
    wordSphere,
    guillotineLyrics
  );

  setGuillotineEnergyListener(mood => {

    if (!core) {
      return;
    }

    if (mood === "reset") {

      core.stopGuillotine();

    }
    else {

      core.setMood(mood);

    }

  });

  const { width: initialWidth, height: initialHeight } = getViewportSize();
  const initialZ = computeResponsiveCameraZ(initialWidth, initialHeight);

  camera =
    new THREE.PerspectiveCamera(
      60,
      initialWidth / initialHeight,
      0.1,
      1000
    );

  camera.position.z = initialZ;

  renderer =
    new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: "low-power"
    });

  renderer.setSize(
    initialWidth,
    initialHeight,
    true
  );

  const pixelRatio =
    Math.min(
      window.devicePixelRatio || 1,
      1.5
    );

  renderer.setPixelRatio(
    pixelRatio
  );

  const sceneContainer = document.getElementById("scene");
  sceneContainer.appendChild(
    renderer.domElement
  );

  setupInteraction(
    wordSphere.object
  );

  setupCameraController(
    camera,
    initialZ
  );

  setupCameraFocus(
    camera
  );

  setupHover(
    renderer,
    camera,
    scene
  );

  setupClick(
    renderer,
    camera,
    scene
  );

  initMessageSystem();

  setupUniverseFocus({
    stars,
    wordSphere,
    core,
    focusWord
  });

  applyResponsiveViewport(true, true);

  if (typeof ResizeObserver !== "undefined" && sceneContainer) {
    const observer = new ResizeObserver(() => {
      scheduleRealtimeResize(true);
    });
    observer.observe(sceneContainer);
  }

  animate();

}

//--------------------------------------------------
// ANIMACIÓN
//--------------------------------------------------

function animate() {

  requestAnimationFrame(
    animate
  );

  // Sincronización continua en tiempo real si cambió el viewport o rotación
  const { width, height } = getViewportSize();
  if (width !== lastWidth || height !== lastHeight) {
    applyResponsiveViewport(true, true);
  }

  updateUniverseFocus();
  updateCameraFocus();

  stars.update();
  core.update();
  wordSphere.update(camera);
  focusWord.update();
  updateGuillotineLyrics();

  const nowMs = performance.now();

  pointLight.color.setHex(
    core.getColor()
  );

  pointLight.intensity =
    6.8 +
    Math.sin(nowMs * 0.0015) * 0.6;

  renderer.render(
    scene,
    camera
  );

}

//--------------------------------------------------
// RESIZE Y ORIENTACIÓN EN TIEMPO REAL
//--------------------------------------------------

window.addEventListener(
  "resize",
  () => scheduleRealtimeResize(true),
  { passive: true }
);

window.addEventListener(
  "orientationchange",
  () => {
    scheduleRealtimeResize(true);
    setTimeout(() => scheduleRealtimeResize(true), 80);
    setTimeout(() => scheduleRealtimeResize(true), 250);
  },
  { passive: true }
);

if (window.visualViewport) {
  window.visualViewport.addEventListener(
    "resize",
    () => scheduleRealtimeResize(true),
    { passive: true }
  );
}
