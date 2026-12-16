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

import {
  showGuillotineSeekToast
} from "./InteractionManager.js";

import {
  SiteConfig
} from "../config/SiteConfig.js";

let folderContainer = null;

let core = null;
let wordSphere = null;
let guillotineLyricsRef = null;

let birthdayCard = null;
let rotatePromptOverlay = null;
let rotatePromptTimer = null;
let rotatePromptInterval = null;
let rotateOrientationHandler = null;
let guillotineHintTimer = null;
let guillotineLaunchInProgress = false;

const ROTATE_WAIT_SECONDS = SiteConfig.guillotine.rotateWaitSeconds || 30;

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
    showMessage(word.text, { isMemory: true });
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
// DETECTAR CELULAR VERTICAL Y ESPERA PARA GIRAR
//--------------------------------------------------

function isPortraitMobileViewport() {
  const width = window.innerWidth || document.documentElement.clientWidth || 0;
  const height = window.innerHeight || document.documentElement.clientHeight || 0;
  const isSmallScreen = Math.min(width, height) <= 768;
  const isPortrait = height > width * 1.05;
  return isSmallScreen && isPortrait;
}

function cleanupRotatePrompt() {

  if (rotatePromptTimer) {
    clearTimeout(rotatePromptTimer);
    rotatePromptTimer = null;
  }

  if (rotatePromptInterval) {
    clearInterval(rotatePromptInterval);
    rotatePromptInterval = null;
  }

  if (rotateOrientationHandler) {
    window.removeEventListener("resize", rotateOrientationHandler);
    window.removeEventListener("orientationchange", rotateOrientationHandler);
    if (window.visualViewport) {
      window.visualViewport.removeEventListener("resize", rotateOrientationHandler);
    }
    rotateOrientationHandler = null;
  }

  if (rotatePromptOverlay) {
    const ref = rotatePromptOverlay;
    rotatePromptOverlay = null;
    ref.classList.remove("show");
    setTimeout(() => {
      if (ref.parentNode) {
        ref.parentNode.removeChild(ref);
      }
    }, 300);
  }

}

function showGuillotineBanner(titleText, subtitleText, durationMs = 5000) {
  const existing = document.getElementById("guillotine-now-playing");
  if (existing) {
    existing.remove();
  }

  const banner = document.createElement("div");
  banner.id = "guillotine-now-playing";
  banner.className = "guillotine-now-playing";

  const kicker = document.createElement("span");
  kicker.className = "guillotine-np-kicker";
  kicker.textContent = titleText;

  const song = document.createElement("strong");
  song.className = "guillotine-np-title";
  song.textContent = subtitleText;

  banner.appendChild(kicker);
  banner.appendChild(song);
  document.body.appendChild(banner);

  requestAnimationFrame(() => {
    banner.classList.add("show");
  });

  setTimeout(() => {
    banner.classList.remove("show");
    setTimeout(() => {
      if (banner.parentNode) {
        banner.parentNode.removeChild(banner);
      }
    }, 450);
  }, durationMs);
}

function beginGuillotineExperience() {

  if (guillotineLaunchInProgress) {
    return;
  }

  guillotineLaunchInProgress = true;
  cleanupRotatePrompt();

  if (guillotineHintTimer) {
    clearTimeout(guillotineHintTimer);
    guillotineHintTimer = null;
  }

  const bannerDuration = SiteConfig.guillotine.bannerDurationMs || 5000;
  const hintDuration = SiteConfig.guillotine.hintDurationMs || bannerDuration;
  const extraDelay = SiteConfig.guillotine.hintDelayAfterBannerMs || 700;

  showGuillotineBanner(
    SiteConfig.guillotine.nowPlayingLabel,
    SiteConfig.guillotine.songTitle,
    bannerDuration
  );

  if (wordSphere && wordSphere.fadeOut) {
    wordSphere.fadeOut();
  }

  if (core) {
    core.startGuillotine();
    core.startMusicVisualizer();
  }

  startGuillotineLyrics();

  guillotineHintTimer = setTimeout(() => {
    if (!guillotineLaunchInProgress) {
      return;
    }

    const hintText = isPortraitMobileViewport()
      ? SiteConfig.guillotine.seekHintPortrait
      : SiteConfig.guillotine.seekHintDesktop;

    showGuillotineSeekToast(hintText, hintDuration);
  }, bannerDuration + extraDelay);

  playGuillotine(() => {
    guillotineLaunchInProgress = false;

    if (guillotineHintTimer) {
      clearTimeout(guillotineHintTimer);
      guillotineHintTimer = null;
    }

    if (guillotineLyricsRef && guillotineLyricsRef.onAudioEnded) {
      guillotineLyricsRef.onAudioEnded();
    }

    if (core) {
      core.stopMusicVisualizer();
      core.setMood("silence");
    }
  });

}

