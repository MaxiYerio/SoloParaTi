// js/systems/GuillotineLyrics.js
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

// Listener de estado/energía del núcleo:
// "calm" | "intense" | "travis" | "guitar" | "silence" | "reset"
let onEnergyChangeCallback = null;
let onFinaleFinishCallback = null;
let currentMood = "calm";

//--------------------------------------------------
// HELPER DE VOCALIZACIONES (SIN SUBTÍTULO)
//--------------------------------------------------

function buildVocalBlock(parts) {
    return parts.map(p => ({
        text: p.text,
        es: "",
        time: p.time
    }));
}

//--------------------------------------------------
// MENSAJE FINAL Y CONTROL INTERACTIVO (DESDE 3:26.28)
//--------------------------------------------------

const FINALE_WINDOW = {
    start: 206.28,
    end: 216.13
};

const FINALE_BEATS = [
    {
        en: "Even when everything went quiet, I stayed on the line with you.",
        es: "Incluso cuando todo quedó en silencio, me quedé en la llamada con vos."
    },
    {
        en: "Three hours of breathing room when you finally got to rest.",
        es: "Tres horas de respiro cuando por fin pudiste descansar."
    },
    {
        en: "I wanted to be there for you, just like you were there for me.",
        es: "Yo quería estar ahí para ti, así como lo estuviste para mí"
    },
    {
        en: "Still right here, keeping watch over your light.",
        es: "Sigo acá mismo, cuidando tu luz."
    }
];

