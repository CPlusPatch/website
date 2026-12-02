import type { Box } from "./visibility.ts";
import { MARKER_GAP_PX } from "./visibility.ts";

const LABEL_GAP_PX = 4;

export type LabelBox = {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    /** Px from the anchor to the nearest edge of the box. */
    offset: number;
    /** Drawn as a sphere, so the anchor is its centre. */
    disc: boolean;
    rank: number;
    big: boolean;
    /** The readout block under the label, which other labels keep out of. */
    readout?: { width: number; height: number };
};

export type Rect = { left: number; top: number; right: number; bottom: number };

export type Dot = { id: string; x: number; y: number; size: number };

export type Placement = "right" | "left" | "above" | "below" | "hidden";

export const LABEL_ANCHOR_GAP_PX = 6;

export const LABEL_VERTICAL_GAP_PX = 8;

const labelSpots = (
    { id, x, y, width, height, offset }: LabelBox,
    rank: number,
): Record<Exclude<Placement, "hidden">, Box> => {
    const vertical = offset + LABEL_VERTICAL_GAP_PX;

    return {
        right: {
            id,
            left: x + offset,
            top: y - height / 2,
            right: x + offset + width,
            bottom: y + height / 2,
            rank,
        },
        left: {
            id,
            left: x - offset - width,
            top: y - height / 2,
            right: x - offset,
            bottom: y + height / 2,
            rank,
        },
        above: {
            id,
            left: x - width / 2,
            top: y - vertical - height,
            right: x + width / 2,
            bottom: y - vertical,
            rank,
        },
        below: {
            id,
            left: x - width / 2,
            top: y + vertical,
            right: x + width / 2,
            bottom: y + vertical + height,
            rank,
        },
    };
};

export const labelRect = (
    label: LabelBox,
    placement: Exclude<Placement, "hidden">,
): Rect => {
    const { left, top, right, bottom } = labelSpots(label, 0)[placement];

    return { left, top, right, bottom };
};

/**
 * Places labels in rank order, focus and `pinned` first. A label that fits
 * nowhere is hidden. A `held` label keeps its side, so it doesn't blink.
 */
export const placeLabels = (
    labels: LabelBox[],
    viewport: { width: number; height: number },
    focus: string,
    dots: Dot[] = [],
    pinned: readonly string[] = [],
    previous: ReadonlyMap<string, Placement> = new Map(),
    blocked: readonly Rect[] = [],
    held: ReadonlyMap<string, Placement> = new Map(),
): Map<string, Placement> => {
    const placements = new Map<string, Placement>();
    const placed: Box[] = [];
    const anchors: { x: number; y: number }[] = [];
    const priority = (label: LabelBox) =>
        label.id === focus
            ? Infinity
            : pinned.includes(label.id)
              ? Number.MAX_VALUE / (pinned.indexOf(label.id) + 1)
              : label.rank;

    for (const label of [...labels].sort((a, b) => priority(b) - priority(a))) {
        const { id, x, y, width, offset } = label;
        const rank = priority(label);

        // A sphere's anchor is its centre, so it needs no edge margin.
        const margin = label.disc ? 0 : width;
        // A disc that fills the viewport has no edge to put a label on.
        const huge =
            label.disc &&
            id !== focus &&
            offset - LABEL_ANCHOR_GAP_PX >
                Math.max(viewport.width, viewport.height) / 2;
        const outside =
            huge ||
            x < -margin ||
            x > viewport.width + margin ||
            y < -margin ||
            y > viewport.height + margin;
        const hold = held.get(id);
        // From far away, a moon and its planet look like one body.
        const stacked =
            !pinned.includes(id) &&
            (hold === undefined || hold === "hidden") &&
            anchors.some(
                (other) => Math.hypot(other.x - x, other.y - y) < MARKER_GAP_PX,
            );
        const kept = hold === "hidden" && id !== focus && !pinned.includes(id);
        if (outside || stacked || kept) {
            placements.set(id, "hidden");
            continue;
        }
        anchors.push({ x, y });

        const spots = labelSpots(label, rank);
        const onScreen: Record<Exclude<Placement, "hidden">, boolean> = {
            right: spots.right.right <= viewport.width,
            left: spots.left.left >= 0 && spots.left.right <= viewport.width,
            above:
                spots.above.left >= 0 &&
                spots.above.right <= viewport.width &&
                spots.above.top >= 0,
            below:
                spots.below.left >= 0 &&
                spots.below.right <= viewport.width &&
                spots.below.bottom <= viewport.height,
        };
        const free = (spot: Exclude<Placement, "hidden">) => {
            const box = spots[spot];

            return (
                onScreen[spot] &&
                !blocked.some(
                    (rect) =>
                        box.left < rect.right &&
                        rect.left < box.right &&
                        box.top < rect.bottom &&
                        rect.top < box.bottom,
                ) &&
                !placed.some(
                    (other) =>
                        other.rank > rank &&
                        box.left < other.right + LABEL_GAP_PX &&
                        other.left < box.right + LABEL_GAP_PX &&
                        box.top < other.bottom + LABEL_GAP_PX &&
                        other.top < box.bottom + LABEL_GAP_PX,
                ) &&
                !dots.some(
                    (dot) =>
                        dot.id !== id &&
                        box.left < dot.x + dot.size &&
                        dot.x - dot.size < box.right &&
                        box.top < dot.y + dot.size &&
                        dot.y - dot.size < box.bottom,
                )
            );
        };

        const order: Exclude<Placement, "hidden">[] = label.big
            ? ["right", "left", "above", "below"]
            : ["right", "left"];
        const before = previous.get(id);
        if (before && before !== "hidden" && order.includes(before)) {
            order.splice(order.indexOf(before), 1);
            order.unshift(before);
        }

        const fits =
            hold && hold !== "hidden" && onScreen[hold]
                ? hold
                : order.find(free);
        const placement: Placement =
            fits ?? (id === focus || pinned.includes(id) ? "right" : "hidden");

        placements.set(id, placement);
        if (placement === "hidden") continue;

        placed.push(spots[placement]);
        if (label.readout) {
            const { left, bottom } = spots[placement];
            placed.push({
                id,
                left,
                top: bottom,
                right: left + Math.max(width, label.readout.width),
                bottom: bottom + label.readout.height,
                rank,
            });
        }
    }

    return placements;
};
