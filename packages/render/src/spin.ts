import type { Orientation } from "@cpluspatch/sim";

/**
 * Rotates a `SphereGeometry` onto `orientation`, column-major. The pole is +y
 * and lon 0 is +x, so +z (270°E) maps to the body's −y.
 */
export const spinMatrix = ({ x, y, z }: Orientation): number[] => [
    x.x,
    x.y,
    x.z,
    0,
    z.x,
    z.y,
    z.z,
    0,
    -y.x,
    -y.y,
    -y.z,
    0,
    0,
    0,
    0,
    1,
];
