/**
 * Per-update screen passes: `orbitSizes`, `layoutBodies`, `settleLabels`.
 * @module
 */

import type { Vec3 } from "@cpluspatch/orbit";
import type { PickPoint } from "../picking.ts";
import type { TagStyle } from "../tags.ts";
import {
    type Dot,
    LABEL_ANCHOR_GAP_PX,
    type LabelBox,
    labelRect,
    type Placement,
    placeLabels,
    type Rect,
} from "./labels.ts";
import { READOUT_BLOCK_PX, READOUTS_MIN_ORBIT_PX } from "./notes.ts";
import {
    type Anchor,
    coronaDiameter,
    culledByParent,
    foldOrbits,
    hiddenBehindSpheres,
    hiddenMarkers,
    labelRank,
    labelShownForOrbit,
    type MarkerPoint,
    orbitShown,
    projectedRadiusPx,
    type Sphere,
} from "./visibility.ts";

/** The projected radius in px from which a sphere replaces the marker. */
export const SPHERE_MIN_PX = 4;

/** The projected radius in px from which a model replaces the marker. */
export const MODEL_MIN_PX = 12;

/** The ms a label keeps a new placement, so a fast moon doesn't blink. */
export const LABEL_HOLD_MS = 500;

export type ScreenBody = {
    id: string;
    parent: string | null;
    style: TagStyle;
    mu: number;
    /** In m. */
    radius: number;
    /** In m, or null for the root. */
    a: number | null;
    /** Whether it has a model, shown from `MODEL_MIN_PX`. */
    model: boolean;
    markerPx: number;
};

export type Viewport = { width: number; height: number };

export type Disc = { id: string; x: number; y: number; radiusPx: number };

const distance = (a: Vec3, b: Vec3): number => {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dz = a.z - b.z;

    return Math.sqrt(dx * dx + dy * dy + dz * dz);
};

export const isMajor = (
    body: Pick<ScreenBody, "id" | "style">,
    focus: string,
): boolean => body.style.major || body.id === focus;

/** The "+N" text of a label: empty, the names on hover, else the count. */
export const countText = (
    hidden: readonly string[],
    names: ReadonlyMap<string, string>,
    hovered: boolean,
): string =>
    !hidden.length
        ? ""
        : hovered
          ? `+ ${hidden.map((id) => names.get(id)).join(", ")}`
          : `+${hidden.length}`;

/** Placements changed within `LABEL_HOLD_MS` of `now`, kept as they are. */
export const heldPlacements = (
    placements: ReadonlyMap<string, Placement>,
    changed: ReadonlyMap<string, number>,
    now: number,
): Map<string, Placement> => {
    const held = new Map<string, Placement>();

    for (const [id, placement] of placements) {
        if (now - (changed.get(id) ?? -Infinity) < LABEL_HOLD_MS) {
            held.set(id, placement);
        }
    }

    return held;
};

export type OrbitSizes = {
    orbitPx: Map<string, number>;
    folds: Map<string, string[]>;
    folded: Set<string>;
};

/** The size of each orbit on screen and the bodies it folds, except `keep`. */
export const orbitSizes = (
    bodies: readonly ScreenBody[],
    positions: ReadonlyMap<string, Vec3>,
    camera: Vec3,
    fov: number,
    viewport: Viewport,
    keep: ReadonlySet<string>,
): OrbitSizes => {
    const orbitPx = new Map<string, number>();

    for (const body of bodies) {
        if (body.parent === null || body.a === null) continue;

        const parent = positions.get(body.parent);
        if (!parent) continue;

        orbitPx.set(
            body.id,
            projectedRadiusPx(
                body.a / 1000,
                distance(camera, parent),
                fov,
                viewport.height,
            ),
        );
    }

    const folds = foldOrbits(
        bodies.flatMap(({ id, parent }) => {
            const aPx = orbitPx.get(id);

            return parent && aPx !== undefined ? [{ id, parent, aPx }] : [];
        }),
        keep,
    );

    return { orbitPx, folds, folded: new Set([...folds.values()].flat()) };
};

