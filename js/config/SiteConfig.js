// js/config/SiteConfig.js

export const SiteConfig = {
  version: {
    current: "0.4.0",
    storageKey: "soloParaTi_readVersion",
    updates: [
      {
        version: "0.4.0",
        date: "25 de agosto de 2026",
        title: "El universo llega al celular",
        message: "Ahora también podés recorrer este pequeño universo desde tu celular.",
        changes: [
          "Soporte completo para pantallas móviles.",
          "Zoom con dos dedos.",
          "Movimiento del universo con un dedo.",
          "Mensajes largos mejor adaptados.",
          "Interfaz responsive."
        ]
      }
      /*
      {
        version: "0.5.0",
        date: "Próximamente",
        title: "Nuevos recuerdos",
        message: "El universo tiene algo nuevo para vos.",
        changes: [
          "Nuevo recuerdo.",
          "Nuevo secreto."
        ]
      }
      */
    ]
  },

  audio: {
    folder: "./assets/audio/",
    chihiroFile: "chihiro.mp3",
    guillotineFile: "guillotine.mp3",
    fadeTimeMs: 4200,
    baseVolume: 0.35
  },

  palette: {
    bgDeep: "#0B0515",
    violetCore: "#7C3AED",
    violetGlow: "#A855F7",
    lilacBright: "#B987FF",
    lilacSoft: "#C084FC",
    lavenderText: "#E9D5FF",
    guillotineColors: ["#B987FF", "#FF3B9A", "#7C3AED"]
  },

  guillotine: {
    nowPlayingLabel: "✦ Reproduciendo ahora ✦",
    songTitle: "Guillotine - Jon Bellion",
    bannerDurationMs: 5000,
    hintDurationMs: 5000,
    hintDelayAfterBannerMs: 700,
    rotatePromptTitle: "Girá el celular",
    rotatePromptText: "Ponelo en horizontal para ver la escena completa. La música arrancará cuando lo gires.",
    rotateCountdownPrefix: "Si seguís en vertical, empieza en",
    rotateCountdownDone: "Iniciando en vertical...",
    rotateStartVerticalBtn: "Empezar en vertical",
    rotateWaitSeconds: 30,
    seekStepSeconds: 5,
    seekHintPortrait: "Hay algo escondido en el giro del núcleo... pero solo responde cuando la pantalla está en horizontal.",
    seekHintDesktop: "El núcleo también responde al girar despacio... si querés adelantar las cosas, ya sabés qué hacer."
  }
};
