/**
 * How a nadir-pointing spacecraft is turned in its orbit.
 *
 * @module
 */

import { cross, normalize, type Vec3 } from "@cpluspatch/orbit";

/**
 * The model's rotation onto its orbital frame, as a column-major matrix.
 * `r` and `v` are relative to the parent. The model has +z at zenith, +y on
 * the orbit normal and +x along the track.
 */
export const lvlhMatrix = (r: Vec3, v: Vec3): number[] => {
    const z = normalize(r);
    const y = normalize(cross(r, v));
    const x = cross(y, z);

    return [x.x, x.y, x.z, 0, y.x, y.y, y.z, 0, z.x, z.y, z.z, 0, 0, 0, 0, 1];
};
