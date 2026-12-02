import type { Vec3 } from "@cpluspatch/orbit";

/** The gap in px under which a marker hides behind a larger body's. */
export const MARKER_GAP_PX = 6;

/** Screen size in px of a sphere at `distance`, in `radius`'s unit. */
export const projectedRadiusPx = (
    radius: number,
    distance: number,
    fovRad: number,
    viewportHeightPx: number,
): number =>
    (radius / (distance * Math.tan(fovRad / 2))) * (viewportHeightPx / 2);

/** A star's corona reaches this many star radii from its centre. */
export const CORONA_RADII = 3;

/** Smallest on-screen corona diameter in px, so a far star still glows. */
export const CORONA_MIN_PX = 30;

/** World diameter of a star's corona at `distance`, in `radius`'s unit. */
export const coronaDiameter = (
    radius: number,
    distance: number,
    fovRad: number,
    viewportHeightPx: number,
): number =>
    Math.max(
        2 * CORONA_RADII * radius,
        (CORONA_MIN_PX / viewportHeightPx) *
            2 *
            distance *
            Math.tan(fovRad / 2),
    );

/** Orbits under this many px are left out for the parent's rings. */
export const ORBIT_MIN_PX = 16;

/** Under this orbit size in px a label hides, unless picked or hovered. */
export const LABEL_MIN_ORBIT_PX = 28;

/** Orbits over this many viewports' longer side are left out. */
export const ORBIT_MAX_VIEWPORTS = 4;

/** From this orbit size in px, an orbit is drawn at full strength. */
export const ORBIT_FULL_PX = 2 * ORBIT_MIN_PX;

/** Orbits start to fade past this many viewports' longer side. */
export const ORBIT_FADE_VIEWPORTS = 2;

/** Share of an orbit of `aPx` px shown, 0 to 1. Picked orbits don't fade. */
export const orbitFade = (
    aPx: number,
    width: number,
    height: number,
    picked = false,
): number => {
    const small = Math.min(
        Math.max((aPx - ORBIT_MIN_PX) / (ORBIT_FULL_PX - ORBIT_MIN_PX), 0),
        1,
    );
    if (picked) return small;

    const side = Math.max(width, height);
    const big = Math.min(
        Math.max(
            (ORBIT_MAX_VIEWPORTS * side - aPx) /
                ((ORBIT_MAX_VIEWPORTS - ORBIT_FADE_VIEWPORTS) * side),
            0,
        ),
        1,
    );

    return small * big;
};

/** Whether an orbit of `aPx` px is drawn in this viewport. */
export const orbitShown = (
    aPx: number,
    width: number,
    height: number,
    picked = false,
): boolean => orbitFade(aPx, width, height, picked) > 0;

/** Whether a body's label shows at orbit size `aPx`. No orbit always shows. */
export const labelShownForOrbit = (
    aPx: number | undefined,
    keep: boolean,
): boolean => keep || aPx === undefined || aPx >= LABEL_MIN_ORBIT_PX;

/** An orbit's body, parent and on-screen size in px. */
export type OrbitPx = { id: string; parent: string; aPx: number };

/** Bodies folded into their parents, by parent id. */
export const foldOrbits = (
    orbits: readonly OrbitPx[],
    keep: ReadonlySet<string>,
): Map<string, string[]> => {
    const folded = new Map<string, string[]>();

    for (const { id, parent, aPx } of orbits) {
        if (aPx >= ORBIT_MIN_PX || keep.has(id)) continue;

        folded.set(parent, [...(folded.get(parent) ?? []), id]);
    }

    return folded;
};

/** Culled ids by parent id, left out when folded. */
export const culledByParent = (
    bodies: readonly { id: string; parent: string | null }[],
    culled: ReadonlySet<string>,
    folded: ReadonlySet<string>,
): Map<string, string[]> => {
    const byParent = new Map<string, string[]>();

    for (const { id, parent } of bodies) {
        if (parent === null || !culled.has(id) || folded.has(id)) continue;

        byParent.set(parent, [...(byParent.get(parent) ?? []), id]);
    }

    return byParent;
};

/** Where labels sort: higher `tier` first, then by `mu`. */
export const labelRank = (tier: number, mu: number): number => {
    // The log of any real mu is under 100, so tiers never mix.
    return tier + Math.log10(1 + mu) / 100;
};

/** A px rectangle of a body, used to hide lower-ranked bodies. */
export type Box = {
    id: string;
    left: number;
    top: number;
    right: number;
    bottom: number;
    rank: number;
};

/** Ids of boxes within `gap` of a higher-ranked box, except `keep`. */
const hiddenByLarger = (
    boxes: Box[],
    keep: ReadonlySet<string>,
    gap: number,
): Set<string> => {
    const hidden = new Set<string>();

    for (const box of boxes) {
        if (keep.has(box.id)) continue;

        const covered = boxes.some(
            (other) =>
                other.rank > box.rank &&
                box.left < other.right + gap &&
                other.left < box.right + gap &&
                box.top < other.bottom + gap &&
                other.top < box.bottom + gap,
        );
        if (covered) hidden.add(box.id);
    }

    return hidden;
};

/** A body's marker centre on screen and its radius in metres. */
export type MarkerPoint = { id: string; x: number; y: number; radius: number };

/** Ids of markers close to a larger body's marker, except `keep`. */
export const hiddenMarkers = (
    markers: MarkerPoint[],
    keep: ReadonlySet<string>,
): Set<string> =>
    hiddenByLarger(
        markers.map(({ id, x, y, radius }) => ({
            id,
            left: x,
            top: y,
            right: x,
            bottom: y,
            rank: radius,
        })),
        keep,
        MARKER_GAP_PX,
    );

export type Anchor = { id: string; pos: Vec3 };

export type Sphere = Anchor & { radius: number };

/**
 * Ids of anchors a nearer sphere hides from the camera, except `keep`. Works
 * in 3D: a big sphere doesn't project to a circle.
 */
export const hiddenBehindSpheres = (
    anchors: Anchor[],
    spheres: Sphere[],
    keep: ReadonlySet<string>,
): Set<string> => {
    const hidden = new Set<string>();

    for (const { id, pos } of anchors) {
        if (keep.has(id)) continue;

        const distance = Math.hypot(pos.x, pos.y, pos.z);
        const behind = spheres.some((sphere) => {
            const { x, y, z } = sphere.pos;
            const centre = Math.hypot(x, y, z);
            const along = (x * pos.x + y * pos.y + z * pos.z) / distance;

            return (
                centre < distance &&
                along > 0 &&
                centre * centre - along * along < sphere.radius ** 2
            );
        });
        if (behind) hidden.add(id);
    }

    return hidden;
};
