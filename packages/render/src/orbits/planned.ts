import type { Elements } from "@cpluspatch/orbit";
import { isOrbiting, type System } from "@cpluspatch/sim";

/** The orbit after `id`'s next event past `t`, and its start, or `null`. */
export const plannedElements = (
    system: System,
    id: string,
    t: number,
): { from: number; elements: Elements } | null => {
    if (!isOrbiting(system.body(id))) return null;

    const { to } = system.segmentAt(id, t);
    if (!Number.isFinite(to)) return null;

    const next = system.segmentAt(id, to);

    return { from: next.from, elements: system.elementsAt(id, next.from) };
};
