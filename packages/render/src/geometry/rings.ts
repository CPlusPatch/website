/** The strip's inner and outer edge in body radii. */
export const ringSpan = (
    inner: number,
    outer: number,
    radius: number,
): { inner: number; outer: number } => ({
    inner: inner / radius,
    outer: outer / radius,
});

/** Where a radius falls along the strip: 0 inner edge, 1 outer edge. */
export const ringU = (r: number, inner: number, outer: number): number =>
    (r - inner) / (outer - inner);

/** UVs of flat ring vertices: u along, v across the middle. */
export const ringUvs = (
    positions: ArrayLike<number>,
    inner: number,
    outer: number,
): Float32Array => {
    const uvs = new Float32Array((positions.length / 3) * 2);
    for (let i = 0; i < positions.length / 3; i++) {
        const r = Math.hypot(positions[i * 3] ?? 0, positions[i * 3 + 1] ?? 0);
        uvs[i * 2] = ringU(r, inner, outer);
        uvs[i * 2 + 1] = 0.5;
    }

    return uvs;
};