function promptRotateOrStartGuillotine() {

  if (!isPortraitMobileViewport()) {
    beginGuillotineExperience();
    return;
  }

  if (rotatePromptOverlay || guillotineLaunchInProgress) {
    return;
  }

  let remainingSeconds = ROTATE_WAIT_SECONDS;

  const overlay = document.createElement("div");
  overlay.id = "guillotine-rotate-prompt";
  overlay.className = "guillotine-rotate-prompt";

  const card = document.createElement("div");
  card.className = "rotate-prompt-card";

  const phoneIcon = document.createElement("div");
  phoneIcon.className = "rotate-phone-icon";
  phoneIcon.innerHTML = `<span class="rotate-phone-frame"></span><span class="rotate-arrows">↻</span>`;

  const title = document.createElement("h3");
  title.className = "rotate-prompt-title";
  title.textContent = SiteConfig.guillotine.rotatePromptTitle;

  const subtitle = document.createElement("p");
  subtitle.className = "rotate-prompt-text";
  subtitle.textContent = SiteConfig.guillotine.rotatePromptText;

  const countdownEl = document.createElement("div");
  countdownEl.className = "rotate-prompt-countdown";
  countdownEl.textContent = `${SiteConfig.guillotine.rotateCountdownPrefix} ${remainingSeconds}s`;

  const startNowBtn = document.createElement("button");
  startNowBtn.type = "button";
  startNowBtn.className = "rotate-prompt-btn";
  startNowBtn.textContent = SiteConfig.guillotine.rotateStartVerticalBtn;
  startNowBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    beginGuillotineExperience();
  });

  card.appendChild(phoneIcon);
  card.appendChild(title);
  card.appendChild(subtitle);
  card.appendChild(countdownEl);
  card.appendChild(startNowBtn);
  overlay.appendChild(card);

  const sceneEl = document.getElementById("scene");
  (sceneEl || document.body).appendChild(overlay);
  rotatePromptOverlay = overlay;

  requestAnimationFrame(() => {
    if (rotatePromptOverlay) {
      rotatePromptOverlay.classList.add("show");
    }
  });

  const checkOrientation = () => {
    if (!rotatePromptOverlay) {
      return;
    }
    if (!isPortraitMobileViewport()) {
      beginGuillotineExperience();
    }
  };

  rotateOrientationHandler = () => {
    checkOrientation();
    setTimeout(checkOrientation, 120);
  };

  window.addEventListener("resize", rotateOrientationHandler, { passive: true });
  window.addEventListener("orientationchange", rotateOrientationHandler, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", rotateOrientationHandler, { passive: true });
  }

  rotatePromptInterval = setInterval(() => {
    remainingSeconds -= 1;
    if (!rotatePromptOverlay) {
      return;
    }
    if (remainingSeconds <= 0) {
      countdownEl.textContent = SiteConfig.guillotine.rotateCountdownDone;
    } else {
      countdownEl.textContent = `${SiteConfig.guillotine.rotateCountdownPrefix} ${remainingSeconds}s`;
    }
  }, 1000);

  rotatePromptTimer = setTimeout(() => {
    beginGuillotineExperience();
  }, ROTATE_WAIT_SECONDS * 1000);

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

    promptRotateOrStartGuillotine();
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
  showMessage(word.text, { isMemory: false });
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

  folder.children.forEach((song, index) => {

    const item = document.createElement("button");
    item.type = "button";
    item.className = "folder-item";

    const trackNum = document.createElement("span");
    trackNum.style.opacity = "0.55";
    trackNum.style.fontSize = "12px";
    trackNum.style.letterSpacing = "1px";
    trackNum.style.marginRight = "4px";
    trackNum.textContent = String(index + 1).padStart(2, "0");

    const trackLabel = document.createElement("span");
    trackLabel.textContent = song.text;
    trackLabel.style.flex = "1";

    item.appendChild(trackNum);
    item.appendChild(trackLabel);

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
