/*
 * Copyright 2010-2021 JetBrains s.r.o. and Kotlin Programming Language contributors.
 * Use of this source code is governed by the Apache 2.0 license that can be found in the license/LICENSE.txt file.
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

import { ARandom } from "@thi.ng/random";
import { XorWowRandom } from "./XorWowRandom";
import { BI, IBI } from "./BI";

const BI32 = BI(32);
const MAX_U32 = BI(0xffffffff);

export function newRandom(seed: IBI): ARandom {
    const seed1 = seed.and(MAX_U32).toNumber();
    const seed2 = seed.shiftRight(BI32).and(MAX_U32).toNumber();
    const random = new XorWowRandom(seed1, seed2);
    // some trivial seeds can produce several values with zeroes in upper bits, so we discard first 64
    return random;
}
