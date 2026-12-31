/*
 * Copyright 2014, The Android Open Source Project
 * Copyright (C) 2014 The Android Open Source Project
 * Copyright (C) 2015 The Android Open Source Project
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

import { sprintf } from "sprintf-js";
import { IAnimatableView } from "../shared/IAnimatableView";

const { random, round, trunc } = Math;

function lerp(x: number, a: number, b: number) {
    return (b - a) * x + a;
}

function rlerp(v: number, a: number, b: number) {
    return (v - a) / (b - a);
}

function clamp(f: number) {
    return f < 0 ? 0 : f > 1 ? 1 : f;
}

function frand2(a: number, b: number) {
    return lerp(random(), a, b);
}

function irand(a: number, b: number) {
    return round(frand2(a, b));
}

let DEBUG = false;
const DEBUG_DRAW = false;
const AUTOSTART = true;
const HAVE_STARS = true;
let DEBUG_SPEED_MULTIPLIER = 1;
let DEBUG_IDDQD = false;

const DEFAULT_PLAYERS = 1;
const MIN_PLAYERS = 1;
const CONTROLLER_VIBRATION_MULTIPLIER = 2;

const DAY = 0, NIGHT = 1, TWILIGHT = 2, SUNSET = 3;
const SKIES = [
    [0xFFc0c0FF, 0xFFa0a0FF], // DAY
    [0xFF000010, 0xFF000000], // NIGHT
    [0xFF000040, 0xFF000010], // TWILIGHT
    [0xFFa08020, 0xFF204080], // SUNSET
];
const SCENE_CITY = 0, SCENE_TX = 1, SCENE_ZRH = 2;


function argbHexToRgbaString(color: number) {
    // android webview with targetSdk<28 does not support 8digit hex colors
    return "rgba(" +
        ((color >>> 16) & 0xff) + "," +
        ((color >>> 8) & 0xff) + "," +
        ((color) & 0xff) + "," +
        (((color >>> 24) & 0xff) / 0xff) + ")";
}

function L(s: string, ...objects: any[]) {
    if (DEBUG) {
        const TAG = "LLand";
        console.log(TAG, sprintf(s, objects));
    }
}

function dp2px(dp: number): number {
    return dp * (window.devicePixelRatio || 1);
}

const enum LandConfig {
    l_obstacle_spacing = 380,
    l_translation_per_sec = 100,
    l_boost_dv = 550,
    l_player_hit_size = 40,
    l_player_size = 40,
    l_obstacle_width = 90,
    l_obstacle_stem_width = 12,
    l_obstacle_gap = 170,
    l_obstacle_height_min = 40,
    l_building_width_min = 20,
    l_building_width_max = 250,
    l_building_height_min = 20,
    l_cloud_size_min = 10,
    l_cloud_size_max = 100,
    l_sun_size = 45,
    l_moon_size = 30,
    l_star_size_min = 3,
    l_star_size_max = 5,
    l_G = 30,
    l_max_v = 1000,
    l_scenery_z = 6,
    l_obstacle_z = 18,
    l_player_z = 18,
    l_player_z_boost = 20,
    l_hud_z = 35,

    m_obstacle_spacing = 380,
    m_translation_per_sec = 100,
    m_boost_dv = 550,
    m_player_hit_size = 40,
    m_player_size = 40,
    m_obstacle_width = 130,
    m_obstacle_stem_width = 8,
    m_obstacle_gap = 140,
    m_obstacle_height_min = 48,
    m_building_width_min = 50,
    m_building_width_max = 250,
    m_building_height_min = 20,
    m_cloud_size_min = 10,
    m_cloud_size_max = 100,
    m_sun_size = 45,
    m_moon_size = 30,
    m_star_size_min = 3,
    m_star_size_max = 5,
    m_G = 30,
    m_max_v = 1000,
    m_scenery_z = 6,
    m_obstacle_z = 18,
    m_player_z = 18,
    m_player_z_boost = 20,
    m_hud_z = 10,
}

class Params {
    TRANSLATION_PER_SEC: number;
    OBSTACLE_SPACING: number; OBSTACLE_PERIOD: number;
    BOOST_DV: number;
    PLAYER_HIT_SIZE: number;
    PLAYER_SIZE: number;
    OBSTACLE_WIDTH: number; OBSTACLE_STEM_WIDTH: number;
    OBSTACLE_GAP: number;
    OBSTACLE_MIN: number;
    BUILDING_WIDTH_MIN: number; BUILDING_WIDTH_MAX: number;
    BUILDING_HEIGHT_MIN: number;
    CLOUD_SIZE_MIN: number; CLOUD_SIZE_MAX: number;
    STAR_SIZE_MIN: number; STAR_SIZE_MAX: number;
    G: number;
    MAX_V: number;
    SCENERY_Z: number; OBSTACLE_Z: number; PLAYER_Z: number; PLAYER_Z_BOOST: number; HUD_Z: number;

    constructor(isL: boolean) {
        if (isL) {
            this.TRANSLATION_PER_SEC = dp2px(LandConfig.m_translation_per_sec);
            this.OBSTACLE_SPACING = dp2px(LandConfig.m_obstacle_spacing);
            this.OBSTACLE_PERIOD = trunc(this.OBSTACLE_SPACING / this.TRANSLATION_PER_SEC);
            this.BOOST_DV = dp2px(LandConfig.m_boost_dv);
            this.PLAYER_HIT_SIZE = dp2px(LandConfig.m_player_hit_size);
            this.PLAYER_SIZE = dp2px(LandConfig.m_player_size);
            this.OBSTACLE_WIDTH = dp2px(LandConfig.m_obstacle_width);
            this.OBSTACLE_STEM_WIDTH = dp2px(LandConfig.m_obstacle_stem_width);
            this.OBSTACLE_GAP = dp2px(LandConfig.m_obstacle_gap);
            this.OBSTACLE_MIN = dp2px(LandConfig.m_obstacle_height_min);
            this.BUILDING_HEIGHT_MIN = dp2px(LandConfig.m_building_height_min);
            this.BUILDING_WIDTH_MIN = dp2px(LandConfig.m_building_width_min);
            this.BUILDING_WIDTH_MAX = dp2px(LandConfig.m_building_width_max);
            this.CLOUD_SIZE_MIN = dp2px(LandConfig.m_cloud_size_min);
            this.CLOUD_SIZE_MAX = dp2px(LandConfig.m_cloud_size_max);
            this.STAR_SIZE_MIN = dp2px(LandConfig.m_star_size_min);
            this.STAR_SIZE_MAX = dp2px(LandConfig.m_star_size_max);

            this.G = dp2px(LandConfig.m_G);
            this.MAX_V = dp2px(LandConfig.m_max_v);

            this.SCENERY_Z = dp2px(LandConfig.m_scenery_z);
            this.OBSTACLE_Z = dp2px(LandConfig.m_obstacle_z);
            this.PLAYER_Z = dp2px(LandConfig.m_player_z);
            this.PLAYER_Z_BOOST = dp2px(LandConfig.m_player_z_boost);
            this.HUD_Z = dp2px(LandConfig.m_hud_z);

            // Sanity checking
            if (this.OBSTACLE_MIN <= this.OBSTACLE_WIDTH / 2) {
                L("error: obstacles might be too short, adjusting");
                this.OBSTACLE_MIN = this.OBSTACLE_WIDTH / 2 + 1;
            }
        } else {
            this.TRANSLATION_PER_SEC = dp2px(LandConfig.l_translation_per_sec);
            this.OBSTACLE_SPACING = dp2px(LandConfig.l_obstacle_spacing);
            this.OBSTACLE_PERIOD = trunc(this.OBSTACLE_SPACING / this.TRANSLATION_PER_SEC);
            this.BOOST_DV = dp2px(LandConfig.l_boost_dv);
            this.PLAYER_HIT_SIZE = dp2px(LandConfig.l_player_hit_size);
            this.PLAYER_SIZE = dp2px(LandConfig.l_player_size);
            this.OBSTACLE_WIDTH = dp2px(LandConfig.l_obstacle_width);
            this.OBSTACLE_STEM_WIDTH = dp2px(LandConfig.l_obstacle_stem_width);
            this.OBSTACLE_GAP = dp2px(LandConfig.l_obstacle_gap);
            this.OBSTACLE_MIN = dp2px(LandConfig.l_obstacle_height_min);
            this.BUILDING_HEIGHT_MIN = dp2px(LandConfig.l_building_height_min);
            this.BUILDING_WIDTH_MIN = dp2px(LandConfig.l_building_width_min);
            this.BUILDING_WIDTH_MAX = dp2px(LandConfig.l_building_width_max);
            this.CLOUD_SIZE_MIN = dp2px(LandConfig.l_cloud_size_min);
            this.CLOUD_SIZE_MAX = dp2px(LandConfig.l_cloud_size_max);
            this.STAR_SIZE_MIN = dp2px(LandConfig.l_star_size_min);
            this.STAR_SIZE_MAX = dp2px(LandConfig.l_star_size_max);

            this.G = dp2px(LandConfig.l_G);
            this.MAX_V = dp2px(LandConfig.l_max_v);

            this.SCENERY_Z = dp2px(LandConfig.l_scenery_z);
            this.OBSTACLE_Z = dp2px(LandConfig.l_obstacle_z);
            this.PLAYER_Z = dp2px(LandConfig.l_player_z);
            this.PLAYER_Z_BOOST = dp2px(LandConfig.l_player_z_boost);
            this.HUD_Z = dp2px(LandConfig.l_hud_z);
        }
    }
}

class LMLand {
    isL: boolean;
    params: Params;
    SHOW_TOUCHES: boolean;
    DEBUG_SPEED_MULTIPLIER: number;
    MAX_PLAYERS: number;

    mAnim: number;
    mVibrator?: typeof navigator.vibrate;

    mSplash: IAnimatableView;
    mScoreFields: any;
    mPlayers: Player[] = [];
    mObstaclesInPlay: Obstacle[] = [];

    t: number = 0;
    dt: number = 0;

    mLastPipeTime: number = 0; // in sec
    mCurrentPipeId: number = 0; // basically, equivalent to the current score
    mWidth: number = 0; mHeight: number = 0;
    mAnimating: number = 0; mPlaying: boolean = false;
    mFrozen: number = 0; // after death, a short backoff
    mCountdown: number = 0;
    mFlipped: number = 0;

    mTaps: number = 0;

    mTimeOfDay: number;
    mScene: number;
    SCENE_COUNT: number;

    mTouchPaint: number;
    mPlayerTracePaint: number;

    mGameControllers: Gamepad[] = [];

    constructor(isL: boolean) {
        this.isL = isL;
        this.params = new Params(isL);
        this.SHOW_TOUCHES = !isL;
        this.DEBUG_SPEED_MULTIPLIER = isL ? 1 : 0.5;

        this.mTimeOfDay = irand(0, isL ? SKIES.length : (SKIES.length - 1));
        this.SCENE_COUNT = isL ? 1 : 3;
        this.mScene = isL ? SCENE_CITY : irand(0, this.SCENE_COUNT);

        this.mTouchPaint = 0x80FFFFFF;
        this.mPlayerTracePaint = 0x80FFFFFF;

        this.setupPlayers(DEFAULT_PLAYERS);
    }

    onAttachedToWindow() {
        this.reset();
        if (AUTOSTART) {
            this.start(false);
        }
    }

    getGameWidth() {
        return this.mWidth;
    }

    getGameHeight() {
        return this.mHeight;
    }

    getGameTime() {
        return this.t;
    }

    getLastTimeStep() {
        return this.dt;
    }

    setScoreFieldHolder(ViewGroup vg) {
        mScoreFields = vg;
        if (vg != null) {
            final LayoutTransition lt = new LayoutTransition();
            lt.setDuration(250);
            mScoreFields.setLayoutTransition(lt);
        }
        for (Player p : mPlayers) {
            mScoreFields.addView(p.mScoreField,
                    new MarginLayoutParams(
                            MarginLayoutParams.WRAP_CONTENT,
                            MarginLayoutParams.MATCH_PARENT));
        }
    }

    setSplash(v: IAnimatableView) {
        this.mSplash = v;
    }

    getGameControllers() {
        const mGameControllers = this.mGameControllers;
        mGameControllers.length = 0;
        const devices = navigator.getGamepads();
        for (const dev of devices) {
            if (dev && !mGameControllers.includes(dev)) {
                mGameControllers.push(dev);
            }
        }
        return mGameControllers;
    }

    getControllerPlayer(id) {
        // TODO implement gamepad
        return 0;
    }
}
