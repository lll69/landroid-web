import JSBI from "jsbi";

interface IBI {
    add(b: IBI): IBI;
    subtract(b: IBI): IBI;
    multiply(b: IBI): IBI;
    divide(b: IBI): IBI;
    remainder(b: IBI): IBI;
    shiftLeft(b: IBI): IBI;
    shiftRight(b: IBI): IBI;
    and(b: IBI): IBI;
    or(b: IBI): IBI;
    xor(b: IBI): IBI;
    lt(b: IBI): boolean;
    gt(b: IBI): boolean;
    leq(b: IBI): boolean;
    geq(b: IBI): boolean;
    eq(b: IBI): boolean;
    neq(b: IBI): boolean;
    negate(): IBI;
    not(): IBI;
    toString(radix?: number): string;
    toNumber(): number;
}

class NativeBI implements IBI {
    a: bigint;
    constructor(a: bigint) {
        this.a = a;
    }
    add(b: IBI): IBI {
        return new NativeBI(this.a + (b as NativeBI).a);
    }
    subtract(b: IBI): IBI {
        return new NativeBI(this.a - (b as NativeBI).a);
    }
    multiply(b: IBI): IBI {
        return new NativeBI(this.a * (b as NativeBI).a);
    }
    divide(b: IBI): IBI {
        return new NativeBI(this.a / (b as NativeBI).a);
    }
    remainder(b: IBI): IBI {
        return new NativeBI(this.a % (b as NativeBI).a);
    }
    shiftLeft(b: IBI): IBI {
        return new NativeBI(this.a << (b as NativeBI).a);
    }
    shiftRight(b: IBI): IBI {
        return new NativeBI(this.a >> (b as NativeBI).a);
    }
    and(b: IBI): IBI {
        return new NativeBI(this.a & (b as NativeBI).a);
    }
    or(b: IBI): IBI {
        return new NativeBI(this.a | (b as NativeBI).a);
    }
    xor(b: IBI): IBI {
        return new NativeBI(this.a ^ (b as NativeBI).a);
    }
    lt(b: IBI): boolean {
        return this.a < (b as NativeBI).a;
    }
    gt(b: IBI): boolean {
        return this.a > (b as NativeBI).a;
    }
    leq(b: IBI): boolean {
        return this.a <= (b as NativeBI).a;
    }
    geq(b: IBI): boolean {
        return this.a >= (b as NativeBI).a;
    }
    eq(b: IBI): boolean {
        return this.a == (b as NativeBI).a;
    }
    neq(b: IBI): boolean {
        return this.a != (b as NativeBI).a;
    }
    negate(): IBI {
        return new NativeBI(-this.a);
    }
    not(): IBI {
        return new NativeBI(~this.a);
    }
    toString(radix?: number): string {
        return this.a.toString(radix);
    }
    toNumber(): number {
        return Number(this.a);
    }
}

class PolyfillBI implements IBI {
    a: JSBI;
    constructor(a: JSBI) {
        this.a = a;
    }
    add(b: IBI): IBI {
        return new PolyfillBI(JSBI.add(this.a, (b as PolyfillBI).a));
    }
    subtract(b: IBI): IBI {
        return new PolyfillBI(JSBI.subtract(this.a, (b as PolyfillBI).a));
    }
    multiply(b: IBI): IBI {
        return new PolyfillBI(JSBI.multiply(this.a, (b as PolyfillBI).a));
    }
    divide(b: IBI): IBI {
        return new PolyfillBI(JSBI.divide(this.a, (b as PolyfillBI).a));
    }
    remainder(b: IBI): IBI {
        return new PolyfillBI(JSBI.remainder(this.a, (b as PolyfillBI).a));
    }
    shiftLeft(b: IBI): IBI {
        return new PolyfillBI(JSBI.leftShift(this.a, (b as PolyfillBI).a));
    }
    shiftRight(b: IBI): IBI {
        return new PolyfillBI(JSBI.signedRightShift(this.a, (b as PolyfillBI).a));
    }
    and(b: IBI): IBI {
        return new PolyfillBI(JSBI.bitwiseAnd(this.a, (b as PolyfillBI).a));
    }
    or(b: IBI): IBI {
        return new PolyfillBI(JSBI.bitwiseOr(this.a, (b as PolyfillBI).a));
    }
    xor(b: IBI): IBI {
        return new PolyfillBI(JSBI.bitwiseXor(this.a, (b as PolyfillBI).a));
    }
    lt(b: IBI): boolean {
        return JSBI.lessThan(this.a, (b as PolyfillBI).a);
    }
    gt(b: IBI): boolean {
        return JSBI.greaterThan(this.a, (b as PolyfillBI).a);
    }
    leq(b: IBI): boolean {
        return JSBI.lessThanOrEqual(this.a, (b as PolyfillBI).a);
    }
    geq(b: IBI): boolean {
        return JSBI.greaterThanOrEqual(this.a, (b as PolyfillBI).a);
    }
    eq(b: IBI): boolean {
        return JSBI.equal(this.a, (b as PolyfillBI).a);
    }
    neq(b: IBI): boolean {
        return JSBI.notEqual(this.a, (b as PolyfillBI).a);
    }
    negate(): IBI {
        return new PolyfillBI(JSBI.unaryMinus(this.a));
    }
    not(): IBI {
        return new PolyfillBI(JSBI.bitwiseNot(this.a));
    }
    toString(radix?: number): string {
        return this.a.toString(radix);
    }
    toNumber(): number {
        return JSBI.toNumber(this.a);
    }
}

function BI(arg: number | string | boolean): IBI {
    if (typeof BigInt != "undefined") {
        return new NativeBI(BigInt(arg));
    }
    return new PolyfillBI(JSBI.BigInt(arg));
}
BI.ZERO = BI(0);

export { BI, type IBI };
