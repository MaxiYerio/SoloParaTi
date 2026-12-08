// js/systems/WordInteraction.js

import { showMessage } from "./MessageSystem.js";

import {
    playSong,
    playGuillotine,
    stopGuillotine
} from "../music.js";

import {
    startGuillotineLyrics
} from "./GuillotineLyricsManager.js";

import {
    setGuillotineFinaleFinishListener
} from "./GuillotineLyrics.js";

let folderContainer = null;

let core = null;
let wordSphere = null;
let guillotineLyricsRef = null;

let birthdayCard = null;

//--------------------------------------------------
// CONFIGURAR NÚCLEO Y WORD SPHERE
//--------------------------------------------------

export function setupWordInteractionCore(
    coreObject,
    wordSphereObject,
    guillotineLyricsObject = null
) {

    core = coreObject;
    wordSphere = wordSphereObject;
    guillotineLyricsRef = guillotineLyricsObject;

    setGuillotineFinaleFinishListener(() => {

        stopGuillotine(true);

        if (wordSphere && wordSphere.fadeIn) {
            wordSphere.fadeIn();
        }

        if (core) {
            core.stopGuillotine();
            core.stopMusicVisualizer();
        }

    });

}

//--------------------------------------------------
// INTERACCIÓN PRINCIPAL
//--------------------------------------------------

export function interactWithWord(word) {

    if (!word) return;

    if (word.type === "folder") {
        openFolder(word);
        return;
    }

    if (word.type === "memory") {
        showMessage(word.text);
        return;
    }

    if (word.type === "secret") {
        handleSecret(word);
        return;
    }

    showNormalWord(word);

}

//--------------------------------------------------
// REPRODUCIR CANCIÓN
//--------------------------------------------------

function playFolderSong(song) {

    if (!song?.audio) {
        return;
    }

    if (core) {
        core.stopMusicVisualizer();
        core.resetMusicColors();
        core.startMusicVisualizer();
    }

    if (
        core &&
        Array.isArray(song.colors) &&
        song.colors.length > 0
    ) {
        core.setMusicColors(song.colors);
    }

    playSong(
        song.audio,
        () => {
            if (core) {
                core.stopMusicVisualizer();
                core.resetMusicColors();
            }
        }
    );

}

//--------------------------------------------------
// CARTA DE CUMPLEAÑOS
//--------------------------------------------------

function openBirthdayCard() {

    if (birthdayCard) {
        return;
    }

    const overlay = document.createElement("div");
    overlay.id = "birthday-card-overlay";

    const card = document.createElement("div");
    card.className = "birthday-card";

    const date = document.createElement("div");
    date.className = "birthday-card-date";
    date.textContent = "24 · 08";

    const title = document.createElement("h2");
    title.className = "birthday-card-title";
    title.textContent = "Para vos";

    const divider = document.createElement("div");
    divider.className = "birthday-card-divider";

    const text = document.createElement("p");
    text.className = "birthday-card-text";

    text.innerHTML =
        `Hoy quería dejarte algo diferente.<br><br>
        Entre estrellas, música y todas esas pequeñas
        cosas que forman este universo, hay una razón
        por la que todo esto existe: vos.<br><br>

        Espero que este nuevo año de tu vida esté lleno
        de momentos que te hagan sonreír, personas que
        te hagan bien y recuerdos que quieras guardar
        para siempre.<br><br>

        Han pasado cosas malas durante este tiempo,
        y que me digas que estabas tan feliz en tu cumpleaños,
        en tu fiesta —mejor dicho, de cumpleaños—,
        me encantó muchísimo.<br><br>

        Cuando aprietes este recuerdo y leas esto,
        sonreí bien bonito. Tenés una hermosa sonrisa
        que espero que nadie, ni yo, pueda apagar.<br><br>

        El día que se apague esa sonrisa, el mundo explota, eh.
        Si un día explota, ya sé quién fue. Ojito con eso, cosita.
        Te quiero mucho.<br><br>

        No será un <i>“WOW, OMG, QUE REGALO, NIGGA °0°”</i>,
        pero me maté haciéndolo y, como te dije,
        esto recibirá actualizaciones.`;

    const signature = document.createElement("div");
    signature.className = "birthday-card-signature";
    signature.textContent = "Feliz cumpleaños ♡";

    const close = document.createElement("button");
    close.className = "birthday-card-close";
    close.textContent = "Volver al universo";

    function closeBirthdayCard() {

        overlay.classList.remove("visible");

        setTimeout(() => {
            overlay.remove();
            birthdayCard = null;
        }, 600);

    }

    close.addEventListener("click", closeBirthdayCard);

    overlay.addEventListener("click", event => {
        if (event.target === overlay) {
            closeBirthdayCard();
        }
    });

    document.addEventListener(
        "keydown",
        function birthdayEscape(event) {
            if (event.key !== "Escape") {
                return;
            }
            closeBirthdayCard();
            document.removeEventListener("keydown", birthdayEscape);
        }
    );

    card.appendChild(date);
    card.appendChild(title);
    card.appendChild(divider);
    card.appendChild(text);
    card.appendChild(signature);
    card.appendChild(close);

    overlay.appendChild(card);
    document.body.appendChild(overlay);

    birthdayCard = overlay;

    requestAnimationFrame(() => {
        overlay.classList.add("visible");
    });

}

