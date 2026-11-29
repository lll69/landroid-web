/*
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

export interface AbsStarField {
    getWarp(): number;
    setWarp(warp: number): void;
    onBoundsChange(x: number, y: number, w: number, h: number): void;
    setVelocity(x: number, y: number): void;
    draw(canvas: CanvasRenderingContext2D): void;
    update(dt: number): void;
}
