/*
 * Copyright (C) 2023 The Android Open Source Project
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

import { SYSTEM } from "@thi.ng/random";
import { sprintf } from "sprintf-js";
import { BI, IBI } from "./BI";
import { Spacecraft, StarClassNames, UniverseConst } from "./Universe";
import { VisibleUniverse } from "./VisibleUniverse";
import { Namer15 } from "./Namer15";
import { Colors } from "./Colors";
import { Vec2_makeWithAngleMag } from "./Vec2";
import { clamp, expSmooth, lexp } from "./Maths";
import { CanvasHelper } from "./CanvasHelper";
import { VisibleUniverse15, ZoomedDrawScope15 } from "./VisibleUniverse15";
import { FlightStick } from "./MainActivity";
import { Autopilot15 } from "./Autopilot15";
import { Landing15, Spacecraft15 } from "./Universe15";
import { show17CompatNote } from "./MainActivityCompat";
import { Namer17 } from "./Namer17";

const MIN_LONG_BI = BI("-9223372036854775808");
const TEST_UNIVERSE = false;

export const enum RandomSeedType {
    Fixed = 0,
    Daily = 1,
    Evergreen = 2
}

let RANDOM_SEED_TYPE = RandomSeedType.Daily;

let FIXED_RANDOM_SEED = BI(5038);
export const DEFAULT_CAMERA_ZOOM = 1;
const MIN_CAMERA_ZOOM = 250 / UniverseConst.UNIVERSE_RANGE; // 0.0025f
const MAX_CAMERA_ZOOM = 5;
const TOUCH_CAMERA_PAN = false;
const TOUCH_CAMERA_ZOOM = true;
let DYNAMIC_ZOOM = false;

let playSpeed = 1;
let camZoom = DEFAULT_CAMERA_ZOOM;

let isBaklava = false;
let isControlsShow = false;
let disableSmoothZoom = false;

const {
    atan2,
    floor,
    max,
    random,
    sqrt,
} = Math;
const createTextNode: typeof document.createTextNode = document.createTextNode.bind(document);

function absN(num: IBI): IBI {
    return num.geq(BI.ZERO) || num.eq(MIN_LONG_BI) ? num : num.negate();
}

function dailySeed(): number {
    let today = new Date();
    return today.getFullYear() * 10000 + today.getMonth() * 100 + today.getDate();
}

function randomSeed(): IBI {
    switch (RANDOM_SEED_TYPE) {
        case RandomSeedType.Fixed: return absN(FIXED_RANDOM_SEED);
        case RandomSeedType.Daily: return absN(BI(dailySeed()));
        default: return absN(BI(SYSTEM.int()).shiftLeft(BI(32)).or(BI(SYSTEM.int())).remainder(BI(10_000_000)));
    }
}

function toLocalPx(sz: number): number {
    return sz * window.devicePixelRatio;
}

function Telemetry(universe: VisibleUniverse, autopilot: Autopilot15,
    topText: HTMLElement, bottomText: HTMLElement,
    topContainer: HTMLElement, bottomContainer: HTMLElement,
    autopilotText: HTMLElement, canvasElement: HTMLElement) {
    let topVisible = false;
    let bottomVisible = false;
    let startMillis = -1;
    let topTextSize = 9;
    topText.style.fontSize = topText.style.lineHeight = topTextSize + "px";
    const bottomTextNode = createTextNode("");
    bottomText.appendChild(bottomTextNode);
    const autopilotTextNode = createTextNode("");
    autopilotText.appendChild(autopilotTextNode);
    let frames = 0, totalDt = 0;
    let lastFpsTime = 0;
    let fps = 0, vFps = 0, cFps = 0;

    const star = universe.star;
    topText.appendChild(createTextNode("  STAR: " + star.name + " ("));
    let lastIsBaklava: boolean | undefined;
    const versionTextNode = createTextNode("");
    topText.appendChild(versionTextNode);
    topText.appendChild(createTextNode(
        "-" + universe.randomSeedMod + ")\n" +
        " CLASS: " + StarClassNames[star.cls] + "\n" +
        "RADIUS: " + floor(star.radius) + "\n" +
        sprintf("  MASS: %.3e\n", universe.star.mass) +
        "BODIES: "
    ));
    let lastExploredCount: number | undefined;
    const exploredCountTextNode = createTextNode("");
    topText.appendChild(exploredCountTextNode);
    topText.appendChild(createTextNode(
        " / " + universe.planets.length + "\n" +
        "   FPS: "
    ));
    let lastFps: number | undefined;
    let lastPaused: boolean | undefined;
    const fpsTextNode = createTextNode("");
    topText.appendChild(fpsTextNode);
    topText.appendChild(createTextNode(
        "\n" +
        "  vFPS: "
    ));
    let lastVFps: number | undefined;
    const vFpsTextNode = createTextNode("");
    topText.appendChild(vFpsTextNode);
    let lastIsControlsShow: boolean | undefined;
    let lastCFps: number | undefined;
    let lastSpeed: number | undefined;
    topText.appendChild(createTextNode("\n"));
    const cFpsTextNode = createTextNode("");
    topText.appendChild(cFpsTextNode);
    topText.appendChild(createTextNode("\n"));
    const exploredTextNode = createTextNode("");
    topText.appendChild(exploredTextNode);

    return (millis: number) => {
        if (startMillis === -1) {
            startMillis = millis;
            return;
        }
        let millisDelta = millis - startMillis;
        if (!bottomVisible && universe.realDt !== 0) {
            if (millisDelta >= 2000) {
                bottomContainer.hidden = false;
                bottomContainer.style.opacity = 1 as any;
                bottomVisible = true;
            } else if (millisDelta > 1000) {
                bottomContainer.hidden = false;
                bottomContainer.style.opacity = (random() * (millis - 1000) / 1000) as any;
            }
        }
        if (!topVisible && universe.realDt !== 0) {
            if (millisDelta >= 3000) {
                topContainer.hidden = false;
                topContainer.style.opacity = String(1);
                topVisible = true;
            } else if (millisDelta > 2000) {
                topContainer.hidden = false;
                topContainer.style.opacity = String((random() * (millis - 2000) / 1000));
            }
        }
        if (autopilot.enabled) {
            autopilotTextNode.textContent = autopilot.getTelemetry();
        } else {
            autopilotTextNode.textContent = "";
        }
        if (millis - lastFpsTime >= 1000 * playSpeed) {
            fps = frames * 1000 / (millis - lastFpsTime) * playSpeed;
            vFps = frames / totalDt;
            cFps = vFps * playSpeed;
            lastFpsTime = millis;
            frames = 0;
            totalDt = 0;
        }
        frames++;
        totalDt += universe.dt;
        let exploredLength = 0;
        for (const planet of universe.planets) {
            if (planet.explored) exploredLength++;
        }

        if (isBaklava !== lastIsBaklava) {
            versionTextNode.textContent = isBaklava ? "16" : "VIC";
        }
        lastIsBaklava = isBaklava;
        if (exploredLength !== lastExploredCount) {
            exploredCountTextNode.textContent = String(exploredLength);
            exploredTextNode.textContent = universe.planets
                .filter(it => it.explored)
                .map(it => "  BODY: " + it.name + "\n" +
                    "  TYPE: " + it.description + "\n" +
                    "  ATMO: " + it.atmosphere + "\n" +
                    " FAUNA: " + it.fauna + "\n" +
                    " FLORA: " + it.flora + "\n")
                .join("\n");
        }
        lastExploredCount = exploredLength;
        const newPaused = (universe.realDt * universe.dt * playSpeed) === 0;
        if (newPaused !== lastPaused || fps !== lastFps) {
            fpsTextNode.textContent = (newPaused ? "Paused" : fps.toFixed(1));
        }
        if (newPaused !== lastPaused || vFps !== lastVFps) {
            vFpsTextNode.textContent = (newPaused ? "Paused" : vFps.toFixed(1));
        }
        if (newPaused !== lastPaused || isControlsShow !== lastIsControlsShow || cFps !== lastCFps || playSpeed !== lastSpeed) {
            cFpsTextNode.textContent = (isControlsShow ? "  cFPS: " + (newPaused ? "Paused" : cFps.toFixed(1)) + "\n SPEED: " + playSpeed.toFixed(2) + "x" : "\n");
        }
        lastPaused = newPaused;
        lastFps = fps;
        lastVFps = vFps;
        lastCFps = cFps;
        lastIsControlsShow = isControlsShow;
        lastSpeed = playSpeed;

        const ship = universe.ship;
        const closest = universe.closestPlanet();
        const distToClosest = floor(closest.pos.distance(ship.pos));
        let bottomString = "";
        if (ship.landing !== null) {
            bottomString += "LND: " + ship.landing.planet.name;
            bottomString += "\nJOB: " + (ship.landing as Landing15).text;
        } else if (distToClosest < 10_000) {
            bottomString += "ALT: " + distToClosest;
        }
        if (bottomString.length > 0) bottomString += "\n";
        bottomString += "THR: " + (ship.thrust.mag() * 100).toFixed(0) + "%\n";
        bottomString += "POS: " + ship.pos.str() + "\n";
        bottomString += "VEL: " + ship.velocity.mag().toFixed(0);
        bottomTextNode.textContent = bottomString;

        if (topTextSize > 8) {
            if (topText.clientHeight + bottomText.clientHeight + autopilotText.clientHeight > canvasElement.clientHeight) {
                topTextSize = 8;
                topText.style.fontSize = topText.style.lineHeight = topTextSize + "px";
            }
        }
    }
}

function Spaaaace(
    u: VisibleUniverse,
    zoomedDrawScope: ZoomedDrawScope15
) {
    let cameraZoom = camZoom;
    let cameraOffsetX = 0;
    let cameraOffsetY = 0;

    const centerFracX = 0.5;
    const centerFracY = 0.5;

    return (context: CanvasRenderingContext2D, helper: CanvasHelper) => {
        const canvasWidth = context.canvas.width;
        const canvasHeight = context.canvas.height;
        context.fillStyle = Colors.Eigengrau;
        context.fillRect(0, 0, canvasWidth, canvasHeight);

        //        val normalizedDist = clamp(distToNearestSurf, 50f, 50_000f) / 50_000f
        if (DYNAMIC_ZOOM) {
            const closest = u.closestPlanetForZoom();
            const distToNearestSurf = max(0, (u.ship.pos.distance(closest.pos)) - closest.radius * 1.2);
            //            cameraZoom = lerp(0.1f, 5f, smooth(1f-normalizedDist))
            const targetZoom = clamp(500 / distToNearestSurf, MIN_CAMERA_ZOOM, MAX_CAMERA_ZOOM);
            cameraZoom = (isBaklava && !disableSmoothZoom) ? expSmooth(cameraZoom, targetZoom, u.dt, 1.5) : targetZoom;
        } else if (!TOUCH_CAMERA_ZOOM) cameraZoom = (isBaklava && !disableSmoothZoom) ? expSmooth(cameraZoom, DEFAULT_CAMERA_ZOOM, u.dt, 5) : DEFAULT_CAMERA_ZOOM;
        else cameraZoom = (isBaklava && !disableSmoothZoom) ? expSmooth(cameraZoom, camZoom, u.dt, 5) : camZoom;
        if (!TOUCH_CAMERA_PAN) {
            const follow = u.follow;
            if (follow !== null) {
                cameraOffsetX = -follow.pos.x;
                cameraOffsetY = -follow.pos.y;
            } else {
                cameraOffsetX = cameraOffsetY = 0;
            }
        }

        // cameraZoom: metersToPixels
        // visibleSpaceSizeMeters: meters
        // cameraOffset: meters ≈ vector pointing from ship to (0,0) (e.g. -pos)
        const visibleSpaceSizeMeterWidth = canvasWidth / cameraZoom; // meters x meters
        const visibleSpaceSizeMeterHeight = canvasHeight / cameraZoom; // meters x meters
        const visibleSpaceRectMeterLeft = -cameraOffsetX - visibleSpaceSizeMeterWidth * centerFracX;
        const visibleSpaceRectMeterTop = -cameraOffsetY - visibleSpaceSizeMeterHeight * centerFracY;
        const visibleSpaceRectMeterRight = visibleSpaceRectMeterLeft + visibleSpaceSizeMeterWidth;
        const visibleSpaceRectMeterBottom = visibleSpaceRectMeterTop + visibleSpaceSizeMeterHeight;
        const visibleSpaceRectMeterCenterX = visibleSpaceRectMeterLeft + (visibleSpaceSizeMeterWidth / 2);
        const visibleSpaceRectMeterCenterY = visibleSpaceRectMeterTop + (visibleSpaceSizeMeterHeight / 2);

        let gridStep = 1000;
        const dp32 = toLocalPx(32);
        while (gridStep * cameraZoom < dp32) gridStep *= 10;

        context.save();
        context.scale(cameraZoom, cameraZoom);
        context.translate(
            (-visibleSpaceRectMeterCenterX + canvasWidth * 0.5 / cameraZoom),
            (-visibleSpaceRectMeterCenterY + canvasHeight * 0.5 / cameraZoom)
        );
        helper.x = visibleSpaceRectMeterLeft;
        helper.y = visibleSpaceRectMeterTop;
        helper.width = visibleSpaceSizeMeterWidth;
        helper.height = visibleSpaceSizeMeterHeight;
        helper.radius = sqrt((visibleSpaceSizeMeterWidth * visibleSpaceSizeMeterWidth + visibleSpaceSizeMeterHeight * visibleSpaceSizeMeterHeight) / 4);
        // All coordinates are space coordinates now.

        // debug outer frame
        // drawRect(
        //     Colors.Eigengrau2,
        //     visibleSpaceRectMeters.topLeft,
        //     visibleSpaceRectMeters.size,
        //     style = Stroke(width = 10f / cameraZoom)
        // )

        var x = floor(visibleSpaceRectMeterLeft / gridStep) * gridStep;
        context.strokeStyle = Colors.Eigengrau2;
        while (x < visibleSpaceRectMeterRight) {
            context.lineWidth = (((x % (gridStep * 10) === 0)) ? 3 : 1.5) / cameraZoom;
            context.beginPath();
            context.moveTo(x, visibleSpaceRectMeterTop);
            context.lineTo(x, visibleSpaceRectMeterBottom);
            context.stroke();
            x += gridStep;
        }

        var y = floor(visibleSpaceRectMeterTop / gridStep) * gridStep;
        while (y < visibleSpaceRectMeterBottom) {
            context.lineWidth = (((y % (gridStep * 10) === 0)) ? 3 : 1.5) / cameraZoom;
            context.beginPath();
            context.moveTo(visibleSpaceRectMeterLeft, y);
            context.lineTo(visibleSpaceRectMeterRight, y);
            context.stroke();
            y += gridStep;
        }

        zoomedDrawScope.zoom = cameraZoom;
        zoomedDrawScope.context = context;
        zoomedDrawScope.helper = helper;
        zoomedDrawScope.drawUniverse(u);

        context.restore();
    }
}

export function getCamZoom(): number {
    return camZoom;
}

export function setCamZoom(zoom: number) {
    camZoom = clamp(zoom, MIN_CAMERA_ZOOM, MAX_CAMERA_ZOOM);
}

export function setDynamicZoom(dynamic: boolean) {
    DYNAMIC_ZOOM = dynamic;
}

export function setRandomSeedType(type: RandomSeedType) {
    RANDOM_SEED_TYPE = type;
}

export function setFixedRandomSeed(seed: IBI) {
    FIXED_RANDOM_SEED = seed;
}

export function setPlaySpeed(speed: number) {
    playSpeed = speed;
}

export function setIsBaklava(baklava: boolean) {
    if (baklava != isBaklava) {
        const iconLink = document.querySelector("link[rel=\"shortcut icon\"]") as HTMLLinkElement;
        if (iconLink) {
            const newUrl = baklava ? "baklava_platlogo.svg" : "favicon15.svg";
            iconLink.href = newUrl;
        }
    }
    isBaklava = baklava;
}

export function getIsBaklava() {
    return isBaklava;
}

export function setDisableSmoothZoom(newValue: boolean) {
    disableSmoothZoom = newValue;
}

export function MainActivity15(use17Content: boolean,
    topText: HTMLElement, bottomText: HTMLElement,
    topContainer: HTMLElement, bottomContainer: HTMLElement,
    autopilotText: HTMLElement, canvasElement: HTMLElement) {
    if (use17Content) {
        show17CompatNote("LAndroid 15(V)/16(Baklava) Easter Egg Simulator");
    }
    const universe = new VisibleUniverse15(use17Content ? new Namer17() : new Namer15(), randomSeed());
    const zoomedDrawScope = new ZoomedDrawScope15();

    if (TEST_UNIVERSE) {
        universe.initTest();
    } else {
        universe.initRandom();
    }

    const space = Spaaaace(universe, zoomedDrawScope);

    const minRadius = toLocalPx(50);
    const maxRadius = toLocalPx(100);

    const flightStick = FlightStick(
        minRadius,
        maxRadius,
        Colors.Green,
        (x, y) => {
            if (universe.follow instanceof Spacecraft) {
                const ship = universe.follow as Spacecraft;
                if (x === 0 && y === 0) {
                    ship.thrust.x = 0;
                    ship.thrust.y = 0;
                } else {
                    const a = atan2(y, x);
                    ship.angle = a;

                    const m = sqrt(x * x + y * y);
                    if (m < minRadius) {
                        // within this radius, just reorient
                        ship.thrust.x = 0;
                        ship.thrust.y = 0;
                    } else {
                        Vec2_makeWithAngleMag(
                            ship.thrust,
                            a,
                            clamp(lexp(minRadius, maxRadius, m), 0, 1)
                        );
                    }
                }
            }
        }
    );
    const autopilot = new Autopilot15(universe.ship as Spacecraft15, universe);
    const flightStickDraw = flightStick.draw;
    const telemetry = Telemetry(universe, autopilot, topText, bottomText, topContainer, bottomContainer, autopilotText, canvasElement);
    const ship = universe.ship as Spacecraft15;
    ship.autopilot = autopilot;
    universe.addEntity(autopilot);

    function setAutopilot(enabled: boolean) {
        if (autopilot.enabled && !enabled) {
            ship.thrust.x = ship.thrust.y = 0;
        }
        autopilot.enabled = enabled;
    }

    return {
        pointerInput: flightStick.pointerInput,
        setAutopilot: setAutopilot,
        draw: (millis: number, context: CanvasRenderingContext2D, helper: CanvasHelper) => {
            universe.simulateFrame(millis);
            space(context, helper);
            flightStickDraw(context, helper);
            telemetry(millis);
        },
        setControlsShow: (show: boolean) => {
            isControlsShow = show;
        }
    };
}
