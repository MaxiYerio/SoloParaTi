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

const timeline = [

    //==================================================
    // PRIMER VERSO
    //==================================================

    { start: 10.30, end: 13.20, side: "left", text: "Sleep on me" },
    { start: 13.20, end: 16.48, side: "right", text: "Feel the rhythm in my chest" },
    { start: 16.48, end: 17.48, side: "right", text: "Just breathe" },
    { start: 18.00, end: 22.72, side: "left", text: "I will stay" },
    { start: 23.68, end: 26.40, side: "right", text: "So the lantern in your heart" },
    { start: 26.40, end: 27.20, side: "right", text: "won't fade" },

    //==================================================
    // PRIMER ESTRIBILLO
    //==================================================

    { start: 27.20, end: 30.22, side: "left", text: "The secrets you tell me" },
    { start: 30.36, end: 32.30, side: "right", text: "I'll take to my grave" },
    { start: 32.30, end: 34.78, side: "left", text: "There's bones in my closet" },
    { start: 35.34, end: 37.00, side: "right", text: "But you hang stuff anyway" },
    { start: 37.00, end: 39.74, side: "left", text: "And if you have nightmares" },
    { start: 40.46, end: 41.82, side: "right", text: "We'll dance on the bed" },
    { start: 41.82, end: 44.86, side: "left", text: "I know that you'll love me" },
    { start: 45.08, end: 46.04, side: "left", text: "love me" },
    { start: 46.04, end: 48.44, side: "right", text: "Even when I lose my head" },

    //==================================================
    // GUILLOTINE 1 Y 2
    //==================================================

    { start: 48.84, end: 49.44, side: "left", text: "Guillotine" },
    { start: 53.46, end: 54.68, side: "right", text: "Guillotine" },
    { start: 54.68, end: 58.18, side: "left", text: "Even when I lose my head" },
    { start: 58.22, end: 59.88, side: "right", text: "Guillotine" },

    //==================================================
    // VOCALIZACIONES UNIFICADAS
    // Entrada -> Subida con fade -> Bajada con fade e irse -> Siguiente
    //==================================================

    {
        type: "vocal",
        start: 0,
        side: "bottom",
        parts: [
            { text: "bum", time: 49.52 },
            { text: "bidity", time: 49.92 },
            { text: "dum", time: 50.42 },
            { text: "bum", time: 50.70 },
            { text: "buddy", time: 51.02 },
            { text: "bum", time: 51.82 },
            { text: "bum", time: 52.32 },
            { text: "bidity", time: 52.61 },
            { text: "bum", time: 52.89 },
            { text: "buddy", time: 52.93 },

            { text: "bum", time: 54.41 },
            { text: "bidity", time: 54.83 },
            { text: "bum", time: 55.32 },
            { text: "bum", time: 55.62 },

            { text: "bum", time: 59.32 },
            { text: "bidity", time: 59.72 },

            { text: "bum", time: 100.22 },
            { text: "bum", time: 100.53 },
            { text: "buddy", time: 100.83 },
            { text: "bum", time: 101.23 },
            { text: "bidity", time: 101.62 },
            { text: "bum", time: 102.03 },
            { text: "bum", time: 102.32 },
            { text: "buddy", time: 102.62 },
            { text: "bum", time: 103.09 },
            { text: "bum", time: 103.42 },
            { text: "bah", time: 103.83 },
            { text: "bum", time: 104.22 },
            { text: "bidity", time: 104.70 },
            { text: "bum", time: 105.11 },
            { text: "bum", time: 105.41 },
            { text: "buddy", time: 105.79 },
            { text: "bum", time: 106.12 },
            { text: "bidity", time: 106.53 },
            { text: "bum", time: 107.02 },
            { text: "bum", time: 107.33 },
            { text: "buddy", time: 107.65 },

            { text: "bum", time: 148.30 },
            { text: "bidity", time: 148.69 },
            { text: "dum", time: 149.18 },
            { text: "bum", time: 149.47 },
            { text: "buddy", time: 149.79 },
            { text: "bum", time: 150.19 },
            { text: "bidity", time: 150.61 },
            { text: "bum", time: 151.09 },
            { text: "bum", time: 151.39 },
            { text: "buddy", time: 151.69 },
            { text: "bum", time: 153.19 },
            { text: "bidity", time: 153.60 },
            { text: "bum", time: 154.09 },
            { text: "bum", time: 154.39 },

            { text: "bum", time: 158.09 },
            { text: "bidity", time: 158.51 },
            { text: "bum", time: 159.00 },
            { text: "bum", time: 159.30 },
            { text: "buddy", time: 159.59 },
            { text: "bum", time: 159.99 },
            { text: "bidity", time: 200.40 },
            { text: "bum", time: 200.80 },
            { text: "bum", time: 201.09 },
            { text: "buddy", time: 201.40 },
            { text: "bum", time: 201.87 },
            { text: "bum", time: 202.19 },
            { text: "bah", time: 202.60 },
            { text: "bum", time: 203.00 },
            { text: "bidity", time: 203.47 },
            { text: "bum", time: 203.89 },
            { text: "bum", time: 204.19 },
            { text: "buddy", time: 204.56 },
            { text: "bum", time: 204.89 },
            { text: "bidity", time: 205.30 },
            { text: "bum", time: 205.79 },
            { text: "bum", time: 206.09 },
            { text: "buddy", time: 206.40 }
        ]
    },

    //==================================================
    // GUILLOTINE 3 Y 4 / SEGUNDO VERSO Y ESTRIBILLO
    //==================================================

    { start: 99.88, end: 107.90, side: "left", text: "Even when I lose my head" },
    { start: 110.16, end: 116.42, side: "right", text: "Feel the rhythm of your heart and hips" },
    { start: 119.14, end: 121.64, side: "left", text: "I will pray" },
    { start: 121.94, end: 126.00, side: "right", text: "So the castle that we built won't give" },

    { start: 126.64, end: 128.98, side: "left", text: "The secrets you tell me" },
    { start: 129.42, end: 130.90, side: "right", text: "I'll take to my grave" },
    { start: 131.72, end: 133.68, side: "left", text: "There's bones in my closet" },
    { start: 134.30, end: 135.72, side: "right", text: "But you hang stuff anyway" },
    { start: 135.72, end: 138.50, side: "left", text: "And if you have nightmares" },
    { start: 139.02, end: 140.66, side: "right", text: "We'll dance on the bed" },
    { start: 140.66, end: 143.68, side: "left", text: "I know that you'll love me" },
    { start: 143.68, end: 144.86, side: "left", text: "love me" },
    { start: 144.86, end: 147.16, side: "right", text: "Even when I lose my head" },

    { start: 147.44, end: 148.08, side: "left", text: "Guillotine" },

    //==================================================
    // ÚLTIMO ESTRIBILLO Y OUTRO
    //==================================================

    { start: 161.00, end: 163.10, side: "left", text: "Guillotine" },
    { start: 163.10, end: 165.20, side: "right", text: "Guillotine" },
    { start: 165.20, end: 168.20, side: "left", text: "Even when I lose my head" },
    { start: 168.20, end: 170.30, side: "right", text: "Guillotine" },
    { start: 170.30, end: 172.40, side: "left", text: "Guillotine" },
    { start: 172.40, end: 175.40, side: "right", text: "Even when I lose my head" },
    { start: 175.40, end: 177.60, side: "left", text: "Guillotine" },
    { start: 177.60, end: 180.60, side: "right", text: "Even when I lose my head" },
    { start: 180.60, end: 182.70, side: "left", text: "Guillotine" },
    { start: 182.70, end: 184.80, side: "right", text: "Guillotine" },
    { start: 184.80, end: 188.00, side: "left", text: "Even when I lose my head" },

    { start: 215.76, end: 216.98, side: "left", text: "It's so amazing" },
    { start: 216.98, end: 219.94, side: "right", text: "You fill me up, you fill me up" },
    { start: 219.94, end: 222.08, side: "left", text: "You set my soul ablaze" },
    { start: 222.20, end: 223.84, side: "right", text: "You fill me up" },
    { start: 223.84, end: 226.52, side: "left", text: "You've been what I was about to do" },
    { start: 246.28, end: 247.84, side: "right", text: "You fill me up, you fill me up" },
    { start: 249.22, end: 251.20, side: "left", text: "You set my soul ablaze" },
    { start: 251.20, end: 253.92, side: "right", text: "You fill me up, you fill me up" },
    { start: 253.92, end: 257.62, side: "left", text: "You feel me up" },
    { start: 257.64, end: 258.74, side: "right", text: "you feel me up" },
    { start: 258.86, end: 260.86, side: "left", text: "You set my soul ablaze" },
    { start: 261.00, end: 265.68, side: "right", text: "You feel me up" }

];