//--------------------------------------------------
// SECRETOS
//--------------------------------------------------

function handleSecret(word) {

    if (!word) return;

    if (word.action === "changeCoreColor") {
        if (core) {
            core.changeColor();
        }
        return;
    }

    if (word.action === "guillotine") {

        if (wordSphere && wordSphere.fadeOut) {
            wordSphere.fadeOut();
        }

        if (core) {
            core.startGuillotine();
            core.startMusicVisualizer();
        }

        startGuillotineLyrics();

        playGuillotine(() => {
            // Al terminar la pista, NO cerramos la carta:
            // congelamos en estado final tranquilo hasta que ella toque "Finalizar".
            if (guillotineLyricsRef && guillotineLyricsRef.onAudioEnded) {
                guillotineLyricsRef.onAudioEnded();
            }

            if (core) {
                core.stopMusicVisualizer();
                core.setMood("silence");
            }
        });

        return;

    }

    if (word.text === "24/08") {
        openBirthdayCard();
        return;
    }

}

//--------------------------------------------------
// PALABRA NORMAL
//--------------------------------------------------

function showNormalWord(word) {
    showMessage(word.text);
}

//--------------------------------------------------
// ABRIR FOLDER
//--------------------------------------------------

function openFolder(folder) {

    if (!folder.children || folder.children.length === 0) {
        return;
    }

    createFolderUI(folder);

}

//--------------------------------------------------
// CREAR UI DEL FOLDER
//--------------------------------------------------

function createFolderUI(folder) {

    closeFolder();

    folderContainer = document.createElement("div");
    folderContainer.id = "folder-system";

    const panel = document.createElement("div");
    panel.className = "folder-panel";

    const title = document.createElement("div");
    title.className = "folder-title";
    title.textContent = folder.text;

    panel.appendChild(title);

    const list = document.createElement("div");
    list.className = "folder-list";

    folder.children.forEach(song => {

        const item = document.createElement("button");
        item.type = "button";
        item.className = "folder-item";
        item.textContent = "♪ " + song.text;

        if (Array.isArray(song.colors) && song.colors.length > 0) {
            item.style.setProperty("--song-color", song.colors[0]);
            item.style.borderColor = song.colors[0];
        }

        item.addEventListener("click", event => {
            event.preventDefault();
            event.stopPropagation();
            playFolderSong(song);
        });

        list.appendChild(item);

    });

    panel.appendChild(list);

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "folder-close";
    closeButton.textContent = "Cerrar";

    closeButton.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        closeFolder();
    });

    panel.appendChild(closeButton);
    folderContainer.appendChild(panel);
    document.body.appendChild(folderContainer);

}

//--------------------------------------------------
// CERRAR FOLDER
//--------------------------------------------------

export function closeFolder() {

    if (!folderContainer) {
        return;
    }

    folderContainer.remove();
    folderContainer = null;

}