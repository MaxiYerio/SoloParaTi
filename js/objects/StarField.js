// js/objects/StarField.js

import * as THREE from "https://unpkg.com/three@0.179.1/build/three.module.js";
import { getAudioData } from "../music.js";

function createSoftStarTexture(isNebula = false) {
  const size = isNebula ? 128 : 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext("2d");
  const center = size / 2;
  const gradient = ctx.createRadialGradient(
    center,
    center,
    0,
    center,
    center,
    center
  );

  if (isNebula) {
    gradient.addColorStop(0.0, "rgba(233, 213, 255, 0.35)");
    gradient.addColorStop(0.35, "rgba(168, 85, 247, 0.16)");
    gradient.addColorStop(0.7, "rgba(124, 58, 237, 0.05)");
    gradient.addColorStop(1.0, "rgba(11, 5, 21, 0)");
  } else {
    gradient.addColorStop(0.0, "rgba(255, 255, 255, 1)");
    gradient.addColorStop(0.22, "rgba(243, 232, 255, 0.92)");
    gradient.addColorStop(0.55, "rgba(192, 132, 252, 0.32)");
    gradient.addColorStop(1.0, "rgba(124, 58, 237, 0)");
  }

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function createStarField(scene) {
  const group = new THREE.Group();

  const starTexture = createSoftStarTexture(false);
  const nebulaTexture = createSoftStarTexture(true);

  // Capa 1: polvo estelar lejano
  createLayer(group, {
    amount: 1900,
    size: 0.24,
    radius: 260,
    baseOpacity: 0.72,
    twinkleSpeed: 0.9,
    twinkleOffset: 0.0,
    rotSpeedY: 0.00004,
    rotSpeedX: 0.00001,
    texture: starTexture,
    palette: ["#ffffff", "#f8f8ff", "#efe9ff"]
  });

  // Capa 2: estrellas medias lavanda
  createLayer(group, {
    amount: 950,
    size: 0.42,
    radius: 190,
    baseOpacity: 0.88,
    twinkleSpeed: 1.45,
    twinkleOffset: 1.7,
    rotSpeedY: 0.00009,
    rotSpeedX: 0.000025,
    texture: starTexture,
    palette: ["#ffffff", "#e8d5ff", "#dcb8ff"]
  });

  // Capa 3: estrellas cercanas brillantes con destello
  createLayer(group, {
    amount: 380,
    size: 0.68,
    radius: 125,
    baseOpacity: 0.96,
    twinkleSpeed: 2.1,
    twinkleOffset: 3.4,
    rotSpeedY: 0.00015,
    rotSpeedX: 0.00004,
    texture: starTexture,
    palette: ["#ffffff", "#d8b4fe", "#c084fc", "#b987ff"]
  });

  // Capa 4: nebulosa cósmica suave de fondo
  createLayer(group, {
    amount: 65,
    size: 16.0,
    radius: 170,
    baseOpacity: 0.14,
    twinkleSpeed: 0.45,
    twinkleOffset: 2.1,
    rotSpeedY: -0.00005,
    rotSpeedX: 0.000015,
    texture: nebulaTexture,
    palette: ["#7c3aed", "#a855f7", "#b987ff"]
  });

  let elapsed = 0;

  return {
    object: group,

    fadeTarget: 1,

    fadeOut() {
      this.fadeTarget = 0.16;
    },

    fadeIn() {
      this.fadeTarget = 1;
    },

    update() {
      elapsed += 0.016;

      const audio = getAudioData ? getAudioData() : null;
      const trebleBoost = audio ? Math.min(audio.treble * 0.25, 0.22) : 0;

      group.children.forEach((layer) => {
        const {
          material,
          baseOpacity,
          baseSize,
          twinkleSpeed,
          twinkleOffset,
          rotSpeedY,
          rotSpeedX
        } = layer.userData;

        layer.rotation.y += rotSpeedY;
        layer.rotation.x += rotSpeedX;

        const wave = Math.sin(elapsed * twinkleSpeed + twinkleOffset);
        const twinkleFactor = 0.86 + wave * 0.14 + trebleBoost * 0.5;

        const desiredOpacity = Math.min(
          1,
          baseOpacity * this.fadeTarget * twinkleFactor
        );

        material.opacity += (desiredOpacity - material.opacity) * 0.06;
        material.size = baseSize * (1 + wave * 0.06 + trebleBoost * 0.35);
      });
    }
  };
}

function createLayer(group, config) {
  const {
    amount,
    size,
    radius,
    baseOpacity,
    twinkleSpeed,
    twinkleOffset,
    rotSpeedY,
    rotSpeedX,
    texture,
    palette
  } = config;

  const geometry = new THREE.BufferGeometry();
  const positions = [];
  const colors = [];

  for (let i = 0; i < amount; i++) {
    positions.push(
      (Math.random() - 0.5) * radius,
      (Math.random() - 0.5) * radius,
      (Math.random() - 0.5) * radius
    );

    const color = new THREE.Color(
      palette[Math.floor(Math.random() * palette.length)]
    );

    colors.push(color.r, color.g, color.b);
  }

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );

  geometry.setAttribute(
    "color",
    new THREE.Float32BufferAttribute(colors, 3)
  );

  const material = new THREE.PointsMaterial({
    size,
    map: texture,
    vertexColors: true,
    transparent: true,
    opacity: baseOpacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });

  const stars = new THREE.Points(geometry, material);

  stars.userData = {
    material,
    baseOpacity,
    baseSize: size,
    twinkleSpeed,
    twinkleOffset,
    rotSpeedY,
    rotSpeedX
  };

  group.add(stars);
}