//==================================================
// ESTADO
//==================================================

let lyricsLayer = null;

let activeElements = [];

let running = false;

const vocalStates = new Map();


//==================================================
// CREAR SISTEMA
//==================================================

export function createGuillotineLyrics() {

    lyricsLayer =
        document.createElement("div");

    lyricsLayer.id =
        "guillotine-lyrics-layer";

    lyricsLayer.className =
        "guillotine-lyrics-layer";

    lyricsLayer.setAttribute(
        "aria-hidden",
        "true"
    );

    const sceneContainer =
        document.getElementById("scene");

    if (sceneContainer) {

        sceneContainer.appendChild(
            lyricsLayer
        );

    }
    else {

        document.body.appendChild(
            lyricsLayer
        );

    }

    return {

        object: lyricsLayer,

        start() {

            running = true;

            clearElements();

            lyricsLayer.classList.add(
                "active"
            );

        },

        stop() {

            running = false;

            clearElements();

            lyricsLayer.classList.remove(
                "active"
            );

        },

        update(time) {

            if (!running) {
                return;
            }

            updateTimeline(
                time + GLOBAL_OFFSET
            );

        }

    };

}


//==================================================
// TIMELINE
//==================================================

function updateTimeline(time) {

    const visible = [];

    for (const item of timeline) {

        if (item.type === "vocal") {
            continue;
        }

        if (
            time >= item.start &&
            time < item.end
        ) {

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

        const exists =
            activeElements.find(
                element => element.data === item
            );

        if (!exists) {

            createElement(item);

        }

    }

    for (
        let i = activeElements.length - 1;
        i >= 0;
        i--
    ) {

        const element = activeElements[i];

        if (!visible.includes(element.data)) {

            removeElement(element);

        }

    }

}


//==================================================
// CREAR ELEMENTO NORMAL
//==================================================

function createElement(data) {

    const element =
        document.createElement("div");

    element.className =
        "guillotine-lyric";

    if (data.side === "left") {

        element.classList.add("lyrics-left");

    }
    else if (data.side === "right") {

        element.classList.add("lyrics-right");

    }
    else if (data.side === "bottom") {

        element.classList.add("lyrics-bottom");

    }

    element.textContent =
        data.text;

    lyricsLayer.appendChild(element);

    requestAnimationFrame(() => {

        element.classList.add("show");

    });

    activeElements.push({
        data,
        element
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

    const lastPart =
        data.parts[data.parts.length - 1];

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

    for (
        let i = 0;
        i < data.parts.length;
        i++
    ) {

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

    // Si pasó el tiempo desde que empezó la sílaba actual,
    // la hacemos bajar con fade antes de que llegue la siguiente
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

        const element =
            document.createElement("span");

        element.className =
            "guillotine-vocal-part";

        element.textContent =
            activePart.text;

        lyricsLayer.appendChild(element);

        requestAnimationFrame(() => {

            element.classList.add("show");

        });

        state.currentElement = element;

        // Programa la salida (bajada + fade) tras el ascenso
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

        exitVocalElement(state.currentElement);
        state.currentElement = null;

    }

    vocalStates.delete(data);

}


//==================================================
// ELIMINAR ELEMENTO NORMAL
//==================================================

function removeElement(element) {

    if (!element || !element.element) {
        return;
    }

    const domElement = element.element;

    domElement.classList.remove("show");
    domElement.classList.add("hide");

    setTimeout(() => {

        if (domElement.parentNode) {

            domElement.parentNode.removeChild(domElement);

        }

    }, 450);

    activeElements =
        activeElements.filter(item => item !== element);

}


//==================================================
// LIMPIAR TODO
//==================================================

function clearElements() {

    for (const element of activeElements) {

        if (element.element && element.element.parentNode) {

            element.element.parentNode.removeChild(element.element);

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