/**
 * Where windows go. Pure, so it's tested without a DOM.
 * Rects are in CSS pixels from the desktop's top-left corner.
 *
 * @module
 */

export type Size = { width: number; height: number };

export type Floored = Size & {
    /** The narrowest its content fits in before it overflows or crops. */
    floor?: number;
};

export type Rect = Size & { x: number; y: number };

export type Cascade = {
    /**
     * Where the first window opens, the margin at every edge, and the gap
     * between windows side by side.
     */
    origin: { x: number; y: number };
    step: number;
    /**
     * Same as `--window-min-width` and `--window-min-height` in window-
     * manager.css.
     */
    min: Size;
};

export const DEFAULT_CASCADE: Cascade = {
    origin: { x: 24, y: 24 },
    step: 32,
    min: { width: 256, height: 160 },
};

/**
 * Room for the focus ring outside a window's frame (2px outline at 2px offset
 * in window.css). The desktop clips beyond it.
 */
export const FOCUS_RING = 4;

/**
 * The least share of its own width `arrange` narrows a window to, before the
 * windows overlap instead.
 */
const NARROWEST = 0.75;

/**
 * Pixels of a dragged window's title bar that stay on the desktop: enough to
 * show beside the close button and grab.
 */
export const GRIP = 96;

export const fit = (size: Size, desktop: Size): Size => ({
    width: Math.min(size.width, desktop.width),
    height: Math.min(size.height, desktop.height),
});

type Spot = { x: number; y: number };

const spotAlong = (from: Spot, index: number, step: number): Spot => ({
    x: from.x + index * step,
    y: from.y + index * step,
});

const roomAt = ({ x, y }: Spot, desktop: Size, { origin }: Cascade): Size => ({
    width: Math.max(0, desktop.width - x - origin.x),
    height: Math.max(0, desktop.height - y - origin.y),
});

/**
 * A window of `size` at a spot, shrunk to the room left but not below the
 * minimum, and never bigger than the desktop.
 */
const fittedAt = (
    spot: Spot,
    size: Size,
    desktop: Size,
    cascade: Cascade,
): Rect => {
    const { width, height } = fit(size, roomAt(spot, desktop, cascade));

    return {
        ...spot,
        ...fit(
            {
                width: Math.max(width, cascade.min.width),
                height: Math.max(height, cascade.min.height),
            },
            desktop,
        ),
    };
};

const overlapArea = (a: Rect, b: Rect) =>
    Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) *
    Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));

const overlaps = (a: Rect, b: Rect) =>
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height;

/**
 * Whether two rects overlap by less than `GRIP` on either axis: a thin strip
 * that reads as a mistake.
 */
const grazes = (a: Rect, b: Rect) =>
    overlaps(a, b) &&
    (Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) < GRIP ||
        Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) < GRIP);

/**
 * How close two edges can be before they read as a doubled border. Equal edges
 * are fine unless the windows overlap.
 */
const SLIVER = 16;

/**
 * The share of the desktop's width and height a new window gets, if its own
 * size is more.
 */
const SHARE = 0.6;

/**
 * How much more covering the opener counts than covering another window, so the
 * one in use stays readable.
 */
const OPENER_WEIGHT = 4;

/**
 * How much worse than the best cost a spot can be and still win if it comes
 * first, to keep the line-up.
 */
const TOLERANCE = 0.05;

const slivered = (rect: Rect, other: Rect) => {
    const dx = Math.abs(rect.x - other.x);
    const dy = Math.abs(rect.y - other.y);

    if ((dx > 0 && dx < SLIVER) || (dy > 0 && dy < SLIVER)) return true;

    return (dx === 0 || dy === 0) && overlaps(rect, other);
};

/**
 * Whether `GRIP` pixels of the other's title bar show under `rect`. With
 * `leftEnd` they must be the left ones, with the icon and title.
 */
const barShows = (
    rect: Rect,
    other: Rect,
    { step }: Cascade,
    leftEnd = false,
) => {
    const bar = { ...other, height: step };
    if (!overlaps(rect, bar)) return true;

    const grip = Math.min(GRIP, bar.width);
    if (leftEnd) return !overlaps(rect, { ...bar, width: grip });

    const left = Math.max(0, Math.min(rect.x, bar.x + bar.width) - bar.x);
    const right = Math.max(
        0,
        bar.x + bar.width - Math.max(rect.x + rect.width, bar.x),
    );

    return Math.max(left, right) >= grip;
};

type Placing = {
    size: Size;
    desktop: Size;
    open: readonly Rect[];
    cascade: Cascade;
    opener: number | undefined;
    natural: Size;
};

const least = (size: Size, desktop: Size): Size => ({
    width: Math.min(size.width, Math.ceil(desktop.width * SHARE)),
    height: Math.min(size.height, Math.ceil(desktop.height * SHARE)),
});

