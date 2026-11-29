/*
 * Copyright (C) 2023 The Android Open Source Project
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

import { Landing, Planet, Spark, Star, Universe, UniverseConst } from "./Universe";
import { DRAW_GRAVITATIONAL_FIELDS, DRAW_ORBITS, DRAW_STAR_GRAVITATIONAL_FIELDS, VisibleUniverse, VisibleUniverseConst } from "./VisibleUniverse";
import { ZoomedDrawScope15 } from "./VisibleUniverse15";
import { Spacecraft15 } from "./Universe15";
import { Container } from "./Physics";
import { createStar } from "./PathTools";
import { lerp } from "./MathHelpers";
import { Colors } from "./Colors";

const { PI, sqrt } = Math;

export class ZoomedDrawScope17 extends ZoomedDrawScope15 {
    drawUniverse(universe: VisibleUniverse) {
        universe.constraints.forEach(it => {
            if (it instanceof Landing) {
                this.drawLanding(it);
            } else if (it instanceof Container) {
                this.drawContainer(it);
            }
        });
        this.drawStar17(universe.star, universe.now);
        universe.entities.forEach(it => {
            if (it === universe.star) return; // don't draw the star as a planet
            if (it instanceof Spark) {
                this.drawSpark(it);
            } else if (it instanceof Planet) {
                this.drawPlanet17(it, universe);
            }
        });
        const ship = universe.ship as Spacecraft15;
        const autopilot = ship.autopilot;
        if (autopilot !== null && autopilot.enabled) {
            this.drawAutopilot(autopilot);
        }
        this.drawSpacecraft(ship);
    }

    drawStar(star: Star): void {
        throw new Error("AbstractMethodError: ZoomedDrawScope17.drawStar");
    }

    drawStar17(star: Star, now: number): void {
        const context = this.context;
        const helper = this.helper;
        const oldHelperX = helper.x;
        const oldHelperY = helper.y;
        helper.x -= star.pos.x;
        helper.y -= star.pos.y;
        context.save();
        context.translate(star.pos.x, star.pos.y);

        if (DRAW_STAR_GRAVITATIONAL_FIELDS) this.drawGravitationalField17(star, now);

        helper.fillCircle(star.color, 0, 0, star.radius);

        context.save();
        context.rotate(star.anim / 23 * PI * 2);
        context.strokeStyle = star.color;
        context.lineWidth = 3 / this.zoom;
        context.lineJoin = "round";
        context.stroke(createStar(
            star.radius + 80,
            star.radius + 250,
            VisibleUniverseConst.STAR_POINTS
        ));
        context.restore();
        context.rotate(star.anim / -19 * PI * 2);
        context.strokeStyle = star.color;
        context.lineWidth = 3 / this.zoom;
        context.lineJoin = "round";
        context.stroke(createStar(
            star.radius + 20,
            star.radius + 200,
            VisibleUniverseConst.STAR_POINTS + 1
        ));
        context.restore();
        helper.x = oldHelperX;
        helper.y = oldHelperY;
    }

    drawGravitationalField(planet: Planet): void {
        throw new Error("AbstractMethodError: ZoomedDrawScope17.drawGravitationalField");
    }

    drawGravitationalField17(planet: Planet, now: number) {
        const helper = this.helper;
        const rings = 10;
        for (let i = 0; i < rings; i++) {
            const force = lerp(
                2000,
                0.01,
                (i - now % 1) / rings
            ); // first rings at force = 1N, dropping off after that
            const r = sqrt(UniverseConst.GRAVITATION * planet.mass * UniverseConst.SPACECRAFT_MASS / force);
            helper.drawCircle("rgba(255,0,0," + lerp(0.75, 0.1, i / rings) + ")", 2 / this.zoom, planet.pos.x, planet.pos.y, r);
        }
    }

    drawPlanet(planet: Planet): void {
        throw new Error("AbstractMethodError: ZoomedDrawScope17.drawPlanet");
    }

    drawPlanet17(planet: Planet, universe: Universe) {
        const context = this.context;
        const helper = this.helper;

        // new in a17: things get a little more interesting once you've discovered a planet
        const drawColor = planet.explored ? planet.color : Colors.Eigengrau4;

        if (DRAW_ORBITS) {
            helper.drawCircle(Colors.Eigengrau3, 1 / this.zoom, planet.orbitCenter.x, planet.orbitCenter.y, planet.pos.distance(planet.orbitCenter));
        }

        if (DRAW_GRAVITATIONAL_FIELDS) {
            this.drawGravitationalField17(planet, universe.now);
        }


        helper.fillCircle(Colors.Eigengrau, planet.pos.x, planet.pos.y, planet.radius);
        helper.drawCircle(planet.color, 2 / this.zoom, planet.pos.x, planet.pos.y, planet.radius);

        throw new Error("TODO: Implement ZoomedDrawScope17.drawPlanet17");
    }
}