const timeline = [

    //==================================================
    // PRIMER VERSO
    //==================================================

    { start: 9.75, end: 12.74, side: "left", text: "Sleep on me", es: "Apoyate en mí" },
    { start: 14.17, end: 15.78, side: "right", text: "Feel the rhythm in my", es: "Sentí el ritmo en mi" },
    { start: 16.13, end: 17.65, side: "right", text: "chest just breathe", es: "pecho, solo respirá" },
    { start: 19.61, end: 22.49, side: "left", text: "I will stay", es: "Me voy a quedar" },
    { start: 23.70, end: 26.03, side: "right", text: "So the lantern in your heart", es: "Para que la linterna en tu corazón" },
    { start: 26.33, end: 27.31, side: "right", text: "won't fade", es: "no se apague" },

    //==================================================
    // PRIMER ESTRIBILLO
    //==================================================

    { start: 27.98, end: 29.89, side: "left", text: "The secret you tell me", es: "El secreto que me contás" },
    { start: 30.37, end: 32.03, side: "right", text: "I'll take to my grave", es: "Me lo llevo a la tumba" },
    { start: 32.58, end: 34.57, side: "left", text: "There's bones in my closet", es: "Hay huesos en mi placard" },
    { start: 35.34, end: 37.03, side: "right", text: "But you hang stuff anyway", es: "Pero igual colgás cosas ahí" },
    { start: 37.94, end: 39.86, side: "left", text: "And if you have nightmares", es: "Y si tenés pesadillas", moodAtStart: "intense" },
    { start: 40.52, end: 42.00, side: "right", text: "We'll dance on the bed", es: "Vamos a bailar en la cama" },
    { start: 42.56, end: 44.65, side: "left", text: "I know that you love me", es: "Sé que me amás" },
    { start: 45.05, end: 45.75, side: "left", text: "love me", es: "me amás" },
    { start: 46.28, end: 47.97, side: "right", text: "Even when I lose my head", es: "Incluso cuando pierdo la cabeza" },

    //==================================================
    // GUILLOTINES Y VOCALIZACIONES (0:48.58 -> 1:07.79)
    //==================================================

    { start: 48.58, end: 49.55, side: "left", text: "Guillotine", es: "Guillotina" },
    { start: 53.32, end: 54.40, side: "right", text: "Guillotine", es: "Guillotina" },
    { start: 56.00, end: 57.82, side: "left", text: "Even when I lose my head", es: "Incluso cuando pierdo la cabeza" },
    { start: 58.18, end: 59.30, side: "right", text: "Guillotine", es: "Guillotina" },
    { start: 63.02, end: 65.15, side: "left", text: "Guillotine", es: "Guillotina" },
    { start: 65.63, end: 67.79, side: "right", text: "Even when I lose my head", es: "Incluso cuando pierdo la cabeza", moodAtEnd: "calm" },

    {
        type: "vocal",
        start: 49.57,
        side: "bottom",
        parts: buildVocalBlock([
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
        ])
    },

    //==================================================
    // SEGUNDO VERSO Y COROS (1:08.73 -> 1:47.38)
    //==================================================

    { start: 68.73, end: 71.50, side: "left", text: "Kiss my lips", es: "Besá mis labios" },
    { start: 72.83, end: 75.22, side: "right", text: "Feel the rhythm of your heart", es: "Sentí el ritmo de tu corazón" },
    { start: 74.04, end: 76.39, side: "right", text: "and hips", es: "y tus caderas" },
    { start: 78.62, end: 81.25, side: "left", text: "I will pray", es: "Voy a rezar" },
    { start: 82.49, end: 84.56, side: "right", text: "So the castle that we've built", es: "Para que el castillo que construimos" },
    { start: 84.77, end: 85.73, side: "right", text: "won't cave", es: "no se derrumbe" },

    { start: 86.59, end: 88.84, side: "left", text: "The secrets you tell me", es: "Los secretos que me contás" },
    { start: 88.22, end: 90.32, side: "bottom", text: "secret you tell me", es: "secreto que me contás" },
    { start: 89.13, end: 90.84, side: "right", text: "I'll take to my grave", es: "Me los llevo a la tumba" },
    { start: 90.88, end: 93.09, side: "bottom", text: "take to my grave", es: "me los llevo a la tumba" },
    { start: 91.71, end: 93.52, side: "left", text: "There's bone in my closet", es: "Hay huesos en mi placard" },
    { start: 93.92, end: 95.65, side: "right", text: "But you hang stuff anyway", es: "Pero igual colgás cosas ahí" },
    { start: 96.41, end: 98.69, side: "left", text: "And if you have nightmares", es: "Y si tenés pesadillas" },
    { start: 98.95, end: 100.57, side: "right", text: "We'll dance on the bed", es: "Vamos a bailar en la cama" },
    { start: 101.14, end: 102.86, side: "left", text: "I know that you love me", es: "Sé que me amás" },
    { start: 103.64, end: 104.52, side: "left", text: "love me", es: "me amás" },
    { start: 105.00, end: 106.71, side: "right", text: "Even when I lose my head", es: "Incluso cuando pierdo la cabeza" },
    { start: 107.38, end: 108.25, side: "right", text: "Guillotine", es: "Guillotina" },

    //==================================================
    // SEGUNDO ESTRIBILLO Y VOCALIZACIONES (1:48.26 -> 2:06.55)
    //==================================================

    { start: 112.11, end: 113.20, side: "left", text: "Guillotine", es: "Guillotina" },
    { start: 114.84, end: 116.52, side: "left", text: "Even when I lose my head", es: "Incluso cuando pierdo la cabeza" },
    { start: 116.97, end: 118.08, side: "right", text: "Guillotine", es: "Guillotina" },
    { start: 121.84, end: 123.75, side: "left", text: "Guillotine", es: "Guillotina" },
    { start: 124.75, end: 126.55, side: "right", text: "Even when I lose my head", es: "Incluso cuando pierdo la cabeza", moodAtEnd: "travis" },

    {
        type: "vocal",
        start: 108.26,
        side: "bottom",
        parts: buildVocalBlock([
            { text: "bum", time: 108.26 },
            { text: "bidity", time: 108.71 },
            { text: "bum", time: 109.20 },
            { text: "bum", time: 109.51 },
            { text: "buddy", time: 109.79 },
            { text: "bum", time: 110.22 },
            { text: "bidity", time: 110.62 },
            { text: "bum", time: 111.11 },
            { text: "bum", time: 111.40 },
            { text: "buddy", time: 111.71 },

            { text: "bum", time: 113.22 },
            { text: "bidity", time: 113.59 },
            { text: "bum", time: 114.11 },
            { text: "bum", time: 114.42 },

            { text: "bum", time: 118.11 },
            { text: "bidity", time: 118.53 },
            { text: "bum", time: 119.00 },
            { text: "bum", time: 119.31 },
            { text: "buddy", time: 119.62 },
            { text: "bum", time: 120.02 },
            { text: "bidity", time: 120.32 },
            { text: "bum", time: 120.82 },
            { text: "bum", time: 121.11 },
            { text: "buddy", time: 121.42 },

            { text: "bum", time: 121.88 },
            { text: "bum", time: 122.22 },
            { text: "bah", time: 122.62 },
            { text: "bum", time: 123.02 },
            { text: "bidity", time: 123.48 },
            { text: "bum", time: 123.91 },
            { text: "bum", time: 124.22 },

            { text: "buddy", time: 124.55 },
            { text: "bum", time: 124.91 },
            { text: "bidity", time: 125.31 },
            { text: "bum", time: 125.82 },
            { text: "bum", time: 126.14 },
            { text: "buddy", time: 126.42 }
        ])
    },

    //==================================================
    // TRAVIS MENDES (2:07.75 -> 2:26.08)
    //==================================================

    { start: 127.75, end: 128.66, side: "left", text: "You fill me up", es: "Me llenás" },
    { start: 128.91, end: 130.04, side: "right", text: "you fill me up", es: "me llenás" },
    { start: 130.46, end: 132.13, side: "left", text: "You set my soul ablaze", es: "Encendés mi alma" },
    { start: 132.64, end: 133.64, side: "right", text: "you fill me up", es: "me llenás" },
    { start: 133.75, end: 134.97, side: "left", text: "you fill me up", es: "me llenás" },
    { start: 135.02, end: 136.88, side: "right", text: "Your love is so amazing", es: "Tu amor es tan increíble" },
    { start: 137.51, end: 138.59, side: "left", text: "you fill me up", es: "me llenás" },
    { start: 138.66, end: 139.84, side: "right", text: "you fill me up", es: "me llenás" },
    { start: 139.91, end: 141.71, side: "left", text: "You set my soul ablaze", es: "Encendés mi alma" },
    { start: 142.35, end: 143.57, side: "right", text: "You fill me up", es: "Me llenás" },
    { start: 144.15, end: 146.08, side: "left", text: "even when I lose my head", es: "incluso cuando pierdo la cabeza" },

    //==================================================
    // REGRESO ENERGÉTICO DE JON BELLION Y GUITARRA (2:26.57 -> 3:06.37)
    //==================================================

    { start: 146.57, end: 147.50, side: "left", text: "Guillotine", es: "Guillotina", moodAtStart: "intense" },
    { start: 151.35, end: 152.40, side: "right", text: "Guillotine", es: "Guillotina" },
    { start: 153.93, end: 156.15, side: "left", text: "Even when I lose my head", es: "Incluso cuando pierdo la cabeza" },
    { start: 156.26, end: 157.20, side: "right", text: "Guillotine", es: "Guillotina" },
    { start: 161.11, end: 162.05, side: "left", text: "Guillotine", es: "Guillotina" },
    { start: 163.80, end: 166.44, side: "left", text: "Even when I lose my head", es: "Incluso cuando pierdo la cabeza", moodAtEnd: "guitar" },

    {
        type: "vocal",
        start: 147.55,
        side: "bottom",
        parts: buildVocalBlock([
            { text: "bum", time: 147.55 },
            { text: "bidity", time: 148.02 },
            { text: "bum", time: 148.46 },
            { text: "bum", time: 148.71 },
            { text: "buddy", time: 149.06 },
            { text: "bum", time: 149.44 },
            { text: "bidity", time: 149.86 },
            { text: "bum", time: 150.35 },
            { text: "bum", time: 150.64 },
            { text: "buddy", time: 150.93 },

            { text: "bum", time: 152.46 },
            { text: "bidity", time: 152.86 },
            { text: "bum", time: 153.33 },
            { text: "bum", time: 153.64 },

            { text: "bum", time: 153.64 },
            { text: "buddy", time: 154.00 },
            { text: "bum", time: 154.35 },
            { text: "bidity", time: 154.75 },
            { text: "bum", time: 155.26 },
            { text: "bum", time: 155.53 },
            { text: "buddy", time: 155.86 },

            { text: "bum", time: 157.24 },
            { text: "bidity", time: 157.68 },
            { text: "bum", time: 158.13 },
            { text: "bum", time: 158.46 },
            { text: "buddy", time: 158.75 },
            { text: "bum", time: 159.15 },
            { text: "bidity", time: 159.55 },
            { text: "bum", time: 160.04 },
            { text: "bum", time: 160.35 },
            { text: "buddy", time: 160.66 },

            { text: "bum", time: 161.12 },
            { text: "bum", time: 161.46 },
            { text: "bah", time: 161.84 },
            { text: "bum", time: 162.26 },
            { text: "bidity", time: 162.66 },
            { text: "bum", time: 163.15 },
            { text: "bum", time: 163.44 },

            { text: "buddy", time: 163.82 },
            { text: "bum", time: 164.15 },
            { text: "bidity", time: 164.55 },
            { text: "bum", time: 165.06 },
            { text: "bum", time: 165.35 },
            { text: "buddy", time: 165.66 }
        ])
    },

    { start: 171.13, end: 173.20, side: "left", text: "Guillotine", es: "Guillotina" },
    { start: 173.40, end: 175.73, side: "right", text: "Even when I lose my head", es: "Incluso cuando pierdo la cabeza" },
    { start: 175.86, end: 177.11, side: "left", text: "Guillotine", es: "Guillotina" },
    { start: 180.66, end: 182.59, side: "right", text: "Guillotine", es: "Guillotina" },
    { start: 183.31, end: 186.08, side: "left", text: "Even when I lose my head", es: "Incluso cuando pierdo la cabeza", moodAtEnd: "intense" },

    //==================================================
    // CIERRE CON CORO (3:06.66 -> 3:24.84)
    //==================================================

    { start: 186.66, end: 187.71, side: "left", text: "You fill me up", es: "Me llenás" },
    { start: 187.77, end: 188.91, side: "right", text: "you fill me up", es: "me llenás" },
    { start: 188.95, end: 190.82, side: "left", text: "You set my soul ablaze", es: "Encendés mi alma" },
    { start: 191.42, end: 192.51, side: "right", text: "you fill me up", es: "me llenás" },
    { start: 192.52, end: 193.55, side: "left", text: "you fill me up", es: "me llenás" },
    { start: 193.00, end: 195.15, side: "bottom", text: "even when i lose my head", es: "incluso cuando pierdo la cabeza" },
    { start: 193.71, end: 195.86, side: "right", text: "Your love is so amazing", es: "Tu amor es tan increíble" },
    { start: 196.22, end: 197.20, side: "left", text: "you fill me up", es: "me llenás" },
    { start: 197.31, end: 198.50, side: "right", text: "you fill me up", es: "me llenás" },
    { start: 198.55, end: 200.37, side: "left", text: "You set my soul ablaze", es: "Encendés mi alma" },
    { start: 201.13, end: 202.22, side: "right", text: "You fill me up", es: "Me llenás" },
    { start: 202.71, end: 204.84, side: "left", text: "even when I lose my head", es: "incluso cuando pierdo la cabeza" }

];


