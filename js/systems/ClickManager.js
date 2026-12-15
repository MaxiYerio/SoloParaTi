// js/systems/ClickManager.js

import * as THREE from
  "https://unpkg.com/three@0.179.1/build/three.module.js";

import {
  showMessage,
  hideMessage
} from "./MessageSystem.js";

import {
  wasDragging
} from "./InteractionManager.js";

import {
  interactWithWord
} from "./WordInteraction.js";

import {
  playSequence,
  beginUniverseFocus,
  endUniverseFocus,
  isUniverseBusy
} from "./UniverseFocus.js";

import {
  enterCameraFocus,
  exitCameraFocus,
  lockCameraZoom,
  unlockCameraZoom
} from "./CameraController.js";

import {
  startChihiro
} from "../music.js";

const raycaster = new THREE.Raycaster();

const mouse = new THREE.Vector2();

//----------------------------------
// REFERENCIAS
//----------------------------------

let camera;
let scene;
let renderer;

//----------------------------------
// CONFIGURACIÓN
//----------------------------------

const MESSAGE_DURATION = 1800;

//----------------------------------
// DESTELLO INMEDIATO AL TOCAR / CLICKEAR
//----------------------------------

function spawnTapRipple(x, y, type = "normal") {

  const ripple = document.createElement("span");
  ripple.className = "memory-tap-ripple";

  if (type === "memory") {
    ripple.classList.add("is-memory");
  } else if (type === "secret" || type === "folder") {
    ripple.classList.add("is-special");
  }

  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;

  document.body.appendChild(ripple);

  requestAnimationFrame(() => {
    ripple.classList.add("animate");
  });

  setTimeout(() => {
    ripple.remove();
  }, 620);

}

//----------------------------------
// SETUP
//----------------------------------

export function setupClick(
  rendererInstance,
  cameraInstance,
  sceneInstance
) {

  renderer = rendererInstance;

  camera = cameraInstance;

  scene = sceneInstance;

  renderer.domElement.addEventListener(
    "click",
    handleClick
  );

}

//----------------------------------
// CLICK
//----------------------------------

async function handleClick(event) {

  if (wasDragging()) {

    return;

  }

  //----------------------------------
  // Si el universo está ocupado
  //----------------------------------

  if (isUniverseBusy()) return;

  //----------------------------------
  // Iniciar Chihiro
  //----------------------------------

  startChihiro();

  //----------------------------------
  // POSICIÓN DEL MOUSE / TOQUE REAL
  //----------------------------------

  const rect = renderer.domElement.getBoundingClientRect();
  const width = Math.max(rect.width || window.innerWidth || 1, 1);
  const height = Math.max(rect.height || window.innerHeight || 1, 1);

  mouse.x =
    ((event.clientX - rect.left) / width) * 2 - 1;

  mouse.y =
    -((event.clientY - rect.top) / height) * 2 + 1;

  //----------------------------------
  // RAYCAST
  //----------------------------------

  raycaster.setFromCamera(
    mouse,
    camera
  );

  //----------------------------------
  // BUSCAR OBJETO
  //----------------------------------

  const intersects =
    raycaster.intersectObjects(
      scene.children,
      true
    );

  if (!intersects.length) return;

  //----------------------------------
  // OBJETO CLICKEADO
  //----------------------------------

  const object =
    intersects[0].object;

  const data =
    object.userData.data;

  if (!data) return;

  console.log("CLICK:", data);

  spawnTapRipple(
    event.clientX,
    event.clientY,
    data.type
  );

  //----------------------------------
  // BLOQUEAR CÁMARA
  //----------------------------------

  lockCameraZoom();

  beginUniverseFocus();

  enterCameraFocus();

  //----------------------------------
  // PEQUEÑA PAUSA
  //----------------------------------

  await wait(420);

  //----------------------------------
  // MEMORY
  //----------------------------------

  if (data.type === "memory") {

    await playSequence(
      data.sequence,
      true
    );

    exitCameraFocus();

    unlockCameraZoom();

    endUniverseFocus();

    return;

  }

  //----------------------------------
  // FOLDER
  //----------------------------------

  if (data.type === "folder") {

    interactWithWord(data);

    exitCameraFocus();
    unlockCameraZoom();
    endUniverseFocus();

    return;

  }

  //----------------------------------
  // SECRET
  //----------------------------------

  if (data.type === "secret") {

    interactWithWord(data);

    await wait(300);

    exitCameraFocus();

    unlockCameraZoom();

    endUniverseFocus();

    return;

  }

  //----------------------------------
  // PALABRA NORMAL
  //----------------------------------

  showMessage(
    data.text,
    { isMemory: false }
  );

  await wait(
    MESSAGE_DURATION
  );

  hideMessage();

  await wait(300);

  exitCameraFocus();

  unlockCameraZoom();

  endUniverseFocus();

}

//----------------------------------
// WAIT
//----------------------------------

function wait(ms) {

  return new Promise(
    resolve => {

      setTimeout(
        resolve,
        ms
      );

    }
  );

}
