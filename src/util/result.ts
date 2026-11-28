/**
 * A value that either a success (Ok) or an error (Err)
 *
 * Construct a success with { val: ... } and an error with { err: ... }
 */
export type Result<T, E> = Ok<T> | Err<E>;

// If these look weird, it's because TypeScript is weird
// This is to get type narrowing to work most of the time

/** A success value */
export interface Ok<T> {
    val: T;
    err?: never;
}
/** An error value */
export interface Err<E> {
    err: E;
    val?: never;
}

/**
 * A value that is either `void` or an error
 *
 * Construct success with `{}` and an error with `{ err: ... }`
 */
export type Void<E> = { val?: never; err?: never } | { err: E };
/** A value that is a success `void` */
export type VoidOk = Record<string, never>;

// https://github.com/Pistonite/pure/blob/main/src/result/index.ts
/** Try best effort converting an error to a string */
export const errstr = (e: unknown, recursing?: boolean): string => {
    if (typeof e === "string") {
        return e;
    }
    if (!e) {
        // oxlint-disable-next-line typescript/restrict-template-expressions
        return `${e}`;
    }
    if (typeof e === "object") {
        if ("message" in e) {
            if (!recursing) {
                return errstr(e.message, true);
            }
            // assume string to avoid recursing too deeply
            // oxlint-disable-next-line typescript/restrict-template-expressions
            return `${e.message}`;
        }
        if ("toString" in e) {
            // we check it
            // oxlint-disable-next-line typescript/no-base-to-string
            const s = e.toString();
            if (s !== "[object Object]") {
                if (!recursing) {
                    return errstr(s, true);
                }
                return `${s}`;
            }
        }
        // try less-likely fields
        if ("msg" in e) {
            if (!recursing) {
                return errstr(e.msg, true);
            }
            // assume string to avoid recursing too deeply
            // oxlint-disable-next-line typescript/restrict-template-expressions
            return `${e.msg}`;
        }
        if ("code" in e) {
            if (!recursing) {
                return `error code: ${errstr(e.code, true)}`;
            }
            // assume string to avoid recursing too deeply
            // oxlint-disable-next-line typescript/restrict-template-expressions
            return `${e.code}`;
        }
    }
    // oxlint-disable-next-line typescript/no-base-to-string typescript/restrict-template-expressions
    return `${e}`;
};
