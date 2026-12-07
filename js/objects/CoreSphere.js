// js/objects/CoreSphere.js

import * as THREE from
    "https://unpkg.com/three@0.179.1/build/three.module.js";

import {
    initCoreColor,
    nextCoreColor
} from "../systems/CoreColorManager.js";

import {
    getAudioData
} from "../music.js";

let focus = false;
let guillotineMode = false;
let musicVisualizerMode = false;
let currentMood = "normal"; // "normal" | "calm" | "intense" | "travis" | "guitar" | "silence"

//--------------------------------------------------
// PALETA MUSICAL
//--------------------------------------------------

let musicColors = [];

let currentMusicColor = new THREE.Color();

let targetMusicColor = new THREE.Color();

const tempThreeColor = new THREE.Color();

let musicColorIndex = 0;

let musicColorTimer = 0;

const MUSIC_COLOR_CHANGE_TIME = 2.8;
const MUSIC_COLOR_SMOOTH = 0.035;

let lastMusicUpdate = performance.now();

//--------------------------------------------------
// COLOR ORIGINAL Y ESCENARIO GUILLOTINE
//--------------------------------------------------

let originalColor = new THREE.Color();

let hasMusicColor = false;

const GUILLOTINE_COLORS = [
    "#B987FF",
    "#FF3B9A",
    "#7C3AED"
];

const MOOD_PALETTES = {
    calm: ["#B987FF", "#7C3AED", "#9D4EDD"],
    intense: ["#FF3B9A", "#FF1E56", "#D946EF"],
    travis: ["#38BDF8", "#818CF8", "#C084FC"],
    guitar: ["#A78BFA", "#6366F1", "#E9D5FF"],
    silence: ["#7C3AED", "#4C1D95", "#A855F7"]
};


//--------------------------------------------------
// SHADER DEL NÚCLEO
//--------------------------------------------------

const vertexShader = `

    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {

        vNormal =
            normalize(
                normalMatrix * normal
            );

        vPosition =
            position;

        gl_Position =
            projectionMatrix *
            modelViewMatrix *
            vec4(position, 1.0);

    }

`;

const fragmentShader = `

    uniform vec3 uColor;
    uniform float uTime;
    uniform float uFocus;
    uniform float uMusicEnergy;

    varying vec3 vNormal;
    varying vec3 vPosition;

    float hash(vec3 p) {

        p = fract(
            p * 0.3183099 + 0.1
        );

        p *= 17.0;

        return fract(
            p.x *
            p.y *
            p.z *
            (p.x + p.y + p.z)
        );

    }

    float noise(vec3 p) {

        vec3 i =
            floor(p);

        vec3 f =
            fract(p);

        f =
            f *
            f *
            (3.0 - 2.0 * f);

        return mix(

            mix(
                mix(
                    hash(i),
                    hash(i + vec3(1,0,0)),
                    f.x
                ),
                mix(
                    hash(i + vec3(0,1,0)),
                    hash(i + vec3(1,1,0)),
                    f.x
                ),
                f.y
            ),

            mix(
                mix(
                    hash(i + vec3(0,0,1)),
                    hash(i + vec3(1,0,1)),
                    f.x
                ),
                mix(
                    hash(i + vec3(0,1,1)),
                    hash(i + vec3(1,1,1)),
                    f.x
                ),
                f.y
            ),

            f.z
        );

    }

    void main() {

        vec3 normal =
            normalize(vNormal);

        float fresnel =
            pow(
                1.0 -
                max(
                    dot(
                        normal,
                        vec3(0.0, 0.0, 1.0)
                    ),
                    0.0
                ),
                2.5
            );

        vec3 p =
            vPosition * 2.8;

        p.z += uTime * 0.12;

        float n1 =
            noise(
                p +
                vec3(
                    uTime * 0.08,
                    -uTime * 0.05,
                    0.0
                )
            );

        float n2 =
            noise(
                p * 2.2 -
                vec3(
                    uTime * 0.12,
                    uTime * 0.07,
                    0.0
                )
            );

        float energy =
            n1 * 0.65 +
            n2 * 0.35 +
            uMusicEnergy * 0.45;

        float energyMask =
            smoothstep(
                0.25,
                0.72,
                energy
            );

        vec3 baseColor =
            uColor;

        vec3 brightColor =
            mix(
                baseColor,
                vec3(1.0),
                0.42
            );

        vec3 finalColor =
            mix(
                baseColor * 0.35,
                brightColor,
                energyMask
            );

        finalColor +=
            brightColor *
            uMusicEnergy *
            0.35;

        finalColor +=
            baseColor *
            fresnel *
            (
                1.5 +
                uFocus * 1.5 +
                uMusicEnergy * 2.5
            );

        finalColor +=
            brightColor *
            energyMask *
            (
                0.12 +
                uMusicEnergy * 0.35
            );

        float alpha =
            0.72 +
            fresnel * 0.28 +
            uFocus * 0.12 +
            uMusicEnergy * 0.08;

        gl_FragColor =
            vec4(
                finalColor,
                alpha
            );

    }

`;


