import { scale, type Vec3 } from "@cpluspatch/orbit";
import {
    type Orientation,
    orientationAt,
    type Rotation,
    spinRateAt,
} from "./rotation/index.ts";

/** A body's orientation at `t` seconds since J2000, or null without rotation. */
export const bodyOrientation = (
    rotation: Rotation | undefined,
    t: number,
): Orientation | null => (rotation ? orientationAt(rotation, t) : null);

/** The sidereal rotation period in seconds, or null if the body doesn't spin. */
export const rotationPeriod = (
    rotation: Rotation | undefined,
    t: number,
): number | null => {
    if (!rotation) {
        return null;
    }

    const rate = Math.abs(spinRateAt(rotation, t));

    return rate === 0 ? null : (2 * Math.PI) / rate;
};

/** The unit spin axis in the ecliptic J2000 frame, or null without rotation. */
export const spinAxis = (
    rotation: Rotation | undefined,
    t: number,
): Vec3 | null => {
    const orientation = bodyOrientation(rotation, t);

    if (!rotation || !orientation) {
        return null;
    }

    // A retrograde body's IAU north pole is on the orbit-normal side of its equator.
    return spinRateAt(rotation, t) < 0
        ? scale(orientation.z, -1)
        : orientation.z;
};