//==================================================
// ESTADO
//==================================================

let lyricsLayer = null;
let activeElements = [];
let running = false;
let audioEnded = false;
let uidCounter = 0;

// Estado del control final (inicia en 3:26.28 y permanece hasta Finalizar)
let finaleCard = null;
let finaleEnEl = null;
let finaleEsEl = null;
let finaleDotsEl = null;
let finaleIndex = 0;
let finaleActive = false;
let rippleEl = null;
let lastFrameTime = performance.now();
let lastMoodTime = -1;

const vocalStates = new Map();
const pendingTimeouts = new Set();


//==================================================
// HELPER DE TIMERS SEGUROS (EVITA FUGAS)
//==================================================

function scheduleTimeout(fn, delayMs) {

    const id = setTimeout(() => {

        pendingTimeouts.delete(id);
        fn();

    }, delayMs);

    pendingTimeouts.add(id);
    return id;

}

function clearAllScheduledTimeouts() {

    for (const id of pendingTimeouts) {

        clearTimeout(id);

    }

    pendingTimeouts.clear();

}


//==================================================
// HELPER DE ENERGÍA / ESTADO DEL NÚCLEO
//==================================================

export function setGuillotineEnergyListener(callback) {

    onEnergyChangeCallback = typeof callback === "function" ? callback : null;

}