const narrowed = (of: Size, { min }: Cascade): Size => ({
    width: Math.max(min.width, Math.ceil(NARROWEST * of.width)),
    height: Math.max(min.height, Math.ceil(NARROWEST * of.height)),
});

const roomy = (
    spot: Spot,
    enough: Size,
    desktop: Size,
    cascade: Cascade,
): boolean => {
    const room = roomAt(spot, desktop, cascade);

    return room.width >= enough.width && room.height >= enough.height;
};

const freeRoom = ({
    size,
    desktop,
    open,
    cascade,
    natural,
}: Placing): Rect | undefined => {
    const { origin } = cascade;
    const free = [
        origin,
        ...open.flatMap((o) => [
            { x: o.x + o.width + origin.x, y: o.y },
            { x: o.x, y: o.y + o.height + origin.y },
        ]),
    ].sort((a, b) => a.y - b.y || a.x - b.x);
    const wanted = least(size, desktop);
    const narrow = narrowed(natural, cascade);
    const shrinkable: Size = {
        width: Math.min(wanted.width, narrow.width),
        height: Math.min(wanted.height, narrow.height),
    };

    for (const spot of free) {
        if (!roomy(spot, shrinkable, desktop, cascade)) continue;

        const rect = fittedAt(spot, size, desktop, cascade);
        if (!open.some((o) => overlaps(rect, o) || slivered(rect, o))) {
            return rect;
        }
    }

    return undefined;
};

const cascadeOff = (from: Rect, desktop: Size, step: number): Spot[] => {
    const spots: Spot[] = [];

    for (let n = 1; from.x + n * step < desktop.width; n++) {
        spots.push(spotAlong(from, n, step));
    }

    return spots;
};

const cascaded = ({ desktop, open, cascade, opener }: Placing): Spot[] => {
    const from = opener === undefined ? undefined : open[opener];
    const spots = from ? cascadeOff(from, desktop, cascade.step) : [];

    for (let i = open.length - 1; i >= 0; i--) {
        const rect = open[i];
        if (rect && i !== opener)
            spots.push(...cascadeOff(rect, desktop, cascade.step));
    }

    return spots;
};

const gridded = ({ desktop, open, cascade }: Placing): Spot[] => {
    const { origin, step } = cascade;
    const xs = [
        ...new Set([
            ...Array.from(
                { length: Math.ceil((desktop.width - origin.x) / step) },
                (_, n) => origin.x + n * step,
            ),
            ...open.flatMap((o) => [o.x, o.x + o.width + origin.x]),
        ]),
    ].sort((a, b) => a - b);
    const spots: Spot[] = [];

    for (const x of xs) {
        for (let m = 0; origin.y + m * step < desktop.height; m++) {
            spots.push({ x, y: origin.y + m * step });
        }
    }

    return spots;
};

const clearCopies = (
    rect: Rect,
    { open, cascade, natural }: Placing,
): Rect[] => {
    const { origin } = cascade;
    const shrunkTo = narrowed(natural, cascade);

    return open.flatMap((o) => {
        if (!overlaps(rect, o)) return [];

        const copies: Rect[] = [];
        const width = o.x - origin.x - rect.x;
        const height = o.y - origin.y - rect.y;
        if (rect.x < o.x && width >= shrunkTo.width) {
            copies.push({ ...rect, width });
        }
        if (rect.y < o.y && height >= shrunkTo.height) {
            copies.push({ ...rect, height });
        }

        return copies;
    });
};

const candidates = (spots: Spot[], p: Placing): Rect[] => {
    const { size, desktop, open, cascade } = p;
    const wanted = least(size, desktop);

    return spots
        .filter((spot) => roomy(spot, wanted, desktop, cascade))
        .map((spot) => fittedAt(spot, size, desktop, cascade))
        .filter((rect) => !open.some((o) => slivered(rect, o)))
        .flatMap((rect) => [rect, ...clearCopies(rect, p)]);
};

const cost = (rect: Rect, { open, opener, natural }: Placing): number => {
    const naturalArea = Math.max(1, natural.width * natural.height);

    return (
        open.reduce(
            (sum, o, i) =>
                sum + overlapArea(rect, o) * (i === opener ? OPENER_WEIGHT : 1),
            0,
        ) /
            Math.max(1, rect.width * rect.height) +
        Math.max(0, 1 - (rect.width * rect.height) / naturalArea)
    );
};

/**
 * The first rect within `TOLERANCE` of the cheapest, so the cascade order
 * breaks near ties.
 */
