// js/systems/InteractionManager.js

import {
  pinchZoom
} from "./CameraController.js";

import {
  isGuillotineActive,
  seekGuillotineBy
} from "../music.js";

import {
  SiteConfig
} from "../config/SiteConfig.js";

//--------------------------------------------------
// ESTADO DE ARRASTRE
//--------------------------------------------------

let isDragging = false;

let hasDragged = false;

//--------------------------------------------------
// POSICIÓN ANTERIOR
//--------------------------------------------------

let previousX = 0;

let previousY = 0;

//--------------------------------------------------
// VELOCIDAD
//--------------------------------------------------

let velocityX = 0;

let velocityY = 0;

//--------------------------------------------------
// ACUMULADOR DE SEEK EN GUILLOTINE
//--------------------------------------------------

let guillotineSeekAccumulator = 0;
let lastSeekFeedbackTime = 0;
let lastPortraitHintTime = 0;
let seekToastEl = null;
let seekToastHideTimer = null;

//--------------------------------------------------
// CONFIGURACIÓN
//--------------------------------------------------

const SENSITIVITY = 0.0022;
const GUILLOTINE_SENSITIVITY = 0.00055; // giro lento y controlado solo durante Guillotine
const GUILLOTINE_SEEK_PX_STEP = 38;
const FRICTION = 0.90;
const STOP_THRESHOLD = 0.00001;

//--------------------------------------------------
// DISTANCIA MÍNIMA
//--------------------------------------------------

const DRAG_THRESHOLD = 5;

//--------------------------------------------------
// AUTO ROTACIÓN
//--------------------------------------------------

const IDLE_DELAY = 6000;
const AUTO_SPEED = 0.00045;

//--------------------------------------------------
// ÚLTIMA INTERACCIÓN
//--------------------------------------------------

let lastInteraction = performance.now();

//--------------------------------------------------
// PINCH
//--------------------------------------------------

const activePointers = new Map();

let isPinching = false;

let previousPinchDistance = 0;

//--------------------------------------------------
// DETECCIÓN DE PANTALLA MÓVIL Y ORIENTACIÓN
//--------------------------------------------------

function isMobileDeviceViewport() {
  const w = window.innerWidth || document.documentElement.clientWidth || 0;
  const h = window.innerHeight || document.documentElement.clientHeight || 0;
  const smallSide = Math.min(w, h);
  const coarsePointer = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  return smallSide <= 768 || (coarsePointer && smallSide <= 900);
}

function isPortraitMobileNow() {
  const w = window.innerWidth || document.documentElement.clientWidth || 0;
  const h = window.innerHeight || document.documentElement.clientHeight || 0;
  if (!isMobileDeviceViewport()) {
    return false;
  }
  if (window.matchMedia && window.matchMedia("(orientation: portrait)").matches && w <= 768) {
    return h > w * 1.02;
  }
  return h > w * 1.04;
}

//--------------------------------------------------
// AVISO / PISTA VISUAL DE TIEMPO EN GUILLOTINE
//--------------------------------------------------

function ensureSeekToast() {
  if (seekToastEl) {
    return seekToastEl;
  }

  const el = document.createElement("div");
  el.id = "guillotine-seek-toast";
  el.className = "guillotine-seek-toast";
  document.body.appendChild(el);
  seekToastEl = el;
  return el;
}

export function showGuillotineSeekToast(message, durationMs = 2600) {
  const el = ensureSeekToast();
  el.textContent = message;
  el.classList.add("show");

  if (seekToastHideTimer) {
    clearTimeout(seekToastHideTimer);
  }

  seekToastHideTimer = setTimeout(() => {
    el.classList.remove("show");
  }, durationMs);
}

