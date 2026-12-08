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

function computeResponsiveCameraZ(width, height) {
  const safeWidth = Math.max(width || 1, 1);
  const safeHeight = Math.max(height || 1, 1);
  const aspect = safeWidth / safeHeight;

  // En pantallas muy angostas (verticales), alejamos un poco para que no se aplaste.
  // En pantallas apaisadas / anchas, ajustamos la distancia para mantener buen encuadre.
  if (aspect < 0.65) {
    return 14.5;
  }
  if (aspect < 1) {
    return THREE.MathUtils.lerp(14.5, 12.2, (aspect - 0.65) / 0.35);
  }
  if (safeWidth <= 900 && aspect >= 1.35) {
    return 11.4;
  }
  if (aspect > 1.85) {
    return THREE.MathUtils.lerp(12.0, 13.4, Math.min((aspect - 1.85) / 0.9, 1));
  }
  return 12.0;
}

function applyResponsiveViewport(updateCameraDistance = false) {
  if (!camera || !renderer) return;

  const width = Math.max(window.innerWidth || document.documentElement.clientWidth || 1, 1);
  const height = Math.max(window.innerHeight || document.documentElement.clientHeight || 1, 1);

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(pixelRatio);

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height, false);

  const responsiveZ = computeResponsiveCameraZ(width, height);
  if (typeof setBaseCameraZ === "function") {
    setBaseCameraZ(responsiveZ, updateCameraDistance);
  } else if (updateCameraDistance) {
    camera.position.z = responsiveZ;
  }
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

  const initialWidth = Math.max(window.innerWidth || 1, 1);
  const initialHeight = Math.max(window.innerHeight || 1, 1);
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
    initialHeight
  );

  const pixelRatio =
    Math.min(
      window.devicePixelRatio || 1,
      1.5
    );

  renderer.setPixelRatio(
    pixelRatio
  );

  document
    .getElementById("scene")
    .appendChild(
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

  applyResponsiveViewport(true);

  animate();

}

//--------------------------------------------------
// ANIMACIÓN
//--------------------------------------------------

function animate() {

  requestAnimationFrame(
    animate
  );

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
// RESIZE Y ORIENTACIÓN
//--------------------------------------------------

function resizeScene() {
  applyResponsiveViewport(true);
}

window.addEventListener(
  "resize",
  resizeScene
);

window.addEventListener(
  "orientationchange",
  () => {
    setTimeout(
      () => applyResponsiveViewport(true),
      120
    );
  }
);

if (window.visualViewport) {
  window.visualViewport.addEventListener(
    "resize",
    () => applyResponsiveViewport(true)
  );
}