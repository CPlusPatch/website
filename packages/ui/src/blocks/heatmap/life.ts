const ALIVE = 4;

/** Generations kept to spot a loop. */
const MEMORY = 12;

/** Generations the activity is averaged over. */
const WINDOW = 20;

// CALM and FLAT are shares of the board, tuned on the 52 by 7 SEED.

/** Average share of cells changing per generation, below which a board is calm. */
const CALM = 30 / (52 * 7);

/** Below this share of cells differing from the row above, a board is flat. */
const FLAT = 40 / (52 * 7);

/** A 52 by 7 soup picked to stay lively for about 200 generations. */
const SEED = [
    ".......OOOOO.OO...O.O...OO.O.O.O...OO..O.O.OO..O....",
    "OOOO...O..O.O.O....OO....OOO.O...OO.O..OO...O.OO...O",
    ".O....OO..OO..OO.O...O..OOOO........O.OOOOOOO.O.O...",
    "OOO.O....O.O.OOO.OOO.O.O..O..OO....OOOO.O....OO.OOO.",
    "OO...OO....O....OO.O..O......O....OOOO.O...O...OOOOO",
    ".OOO...O..OO..O..O..OOO.OO.O.O.O.OO.O........OOO..OO",
    "....OO.O..O.O..O.O.....O..O.O...O.OOO.OO..O.O.O.OOOO",
];

/**
 * Game of Life on a wrapping board. Starts from SEED if it fits, else from
 * `start`'s busiest cells. Restarts from a random soup when it dies, loops,
 * calms or goes flat. Returns a function that steps it and gives the levels.
 */
export const life = (
    columns: number,
    rows: number,
    start: ArrayLike<number>,
) => {
    const levels = Uint8Array.from(start);
    let alive = levels.map((level) => (level >= ALIVE - 1 ? 1 : 0));
    if (rows === SEED.length && columns === SEED[0]?.length) {
        alive = Uint8Array.from(SEED.join(""), (char) =>
            char === "O" ? 1 : 0,
        );
    }
    const seen: string[] = [];
    const changes: number[] = [];

    const generation = () => {
        const next = alive.map((cell, i) => {
            const row = Math.floor(i / columns);
            const column = i % columns;
            let neighbours = 0;
            for (const dr of [-1, 0, 1]) {
                for (const dc of [-1, 0, 1]) {
                    if (!dr && !dc) continue;
                    const r = (row + dr + rows) % rows;
                    const c = (column + dc + columns) % columns;
                    neighbours += alive[r * columns + c] ?? 0;
                }
            }
            return neighbours === 3 || (neighbours === 2 && cell) ? 1 : 0;
        });

        changes.push(
            next.reduce((sum, cell, i) => sum + (cell ^ (alive[i] ?? 0)), 0),
        );
        if (changes.length > WINDOW) changes.shift();
        const calm =
            changes.length === WINDOW &&
            changes.reduce((sum, n) => sum + n, 0) / WINDOW <
                CALM * alive.length;
        const flat =
            next.reduce(
                (sum, cell, i) =>
                    sum + (cell ^ (next[(i + columns) % next.length] ?? 0)),
                0,
            ) <
            FLAT * alive.length;

        const state = next.join("");
        if (!next.includes(1) || seen.includes(state) || calm || flat) {
            seen.length = 0;
            changes.length = 0;
            return next.map(() => (Math.random() < 0.35 ? 1 : 0));
        }
        seen.push(state);
        if (seen.length > MEMORY) seen.shift();
        return next;
    };

    return () => {
        alive = generation();
        for (const [i, cell] of alive.entries()) {
            levels[i] = cell ? ALIVE : Math.max(0, (levels[i] ?? 0) - 1);
        }
        return levels;
    };
};