export function setGuillotineFinaleFinishListener(callback) {

    onFinaleFinishCallback = typeof callback === "function" ? callback : null;

}

function emitMood(nextMood) {

    if (nextMood === currentMood) {
        return;
    }

    currentMood = nextMood;

    if (onEnergyChangeCallback) {

        onEnergyChangeCallback(currentMood);

    }

}

function syncMoodState(time) {

    if (Math.abs(time - lastMoodTime) < 0.08) {
        return;
    }

    lastMoodTime = time;

    if (finaleActive || audioEnded || time >= FINALE_WINDOW.start) {

        emitMood("silence");
        return;

    }

    let desiredMood = "calm";

    for (let i = 0; i < timeline.length; i++) {

        const item = timeline[i];

        if (item.moodAtStart && time >= item.start) {

            desiredMood = item.moodAtStart;

        }

        if (item.moodAtEnd && time >= item.end) {

            desiredMood = item.moodAtEnd;

        }

    }

    emitMood(desiredMood);

}


//==================================================
// HELPER DE CONTENIDO BILINGÜE (SIN RECREAR DOM)
//==================================================

function setBilingualContent(element, englishText, spanishText) {

    let enSpan = element.querySelector(".lyric-en");
    let esSpan = element.querySelector(".lyric-es");

    if (!enSpan) {

        enSpan = document.createElement("span");
        enSpan.className = "lyric-en";
        element.appendChild(enSpan);

    }

    enSpan.textContent = englishText;

    if (spanishText) {

        if (!esSpan) {

            esSpan = document.createElement("span");
            esSpan.className = "lyric-es";
            element.appendChild(esSpan);

        }

        esSpan.textContent = spanishText;
        esSpan.style.display = "";

    }
    else if (esSpan) {

        esSpan.textContent = "";
        esSpan.style.display = "none";

    }

}


