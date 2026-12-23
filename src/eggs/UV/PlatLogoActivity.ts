/*
 * Copyright (C) 2020 The Android Open Source Project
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
 *
 * Copyright 2026 lll69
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

import { lerp } from "../../MathHelpers";
import { type AbsStarField } from "../UVB/AbsStarField";
const { min, random, round, trunc } = Math;
const { clearTimeout, requestAnimationFrame, setTimeout } = window;

let setHashEnabled = false;

onmessage = (e: MessageEvent) => {
    if (e.origin === location.origin) {
        if (e.data.type === "setEggAppEnabled") {
            setHashEnabled = true;
        }
    }
}

export default (url: string, minWarp: number, maxWarp: number, Starfield: new (size: number) => AbsStarField) => {
    const LAUNCH_TIME = 5000;

    const canvas = document.querySelector("canvas")!;
    const content = document.querySelector("img")!;
    const ctx = canvas.getContext("2d")!;
    let isPressed = false;
    let mLaunchNextStage = -1;
    let mWarpAnim = -1;
    let buttonCreated = false;
    let buttonCreateTryCount = 0;

    const mStarfield = new Starfield(devicePixelRatio * 2);
    mStarfield.setVelocity(
        200 * (random() - 0.5),
        200 * (random() - 0.5));

    function launchNextStage() {
        stopWarp();
        if (setHashEnabled && parent !== null) {
            parent.postMessage({ type: "setHash", hash: "#" + url }, "/");
        } else {
            window.open("/eggs/#" + url, "_top");
        }
    }

    function createButton() {
        if (!buttonCreated) {
            buttonCreated = true;
            const button = document.createElement("button");
            button.textContent = "Skip Animation";
            button.style.position = "fixed";
            button.style.left = button.style.top = "0";
            button.addEventListener("click", launchNextStage);
            document.body.appendChild(button);
        }
    }

    function createButtonIfNeeded() {
        if (!buttonCreated && ++buttonCreateTryCount >= 3) {
            createButton();
        }
    }

    function stopWarp() {
        mWarpAnim = -1;
        mStarfield.setWarp(1);
        clearTimeout(mLaunchNextStage);
    }

    function startWarp() {
        stopWarp();
        mWarpAnim = performance.now();
        mLaunchNextStage = setTimeout(launchNextStage, LAUNCH_TIME + 1000);
    }

    function onTouch(e: PointerEvent | TouchEvent | KeyboardEvent) {
        switch (e.type) {
            case "pointerdown":
            case "mousedown":
            case "touchstart":
                e.preventDefault();
                if (!isPressed) {
                    isPressed = true;
                    startWarp();
                }
                if (Object.prototype.hasOwnProperty.call(e, "pointerId")) {
                    content.setPointerCapture((e as PointerEvent).pointerId);
                }
                break;
            case "pointerup":
            case "pointercancel":
            case "mouseup":
            case "mouseleave":
            case "touchend":
            case "touchcancel":
                e.preventDefault();
                if (isPressed) {
                    isPressed = false;
                    stopWarp();
                    createButtonIfNeeded();
                }
                break;
            case "keydown":
                if ((e as KeyboardEvent).key === " ") {
                    e.preventDefault();
                    if (!(e as KeyboardEvent).repeat && !isPressed) {
                        isPressed = true;
                        startWarp();
                    }
                }
                break;
            case "keyup":
                if ((e as KeyboardEvent).key === " ") {
                    e.preventDefault();
                    if (!(e as KeyboardEvent).repeat && isPressed) {
                        isPressed = false;
                        stopWarp();
                        createButtonIfNeeded();
                    }
                }
                break;
        }
    }

    if (window.hasOwnProperty("onpointermove")) {
        content.addEventListener("pointerdown", onTouch);
        content.addEventListener("pointerup", onTouch);
        content.addEventListener("pointercancel", onTouch);
    } else {
        content.addEventListener("mousedown", onTouch);
        content.addEventListener("mouseup", onTouch);
        content.addEventListener("mouseleave", onTouch);
        content.addEventListener("touchstart", onTouch);
        content.addEventListener("touchend", onTouch);
        content.addEventListener("touchcancel", onTouch);
    }
    content.addEventListener("keydown", onTouch);
    content.addEventListener("keyup", onTouch);
    document.body.addEventListener("keydown", onTouch);
    document.body.addEventListener("keyup", onTouch);
    canvas.addEventListener("keydown", onTouch);
    canvas.addEventListener("keyup", onTouch);
    content.addEventListener("contextmenu", e => {
        if (!e.shiftKey) e.preventDefault();
        createButton();
    });

    function drawStarfield() {
        mStarfield.draw(ctx);
    }

    function onCanvasResize() {
        const { width: w, height: h } = canvas.getBoundingClientRect();
        const cw = round(w * devicePixelRatio), ch = round(h * devicePixelRatio);
        canvas.width = cw;
        canvas.height = ch;
        mStarfield.onBoundsChange(0, 0, cw, ch);
        drawStarfield();
    }

    function onDivResize() {
        const { width, height } = canvas.getBoundingClientRect();
        const imgWidth = trunc(min(width, height) * 0.75);
        content.style.width = content.style.height = imgWidth + "px";
    }
    if (typeof ResizeObserver != "undefined") {
        new ResizeObserver(onCanvasResize).observe(canvas);
        new ResizeObserver(onDivResize).observe(canvas);
    } else {
        window.addEventListener("resize", onCanvasResize);
        window.addEventListener("resize", onDivResize);
    }

    let lastTime = performance.now();
    function anim(time: number) {
        const dt = time - lastTime;
        lastTime = time;
        if (mWarpAnim !== -1) {
            const animDt = time - mWarpAnim;
            const percent = min(animDt / LAUNCH_TIME, 1);
            mStarfield.setWarp(lerp(minWarp, maxWarp, percent));
        }
        mStarfield.update(dt);
        const warpFrac = (mStarfield.getWarp() - minWarp) / (maxWarp - minWarp);
        content.style.transform =
            "translate(" +
            (random() * warpFrac * 5 * devicePixelRatio) + "px," +
            (random() * warpFrac * 5 * devicePixelRatio) + "px)";
        drawStarfield();
        requestAnimationFrame(anim);
    }

    onDivResize();
    onCanvasResize();
    requestAnimationFrame(anim);
    content.focus();
}