const cheapest = (rects: Rect[], p: Placing): Rect | undefined => {
    const costs = rects.map((rect) => cost(rect, p));
    const limit = Math.min(...costs) + TOLERANCE;

    return rects[costs.findIndex((c) => c <= limit)];
};

type Tiers = { clean: Rect[]; shown: Rect[]; all: Rect[] };

const tiers = (rects: Rect[], { open, cascade, opener }: Placing): Tiers => {
    const shown = rects.filter((rect) =>
        open.every((o, i) => barShows(rect, o, cascade, i === opener)),
    );
    const clean = shown.filter((rect) => !open.some((o) => grazes(rect, o)));

    return { clean, shown, all: rects };
};

const choose = ({ clean, shown, all }: Tiers, p: Placing): Rect | undefined =>
    cheapest(clean.length > 0 ? clean : shown.length > 0 ? shown : all, p);

/**
 * Where a new window opens, given its natural `size` and the `open` windows
 * from bottom to top.
 * Free room first (the margin corner, then right of and below each open
 * window), else over the others,
 * at the cheapest spot: the least covered, with `opener` weighted
 * `OPENER_WEIGHT` and its left `GRIP` pixels kept visible.
 * Tiers, best first: every bar shows and nothing is grazed, every bar shows,
 * anything.
 * No left or top edge lands within `SLIVER` of another window's.
 */
export const place = (
    size: Size,
    desktop: Size,
    open: readonly Rect[],
    cascade: Cascade = DEFAULT_CASCADE,
    opener?: number,
): Rect => {
    const { origin, min } = cascade;
    const p: Placing = {
        size,
        desktop,
        open,
        cascade,
        opener,
        natural: fit(size, roomAt(origin, desktop, cascade)),
    };

    const free = freeRoom(p);
    if (free) return free;

    const cascadeSpots = cascaded(p);
    const gridSpots = gridded(p);
    const along = candidates(cascadeSpots, p);
    const cascades = tiers(along, p);
    const lined = cascades.clean.length > 0 ? choose(cascades, p) : undefined;
    if (lined) return lined;

    const found = choose(tiers([...along, ...candidates(gridSpots, p)], p), p);
    if (found) return found;

    const usable = [...cascadeSpots, ...gridSpots].find((spot) =>
        roomy(spot, min, desktop, cascade),
    );

    return fittedAt(usable ?? origin, size, desktop, cascade);
};

type Arranging = {
    sizes: readonly Floored[];
    desktop: Size;
    cascade: Cascade;
    room: Size;
    natural: number[];
    gaps: number;
};

const sizeOf = ({ sizes }: Arranging, i: number): Floored => {
    const size = sizes[i];
    if (!size) throw new Error(`No size for window ${i}`);

    return size;
};

const rectAt = (
    a: Arranging,
    i: number,
    x: number,
    y: number,
    width: number,
): Rect => {
    const { desktop, cascade } = a;

    return {
        x,
        y,
        width,
        height: Math.min(
            Math.max(
                Math.min(
                    sizeOf(a, i).height,
                    desktop.height - y - cascade.origin.y,
                ),
                cascade.min.height,
            ),
            desktop.height,
        ),
    };
};

const row = (a: Arranging, widths: number[], left: number): Rect[] => {
    const { origin } = a.cascade;
    const rects: Rect[] = [];
    let x = left;

    for (const [i, width] of [...widths.entries()].reverse()) {
        rects[i] = rectAt(a, i, x, origin.y, width);
        x += width + origin.x;
    }

    return rects;
};

const total = (widths: number[]): number =>
    widths.reduce((sum, width) => sum + width, 0);

const sideBySide = (a: Arranging): Rect[] | undefined =>
    total(a.natural) + a.gaps <= a.room.width
        ? row(a, a.natural, a.cascade.origin.x)
        : undefined;

const limitsOf = (a: Arranging): { width: number; floor: number }[] =>
    a.natural.map((width, i) => {
        const size = sizeOf(a, i);

        return {
            width,
            floor: Math.min(
                width,
                Math.max(
                    a.cascade.min.width,
                    Math.ceil(NARROWEST * size.width),
                    size.floor ?? 0,
                ),
            ),
        };
    });

const cutTo = (
    limits: { width: number; floor: number }[],
    level: number,
): number[] =>
    limits.map(({ width, floor }) => Math.min(width, Math.max(floor, level)));

const narrowedRow = (a: Arranging): Rect[] | undefined => {
    const available = a.room.width - a.gaps;
    const limits = limitsOf(a);
    if (limits.reduce((sum, { floor }) => sum + floor, 0) > available) {
        return undefined;
    }

    let level = Math.max(...a.natural);
    while (total(cutTo(limits, level)) > available) level--;

    return row(a, cutTo(limits, level), a.cascade.origin.x);
};

