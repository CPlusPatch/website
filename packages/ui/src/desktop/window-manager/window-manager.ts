/**
 * The window manager's parts that need no DOM.
 *
 * @module
 */

import {
    type Cascade,
    clamp,
    type Rect,
    resize,
    type Size,
} from "./window-layout.ts";

export type Managed = {
    id: string;
    el: HTMLElement;
    title: HTMLElement | null;
    body: HTMLElement | null;
    close: HTMLElement | null;
    was: {
        framed: boolean;
        hidden: boolean;
        bodyTabindex: boolean;
        bodyRole: boolean;
        bodyLabel: boolean;
        titleDescribedby: string | null;
    };
};

export type Arrow = { x: number; y: number };

/** The id a hash or `#href` names, or "" if it isn't valid percent-encoding. */
export const idOf = (hash: string): string => {
    try {
        return decodeURIComponent(hash.slice(1));
    } catch {
        return "";
    }
};

export const KEY_STEP = 16;
export const KEY_STEP_SHIFT = 64;

export const KEY_HINT =
    "Arrow keys move the window, with Shift further. Control and the arrow keys resize it. Escape closes it.";

export const ARROWS: Record<string, Arrow | undefined> = {
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
};

export const EDITABLE = "input, textarea, select, [contenteditable]";

/** Where an arrow key puts a window: moved, or with Ctrl resized, within the desk. */
export const keyRect = (
    rect: Rect,
    arrow: Arrow,
    shift: boolean,
    ctrl: boolean,
    desk: Size,
    cascade: Cascade,
): Rect => {
    const step = shift ? KEY_STEP_SHIFT : KEY_STEP;

    return ctrl
        ? resize(
              rect,
              { width: arrow.x * step, height: arrow.y * step },
              desk,
              cascade,
          )
        : clamp(
              {
                  ...rect,
                  x: rect.x + arrow.x * step,
                  y: rect.y + arrow.y * step,
              },
              desk,
          );
};

export const changed = (from: Rect, to: Rect): boolean =>
    from.x !== to.x ||
    from.y !== to.y ||
    from.width !== to.width ||
    from.height !== to.height;

// The values of WheelEvent.DOM_DELTA_LINE and DOM_DELTA_PAGE, as a test has no WheelEvent.
const DOM_DELTA_LINE = 1;
const DOM_DELTA_PAGE = 2;

const LINE_PX = 16;

export type WheelInput = {
    deltaX: number;
    deltaY: number;
    deltaMode: number;
    ctrlKey: boolean;
};

export type ScrollBox = {
    scrollLeft: number;
    scrollWidth: number;
    clientWidth: number;
};

/**
 * The pixels a wheel turns a horizontal list by, or 0 to leave the event alone
 * so the page isn't trapped.
 */
export const wheelDelta = (wheel: WheelInput, box: ScrollBox): number => {
    if (wheel.ctrlKey || wheel.deltaX !== 0 || wheel.deltaY === 0) return 0;

    const room = box.scrollWidth - box.clientWidth;
    if (room <= 0) return 0;

    const unit =
        wheel.deltaMode === DOM_DELTA_LINE
            ? LINE_PX
            : wheel.deltaMode === DOM_DELTA_PAGE
              ? box.clientWidth
              : 1;
    const delta = wheel.deltaY * unit;
    const atEnd = delta > 0 ? box.scrollLeft >= room - 1 : box.scrollLeft <= 0;

    return atEnd ? 0 : delta;
};

/** The windows by id from bottom to top. The last is on top and has focus. */
export type Stack = readonly string[];

export const raise = (stack: Stack, id: string): Stack => [
    ...stack.filter((w) => w !== id),
    id,
];

export const remove = (stack: Stack, id: string): Stack =>
    stack.filter((w) => w !== id);

export const top = (stack: Stack): string | undefined => stack.at(-1);
