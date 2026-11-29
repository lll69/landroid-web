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

import { Colors } from "../../Colors";
import { clamp } from "../../Maths";
import { type AbsStarField } from "../UVB/AbsStarField";
const { hypot, random, trunc } = Math;

const NUM_STARS = 128;
const NUM_PLANES = 4;
const ROTATION = 45;
export const MIN_WARP = 1;
export const MAX_WARP = 16; // must go faster

const isSRgbExtSupported = false;

function packColor(value: number, alpha: number): string {
    const v = clamp(value * 255, 0, 255);
    const a = clamp(alpha, 0, 1);
    return `rgba(${v},${v},${v},${a})`;
}

function packHdrColor(value: number, alpha: number) {
    return packColor(value, alpha);
}

export class Starfield implements AbsStarField {
    private readonly mStars: number[] = Array(NUM_STARS * 4).fill(0);
    private mVx: number;
    private mVy: number;
    private mDt: number = 0;

    private readonly mSize: number;

    private mRadius = 0;
    private mWarp: number = 1;

    private mBoundX = 0;
    private mBoundY = 0;
    private mBoundW = 0;
    private mBoundH = 0;
    private mBuffer: number;

    setWarp(warp: number) {
        this.mWarp = warp;
    }

    getWarp(): number {
        return this.mWarp;
    }

    constructor(size: number) {
        this.mSize = size;
    }

    onBoundsChange(x: number, y: number, w: number, h: number) {
        this.mBuffer = this.mSize * NUM_PLANES * 2 * MAX_WARP;
        this.mBoundX = x;
        this.mBoundY = y;
        this.mBoundW = w;
        this.mBoundH = h;
        this.mRadius = (hypot(w, h) / 2) + this.mBuffer;
        // I didn't clarify this the last time, but we store both the beginning and
        // end of each star's trail in this data structure. When we're not in warp that means
        // that we've got each star in there twice. It's fine, we're gonna move it off-screen
        for (let i = 0; i < NUM_STARS; i++) {
            this.mStars[4 * i] = random() * 2 * this.mRadius - this.mRadius;
            this.mStars[4 * i + 1] = random() * 2 * this.mRadius - this.mRadius;
            // duplicate copy (for now)
            this.mStars[4 * i + 2] = this.mStars[4 * i];
            this.mStars[4 * i + 3] = this.mStars[4 * i + 1];
        }
    }

    setVelocity(x: number, y: number) {
        this.mVx = x;
        this.mVy = y;
    }

    draw(canvas: CanvasRenderingContext2D) {
        const dtSec = this.mDt / 1000;
        const dx = (this.mVx * dtSec * this.mWarp);
        const dy = (this.mVy * dtSec * this.mWarp);

        const inWarp = this.mWarp > 1;

        const diameter = this.mRadius * 2;
        const triameter = this.mRadius * 3;

        canvas.fillStyle = Colors.Black;
        canvas.fillRect(this.mBoundX, this.mBoundY, this.mBoundW, this.mBoundH);

        canvas.save();

        const cx = this.mBoundW / 2;
        const cy = this.mBoundH / 2;
        canvas.translate(cx, cy);

        canvas.rotate(ROTATION);

        if (this.mDt > 0 && this.mDt < 1000) {
            canvas.translate(
                random() * (this.mWarp - 1),
                random() * (this.mWarp - 1)
            );
            for (let i = 0; i < NUM_STARS; i++) {
                const plane = trunc((i / NUM_STARS) * NUM_PLANES) + 1;
                this.mStars[4 * i + 2] = (this.mStars[4 * i + 2] + dx * plane + triameter) % diameter
                    - this.mRadius;
                this.mStars[4 * i + 3] = (this.mStars[4 * i + 3] + dy * plane + triameter) % diameter
                    - this.mRadius;
                this.mStars[4 * i + 0] = inWarp ? this.mStars[4 * i + 2] - dx * this.mWarp * plane : -10000;
                this.mStars[4 * i + 1] = inWarp ? this.mStars[4 * i + 3] - dy * this.mWarp * plane : -10000;
            }
        }
        const slice = trunc(this.mStars.length / NUM_PLANES / 4) * 4;
        canvas.lineCap = "square";
        for (let p = 0; p < NUM_PLANES; p++) {
            const value = (p + 1) / (NUM_PLANES - 1);
            if (isSRgbExtSupported) {
                canvas.strokeStyle = packHdrColor(value, 1.0);
            } else {
                canvas.strokeStyle = packColor(value, 1.0);
            }
            canvas.lineWidth = (this.mSize * (p + 1));
            const base = p * slice;
            if (inWarp) {
                for (let j = 0; j < slice; j += 4) {
                    canvas.beginPath();
                    canvas.moveTo(this.mStars[base + j], this.mStars[base + j + 1]);
                    canvas.lineTo(this.mStars[base + j + 2], this.mStars[base + j + 3]);
                    canvas.stroke();
                }
            }
            for (let j = 0; j < slice; j += 2) {
                canvas.beginPath();
                canvas.moveTo(this.mStars[base + j], this.mStars[base + j + 1]);
                canvas.lineTo(this.mStars[base + j], this.mStars[base + j + 1]);
                canvas.stroke();
            }
        }
        canvas.restore();

        if (inWarp) {
            const frac = (this.mWarp - MIN_WARP) / (MAX_WARP - MIN_WARP);
            if (isSRgbExtSupported) {
                canvas.fillStyle = packHdrColor(2.0, frac * frac);
            } else {
                canvas.fillStyle = packColor(2.0, frac * frac);
            }
            canvas.fillRect(this.mBoundX, this.mBoundY, this.mBoundW, this.mBoundH);
        }
    }

    update(dt: number) {
        this.mDt = dt;
    }
}
