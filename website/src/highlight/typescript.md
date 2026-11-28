# Highlight Test - TypeScript

```typescript
// line comment
/* block comment */
/**
 * JSDoc comment
 * @param value - the input value
 * @returns the output
 * @deprecated use something else
 */
"use strict";

import fs from "node:fs";
import * as path from "node:path";
import { readFile, type Stats, writeFile as write } from "node:fs/promises";
import type { Config } from "./config.ts";
import json from "./data.json" with { type: "json" };
import "./side-effect.ts";

export { readFile };
export type { Config };
export * from "./reexport.ts";
export * as ns from "./namespace.ts";
export default function defaultFn() {}

// primitives and literals
const num: number = 42;
const float = 3.14e-10;
const hex = 0xff_ff;
const octal = 0o777;
const binary = 0b1010;
const big: bigint = 1_000_000n;
const str: string = "double" + 'single';
const tmpl = `template ${num + 1} and ${`nested ${str}`}`;
const bool: boolean = true || false;
const nothing: null = null;
const undef: undefined = undefined;
const sym: unique symbol = Symbol("sym");
const regex = /^[a-z]+(\d{2,3})?$/gi;
const escapes = "tab\tnewline\n\u{1F600}\x41\\";
let anything: any = NaN;
let unk: unknown = Infinity;
var legacy: never;
void 0;

// operators
let a = 1, b = 2;
a += b; a -= b; a *= b; a /= b; a %= b; a **= 2;
a <<= 1; a >>= 1; a >>>= 1; a &= 1; a |= 1; a ^= 1;
let c = a ?? b;
c ||= 1; c &&= 2; c ??= 3;
const cmp = a === b && a !== b || a == b && a != b && a < b && a >= b;
const bits = ~a & b | a ^ b << 2 >> 1 >>> 0;
const ternary = a > b ? "a" : "b";
const optional = json?.foo?.[0]?.(1);
const nonNull = document.getElementById("app")!;
const spread = [...[1, 2, 3], ...new Set([4])];
const isIn = "foo" in json;
const isInstance = nonNull instanceof HTMLElement;
const kind = typeof a;
delete (json as any).foo;
a++; --b;

// type annotations
type Id = string | number;
type Point = { readonly x: number; y?: number };
type Tuple = [first: string, second?: number, ...rest: boolean[]];
type ReadonlyArr = readonly string[];
type Fn = (a: number, b: string) => void;
type Ctor = new (...args: any[]) => object;
type AbstractCtor = abstract new () => object;
type Union = "a" | "b" | "c";
type Intersection = Point & { z: number };
type Keys = keyof Point;
type ValueOf<T> = T[keyof T];
type TypeOfNum = typeof num;
type Index = Point["x"];
type Template = `prefix-${Union}-suffix`;
type Upper = Uppercase<Union>;

// generics, conditional, mapped, infer
type Nullable<T> = T | null | undefined;
type Unwrap<T> = T extends Promise<infer U> ? Unwrap<U> : T;
type ElementOf<T> = T extends readonly (infer E extends string)[] ? E : never;
type Mutable<T> = { -readonly [K in keyof T]-?: T[K] };
type Getters<T> = {
    [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};
type Recursive<T> = T extends object ? { [K in keyof T]: Recursive<T[K]> } : T;
type Constrained<T extends object = {}, const U = unknown> = [T, U];
type InOut<in out T> = (x: T) => T;

// type predicates and assertions
function isString(x: unknown): x is string {
    return typeof x === "string";
}
function assertDefined<T>(x: T): asserts x is NonNullable<T> {
    if (x === undefined || x === null) {
        throw new Error("undefined");
    }
}
function assertTrue(cond: unknown): asserts cond {}

// interfaces
interface Shape {
    readonly name: string;
    area(): number;
    scale?(factor: number): void;
    [key: string]: unknown;
    (call: number): string;
    new (ctor: number): Shape;
}
interface Square extends Shape, Iterable<number> {
    side: number;
}
declare global {
    interface Window {
        myGlobal: string;
    }
}

// enums
enum Direction {
    Up = 1,
    Down,
    Left = "LEFT",
    Right = Left.length,
}
const enum Flags {
    None = 0,
    A = 1 << 0,
    B = 1 << 1,
    AB = A | B,
}
declare enum Ambient { X }

// namespaces and modules
namespace Outer.Inner {
    export const value = 1;
}
declare module "some-module" {
    export function fn(): void;
}
declare module "*.css";
declare const VERSION: string;
declare function declared(x: number): string;

// functions
function add(a: number, b: number = 0, ...rest: number[]): number {
    return a + b + rest.reduce((x, y) => x + y, 0);
}
function overload(x: string): string;
function overload(x: number): number;
function overload(x: string | number) {
    return x;
}
function withThis(this: Window, ev: Event): void {}
function* generator(): Generator<number, void, unknown> {
    yield 1;
    yield* [2, 3];
}
async function asyncFn(): Promise<void> {
    await Promise.all([asyncFn()]);
    for await (const chunk of asyncGen()) {
        console.log(chunk);
    }
}
async function* asyncGen() {
    yield await Promise.resolve(1);
}
const arrow = <T,>(x: T): T => x;
const asyncArrow = async (x: number) => {
    return x * 2;
};
const iife = (() => 1)();
const destructured = ({ a, b: renamed = 2, ...others }: Record<string, number>) => [a, renamed, others];
const [first, , third = 3, ...tail] = [1, 2, 3, 4];

// classes
abstract class Animal<T> implements Shape {
    static count = 0;
    static #secret = "private static";
    #privateField = 1;
    private priv: string = "p";
    protected prot = 2;
    public readonly name: string;
    declare declaredField: number;
    accessor auto = 0;
    [key: string]: unknown;

    static {
        Animal.count = 1;
    }

    constructor(name: string, public param: T, private readonly other?: number) {
        this.name = name;
    }

    abstract area(): number;

    get value(): number {
        return this.#privateField;
    }
    set value(v: number) {
        this.#privateField = v;
    }

    #privateMethod() {
        return #privateField in this;
    }

    static create(): void {}
}

class Dog extends Animal<string> {
    override area(): number {
        super.area?.();
        return 0;
    }
}

// decorators
function logged(target: any, context: ClassMethodDecoratorContext) {
    return target;
}
@sealed
class Decorated {
    @logged
    method() {}

    @Reflect.metadata("key", "value")
    prop = 1;
}
function sealed(constructor: Function) {}

// casts and satisfies
const casted = <string>anything;
const asCasted = anything as unknown as number[];
const constant = { a: 1, b: [1, 2] } as const;
const satisfied = { x: 1 } satisfies Point;

// control flow
label: for (let i = 0; i < 10; i++) {
    if (i === 2) {
        continue label;
    } else if (i === 5) {
        break label;
    } else {
        debugger;
    }
}
for (const key in json) {}
for (const v of [1, 2]) {}
while (false) {}
do {} while (false);
switch (a as number) {
    case 1:
        break;
    default:
        break;
}
try {
    throw new TypeError("bad");
} catch (e: unknown) {
    if (e instanceof Error) console.error(e.message);
} finally {
    // done
}
try {} catch {}

// explicit resource management
{
    using res = { [Symbol.dispose]() {} };
    await using ares = { async [Symbol.asyncDispose]() {} };
}

// objects
const obj = {
    a,
    "quoted-key": 1,
    [`computed${a}`]: 2,
    method() {},
    get getter() { return 1; },
    set setter(v: number) {},
    async *asyncGenMethod() {},
    ...constant,
};

// builtins, globals
console.log(globalThis, Math.PI, JSON.stringify(obj), Object.keys(obj));
const map = new Map<string, Array<number>>();
const weak = new WeakMap<object, Promise<void>>();
const date = new Date();
const meta = import.meta.url;
const dyn = await import("./dynamic.ts");
const target = new.target;
export = obj;
import legacyRequire = require("legacy");
/// <reference types="node" />
```
