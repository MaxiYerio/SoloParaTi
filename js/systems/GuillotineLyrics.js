//--------------------------------------------------
// GUILLOTINE LYRICS
//--------------------------------------------------
//
// Letras independientes del mundo 3D.
// La posición depende de la pantalla,
// NO del núcleo ni de la cámara.
//
//--------------------------------------------------

const GLOBAL_OFFSET = 0;

const VOCAL_RISE_MS = 190;
const VOCAL_EXIT_MS = 220;
const LYRIC_EXIT_MS = 380;

// Callback opcional para reaccionar al cambio de energía del tema:
// recibe "intense" (37.94s) o "calm" (67.79s)
let onEnergyChangeCallback = null;
let currentEnergyMode = "calm";

const timeline = [

    //==================================================
    // PRIMER VERSO
    //==================================================

    { start: 9.75, end: 12.74, side: "left", text: "Sleep on me" },
    { start: 14.17, end: 15.78, side: "right", text: "Feel the rhythm in my" },
    { start: 16.13, end: 17.65, side: "right", text: "chest just breathe" },
    { start: 19.61, end: 22.49, side: "left", text: "I will stay" },
    { start: 23.70, end: 26.03, side: "right", text: "So the lantern in your heart" },
    { start: 26.33, end: 27.31, side: "right", text: "won't fade" },

    //==================================================
    // PRIMER ESTRIBILLO
    //==================================================

    { start: 27.98, end: 29.89, side: "left", text: "The secret you tell me" },
    { start: 30.37, end: 32.03, side: "right", text: "I'll take to my grave" },
    { start: 32.58, end: 34.57, side: "left", text: "There's bones in my closet" },
    { start: 35.34, end: 37.03, side: "right", text: "But you hang stuff anyway" },
    { start: 37.94, end: 39.86, side: "left", text: "And if you have nightmares", energy: "intense" },
    { start: 40.52, end: 42.00, side: "right", text: "We'll dance on the bed" },
    { start: 42.56, end: 44.65, side: "left", text: "I know that you love me" },
    { start: 45.05, end: 45.75, side: "left", text: "love me" },
    { start: 46.99, end: 47.97, side: "right", text: "Even when I lose my head" },

    //==================================================
    // GUILLOTINES Y VOCALIZACIONES (0:48.58 -> 1:07.79)
    //==================================================

    { start: 48.58, end: 49.55, side: "left", text: "Guillotine" },
    { start: 53.32, end: 54.40, side: "right", text: "Guillotine" },
    { start: 56.00, end: 57.82, side: "left", text: "Even when I lose my head" },
    { start: 58.18, end: 59.30, side: "right", text: "Guillotine" },
    { start: 63.02, end: 65.15, side: "left", text: "Guillotine" },
    { start: 65.63, end: 67.79, side: "right", text: "Even when I lose my head", energyAfterEnd: "calm" },

    {
        type: "vocal",
        start: 49.57,
        side: "bottom",
        parts: [
            { text: "bum", time: 49.57 },
            { text: "bidity", time: 50.05 },
            { text: "bum", time: 50.43 },
            { text: "bum", time: 50.72 },
            { text: "buddy", time: 51.00 },
            { text: "bum", time: 51.47 },
            { text: "bidity", time: 51.86 },
            { text: "bum", time: 52.35 },
            { text: "bum", time: 52.63 },
            { text: "buddy", time: 52.94 },

            { text: "bum", time: 54.44 },
            { text: "bidity", time: 54.85 },
            { text: "bum", time: 55.34 },
            { text: "bum", time: 55.64 },

            { text: "bum", time: 59.35 },
            { text: "bidity", time: 59.76 },
            { text: "bum", time: 60.24 },
            { text: "bum", time: 60.56 },
            { text: "buddy", time: 60.85 },
            { text: "bum", time: 61.24 },
            { text: "bidity", time: 61.63 },
            { text: "bum", time: 62.05 },
            { text: "bum", time: 62.35 },
            { text: "buddy", time: 62.66 },

            { text: "bum", time: 63.12 },
            { text: "bum", time: 63.45 },
            { text: "bah", time: 63.85 },
            { text: "bum", time: 64.25 },
            { text: "bidity", time: 64.72 },
            { text: "bum", time: 65.17 },
            { text: "bum", time: 65.45 },

            { text: "buddy", time: 65.81 },
            { text: "bum", time: 66.15 },
            { text: "bidity", time: 66.55 },
            { text: "bum", time: 67.06 },
            { text: "bum", time: 67.39 },
            { text: "buddy", time: 67.66 }
        ]
    },

    //==================================================
    // SEGUNDO VERSO Y COROS (1:08.73 -> 1:47.38)
    //==================================================

    { start: 68.73, end: 71.50, side: "left", text: "Kiss my lips" },
    { start: 72.83, end: 75.22, side: "right", text: "Feel the rhythm of your heart" },
    { start: 75.53, end: 76.39, side: "right", text: "and hips" },
    { start: 78.62, end: 81.25, side: "left", text: "I will pray" },
    { start: 82.49, end: 84.56, side: "right", text: "So the castle that we've built" },
    { start: 84.77, end: 85.73, side: "right", text: "won't cave" },

    { start: 86.59, end: 88.84, side: "left", text: "The secrets you tell me" },
    { start: 88.22, end: 90.32, side: "bottom", text: "secret you tell me" },
    { start: 89.13, end: 90.84, side: "right", text: "I'll take to my grave" },
    { start: 90.88, end: 93.09, side: "bottom", text: "take to my grave" },
    { start: 91.71, end: 93.52, side: "left", text: "There's bone in my closet" },
    { start: 93.92, end: 95.65, side: "right", text: "But you hang stuff anyway" },
    { start: 96.41, end: 98.69, side: "left", text: "And if you have nightmares" },
    { start: 98.95, end: 100.57, side: "right", text: "We'll dance on the bed" },
    { start: 101.73, end: 102.86, side: "left", text: "I know that you love me" },
    { start: 104.02, end: 104.52, side: "left", text: "love me" },
    { start: 105.00, end: 106.71, side: "right", text: "Even when I lose my head" },
    { start: 107.38, end: 108.60, side: "right", text: "Guillotine" }

];


