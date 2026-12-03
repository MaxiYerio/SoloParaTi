//--------------------------------------------------
// CONFIGURACIÓN
//--------------------------------------------------

const MUSIC_FOLDER = "./assets/audio/";

const FADE_TIME = 1800;


//--------------------------------------------------
// AUDIO BASE
//--------------------------------------------------

const chihiro = new Audio(
    MUSIC_FOLDER + "chihiro.mp3"
);

chihiro.loop = true;
chihiro.volume = 0;


//--------------------------------------------------
// GUILLOTINE
//--------------------------------------------------

const guillotine = new Audio(
    MUSIC_FOLDER + "guillotine.mp3"
);

guillotine.loop = false;
guillotine.volume = 0;


//--------------------------------------------------
// AUDIO CONTEXT
//--------------------------------------------------

let audioContext = null;
let analyser = null;


//--------------------------------------------------
// SOURCES
//--------------------------------------------------

let chihiroSource = null;
let guillotineSource = null;
let currentSongSource = null;


//--------------------------------------------------
// ESTADO DEL ANALIZADOR
//--------------------------------------------------

const audioData = {

    bass: 0,
    mid: 0,
    treble: 0,
    overall: 0

};


//--------------------------------------------------
// ESTADO MUSICAL
//--------------------------------------------------

let currentSong = null;

let guillotinePlaying = false;

let guillotineStarting = false;

let fadeAnimation = null;


//--------------------------------------------------
// INICIALIZAR AUDIO CONTEXT
//--------------------------------------------------

function initAudioAnalyzer() {

    if (audioContext) {
        return;
    }

    const AudioContext =
        window.AudioContext ||
        window.webkitAudioContext;

    audioContext =
        new AudioContext();

    analyser =
        audioContext.createAnalyser();

    analyser.fftSize = 512;

    analyser.smoothingTimeConstant =
        0.68;

    analyser.connect(
        audioContext.destination
    );

    console.log(
        "[Music] Audio analyzer iniciado"
    );

}


//--------------------------------------------------
// CONECTAR CHIHIRO
//--------------------------------------------------

function connectChihiroToAnalyzer() {

    initAudioAnalyzer();

    if (chihiroSource) {
        return;
    }

    chihiroSource =
        audioContext.createMediaElementSource(
            chihiro
        );

    chihiroSource.connect(
        analyser
    );

}


//--------------------------------------------------
// CONECTAR GUILLOTINE
//--------------------------------------------------

function connectGuillotineToAnalyzer() {

    initAudioAnalyzer();

    if (guillotineSource) {
        return;
    }

    guillotineSource =
        audioContext.createMediaElementSource(
            guillotine
        );

    guillotineSource.connect(
        analyser
    );

}


//--------------------------------------------------
// CONECTAR CANCIÓN
//--------------------------------------------------

function connectSongToAnalyzer(song) {

    initAudioAnalyzer();

    const source =
        audioContext.createMediaElementSource(
            song
        );

    source.connect(
        analyser
    );

    currentSongSource =
        source;

}


//--------------------------------------------------
// RESET AUDIO DATA
//--------------------------------------------------

function resetAudioData() {

    audioData.bass = 0;
    audioData.mid = 0;
    audioData.treble = 0;
    audioData.overall = 0;

}


//--------------------------------------------------
// ACTUALIZAR ANALIZADOR
//--------------------------------------------------

function updateAudioData() {

    if (!analyser) {

        audioData.bass *= 0.82;
        audioData.mid *= 0.86;
        audioData.treble *= 0.86;
        audioData.overall *= 0.86;

        return;

    }

    const hasAudio =
        (
            currentSong &&
            !currentSong.paused
        ) ||
        !guillotine.paused ||
        !chihiro.paused;

    if (!hasAudio) {

        audioData.bass *= 0.82;
        audioData.mid *= 0.86;
        audioData.treble *= 0.86;
        audioData.overall *= 0.86;

        return;

    }

    const bufferLength =
        analyser.frequencyBinCount;

    const frequencies =
        new Uint8Array(
            bufferLength
        );

    analyser.getByteFrequencyData(
        frequencies
    );

    let bass = 0;
    let mid = 0;
    let treble = 0;

    let bassCount = 0;
    let midCount = 0;
    let trebleCount = 0;

    let total = 0;

    for (
        let i = 0;
        i < bufferLength;
        i++
    ) {

        const value =
            frequencies[i] / 255;

        total += value;

        if (
            i <
            bufferLength * 0.08
        ) {

            bass += value;
            bassCount++;

        }

        else if (
            i <
            bufferLength * 0.35
        ) {

            mid += value;
            midCount++;

        }

        else {

            treble += value;
            trebleCount++;

        }

    }

    bass =
        bassCount > 0
            ? bass / bassCount
            : 0;

    mid =
        midCount > 0
            ? mid / midCount
            : 0;

    treble =
        trebleCount > 0
            ? treble / trebleCount
            : 0;

    const overall =
        total / bufferLength;

    audioData.bass +=
        (
            bass -
            audioData.bass
        ) * 0.55;

    audioData.mid +=
        (
            mid -
            audioData.mid
        ) * 0.28;

    audioData.treble +=
        (
            treble -
            audioData.treble
        ) * 0.32;

    audioData.overall +=
        (
            overall -
            audioData.overall
        ) * 0.30;

}


