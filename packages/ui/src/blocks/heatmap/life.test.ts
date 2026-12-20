/// <reference types="deno" />
import { assert, assertEquals } from "@std/assert";
import { life } from "./life.ts";

/** A board's levels from rows of digits, like `["00400", ...]`. */
const board = (...rows: string[]) => Uint8Array.from(rows.join(""), Number);

const withRandom = (value: number, run: () => void) => {
    const original = Math.random;
    Math.random = () => value;

    try {
        run();
    } finally {
        Math.random = original;
    }
};

Deno.test("a dead board restarts from a random soup", () => {
    withRandom(0.1, () => {
        const step = life(5, 5, new Uint8Array(25));

        const levels = step();

        assertEquals(levels, new Uint8Array(25).fill(4));
    });
});

Deno.test("a board the size of the seed starts from the seed", () => {
    withRandom(0.9, () => {
        const step = life(52, 7, new Uint8Array(52 * 7));

        const levels = step();

        assert(levels.includes(4));
    });
});

Deno.test("a small board steps instead of restarting", () => {
    withRandom(0.99, () => {
        const step = life(
            5,
            5,
            board("00000", "00400", "00400", "00400", "00000"),
        );

        const levels = step();

        assertEquals(
            levels,
            board("00000", "00300", "04440", "00300", "00000"),
        );
    });
});

Deno.test("a level 3 cell counts as alive", () => {
    withRandom(0.99, () => {
        const step = life(
            5,
            5,
            board("00000", "00400", "00300", "00400", "00000"),
        );

        const levels = step();

        assertEquals(
            levels,
            board("00000", "00300", "04440", "00300", "00000"),
        );
    });
});

Deno.test("a level 2 cell does not count as alive", () => {
    withRandom(0.99, () => {
        const step = life(
            5,
            5,
            board("00000", "00400", "00200", "00400", "00000"),
        );

        const levels = step();

        assertEquals(
            levels,
            board("00000", "00300", "00100", "00300", "00000"),
        );
    });
});

Deno.test("a pattern across the top and bottom edge wraps", () => {
    withRandom(0.99, () => {
        const step = life(
            5,
            5,
            board("00400", "00400", "00000", "00000", "00400"),
        );

        const levels = step();

        assertEquals(
            levels,
            board("04440", "00300", "00000", "00000", "00300"),
        );
    });
});
