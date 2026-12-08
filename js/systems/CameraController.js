// js/systems/CameraController.js

let camera;

let baseZ = 12;
let targetZ = 12;


//--------------------------------------------------
// LÍMITES DEL ZOOM
//--------------------------------------------------

const MIN_Z = 7;
const MAX_Z = 18;


//--------------------------------------------------
// SUAVIZADO
//--------------------------------------------------

const CAMERA_SMOOTH = 0.08;


//--------------------------------------------------
// ESTADO
//--------------------------------------------------

let focusMode = false;

let zoomLocked = false;


//--------------------------------------------------
// CONFIGURACIÓN DEL ENFOQUE
//--------------------------------------------------

const FOCUS_Z = 8.2;

const FOCUS_SMOOTH = 0.045;


//--------------------------------------------------
// DISTANCIA BASE RESPONSIVA (ROTACIÓN / RESOLUCIÓN)
//--------------------------------------------------

export function setBaseCameraZ(newBaseZ, updateTarget = false) {

    const clamped =
        Math.max(
            MIN_Z,
            Math.min(
                MAX_Z,
                newBaseZ
            )
        );

    baseZ = clamped;

    if (updateTarget && !focusMode) {

        targetZ = clamped;

    }

}


//--------------------------------------------------
// INICIALIZAR
//--------------------------------------------------

export function setupCameraController(cam, initialZ = null) {

    camera = cam;

    if (typeof initialZ === "number") {

        baseZ =
            Math.max(
                MIN_Z,
                Math.min(
                    MAX_Z,
                    initialZ
                )
            );

        targetZ = baseZ;

    }
    else {

        targetZ =
            camera.position.z;

        baseZ = targetZ;

    }


    //--------------------------------------------------
    // ZOOM CON RUEDA
    //--------------------------------------------------

    window.addEventListener(
        "wheel",
        onWheel,
        {
            passive: true
        }
    );


    animate();

}


//--------------------------------------------------
// ZOOM CON RUEDA
//--------------------------------------------------

function onWheel(e) {

    //--------------------------------------------------
    // DURANTE FOCUS NO SE PUEDE HACER ZOOM
    //--------------------------------------------------

    if (
        focusMode ||
        zoomLocked
    ) {

        return;

    }


    //--------------------------------------------------
    // ZOOM
    //--------------------------------------------------

    changeZoom(
        e.deltaY * 0.01
    );

}


//--------------------------------------------------
// CAMBIAR ZOOM
//--------------------------------------------------

export function changeZoom(amount) {

    //--------------------------------------------------
    // BLOQUEADO
    //--------------------------------------------------

    if (
        focusMode ||
        zoomLocked
    ) {

        return;

    }


    //--------------------------------------------------
    // APLICAR
    //--------------------------------------------------

    targetZ += amount;


    //--------------------------------------------------
    // LIMITAR
    //--------------------------------------------------

    targetZ =
        Math.max(
            MIN_Z,
            Math.min(
                MAX_Z,
                targetZ
            )
        );

}


//--------------------------------------------------
// ZOOM POR PINCH
//--------------------------------------------------

export function pinchZoom(
    previousDistance,
    currentDistance
) {

    //--------------------------------------------------
    // BLOQUEADO
    //--------------------------------------------------

    if (
        focusMode ||
        zoomLocked
    ) {

        return;

    }


    //--------------------------------------------------
    // DIFERENCIA
    //--------------------------------------------------

    const difference =
        previousDistance -
        currentDistance;


    //--------------------------------------------------
    // SENSIBILIDAD
    //--------------------------------------------------

    const sensitivity =
        0.025;


    changeZoom(
        difference *
        sensitivity
    );

}


//--------------------------------------------------
// BLOQUEAR ZOOM
//--------------------------------------------------

export function lockCameraZoom() {

    zoomLocked = true;

}


//--------------------------------------------------
// DESBLOQUEAR ZOOM
//--------------------------------------------------

export function unlockCameraZoom() {

    zoomLocked = false;

}


//--------------------------------------------------
// ENTRAR EN FOCUS
//--------------------------------------------------

export function enterCameraFocus() {

    focusMode = true;

}


//--------------------------------------------------
// SALIR DEL FOCUS
//--------------------------------------------------

export function exitCameraFocus() {

    focusMode = false;


    //--------------------------------------------------
    // VOLVER AL ZOOM BASE DE LA PANTALLA ACTUAL
    //--------------------------------------------------

    targetZ = baseZ;

}


//--------------------------------------------------
// ANIMACIÓN
//--------------------------------------------------

function animate() {

    requestAnimationFrame(
        animate
    );


    if (!camera) {

        return;

    }


    //--------------------------------------------------
    // OBJETIVO
    //--------------------------------------------------

    const desiredZ =
        focusMode

            ? FOCUS_Z

            : targetZ;


    //--------------------------------------------------
    // MOVIMIENTO SUAVE
    //--------------------------------------------------

    camera.position.z +=

        (
            desiredZ -
            camera.position.z
        )

        *

        (
            focusMode

                ? FOCUS_SMOOTH

                : CAMERA_SMOOTH

        );

}