//--------------------------------------------------
// OBTENER DATOS
//--------------------------------------------------

export function getAudioData() {

    updateAudioData();

    return audioData;

}


//--------------------------------------------------
// ¿HAY CANCIÓN?
//--------------------------------------------------

export function isSongPlaying() {

    return (
        currentSong !== null &&
        !currentSong.paused
    );

}


//--------------------------------------------------
// TIEMPO DE GUILLOTINE
//--------------------------------------------------

export function getGuillotineTime() {

    return guillotine.currentTime || 0;

}


//--------------------------------------------------
// FADE
//--------------------------------------------------

function fadeAudio(
    audio,
    targetVolume,
    duration = FADE_TIME
) {

    return new Promise(
        resolve => {

            if (!audio) {

                resolve();

                return;

            }

            targetVolume =
                Math.max(
                    0,
                    Math.min(
                        1,
                        targetVolume
                    )
                );

            if (fadeAnimation) {

                cancelAnimationFrame(
                    fadeAnimation
                );

                fadeAnimation = null;

            }

            const startVolume =
                Math.max(
                    0,
                    Math.min(
                        1,
                        audio.volume
                    )
                );

            const difference =
                targetVolume -
                startVolume;

            const startTime =
                performance.now();

            function animateFade(now) {

                const elapsed =
                    now -
                    startTime;

                const progress =
                    Math.min(
                        elapsed / duration,
                        1
                    );

                const eased =
                    progress *
                    (
                        2 -
                        progress
                    );

                let volume =
                    startVolume +
                    difference *
                    eased;

                volume =
                    Math.max(
                        0,
                        Math.min(
                            1,
                            volume
                        )
                    );

                audio.volume =
                    volume;

                if (
                    progress >= 1
                ) {

                    audio.volume =
                        targetVolume;

                    fadeAnimation =
                        null;

                    resolve();

                    return;

                }

                fadeAnimation =
                    requestAnimationFrame(
                        animateFade
                    );

            }

            fadeAnimation =
                requestAnimationFrame(
                    animateFade
                );

        }
    );

}


//--------------------------------------------------
// PAUSAR CHIHIRO LIMPIAMENTE
//--------------------------------------------------

async function pauseChihiro() {

    if (!chihiro) {
        return;
    }

    await fadeAudio(
        chihiro,
        0,
        650
    );

    if (!chihiro.paused) {

        chihiro.pause();

    }

}


//--------------------------------------------------
// INICIAR / REANUDAR CHIHIRO
//--------------------------------------------------

export async function startChihiro() {

    if (
        currentSong &&
        !currentSong.paused
    ) {

        console.log(
            "[Music] Chihiro no inicia: hay otra canción."
        );

        return;

    }

    if (
        guillotinePlaying ||
        guillotineStarting
    ) {

        console.log(
            "[Music] Chihiro no inicia: Guillotine está activa."
        );

        return;

    }

    try {

        initAudioAnalyzer();

        connectChihiroToAnalyzer();

        if (
            audioContext.state ===
            "suspended"
        ) {

            await audioContext.resume();

        }

        if (
            chihiro.paused
        ) {

            await chihiro.play();

        }

        await fadeAudio(
            chihiro,
            0.35
        );

        console.log(
            "[Music] Chihiro reanudado en:",
            chihiro.currentTime.toFixed(2),
            "s"
        );

    }
    catch (error) {

        console.warn(
            "[Music] No se pudo iniciar/reanudar Chihiro:",
            error
        );

    }

}


//--------------------------------------------------
// REPRODUCIR CANCIÓN
//--------------------------------------------------