//==================================================
// ESTADO
//==================================================

let lyricsLayer = null;
let activeElements = [];
let running = false;
let uidCounter = 0;

const vocalStates = new Map();


//==================================================
// HELPER DE ENERGÍA DEL NÚCLEO
//==================================================

export function setGuillotineEnergyListener(callback) {

    onEnergyChangeCallback = typeof callback === "function" ? callback : null;

}

function syncEnergyState(time) {

    let desiredMode = "calm";

    for (const item of timeline) {

        if (item.energy === "intense" && time >= item.start) {

            desiredMode = "intense";

        }

        if (item.energyAfterEnd === "calm" && time >= item.end) {

            desiredMode = "calm";

        }

    }

    if (desiredMode !== currentEnergyMode) {

        currentEnergyMode = desiredMode;

        if (onEnergyChangeCallback) {

            onEnergyChangeCallback(currentEnergyMode);

        }

    }

}


//==================================================
// CREAR SISTEMA
//==================================================

export function createGuillotineLyrics() {

    lyricsLayer = document.createElement("div");
    lyricsLayer.id = "guillotine-lyrics-layer";
    lyricsLayer.className = "guillotine-lyrics-layer";
    lyricsLayer.setAttribute("aria-hidden", "true");

    const sceneContainer = document.getElementById("scene");

    if (sceneContainer) {

        sceneContainer.appendChild(lyricsLayer);

    }
    else {

        document.body.appendChild(lyricsLayer);

    }

    return {

        object: lyricsLayer,

        start() {

            running = true;
            currentEnergyMode = "calm";
            clearElements();
            lyricsLayer.classList.add("active");

        },

        stop() {

            running = false;
            currentEnergyMode = "calm";
            clearElements();
            lyricsLayer.classList.remove("active");

        },

        update(time) {

            if (!running) {
                return;
            }

            updateTimeline(time + GLOBAL_OFFSET);

        }

    };

}


//==================================================
// TIMELINE
//==================================================

function updateTimeline(time) {

    syncEnergyState(time);

    const visible = [];

    for (const item of timeline) {

        if (item.type === "vocal") {
            continue;
        }

        if (time >= item.start && time < item.end) {

            visible.push(item);

        }

    }

    for (const item of timeline) {

        if (item.type !== "vocal") {
            continue;
        }

        updateVocal(item, time);

    }

    for (const item of visible) {

        const exists = activeElements.some(
            entry => entry.data === item && !entry.removing
        );

        if (!exists) {

            createElement(item);

        }

    }

    for (let i = activeElements.length - 1; i >= 0; i--) {

        const entry = activeElements[i];

        if (!entry.removing && !visible.includes(entry.data)) {

            removeElement(entry);

        }

    }

}


//==================================================
// CREAR ELEMENTO NORMAL
//==================================================