export type BodyLayout = {
    /** In km. */
    depth: number;
    radiusPx: number;
    big: boolean;
    /** Whether the sphere is so close it needs the fine geometry. */
    fine: boolean;
    /** The world diameter of the corona in km. */
    coronaDiameter: number;
    offset: number;
    screen: { x: number; y: number } | null;
};

export type Layout = {
    bodies: Map<string, BodyLayout>;
    anchors: Anchor[];
    spheres: Sphere[];
    labels: LabelBox[];
    markers: MarkerPoint[];
    dots: Dot[];
    picks: PickPoint[];
    /** The selected disc, or null when small or behind the camera. */
    drawn: Disc | null;
};

export type LayoutInput = {
    bodies: readonly ScreenBody[];
    /** Positions in km from the view's origin. Bodies without one are out. */
    positions: ReadonlyMap<string, Vec3>;
    sizes: OrbitSizes;
    /** The label's size in px by body id, measured after the restyle. */
    text: ReadonlyMap<string, { width: number; height: number }>;
    camera: Vec3;
    fov: number;
    viewport: Viewport;
    focus: string;
    selected: string | null;
    hovered: string | null;
    keep: ReadonlySet<string>;
    /** The screen point in px and camera space, or null behind the camera. */
    project: (position: Vec3) => { x: number; y: number; view: Vec3 } | null;
};

export const layoutBodies = (input: LayoutInput): Layout => {
    const { positions, sizes, text, camera, fov, viewport, project } = input;
    const { focus, selected, hovered, keep } = input;
    const layout: Layout = {
        bodies: new Map(),
        anchors: [],
        spheres: [],
        labels: [],
        markers: [],
        dots: [],
        picks: [],
        drawn: null,
    };

    // Readouts show from the same size as `readouts.ts`.
    const pickedPx = selected ? sizes.orbitPx.get(selected) : undefined;
    const readoutRoom =
        pickedPx !== undefined &&
        pickedPx > READOUTS_MIN_ORBIT_PX &&
        orbitShown(pickedPx, viewport.width, viewport.height, true);

    for (const body of input.bodies) {
        const position = positions.get(body.id);
        if (!position || sizes.folded.has(body.id)) continue;

        const depth = distance(camera, position);
        const radiusPx = projectedRadiusPx(
            body.radius / 1000,
            depth,
            fov,
            viewport.height,
        );
        const big = radiusPx >= (body.model ? MODEL_MIN_PX : SPHERE_MIN_PX);
        const markerRadius = body.markerPx / 2;
        const offset =
            LABEL_ANCHOR_GAP_PX + Math.round(big ? radiusPx : markerRadius);
        const projected = project(position);
        const entry: BodyLayout = {
            depth,
            radiusPx,
            big,
            fine: radiusPx > viewport.height,
            coronaDiameter: coronaDiameter(
                body.radius / 1000,
                depth,
                fov,
                viewport.height,
            ),
            offset,
            screen: projected && { x: projected.x, y: projected.y },
        };
        layout.bodies.set(body.id, entry);
        if (!projected) continue;

        const { x, y, view } = projected;
        layout.picks.push({
            id: body.id,
            x,
            y,
            depth,
            radius: big ? radiusPx : markerRadius,
        });
        layout.anchors.push({ id: body.id, pos: view });
        if (big && body.id === selected) {
            layout.drawn = { id: body.id, x, y, radiusPx };
        }
        const size = text.get(body.id);
        if (
            size &&
            labelShownForOrbit(
                sizes.orbitPx.get(body.id),
                keep.has(body.id) || body.id === hovered,
            )
        ) {
            layout.labels.push({
                id: body.id,
                x,
                y,
                width: size.width,
                height: size.height,
                offset,
                disc: big,
                rank: labelRank(body.style.labelTier, body.mu),
                big: isMajor(body, focus),
                readout:
                    readoutRoom && body.id === selected
                        ? READOUT_BLOCK_PX
                        : undefined,
            });
        }
        if (big) {
            layout.spheres.push({
                id: body.id,
                pos: view,
                radius: body.radius / 1000,
            });
        } else {
            layout.markers.push({ id: body.id, x, y, radius: body.radius });
            layout.dots.push({ id: body.id, x, y, size: markerRadius });
        }
    }

    return layout;
};