//--------------------------------------------------
// CREAR NÚCLEO
//--------------------------------------------------

export function createCoreSphere() {

    const group =
        new THREE.Group();

    const savedColor =
        initCoreColor();

    const color =
        new THREE.Color(savedColor);

    originalColor.copy(color);
    currentMusicColor.copy(color);
    targetMusicColor.copy(color);

    const sphereMaterial =
        new THREE.ShaderMaterial({

            uniforms: {

                uColor: {
                    value: color.clone()
                },

                uTime: {
                    value: 0
                },

                uFocus: {
                    value: 0
                },

                uMusicEnergy: {
                    value: 0
                }

            },

            vertexShader,
            fragmentShader,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.FrontSide

        });

    const sphere =
        new THREE.Mesh(
            new THREE.SphereGeometry(1.08, 36, 36),
            sphereMaterial
        );

    group.add(sphere);

    const glowMaterial =
        new THREE.MeshBasicMaterial({

            color: color.clone(),
            transparent: true,
            opacity: 0.08,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.BackSide

        });

    const glow =
        new THREE.Mesh(
            new THREE.SphereGeometry(1.35, 24, 24),
            glowMaterial
        );

    group.add(glow);

    const haloMaterial =
        new THREE.MeshBasicMaterial({

            color: color.clone(),
            transparent: true,
            opacity: 0.035,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.BackSide

        });

    const halo =
        new THREE.Mesh(
            new THREE.SphereGeometry(1.75, 24, 24),
            haloMaterial
        );

    group.add(halo);

    //--------------------------------------------------
    // ESCENARIO ESPACIAL GUILLOTINE (ANILLO ORBITAL)
    //--------------------------------------------------

    const stageRingGeometry =
        new THREE.TorusGeometry(2.15, 0.014, 12, 96);

    const stageRingMaterial =
        new THREE.MeshBasicMaterial({

            color: new THREE.Color("#FF3B9A"),
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false

        });

    const stageRing =
        new THREE.Mesh(
            stageRingGeometry,
            stageRingMaterial
        );

    stageRing.rotation.x = Math.PI * 0.36;
    group.add(stageRing);

    //--------------------------------------------------
    // PARTÍCULAS
    //--------------------------------------------------

    const particleCount = 72;

    const positions =
        new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {

        const angle =
            Math.random() * Math.PI * 2;

        const radius =
            1.25 + Math.random() * 0.75;

        const y =
            (Math.random() - 0.5) * 1.8;

        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = Math.sin(angle) * radius;

    }

    const particleGeometry =
        new THREE.BufferGeometry();

    particleGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
    );

    const particleMaterial =
        new THREE.PointsMaterial({

            color: color.clone(),
            size: 0.035,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending,
            depthWrite: false

        });

    const particles =
        new THREE.Points(
            particleGeometry,
            particleMaterial
        );

    group.add(particles);

    function applyColor(newColor) {

        if (newColor instanceof THREE.Color) {
            tempThreeColor.copy(newColor);
        } else {
            tempThreeColor.set(newColor);
        }

        sphereMaterial.uniforms.uColor.value.copy(tempThreeColor);
        glow.material.color.copy(tempThreeColor);
        halo.material.color.copy(tempThreeColor);
        particles.material.color.copy(tempThreeColor);
        stageRing.material.color.copy(tempThreeColor);

    }

    function setColor(newColor) {

        applyColor(newColor);
        originalColor.set(newColor);

    }

    function changeColor() {

        const newColor = nextCoreColor();

        setColor(newColor);
        currentMusicColor.copy(tempThreeColor);
        targetMusicColor.copy(tempThreeColor);

    }

    function setMusicColors(colors) {

        if (!Array.isArray(colors) || colors.length === 0) {
            return;
        }

        musicColors =
            colors.map(c => new THREE.Color(c));

        musicColorIndex = 0;
        musicColorTimer = 0;
        lastMusicUpdate = performance.now();
        hasMusicColor = true;

        currentMusicColor.copy(musicColors[0]);
        targetMusicColor.copy(musicColors[0]);

        applyColor(currentMusicColor);

    }

    function nextMusicColor() {

        if (musicColors.length <= 1) {
            return;
        }

        musicColorIndex++;

        if (musicColorIndex >= musicColors.length) {
            musicColorIndex = 0;
        }

        targetMusicColor.copy(musicColors[musicColorIndex]);

    }

    function resetMusicColors() {

        hasMusicColor = false;
        musicColors = [];
        musicColorIndex = 0;
        musicColorTimer = 0;

        targetMusicColor.copy(originalColor);
        currentMusicColor.copy(originalColor);

        applyColor(originalColor);

    }

    function setMood(mood) {

        currentMood = mood || "normal";

        if (!guillotineMode) {
            return;
        }

        const palette = MOOD_PALETTES[currentMood] || GUILLOTINE_COLORS;
        setMusicColors(palette);

    }

    function resetMood() {

        currentMood = "normal";
        resetMusicColors();

    }

    function update() {

        const time =
            performance.now() * 0.001;

        const audio =
            musicVisualizerMode
                ? getAudioData()
                : { bass: 0, mid: 0, treble: 0, overall: 0 };

        const bass = audio.bass;
        const mid = audio.mid;
        const treble = audio.treble;
        const overall = audio.overall;

        const bassBoom =
            Math.pow(bass, 1.35);

        const moodBoost =
            currentMood === "intense"
                ? 0.24
                : currentMood === "travis"
                    ? 0.14
                    : currentMood === "silence"
                        ? -0.20
                        : 0;

        const musicEnergy = Math.max(
            0,
            Math.min(
                1,
                bassBoom * 0.70 +
                mid * 0.20 +
                overall * 0.10 +
                moodBoost
            )
        );

        if (
            musicVisualizerMode &&
            hasMusicColor &&
            musicColors.length > 0
        ) {

            const now = performance.now();
            const deltaTime = (now - lastMusicUpdate) / 1000;
            lastMusicUpdate = now;
            musicColorTimer += deltaTime;

            const changeSpeed =
                currentMood === "intense"
                    ? MUSIC_COLOR_CHANGE_TIME * 0.65
                    : MUSIC_COLOR_CHANGE_TIME;

            if (musicColorTimer >= changeSpeed) {

                musicColorTimer = 0;
                nextMusicColor();

            }

            currentMusicColor.lerp(
                targetMusicColor,
                MUSIC_COLOR_SMOOTH
            );

            applyColor(currentMusicColor);

        }
        else {

            currentMusicColor.lerp(
                targetMusicColor,
                0.025
            );

            if (!hasMusicColor) {

                applyColor(currentMusicColor);

            }

        }

        sphereMaterial.uniforms.uTime.value = time;

        sphereMaterial.uniforms.uMusicEnergy.value +=
            (
                musicEnergy -
                sphereMaterial.uniforms.uMusicEnergy.value
            ) * 0.22;

        const targetFocus = focus ? 1 : 0;

        sphereMaterial.uniforms.uFocus.value +=
            (
                targetFocus -
                sphereMaterial.uniforms.uFocus.value
            ) * 0.06;

        const pulseSpeed =
            currentMood === "intense"
                ? 3.2
                : currentMood === "travis"
                    ? 2.3
                    : currentMood === "guitar"
                        ? 1.2
                        : focus
                            ? 1.4
                            : 1.8;

        const pulseAmount =
            currentMood === "silence"
                ? 0.005
                : focus
                    ? 0.045
                    : 0.018;

        const normalPulse =
            guillotineMode
                ? Math.sin(time * pulseSpeed) * (pulseAmount * 0.6)
                : Math.sin(time * pulseSpeed) * pulseAmount;

        const pulseScaleMultiplier =
            currentMood === "silence"
                ? 0.08
                : currentMood === "intense"
                    ? 0.52
                    : currentMood === "travis"
                        ? 0.46
                        : 0.42;

        const musicPulse =
            musicVisualizerMode
                ? bassBoom * (guillotineMode ? pulseScaleMultiplier : 0.34)
                : 0;

        sphere.scale.setScalar(1 + normalPulse + musicPulse);

        const targetGlow =
            currentMood === "silence"
                ? 1.02
                : guillotineMode
                    ? 1.34 + bassBoom * 0.22
                    : musicVisualizerMode
                        ? 1.04 + overall * 0.28 + bassBoom * 0.18
                        : focus
                            ? 1.16
                            : 1.04;

        glow.scale.x += (targetGlow - glow.scale.x) * 0.07;
        glow.scale.y += (targetGlow - glow.scale.y) * 0.07;
        glow.scale.z += (targetGlow - glow.scale.z) * 0.07;

        const targetHalo =
            currentMood === "silence"
                ? 1.0
                : guillotineMode
                    ? 1.30 + overall * 0.20
                    : musicVisualizerMode
                        ? 1.02 + overall * 0.18 + bassBoom * 0.14
                        : focus
                            ? 1.12
                            : 1.02;

        halo.scale.x += (targetHalo - halo.scale.x) * 0.06;
        halo.scale.y += (targetHalo - halo.scale.y) * 0.06;
        halo.scale.z += (targetHalo - halo.scale.z) * 0.06;

        const targetGlowOpacity =
            currentMood === "silence"
                ? 0.04
                : guillotineMode
                    ? 0.20 + bassBoom * 0.12
                    : musicVisualizerMode
                        ? 0.075 + overall * 0.09 + bassBoom * 0.10
                        : focus
                            ? 0.14
                            : 0.075;

        glow.material.opacity +=
            (targetGlowOpacity - glow.material.opacity) * 0.08;

        const targetHaloOpacity =
            currentMood === "silence"
                ? 0.02
                : guillotineMode
                    ? 0.11 + treble * 0.06
                    : musicVisualizerMode
                        ? 0.035 + overall * 0.04 + bassBoom * 0.055
                        : focus
                            ? 0.06
                            : 0.035;

        halo.material.opacity +=
            (targetHaloOpacity - halo.material.opacity) * 0.06;

        const targetRingOpacity =
            currentMood === "silence"
                ? 0.08
                : guillotineMode
                    ? 0.45 + bassBoom * 0.40
                    : 0;

        stageRing.material.opacity +=
            (targetRingOpacity - stageRing.material.opacity) * 0.08;

        const targetRingScale =
            guillotineMode
                ? 1 + bassBoom * 0.14
                : 0.85;

        stageRing.scale.setScalar(
            stageRing.scale.x + (targetRingScale - stageRing.scale.x) * 0.1
        );

        if (guillotineMode) {

            const ringSpeed =
                currentMood === "intense"
                    ? 0.008 + treble * 0.015
                    : currentMood === "silence"
                        ? 0.001
                        : 0.004 + treble * 0.01;

            stageRing.rotation.z += ringSpeed;
            stageRing.rotation.y += 0.002;

        }

        particles.rotation.y +=
            guillotineMode
                ? 0.005 + mid * 0.005
                : musicVisualizerMode
                    ? 0.001 + mid * 0.006 + bassBoom * 0.003
                    : focus
                        ? 0.0025
                        : 0.001;

        particles.rotation.x +=
            guillotineMode
                ? 0.0015 + treble * 0.002
                : musicVisualizerMode
                    ? 0.0004 + treble * 0.0025 + bassBoom * 0.001
                    : focus
                        ? 0.0025
                        : 0.0004;

        const targetParticleSize =
            currentMood === "silence"
                ? 0.022
                : musicVisualizerMode
                    ? 0.035 + bassBoom * 0.04 + treble * 0.025
                    : 0.035;

        particles.material.size +=
            (targetParticleSize - particles.material.size) * 0.12;

        const targetParticleOpacity =
            currentMood === "silence"
                ? 0.25
                : musicVisualizerMode
                    ? 0.7 + bassBoom * 0.25 + treble * 0.15
                    : 0.7;

        particles.material.opacity +=
            (targetParticleOpacity - particles.material.opacity) * 0.12;

        group.rotation.y +=
            focus
                ? 0.0015
                : musicVisualizerMode
                    ? 0.0005 + mid * 0.002
                    : 0.0005;

    }

    return {

        object: group,

        focus() {

            focus = true;

        },

        unfocus() {

            focus = false;

        },

        startGuillotine() {

            guillotineMode = true;
            currentMood = "calm";
            setMusicColors(GUILLOTINE_COLORS);

        },

        stopGuillotine() {

            guillotineMode = false;
            resetMood();

        },

        setMood,
        resetMood,

        startMusicVisualizer() {

            musicVisualizerMode = true;

        },

        stopMusicVisualizer() {

            musicVisualizerMode = false;

        },

        setMusicColors,
        resetMusicColors,
        changeColor,
        setColor,

        getColor() {

            return sphereMaterial
                .uniforms
                .uColor
                .value
                .getHex();

        },

        update

    };

}