function createElement(data) {

    const element = document.createElement("div");
    element.className = "guillotine-lyric";

    if (data.side === "left") {

        element.classList.add("lyrics-left");

    }
    else if (data.side === "right") {

        element.classList.add("lyrics-right");

    }
    else if (data.side === "bottom") {

        element.classList.add("lyrics-bottom");

    }

    element.textContent = data.text;
    lyricsLayer.appendChild(element);

    requestAnimationFrame(() => {

        if (element.parentNode && element.dataset.removing !== "true") {

            element.classList.add("show");

        }

    });

    activeElements.push({
        id: ++uidCounter,
        data,
        element,
        removing: false
    });

}


//==================================================
// DISPARAR BAJADA + FADE DE UNA SÍLABA
//==================================================

function exitVocalElement(element) {

    if (!element || !element.parentNode) {
        return;
    }

    if (element.dataset.exiting === "true") {
        return;
    }

    element.dataset.exiting = "true";
    element.classList.remove("show");
    element.classList.add("hide");

    setTimeout(() => {

        if (element.parentNode) {

            element.parentNode.removeChild(element);

        }

    }, VOCAL_EXIT_MS);

}


//==================================================
// VOCALIZACIONES
//==================================================

function updateVocal(data, currentTime) {

    const lastPart = data.parts[data.parts.length - 1];

    if (
        currentTime < data.parts[0].time - 0.1 ||
        currentTime > lastPart.time + 0.8
    ) {

        clearVocal(data);
        return;

    }

    let state = vocalStates.get(data);

    if (!state) {

        state = {
            currentElement: null,
            currentIndex: -1,
            hideTimer: null
        };

        vocalStates.set(data, state);

    }

    let targetIndex = -1;

    for (let i = 0; i < data.parts.length; i++) {

        if (currentTime >= data.parts[i].time) {

            targetIndex = i;

        }
        else {

            break;

        }

    }

    if (targetIndex < 0) {
        return;
    }

    const activePart = data.parts[targetIndex];
    const elapsedSincePart = (currentTime - activePart.time) * 1000;

    if (
        targetIndex === state.currentIndex &&
        state.currentElement &&
        elapsedSincePart >= VOCAL_RISE_MS
    ) {

        exitVocalElement(state.currentElement);

    }

    if (targetIndex !== state.currentIndex) {

        if (state.hideTimer) {

            clearTimeout(state.hideTimer);
            state.hideTimer = null;

        }

        if (state.currentElement) {

            exitVocalElement(state.currentElement);
            state.currentElement = null;

        }

        state.currentIndex = targetIndex;

        const element = document.createElement("span");
        element.className = "guillotine-vocal-part";
        element.textContent = activePart.text;

        lyricsLayer.appendChild(element);

        requestAnimationFrame(() => {

            if (element.parentNode && element.dataset.exiting !== "true") {

                element.classList.add("show");

            }

        });

        state.currentElement = element;

        state.hideTimer = setTimeout(() => {

            exitVocalElement(element);

        }, VOCAL_RISE_MS);

    }

}


//==================================================
// LIMPIAR VOCAL
//==================================================

function clearVocal(data) {

    const state = vocalStates.get(data);

    if (!state) {
        return;
    }

    if (state.hideTimer) {

        clearTimeout(state.hideTimer);
        state.hideTimer = null;

    }

    if (state.currentElement) {

        const el = state.currentElement;
        state.currentElement = null;

        if (el.parentNode) {

            el.parentNode.removeChild(el);

        }

    }

    vocalStates.delete(data);

}


//==================================================
// ELIMINAR ELEMENTO NORMAL
//==================================================

function removeElement(entry) {

    if (!entry || !entry.element || entry.removing) {
        return;
    }

    entry.removing = true;
    const domElement = entry.element;
    domElement.dataset.removing = "true";

    domElement.classList.remove("show");
    domElement.classList.add("hide");

    setTimeout(() => {

        if (domElement.parentNode) {

            domElement.parentNode.removeChild(domElement);

        }

        activeElements = activeElements.filter(item => item.id !== entry.id);

    }, LYRIC_EXIT_MS);

}


//==================================================
// LIMPIAR TODO
//==================================================

function clearElements() {

    for (const entry of activeElements) {

        entry.removing = true;

        if (entry.element && entry.element.parentNode) {

            entry.element.parentNode.removeChild(entry.element);

        }

    }

    activeElements = [];

    for (const data of vocalStates.keys()) {

        clearVocal(data);

    }

}


//==================================================
// UPDATE EXTERNO
//==================================================

export function updateGuillotineLyrics() {

    // Gestionado desde GuillotineLyricsManager.js con el tiempo real del audio.

}