import { DessertCaseView } from "./DessertCaseView";
import { PlatLogoActivityKitKat } from "./PlatLogoActivity";
import { KitKatPlugin } from "./types";

const { cancelAnimationFrame, requestAnimationFrame } = window;
const { round } = Math;

const DEFAULT_LONG_PRESS_TIMEOUT = 500;

((window as any).KitKatPlugin as KitKatPlugin) = {
    createDessertCaseView: async (c: HTMLCanvasElement) => {
        const [initAsync, start, stop, tick, onSizeChanged, onClick] = DessertCaseView(c);
        let resizeObserver: ResizeObserver | boolean | undefined;
        let animFrame = -1;
        function resize() {
            const { width, height } = c.getBoundingClientRect();
            const ratio = window.devicePixelRatio;
            const cw = round(width * ratio), ch = round(height * ratio);
            c.width = cw;
            c.height = ch;
            onSizeChanged(cw, ch);
        }
        function anim(t: number) {
            tick(t);
            animFrame = requestAnimationFrame(anim);
        }
        const handler = (e: MouseEvent) => {
            const { width, height } = c.getBoundingClientRect();
            onClick(e.clientX / width * c.width, e.clientY / height * c.height);
        };
        await initAsync();
        return [
            () => { // start
                c.style["webkitTapHighlightColor"] = "transparent";
                c.style.touchAction = "none";
                if (window.hasOwnProperty("onpointermove")) {
                    c.addEventListener("pointerup", handler);
                } else {
                    c.addEventListener("mouseup", handler);
                }
                resize();
                if (typeof ResizeObserver != "undefined") {
                    (resizeObserver = new ResizeObserver(resize)).observe(c);
                } else {
                    window.addEventListener("resize", resize);
                    resizeObserver = true;
                }
                start();
                anim(performance.now());
            },
            () => { // stop
                stop();
                if (resizeObserver) {
                    if (typeof resizeObserver == "boolean") {
                        window.removeEventListener("resize", resize);
                    } else {
                        resizeObserver.disconnect();
                    }
                }
                cancelAnimationFrame(animFrame);
                if (window.hasOwnProperty("onpointermove")) {
                    c.removeEventListener("pointerup", handler);
                } else {
                    c.removeEventListener("mouseup", handler);
                }
            }
        ];
    },
    createPlatLogoActivity: async (c: HTMLCanvasElement, enterDessertCase: () => void) => {
        const [initAsync, start, tick, onSizeChanged, onClick] = PlatLogoActivityKitKat(c, enterDessertCase);
        let resizeObserver: ResizeObserver | boolean | undefined;
        let animFrame = -1, down = false, longTimeout: any = -1;
        function resize() {
            const { width, height } = c.getBoundingClientRect();
            const ratio = window.devicePixelRatio;
            const cw = round(width * ratio), ch = round(height * ratio);
            c.width = cw;
            c.height = ch;
            onSizeChanged(cw, ch);
        }
        function anim(t: number) {
            tick(t);
            animFrame = requestAnimationFrame(anim);
        }
        function longPress() {
            clearTimeout(longTimeout);
            down = false;
            onClick(true);
        }
        const handler = (e: MouseEvent) => {
            switch (e.type) {
                case "pointerdown":
                case "mousedown":
                    down = true;
                    clearTimeout(longTimeout);
                    longTimeout = setTimeout(longPress, DEFAULT_LONG_PRESS_TIMEOUT);
                    break;
                case "pointercancel":
                case "mouseleave":
                    down = false;
                    clearTimeout(longTimeout);
                    break;
                case "pointerup":
                case "mouseup":
                    if (down) {
                        down = false;
                        clearTimeout(longTimeout);
                        onClick(false);
                    }
                    break;
                case "contextmenu":
                    if (!e.shiftKey) e.preventDefault();
                    break;
            }
        };
        await initAsync();
        return [
            () => { // start
                c.style["webkitTapHighlightColor"] = "transparent";
                c.style.touchAction = "none";
                if (window.hasOwnProperty("onpointermove")) {
                    c.addEventListener("pointerdown", handler);
                    c.addEventListener("pointerup", handler);
                    c.addEventListener("pointercancel", handler);
                } else {
                    c.addEventListener("mousedown", handler);
                    c.addEventListener("mouseup", handler);
                    c.addEventListener("mouseleave", handler);
                }
                c.addEventListener("contextmenu", handler);
                resize();
                if (typeof ResizeObserver != "undefined") {
                    (resizeObserver = new ResizeObserver(resize)).observe(c);
                } else {
                    window.addEventListener("resize", resize);
                    resizeObserver = true;
                }
                start();
                anim(performance.now());
            },
            () => { // stop
                if (resizeObserver) {
                    if (typeof resizeObserver == "boolean") {
                        window.removeEventListener("resize", resize);
                    } else {
                        resizeObserver.disconnect();
                    }
                }
                cancelAnimationFrame(animFrame);
                clearTimeout(longTimeout);
                if (window.hasOwnProperty("onpointermove")) {
                    c.removeEventListener("pointerdown", handler);
                    c.removeEventListener("pointerup", handler);
                    c.removeEventListener("pointercancel", handler);
                } else {
                    c.removeEventListener("mousedown", handler);
                    c.removeEventListener("mouseup", handler);
                    c.removeEventListener("mouseleave", handler);
                }
                c.removeEventListener("contextmenu", handler);
            }
        ];
    },
};
