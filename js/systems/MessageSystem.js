// js/systems/MessageSystem.js

import {
  beginUniverseFocus,
  endUniverseFocus
} from "./UniverseFocus.js";

let container;

export function initMessageSystem() {

  container = document.createElement("div");

  container.id = "message-system";

  document.body.appendChild(container);

}

export function showMessage(text, options = {}) {

  if (!container) return;

  const { isMemory = false } = options;

  container.innerHTML = text;

  container.classList.toggle("is-memory", Boolean(isMemory));

  // Detectar mensajes largos
  if (String(text).length > 35) {

    container.classList.add("long-message");

  } else {

    container.classList.remove("long-message");

  }

  container.classList.add("show");

}

export async function showSequence(sequence) {

  beginUniverseFocus();

  for (const text of sequence) {

    showMessage(text, { isMemory: true });

    await wait(1800);

  }

  hideMessage();

  endUniverseFocus();

}

export function wait(ms) {

  return new Promise(resolve => {

    setTimeout(resolve, ms);

  });

}

export function hideMessage() {

  if (!container) return;

  container.classList.remove("show");

}