//==================================================
// MENÚ / CONTROL INTERACTIVO DEL FINAL
//==================================================

function ensureRippleElement() {

    if (rippleEl || !lyricsLayer) {
        return;
    }

    rippleEl = document.createElement("div");
    rippleEl.className = "guillotine-heartbeat-pulse";
    lyricsLayer.appendChild(rippleEl);

}

function triggerPulseAt(clientX, clientY) {

    ensureRippleElement();

    if (!rippleEl) {
        return;
    }

    const x = typeof clientX === "number" ? clientX : window.innerWidth * 0.5;
    const y = typeof clientY === "number" ? clientY : window.innerHeight * 0.5;

    rippleEl.classList.remove("expand");
    rippleEl.style.transform = `translate3d(${x - 12}px, ${y - 12}px, 0) scale(0.3)`;
    rippleEl.style.opacity = "0.85";

    requestAnimationFrame(() => {

        if (!rippleEl) {
            return;
        }

        rippleEl.classList.add("expand");
        rippleEl.style.transform = `translate3d(${x - 12}px, ${y - 12}px, 0) scale(4.6)`;
        rippleEl.style.opacity = "0";

    });

}

function finishFinaleAndReturn() {

    finaleActive = false;
    audioEnded = false;
    running = false;
    currentMood = "reset";
    lastMoodTime = -1;

    document.body.classList.remove("guillotine-focus-active");
    clearElements(true);

    if (lyricsLayer) {
        lyricsLayer.classList.remove("active");
    }

    if (onEnergyChangeCallback) {
        onEnergyChangeCallback("reset");
    }

    if (onFinaleFinishCallback) {
        onFinaleFinishCallback();
    }

}