export type SettleInput = {
    /** Every body, including those that are folded or have no position. */
    bodies: readonly ScreenBody[];
    layout: Layout;
    viewport: Viewport;
    focus: string;
    selected: string | null;
    hovered: string | null;
    keep: ReadonlySet<string>;
    folded: ReadonlySet<string>;
    /** Whether bare mode hides the icon markers. */
    bare: boolean;
    /** The last update's placements, to find which changed. */
    previous: ReadonlyMap<string, Placement>;
    held: ReadonlyMap<string, Placement>;
    sides: ReadonlyMap<string, Placement>;
    blocked: readonly Rect[];
};

export type Shown = {
    marker: boolean;
    corona: boolean;
};

export type Settled = {
    placements: Map<string, Placement>;
    changed: string[];
    /** Moons and craft with hidden labels, which would show unnamed. */
    unnamed: Set<string>;
    /** The ids of `unnamed` by parent id, for the "+N" counts. */
    culled: Map<string, string[]>;
    bareHidden: Set<string>;
    placed: Map<string, Rect>;
    shown: Map<string, Shown>;
    picks: PickPoint[];
};

/** Places labels and hides markers and picks that are covered or unnamed. */
export const settleLabels = (input: SettleInput): Settled => {
    const { bodies, layout, viewport, focus, selected, hovered, keep } = input;
    const behind = hiddenBehindSpheres(layout.anchors, layout.spheres, keep);
    const covered = hiddenMarkers(layout.markers, keep);
    const placements = placeLabels(
        layout.labels.filter(({ id }) => !behind.has(id)),
        viewport,
        focus,
        layout.dots.filter(({ id }) => !covered.has(id)),
        [selected, hovered].filter((id) => id !== null),
        input.sides,
        input.blocked,
        input.held,
    );
    const changed: string[] = [];
    for (const [id, placement] of placements) {
        if (placement !== (input.previous.get(id) ?? "hidden")) {
            changed.push(id);
        }
    }

    const unnamed = new Set<string>();
    for (const { id, style } of bodies) {
        if (
            (placements.get(id) ?? "hidden") === "hidden" &&
            style.needsLabel &&
            !keep.has(id) &&
            id !== hovered
        ) {
            unnamed.add(id);
        }
    }

    // The "+N" counts them too, once placement has culled them.
    const culled = culledByParent(bodies, unnamed, input.folded);

    const boxes = new Map(layout.labels.map((box) => [box.id, box]));
    const placed = new Map<string, Rect>();
    const bareHidden = new Set<string>();
    const shown = new Map<string, Shown>();
    for (const { id, style } of bodies) {
        const placement = placements.get(id) ?? "hidden";
        const box = boxes.get(id);
        if (box && placement !== "hidden") {
            placed.set(id, labelRect(box, placement));
        }

        const entry = layout.bodies.get(id);
        if (!entry) continue;

        if (input.bare && !entry.big && style.iconMarker) {
            bareHidden.add(id);
        }
        const hidden = covered.has(id) || unnamed.has(id) || bareHidden.has(id);
        shown.set(id, {
            marker: !entry.big && !hidden,
            // The disc, when drawn, still glows.
            corona: entry.big || !hidden,
        });
    }

    return {
        placements,
        changed,
        unnamed,
        culled,
        bareHidden,
        placed,
        shown,
        picks: layout.picks.filter(
            ({ id }) =>
                !behind.has(id) &&
                !covered.has(id) &&
                !unnamed.has(id) &&
                !bareHidden.has(id),
        ),
    };
};