export async function playSong(
    filename,
    onEnded = null
) {

    if (!filename) {
        return;
    }

    console.log(
        "[Music] Reproduciendo:",
        filename
    );

    initAudioAnalyzer();

    if (
        audioContext.state ===
        "suspended"
    ) {

        await audioContext.resume();

    }

    if (guillotinePlaying) {

        await stopGuillotine(false);

    }

    if (currentSong) {

        await fadeAudio(
            currentSong,
            0,
            600
        );

        currentSong.pause();

        currentSong.currentTime = 0;

        currentSong = null;

        currentSongSource = null;

    }

    await pauseChihiro();

    const song =
        new Audio(
            MUSIC_FOLDER +
            filename
        );

    song.volume = 0;

    currentSong =
        song;

    connectSongToAnalyzer(
        song
    );

    song.addEventListener(
        "ended",
        async () => {

            console.log(
                "[Music] Terminó:",
                filename
            );

            await fadeAudio(
                song,
                0,
                600
            );

            song.pause();

            if (
                currentSong ===
                song
            ) {

                currentSong = null;
                currentSongSource = null;

            }

            resetAudioData();

            if (
                !guillotinePlaying &&
                !guillotineStarting
            ) {

                await startChihiro();

            }

            if (onEnded) {

                onEnded();

            }

        },
        {
            once: true
        }
    );

    try {

        await song.play();

        await fadeAudio(
            song,
            0.35
        );

    }
    catch (error) {

        console.error(
            "[Music] No se pudo reproducir:",
            error
        );

        currentSong = null;

        currentSongSource = null;

        resetAudioData();

        if (
            !guillotinePlaying &&
            !guillotineStarting
        ) {

            await startChihiro();

        }

    }

}


//==================================================
// GUILLOTINE
//==================================================

export async function playGuillotine(
    onEnded = null
) {

    if (guillotinePlaying || guillotineStarting) {

        console.log(
            "[Music] Guillotine ya está activa."
        );

        return;

    }

    guillotineStarting = true;

    console.log(
        "[Music] Iniciando Guillotine"
    );

    initAudioAnalyzer();

    if (
        audioContext.state ===
        "suspended"
    ) {

        await audioContext.resume();

    }

    connectGuillotineToAnalyzer();

    if (currentSong) {

        await fadeAudio(
            currentSong,
            0,
            600
        );

        currentSong.pause();

        currentSong.currentTime = 0;

        currentSong = null;

        currentSongSource = null;

    }

    // Siempre pausar Chihiro para que no suene encima
    await pauseChihiro();

    guillotinePlaying = true;

    guillotine.pause();

    guillotine.currentTime = 0;

    guillotine.volume = 0;

    guillotine.onended =
        async () => {

            console.log(
                "[Music] Terminó Guillotine"
            );

            guillotinePlaying = false;

            await fadeAudio(
                guillotine,
                0,
                700
            );

            guillotine.pause();

            resetAudioData();

            await startChihiro();

            if (onEnded) {

                onEnded();

            }

        };

    try {

        await guillotine.play();

        guillotineStarting = false;

        await fadeAudio(
            guillotine,
            0.35
        );

        console.log(
            "[Music] Guillotine reproduciendo"
        );

    }
    catch (error) {

        console.error(
            "[Music] No se pudo reproducir Guillotine:",
            error
        );

        guillotineStarting = false;

        guillotinePlaying = false;

        resetAudioData();

        await startChihiro();

    }

}


//--------------------------------------------------
// DETENER GUILLOTINE
//--------------------------------------------------

export async function stopGuillotine(
    resumeChihiroAfter = true
) {

    console.log(
        "[Music] Deteniendo Guillotine"
    );

    guillotinePlaying = false;

    guillotineStarting = false;

    guillotine.onended = null;

    await fadeAudio(
        guillotine,
        0,
        600
    );

    guillotine.pause();

    guillotine.currentTime = 0;

    resetAudioData();

    if (resumeChihiroAfter) {

        await startChihiro();

    }

}


//--------------------------------------------------
// DETENER TODO
//--------------------------------------------------

export async function stopMusic() {

    console.log(
        "[Music] Deteniendo toda la música"
    );

    guillotinePlaying = false;

    guillotineStarting = false;

    guillotine.onended = null;

    await fadeAudio(
        guillotine,
        0,
        500
    );

    guillotine.pause();

    guillotine.currentTime = 0;

    if (currentSong) {

        await fadeAudio(
            currentSong,
            0,
            500
        );

        currentSong.pause();

        currentSong.currentTime = 0;

        currentSong = null;

        currentSongSource = null;

    }

    await pauseChihiro();

    chihiro.currentTime = 0;

    resetAudioData();

}