function ensureFinaleCard() {

    if (finaleCard || !lyricsLayer) {
        return;
    }

    finaleCard = document.createElement("div");
    finaleCard.className = "guillotine-finale-card";

    finaleEnEl = document.createElement("span");
    finaleEnEl.className = "finale-en";

    finaleEsEl = document.createElement("span");
    finaleEsEl.className = "finale-es";

    finaleDotsEl = document.createElement("div");
    finaleDotsEl.className = "finale-dots";

    for (let i = 0; i < FINALE_BEATS.length; i++) {

        const dot = document.createElement("span");
        dot.className = "finale-dot";
        finaleDotsEl.appendChild(dot);

    }

    const menuBar = document.createElement("div");
    menuBar.className = "finale-menu";

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "finale-btn";
    prevBtn.textContent = "← Anterior";
    prevBtn.addEventListener("click", (e) => {

        e.stopPropagation();
        stepFinaleBeat(-1, e.clientX, e.clientY);

    });

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "finale-btn finale-btn-primary";
    nextBtn.textContent = "Cambiar frase →";
    nextBtn.addEventListener("click", (e) => {

        e.stopPropagation();
        stepFinaleBeat(1, e.clientX, e.clientY);

    });

    const finishBtn = document.createElement("button");
    finishBtn.type = "button";
    finishBtn.className = "finale-btn finale-btn-finish";
    finishBtn.textContent = "Finalizar";
    finishBtn.addEventListener("click", (e) => {

        e.stopPropagation();
        finishFinaleAndReturn();

    });

    menuBar.appendChild(prevBtn);
    menuBar.appendChild(nextBtn);
    menuBar.appendChild(finishBtn);

    finaleCard.appendChild(finaleEnEl);
    finaleCard.appendChild(finaleEsEl);
    finaleCard.appendChild(finaleDotsEl);
    finaleCard.appendChild(menuBar);

    lyricsLayer.appendChild(finaleCard);

}

function renderFinaleBeat(index) {

    if (!finaleCard) {
        return;
    }

    const len = FINALE_BEATS.length;
    finaleIndex = ((index % len) + len) % len;

    const beat = FINALE_BEATS[finaleIndex];
    finaleEnEl.textContent = beat.en;
    finaleEsEl.textContent = beat.es;

    const dots = finaleDotsEl ? finaleDotsEl.children : [];

    for (let i = 0; i < dots.length; i++) {

        if (i === finaleIndex) {

            dots[i].classList.add("lit");

        }
        else {

            dots[i].classList.remove("lit");

        }

    }

}

function stepFinaleBeat(delta, clientX, clientY) {

    if (!finaleActive) {
        return;
    }

    renderFinaleBeat(finaleIndex + delta);
    triggerPulseAt(clientX, clientY);

}

function handleScenePulse(event) {

    if (!finaleActive) {
        return;
    }

    if (event.target && event.target.closest && event.target.closest(".finale-menu")) {
        return;
    }

    stepFinaleBeat(1, event.clientX, event.clientY);

}

function openFinaleCard() {

    if (finaleActive) {
        return;
    }

    finaleActive = true;
    finaleIndex = 0;
    ensureFinaleCard();
    renderFinaleBeat(0);
    emitMood("silence");

    requestAnimationFrame(() => {

        if (finaleCard && finaleActive) {

            finaleCard.classList.add("show");

        }

    });

}

function updateFinaleWindow(time) {

    if ((time >= FINALE_WINDOW.start || audioEnded) && !finaleActive) {

        openFinaleCard();

    }

}