/**
 * The windows spread from the origin to the far margin, or cascaded if the left
 * edges can't each show `GRIP` pixels.
 */
const overlapped = (a: Arranging): Rect[] => {
    const { sizes, desktop, cascade, natural } = a;
    const { origin, step } = cascade;
    const farEdge = desktop.width - origin.x;
    const last = natural.length - 1;
    const span = farEdge - (natural.at(-1) ?? 0) - origin.x;
    const spread = natural.map((width, i) => ({
        width,
        x: Math.max(
            origin.x,
            Math.min(
                Math.round(origin.x + (i * span) / Math.max(1, last)),
                farEdge - width,
            ),
        ),
    }));
    const grips = spread.every(({ width, x }, i) => {
        const next = spread[i + 1];

        return !next || next.x - x >= Math.min(GRIP, width);
    });
    if (grips) {
        return spread.map(({ width, x }, i) =>
            rectAt(a, i, x, origin.y + i * step, width),
        );
    }

    return sizes.map((size, i) =>
        fittedAt(spotAlong(origin, i, step), size, desktop, cascade),
    );
};

/**
 * Where windows go when a desktop starts with them open, from bottom to top
 * like `place`.
 * Side by side if they fit, else the widest narrowed evenly down to their
 * floors,
 * else overlapped so every title bar shows (cascaded if the left edges can't
 * each show `GRIP`).
 */
export const arrange = (
    sizes: readonly Floored[],
    desktop: Size,
    cascade: Cascade = DEFAULT_CASCADE,
): Rect[] => {
    const { origin, min } = cascade;
    const room = {
        width: Math.max(0, desktop.width - 2 * origin.x),
        height: Math.max(0, desktop.height - 2 * origin.y),
    };
    const natural = sizes.map(({ width }) =>
        Math.min(
            Math.max(Math.min(width, room.width), min.width),
            desktop.width,
        ),
    );
    const a: Arranging = {
        sizes,
        desktop,
        cascade,
        room,
        natural,
        gaps: origin.x * Math.max(0, natural.length - 1),
    };

    return sideBySide(a) ?? narrowedRow(a) ?? overlapped(a);
};

/**
 * A rect moved, and shrunk if needed, so its title bar stays on the desktop.
 * Used while dragging.
 */
export const clamp = (
    rect: Rect,
    desktop: Size,
    grip: number = GRIP,
    ring: number = FOCUS_RING,
): Rect => {
    const { width, height } = fit(rect, desktop);

    return {
        x: Math.min(
            Math.max(rect.x, ring),
            desktop.width - Math.min(grip, width),
        ),
        y: Math.min(
            Math.max(rect.y, ring),
            desktop.height - Math.min(grip, height),
        ),
        width,
        height,
    };
};

/**
 * A rect resized from its bottom-right corner by `by`, between the minimum size
 * and the room to the far edge.
 * The room matches `--window-max-width` and `--window-max-height`, so the keys
 * stop where the native handle does.
 */
export const resize = (
    rect: Rect,
    by: Size,
    desktop: Size,
    cascade: Cascade = DEFAULT_CASCADE,
): Rect => {
    const { origin, min } = cascade;
    const side = (
        size: number,
        change: number,
        least: number,
        room: number,
    ) => {
        const most = Math.max(room, size);

        return Math.max(least, Math.min(size + change, most));
    };

    return {
        ...rect,
        width: side(
            rect.width,
            by.width,
            Math.min(min.width, desktop.width),
            desktop.width - origin.x - rect.x,
        ),
        height: side(
            rect.height,
            by.height,
            Math.min(min.height, desktop.height),
            desktop.height - origin.y - rect.y,
        ),
    };
};

/**
 * A rect brought onto the desktop, shrunk to fit but not below the minimum. It
 * acts on the window's intended rect, so growing the desktop restores it.
 */
export const reveal = (
    rect: Rect,
    desktop: Size,
    cascade: Cascade = DEFAULT_CASCADE,
): Rect => {
    const { origin, min } = cascade;
    const room = {
        width: Math.max(0, desktop.width - 2 * origin.x),
        height: Math.max(0, desktop.height - 2 * origin.y),
    };
    const width = Math.min(
        rect.width,
        Math.max(room.width, Math.min(min.width, desktop.width)),
    );
    const height = Math.min(
        rect.height,
        Math.max(room.height, Math.min(min.height, desktop.height)),
    );
    const marginX = width <= room.width ? origin.x : 0;
    const marginY = height <= room.height ? origin.y : 0;

    return {
        width,
        height,
        x: Math.max(marginX, Math.min(rect.x, desktop.width - width - marginX)),
        y: Math.max(
            marginY,
            Math.min(rect.y, desktop.height - height - marginY),
        ),
    };
};
