// Sanity Studio uses ES2023+ built-ins that older browsers lack (e.g. Chrome 109, the last
// version on Windows 7/8). Must be imported before anything from "sanity".
/* eslint-disable @typescript-eslint/no-explicit-any */

function define(target: any, name: string, value: unknown) {
  if (typeof target[name] === "function") return;
  Object.defineProperty(target, name, { value, writable: true, configurable: true, enumerable: false });
}

const ArrayProto = Array.prototype as any;

define(ArrayProto, "toSpliced", function (this: unknown[], ...args: [number, number?, ...unknown[]]) {
  const copy = Array.prototype.slice.call(this);
  if (args.length === 0) return copy;
  (copy.splice as (...a: unknown[]) => unknown[])(...args);
  return copy;
});
define(ArrayProto, "toSorted", function (this: unknown[], compare?: (a: unknown, b: unknown) => number) {
  return Array.prototype.slice.call(this).sort(compare);
});
define(ArrayProto, "toReversed", function (this: unknown[]) {
  return Array.prototype.slice.call(this).reverse();
});
define(ArrayProto, "with", function (this: unknown[], index: number, value: unknown) {
  const copy = Array.prototype.slice.call(this);
  const i = index < 0 ? copy.length + index : index;
  if (i < 0 || i >= copy.length) throw new RangeError("Invalid index");
  copy[i] = value;
  return copy;
});
define(ArrayProto, "findLast", function (this: unknown[], fn: (v: unknown, i: number, a: unknown[]) => boolean, thisArg?: unknown) {
  for (let i = this.length - 1; i >= 0; i--) if (fn.call(thisArg, this[i], i, this)) return this[i];
  return undefined;
});
define(ArrayProto, "findLastIndex", function (this: unknown[], fn: (v: unknown, i: number, a: unknown[]) => boolean, thisArg?: unknown) {
  for (let i = this.length - 1; i >= 0; i--) if (fn.call(thisArg, this[i], i, this)) return i;
  return -1;
});

define(Object, "groupBy", function (items: Iterable<unknown>, fn: (v: unknown, i: number) => PropertyKey) {
  const out: Record<PropertyKey, unknown[]> = Object.create(null);
  let i = 0;
  for (const item of items) {
    const key = fn(item, i++);
    (out[key] ||= []).push(item);
  }
  return out;
});
define(Map, "groupBy", function (items: Iterable<unknown>, fn: (v: unknown, i: number) => unknown) {
  const out = new Map<unknown, unknown[]>();
  let i = 0;
  for (const item of items) {
    const key = fn(item, i++);
    const list = out.get(key);
    if (list) list.push(item);
    else out.set(key, [item]);
  }
  return out;
});

define(Promise, "withResolvers", function () {
  let resolve!: (v: unknown) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
});

const SetProto = Set.prototype as any;
const keysOf = (other: any): unknown[] => Array.from(typeof other.keys === "function" ? other.keys() : other);

define(SetProto, "union", function (this: Set<unknown>, other: any) {
  const out = new Set(this);
  for (const v of keysOf(other)) out.add(v);
  return out;
});
define(SetProto, "intersection", function (this: Set<unknown>, other: any) {
  const o = new Set(keysOf(other));
  return new Set([...this].filter((v) => o.has(v)));
});
define(SetProto, "difference", function (this: Set<unknown>, other: any) {
  const o = new Set(keysOf(other));
  return new Set([...this].filter((v) => !o.has(v)));
});
define(SetProto, "symmetricDifference", function (this: Set<unknown>, other: any) {
  const out = new Set(this);
  for (const v of keysOf(other)) {
    if (this.has(v)) out.delete(v);
    else out.add(v);
  }
  return out;
});
define(SetProto, "isSubsetOf", function (this: Set<unknown>, other: any) {
  const o = new Set(keysOf(other));
  return [...this].every((v) => o.has(v));
});
define(SetProto, "isSupersetOf", function (this: Set<unknown>, other: any) {
  return keysOf(other).every((v) => this.has(v));
});
define(SetProto, "isDisjointFrom", function (this: Set<unknown>, other: any) {
  const o = new Set(keysOf(other));
  return [...this].every((v) => !o.has(v));
});

export {};