function hideFinaleCard() {

    finaleActive = false;

    if (!finaleCard) {
        return;
    }

    finaleCard.classList.remove("show");
    finaleCard.classList.add("hide");

    const ref = finaleCard;
    finaleCard = null;
    finaleEnEl = null;
    finaleEsEl = null;
    finaleDotsEl = null;

    scheduleTimeout(() => {

        if (ref && ref.parentNode) {

            ref.parentNode.removeChild(ref);

        }

    }, LYRIC_EXIT_MS);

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

    window.addEventListener("pointerdown", handleScenePulse, { passive: true });

    return {

        object: lyricsLayer,

        start() {

            running = true;
            audioEnded = false;
            currentMood = "calm";
            lastMoodTime = -1;
            finaleIndex = 0;
            lastFrameTime = performance.now();
            clearElements(true);
            document.body.classList.add("guillotine-focus-active");
            lyricsLayer.classList.add("active");

            if (onEnergyChangeCallback) {

                onEnergyChangeCallback("calm");

            }

        },

        // Cuando termina el .mp3, NO cerramos la carta: dejamos la carta fija
        // y todo detenido/tranquilo hasta que ella presione "Finalizar".
        onAudioEnded() {

            audioEnded = true;
            running = false;
            openFinaleCard();

        },

        stop() {

            finishFinaleAndReturn();

        },

        update(time) {

            if (finaleActive || audioEnded) {

                // Limpiar cualquier letra normal restante y mantener el silencio pacífico
                for (let i = activeElements.length - 1; i >= 0; i--) {

                    const entry = activeElements[i];

                    if (!entry.removing) {

                        removeElement(entry);

                    }

                }

                for (const data of vocalStates.keys()) {

                    clearVocal(data);

                }

                emitMood("silence");
                return;

            }

            if (!running) {
                return;
            }

            const now = performance.now();
            const dtMs = now - lastFrameTime;
            lastFrameTime = now;

            if (dtMs < 14) {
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

    syncMoodState(time);
    updateFinaleWindow(time);

    if (finaleActive) {

        for (let i = activeElements.length - 1; i >= 0; i--) {

            const entry = activeElements[i];

            if (!entry.removing) {

                removeElement(entry);

            }

        }

        for (const data of vocalStates.keys()) {

            clearVocal(data);

        }

        return;

    }

    const visible = [];

    for (let i = 0; i < timeline.length; i++) {

        const item = timeline[i];

        if (item.type === "vocal") {
            continue;
        }

        if (time >= item.start && time < item.end) {

            visible.push(item);

        }

    }

    for (let i = 0; i < timeline.length; i++) {

        const item = timeline[i];

        if (item.type !== "vocal") {
            continue;
        }

        updateVocal(item, time);

    }

    for (let i = 0; i < visible.length; i++) {

        const item = visible[i];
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

    setBilingualContent(element, data.text, data.es);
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

    scheduleTimeout(() => {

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
            pendingTimeouts.delete(state.hideTimer);
            state.hideTimer = null;

        }

        if (state.currentElement) {

            exitVocalElement(state.currentElement);
            state.currentElement = null;

        }

        state.currentIndex = targetIndex;

        const element = document.createElement("div");
        element.className = "guillotine-vocal-part";
        setBilingualContent(element, activePart.text, activePart.es);

        lyricsLayer.appendChild(element);

        requestAnimationFrame(() => {

            if (element.parentNode && element.dataset.exiting !== "true") {

                element.classList.add("show");

            }

        });

        state.currentElement = element;

        state.hideTimer = scheduleTimeout(() => {

            state.hideTimer = null;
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
        pendingTimeouts.delete(state.hideTimer);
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

    scheduleTimeout(() => {

        if (domElement.parentNode) {

            domElement.parentNode.removeChild(domElement);

        }

        activeElements = activeElements.filter(item => item.id !== entry.id);

    }, LYRIC_EXIT_MS);

}


//==================================================
// LIMPIAR TODO
//==================================================

function clearElements(forceHideFinale = false) {

    clearAllScheduledTimeouts();

    if (forceHideFinale) {
        hideFinaleCard();
    }

    if (rippleEl && rippleEl.parentNode) {

        rippleEl.parentNode.removeChild(rippleEl);

    }

    rippleEl = null;

    for (let i = 0; i < activeElements.length; i++) {

        const entry = activeElements[i];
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