function formatTimeLabel(sec) {
  const total = Math.max(0, Math.floor(sec));
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

async function handleGuillotineHorizontalDrag(dx) {
  const now = performance.now();

  if (isPortraitMobileNow()) {
    if (now - lastPortraitHintTime > 2800) {
      lastPortraitHintTime = now;
      showGuillotineSeekToast(SiteConfig.guillotine.seekHintPortrait, 2600);
    }
    return;
  }

  guillotineSeekAccumulator += dx;

  if (Math.abs(guillotineSeekAccumulator) < GUILLOTINE_SEEK_PX_STEP) {
    return;
  }

  const direction = guillotineSeekAccumulator > 0 ? 1 : -1;
  guillotineSeekAccumulator = 0;

  const step = direction * SiteConfig.guillotine.seekStepSeconds;
  const updatedTime = await seekGuillotineBy(step);

  if (now - lastSeekFeedbackTime > 180) {
    lastSeekFeedbackTime = now;
    const arrow = direction > 0 ? "→" : "←";
    const actionLabel = direction > 0 ? "Adelantando" : "Retrocediendo";
    showGuillotineSeekToast(
      `${arrow} ${actionLabel} (${formatTimeLabel(updatedTime)})`,
      1350
    );
  }
}

//--------------------------------------------------
// ESTADO DEL CLICK
//--------------------------------------------------

export function wasDragging() {
  return hasDragged;
}

//--------------------------------------------------
// SETUP
//--------------------------------------------------

export function setupInteraction(target) {
  const canvas = document.querySelector("canvas");

  if (!canvas) {
    console.warn("[Interaction] Canvas no encontrado.");
    return;
  }

  canvas.style.touchAction = "none";
  if (canvas.parentElement) {
    canvas.parentElement.style.touchAction = "none";
  }

  canvas.addEventListener("pointerdown", startPointer, { passive: false });
  window.addEventListener("pointermove", movePointer, { passive: false });
  window.addEventListener("pointerup", endPointer);
  window.addEventListener("pointercancel", endPointer);

  function startPointer(e) {
    if (e.pointerType === "touch") {
      e.preventDefault();
    }

    activePointers.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY
    });

    if (activePointers.size >= 2) {
      startPinch();
      return;
    }

    isDragging = true;
    hasDragged = false;
    guillotineSeekAccumulator = 0;

    velocityX = 0;
    velocityY = 0;

    lastInteraction = performance.now();
    previousX = e.clientX;
    previousY = e.clientY;
  }

  function startPinch() {
    isPinching = true;
    hasDragged = true;
    guillotineSeekAccumulator = 0;

    velocityX = 0;
    velocityY = 0;

    previousPinchDistance = getPinchDistance();
    lastInteraction = performance.now();
  }

  function movePointer(e) {
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY
      });
    }

    if (activePointers.size >= 2) {
      if (e.cancelable) {
        e.preventDefault();
      }
      if (!isPinching) {
        startPinch();
      }

      const currentDistance = getPinchDistance();
      pinchZoom(previousPinchDistance, currentDistance);
      previousPinchDistance = currentDistance;
      lastInteraction = performance.now();
      return;
    }

    if (!isDragging) {
      return;
    }

    if (e.cancelable && e.pointerType === "touch") {
      e.preventDefault();
    }

    const dx = e.clientX - previousX;
    const dy = e.clientY - previousY;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance >= DRAG_THRESHOLD) {
      hasDragged = true;
    }

    previousX = e.clientX;
    previousY = e.clientY;
    lastInteraction = performance.now();

    const activeGuillotine = isGuillotineActive();
    const activeSensitivity = activeGuillotine
      ? GUILLOTINE_SENSITIVITY
      : SENSITIVITY;

    if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
      velocityX = dx * activeSensitivity;
      velocityY = dy * activeSensitivity;
    }

    target.rotation.y += velocityX;
    target.rotation.x += velocityY;

    if (activeGuillotine && Math.abs(dx) > 0.35) {
      handleGuillotineHorizontalDrag(dx);
    }
  }

  function endPointer(e) {
    activePointers.delete(e.pointerId);
    guillotineSeekAccumulator = 0;

    if (activePointers.size < 2) {
      if (isPinching) {
        isPinching = false;
        previousPinchDistance = 0;
        isDragging = false;
        velocityX = 0;
        velocityY = 0;
        lastInteraction = performance.now();
        return;
      }
    }

    if (activePointers.size === 0) {
      isDragging = false;
      lastInteraction = performance.now();
    }
  }

  function getPinchDistance() {
    const pointers = Array.from(activePointers.values());

    if (pointers.length < 2) {
      return 0;
    }

    const first = pointers[0];
    const second = pointers[1];
    const dx = first.x - second.x;
    const dy = first.y - second.y;

    return Math.sqrt(dx * dx + dy * dy);
  }

  function animate() {
    requestAnimationFrame(animate);

    if (isDragging || isPinching) {
      return;
    }

    const damping = isGuillotineActive() ? 0.82 : FRICTION;

    velocityX *= damping;
    velocityY *= damping;

    if (Math.abs(velocityX) < STOP_THRESHOLD) {
      velocityX = 0;
    }

    if (Math.abs(velocityY) < STOP_THRESHOLD) {
      velocityY = 0;
    }

    target.rotation.y += velocityX;
    target.rotation.x += velocityY;

    const idleTime = performance.now() - lastInteraction;

    if (
      idleTime > IDLE_DELAY &&
      velocityX === 0 &&
      velocityY === 0
    ) {
      target.rotation.y += AUTO_SPEED;
    }
  }

  animate();
}
