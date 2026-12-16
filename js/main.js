// js/main.js

import { startApp } from "./core/App.js";
import { SiteConfig } from "./config/SiteConfig.js";

//==================================================
// VERSIÓN Y ACTUALIZACIONES DESDE CONFIG
//==================================================

const CURRENT_VERSION = SiteConfig.version.current;
const UPDATES = SiteConfig.version.updates;
const READ_VERSION_KEY = SiteConfig.version.storageKey;

//==================================================
// ELEMENTOS
//==================================================

const intro = document.getElementById("intro");
const updatesButton = document.getElementById("updates-button");
const updatesPanel = document.getElementById("updates-panel");
const updatesDot = document.getElementById("updates-dot");
const updatesList = document.getElementById("updates-list");
const currentVersion = document.getElementById("current-version");

//==================================================
// ESTADO DE LA INTRO
//==================================================

let started = false;

//==================================================
// INICIALIZAR ACTUALIZACIONES
//==================================================

function setupUpdates() {
  if (currentVersion) {
    currentVersion.textContent = `v${CURRENT_VERSION}`;
  }

  renderUpdates();
  checkForUnreadUpdates();
}

//==================================================
// RENDERIZAR ACTUALIZACIONES
//==================================================

function renderUpdates() {
  if (!updatesList) return;
  updatesList.innerHTML = "";

  UPDATES.forEach(update => {
    const article = document.createElement("article");
    article.className = "update-item";

    const header = document.createElement("div");
    header.className = "update-item-header";

    const version = document.createElement("span");
    version.className = "update-version";
    version.textContent = `v${update.version}`;

    const date = document.createElement("span");
    date.className = "update-date";
    date.textContent = update.date;

    header.appendChild(version);
    header.appendChild(date);

    const title = document.createElement("h3");
    title.textContent = update.title;

    const message = document.createElement("p");
    message.className = "update-message";
    message.textContent = update.message;

    const changes = document.createElement("ul");
    changes.className = "update-changes";

    update.changes.forEach(change => {
      const li = document.createElement("li");
      li.textContent = change;
      changes.appendChild(li);
    });

    article.appendChild(header);
    article.appendChild(title);
    article.appendChild(message);
    article.appendChild(changes);

    updatesList.appendChild(article);
  });
}

//==================================================
// COMPROBAR SI HAY ACTUALIZACIONES NUEVAS
//==================================================

function checkForUnreadUpdates() {
  if (!updatesDot) return;

  const readVersion = localStorage.getItem(READ_VERSION_KEY);

  if (!readVersion || readVersion !== CURRENT_VERSION) {
    updatesDot.classList.add("show");
  }
}

//==================================================
// MARCAR COMO LEÍDO
//==================================================

function markUpdatesAsRead() {
  localStorage.setItem(READ_VERSION_KEY, CURRENT_VERSION);
  if (updatesDot) {
    updatesDot.classList.remove("show");
  }
}

//==================================================
// ABRIR / CERRAR PANEL
//==================================================

function toggleUpdates() {
  if (!updatesPanel) return;

  const isOpen = updatesPanel.classList.contains("show");
  if (isOpen) {
    closeUpdates();
  } else {
    openUpdates();
  }
}

function openUpdates() {
  if (!updatesPanel || !updatesButton) return;

  updatesPanel.classList.add("show");
  updatesPanel.setAttribute("aria-hidden", "false");
  updatesButton.setAttribute("aria-expanded", "true");
  markUpdatesAsRead();
}

function closeUpdates() {
  if (!updatesPanel || !updatesButton) return;

  updatesPanel.classList.remove("show");
  updatesPanel.setAttribute("aria-hidden", "true");
  updatesButton.setAttribute("aria-expanded", "false");
}

//==================================================
// EVENTOS DE ACCESIBILIDAD Y CIERRE (ESC / FUERA)
//==================================================

if (updatesButton) {
  updatesButton.addEventListener("pointerdown", event => {
    event.stopPropagation();
  });

  updatesButton.addEventListener("click", event => {
    event.stopPropagation();
    toggleUpdates();
  });
}

document.addEventListener("pointerdown", event => {
  if (!updatesPanel || !updatesPanel.classList.contains("show")) {
    return;
  }

  if (
    updatesPanel.contains(event.target) ||
    (updatesButton && updatesButton.contains(event.target))
  ) {
    return;
  }

  closeUpdates();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && updatesPanel && updatesPanel.classList.contains("show")) {
    closeUpdates();
  }
});

//==================================================
// INICIAR APP
//==================================================

window.addEventListener("pointerdown", event => {
  if (started) return;

  if (updatesButton && updatesButton.contains(event.target)) {
    return;
  }

  started = true;

  if (intro) {
    intro.style.opacity = "0";
  }

  setTimeout(() => {
    if (intro) {
      intro.style.display = "none";
    }

    startApp();

    const updatesContainer = document.getElementById("updates-container");
    if (updatesContainer) {
      updatesContainer.classList.add("visible");
    }
  }, 1200);
});

//==================================================
// INICIALIZAR
//==================================================

setupUpdates();
