/*
 * Copyright 2025 lll69
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { BI } from "./BI";
import { CanvasHelper } from "./CanvasHelper";
import { setDrawFlag } from "./Flag15";
import { DEFAULT_CAMERA_ZOOM, getCamZoom, getIsBaklava, MainActivity15, RandomSeedType, setCamZoom, setDisableSmoothZoom, setDynamicZoom, setFixedRandomSeed, setIsBaklava, setPlaySpeed, setRandomSeedType } from "./MainActivity15";
import { initSpeedControl } from "./playerSpeed";

const SEED_MAX = BI("9223372036854775807");
const SEED_MIN = BI("-9223372036854775808");

const canvas = document.getElementById("canvasMain") as HTMLCanvasElement;
const canvasContext: CanvasRenderingContext2D = canvas.getContext("2d") as CanvasRenderingContext2D;
let manualZoom = false;
if (!canvasContext) {
    alert("Unable to get canvas 2d context.\nThe app will exit now.");
    throw new Error("Unable to get canvas 2d context");
}
const helper = new CanvasHelper(canvasContext);

let isTwoFingerDown = false;
let downZoom = 0;
let downDistance = 0;
let controlsInterval: any = -1;
let controlsShow = false;

const controlsContainer = document.getElementById("rightContainer")!;
const autopilotButton = document.getElementById("autoPilotButton")!;
const bottomText = document.getElementById("bottomText")!;
let selectedZoomIndex = 0;
const zoomSelect = document.getElementById("zoomSelect") as HTMLSelectElement;
let use17Content = false;
function zoomSelectChange() {
    const hash = location.hash;
    const params = hash ? new URLSearchParams(hash.substring(1)) : new URLSearchParams();
    switch (selectedZoomIndex = zoomSelect.selectedIndex) {
        case 0:
            params.set("zoom", "fixed");
            break;
        case 1:
            params.set("zoom", "dynamic");
            break;
        case 2:
            params.set("zoom", "manual");
            break;
    }
    const newHash = params.toString();
    if (location.hash !== newHash) {
        history.replaceState({}, "", "#" + params.toString());
        loadParams();
    }
}
zoomSelect.addEventListener("change", zoomSelectChange);

function loadParams() {
    const hash = location.hash;
    const params = hash ? new URLSearchParams(hash.substring(1)) : new URLSearchParams();
    const zoomParam = params.get("zoom");
    setDynamicZoom(zoomParam === "dynamic");
    if (zoomParam === "dynamic") selectedZoomIndex = 1;
    manualZoom = zoomParam === "manual";
    if (manualZoom) selectedZoomIndex = 2;
    if (!manualZoom && zoomParam !== "dynamic") {
        setCamZoom(DEFAULT_CAMERA_ZOOM);
        selectedZoomIndex = 0;
    }
    zoomSelect.removeEventListener("change", zoomSelectChange);
    zoomSelect.selectedIndex = selectedZoomIndex;
    zoomSelect.addEventListener("change", zoomSelectChange);
    const seedStr = params.get("seed");
    if (seedStr) {
        if (seedStr === "evergreen") {
            setRandomSeedType(RandomSeedType.Evergreen);
        } else if (seedStr === "daily") {
            setRandomSeedType(RandomSeedType.Daily);
        } else try {
            let seed = BI(seedStr);
            if (seed.gt(SEED_MAX)) seed = SEED_MAX;
            if (seed.lt(SEED_MIN)) seed = SEED_MIN;
            setRandomSeedType(RandomSeedType.Fixed);
            setFixedRandomSeed(seed);
        } catch (e) {
            console.error(e);
        }
    }
    const drawFlagStr = params.get("flag");
    if (drawFlagStr === "true" || drawFlagStr === "1") {
        setDrawFlag(true);
    } else if (drawFlagStr === "false" || drawFlagStr === "0") {
        setDrawFlag(false);
    }
    const baklavaStr = params.get("is16");
    if (baklavaStr === "true" || baklavaStr === "1") {
        setIsBaklava(true);
        if (typeof updateAutopilotButton !== "undefined") updateAutopilotButton();
    } else if (baklavaStr === "false" || baklavaStr === "0") {
        setIsBaklava(false);
        if (typeof updateAutopilotButton !== "undefined") updateAutopilotButton();
    }
    const use17Str = params.get("use17");
    if (use17Str === "true" || use17Str === "1") {
        use17Content = true;
    } else if (use17Str === "false" || use17Str === "0") {
        use17Content = false;
    }
}
loadParams();
window.addEventListener("hashchange", loadParams);

const activity = MainActivity15(use17Content, document.getElementById("topText")!, bottomText, document.getElementById("topContainer")!, document.getElementById("bottomContainer")!, document.getElementById("autopilotText")!, canvas);
const pointerInput = activity.pointerInput;
const drawFn = activity.draw;
const setAutopilot = activity.setAutopilot;
let animationID = -1;
let lastDrawTime = -1;
let playSpeed = 1;
let pauseOffset = 0;
let pauseTime = 0;
let paused = false;
let needRedraw = false;
const maxInactiveTime = 60000;

function animation(millis: number) {
    if (!paused && lastDrawTime !== -1) {
        const timeDiff = millis - lastDrawTime;
        if (timeDiff > maxInactiveTime) {
            console.warn("Skipped", timeDiff, "ms");
            pauseOffset += timeDiff;
        }
    }
    lastDrawTime = millis;
    if (!paused || needRedraw) drawFn(playSpeed * (paused ? pauseTime : millis) - pauseOffset, canvasContext, helper);
    needRedraw = false;
    animationID = requestAnimationFrame(animation);
}

document.getElementById("loading")!.hidden = true;

function onCanvasResize() {
    const clientRect = canvas.getBoundingClientRect();
    canvas.width = Math.round(clientRect.width * window.devicePixelRatio);
    canvas.height = Math.round(clientRect.height * window.devicePixelRatio);
    needRedraw = true;
}

canvas.hidden = false;
function enableTouch() {
    canvas.addEventListener("touchstart", pointerInput);
    canvas.addEventListener("touchmove", pointerInput);
    canvas.addEventListener("touchend", pointerInput);
    canvas.addEventListener("touchcancel", pointerInput);
    if (window.hasOwnProperty("onpointermove")) {
        canvas.addEventListener("pointerdown", pointerInput);
        canvas.addEventListener("pointermove", pointerInput);
        canvas.addEventListener("pointerup", pointerInput);
        canvas.addEventListener("pointercancel", pointerInput);
    } else {
        canvas.addEventListener("mousedown", pointerInput);
        canvas.addEventListener("mousemove", pointerInput);
        canvas.addEventListener("mouseup", pointerInput);
        canvas.addEventListener("mouseleave", pointerInput);
    }
    canvas.addEventListener("dblclick", pointerInput);
    canvas.addEventListener("contextmenu", pointerInput);
}
function disableTouch() {
    canvas.removeEventListener("touchstart", pointerInput);
    canvas.removeEventListener("touchmove", pointerInput);
    canvas.removeEventListener("touchend", pointerInput);
    canvas.removeEventListener("touchcancel", pointerInput);
    if (window.hasOwnProperty("onpointermove")) {
        canvas.removeEventListener("pointerdown", pointerInput);
        canvas.removeEventListener("pointermove", pointerInput);
        canvas.removeEventListener("pointerup", pointerInput);
        canvas.removeEventListener("pointercancel", pointerInput);
    } else {
        canvas.removeEventListener("mousedown", pointerInput);
        canvas.removeEventListener("mousemove", pointerInput);
        canvas.removeEventListener("mouseup", pointerInput);
        canvas.removeEventListener("mouseleave", pointerInput);
    }
    canvas.removeEventListener("dblclick", pointerInput);
    canvas.removeEventListener("contextmenu", pointerInput);
}
enableTouch();

function updateAutopilotButton() {
    const isBaklava = getIsBaklava();
    if (isBaklava && !controlsShow) {
        autopilotButton.classList.add("controls-show");
    } else {
        autopilotButton.classList.remove("controls-show");
    }
    bottomText.style.minHeight = isBaklava ? "50px" : ""; // autoPilotButton 48px + 2 * border 1px
}

function setAutoPilotState(newState: boolean) {
    setAutopilot(newState);
    if (newState) {
        autopilotButton.classList.add("autopilot-button-selected");
    } else {
        autopilotButton.classList.remove("autopilot-button-selected");
    }
}

function hideControls() {
    controlsShow = false;
    activity.setControlsShow(false);
    zoomSelect.removeEventListener("blur", showControlsAutoHide);
    zoomSelect.blur();
    zoomSelect.addEventListener("blur", showControlsAutoHide);
    clearInterval(controlsInterval);
    controlsContainer.classList.remove("controls-show");
    updateAutopilotButton();
}

function showControlsNoHide() {
    controlsShow = true;
    activity.setControlsShow(true);
    controlsContainer.classList.add("controls-show");
    updateAutopilotButton();
    clearInterval(controlsInterval);
}

function showControlsAutoHide() {
    showControlsNoHide();
    controlsInterval = setInterval(hideControls, 2000);
}

function handleZoom(e: TouchEvent) {
    if (!isTwoFingerDown) {
        if (e.type === "touchstart" && e.touches.length === 2) {
            isTwoFingerDown = true;
            const dx = e.touches[1].clientX - e.touches[0].clientX;
            const dy = e.touches[1].clientY - e.touches[0].clientY;
            downZoom = getCamZoom();
            downDistance = Math.sqrt(dx * dx + dy * dy);
            e.preventDefault();
            showControlsNoHide();
        }
    } else {
        if (e.type === "touchstart") {
            if (e.touches.length !== 2) {
                isTwoFingerDown = false;
                showControlsAutoHide();
            }
        } else if (e.type === "touchend" || e.type === "touchcancel") {
            isTwoFingerDown = false;
            showControlsAutoHide();
        } else if (e.type === "touchmove") {
            const dx = e.touches[1].clientX - e.touches[0].clientX;
            const dy = e.touches[1].clientY - e.touches[0].clientY;
            const newDistance = Math.sqrt(dx * dx + dy * dy);
            if (manualZoom) {
                setCamZoom(downZoom * newDistance / downDistance);
                needRedraw = true;
            }
            e.preventDefault();
        }
    }
}

canvas.addEventListener("touchstart", handleZoom);
canvas.addEventListener("touchmove", handleZoom);
canvas.addEventListener("touchend", handleZoom);
canvas.addEventListener("touchcancel", handleZoom);

function handleWheel(e: WheelEvent) {
    if (manualZoom) {
        setCamZoom(getCamZoom() * (1 - e.deltaY / 1000));
        needRedraw = true;
    }
    showControlsAutoHide();
}

document.addEventListener("wheel", handleWheel);

const autopilotCheck = document.getElementById("autopilotCheck") as HTMLInputElement;
autopilotCheck.checked = false;
function onAutopilotCheck() {
    setAutoPilotState(autopilotCheck.checked);
    showControlsAutoHide();
}
autopilotCheck.addEventListener("change", onAutopilotCheck);
autopilotButton.addEventListener("click", function () {
    autopilotCheck.checked = !autopilotCheck.checked;
    if (autopilotCheck.checked) {
        setDynamicZoom(true);
    } else {
        setDynamicZoom(false);
    }
    setAutoPilotState(autopilotCheck.checked);
})

const pauseCheck = document.getElementById("pauseCheck") as HTMLInputElement;
pauseCheck.checked = false;
function onPauseCheck() {
    if (pauseCheck.checked) {
        pauseTime = performance.now();
        paused = true;
        disableTouch();
        setDisableSmoothZoom(true);
    } else {
        pauseOffset += playSpeed * (performance.now() - pauseTime);
        paused = false;
        enableTouch();
        setDisableSmoothZoom(false);
    }
    showControlsAutoHide();
}
pauseCheck.addEventListener("change", onPauseCheck);

zoomSelect.addEventListener("focus", showControlsAutoHide);
zoomSelect.addEventListener("blur", showControlsAutoHide);
zoomSelect.addEventListener("change", showControlsAutoHide);

const speedButton = document.getElementById("speedButton")!;
speedButton.addEventListener("click", initSpeedControl((newSpeed: number, text: string) => {
    if (newSpeed === 0) {
        if (!pauseCheck.checked) {
            pauseCheck.checked = true;
            onPauseCheck();
        }
        return;
    } else {
        if (pauseCheck.checked) {
            pauseCheck.checked = false;
            onPauseCheck();
        }
    }
    speedButton.textContent = text + "x";
    const lastSpeed = playSpeed;
    playSpeed = newSpeed;
    pauseOffset += (newSpeed - lastSpeed) * performance.now();
    setPlaySpeed(newSpeed);
}));

setTimeout(function () {
    onCanvasResize();
    if (typeof ResizeObserver != "undefined") {
        new ResizeObserver(onCanvasResize).observe(canvas);
    } else {
        window.addEventListener("resize", onCanvasResize);
    }
    setTimeout(() => animationID = requestAnimationFrame(animation), 0);
}, 0);
